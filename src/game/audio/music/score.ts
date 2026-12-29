import { Drum, Instrument } from './instruments';
import { Song } from './songs';

export type ScoreEvent = { beat: number; velocity: number } & (
  | { kind: 'note'; instrument: Instrument; midi: number; beats: number }
  | { kind: 'drum'; drum: Drum }
);

export interface Score {
  bpm: number;
  gain: number;
  beats: number; // length of the whole loop
  events: ScoreEvent[]; // in time order
}

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CHORD_TONES: Record<string, [number, number, number]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  sus4: [0, 5, 7],
  '5': [0, 7, 12],
};

export function noteToMidi(note: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(note);
  if (!m) throw new Error(`Bad note "${note}"`);
  return PITCH[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}

/** Midi notes of a chord whose root sits in the given octave. */
export function chordToMidi(chord: string, octave: number): [number, number, number] {
  const m = /^([A-G][#b]?)(m|sus4|5)?$/.exec(chord);
  if (!m) throw new Error(`Bad chord "${chord}"`);
  const root = noteToMidi(`${m[1]}${octave}`);
  return CHORD_TONES[m[2] ?? ''].map((i) => root + i) as [number, number, number];
}

export function parseMelody(melody: string): { midi: number | null; beats: number }[][] {
  return melody.split('|').map((bar) =>
    bar.trim().split(/\s+/).map((token) => {
      const [note, beats] = token.split(':');
      return { midi: note === 'r' ? null : noteToMidi(note), beats: Number(beats) };
    })
  );
}

/** Writes out every note and drum hit of one full loop. */
export function buildScore(song: Song): Score {
  const events: ScoreEvent[] = [];
  const bar = song.beatsPerBar;
  let start = 0;

  for (const part of song.form) {
    const theme = song.themes[part.theme];
    const chords = theme.chords.split(' ');

    chords.forEach((name, i) => {
      const at = start + i * bar;
      const tone = (octave: number, step: number) => chordToMidi(name, octave)[step % 3] + 12 * Math.floor(step / 3);

      if (part.accompaniment && song.accompaniment) {
        const { instrument, octave, steps } = song.accompaniment;
        steps.forEach((step, s) => {
          if (step === null) return;
          const beats = bar / steps.length;
          for (const t of Array.isArray(step) ? step : [step]) {
            events.push({ kind: 'note', instrument, midi: tone(octave, t), beat: at + s * beats, beats, velocity: s === 0 ? 0.95 : 0.7 });
          }
        });
      }
      if (part.bass && song.bass) {
        const { instrument, octave, steps } = song.bass;
        steps.forEach((step, s) => {
          if (step === null) return;
          const beats = bar / steps.length;
          events.push({ kind: 'note', instrument, midi: tone(octave, step), beat: at + s * beats, beats, velocity: 0.95 });
        });
      }
      if (part.pad && song.pad) {
        const { instrument, octave } = song.pad;
        for (const midi of chordToMidi(name, octave)) {
          events.push({ kind: 'note', instrument, midi, beat: at, beats: bar, velocity: 0.6 });
        }
      }
      if (part.drums && song.drums) {
        for (const [drum, pattern] of Object.entries(song.drums[part.drums])) {
          [...pattern].forEach((hit, s) => {
            if (hit === '.') return;
            events.push({ kind: 'drum', drum: drum as Drum, beat: at + (s * bar) / pattern.length, velocity: hit === 'X' ? 0.9 : 0.5 });
          });
        }
      }
    });

    if (part.lead) {
      let beat = start;
      for (const { midi, beats } of parseMelody(theme.melody).flat()) {
        if (midi !== null) {
          events.push({
            kind: 'note',
            instrument: part.lead,
            midi: midi + 12 * (part.leadOctave ?? 0),
            beat,
            beats: beats * 0.94,
            velocity: beat % bar === 0 ? 1 : 0.88,
          });
        }
        beat += beats;
      }
    }
    start += chords.length * bar;
  }

  events.sort((a, b) => a.beat - b.beat);
  return { bpm: song.bpm, gain: song.gain, beats: start, events };
}
