/**
 * Smooth Web Audio & HTML5 Audio Engine
 * - Fades in from 0 to 0.8 over 1.5s on the first user tap
 * - Pause and resume fade smoothly over 300ms (never cuts abruptly)
 * - Uses custom audio file if configured in content.config.ts, otherwise synthesizes
 *   a warm, dreamy acoustic music-box / electric-piano romantic birthday waltz.
 */

export interface AudioState {
  isPlaying: boolean;
  progress: number; // 0..1
  currentTime: number;
  duration: number;
}

type Listener = (state: AudioState) => void;

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private initialized = false;
  private usingCustomFile = false;
  private loopTimer: number | null = null;
  private progressTimer: number | null = null;
  private voiceTimers: number[] = [];
  private voiceRaf: number | null = null;
  private listeners = new Set<Listener>();
  private elapsedSeconds = 0;
  private readonly synthLoopDuration = 48; // 48s warm romantic phrase loop
  private noteIndex = 0;
  private lastTickTime = 0;

  // Romantic music-box / piano arpeggio + gentle "Happy Birthday" inspired tender motif in F major
  private readonly sequence: Array<{ freq: number; bass?: number; dur: number }> = [
    // Warm introduction arpeggio (Fmaj7 -> Dm7 -> Bbmaj7 -> C9)
    { freq: 349.23, bass: 174.61, dur: 0.75 }, // F4
    { freq: 440.0, dur: 0.75 },                // A4
    { freq: 523.25, dur: 0.75 },               // C5
    { freq: 659.25, dur: 1.1 },                // E5
    { freq: 587.33, bass: 146.83, dur: 0.75 }, // D5
    { freq: 523.25, dur: 0.75 },               // C5
    { freq: 440.0, dur: 1.1 },                 // A4
    // Gentle tender birthday melody motif
    { freq: 392.0, bass: 130.81, dur: 0.55 },  // G4
    { freq: 392.0, dur: 0.35 },                // G4
    { freq: 440.0, bass: 174.61, dur: 0.9 },   // A4
    { freq: 392.0, dur: 0.9 },                 // G4
    { freq: 523.25, bass: 130.81, dur: 0.9 },  // C5
    { freq: 493.88, dur: 1.4 },                // B4
    { freq: 392.0, bass: 130.81, dur: 0.55 },  // G4
    { freq: 392.0, dur: 0.35 },                // G4
    { freq: 440.0, bass: 146.83, dur: 0.9 },   // A4
    { freq: 392.0, dur: 0.9 },                 // G4
    { freq: 587.33, bass: 196.0, dur: 0.9 },   // D5
    { freq: 523.25, bass: 130.81, dur: 1.4 },  // C5
    { freq: 392.0, bass: 174.61, dur: 0.55 },  // G4
    { freq: 392.0, dur: 0.35 },                // G4
    { freq: 783.99, bass: 174.61, dur: 0.9 },  // G5
    { freq: 659.25, dur: 0.9 },                // E5
    { freq: 523.25, bass: 146.83, dur: 0.9 },  // C5
    { freq: 493.88, dur: 0.9 },                // B4
    { freq: 440.0, bass: 116.54, dur: 1.3 },   // A4
    { freq: 698.46, bass: 116.54, dur: 0.55 }, // F5
    { freq: 698.46, dur: 0.35 },               // F5
    { freq: 659.25, bass: 130.81, dur: 0.9 },  // E5
    { freq: 523.25, dur: 0.9 },                // C5
    { freq: 587.33, bass: 196.0, dur: 0.9 },   // D5
    { freq: 523.25, bass: 174.61, dur: 1.8 },  // C5
  ];

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): AudioState {
    if (this.usingCustomFile && this.audioEl) {
      const duration = Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0 ? this.audioEl.duration : 1;
      return {
        isPlaying: this.isPlaying,
        progress: Math.min(1, this.audioEl.currentTime / duration),
        currentTime: this.audioEl.currentTime,
        duration,
      };
    }
    return {
      isPlaying: this.isPlaying,
      progress: (this.elapsedSeconds % this.synthLoopDuration) / this.synthLoopDuration,
      currentTime: this.elapsedSeconds % this.synthLoopDuration,
      duration: this.synthLoopDuration,
    };
  }

  private emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  async startOnFirstTap(songFile?: string): Promise<void> {
    if (this.initialized) {
      if (!this.isPlaying) {
        await this.resume();
      }
      return;
    }

    this.initialized = true;

    if (songFile && songFile.trim().length > 0) {
      try {
        const audio = new Audio(songFile);
        audio.loop = true;
        audio.volume = 0;
        await audio.play();
        this.audioEl = audio;
        this.usingCustomFile = true;
        this.isPlaying = true;
        this.fadeHtmlAudio(0, 0.8, 1500);
        this.startProgressTicker();
        this.emit();
        return;
      } catch {
        // Fallback seamlessly to Web Audio synthesizer
        this.usingCustomFile = false;
      }
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.8, this.ctx.currentTime + 1.5);
      this.masterGain.connect(this.ctx.destination);

      this.isPlaying = true;
      this.lastTickTime = performance.now();
      this.scheduleNextNote();
      this.startProgressTicker();
      this.emit();
    } catch {
      this.isPlaying = false;
      this.emit();
    }
  }

  private fadeHtmlAudio(from: number, to: number, durationMs: number, onComplete?: () => void) {
    if (!this.audioEl) return;
    const start = performance.now();
    const step = (now: number) => {
      if (!this.audioEl) return;
      const t = Math.min(1, (now - start) / durationMs);
      this.audioEl.volume = Math.max(0, Math.min(1, from + (to - from) * t));
      if (t < 1) {
        requestAnimationFrame(step);
      } else if (onComplete) {
        onComplete();
      }
    };
    requestAnimationFrame(step);
  }

  private playBellPianoTone(freq: number, gainPeak: number, durationSec: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + durationSec * 1.4);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.09, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(gainPeak, now + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 1.65);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec * 1.75);
    osc2.stop(now + durationSec * 1.75);
  }

  private scheduleNextNote() {
    if (!this.isPlaying || this.usingCustomFile) return;

    const step = this.sequence[this.noteIndex % this.sequence.length];
    this.noteIndex += 1;

    this.playBellPianoTone(step.freq, 0.14, step.dur);
    if (step.bass) {
      this.playBellPianoTone(step.bass, 0.09, step.dur * 1.9);
    }

    this.loopTimer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, step.dur * 1000);
  }

  private startProgressTicker() {
    if (this.progressTimer !== null) return;
    this.lastTickTime = performance.now();
    this.progressTimer = window.setInterval(() => {
      const now = performance.now();
      if (this.isPlaying && !this.usingCustomFile) {
        this.elapsedSeconds += (now - this.lastTickTime) / 1000;
      }
      this.lastTickTime = now;
      this.emit();
    }, 250);
  }

  async toggle(): Promise<void> {
    if (!this.initialized) {
      await this.startOnFirstTap();
      return;
    }
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.resume();
    }
  }

  pause(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.usingCustomFile && this.audioEl) {
      const currentVol = this.audioEl.volume;
      this.fadeHtmlAudio(currentVol, 0, 300, () => {
        if (!this.isPlaying && this.audioEl) {
          this.audioEl.pause();
        }
      });
    } else if (this.ctx && this.masterGain) {
      if (this.loopTimer !== null) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
    }

    this.emit();
  }

  async resume(): Promise<void> {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.lastTickTime = performance.now();

    if (this.usingCustomFile && this.audioEl) {
      try {
        await this.audioEl.play();
        this.fadeHtmlAudio(0, 0.8, 300);
      } catch {
        this.isPlaying = false;
      }
    } else if (this.ctx && this.masterGain) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.8, now + 0.3);
      this.scheduleNextNote();
    }

    this.emit();
  }

  restartTrack(): void {
    if (this.usingCustomFile && this.audioEl) {
      this.audioEl.currentTime = 0;
    } else {
      this.noteIndex = 0;
      this.elapsedSeconds = 0;
    }
    if (!this.isPlaying) {
      void this.toggle();
    } else {
      this.emit();
    }
  }

  private getSfxContext(): AudioContext | null {
    try {
      if (!this.sfxCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.sfxCtx = new AudioCtx();
      }
      if (this.sfxCtx.state === 'suspended') {
        void this.sfxCtx.resume();
      }
      return this.sfxCtx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Soft velvet curtain swoosh + warm harp shimmer when Curtain opens */
  playCurtainWhoosh(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Velvet fabric slide noise
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 1.6);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(720, now + 0.75);
    filter.frequency.exponentialRampToValueAtTime(180, now + 1.55);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.55);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 1.6);

    // Subtle warm harp chord (F4 - A4 - C5 - E5)
    [349.23, 440.0, 523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.12 + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + 1.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.35);
    });
  }

  /** Crackle fire ignition + rising celebratory balloon sparkles for AgeScreen */
  playFireAndBalloons(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm flame ignition whoosh + ember crackle
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 1.8);
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(950, now);
    lowpass.frequency.exponentialRampToValueAtTime(260, now + 1.65);

    const fireGain = ctx.createGain();
    fireGain.gain.setValueAtTime(0.001, now);
    fireGain.gain.linearRampToValueAtTime(0.18, now + 0.18);
    fireGain.gain.exponentialRampToValueAtTime(0.001, now + 1.75);

    noise.connect(lowpass);
    lowpass.connect(fireGain);
    fireGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 1.8);

    // Rising sparkly balloon chimes
    [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.45 + i * 0.22;
      osc.frequency.setValueAtTime(freq * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.48);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  /** Crisp physical cream-paper page turn rustle for the Scrapbook Diary */
  playPaperFlip(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.24);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(900, now);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2200, now);
    bandpass.frequency.exponentialRampToValueAtTime(1100, now + 0.22);
    bandpass.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.24);
  }

  /** Subtle iMessage-style crystal "ting" when an incoming message arrives */
  playMessageTing(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 880, offset: 0, dur: 0.18, gain: 0.08 },
      { freq: 1174.66, offset: 0.075, dur: 0.34, gain: 0.09 },
    ];
    notes.forEach(({ freq, offset, dur, gain }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(gain, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, now + offset + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  }

  /** Soft outgoing message whoosh/pop */
  playSendPop(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.085);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Tender 12-second acoustic birthday voice-note melody for PhoneChatScreen */
  playVoiceNote(
    onProgress: (progress: number, elapsedSec: number) => void,
    onEnd: () => void
  ): void {
    this.stopVoiceNote();
    const ctx = this.getSfxContext();
    const totalSec = 12;

    // Gentle acoustic lullaby phrase (Happy Birthday warm music-box dedication)
    const melody: Array<{ t: number; freq: number; dur: number }> = [
      { t: 0.0, freq: 392.0, dur: 0.48 },
      { t: 0.48, freq: 392.0, dur: 0.34 },
      { t: 0.85, freq: 440.0, dur: 0.72 },
      { t: 1.6, freq: 392.0, dur: 0.72 },
      { t: 2.35, freq: 523.25, dur: 0.75 },
      { t: 3.15, freq: 493.88, dur: 1.25 },
      { t: 4.55, freq: 392.0, dur: 0.48 },
      { t: 5.05, freq: 392.0, dur: 0.34 },
      { t: 5.42, freq: 440.0, dur: 0.72 },
      { t: 6.18, freq: 392.0, dur: 0.72 },
      { t: 6.95, freq: 587.33, dur: 0.78 },
      { t: 7.78, freq: 523.25, dur: 1.25 },
      { t: 9.15, freq: 659.25, dur: 0.65 },
      { t: 9.85, freq: 587.33, dur: 0.65 },
      { t: 10.55, freq: 523.25, dur: 1.35 },
    ];

    if (ctx) {
      melody.forEach((n) => {
        const id = window.setTimeout(() => {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const overtone = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          overtone.type = 'triangle';
          osc.frequency.setValueAtTime(n.freq, now);
          overtone.frequency.setValueAtTime(n.freq * 2, now);

          const og = ctx.createGain();
          og.gain.value = 0.12;

          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.11, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0007, now + n.dur * 1.4);

          osc.connect(g);
          overtone.connect(og);
          og.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          overtone.start(now);
          osc.stop(now + n.dur * 1.45);
          overtone.stop(now + n.dur * 1.45);
        }, n.t * 1000);
        this.voiceTimers.push(id);
      });
    }

    const start = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      if (elapsed >= totalSec) {
        onProgress(1, totalSec);
        this.stopVoiceNote();
        onEnd();
        return;
      }
      onProgress(elapsed / totalSec, elapsed);
      this.voiceRaf = requestAnimationFrame(tick);
    };
    this.voiceRaf = requestAnimationFrame(tick);
  }

  stopVoiceNote(): void {
    this.voiceTimers.forEach((id) => window.clearTimeout(id));
    this.voiceTimers = [];
    if (this.voiceRaf !== null) {
      cancelAnimationFrame(this.voiceRaf);
      this.voiceRaf = null;
    }
  }

  /** Warm sky-lantern shimmer chime when releasing a birthday wish lantern */
  playLanternChime(pitchOffset = 0): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = pentatonic[Math.abs(pitchOffset) % pentatonic.length];

    [base, base * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.08 : 0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  /** Joyful golden sparkle arpeggio when a scratch coupon is revealed */
  playScratchReveal(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  /** Soft wax-seal & brass-lock resonance when sealing the Time Capsule */
  playCapsuleSeal(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [293.66, 440.0, 587.33, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.95);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
