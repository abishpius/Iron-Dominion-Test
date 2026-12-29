import { Orchestra } from './instruments';
import { buildScore, Score, ScoreEvent } from './score';
import { SongId, SONGS } from './songs';

const LOOKAHEAD_SEC = 0.5;
const TICK_MS = 120;
const FADE_SEC = 1.6;

export function playEvent(orchestra: Orchestra, out: AudioNode, e: ScoreEvent, time: number, secPerBeat: number): void {
  if (e.kind === 'drum') orchestra.playDrum(out, e.drum, time, e.velocity);
  else orchestra.playNote(out, e.instrument, e.midi, time, e.beats * secPerBeat, e.velocity);
}

/** Dry signal plus a short synthetic hall, shared by every song. */
export function createMusicBus(ctx: BaseAudioContext, destination: AudioNode): GainNode {
  const input = ctx.createGain();
  const wet = ctx.createGain();
  const hall = ctx.createConvolver();
  const length = Math.floor(ctx.sampleRate * 1.5);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  hall.buffer = impulse;
  wet.gain.value = 0.28;
  input.connect(destination);
  input.connect(hall).connect(wet).connect(destination);
  return input;
}

/** Loops one song at a time, crossfading when it changes. */
export class MusicPlayer {
  private song: SongId | null = null;
  private volume = 0;
  private timer: number | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private orchestra: Orchestra | null = null;
  private channel: GainNode | null = null;
  private score: Score | null = null;
  private loopStart = 0;
  private next = 0;

  /** The context may not exist until the player's first click, so it is looked up on every tick. */
  constructor(private getContext: () => AudioContext | null) {}

  get current(): SongId | null {
    return this.song;
  }

  setVolume(volume: number): void {
    this.volume = volume;
    if (this.master) this.master.gain.setTargetAtTime(volume, this.master.context.currentTime, 0.05);
  }

  play(song: SongId): void {
    if (this.song === song) return;
    this.fadeOut();
    this.song = song;
    this.score = buildScore(SONGS[song]);
    this.timer ??= window.setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  stop(): void {
    this.fadeOut();
    this.song = null;
    this.score = null;
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  private fadeOut(): void {
    const old = this.channel;
    this.channel = null;
    if (!old) return;
    old.gain.setTargetAtTime(0, old.context.currentTime, FADE_SEC / 4);
    window.setTimeout(() => old.disconnect(), (FADE_SEC + LOOKAHEAD_SEC) * 1000);
  }

  private tick(): void {
    const ctx = this.getContext();
    const score = this.score;
    if (!score || !ctx || ctx.state !== 'running') return;

    if (!this.master || !this.bus || !this.orchestra) {
      this.master = ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(ctx.destination);
      this.bus = createMusicBus(ctx, this.master);
      this.orchestra = new Orchestra(ctx);
    }
    if (!this.channel) {
      this.channel = ctx.createGain();
      this.channel.gain.setValueAtTime(0, ctx.currentTime);
      this.channel.gain.linearRampToValueAtTime(score.gain, ctx.currentTime + FADE_SEC / 2);
      this.channel.connect(this.bus);
      this.loopStart = ctx.currentTime + 0.1;
      this.next = 0;
    }

    const secPerBeat = 60 / score.bpm;
    for (;;) {
      const event = score.events[this.next];
      const time = this.loopStart + event.beat * secPerBeat;
      if (time > ctx.currentTime + LOOKAHEAD_SEC) break;
      // Notes missed while the browser was busy are skipped instead of piling up
      if (this.volume > 0.01 && time >= ctx.currentTime - 0.05) {
        playEvent(this.orchestra, this.channel, event, Math.max(time, ctx.currentTime), secPerBeat);
      }
      this.next++;
      if (this.next === score.events.length) {
        this.next = 0;
        this.loopStart += score.beats * secPerBeat;
      }
    }
  }
}
