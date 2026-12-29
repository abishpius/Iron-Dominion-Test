// Every instrument is synthesized, so the soundtrack adds nothing to the download size.

export type Instrument =
  | 'lute' | 'koto' | 'oud' | 'guitar' | 'harp' // plucked strings
  | 'recorder' | 'shakuhachi' | 'ney' // winds
  | 'fiddle' | 'horseFiddle' // bowed strings
  | 'horn' | 'accordion' | 'choir' | 'drone' | 'warBass';

export type Drum = 'frame' | 'war' | 'taiko' | 'dum' | 'tek' | 'shaker' | 'tambourine' | 'block';

interface PluckVoice { ring: number; brightness: number; damping: number; gain: number }

const PLUCKED: Partial<Record<Instrument, PluckVoice>> = {
  lute: { ring: 1.9, brightness: 0.55, damping: 0.5, gain: 0.5 },
  koto: { ring: 2.6, brightness: 0.85, damping: 0.32, gain: 0.5 },
  oud: { ring: 1.2, brightness: 0.4, damping: 0.5, gain: 0.62 },
  guitar: { ring: 1.4, brightness: 0.7, damping: 0.42, gain: 0.45 },
  harp: { ring: 3, brightness: 0.35, damping: 0.45, gain: 0.5 },
};

interface SustainedVoice {
  wave: OscillatorType;
  partials: [ratio: number, gain: number, detune: number][];
  attack: number;
  release: number;
  cutoff: number; // low-pass, as a multiple of the note frequency
  vibrato: number; // cents
  scoop: number; // cents below the note where it starts
  breath: number;
  gain: number;
}

const SUSTAINED: Partial<Record<Instrument, SustainedVoice>> = {
  recorder: { wave: 'sine', partials: [[1, 1, 0], [2, 0.12, 0], [3, 0.16, 0]], attack: 0.05, release: 0.12, cutoff: 6, vibrato: 9, scoop: 15, breath: 0.03, gain: 0.13 },
  shakuhachi: { wave: 'sine', partials: [[1, 1, 0], [2, 0.3, 0], [3, 0.08, 0]], attack: 0.12, release: 0.3, cutoff: 5, vibrato: 26, scoop: 90, breath: 0.12, gain: 0.12 },
  ney: { wave: 'sine', partials: [[1, 1, 0], [2, 0.38, 0], [3, 0.2, 0]], attack: 0.08, release: 0.2, cutoff: 5, vibrato: 20, scoop: 55, breath: 0.09, gain: 0.115 },
  fiddle: { wave: 'sawtooth', partials: [[1, 1, 0], [1, 0.5, 5]], attack: 0.09, release: 0.18, cutoff: 4.5, vibrato: 14, scoop: 20, breath: 0, gain: 0.085 },
  horseFiddle: { wave: 'sawtooth', partials: [[1, 1, 0], [1, 0.6, -7]], attack: 0.07, release: 0.16, cutoff: 3.2, vibrato: 24, scoop: 60, breath: 0.015, gain: 0.1 },
  horn: { wave: 'sawtooth', partials: [[1, 1, 0], [1, 0.6, 4]], attack: 0.11, release: 0.22, cutoff: 2.4, vibrato: 5, scoop: 12, breath: 0, gain: 0.1 },
  accordion: { wave: 'sawtooth', partials: [[1, 0.7, -8], [1, 0.7, 8], [2, 0.25, 0]], attack: 0.045, release: 0.09, cutoff: 5, vibrato: 0, scoop: 0, breath: 0, gain: 0.07 },
  choir: { wave: 'triangle', partials: [[1, 1, -6], [1, 1, 6], [2, 0.2, 3]], attack: 0.5, release: 0.7, cutoff: 3, vibrato: 10, scoop: 0, breath: 0.01, gain: 0.075 },
  drone: { wave: 'sawtooth', partials: [[1, 1, -4], [1, 1, 4], [1.5, 0.35, 0]], attack: 0.6, release: 0.8, cutoff: 3, vibrato: 0, scoop: 0, breath: 0, gain: 0.05 },
  warBass: { wave: 'sawtooth', partials: [[1, 1, 0]], attack: 0.005, release: 0.12, cutoff: 2.6, vibrato: 0, scoop: 0, breath: 0, gain: 0.19 },
};

interface DrumVoice { pitch: number; drop: number; length: number; tone: number; noise: number; filter: number; type: BiquadFilterType }

const DRUMS: Record<Drum, DrumVoice> = {
  frame: { pitch: 150, drop: 82, length: 0.28, tone: 0.34, noise: 0.05, filter: 900, type: 'lowpass' },
  war: { pitch: 105, drop: 48, length: 0.55, tone: 0.55, noise: 0.08, filter: 420, type: 'lowpass' },
  taiko: { pitch: 125, drop: 55, length: 0.75, tone: 0.55, noise: 0.1, filter: 600, type: 'lowpass' },
  dum: { pitch: 165, drop: 74, length: 0.3, tone: 0.4, noise: 0.03, filter: 700, type: 'lowpass' },
  tek: { pitch: 420, drop: 330, length: 0.07, tone: 0.08, noise: 0.16, filter: 2600, type: 'bandpass' },
  shaker: { pitch: 0, drop: 0, length: 0.06, tone: 0, noise: 0.05, filter: 6000, type: 'highpass' },
  tambourine: { pitch: 0, drop: 0, length: 0.13, tone: 0, noise: 0.06, filter: 7500, type: 'highpass' },
  block: { pitch: 820, drop: 780, length: 0.06, tone: 0.14, noise: 0.02, filter: 1800, type: 'bandpass' },
};

