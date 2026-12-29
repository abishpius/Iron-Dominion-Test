import { MusicPlayer } from './music/MusicPlayer';
import type { KingdomId } from './music/songs';

// Synthesized local Web Audio FX and music (zero network dependencies)
class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private sfxVolume = 0.6;
  private music = new MusicPlayer(() => this.ctx);
  private kingdom: KingdomId | null = null;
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
    this.music.setVolume(Math.max(0, Math.min(1, music)));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
  }

  unlock(): void {
    this.ensureContext();
  }

  /** Browsers only allow sound after a click or key press, and it should stop while the game is hidden. */
  attachToPage(): () => void {
    const unlock = () => this.unlock();
    const onVisibility = () => {
      if (document.hidden) this.ctx?.suspend().catch(() => {});
      else if (this.ctx) this.ensureContext();
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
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

  /** Plays the theme of the kingdom the hero is in; keeps going if it is already playing. */
  playKingdomMusic(kingdom: KingdomId): void {
    this.kingdom = kingdom;
    this.music.play(kingdom);
  }

  playBattleMusic(): void {
    this.music.play('battle');
  }

  /** Returns to the kingdom theme that was playing before the battle, if there was one. */
  endBattleMusic(): void {
    if (this.kingdom) this.music.play(this.kingdom);
    else this.music.stop();
  }

  stopMusic(): void {
    this.kingdom = null;
    this.music.stop();
  }
}

export const SoundEngine = new SoundEngineClass();
