import type { FactionId, SettlementDef, WorldArmyToken } from '../../data/types';
import type { G } from './drawing';
import { ARMY_FRAME, drawArmyIcon, drawSettlementIcon, getArmyCulture, SETTLEMENT_FRAME } from './MapIcons';

/** Lets the map icons draw on a plain canvas, so menus can show them without a running game scene. */
function canvasGraphics(ctx: CanvasRenderingContext2D): G {
  const css = (color: number, alpha = 1) => `rgba(${(color >> 16) & 255},${(color >> 8) & 255},${color & 255},${alpha})`;
  const path = (points: { x: number; y: number }[], close?: boolean) => {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (close) ctx.closePath();
  };
  const ellipse = (x: number, y: number, w: number, h: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  };
  return {
    fillStyle: (color: number, alpha?: number) => void (ctx.fillStyle = css(color, alpha)),
    lineStyle: (width: number, color: number, alpha?: number) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = css(color, alpha);
    },
    fillPoints: (points: { x: number; y: number }[]) => (path(points, true), ctx.fill()),
    strokePoints: (points: { x: number; y: number }[], close?: boolean) => (path(points, close), ctx.stroke()),
    fillEllipse: (x: number, y: number, w: number, h: number) => (ellipse(x, y, w, h), ctx.fill()),
    strokeEllipse: (x: number, y: number, w: number, h: number) => (ellipse(x, y, w, h), ctx.stroke()),
  } as unknown as G;
}

const images = new Map<string, string>();

function render(key: string, frame: typeof ARMY_FRAME, draw: (g: G) => void): string {
  let url = images.get(key);
  if (!url) {
    const canvas = document.createElement('canvas');
    canvas.width = frame.w * 2;
    canvas.height = frame.h * 2;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(2, 2);
    ctx.translate(frame.x, frame.y);
    draw(canvasGraphics(ctx));
    url = canvas.toDataURL();
    images.set(key, url);
  }
  return url;
}

export const settlementImage = (s: SettlementDef, owner: FactionId) =>
  render(`${s.biome}_${s.tier}_${s.difficulty}_${owner}`, SETTLEMENT_FRAME, (g) => drawSettlementIcon(g, s, owner));

export const armyImage = (army: WorldArmyToken) =>
  render(`army_${army.kind}_${army.faction}_${getArmyCulture(army)}_${army.difficulty}`, ARMY_FRAME, (g) => drawArmyIcon(g, army));
