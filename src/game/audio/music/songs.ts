import { FactionId } from '../../../data/types';
import { Drum, Instrument } from './instruments';

export type KingdomId = Exclude<FactionId, 'neutral' | 'bandits' | 'player'>;
export type SongId = KingdomId | 'battle';

/** Melodies are "note:beats", bars split by "|" and rests written as "r". Chords are one per bar. */
export interface Theme {
  chords: string;
  melody: string;
}

export interface Arrangement {
  theme: string;
  lead?: Instrument;
  leadOctave?: number;
  accompaniment?: boolean;
  bass?: boolean;
  pad?: boolean;
  drums?: 'light' | 'full';
}

export interface Song {
  bpm: number;
  beatsPerBar: number;
  gain: number; // evens out loudness between songs
  themes: Record<string, Theme>;
  /** Chord tones by step across the bar: 0-2 are the chord, 3-5 the octave above, null is a rest. */
  accompaniment?: { instrument: Instrument; octave: number; steps: (number | number[] | null)[] };
  bass?: { instrument: Instrument; octave: number; steps: (number | null)[] };
  pad?: { instrument: Instrument; octave: number };
  /** One bar per drum: "X" is accented, "x" normal and "." silent. */
  drums?: { light: Partial<Record<Drum, string>>; full: Partial<Record<Drum, string>> };
  form: Arrangement[];
}

