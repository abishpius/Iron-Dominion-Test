import type Phaser from 'phaser';
import type { FactionId, SettlementDef, WorldArmyToken } from '../../data/types';
import { FACTIONS } from '../../data/factions';
import { G, INK, line, oval, Point, poly, shade } from './drawing';

type Culture = 'aurellian' | 'northern' | 'steppe' | 'shogunate' | 'sunfire' | 'merchant';

const BIOME_CULTURE: Record<SettlementDef['biome'], Culture> = {
  grass: 'aurellian', snow: 'northern', steppe: 'steppe', bamboo: 'shogunate', desert: 'sunfire', coastal: 'merchant',
};

interface Look {
  wall: number;
  stone: number;
  wood: number;
  /** Pointed logs instead of stone walls. */
  palisade: boolean;
}

const LOOKS: Record<Culture, Look> = {
  aurellian: { wall: 0xece0c4, stone: 0xb9bcc0, wood: 0x6b4a2f, palisade: false },
  northern: { wall: 0x8a6343, stone: 0x8d99a3, wood: 0x5e4430, palisade: true },
  steppe: { wall: 0xf1e6cd, stone: 0xc9a873, wood: 0x7a5432, palisade: true },
  shogunate: { wall: 0xf5efe2, stone: 0x9a978f, wood: 0x4d2f26, palisade: false },
  sunfire: { wall: 0xf0d9a8, stone: 0xdcb77c, wood: 0x8a5a34, palisade: false },
  merchant: { wall: 0xf7ead0, stone: 0xd3c3a4, wood: 0x7a5236, palisade: false },
};

const GOLD = 0xf5c84c;
const SNOW = 0xf4f8fa;

/** Textures are baked at twice their size so they stay sharp. */
export const ICON_SCALE = 2;
export const SETTLEMENT_FRAME = { w: 72, h: 80, x: 36, y: 62 };
export const ARMY_FRAME = { w: 48, h: 50, x: 24, y: 38 };
export const QUEST_FRAME = { w: 16, h: 18, x: 8, y: 9 };
export const CROWN_FRAME = { w: 24, h: 18, x: 12, y: 10 };

const color = (hex: string) => parseInt(hex.slice(1), 16);
const factionColors = (id: FactionId) => ({
  main: color(FACTIONS[id].primaryColor),
  trim: color(FACTIONS[id].secondaryColor),
});

const box = (g: G, c: number, x: number, bottom: number, w: number, h: number) =>
  poly(g, c, [[x - w / 2, bottom - h], [x + w / 2, bottom - h], [x + w / 2, bottom], [x - w / 2, bottom]]);

const door = (g: G, x: number, bottom: number, w: number, h: number) =>
  poly(g, 0x3a281c, [[x - w / 2, bottom], [x - w / 2, bottom - h * 0.6], [x, bottom - h], [x + w / 2, bottom - h * 0.6], [x + w / 2, bottom]], false);

