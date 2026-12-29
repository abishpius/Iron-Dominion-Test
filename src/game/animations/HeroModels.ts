import Phaser from 'phaser';

type G = Phaser.GameObjects.Graphics;
type Point = [x: number, y: number];

type Torso = 'tabard' | 'surcoat' | 'kimono' | 'wraps' | 'warrior' | 'mail' | 'lamellar' | 'robe' | 'doublet' | 'coat';
type Back = 'cape' | 'shortCape' | 'furCape' | 'scarf' | 'none';
type Headwear =
  | 'none' | 'headband' | 'plumedHelm' | 'crusaderHelm' | 'mailCoif' | 'hoodMask' | 'mask' | 'warPaint' | 'spectacleHelm'
  | 'furHat' | 'spikedHelm' | 'veiledTurban' | 'turban' | 'feltHat' | 'featherHat' | 'brimHat';
type Beard = 'none' | 'stubble' | 'goatee' | 'moustache' | 'full' | 'braided';
type Hair = 'short' | 'long' | 'wild' | 'topknot' | 'ponytail' | 'braid' | 'twinBraids' | 'bun';

interface HeroModel {
  build: 'heavy' | 'medium' | 'slim';
  main: number;
  trim: number;
  legs: number;
  boots: number;
  torso: Torso;
  back: Back;
  backColor: number;
  headwear: Headwear;
  femaleHeadwear?: Headwear; // where the shared one would hide the face
  hair: { male: Hair; female: Hair };
  beard: Beard;
  quiver?: boolean;
}

export interface HeroModelOptions {
  archetypeId: string;
  gender: 'male' | 'female';
  skin: number;
  hair: number;
  armor: number; // color of the equipped chest armor
  /** False once a found helmet replaces the hero's own headgear. */
  ownHeadwear: boolean;
}

export const HERO_MODELS: Record<string, HeroModel> = {
  knight_commander: {
    build: 'heavy', main: 0x294c8a, trim: 0xe0b645, legs: 0x6d7682, boots: 0x4b535e, torso: 'tabard', back: 'cape', backColor: 0x223f75,
    headwear: 'plumedHelm', hair: { male: 'short', female: 'long' }, beard: 'stubble',
  },
  crusader: {
    build: 'heavy', main: 0xeee6d2, trim: 0xb3261e, legs: 0x737c87, boots: 0x4e4a45, torso: 'surcoat', back: 'cape', backColor: 0xd9cfb6,
    headwear: 'crusaderHelm', femaleHeadwear: 'mailCoif', hair: { male: 'short', female: 'braid' }, beard: 'none',
  },
  swordmaster: {
    build: 'medium', main: 0x9c2424, trim: 0xe8d9b0, legs: 0x2b2a35, boots: 0xd8c9a3, torso: 'kimono', back: 'none', backColor: 0,
    headwear: 'headband', hair: { male: 'topknot', female: 'ponytail' }, beard: 'goatee',
  },
  shadowblade: {
    build: 'slim', main: 0x2c3040, trim: 0x8d93a8, legs: 0x20232e, boots: 0x15171f, torso: 'wraps', back: 'scarf', backColor: 0xa3202b,
    headwear: 'hoodMask', femaleHeadwear: 'mask', hair: { male: 'short', female: 'ponytail' }, beard: 'none',
  },
  berserker: {
    build: 'heavy', main: 0x7a4a2a, trim: 0xc9502c, legs: 0x5a4330, boots: 0x8b7355, torso: 'warrior', back: 'furCape', backColor: 0x6b5a48,
    headwear: 'warPaint', hair: { male: 'wild', female: 'wild' }, beard: 'braided',
  },
  warden: {
    build: 'heavy', main: 0x3d6b80, trim: 0xc7d2d8, legs: 0x4a4239, boots: 0x6e5a45, torso: 'mail', back: 'furCape', backColor: 0xa39a8c,
    headwear: 'spectacleHelm', hair: { male: 'long', female: 'twinBraids' }, beard: 'full',
  },
  horse_archer: {
    build: 'slim', main: 0xb07b22, trim: 0x2f6f73, legs: 0x5b4028, boots: 0x3a281a, torso: 'robe', back: 'none', backColor: 0,
    headwear: 'furHat', hair: { male: 'braid', female: 'twinBraids' }, beard: 'moustache', quiver: true,
  },
  khan_warlord: {
    build: 'heavy', main: 0x8c5e18, trim: 0xe8b93c, legs: 0x4d3420, boots: 0x32231a, torso: 'lamellar', back: 'cape', backColor: 0x8a1f1f,
    headwear: 'spikedHelm', hair: { male: 'short', female: 'braid' }, beard: 'full',
  },
  desert_assassin: {
    build: 'slim', main: 0x4a2a1c, trim: 0xe07f2a, legs: 0xc9ab7c, boots: 0x5c3a22, torso: 'wraps', back: 'shortCape', backColor: 0xc46c22,
    headwear: 'veiledTurban', femaleHeadwear: 'turban', hair: { male: 'short', female: 'long' }, beard: 'none',
  },
  dervish: {
    build: 'medium', main: 0xefe9da, trim: 0x1f7a68, legs: 0xcfc6b0, boots: 0x6b4a2f, torso: 'robe', back: 'none', backColor: 0,
    headwear: 'feltHat', hair: { male: 'short', female: 'long' }, beard: 'full',
  },
  mercenary_captain: {
    build: 'medium', main: 0x2c6b5d, trim: 0xe0b645, legs: 0x7a2f3a, boots: 0x3a2a20, torso: 'doublet', back: 'shortCape', backColor: 0x7a2f3a,
    headwear: 'featherHat', hair: { male: 'long', female: 'bun' }, beard: 'goatee',
  },
  marksman: {
    build: 'slim', main: 0x5b6b3a, trim: 0xb08a4e, legs: 0x4a3c2e, boots: 0x2d221a, torso: 'coat', back: 'none', backColor: 0,
    headwear: 'brimHat', hair: { male: 'short', female: 'braid' }, beard: 'moustache', quiver: true,
  },
};