export const SONGS: Record<SongId, Song> = {
  // Stately court march: lute, recorder and horn in D major
  aurellian: {
    bpm: 92,
    beatsPerBar: 4,
    gain: 0.8,
    themes: {
      A: {
        chords: 'D A Bm G D G A D',
        melody:
          'D5:1.5 E5:.5 F#5:1 A5:1 | E5:1.5 F#5:.5 E5:1 C#5:1 | D5:1 B4:1 F#5:1.5 E5:.5 | D5:1.5 B4:.5 G4:1 B4:1 | A4:1 D5:1 F#5:1 A5:1 | B5:1.5 A5:.5 G5:1 D5:1 | E5:1 F#5:.5 E5:.5 C#5:1 A4:1 | D5:3 r:1',
      },
      B: {
        chords: 'Bm G D A Bm G A D',
        melody:
          'F#5:1.5 G5:.5 F#5:1 D5:1 | B4:1 D5:1 G5:2 | F#5:1.5 E5:.5 D5:1 A4:1 | E5:3 r:1 | D5:1 F#5:1 B5:1.5 A5:.5 | G5:1 D5:1 B4:1 D5:1 | C#5:1 E5:1 A5:1 E5:1 | D5:3 r:1',
      },
    },
    accompaniment: { instrument: 'lute', octave: 4, steps: [0, 1, 2, 3, 2, 1, 2, 1] },
    bass: { instrument: 'harp', octave: 2, steps: [0, null, 2, null] },
    pad: { instrument: 'choir', octave: 3 },
    drums: {
      light: { frame: 'X...x.x.' },
      full: { frame: 'X..xx.x.', tambourine: '..x...x.' },
    },
    form: [
      { theme: 'A', accompaniment: true, bass: true },
      { theme: 'A', lead: 'recorder', accompaniment: true, bass: true, drums: 'light' },
      { theme: 'B', lead: 'fiddle', accompaniment: true, bass: true, pad: true, drums: 'light' },
      { theme: 'A', lead: 'horn', leadOctave: -1, accompaniment: true, bass: true, pad: true, drums: 'full' },
      { theme: 'B', lead: 'recorder', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'A', lead: 'lute', bass: true, pad: true },
    ],
  },

  // Sparse and reflective: shakuhachi, koto and distant taiko in the hirajoshi scale
  shogunate: {
    bpm: 66,
    beatsPerBar: 4,
    gain: 0.75,
    themes: {
      A: {
        chords: 'Dm Bb Dm Asus4 Dm Bb Asus4 D5',
        melody:
          'A4:2 Bb4:.5 A4:.5 F4:1 | D5:3 r:1 | F5:1 E5:1 D5:1 A4:1 | E5:2 D5:1 A4:1 | D5:1 E5:1 F5:2 | F5:1 D5:1 Bb4:2 | A4:1 D5:1 E5:2 | D5:3 r:1',
      },
      B: {
        chords: 'Bb Dm Bb Asus4 Bb Dm Asus4 D5',
        melody:
          'D5:1 F5:1 Bb5:2 | A5:2 F5:1 E5:1 | D5:1 Bb4:1 D5:1 F5:1 | E5:3 r:1 | Bb4:1 D5:1 F5:1 E5:1 | D5:1 A4:1 F4:1 A4:1 | A4:1 D5:1 E5:1 A4:1 | D5:3 r:1',
      },
    },
    accompaniment: { instrument: 'koto', octave: 4, steps: [0, null, 2, 3, null, 1, 4, null] },
    bass: { instrument: 'koto', octave: 2, steps: [0, null, null, null] },
    pad: { instrument: 'choir', octave: 3 },
    drums: {
      light: { taiko: 'X.......', block: '......x.' },
      full: { taiko: 'X..x..x.', block: '....x...' },
    },
    form: [
      { theme: 'A', accompaniment: true, bass: true },
      { theme: 'A', lead: 'shakuhachi', accompaniment: true, bass: true },
      { theme: 'B', lead: 'koto', bass: true, pad: true, drums: 'light' },
      { theme: 'A', lead: 'shakuhachi', accompaniment: true, bass: true, pad: true, drums: 'full' },
      { theme: 'B', lead: 'shakuhachi', accompaniment: true, bass: true, drums: 'light' },
    ],
  },

  // Cold and heavy: low fiddle, war horn and slow drums in A minor
  northern: {
    bpm: 80,
    beatsPerBar: 4,
    gain: 0.8,
    themes: {
      A: {
        chords: 'Am Am G Am F G Em Am',
        melody:
          'A4:1.5 B4:.5 C5:1 A4:1 | E5:2 D5:1 C5:1 | B4:1.5 A4:.5 G4:1 B4:1 | A4:3 r:1 | C5:1.5 D5:.5 C5:1 A4:1 | D5:1 B4:1 G4:1 B4:1 | E4:1 G4:1 B4:2 | A4:3 r:1',
      },
      B: {
        chords: 'F C G Am F C Em Am',
        melody:
          'A4:1 C5:1 F5:2 | E5:2 C5:1 G4:1 | B4:1 D5:1 G5:1 D5:1 | E5:3 r:1 | F5:1 C5:1 A4:2 | G4:1 C5:1 E5:2 | B4:1 G4:1 B4:1 E5:1 | A4:3 r:1',
      },
    },
    accompaniment: { instrument: 'harp', octave: 3, steps: [0, 2, 3, 2, 4, 2, 3, 2] },
    bass: { instrument: 'drone', octave: 2, steps: [0] },
    pad: { instrument: 'choir', octave: 3 },
    drums: {
      light: { war: 'X.....x.' },
      full: { war: 'X..xX.x.', frame: '..x..x.x' },
    },
    form: [
      { theme: 'A', bass: true, pad: true, drums: 'light' },
      { theme: 'A', lead: 'fiddle', leadOctave: -1, accompaniment: true, bass: true, drums: 'light' },
      { theme: 'B', lead: 'horn', leadOctave: -1, bass: true, pad: true, drums: 'full' },
      { theme: 'A', lead: 'fiddle', accompaniment: true, bass: true, pad: true, drums: 'full' },
      { theme: 'B', lead: 'recorder', accompaniment: true, pad: true },
    ],
  },

  // Galloping ride: horsehead fiddle over a droning throat-song bass, E minor pentatonic
  steppe: {
    bpm: 124,
    beatsPerBar: 4,
    gain: 0.75,
    themes: {
      A: {
        chords: 'Em Em G D Em G D Em',
        melody:
          'E5:1 G5:.5 E5:.5 D5:1 B4:1 | E5:3 D5:.5 E5:.5 | G5:1 A5:.5 G5:.5 D5:2 | A4:1 D5:1 A5:1 D5:1 | B4:1 E5:1 G5:1 B5:1 | B5:.5 A5:.5 G5:1 D5:2 | D5:1 E5:.5 D5:.5 A4:1 D5:1 | E5:3 r:1',
      },
      B: {
        chords: 'G D Em Em G D D Em',
        melody:
          'B5:2 A5:1 G5:1 | A5:2 D5:2 | G5:1 E5:1 B4:1 E5:1 | E5:3 r:1 | D5:1 G5:1 B5:1 D6:1 | A5:1 G5:.5 A5:.5 D5:2 | A4:1 D5:1 E5:1 D5:1 | E5:3 r:1',
      },
    },
    accompaniment: { instrument: 'guitar', octave: 3, steps: [0, null, 2, 3, 0, null, 2, 3, 0, null, 2, 3, 4, null, 3, 2] },
    bass: { instrument: 'drone', octave: 2, steps: [0] },
    drums: {
      light: { frame: 'X..xX..xX..xX..x' },
      full: { frame: 'X.xxX.xxX.xxX.xx', war: 'X.......X.......', shaker: '..x...x...x...x.' },
    },
    form: [
      { theme: 'A', accompaniment: true, bass: true, drums: 'light' },
      { theme: 'A', lead: 'horseFiddle', leadOctave: -1, accompaniment: true, bass: true, drums: 'light' },
      { theme: 'B', lead: 'horseFiddle', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'A', lead: 'recorder', accompaniment: true, bass: true, drums: 'light' },
      { theme: 'B', lead: 'horseFiddle', leadOctave: -1, bass: true, drums: 'full' },
      { theme: 'A', lead: 'horseFiddle', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'B', bass: true, drums: 'light' },
    ],
  },

  // Desert bazaar: oud and ney over a maqsum rhythm in the Hijaz scale
  sunfire: {
    bpm: 98,
    beatsPerBar: 4,
    gain: 0.72,
    themes: {
      A: {
        chords: 'D D Eb D Gm Cm Eb D',
        melody:
          'D5:1 Eb5:.5 D5:.5 F#5:1 A5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | G5:1 F#5:.5 Eb5:.5 G5:1 Bb5:1 | A5:1 G5:.5 F#5:.5 D5:2 | Bb5:1 A5:.5 G5:.5 D5:1 G5:1 | Eb5:1 C5:.5 D5:.5 Eb5:1 G5:1 | G5:.5 F#5:.5 Eb5:1 Bb4:1 Eb5:1 | D5:3 r:1',
      },
      B: {
        chords: 'Gm D Cm D Gm Eb Cm D',
        melody:
          'G5:1 A5:.5 Bb5:.5 D6:2 | A5:1 G5:.5 F#5:.5 A5:2 | G5:1 Eb5:1 C5:1 Eb5:1 | D5:1 Eb5:.5 D5:.5 F#5:2 | Bb5:1 G5:1 D5:1 G5:1 | Bb5:.5 A5:.5 G5:1 Eb5:2 | C5:1 Eb5:1 G5:1 Eb5:1 | D5:3 r:1',
      },
    },
    accompaniment: { instrument: 'oud', octave: 3, steps: [0, 2, 3, null, 0, 3, 2, 1] },
    bass: { instrument: 'oud', octave: 2, steps: [0, null, 0, null] },
    pad: { instrument: 'drone', octave: 3 },
    drums: {
      light: { dum: 'X...X...', tek: '.x.x..x.' },
      full: { dum: 'X...X...', tek: '.X.x.xX.', tambourine: 'x.x.x.x.' },
    },
    form: [
      { theme: 'A', accompaniment: true, bass: true, drums: 'light' },
      { theme: 'A', lead: 'oud', bass: true, pad: true, drums: 'light' },
      { theme: 'B', lead: 'ney', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'A', lead: 'ney', accompaniment: true, bass: true, pad: true, drums: 'full' },
      { theme: 'B', lead: 'fiddle', leadOctave: -1, accompaniment: true, bass: true, drums: 'light' },
      { theme: 'A', lead: 'oud', pad: true },
    ],
  },

  // Harbor waltz: accordion and guitar in G major
  merchant: {
    bpm: 138,
    beatsPerBar: 3,
    gain: 0.9,
    themes: {
      A: {
        chords: 'G G D D Am D G G',
        melody:
          'B4:1 D5:1 G5:1 | B5:2 A5:.5 G5:.5 | A5:1 F#5:1 D5:1 | A5:2 r:1 | E5:1 A5:1 C6:1 | A5:1 F#5:1 D5:1 | G5:1 B5:1 D5:1 | G5:2 r:1',
      },
      B: {
        chords: 'Em Em C G Am D G G',
        melody:
          'G5:1 B5:1 G5:1 | E5:2 B4:1 | C5:1 E5:1 G5:1 | D5:2 B4:1 | C5:1 E5:1 A5:1 | F#5:1 A5:1 F#5:1 | G5:1 D5:1 B4:1 | G4:2 r:1',
      },
    },
    accompaniment: { instrument: 'guitar', octave: 4, steps: [null, [0, 1, 2], [0, 1, 2]] },
    bass: { instrument: 'guitar', octave: 2, steps: [0, null, null] },
    pad: { instrument: 'choir', octave: 3 },
    drums: {
      light: { frame: 'X..', shaker: '.xx' },
      full: { frame: 'X..', tambourine: 'x.xxx.' },
    },
    form: [
      { theme: 'A', accompaniment: true, bass: true },
      { theme: 'A', lead: 'accordion', accompaniment: true, bass: true, drums: 'light' },
      { theme: 'A', lead: 'accordion', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'B', lead: 'fiddle', accompaniment: true, bass: true, pad: true, drums: 'light' },
      { theme: 'B', lead: 'accordion', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'A', lead: 'guitar', accompaniment: true, bass: true, pad: true },
      { theme: 'A', lead: 'recorder', accompaniment: true, bass: true, drums: 'full' },
      { theme: 'B', lead: 'fiddle', leadOctave: -1, accompaniment: true, bass: true, pad: true, drums: 'full' },
    ],
  },

  // The original battle ostinato
  battle: {
    bpm: 214,
    beatsPerBar: 8,
    gain: 1,
    themes: { A: { chords: 'D5', melody: 'D3:1 D3:1 F3:1 D3:1 A3:1 G3:1 F3:1 E3:1' } },
    form: [{ theme: 'A', lead: 'warBass' }],
  },
};