export const midiToFreq = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Small seeded generator, so a plucked string always sounds the same. */
function seededNoise(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

/** Plays instruments into one audio context, keeping rendered strings for reuse. */
export class Orchestra {
  private strings = new Map<string, { buffer: AudioBuffer; rate: number }>();
  private noise: AudioBuffer;

  constructor(private ctx: BaseAudioContext) {
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    const rand = seededNoise(7);
    for (let i = 0; i < data.length; i++) data[i] = rand();
  }

  playNote(out: AudioNode, instrument: Instrument, midi: number, time: number, length: number, velocity: number): void {
    const pluck = PLUCKED[instrument];
    if (pluck) this.playPluck(out, instrument, pluck, midi, time, velocity);
    else this.playSustained(out, SUSTAINED[instrument]!, midi, time, length, velocity);
  }

  playDrum(out: AudioNode, drum: Drum, time: number, velocity: number): void {
    const { ctx } = this;
    const d = DRUMS[drum];
    if (d.tone > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(d.pitch, time);
      osc.frequency.exponentialRampToValueAtTime(d.drop, time + d.length * 0.35);
      gain.gain.setValueAtTime(d.tone * velocity, time);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + d.length);
      osc.connect(gain).connect(out);
      osc.start(time);
      osc.stop(time + d.length);
    }
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const noiseLength = Math.min(d.length, 0.13);
    src.buffer = this.noise;
    filter.type = d.type;
    filter.frequency.value = d.filter;
    gain.gain.setValueAtTime(d.noise * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + noiseLength);
    src.connect(filter).connect(gain).connect(out);
    src.start(time, (time * 0.37) % 0.8, noiseLength);
  }

  /** Karplus-Strong plucked string: a burst of noise fed back through a damped delay. */
  private getString(name: string, v: PluckVoice, midi: number): { buffer: AudioBuffer; rate: number } {
    const key = `${name}:${midi}`;
    const cached = this.strings.get(key);
    if (cached) return cached;

    const sr = this.ctx.sampleRate;
    const freq = midiToFreq(midi);
    const period = Math.max(2, Math.round(sr / freq - v.damping));
    const buffer = this.ctx.createBuffer(1, Math.ceil(sr * v.ring), sr);
    const y = buffer.getChannelData(0);
    const rand = seededNoise(midi * 97 + name.length);
    let soft = 0;
    let mean = 0;
    for (let i = 0; i < period; i++) {
      soft += v.brightness * (rand() - soft);
      y[i] = soft;
      mean += soft / period;
    }
    for (let i = 0; i < period; i++) y[i] -= mean;
    const feedback = 0.001 ** (1 / (freq * v.ring));
    for (let i = period; i < y.length; i++) {
      const previous = i - period - 1 >= 0 ? y[i - period - 1] : 0;
      y[i] = feedback * ((1 - v.damping) * y[i - period] + v.damping * previous);
    }
    let peak = 0;
    for (const s of y) peak = Math.max(peak, Math.abs(s));
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < y.length; i++) {
      y[i] = (y[i] / peak) * Math.min(1, (y.length - i) / fade);
    }
    const made = { buffer, rate: freq / (sr / (period + v.damping)) }; // corrects the rounded period
    this.strings.set(key, made);
    return made;
  }

  private playPluck(out: AudioNode, name: string, v: PluckVoice, midi: number, time: number, velocity: number): void {
    const { buffer, rate } = this.getString(name, v, midi);
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    gain.gain.value = v.gain * velocity;
    src.connect(gain).connect(out);
    src.start(time);
  }

  private playSustained(out: AudioNode, v: SustainedVoice, midi: number, time: number, length: number, velocity: number): void {
    const { ctx } = this;
    const freq = midiToFreq(midi);
    const end = time + length;
    const attack = Math.min(v.attack, length * 0.4);
    const stop = end + v.release * 3;

    const level = ctx.createGain();
    const peak = v.gain * velocity;
    level.gain.setValueAtTime(0, time);
    level.gain.linearRampToValueAtTime(peak, time + attack);
    level.gain.linearRampToValueAtTime(peak * 0.8, end);
    level.gain.setTargetAtTime(0, end, v.release * 0.5);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(9000, Math.max(350, freq * v.cutoff));
    filter.connect(level).connect(out);

    let vibrato: GainNode | null = null;
    if (v.vibrato > 0 && length > 0.35) {
      const lfo = ctx.createOscillator();
      vibrato = ctx.createGain();
      lfo.frequency.value = 5.2;
      vibrato.gain.setValueAtTime(0, time + 0.15);
      vibrato.gain.linearRampToValueAtTime(v.vibrato, time + 0.5);
      lfo.connect(vibrato);
      lfo.start(time);
      lfo.stop(stop);
    }
    for (const [ratio, gain, detune] of v.partials) {
      const osc = ctx.createOscillator();
      const mix = ctx.createGain();
      osc.type = v.wave;
      osc.frequency.value = freq * ratio;
      osc.detune.setValueAtTime(detune - v.scoop, time);
      osc.detune.linearRampToValueAtTime(detune, time + Math.min(0.14, length * 0.4));
      vibrato?.connect(osc.detune);
      mix.gain.value = gain;
      osc.connect(mix).connect(filter);
      osc.start(time);
      osc.stop(stop);
    }
    if (v.breath > 0) {
      const src = ctx.createBufferSource();
      const mix = ctx.createGain();
      src.buffer = this.noise;
      src.loop = true;
      mix.gain.value = v.breath;
      src.connect(mix).connect(filter);
      src.start(time);
      src.stop(stop);
    }
  }
}