const INK = 0x1c140e;
const STEEL = 0xaab4be;
const FUR = 0xc9b89c;
const LEATHER = 0x5e4229;

function shade(color: number, factor: number): number {
  const ch = (shift: number) => Math.min(255, Math.round(((color >> shift) & 255) * factor));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function poly(g: G, color: number, points: Point[], outline = true): void {
  g.fillStyle(color, 1);
  g.fillPoints(points.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
  if (outline) {
    g.lineStyle(1.1, INK, 0.95);
    g.strokePoints(points.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true, true);
  }
}

function oval(g: G, color: number, x: number, y: number, w: number, h: number, outline = true): void {
  g.fillStyle(color, 1);
  g.fillEllipse(x, y, w, h);
  if (outline) {
    g.lineStyle(1.1, INK, 0.95);
    g.strokeEllipse(x, y, w, h);
  }
}

function line(g: G, color: number, width: number, points: Point[]): void {
  g.lineStyle(width, color, 1);
  g.strokePoints(points.map(([x, y]) => new Phaser.Math.Vector2(x, y)), false);
}

/** Half-widths of the body at the shoulders, waist and hips. */
function getFrame(m: HeroModel, female: boolean) {
  const shoulder = { heavy: 9.6, medium: 8.2, slim: 7.4 }[m.build] - (female ? 2.1 : 0);
  return female
    ? { shoulder, waist: shoulder * 0.68, hip: shoulder * 0.95 }
    : { shoulder, waist: shoulder * 0.84, hip: shoulder * 0.8 };
}
type Frame = ReturnType<typeof getFrame>;

function drawBack(g: G, m: HeroModel): void {
  const c = m.backColor;
  switch (m.back) {
    case 'cape':
      poly(g, c, [[-3, 0], [6, 0], [4, 21], [-2, 23], [-8, 21], [-12, 22], [-7, 6]]);
      line(g, shade(c, 0.72), 1.2, [[-2, 4], [-5, 20]]);
      line(g, m.trim, 1.3, [[4, 20.5], [-2, 22], [-8, 20], [-11.5, 21]]);
      break;
    case 'shortCape':
      poly(g, c, [[-3, 0], [6, 0], [2, 13], [-5, 15], [-11, 12], [-7, 4]]);
      line(g, shade(c, 0.72), 1.2, [[-2, 3], [-6, 13]]);
      break;
    case 'furCape':
      poly(g, c, [[-4, -1], [6, -1], [4, 17], [1, 14], [-2, 18], [-5, 14], [-8, 18], [-10, 13], [-13, 15], [-8, 4]]);
      line(g, shade(c, 1.3), 1.2, [[-4, 4], [-6, 9]]);
      line(g, shade(c, 1.3), 1.2, [[0, 5], [-1, 11]]);
      break;
    case 'scarf':
      poly(g, c, [[4, -2], [-5, -2], [-14, 3], [-22, 1], [-19, 6], [-12, 8], [-3, 3]]);
      poly(g, shade(c, 0.78), [[0, 0], [-8, 5], [-15, 11], [-10, 12], [-3, 6]]);
      break;
  }
}

function drawQuiver(g: G, m: HeroModel): void {
  for (const x of [-11, -9, -7]) {
    line(g, 0xd9c79c, 1, [[x + 3, -18], [x, -31]]);
    poly(g, m.trim, [[x - 1.2, -30], [x + 1.2, -30], [x, -33.5]], false);
  }
  poly(g, LEATHER, [[-12, -27], [-5.5, -28.5], [-2, -12], [-7, -11]]);
}

function drawBackHair(g: G, style: Hair, color: number, underHat: boolean): void {
  switch (style) {
    case 'long':
      poly(g, color, [[-6.5, -34], [3, -34], [2, -22], [-2, -18], [-6, -20], [-9, -18], [-8, -28]]);
      break;
    case 'wild':
      poly(g, color, [[-5, -39], [3, -37], [2, -21], [-3, -17], [-5, -21], [-10, -17], [-9, -23], [-14, -23], [-10, -29], [-14, -33], [-9, -34]]);
      break;
    case 'ponytail': {
      const top = underHat ? -31 : -37;
      poly(g, color, [[-3, top], [-9, top - 1], [-14, top + 7], [-13, top + 17], [-10, top + 11], [-7, top + 5]]);
      break;
    }
    case 'braid':
      for (let i = 0; i < 5; i++) oval(g, i % 2 ? shade(color, 0.85) : color, -6.5 - i * 0.7, -27 + i * 3.4, 4.6 - i * 0.4, 4.4);
      break;
    case 'bun':
      oval(g, color, -7, -31, 6.5, 6.5);
      break;
    case 'topknot':
      if (!underHat) oval(g, color, -3, -39.5, 5, 6);
      break;
    default:
      oval(g, color, -3, -30, 8, 9);
  }
}

function drawLeg(g: G, m: HeroModel, back: boolean, female: boolean): void {
  const legs = back ? shade(m.legs, 0.78) : m.legs;
  const wide = m.torso === 'kimono' ? 1.6 : 0; // hakama
  const w = (female ? 2.2 : 2.7) + wide;
  poly(g, legs, [[-w, -5.5], [w, -5.5], [w + wide * 0.5, 2], [-w - wide * 0.5, 2]]);
  poly(g, back ? shade(m.boots, 0.78) : m.boots, [[-2.6, 1], [2.4, 1], [4.6, 5.2], [-2.8, 5.2]]);
}

function drawSkirt(g: G, color: number, f: Frame, flare: number, bottom: number, trim?: number): void {
  poly(g, color, [[-f.waist, -11], [f.waist, -11], [f.hip + flare, bottom], [0, bottom + 1], [-f.hip - flare, bottom]]);
  line(g, shade(color, 0.72), 1, [[-1.5, -8], [-2.5, bottom]]);
  line(g, shade(color, 0.72), 1, [[2.5, -8], [4, bottom]]);
  if (trim !== undefined) line(g, trim, 1.4, [[f.hip + flare - 0.5, bottom - 0.8], [0, bottom], [-f.hip - flare + 0.5, bottom - 0.8]]);
}

function drawTorso(g: G, m: HeroModel, o: HeroModelOptions, f: Frame): void {
  const female = o.gender === 'female';
  const body: Point[] = [[-f.shoulder, -22], [-f.shoulder + 2, -24.5], [f.shoulder - 2, -24.5], [f.shoulder, -22], [f.waist, -12], [f.hip, -5], [-f.hip, -5], [-f.waist, -12]];
  const shadow = () => {
    g.fillStyle(INK, 0.2);
    g.fillPoints([[-f.shoulder, -22], [-f.shoulder + 4, -24], [-f.waist + 3, -12], [-f.hip + 2, -5], [-f.hip, -5], [-f.waist, -12]].map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
  };
  const belt = (color: number, buckle: number) => {
    poly(g, color, [[-f.waist - 0.6, -12.5], [f.waist + 0.6, -12.5], [f.waist + 0.8, -9.5], [-f.waist - 0.8, -9.5]]);
    g.fillStyle(buckle, 1);
    g.fillRect(-0.5, -12.4, 3.4, 2.8);
  };
  const pauldrons = (color: number, size: number) => {
    for (const side of [-1, 1]) oval(g, side < 0 ? shade(color, 0.8) : color, side * f.shoulder, -21.8, size * 1.25, size);
  };

  switch (m.torso) {
    case 'tabard':
      poly(g, o.armor, body);
      drawSkirt(g, m.main, f, 0.6, 0, m.trim);
      poly(g, m.main, [[-4, -24], [5, -24], [4.6, -11], [-3.6, -11]]);
      g.fillStyle(m.trim, 1);
      g.fillRect(-0.2, -22.5, 1.8, 8.5);
      g.fillRect(-2.6, -20, 6.6, 1.8);
      shadow();
      belt(LEATHER, m.trim);
      pauldrons(STEEL, 6.8);
      break;
    case 'surcoat':
      poly(g, m.main, body);
      drawSkirt(g, m.main, f, 2, 2);
      g.fillStyle(m.trim, 1);
      g.fillRect(-0.4, -23.5, 2.8, 10.5);
      g.fillRect(-4.2, -20.6, 10.4, 2.8);
      shadow();
      belt(LEATHER, 0xc9a24a);
      pauldrons(o.armor, 6.2);
      break;
    case 'kimono':
      poly(g, m.main, body);
      poly(g, m.trim, [[-3.5, -24.5], [-0.8, -24.5], [4.6, -12.5], [2.4, -12.5]], false);
      poly(g, m.trim, [[5, -24.5], [2.8, -24.5], [0.6, -19.8], [1.6, -18]], false);
      shadow();
      poly(g, INK, [[-f.waist - 0.8, -13.5], [f.waist + 0.8, -13.5], [f.waist + 0.8, -9], [-f.waist - 0.8, -9]]);
      line(g, m.trim, 1.1, [[-f.waist, -11.2], [f.waist, -11.2]]);
      poly(g, o.armor, [[-f.shoulder - 2, -23], [-f.shoulder + 3, -24], [-f.shoulder + 2.5, -15], [-f.shoulder - 2.6, -15]]); // sode shoulder guard
      break;
    case 'wraps':
      poly(g, m.main, body);
      drawSkirt(g, shade(m.main, 1.15), f, 0.4, -2, m.trim);
      line(g, m.trim, 1.6, [[-f.shoulder + 1.5, -23], [f.waist, -13]]);
      line(g, LEATHER, 1.8, [[f.shoulder - 1.5, -23], [-f.waist, -13]]);
      shadow();
      belt(o.armor, m.trim);
      break;
    case 'warrior':
      if (female) {
        poly(g, o.skin, body);
        poly(g, m.main, [[-f.shoulder + 1, -22.5], [f.shoulder - 1, -22.5], [f.waist, -12], [-f.waist, -12]]);
        line(g, shade(m.main, 1.4), 1, [[1, -21.5], [1, -13]]);
      } else {
        poly(g, o.skin, body);
        line(g, shade(o.skin, 0.72), 1, [[-3, -18], [1, -17.2], [5, -18]]);
        line(g, shade(o.skin, 0.72), 1, [[1.4, -16.5], [1.4, -12.5]]);
      }
      line(g, LEATHER, 2.2, [[-f.shoulder + 1.5, -23], [f.waist, -12.5]]);
      shadow();
      drawSkirt(g, FUR, f, 1.4, -2.5);
      belt(LEATHER, m.trim);
      poly(g, o.armor, [[-f.shoulder - 2.4, -20], [-f.shoulder, -25], [-f.shoulder + 4.5, -23], [-f.shoulder + 1.5, -18.5]]);
      break;
    case 'mail':
      poly(g, o.armor, body);
      for (let y = -21; y < -13; y += 2.4) line(g, shade(o.armor, 0.75), 0.8, [[-f.waist + 0.5, y], [f.waist, y]]);
      drawSkirt(g, m.main, f, 0.8, -0.5, m.trim);
      shadow();
      belt(LEATHER, m.trim);
      poly(g, FUR, [[-f.shoulder - 2, -20], [-f.shoulder, -25.5], [f.shoulder, -25.5], [f.shoulder + 2, -20], [f.shoulder - 2, -21.5], [3, -18.5], [0, -20.5], [-3, -18.5], [-f.shoulder + 2, -21.5]]);
      break;
    case 'lamellar':
      poly(g, m.main, body);
      drawSkirt(g, shade(m.main, 0.85), f, 1.8, -0.5, m.trim);
      for (let y = -22; y < -13; y += 3) {
        line(g, m.trim, 0.9, [[-f.waist, y], [f.waist, y]]);
        for (let x = -f.waist + 1.5; x < f.waist; x += 2.8) line(g, shade(m.main, 0.6), 0.7, [[x, y], [x, y + 2.6]]);
      }
      shadow();
      belt(0x7a1f1f, m.trim);
      pauldrons(o.armor, 7.6);
      break;
    case 'robe':
      poly(g, m.main, body);
      drawSkirt(g, m.main, f, m.build === 'medium' ? 4.4 : 1.8, m.build === 'medium' ? 3 : 0, m.trim);
      poly(g, m.trim, [[-3.4, -24.5], [-1.2, -24.5], [4.4, -12.5], [2.4, -12.5]], false);
      shadow();
      poly(g, m.trim, [[-f.waist - 0.8, -13], [f.waist + 0.8, -13], [f.waist + 0.8, -9], [-f.waist - 0.8, -9]]);
      poly(g, m.trim, [[f.waist - 2, -9], [f.waist + 0.4, -9], [f.waist + 1.6, -1.5], [f.waist - 1, -2.5]]);
      break;
    case 'doublet':
      poly(g, m.main, body);
      drawSkirt(g, m.main, f, 1.2, -3, m.trim);
      poly(g, o.armor, [[-f.shoulder + 2, -23], [f.shoulder - 1.5, -23], [f.waist + 0.4, -15], [2, -12], [-f.waist + 0.5, -14]]);
      line(g, 0xffffff, 0.9, [[3.4, -21.5], [3.2, -16.5]]);
      shadow();
      belt(LEATHER, m.trim);
      for (const side of [-1, 1]) {
        oval(g, m.main, side * (f.shoulder + 0.3), -21, 7, 7.4);
        line(g, m.trim, 1, [[side * (f.shoulder + 0.3), -24], [side * (f.shoulder + 0.3), -18]]);
      }
      poly(g, 0xf4eee0, [[-4, -25.5], [5, -25.5], [6, -23], [3, -22.4], [0.5, -23.2], [-2, -22.4], [-5, -23]]); // ruff
      break;
    case 'coat':
      poly(g, m.main, body);
      drawSkirt(g, m.main, f, 1.4, 1.5);
      poly(g, o.armor, [[-0.8, -24.5], [4, -24.5], [3, -11], [0.6, -11]], false);
      line(g, LEATHER, 2, [[-f.shoulder + 1, -23], [f.waist, -13]]);
      for (let i = 0; i < 3; i++) line(g, 0xd8dde2, 1.1, [[-3.5 + i * 3, -21 + i * 2.7], [-2.3 + i * 3, -23.2 + i * 2.7]]);
      shadow();
      belt(LEATHER, m.trim);
      poly(g, shade(m.main, 1.25), [[-5.5, -25.5], [6, -25.5], [7.5, -21.5], [1, -23], [-7, -21.5]]); // collar
      break;
  }
}

function drawArm(g: G, m: HeroModel, o: HeroModelOptions, f: Frame): void {
  const bare = m.torso === 'warrior';
  const metal = m.torso === 'tabard' || m.torso === 'surcoat' || m.torso === 'mail';
  const sleeve = bare ? o.skin : metal ? o.armor : m.torso === 'lamellar' ? shade(m.main, 0.8) : m.main;
  const loose = m.torso === 'kimono' || (m.torso === 'robe' && m.build === 'medium') ? 2 : 0;
  poly(g, sleeve, [[f.shoulder - 3.6, -21], [f.shoulder + 0.6, -21], [10, -15.5 + loose], [6.2, -13 + loose]]);
  poly(g, bare ? LEATHER : shade(sleeve, 0.8), [[8.4, -17], [10.2, -14.8], [7.2, -12.6], [5.8, -14.6]]);
}

function drawFace(g: G, m: HeroModel, o: HeroModelOptions): void {
  const female = o.gender === 'female';
  g.fillStyle(shade(o.skin, 0.88), 1);
  g.fillRect(-2, -27, 4.4, 4); // neck
  oval(g, o.skin, 0, -31, female ? 11.6 : 12.4, female ? 12.4 : 12.6);
  for (const x of [1.3, 4.2]) {
    g.fillStyle(INK, 1);
    g.fillRect(x - 0.6, -32.2, 1.3, female ? 2.3 : 2);
    if (female) line(g, INK, 0.9, [[x - 1.1, -32], [x + 0.7, -32.8], [x + 1.3, -32.6]]);
    else line(g, shade(o.hair, 0.8), 1, [[x - 1.2, -33.7], [x + 1.2, -33.4]]);
  }
  line(g, female ? 0xa8473f : shade(o.skin, 0.6), female ? 1.2 : 0.9, [[1.8, -27.7], [4, -27.8]]);
  if (female || !m.beard) return;

  const beard = shade(o.hair, 0.92);
  switch (m.beard) {
    case 'stubble':
      g.fillStyle(beard, 0.55);
      g.fillEllipse(1.4, -26.6, 8, 3);
      break;
    case 'goatee':
      line(g, beard, 1.1, [[1, -28.8], [4.8, -28.8]]);
      poly(g, beard, [[1.4, -26.8], [4.4, -26.8], [3, -22.8]], false);
      break;
    case 'moustache':
      line(g, beard, 1.5, [[-0.4, -27.2], [2.8, -28.9], [5.8, -27.2]]);
      break;
    case 'full':
      poly(g, beard, [[-4.8, -30], [-1, -28.8], [2.8, -29.2], [5.8, -29.6], [5, -24.6], [2, -21.8], [-2.4, -24.6]]);
      line(g, shade(beard, 0.6), 0.9, [[1.8, -27.4], [4, -27.4]]);
      break;
    case 'braided':
      poly(g, beard, [[-5.2, -30.5], [-1, -28.8], [2.8, -29.2], [5.9, -30], [5.4, -24.4], [3, -22.5], [-2.8, -23.6]]);
      oval(g, beard, 1.6, -20.6, 3.6, 4);
      oval(g, beard, 1.6, -17.4, 2.8, 3.4);
      line(g, m.trim, 1.3, [[0.2, -19], [3, -19]]);
      line(g, shade(beard, 0.6), 0.9, [[1.8, -27.4], [4, -27.4]]);
      break;
  }
}

function drawFrontHair(g: G, style: Hair, color: number, female: boolean): void {
  poly(g, color, [[-6.6, -28.5], [-7, -33], [-4.6, -37.2], [0, -38.6], [4.4, -37.2], [6.4, -33.6], [3.4, -35], [0.4, -34.4], [-2.6, -34.6], [-3.6, -30.5]]);
  if (style === 'wild') poly(g, color, [[-4, -37], [-5, -41], [-1.4, -38.6], [0.6, -42], [2.4, -38], [5.6, -40], [5, -35.6]]);
  if (female) poly(g, color, [[-3.8, -34.5], [-2.2, -34], [-3.4, -26], [-6, -25]]);
}

function getHeadwear(m: HeroModel, o: HeroModelOptions): Headwear {
  return (o.gender === 'female' && m.femaleHeadwear) || m.headwear;
}

function drawHeadwear(g: G, m: HeroModel, o: HeroModelOptions): void {
  const headwear = getHeadwear(m, o);
  switch (headwear) {
    case 'headband':
      line(g, m.trim, 2, [[-6.6, -34], [-1, -34.6], [6.2, -34]]);
      line(g, m.trim, 1.4, [[-6.4, -34], [-11, -31.5], [-13, -28]]);
      break;
    case 'warPaint':
      line(g, 0xb3261e, 1.3, [[-1, -30], [6, -29.2]]);
      line(g, 0xb3261e, 1.3, [[-0.6, -28.4], [5.2, -27.4]]);
      break;
    case 'plumedHelm':
      poly(g, m.main, [[1, -39], [-3, -45], [-10, -46], [-14, -40], [-15, -33], [-11, -37], [-6, -39]]);
      poly(g, STEEL, [[-7, -25.5], [-7.4, -34], [-4, -39], [1, -40.6], [5.4, -38], [7, -33.8], [1.4, -34.4], [-1.6, -33], [-2, -26.5]]);
      line(g, m.trim, 1.3, [[-1.8, -33], [1.4, -34.6], [7, -34]]);
      break;
    case 'crusaderHelm':
      poly(g, STEEL, [[-6.8, -38], [6, -38], [7.4, -31], [5.6, -24.4], [-5.4, -24.4], [-7.2, -31]]);
      line(g, 0xc9a24a, 1.6, [[-6.8, -32], [7.2, -32]]);
      line(g, 0xc9a24a, 1.6, [[2.8, -37.6], [2.8, -24.8]]);
      line(g, INK, 1.5, [[-1.4, -32], [1.6, -32]]);
      line(g, INK, 1.5, [[4, -32], [6.8, -32]]);
      for (const y of [-29, -27]) line(g, INK, 0.9, [[-1, y], [1, y]]);
      break;
    case 'mailCoif':
      poly(g, o.armor, [[-7.2, -23.5], [-7.4, -33], [-4.6, -38.4], [0.4, -39.6], [5, -37.6], [6.8, -33.6], [1, -34.8], [-2, -32.4], [-1.8, -26], [2, -24], [-1, -22]]);
      line(g, m.trim, 2, [[-7, -34.6], [0, -36.6], [6.6, -34.6]]);
      oval(g, 0xc9a24a, 2.4, -36.2, 2.8, 2.8);
      break;
    case 'mask':
      poly(g, m.backColor, [[-5.4, -30], [6, -30], [5, -25.4], [2, -23.8], [-4, -24.6]]);
      line(g, m.trim, 1.8, [[-6.6, -34.4], [0, -35.4], [6.2, -34.2]]);
      break;
    case 'hoodMask':
      poly(g, m.main, [[-7.4, -23.5], [-8.4, -32], [-5, -39], [1, -40], [5.6, -37], [7, -33.4], [1, -34.6], [-2.2, -32], [-1.6, -26]]);
      poly(g, m.backColor, [[-2.4, -30], [6.4, -30], [5.2, -25.4], [2, -23.8], [-3, -24.6]]);
      break;
    case 'spectacleHelm':
      poly(g, STEEL, [[-6.8, -32.5], [-5.4, -37.6], [0, -40.6], [5.4, -37.8], [7, -32.8]]);
      line(g, m.trim, 1.5, [[-6.8, -33], [7, -33]]);
      line(g, m.trim, 1.4, [[0, -40.4], [2.6, -33]]);
      line(g, STEEL, 1.7, [[2.8, -33], [2.9, -29]]);
      line(g, STEEL, 1.1, [[-0.8, -32.6], [-0.4, -30], [2.4, -30], [5.6, -30], [6, -32.6]]);
      break;
    case 'furHat':
      poly(g, m.trim, [[-6, -35], [-2.6, -41.6], [0.4, -46], [2.8, -41.6], [6, -35]]);
      oval(g, 0xc93a2a, 0.4, -46, 2.8, 2.8);
      poly(g, FUR, [[-7.8, -32.8], [-7, -37], [0, -38], [7, -37], [7.6, -33.2], [0, -34.8]]);
      poly(g, FUR, [[-7.6, -34], [-3.8, -34.2], [-4, -26.6], [-7, -26.6]]);
      break;
    case 'spikedHelm':
      line(g, 0xc93a2a, 3, [[0, -47], [-5, -45], [-8, -39]]);
      line(g, m.trim, 1.8, [[0, -40], [0, -48.5]]);
      poly(g, o.armor, [[-6.6, -34], [-4.4, -39], [0, -42.4], [4.4, -39], [6.6, -34]]);
      line(g, m.trim, 1.2, [[-4.4, -38.6], [4.4, -38.6]]);
      poly(g, LEATHER, [[-7.6, -31.8], [-7.2, -36], [0, -36.8], [7, -36], [7.4, -32.6], [0, -34]]);
      poly(g, m.main, [[-7.6, -33], [-3.8, -33.4], [-4.2, -24.4], [-7.6, -23.6]]);
      break;
    case 'veiledTurban':
    case 'turban':
      poly(g, m.trim, [[-7.6, -32], [-7.4, -38], [-2, -41.6], [4, -40.6], [7.2, -36.6], [6.8, -33], [0, -34.8]]);
      line(g, shade(m.trim, 0.7), 1.1, [[-7, -34], [0, -38.6], [6.4, -38]]);
      line(g, shade(m.trim, 0.7), 1.1, [[-5, -39.4], [2, -36.6], [7, -34.6]]);
      if (headwear === 'veiledTurban') poly(g, m.main, [[-5.4, -30], [6.4, -30], [5, -24.8], [1.6, -22], [-4.4, -24]]);
      oval(g, 0x3fb0a0, 3.4, -37, 2.6, 2.6);
      break;
    case 'feltHat':
      poly(g, 0xa9764a, [[-5.8, -34.4], [-4.6, -46], [3.6, -46.6], [5.8, -34.6], [0, -35.6]]);
      line(g, 0xf4eee0, 2.6, [[-6, -35.2], [0, -36.4], [6, -35.4]]);
      break;
    case 'featherHat':
      poly(g, 0xf4eee0, [[-2, -38], [-8, -45], [-16, -44], [-18, -38], [-12, -40], [-6, -37]]);
      oval(g, m.backColor, 0, -36, 21, 5);
      poly(g, m.backColor, [[-6, -36.5], [-5, -42], [3, -43], [6, -37]]);
      line(g, m.trim, 1.5, [[-5.8, -37.6], [5.8, -38]]);
      break;
    case 'brimHat':
      oval(g, 0x4a3524, 0.4, -35.4, 20, 4.8);
      poly(g, 0x4a3524, [[-5.8, -36], [-4.8, -42.4], [0, -41.2], [4.8, -42.4], [6, -36.2]]);
      line(g, m.trim, 1.6, [[-5.8, -37.2], [5.8, -37.2]]);
      break;
  }
}

/** Draws a hero's body into the rig, returning the parts that move while walking. */
export function drawHeroBody(scene: Phaser.Scene, bodyGroup: Phaser.GameObjects.Container, o: HeroModelOptions) {
  const m = HERO_MODELS[o.archetypeId];
  const female = o.gender === 'female';
  const frame = getFrame(m, female);
  const hairStyle = m.hair[o.gender];
  const layer = (x = 0, y = 0) => {
    const g = scene.add.graphics();
    g.setPosition(x, y);
    bodyGroup.add(g);
    return g;
  };
  const hatHidesHair = !o.ownHeadwear || !['none', 'headband', 'warPaint', 'mask'].includes(getHeadwear(m, o));

  const cloak = layer(-4, -23);
  drawBack(cloak, m);
  const back = layer();
  if (m.quiver) drawQuiver(back, m);
  const legLeft = layer(-3.4, -3);
  drawLeg(legLeft, m, true, female);
  const legRight = layer(3.4, -3);
  drawLeg(legRight, m, false, female);

  drawTorso(layer(), m, o, frame);
  const head = layer();
  drawBackHair(head, hairStyle, o.hair, hatHidesHair);
  drawFace(head, m, o);
  drawFrontHair(head, hairStyle, o.hair, female);
  if (hairStyle === 'twinBraids') {
    for (let i = 0; i < 4; i++) oval(head, i % 2 ? shade(o.hair, 0.85) : o.hair, -4.6, -25 + i * 3.2, 3.8 - i * 0.3, 4);
  }
  if (o.ownHeadwear) drawHeadwear(head, m, o);
  const helmet = layer(); // a found helmet goes here
  drawArm(layer(), m, o, frame);

  return { cloak, legLeft, legRight, helmet, legColor: m.legs, bootColor: m.boots };
}
