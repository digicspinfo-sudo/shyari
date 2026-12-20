import { ActiveSong } from './songLibrary';

export interface PlaybackSnapshot {
  isPlaying: boolean;
  elapsedSec: number;
  durationSec: number;
  songName: string;
  hasSong: boolean;
}

/**
 * Real-song-only Audio Engine.
 * - ZERO synthesized/fake instrumental tunes.
 * - Strictly MUTED by default until user picks a real song AND taps Play/Unmute.
 * - Loops the exact user-selected 10s / 12s / 15s segment cleanly.
 * - Routes audio through Web Audio MediaStreamDestination so Status Video exports include the real song.
 */
class RealSongAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private loopTimerId: number | null = null;

  private activeSong: ActiveSong | null = null;
  private isMuted = true;
  private volume = 0.9;
  private isActuallyPlaying = false;
  private listeners = new Set<(snap: PlaybackSnapshot) => void>();

  public subscribe(cb: (snap: PlaybackSnapshot) => void): () => void {
    this.listeners.add(cb);
    cb(this.getSnapshot());
    return () => {
      this.listeners.delete(cb);
    };
  }

  public getSnapshot(): PlaybackSnapshot {
    const duration = this.activeSong?.clipDurationSec ?? 12;
    let elapsed = 0;
    if (this.activeSong && this.audioEl && this.isActuallyPlaying) {
      elapsed = Math.max(
        0,
        Math.min(duration, this.audioEl.currentTime - this.activeSong.startSec)
      );
    }
    return {
      isPlaying: this.isActuallyPlaying && !this.isMuted && this.activeSong !== null,
      elapsedSec: elapsed,
      durationSec: duration,
      songName: this.activeSong?.name ?? '',
      hasSong: this.activeSong !== null,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      gain.gain.value = this.isMuted ? 0 : this.volume;
      gain.connect(ctx.destination);
      if (typeof ctx.createMediaStreamDestination === 'function') {
        const dest = ctx.createMediaStreamDestination();
        gain.connect(dest);
        this.streamDest = dest;
      }
      this.ctx = ctx;
      this.masterGain = gain;
    }

    if (!this.audioEl && this.ctx && this.masterGain) {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('ended', () => {
        if (!this.isMuted && this.activeSong) {
          el.currentTime = this.activeSong.startSec;
          void el.play().catch(() => {});
        }
      });
      this.audioEl = el;
      this.sourceNode = this.ctx.createMediaElementSource(el);
      this.sourceNode.connect(this.masterGain);
    }

    return this.ctx;
  }

  private clearTimer() {
    if (this.loopTimerId !== null) {
      window.clearInterval(this.loopTimerId);
      this.loopTimerId = null;
    }
  }

  private async startElementPlayback(restartFromStart: boolean) {
    const song = this.activeSong;
    if (!song || this.isMuted) {
      this.pauseElement();
      return;
    }

    const ctx = this.ensureGraph();
    if (!this.audioEl) return;

    if (ctx && ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }

    if (this.masterGain && ctx) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.02);
    }

    if (this.audioEl.src !== song.url) {
      this.audioEl.src = song.url;
      this.audioEl.load();
    }

    const maxValidStart = Math.max(0, song.totalDurationSec - 1);
    const safeStart = Math.min(Math.max(0, song.startSec), maxValidStart);
    const endSec = Math.min(song.totalDurationSec, safeStart + song.clipDurationSec);

    if (
      restartFromStart ||
      this.audioEl.currentTime < safeStart ||
      this.audioEl.currentTime >= endSec - 0.1
    ) {
      try {
        this.audioEl.currentTime = safeStart;
      } catch {
        // Wait for metadata before seeking
        const onLoaded = () => {
          if (this.audioEl) {
            try {
              this.audioEl.currentTime = safeStart;
            } catch {
              // ignore
            }
          }
          this.audioEl?.removeEventListener('loadedmetadata', onLoaded);
        };
        this.audioEl.addEventListener('loadedmetadata', onLoaded);
      }
    }

    this.audioEl.volume = 1;
    try {
      await this.audioEl.play();
      this.isActuallyPlaying = true;
    } catch {
      this.isActuallyPlaying = false;
    }

    this.clearTimer();
    this.loopTimerId = window.setInterval(() => {
      if (!this.audioEl || !this.activeSong || this.isMuted) return;
      const curEnd = Math.min(
        this.activeSong.totalDurationSec,
        this.activeSong.startSec + this.activeSong.clipDurationSec
      );
      if (this.audioEl.currentTime >= curEnd || this.audioEl.ended) {
        try {
          this.audioEl.currentTime = this.activeSong.startSec;
          void this.audioEl.play().catch(() => {});
        } catch {
          // ignore
        }
      }
      this.emit();
    }, 120);

    this.emit();
  }

  private pauseElement() {
    this.clearTimer();
    this.isActuallyPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    this.emit();
  }

  public setActiveSong(song: ActiveSong | null, autoPlayIfUnmuted = true) {
    this.activeSong = song;
    if (!song) {
      this.isMuted = true;
      this.pauseElement();
      return;
    }
    if (!this.isMuted && autoPlayIfUnmuted) {
      void this.startElementPlayback(true);
    } else {
      this.emit();
    }
  }

  public getActiveSong(): ActiveSong | null {
    return this.activeSong;
  }

  public setMuted(muted: boolean): boolean {
    if (!muted && !this.activeSong) {
      // Refuse to play any fake tune when no real song is chosen
      this.isMuted = true;
      this.pauseElement();
      return false;
    }
    this.isMuted = muted;
    if (muted) {
      this.pauseElement();
    } else {
      void this.startElementPlayback(false);
    }
    return true;
  }

  public replayFromStart() {
    if (!this.activeSong || this.isMuted) return;
    void this.startElementPlayback(true);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0.05, Math.min(1, vol));
    if (!this.isMuted && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public stopAll() {
    this.isMuted = true;
    this.pauseElement();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public hasActiveSong(): boolean {
    return this.activeSong !== null;
  }

  public hasLiveAudio(): boolean {
    return (
      !this.isMuted &&
      this.activeSong !== null &&
      this.isActuallyPlaying &&
      Boolean(this.streamDest?.stream?.getAudioTracks().length)
    );
  }

  public getAudioStream(): MediaStream | null {
    if (!this.hasLiveAudio()) return null;
    return this.streamDest?.stream ?? null;
  }
}

export const audioEngine = new RealSongAudioEngine();
