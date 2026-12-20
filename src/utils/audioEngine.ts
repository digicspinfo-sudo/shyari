import { SoundTrack } from '../data/soundTracks';

/**
 * Self-contained Web Audio API synthesizer for ShayariFrame.
 * - Starts MUTED by default.
 * - AudioContext is only created/resumed after explicit user Unmute interaction.
 * - Produces warm devotional tanpura drones, temple bells/manjira, flute/bansuri,
 *   shehnai, damru/tabla pulses, and sparkling Christmas chimes.
 */
class ShayariAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private stepTimer: number | null = null;
  private currentTrack: SoundTrack | null = null;
  private stepIndex = 0;
  private isMuted = true;
  private volume = 0.55;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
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
    const droneLevel = isChristmas ? 0.045 : isIndian ? 0.085 : 0.05;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isIndian ? 540 : 680;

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
      osc.detune.value = idx === 1 ? 3 : idx === 2 ? -3 : 0;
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
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.0, now);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.22, now + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.9);
    } else if (isFlute) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      const ovGain = ctx.createGain();
      ovGain.gain.value = 0.14;
      overtone.connect(ovGain);
      ovGain.connect(noteGain);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.18, now + 0.09);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.35);
      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 1.5);
      overtone.stop(now + durSec * 1.5);
      return;
    } else if (isMantra) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq, now);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.14, now + 0.18);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.8);
    } else {
      // Warm harmonium / devotional chime / shehnai-inspired voice
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(track.style === 'festive-shehnai' ? 1600 : 1200, now);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq, now);
      osc.detune.value = 4;
      overtone.detune.value = -4;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.16;
      osc.connect(subGain);
      subGain.connect(filter);
      overtone.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.14, now + 0.045);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.25);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 1.4);
      overtone.stop(now + durSec * 1.4);
      return;
    }

    osc.connect(noteGain);
    overtone.connect(noteGain);
    noteGain.connect(this.masterGain);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + durSec * 2.0);
    overtone.stop(now + durSec * 2.0);
  }

  private triggerTempleBell(accent = 1) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [1318.5, 2637, 3951].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((0.05 / (idx + 1)) * accent, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 1.1 : 0.45));
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  private triggerSoftDrum(isDamru = false) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDamru ? 175 : 135, now);
    osc.frequency.exponentialRampToValueAtTime(isDamru ? 88 : 58, now + 0.14);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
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
    const stepMs = Math.max(240, Math.round((60 / track.bpm) * 1000 * 0.75));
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
          this.triggerTempleBell(track.style === 'christmas-bells' ? 1.25 : 0.9);
        } else if (hit === 2) {
          this.triggerSoftDrum(track.style === 'shiva-damru');
        }
      }
      this.stepIndex += 1;
    };

    tick();
    this.stepTimer = window.setInterval(tick, stepMs);
  }

  public playTrack(track: SoundTrack) {
    this.currentTrack = track;
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(this.volume * 0.48, ctx.currentTime, 0.08);
    this.startDrone(track);
    this.startLoop(track);
  }

  public setMuted(muted: boolean, track?: SoundTrack) {
    this.isMuted = muted;
    if (track) this.currentTrack = track;

    if (muted) {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      this.clearLoop();
      this.stopDrone();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(this.volume * 0.48, ctx.currentTime, 0.08);
    if (this.currentTrack) {
      this.startDrone(this.currentTrack);
      this.startLoop(this.currentTrack);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (!this.isMuted && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.48, this.ctx.currentTime, 0.05);
    }
  }

  public stopAll() {
    this.clearLoop();
    this.stopDrone();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }
}

export const audioEngine = new ShayariAudioEngine();
