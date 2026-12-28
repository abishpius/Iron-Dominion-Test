// Synthesized local Web Audio FX & gentle medieval lute ambience (zero network dependencies)
class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private sfxVolume = 0.6;
  private musicVolume = 0.35;
  private musicTimer: number | null = null;
  private musicMode: 'none' | 'calm' | 'battle' = 'none';
  private stepIdx = 0;
  private lastHitSound = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVolumes(music: number, sfx: number): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
  }

  unlock(): void {
    this.ensureContext();
  }

  playSwordClash(heavy = false): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHitSound < 45) return;
    this.lastHitSound = nowMs;
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(heavy ? 185 : 320 + Math.random() * 110, t);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 65 : 110, t + (heavy ? 0.14 : 0.09));

    gain.gain.setValueAtTime(this.sfxVolume * (heavy ? 0.18 : 0.11), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.16 : 0.1));

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = heavy ? 620 : 1200;
    filter.Q.value = 1.6;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  playShieldBlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.12);
    gain.gain.setValueAtTime(this.sfxVolume * 0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playArrowShot(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640 + Math.random() * 80, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.09);
    gain.gain.setValueAtTime(this.sfxVolume * 0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playAbility(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    [330, 440, 554].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.045);
      gain.gain.setValueAtTime(this.sfxVolume * 0.13, t + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.26);
    });
  }

  playVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    const notes = [293.66, 369.99, 440, 587.33]; // D major horn fanfare
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + idx * 0.13);
      gain.gain.setValueAtTime(this.sfxVolume * 0.18, t + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.13 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.13);
      osc.stop(t + idx * 0.13 + 0.58);
    });
  }

  playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.08);
      gain.gain.setValueAtTime(this.sfxVolume * 0.15, t + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.48);
    });
  }

  playCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.01) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987, t);
    osc.frequency.setValueAtTime(1318, t + 0.06);
    gain.gain.setValueAtTime(this.sfxVolume * 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  startMusic(mode: 'calm' | 'battle'): void {
    if (this.musicMode === mode) return;
    this.stopMusic();
    this.musicMode = mode;
    this.stepIdx = 0;
    const calmNotes = [293.66, 329.63, 349.23, 440, 349.23, 329.63, 261.63, 293.66];
    const battleNotes = [146.83, 146.83, 174.61, 146.83, 220, 196, 174.61, 164.81];
    const interval = mode === 'battle' ? 280 : 620;

    this.musicTimer = window.setInterval(() => {
      if (this.musicVolume <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const notes = mode === 'battle' ? battleNotes : calmNotes;
      const freq = notes[this.stepIdx % notes.length];
      this.stepIdx++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mode === 'battle' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'battle' ? 420 : 900;

      const vol = this.musicVolume * (mode === 'battle' ? 0.065 : 0.055);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (mode === 'battle' ? 0.26 : 0.55));

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    }, interval);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicMode = 'none';
  }
}

export const SoundEngine = new SoundEngineClass();
