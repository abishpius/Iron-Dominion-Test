import type Phaser from 'phaser';

export type G = Phaser.GameObjects.Graphics;
export type Point = [x: number, y: number];

export const INK = 0x1c140e;

export function shade(color: number, factor: number): number {
  const ch = (shift: number) => Math.min(255, Math.round(((color >> shift) & 255) * factor));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

const toVectors = (points: Point[]) => points.map(([x, y]) => ({ x, y })) as Phaser.Math.Vector2[];

export function poly(g: G, color: number, points: Point[], outline = true): void {
  g.fillStyle(color, 1);
  g.fillPoints(toVectors(points), true);
  if (outline) {
    g.lineStyle(1.1, INK, 0.95);
    g.strokePoints(toVectors(points), true, true);
  }
}

export function oval(g: G, color: number, x: number, y: number, w: number, h: number, outline = true): void {
  g.fillStyle(color, 1);
  g.fillEllipse(x, y, w, h);
  if (outline) {
    g.lineStyle(1.1, INK, 0.95);
    g.strokeEllipse(x, y, w, h);
  }
}

export function line(g: G, color: number, width: number, points: Point[]): void {
  g.lineStyle(width, color, 1);
  g.strokePoints(toVectors(points), false);
}