/** Bronze for 1-2 stars, silver for 3-4 and gold for 5-6. */
function drawStars(g: G, count: number, y: number, r: number): void {
  const metal = count >= 5 ? 0xffd23f : count >= 3 ? 0xf0f4f8 : 0xf09a52;
  const gap = r * 1.95;
  const half = ((count - 1) / 2) * gap + r + 0.6;
  poly(g, INK, [[-half - 2, y], [-half, y - r - 0.9], [half, y - r - 0.9], [half + 2, y], [half, y + r + 0.7], [-half, y + r + 0.7]], false);
  for (let i = 0; i < count; i++) {
    const cx = (i - (count - 1) / 2) * gap;
    const points: Point[] = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const d = k % 2 ? r * 0.5 : r;
      points.push([cx + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    poly(g, metal, points, false);
  }
}

function drawFlag(g: G, owner: FactionId, x: number, base: number, size = 1): void {
  const { main, trim } = factionColors(owner);
  const top = base - 11 * size;
  line(g, INK, 1.4, [[x, base], [x, top]]);
  poly(g, main, [[x, top], [x + 8 * size, top + 1], [x + 5.8 * size, top + 3 * size], [x + 8 * size, top + 5.4 * size], [x, top + 6 * size]]);
  line(g, trim, 1.2, [[x + 1, top + 3 * size], [x + 5 * size, top + 3 * size]]);
}

function dome(g: G, c: number, x: number, base: number, w: number, h: number): void {
  poly(g, c, [
    [x - w * 0.5, base], [x - w * 0.56, base - h * 0.35], [x - w * 0.36, base - h * 0.7], [x, base - h],
    [x + w * 0.36, base - h * 0.7], [x + w * 0.56, base - h * 0.35], [x + w * 0.5, base],
  ]);
}

function pagodaRoof(g: G, c: number, x: number, base: number, w: number, h: number): void {
  poly(g, c, [
    [x - w / 2 - 2, base - 1.5], [x - w * 0.3, base - h * 0.5], [x - w * 0.2, base - h],
    [x + w * 0.2, base - h], [x + w * 0.3, base - h * 0.5], [x + w / 2 + 2, base - 1.5], [x + w * 0.36, base + 0.6], [x - w * 0.36, base + 0.6],
  ]);
}

function drawHouse(g: G, culture: Culture, roof: number, x: number, y: number, s: number): void {
  const L = LOOKS[culture];
  switch (culture) {
    case 'aurellian':
      box(g, L.wall, x, y, 9 * s, 6 * s);
      poly(g, roof, [[x - 6 * s, y - 5.5 * s], [x, y - 12 * s], [x + 6 * s, y - 5.5 * s]]);
      door(g, x, y, 3 * s, 4 * s);
      break;
    case 'northern':
      box(g, L.wall, x, y, 9 * s, 4 * s);
      poly(g, roof, [[x - 7 * s, y - 2.5 * s], [x, y - 12.5 * s], [x + 7 * s, y - 2.5 * s]]);
      poly(g, SNOW, [[x - 3.4 * s, y - 7.8 * s], [x, y - 12.5 * s], [x + 3.4 * s, y - 7.8 * s], [x + 1, y - 9 * s], [x - 1, y - 7.8 * s]], false);
      line(g, L.wood, 1.4, [[x - 1.8 * s, y - 14.5 * s], [x + 0.6 * s, y - 11.6 * s]]);
      line(g, L.wood, 1.4, [[x + 1.8 * s, y - 14.5 * s], [x - 0.6 * s, y - 11.6 * s]]);
      door(g, x, y, 3 * s, 4.4 * s);
      break;
    case 'steppe':
      box(g, L.wall, x, y, 11 * s, 5 * s);
      poly(g, roof, [[x - 6.4 * s, y - 4.6 * s], [x - 3 * s, y - 8.8 * s], [x, y - 10 * s], [x + 3 * s, y - 8.8 * s], [x + 6.4 * s, y - 4.6 * s]]);
      oval(g, L.wall, x, y - 9.8 * s, 3 * s, 1.8 * s);
      line(g, shade(roof, 0.75), 1, [[x - 5 * s, y - 2.6 * s], [x + 5 * s, y - 2.6 * s]]);
      door(g, x, y, 3 * s, 4.4 * s);
      break;
    case 'shogunate':
      box(g, L.wall, x, y, 9 * s, 5 * s);
      line(g, L.wood, 1, [[x - 2.4 * s, y], [x - 2.4 * s, y - 5 * s]]);
      line(g, L.wood, 1, [[x + 2.4 * s, y], [x + 2.4 * s, y - 5 * s]]);
      pagodaRoof(g, roof, x, y - 4.6 * s, 10 * s, 6 * s);
      break;
    case 'sunfire':
      box(g, L.wall, x, y, 9 * s, 6.5 * s);
      dome(g, roof, x, y - 6.2 * s, 6.4 * s, 5.4 * s);
      door(g, x, y, 3 * s, 4.4 * s);
      break;
    case 'merchant':
      box(g, L.wall, x, y, 8.4 * s, 8 * s);
      poly(g, roof, [[x - 5.8 * s, y - 7.4 * s], [x - 3 * s, y - 11 * s], [x + 3 * s, y - 11 * s], [x + 5.8 * s, y - 7.4 * s]]);
      line(g, 0x4f6d80, 1.5, [[x - 2 * s, y - 6 * s], [x - 2 * s, y - 4 * s]]);
      line(g, 0x4f6d80, 1.5, [[x + 2 * s, y - 6 * s], [x + 2 * s, y - 4 * s]]);
      break;
  }
}

/** Returns the height of the top, where a flag can stand. */
function drawTower(g: G, culture: Culture, roof: number, x: number, y: number, h: number, w = 6): number {
  const L = LOOKS[culture];
  const top = y - h;
  switch (culture) {
    case 'aurellian':
      box(g, L.stone, x, y, w, h);
      poly(g, roof, [[x - w / 2 - 1.5, top], [x, top - 8], [x + w / 2 + 1.5, top]]);
      line(g, INK, 1.4, [[x, top + 3], [x, top + 6]]);
      return top - 7.5;
    case 'northern':
      box(g, L.wood, x, y, w, h);
      line(g, shade(L.wood, 0.7), 0.9, [[x, y], [x, top + 1]]);
      poly(g, roof, [[x - w / 2 - 2, top + 1], [x, top - 8], [x + w / 2 + 2, top + 1]]);
      poly(g, SNOW, [[x - 2, top - 3.4], [x, top - 8], [x + 2, top - 3.4]], false);
      return top - 7.5;
    case 'steppe':
      line(g, INK, 2.6, [[x - w / 2, y], [x - w / 2 + 1, top]]);
      line(g, INK, 2.6, [[x + w / 2, y], [x + w / 2 - 1, top]]);
      line(g, L.wood, 1.3, [[x - w / 2, y], [x - w / 2 + 1, top]]);
      line(g, L.wood, 1.3, [[x + w / 2, y], [x + w / 2 - 1, top]]);
      line(g, L.wood, 1.2, [[x - w / 2, y - 2], [x + w / 2, top + 5]]);
      box(g, L.wood, x, top + 3, w + 2, 4);
      poly(g, roof, [[x - w / 2 - 2, top - 1], [x, top - 6.5], [x + w / 2 + 2, top - 1]]);
      return top - 6;
    case 'shogunate':
      box(g, L.wall, x, y, w, h);
      pagodaRoof(g, roof, x, y - h * 0.5, w + 1, 3.4);
      pagodaRoof(g, roof, x, top + 0.5, w + 1, 5);
      return top - 4;
    case 'sunfire':
      box(g, L.wall, x, y, w * 0.8, h);
      box(g, L.stone, x, top + 3, w + 1, 2.4);
      dome(g, roof, x, top + 0.6, w * 0.9, 6);
      return top - 5;
    case 'merchant':
      box(g, L.wall, x, y, w, h);
      line(g, INK, 2, [[x, top + 2], [x, top + 5]]);
      box(g, L.stone, x, top + 0.6, w + 2, 2);
      poly(g, roof, [[x - w / 2 - 0.6, top - 1.2], [x, top - 6], [x + w / 2 + 0.6, top - 1.2]]);
      return top - 5.5;
  }
}

/** The great building at the heart of a town, fortress or capital. */
function drawHall(g: G, culture: Culture, roof: number, y: number, s: number, trim: number): number {
  const L = LOOKS[culture];
  switch (culture) {
    case 'aurellian': {
      box(g, L.stone, 0, y, 14 * s, 14 * s);
      for (const x of [-5.4, 0, 5.4]) box(g, L.stone, x * s, y - 14 * s, 3 * s, 2.6 * s);
      box(g, L.stone, 0, y - 14 * s, 6 * s, 5 * s);
      poly(g, roof, [[-4.4 * s, y - 19 * s], [0, y - 26 * s], [4.4 * s, y - 19 * s]]);
      for (const x of [-3.5, 3.5]) line(g, INK, 1.5, [[x * s, y - 11 * s], [x * s, y - 8 * s]]);
      return y - 25 * s;
    }
    case 'northern':
      box(g, L.wall, 0, y, 17 * s, 7 * s);
      poly(g, roof, [[-12 * s, y - 5 * s], [0, y - 22 * s], [12 * s, y - 5 * s]]);
      poly(g, SNOW, [[-5 * s, y - 15 * s], [0, y - 22 * s], [5 * s, y - 15 * s], [2 * s, y - 16.5 * s], [0, y - 14 * s], [-2 * s, y - 16.5 * s]], false);
      for (const d of [-1, 1]) line(g, trim, 1.8, [[d * 3 * s, y - 25 * s], [-d * s, y - 20.6 * s]]);
      return y - 21 * s;
    case 'steppe':
      drawHouse(g, culture, roof, 0, y, 1.9 * s);
      line(g, trim, 1.8, [[-10 * s, y - 9.4 * s], [10 * s, y - 9.4 * s]]);
      return y - 19 * s;
    case 'shogunate':
      box(g, L.stone, 0, y, 17 * s, 3 * s);
      box(g, L.wall, 0, y - 3 * s, 14 * s, 6 * s);
      pagodaRoof(g, roof, 0, y - 8.5 * s, 16 * s, 4.4 * s);
      box(g, L.wall, 0, y - 12.5 * s, 9 * s, 4 * s);
      pagodaRoof(g, roof, 0, y - 16 * s, 11 * s, 4 * s);
      box(g, L.wall, 0, y - 19.5 * s, 5 * s, 2.6 * s);
      pagodaRoof(g, roof, 0, y - 21.6 * s, 7 * s, 4 * s);
      line(g, trim, 1.6, [[-1.6 * s, y - 25.6 * s], [1.6 * s, y - 25.6 * s]]);
      return y - 25 * s;
    case 'sunfire':
      box(g, L.wall, 0, y, 18 * s, 10 * s);
      for (const x of [-6.4, 6.4]) dome(g, roof, x * s, y - 9.6 * s, 4.6 * s, 4.6 * s);
      box(g, L.wall, 0, y - 10 * s, 9 * s, 2.4 * s);
      dome(g, trim, 0, y - 12 * s, 9.6 * s, 11 * s);
      return y - 22.4 * s;
    case 'merchant':
      box(g, L.wall, 0, y, 18 * s, 10 * s);
      poly(g, roof, [[-11 * s, y - 9.4 * s], [-7 * s, y - 14 * s], [7 * s, y - 14 * s], [11 * s, y - 9.4 * s]]);
      box(g, L.wall, 0, y - 12.6 * s, 6 * s, 7 * s);
      dome(g, roof, 0, y - 19 * s, 7 * s, 6 * s);
      for (const x of [-5.6, 5.6]) line(g, 0x4f6d80, 2, [[x * s, y - 7 * s], [x * s, y - 4 * s]]);
      return y - 24.4 * s;
  }
}

function drawWall(g: G, culture: Culture, roof: number, y: number, half: number, h: number): void {
  const L = LOOKS[culture];
  if (L.palisade) {
    for (let x = -half + 1.5; x < half; x += 3) {
      poly(g, L.wood, [[x - 1.5, y], [x - 1.5, y - h + 1.4], [x, y - h - 1.2], [x + 1.5, y - h + 1.4], [x + 1.5, y]]);
    }
  } else {
    box(g, L.stone, 0, y, half * 2, h);
    if (culture === 'shogunate') {
      poly(g, roof, [[-half - 1.5, y - h + 1], [-half + 1, y - h - 1.6], [half - 1, y - h - 1.6], [half + 1.5, y - h + 1]]);
    } else {
      for (let x = -half + 1.6; x < half; x += 4.2) box(g, L.stone, x, y - h + 0.6, 2.2, 2);
    }
  }
  door(g, 0, y, 5.4, h + 0.4);
}

function drawTent(g: G, c: number, x: number, y: number, s: number): void {
  poly(g, c, [[x - 6.4 * s, y], [x, y - 10 * s], [x + 6.4 * s, y]]);
  poly(g, INK, [[x - 1.8 * s, y], [x, y - 6 * s], [x + 1.8 * s, y]], false);
  line(g, INK, 1.1, [[x - 1.4 * s, y - 12 * s], [x, y - 10 * s], [x + 1.4 * s, y - 12 * s]]);
}

function drawRuin(g: G, culture: Culture, stars: number): number {
  const stone = shade(LOOKS[culture].stone, 0.86);
  if (culture === 'shogunate') {
    // A shrine gate among fallen stones
    box(g, stone, -10, 1, 5, 4);
    box(g, stone, 11, 1, 4, 6);
    for (const x of [-5, 5]) box(g, 0xb03a2a, x, 1, 2.6, 15);
    box(g, 0xb03a2a, 0, -9, 13, 2);
    poly(g, 0xb03a2a, [[-10, -16.5], [0, -15], [10, -16.5], [8.4, -12.6], [-8.4, -12.6]]);
    return -14;
  }
  if (culture === 'sunfire') {
    // Half-buried pyramid
    poly(g, stone, [[-15, 1], [-2, -15], [1, -14], [4, -16], [16, 1]]);
    poly(g, shade(stone, 0.78), [[4, -16], [16, 1], [5, 1]], false);
    for (const y of [-4, -9]) line(g, shade(stone, 0.66), 1, [[-11 - (y + 4), y], [3, y]]);
  }
  const columns = stars >= 4 ? [-13, -7, 8, 14] : [-12, 13];
  columns.forEach((x, i) => {
    const h = [12, 7, 14, 6][i];
    box(g, stone, x, 1, 3.6, h);
    poly(g, stone, [[x - 3, 1 - h], [x - 2, -1.6 - h], [x + 1, -0.8 - h], [x + 3, -2 - h], [x + 3, 1 - h]]);
  });
  if (culture !== 'sunfire') {
    poly(g, stone, [[-9, 1], [-9, -9], [-5, -8], [-3, -15], [2, -13], [4, -8], [8, -6], [8, 1]]);
    door(g, 0, 1, 5, 8);
    return -13;
  }
  door(g, 0, 1, 5, 7);
  return -14;
}

/** A settlement in the style of its region. Its size and stars follow its difficulty, its roofs and flag its owner. */
export function drawSettlementIcon(g: G, s: SettlementDef, owner: FactionId): void {
  const culture = BIOME_CULTURE[s.biome];
  const L = LOOKS[culture];
  const { main: roof, trim } = factionColors(owner);
  const half = { village: 15, town: 17, military: 18, fortified: 21, capital: 27, camp: 15, ruin: 17, outpost: 14, trading_post: 15 }[s.tier];

  // Ground the buildings stand on, ringed in gold once the player owns it
  g.fillStyle(INK, 0.28);
  g.fillEllipse(0, 1.5, half * 2 + 8, 11);
  if (owner === 'player') {
    g.lineStyle(2, GOLD, 1);
    g.strokeEllipse(0, 1.5, half * 2 + 8, 11);
  }

  switch (s.tier) {
    case 'village':
      drawHouse(g, culture, roof, 6, -2, 1.15);
      drawHouse(g, culture, roof, -6.5, 2, 1.3);
      drawFlag(g, owner, 14, 2, 1.1);
      break;
    case 'town': {
      const top = drawHall(g, culture, roof, -2, 0.72, trim);
      drawHouse(g, culture, roof, -11, 2, 0.95);
      drawHouse(g, culture, roof, 11, 2, 0.95);
      drawFlag(g, owner, 0, top, 0.85);
      break;
    }
    case 'military': {
      drawHouse(g, culture, roof, -1, -3, 1.25);
      drawTower(g, culture, roof, -14, 2, 15);
      const top = drawTower(g, culture, roof, 14, 2, 15);
      drawWall(g, culture, roof, 3, 11, 6);
      drawFlag(g, owner, 14, top, 0.85);
      break;
    }
    case 'fortified': {
      const top = drawHall(g, culture, roof, -3, 0.95, trim);
      drawTower(g, culture, roof, -17, 3, 18, 7);
      drawTower(g, culture, roof, 17, 3, 18, 7);
      drawWall(g, culture, roof, 4, 14, 7.5);
      drawFlag(g, owner, 0, top);
      break;
    }
    case 'capital': {
      drawTower(g, culture, roof, -14, -3, 23);
      drawTower(g, culture, roof, 14, -3, 23);
      const top = drawHall(g, culture, roof, -3, 1.3, GOLD);
      drawTower(g, culture, roof, -22, 3, 17, 8);
      drawTower(g, culture, roof, 22, 3, 17, 8);
      drawWall(g, culture, roof, 4, 18, 8);
      line(g, GOLD, 1.5, [[-17, -1.6], [-4, -1.6]]);
      line(g, GOLD, 1.5, [[4, -1.6], [17, -1.6]]);
      drawFlag(g, owner, 0, top, 1.15);
      break;
    }
    case 'camp': {
      const cloth = shade(roof, 1.7);
      drawTent(g, cloth, 7, -2, 1);
      if (s.difficulty >= 3) drawTent(g, cloth, -1, -5, 1.15);
      drawTent(g, shade(cloth, 1.2), -7, 2, 1);
      poly(g, 0xe8742c, [[3, 3], [3.6, -1], [5.4, -4], [7, -1], [7.6, 3]]);
      poly(g, 0xffd23f, [[4.4, 2.6], [5.4, -0.6], [6.4, 2.6]], false);
      drawFlag(g, owner, 14, 2, 1.1);
      break;
    }
    case 'outpost': {
      const top = drawTower(g, culture, roof, 0, 0, 19, 8);
      if (s.difficulty >= 5) for (const x of [-11, 11]) drawTower(g, culture, roof, x, 1, 12);
      for (const x of [-9, 9]) {
        for (let i = -1; i <= 1; i++) poly(g, L.wood, [[x + i * 3 - 1.5, 3], [x + i * 3 - 1.5, -2.6], [x + i * 3, -5], [x + i * 3 + 1.5, -2.6], [x + i * 3 + 1.5, 3]]);
      }
      drawFlag(g, owner, 0, top, 0.9);
      break;
    }
    case 'trading_post': {
      drawHouse(g, culture, roof, -7, -1, 1.05);
      box(g, L.wood, 6, 2, 13, 4);
      for (const x of [0.4, 11.6]) line(g, INK, 1.5, [[x, 0], [x, -8]]);
      for (let i = 0; i < 4; i++) {
        const x = -1 + i * 3.5;
        poly(g, i % 2 ? 0xf4eee0 : 0xb8402f, [[x + 0.6, -11.5], [x + 3.6, -11.5], [x + 3.6, -6.5], [x + 0.1, -6.5]]);
      }
      for (const [x, c] of [[2.4, 0xd98e2b], [6, 0x6f9a3c], [9.6, 0xc24a3a]]) oval(g, c, x, -2.8, 3.2, 2.8);
      drawFlag(g, owner, -7, -12, 0.85);
      break;
    }
    case 'ruin':
      drawFlag(g, owner, 3, drawRuin(g, culture, s.difficulty) + 1, 0.85);
      break;
  }

  drawStars(g, s.difficulty, 11, s.difficulty >= 5 ? 3.9 : 3.5);
}

/** Where an army comes from. Bandits dress like the land that most of their men are from. */
export function getArmyCulture(army: Pick<WorldArmyToken, 'faction' | 'units'>): Culture | 'outlaw' {
  if (army.faction in LOOKS) return army.faction as Culture;
  const regions: Record<string, Culture> = { aur: 'aurellian', nor: 'northern', ste: 'steppe', sho: 'shogunate', sun: 'sunfire', mer: 'merchant' };
  for (const u of army.units) {
    const region = regions[u.unitId.split('_')[0]];
    if (region) return region;
  }
  return 'outlaw';
}

function drawHat(g: G, culture: Culture | 'outlaw', c: number, x: number, y: number): void {
  const steel = 0xb4bec8;
  switch (culture) {
    case 'aurellian':
      poly(g, steel, [[x - 3, y], [x - 2.6, y - 3], [x, y - 4.4], [x + 2.6, y - 3], [x + 3, y]]);
      poly(g, c, [[x, y - 4], [x - 4.4, y - 6.4], [x - 5, y - 2.6]]);
      break;
    case 'northern':
      poly(g, steel, [[x - 3, y], [x - 2.4, y - 3], [x, y - 4], [x + 2.4, y - 3], [x + 3, y]]);
      for (const d of [-1, 1]) poly(g, 0xf0e6cf, [[x + d * 2.4, y - 1], [x + d * 5, y - 5], [x + d * 2, y - 3]]);
      break;
    case 'steppe':
      poly(g, c, [[x - 2.4, y - 1.4], [x, y - 6.6], [x + 2.4, y - 1.4]]);
      oval(g, 0x8b6a48, x, y - 0.8, 7, 2.8);
      break;
    case 'shogunate':
      poly(g, 0xdcc48a, [[x - 5.4, y + 0.4], [x, y - 4.6], [x + 5.4, y + 0.4]]);
      break;
    case 'sunfire':
      oval(g, 0xf4eee0, x, y - 1.6, 7, 4.6);
      oval(g, c, x + 0.8, y - 2, 1.8, 1.8, false);
      break;
    case 'merchant':
      oval(g, c, x, y - 0.6, 8.6, 2.4);
      poly(g, c, [[x - 2.6, y - 1], [x - 2, y - 4], [x + 2, y - 4], [x + 2.6, y - 1]]);
      line(g, 0xffffff, 1.4, [[x - 1, y - 3.4], [x - 5, y - 5.6]]);
      break;
    case 'outlaw':
      poly(g, 0x4c3e33, [[x - 3.6, y + 3.4], [x - 3.2, y - 2], [x, y - 4.8], [x + 2.8, y - 2.4], [x + 3, y - 0.4], [x - 1.2, y]]);
      break;
  }
}

function drawFootBandit(g: G, culture: Culture | 'outlaw', x: number, y: number): void {
  for (const d of [-1.6, 1.6]) line(g, INK, 2.2, [[x + d, y - 4], [x + d, y]]);
  poly(g, 0x5d4a3a, [[x - 3.6, y - 3], [x - 2.8, y - 10], [x + 2.8, y - 10], [x + 3.6, y - 3]]);
  line(g, 0xa63322, 1.7, [[x - 3, y - 5.6], [x + 3, y - 5.6]]);
  oval(g, 0xd9a77c, x, y - 12.4, 6, 6);
  poly(g, 0xa63322, [[x - 1.6, y - 12.6], [x + 3, y - 12.6], [x + 1.4, y - 9.4]], false);
  drawHat(g, culture, 0x8a5a34, x, y - 13);
  line(g, INK, 2.8, [[x + 4, y - 5], [x + 7, y - 13]]);
  line(g, 0xdfe5ea, 1.4, [[x + 4.4, y - 6], [x + 7, y - 13]]);
}

function drawRider(g: G, culture: Culture | 'outlaw', faction: FactionId): void {
  const { main, trim } = factionColors(faction);
  const camel = culture === 'sunfire';
  const coat = { aurellian: 0xe4ddd0, northern: 0x8d8f93, steppe: 0x7a4a28, shogunate: 0x3a2a26, sunfire: 0xc99a5c, merchant: 0x6b4630, outlaw: 0x4a3a2e }[culture];
  for (const [x, back] of [[-5, 1], [5, 1], [-7, 0], [3.4, 0]]) line(g, back ? shade(coat, 0.5) : INK, 2.2, [[x, -6], [x - 0.6, 0]]);
  line(g, INK, 2.4, [[-8, -10], [-11, -5]]);
  if (camel) {
    poly(g, coat, [[7, -12], [10, -8], [14, -11], [13, -17], [17, -17], [17, -20], [12, -21], [10.4, -13]]);
  } else {
    poly(g, coat, [[4, -12], [9, -20], [12, -20.6], [16.6, -16.4], [15.4, -14], [11.6, -15], [8.6, -6.6]]);
    line(g, INK, 1.8, [[4.4, -13], [8.8, -20.4]]);
  }
  oval(g, coat, 0, -9, 18, 8.4);
  poly(g, main, [[-5.4, -12.6], [4, -12.6], [5, -6.4], [-6, -6.4]]);
  line(g, trim, 1.2, [[5, -7.2], [-6, -7.2]]);
  line(g, INK, 1.4, [[-4, -10], [-4, -35]]);
  poly(g, main, [[-4, -35], [-15, -33.6], [-12, -31], [-15, -28], [-4, -27.4]]);
  line(g, trim, 1.4, [[-5, -31.2], [-11, -31]]);
  poly(g, shade(main, 1.15), [[-3.6, -11], [-3, -19], [3, -19], [3.6, -11]]);
  line(g, INK, 2.4, [[1, -12], [2.4, -7]]);
  oval(g, 0xe0b48d, 0.2, -21.6, 6.4, 6.4);
  drawHat(g, culture, main, 0.2, -22.4);
}

/** A roaming army facing right, with stars for how dangerous it is. */
export function drawArmyIcon(g: G, army: Pick<WorldArmyToken, 'faction' | 'units' | 'kind' | 'difficulty'>): void {
  const culture = getArmyCulture(army);
  g.fillStyle(INK, 0.3);
  g.fillEllipse(0, 0.5, 26, 7);
  if (army.kind === 'bandit') {
    if (army.difficulty >= 4) drawFootBandit(g, culture, 0, -4);
    line(g, INK, 1.4, [[-9, 0], [-9, -25]]);
    poly(g, 0x231a16, [[-9, -25], [-20, -24], [-17.6, -21], [-20, -18], [-9, -17.4]]);
    oval(g, 0xf0e6d2, -13.4, -21.8, 3.8, 3.4, false);
    line(g, 0xf0e6d2, 1, [[-15.6, -19], [-11.4, -19]]);
    drawFootBandit(g, culture, -5.5, 0);
    if (army.difficulty >= 2) drawFootBandit(g, culture, 6, 1);
  } else {
    drawRider(g, culture, army.faction);
  }
  drawStars(g, army.difficulty, 7.4, 2.9);
}

function drawQuestIcon(g: G): void {
  oval(g, GOLD, 0, 0, 13, 13);
  line(g, INK, 2.6, [[0, -4], [0, 0.8]]);
  oval(g, INK, 0, 3.4, 2.6, 2.6, false);
}

/** Floats above settlements the player has conquered. */
export function drawCrownIcon(g: G): void {
  poly(g, GOLD, [[-8, 5], [-9.5, -4], [-4.5, 0], [0, -7], [4.5, 0], [9.5, -4], [8, 5]]);
  line(g, 0x9b26b6, 2, [[-7, 3], [7, 3]]);
  for (const [x, y] of [[-9.5, -4.6], [0, -7.4], [9.5, -4.6]]) oval(g, 0xfff3c4, x, y, 3, 3);
}

function bake(scene: Phaser.Scene, key: string, frame: typeof QUEST_FRAME, draw: (g: G) => void): string {
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({}, false);
    g.scaleCanvas(ICON_SCALE, ICON_SCALE);
    g.translateCanvas(frame.x, frame.y);
    draw(g);
    g.generateTexture(key, frame.w * ICON_SCALE, frame.h * ICON_SCALE);
    g.destroy();
  }
  return key;
}

export const settlementTexture = (scene: Phaser.Scene, s: SettlementDef, owner: FactionId) =>
  bake(scene, `map_${s.biome}_${s.tier}_${s.difficulty}_${owner}`, SETTLEMENT_FRAME, (g) => drawSettlementIcon(g, s, owner));

export const armyTexture = (scene: Phaser.Scene, army: WorldArmyToken) =>
  bake(scene, `army_${army.kind}_${army.faction}_${getArmyCulture(army)}_${army.difficulty}`, ARMY_FRAME, (g) => drawArmyIcon(g, army));

export const questTexture = (scene: Phaser.Scene) => bake(scene, 'map_quest', QUEST_FRAME, drawQuestIcon);

export const crownTexture = (scene: Phaser.Scene) => bake(scene, 'map_crown', CROWN_FRAME, drawCrownIcon);
