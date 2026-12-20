import { HookNote, SoundTrack } from '../data/soundTracks';

export interface PlaybackSnapshot {
  isPlaying: boolean;
  elapsedSec: number;
  durationSec: number;
  lyricCue: string;
  isCustomAudio: boolean;
}

export interface CustomAudioClip {
  file: File;
  url: string;
  name: string;
  totalDurationSec: number;
  startSec: number;
  clipDurationSec: 10 | 12 | 15;
}

/**
 * Studio-quality Web Audio synthesizer & custom MP3 hook trimmer.
 * - Strictly MUTED by default until explicit user Unmute.
 * - Uses PeriodicWave warm harmonics (no harsh sawtooth "oo-tu-boo" buzz).
 * - Adds stereo temple-hall reverb, crisp tabla/dholak taal grooves, and brass manjira.
 * - Uses precision ctx.currentTime lookahead scheduling for rock-steady, smooth 10–15s loops.
 * - Supports uploading a real MP3/WAV/M4A song trimmed to any exact 10–15s viral hook point.
 */
class ShayariAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private harmoniumWave: PeriodicWave | null = null;
  private shehnaiWave: PeriodicWave | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerId: number | null = null;
  private progressId: number | null = null;
  private loopStartCtxTime = 0;
  private nextNoteCtxTime = 0;
  private nextBeatCtxTime = 0;
  private noteIndex = 0;
  private beatIndex = 0;
  private totalLoopSec = 14;
  private currentLyric = '';

  private currentTrack: SoundTrack | null = null;
  private customClip: CustomAudioClip | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
  private customSourceNode: MediaElementAudioSourceNode | null = null;
  private customLoopTimer: number | null = null;

  private isMuted = true;
  private volume = 0.85;
  private activationToken = 0;
  private activeNodes = new Set<AudioNode>();
  private progressListeners = new Set<(snap: PlaybackSnapshot) => void>();

  public subscribe(cb: (snap: PlaybackSnapshot) => void): () => void {
    this.progressListeners.add(cb);
    return () => {
      this.progressListeners.delete(cb);
    };
  }

  private emitProgress() {
    const isPlaying = !this.isMuted && (this.customClip !== null || this.currentTrack !== null);
    let elapsed = 0;
    let duration = this.customClip
      ? this.customClip.clipDurationSec
      : this.currentTrack?.durationSec || 14;

    if (this.customClip && this.customAudioEl && isPlaying) {
      elapsed = Math.max(0, Math.min(duration, this.customAudioEl.currentTime - this.customClip.startSec));
    } else if (this.ctx && isPlaying && this.totalLoopSec > 0) {
      elapsed = ((this.ctx.currentTime - this.loopStartCtxTime) % this.totalLoopSec + this.totalLoopSec) % this.totalLoopSec;
      duration = this.totalLoopSec;
    }

    const snap: PlaybackSnapshot = {
      isPlaying,
      elapsedSec: elapsed,
      durationSec: duration,
      lyricCue: this.customClip ? this.customClip.name : this.currentLyric,
      isCustomAudio: this.customClip !== null,
    };
    this.progressListeners.forEach((cb) => cb(snap));
  }

  private createReverbImpulse(ctx: AudioContext, seconds = 1.65, decay = 2.4): AudioBuffer {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const white = Math.random() * 2 - 1;
        // Soft warm low-pass inside tail
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env * 0.65;
      }
    }
    return buffer;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 16;
      this.compressor.ratio.value = 3.5;
      this.compressor.attack.value = 0.008;
      this.compressor.release.value = 0.16;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0;

      this.dryGain = ctx.createGain();
      this.dryGain.gain.value = 0.88;

      this.wetGain = ctx.createGain();
      this.wetGain.gain.value = 0.26;

      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.createReverbImpulse(ctx, 1.55, 2.6);

      this.dryGain.connect(this.masterGain);
      this.reverb.connect(this.wetGain);
      this.wetGain.connect(this.masterGain);
      this.masterGain.connect(this.compressor);
      this.compressor.connect(ctx.destination);

      if (typeof ctx.createMediaStreamDestination === 'function') {
        this.streamDest = ctx.createMediaStreamDestination();
        this.compressor.connect(this.streamDest);
      }

      // Silky warm Indian harmonium wave (no harsh sawtooth buzz!)
      this.harmoniumWave = ctx.createPeriodicWave(
        new Float32Array([0, 0, 0, 0, 0, 0, 0]),
        new Float32Array([0, 1.0, 0.36, 0.16, 0.07, 0.03, 0.015])
      );
      // Expressive soft shehnai wave
      this.shehnaiWave = ctx.createPeriodicWave(
        new Float32Array([0, 0, 0, 0, 0, 0, 0, 0]),
        new Float32Array([0, 0.9, 0.45, 0.32, 0.16, 0.09, 0.04, 0.02])
      );
      this.noiseBuffer = this.createNoiseBuffer(ctx);
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    return this.streamDest?.stream ?? null;
  }

  private semiToHz(rootHz: number, semitone: number): number {
    return rootHz * Math.pow(2, semitone / 12);
  }

  private trackNode(node: AudioNode) {
    this.activeNodes.add(node);
  }

  private releaseNode(node: AudioNode) {
    this.activeNodes.delete(node);
  }

  private connectVoice(node: AudioNode, wetAmount = 0.25) {
    if (!this.dryGain || !this.reverb) return;
    node.connect(this.dryGain);
    if (wetAmount > 0) {
      node.connect(this.reverb);
    }
  }

  private scheduleNote(
    track: SoundTrack,
    freq: number,
    startTime: number,
    durSec: number
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.dryGain) return;

    const g = ctx.createGain();
    const osc = ctx.createOscillator();
    const endTime = startTime + Math.max(0.14, durSec);

    if (track.style === 'christmas-celesta' || track.style === 'silent-night') {
      // Crystal clear music-box / celesta bell
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, startTime);
      const ov = ctx.createOscillator();
      const ovG = ctx.createGain();
      ov.type = 'sine';
      ov.frequency.setValueAtTime(freq * 4, startTime);
      ovG.gain.value = 0.16;
      ov.connect(ovG);
      ovG.connect(g);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.32, startTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.55);
      osc.connect(g);
      this.connectVoice(g, 0.35);

      osc.start(startTime);
      ov.start(startTime);
      osc.stop(endTime + 0.6);
      ov.stop(endTime + 0.6);
      return;
    }

    if (track.style === 'bansuri') {
      // Silky airy bansuri flute with gentle vibrato
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, startTime);

      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.type = 'sine';
      vib.frequency.value = 5.2;
      vibG.gain.value = freq * 0.011;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      // Gentle breath puff at onset
      if (this.noiseBuffer) {
        const breath = ctx.createBufferSource();
        breath.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = freq * 2.5;
        bp.Q.value = 2.8;
        const bG = ctx.createGain();
        bG.gain.setValueAtTime(0.0001, startTime);
        bG.gain.linearRampToValueAtTime(0.04, startTime + 0.02);
        bG.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
        breath.connect(bp);
        bp.connect(bG);
        bG.connect(this.dryGain);
        breath.start(startTime);
        breath.stop(startTime + 0.12);
      }

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.32, startTime + 0.045);
      g.gain.setValueAtTime(0.28, Math.max(startTime + 0.05, endTime - 0.08));
      g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.18);
      osc.connect(g);
      this.connectVoice(g, 0.35);

      osc.start(startTime);
      vib.start(startTime);
      osc.stop(endTime + 0.22);
      vib.stop(endTime + 0.22);
      return;
    }

    if (track.style === 'sitar') {
      // Plucked resonant sitar/acoustic string
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 6, startTime);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.4, endTime + 0.35);
      osc.setPeriodicWave(this.shehnaiWave || this.harmoniumWave!);
      osc.frequency.setValueAtTime(freq * 2, startTime);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.36, startTime + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.42);
      osc.connect(lp);
      lp.connect(g);
      this.connectVoice(g, 0.3);

      osc.start(startTime);
      osc.stop(endTime + 0.46);
      return;
    }

    if (track.style === 'piano-soft') {
      // Warm acoustic piano chord tone
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, startTime);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 2, startTime);
      const ov = ctx.createOscillator();
      const ovG = ctx.createGain();
      ov.type = 'sine';
      ov.frequency.setValueAtTime(freq, startTime);
      ovG.gain.value = 0.38;
      ov.connect(ovG);
      ovG.connect(lp);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.34, startTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.48);
      osc.connect(lp);
      lp.connect(g);
      this.connectVoice(g, 0.3);

      osc.start(startTime);
      ov.start(startTime);
      osc.stop(endTime + 0.52);
      ov.stop(endTime + 0.52);
      return;
    }

    if (track.style === 'mantra' || track.style === 'shiva-damru') {
      // Deep resonant singing-bowl / sacred voice
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      const ov = ctx.createOscillator();
      const ovG = ctx.createGain();
      ov.type = 'triangle';
      ov.frequency.setValueAtTime(freq * 2, startTime);
      ovG.gain.value = 0.22;
      ov.connect(ovG);
      ovG.connect(g);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.35, startTime + 0.07);
      g.gain.setValueAtTime(0.3, Math.max(startTime + 0.08, endTime - 0.1));
      g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.32);
      osc.connect(g);
      this.connectVoice(g, 0.4);

      osc.start(startTime);
      ov.start(startTime);
      osc.stop(endTime + 0.35);
      ov.stop(endTime + 0.35);
      return;
    }

    // Warm, crystal-clear Harmonium / Aarti / Shehnai using PeriodicWave (ZERO buzz!)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(track.style === 'shehnai' ? 2100 : 1550, startTime);

    osc.setPeriodicWave(
      (track.style === 'shehnai' ? this.shehnaiWave : this.harmoniumWave)!
    );
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle acoustic octave warmth for full devotional sound
    const upper = ctx.createOscillator();
    const upperG = ctx.createGain();
    upper.type = 'sine';
    upper.frequency.setValueAtTime(freq * 2, startTime);
    upperG.gain.value = 0.28;
    upper.connect(upperG);
    upperG.connect(lp);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(0.34, startTime + 0.025);
    g.gain.setValueAtTime(0.29, Math.max(startTime + 0.03, endTime - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, endTime + 0.09);

    osc.connect(lp);
    lp.connect(g);
    this.connectVoice(g, 0.28);

    this.trackNode(osc);
    osc.onended = () => this.releaseNode(osc);

    osc.start(startTime);
    upper.start(startTime);
    osc.stop(endTime + 0.12);
    upper.stop(endTime + 0.12);
  }

  private scheduleSoftPadChord(rootHz: number, startTime: number, durSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.dryGain) return;
    // Soft quiet harmonic chord bed (barely audible silk support, never muddy!)
    [0, 7].forEach((semi) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.semiToHz(rootHz, semi - 12), startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.055, startTime + 0.18);
      g.gain.setValueAtTime(0.05, Math.max(startTime + 0.2, startTime + durSec - 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec + 0.08);
      osc.connect(g);
      g.connect(this.dryGain!);
      osc.start(startTime);
      osc.stop(startTime + durSec + 0.1);
    });
  }

  private scheduleManjira(startTime: number, gainLevel = 0.065) {
    const ctx = this.ctx;
    if (!ctx || !this.dryGain) return;
    [3250, 4420, 5880].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(gainLevel / (idx + 1), startTime + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
      osc.connect(g);
      g.connect(this.dryGain!);
      osc.start(startTime);
      osc.stop(startTime + 0.18);
    });
  }

  private scheduleTablaHit(startTime: number, type: 'dha' | 'na' | 'ge' | 'damru') {
    const ctx = this.ctx;
    if (!ctx || !this.dryGain) return;

    if (type === 'dha' || type === 'ge' || type === 'damru') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'damru' ? 195 : 138, startTime);
      osc.frequency.exponentialRampToValueAtTime(type === 'damru' ? 92 : 64, startTime + 0.12);
      g.gain.setValueAtTime(type === 'damru' ? 0.28 : 0.24, startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2);
      osc.connect(g);
      g.connect(this.dryGain);
      osc.start(startTime);
      osc.stop(startTime + 0.22);
    }

    if (type === 'dha' || type === 'na') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, startTime);
      osc.frequency.exponentialRampToValueAtTime(245, startTime + 0.06);
      g.gain.setValueAtTime(0.16, startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
      osc.connect(g);
      g.connect(this.dryGain);
      osc.start(startTime);
      osc.stop(startTime + 0.13);
    }
  }

  private scheduleBeatPercussion(track: SoundTrack, beatIdx: number, t: number) {
    const step8 = beatIdx % 8;
    const step6 = beatIdx % 6;

    switch (track.taal) {
      case 'keherva':
        // Classic Bollywood/Bhajan 8-beat Keherva taal
        if (step8 === 0) {
          this.scheduleTablaHit(t, 'dha');
          this.scheduleManjira(t, 0.06);
        } else if (step8 === 2) {
          this.scheduleTablaHit(t, 'na');
        } else if (step8 === 3) {
          this.scheduleTablaHit(t, 'ge');
        } else if (step8 === 4) {
          this.scheduleTablaHit(t, 'na');
          this.scheduleManjira(t, 0.055);
        } else if (step8 === 6) {
          this.scheduleTablaHit(t, 'dha');
        }
        break;
      case 'aarti':
        if (step8 % 2 === 0) this.scheduleManjira(t, 0.08);
        if (step8 === 0 || step8 === 4) this.scheduleTablaHit(t, 'dha');
        if (step8 === 2 || step8 === 6) this.scheduleTablaHit(t, 'na');
        break;
      case 'damru':
        if (step8 === 0 || step8 === 3 || step8 === 6) this.scheduleTablaHit(t, 'damru');
        if (step8 === 4) this.scheduleManjira(t, 0.065);
        break;
      case 'dadra':
        if (step6 === 0) {
          this.scheduleTablaHit(t, 'dha');
          this.scheduleManjira(t, 0.045);
        } else if (step6 === 3) {
          this.scheduleTablaHit(t, 'na');
        }
        break;
      case 'sleigh':
        this.scheduleManjira(t, step8 % 2 === 0 ? 0.075 : 0.045);
        break;
      case 'waltz':
        if (step6 === 0) this.scheduleManjira(t, 0.04);
        break;
      case 'calm':
      default:
        if (step8 === 0) this.scheduleManjira(t, 0.035);
        break;
    }
  }

  private clearSchedulers() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.progressId !== null) {
      window.clearInterval(this.progressId);
      this.progressId = null;
    }
    if (this.customLoopTimer !== null) {
      window.clearInterval(this.customLoopTimer);
      this.customLoopTimer = null;
    }
  }

  private runSynthScheduler(track: SoundTrack) {
    const ctx = this.ctx;
    if (!ctx) return;

    this.clearSchedulers();
    const beatSec = 60 / track.bpm;
    const totalBeats = track.notes.reduce((sum, n) => sum + n[1], 0);
    this.totalLoopSec = Math.max(10, totalBeats * beatSec);

    this.noteIndex = 0;
    this.beatIndex = 0;
    this.loopStartCtxTime = ctx.currentTime + 0.03;
    this.nextNoteCtxTime = this.loopStartCtxTime;
    this.nextBeatCtxTime = this.loopStartCtxTime;
    this.currentLyric = track.hookLine;

    const lookaheadSec = 0.22;

    const scheduleTick = () => {
      if (this.isMuted || !this.ctx) return;
      const horizon = this.ctx.currentTime + lookaheadSec;

      while (this.nextNoteCtxTime < horizon) {
        const noteTuple: HookNote = track.notes[this.noteIndex % track.notes.length];
        const [semi, beats, lyricCue] = noteTuple;
        const durSec = beats * beatSec;

        if (lyricCue) {
          this.currentLyric = lyricCue;
        }
        if (semi !== null) {
          this.scheduleNote(track, this.semiToHz(track.rootHz, semi), this.nextNoteCtxTime, durSec * 0.92);
        }

        // Gentle chord pad every loop restart or midpoint
        if (this.noteIndex % track.notes.length === 0) {
          this.scheduleSoftPadChord(track.rootHz, this.nextNoteCtxTime, Math.min(4, durSec * 3.5));
          this.loopStartCtxTime = this.nextNoteCtxTime;
        }

        this.nextNoteCtxTime += durSec;
        this.noteIndex += 1;
      }

      while (this.nextBeatCtxTime < horizon) {
        this.scheduleBeatPercussion(track, this.beatIndex, this.nextBeatCtxTime);
        this.nextBeatCtxTime += beatSec * 0.5; // 8th-note groove precision
        this.beatIndex += 1;
      }
    };

    scheduleTick();
    this.schedulerId = window.setInterval(scheduleTick, 75);
    this.progressId = window.setInterval(() => this.emitProgress(), 120);
  }

  private async ensureCustomAudioElement(clip: CustomAudioClip) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!this.customAudioEl) {
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      el.preload = 'auto';
      this.customAudioEl = el;
      this.customSourceNode = ctx.createMediaElementSource(el);
      this.customSourceNode.connect(this.masterGain);
    }
    if (this.customAudioEl.src !== clip.url) {
      this.customAudioEl.src = clip.url;
    }
  }

  private async startCustomClip(clip: CustomAudioClip) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }
    await this.ensureCustomAudioElement(clip);
    if (this.isMuted || !this.customAudioEl) return;

    this.clearSchedulers();
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.03);

    this.customAudioEl.currentTime = clip.startSec;
    this.customAudioEl.volume = 1;
    try {
      await this.customAudioEl.play();
    } catch {
      // autoplay blocked
    }

    this.progressId = window.setInterval(() => {
      if (!this.customAudioEl || !this.customClip || this.isMuted) return;
      const endSec = this.customClip.startSec + this.customClip.clipDurationSec;
      if (this.customAudioEl.currentTime >= endSec || this.customAudioEl.ended) {
        this.customAudioEl.currentTime = this.customClip.startSec;
        void this.customAudioEl.play().catch(() => {});
      }
      this.emitProgress();
    }, 100);
    this.emitProgress();
  }

  public setCustomClip(clip: CustomAudioClip | null) {
    if (this.customClip && this.customClip.url !== clip?.url) {
      URL.revokeObjectURL(this.customClip.url);
    }
    this.customClip = clip;
    if (!clip && this.customAudioEl) {
      this.customAudioEl.pause();
    }
    if (!this.isMuted) {
      if (clip) {
        void this.startCustomClip(clip);
      } else if (this.currentTrack) {
        this.playTrack(this.currentTrack);
      }
    } else {
      this.emitProgress();
    }
  }

  public getCustomClip(): CustomAudioClip | null {
    return this.customClip;
  }

  private startPlaybackNow(ctx: AudioContext, track: SoundTrack) {
    if (this.isMuted || !this.masterGain) return;
    if (this.customAudioEl) this.customAudioEl.pause();
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(Math.max(0.05, this.volume * 0.92), ctx.currentTime, 0.025);
    this.runSynthScheduler(track);
    this.emitProgress();
  }

  private async activateTrack(track: SoundTrack) {
    const token = ++this.activationToken;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }
    if (token !== this.activationToken || this.isMuted || !this.masterGain) return;
    this.startPlaybackNow(ctx, track);
  }

  public playTrack(track: SoundTrack) {
    this.currentTrack = track;
    this.currentLyric = track.hookLine;
    // Selecting a built-in track clears any active custom MP3 override
    if (this.customClip) {
      this.customAudioEl?.pause();
      this.customClip = null;
    }
    if (this.isMuted) {
      this.emitProgress();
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
    if (track) {
      this.currentTrack = track;
      this.currentLyric = track.hookLine;
    }

    if (muted) {
      this.activationToken += 1;
      this.clearSchedulers();
      if (this.customAudioEl) this.customAudioEl.pause();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      this.emitProgress();
      return;
    }

    if (this.customClip) {
      void this.startCustomClip(this.customClip);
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

  public replayFromStart() {
    if (this.isMuted) return;
    if (this.customClip) {
      void this.startCustomClip(this.customClip);
    } else if (this.currentTrack && this.ctx) {
      this.startPlaybackNow(this.ctx, this.currentTrack);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0.05, Math.min(1, vol));
    if (!this.isMuted && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.92, this.ctx.currentTime, 0.04);
    }
  }

  public stopAll() {
    this.activationToken += 1;
    this.clearSchedulers();
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    this.isMuted = true;
    this.emitProgress();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getVolume(): number {
    return this.volume;
  }
}

export const audioEngine = new ShayariAudioEngine();
