import { SoundTrack } from '../data/soundTracks';

/**
 * Self-contained Web Audio API synthesizer for ShayariFrame.
 * - Starts MUTED by default.
 * - Unlocks AudioContext reliably on first explicit Unmute click and awaits resume().
 * - Routes through a DynamicsCompressorNode for rich, loud, distortion-free playback
 *   on phone and laptop speakers.
 * - Provides optional MediaStreamAudioDestinationNode for animated status video recording.
 */
class ShayariAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private stepTimer: number | null = null;
  private currentTrack: SoundTrack | null = null;
  private stepIndex = 0;
  private isMuted = true;
  private volume = 0.8;
  private activationToken = 0;
  private listeners = new Set<(playing: boolean) => void>();

  public subscribe(cb: (playing: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private emit() {
    const active = !this.isMuted && this.currentTrack !== null;
    this.listeners.forEach((cb) => cb(active));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      if (typeof this.ctx.createMediaStreamDestination === 'function') {
        this.streamDest = this.ctx.createMediaStreamDestination();
        this.compressor.connect(this.streamDest);
      }
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    return this.streamDest?.stream ?? null;
  }

  private semiToHz(rootHz: number, semitone: number): number {
    return rootHz * Math.pow(2, semitone / 12);
  }

  private stopDrone() {
    this.droneOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    this.droneOscs = [];
    if (this.droneGain) {
      try {
        this.droneGain.disconnect();
      } catch {
        // ignore
      }
      this.droneGain = null;
    }
  }

  private startDrone(track: SoundTrack) {
    this.stopDrone();
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const isChristmas = track.style === 'christmas-bells' || track.style === 'silent-night';
    const isIndian = !isChristmas && track.style !== 'celebration-chime';
    const droneLevel = isChristmas ? 0.11 : isIndian ? 0.2 : 0.12;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isIndian ? 780 : 950;

    const gain = ctx.createGain();
    gain.gain.value = droneLevel;
    filter.connect(gain);
    gain.connect(this.masterGain);
    this.droneGain = gain;

    const intervals = isIndian ? [-12, -5, 0] : [-12, 0];
    intervals.forEach((semi, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = this.semiToHz(track.rootHz, semi);
      osc.detune.value = idx === 1 ? 4 : idx === 2 ? -4 : 0;
      osc.connect(filter);
      osc.start();
      this.droneOscs.push(osc);
    });
  }

  private triggerMelodyNote(track: SoundTrack, freq: number, durSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const isBell =
      track.style === 'christmas-bells' ||
      track.style === 'silent-night' ||
      track.style === 'celebration-chime';
    const isFlute = track.style === 'flute' || track.style === 'morning-raga';
    const isMantra = track.style === 'mantra' || track.style === 'night-lullaby';

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();

    if (isBell) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 3, now);
      const ovG = ctx.createGain();
      ovG.gain.value = 0.25;
      overtone.connect(ovG);
      ovG.connect(noteGain);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.45, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.85);
      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 2.0);
      overtone.stop(now + durSec * 2.0);
      return;
    }

    if (isFlute) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 4, now);
      const ovGain = ctx.createGain();
      ovGain.gain.value = 0.16;
      overtone.connect(ovGain);
      ovGain.connect(noteGain);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.42, now + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.45);
      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 1.6);
      overtone.stop(now + durSec * 1.6);
      return;
    }

    if (isMantra) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      const ovG = ctx.createGain();
      ovG.gain.value = 0.3;
      overtone.connect(ovG);
      ovG.connect(noteGain);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.4, now + 0.12);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.9);
      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 2.1);
      overtone.stop(now + durSec * 2.1);
      return;
    }

    // Rich Harmonium / Bhajan / Chalisa / Aarti / Festive Shehnai voice
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.style === 'festive-shehnai' ? 2400 : 1850, now);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    osc.detune.value = 5;
    overtone.detune.value = -5;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.45;
    const ovGain = ctx.createGain();
    ovGain.gain.value = 0.32;
    osc.connect(subGain);
    overtone.connect(ovGain);
    subGain.connect(filter);
    ovGain.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.44, now + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.35);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durSec * 1.5);
    overtone.stop(now + durSec * 1.5);
  }

  private triggerTempleBell(accent = 1) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [1046.5, 2093, 3136].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((0.18 / (idx + 1)) * accent, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 1.25 : 0.55));
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 1.35);
    });
  }

  private triggerSoftDrum(isDamru = false) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDamru ? 190 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(isDamru ? 92 : 56, now + 0.16);
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private clearLoop() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private startLoop(track: SoundTrack) {
    this.clearLoop();
    this.stepIndex = 0;
    const stepMs = Math.max(240, Math.round((60 / track.bpm) * 1000 * 0.72));
    const stepSec = stepMs / 1000;

    const tick = () => {
      if (this.isMuted || !this.ctx || !this.masterGain) return;
      const melody = track.melody || track.scale;
      const semi = melody[this.stepIndex % melody.length];
      if (semi !== null && semi !== undefined) {
        const freq = this.semiToHz(track.rootHz, semi);
        this.triggerMelodyNote(track, freq, stepSec);
      }

      const rhythm = track.rhythm;
      if (rhythm && rhythm.length > 0) {
        const hit = rhythm[this.stepIndex % rhythm.length];
        if (hit === 1) {
          this.triggerTempleBell(track.style === 'christmas-bells' ? 1.3 : 1.0);
        } else if (hit === 2) {
          this.triggerSoftDrum(track.style === 'shiva-damru');
        }
      }
      this.stepIndex += 1;
    };

    tick();
    this.stepTimer = window.setInterval(tick, stepMs);
  }

  private startPlaybackNow(ctx: AudioContext, track: SoundTrack) {
    if (this.isMuted || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(Math.max(0.05, this.volume * 0.85), ctx.currentTime, 0.025);
    this.startDrone(track);
    this.startLoop(track);
    this.emit();
  }

  private async activateTrack(track: SoundTrack) {
    const token = ++this.activationToken;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        // ignore if blocked
      }
    }
    if (token !== this.activationToken || this.isMuted || !this.masterGain) return;
    this.startPlaybackNow(ctx, track);
  }

  public playTrack(track: SoundTrack) {
    this.currentTrack = track;
    if (this.isMuted) {
      this.emit();
      return;
    }
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.activationToken += 1;
      this.startPlaybackNow(ctx, track);
    } else {
      void this.activateTrack(track);
    }
  }

  public setMuted(muted: boolean, track?: SoundTrack) {
    this.isMuted = muted;
    if (track) this.currentTrack = track;

    if (muted) {
      this.activationToken += 1;
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      this.clearLoop();
      this.stopDrone();
      this.emit();
      return;
    }

    if (this.currentTrack) {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'running') {
        this.activationToken += 1;
        this.startPlaybackNow(ctx, this.currentTrack);
      } else {
        void this.activateTrack(this.currentTrack);
      }
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0.05, Math.min(1, vol));
    if (!this.isMuted && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.85, this.ctx.currentTime, 0.04);
    }
  }

  public stopAll() {
    this.activationToken += 1;
    this.clearLoop();
    this.stopDrone();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    this.isMuted = true;
    this.emit();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }
}

export const audioEngine = new ShayariAudioEngine();
