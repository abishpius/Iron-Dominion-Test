import Phaser from 'phaser';
import { WeaponType } from '../../data/types';
import { drawHeroBody, HERO_MODELS, HeroModelOptions } from './HeroModels';

export interface SpriteAppearance {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor?: string;
  helmetStyle: 'none' | 'cap' | 'kettle' | 'greathelm' | 'kabuto' | 'horned' | 'turban' | 'morion' | 'conical';
  shieldStyle: 'none' | 'round' | 'kite' | 'tower' | 'buckler';
  weaponType: WeaponType;
  isMounted: boolean;
  isHero?: boolean;
  isChampion?: boolean;
  side: 'ally' | 'enemy';
  scale?: number;
  /** The player's hero has a model of their own instead of the soldier body. */
  heroModel?: Pick<HeroModelOptions, 'archetypeId' | 'gender' | 'ownHeadwear'> & { hairColor: string };
}

export interface LayeredUnitRig {
  container: Phaser.GameObjects.Container;
  bodyGroup: Phaser.GameObjects.Container;
  weaponPivot: Phaser.GameObjects.Container;
  shieldGfx?: Phaser.GameObjects.Graphics;
  horseGroup?: Phaser.GameObjects.Container;
  legLeft: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Visible;
  legRight: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Visible;
  cloak: Phaser.GameObjects.Components.Transform;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  heroRing?: Phaser.GameObjects.Ellipse;
  baseScale: number;
}

function hex(c: string, fallback = 0x888888): number {
  const clean = c.replace('#', '');
  const parsed = parseInt(clean, 16);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function createLayeredUnitRig(
  scene: Phaser.Scene,
  x: number,
  y: number,
  app: SpriteAppearance
): LayeredUnitRig {
  const baseScale = app.scale ?? (app.isChampion ? 1.42 : app.isHero ? 1.4 : 1.0);
  const container = scene.add.container(x, y);
  container.setDepth(Math.round(y));

  // Contact shadow
  const shadow = scene.add.ellipse(0, 6, app.isMounted ? 42 : 24, app.isMounted ? 12 : 8, 0x000000, 0.34);
  container.add(shadow);

  // Subtle ground ring for Hero or Champion so player always tracks themselves in chaotic battles
  let heroRing: Phaser.GameObjects.Ellipse | undefined;
  if (app.isHero || app.isChampion) {
    heroRing = scene.add.ellipse(
      0,
      6,
      app.isMounted ? 50 : 34,
      app.isMounted ? 18 : 13,
      app.isHero ? 0xf5c84c : 0xe03e2d,
      0.24
    );
    heroRing.setStrokeStyle(2, app.isHero ? 0xffdf7a : 0xff6e5e, 0.9);
    container.add(heroRing);
  }

  const bodyGroup = scene.add.container(0, app.isMounted ? -14 : 0);
  container.add(bodyGroup);

  const primary = hex(app.primaryColor, 0x456080);
  const secondary = hex(app.secondaryColor, 0xb8b0a0);
  const accent = hex(app.accentColor, 0xd4a635);
  const skin = hex(app.skinColor || '#e3bfa0', 0xe3bfa0);

  // Mount (optional horse beneath rider)
  let horseGroup: Phaser.GameObjects.Container | undefined;
  if (app.isMounted) {
    horseGroup = scene.add.container(0, 6);
    const horseColor = app.isHero ? 0x5c3c24 : app.side === 'ally' ? 0x6e4f34 : 0x3b2c22;
    const hGfx = scene.add.graphics();
    // Legs
    hGfx.fillStyle(horseColor, 1);
    hGfx.fillRect(-15, -2, 5, 16);
    hGfx.fillRect(-7, -2, 4, 15);
    hGfx.fillRect(6, -2, 4, 15);
    hGfx.fillRect(13, -2, 5, 16);
    // Body
    hGfx.fillStyle(horseColor, 1);
    hGfx.fillRoundedRect(-19, -15, 38, 17, 6);
    hGfx.lineStyle(1.5, 0x1c140e, 0.9);
    hGfx.strokeRoundedRect(-19, -15, 38, 17, 6);
    // Caparison / barding cloth in faction color
    hGfx.fillStyle(primary, 0.92);
    hGfx.fillRect(-12, -14, 24, 12);
    hGfx.lineStyle(1, accent, 0.95);
    hGfx.strokeRect(-12, -14, 24, 12);
    // Neck & head
    hGfx.fillStyle(horseColor, 1);
    hGfx.beginPath();
    hGfx.moveTo(10, -12);
    hGfx.lineTo(20, -28);
    hGfx.lineTo(26, -24);
    hGfx.lineTo(28, -17);
    hGfx.lineTo(22, -14);
    hGfx.lineTo(15, -6);
    hGfx.closePath();
    hGfx.fillPath();
    hGfx.strokePath();
    // Mane & tail
    hGfx.fillStyle(0x211812, 1);
    hGfx.fillRect(-24, -14, 6, 14);
    hGfx.fillRect(15, -28, 3, 12);
    horseGroup.add(hGfx);
    container.addAt(horseGroup, heroRing ? 2 : 1);
  }

  const heroModel = app.heroModel && HERO_MODELS[app.heroModel.archetypeId] ? app.heroModel : undefined;
  let parts: Pick<LayeredUnitRig, 'cloak' | 'legLeft' | 'legRight'>;
  let ridingLeg = { leg: 0x3b3129, boot: 0x2e2620 };
  if (heroModel) {
    const hero = drawHeroBody(scene, bodyGroup, { ...heroModel, skin, hair: hex(heroModel.hairColor, 0x3a2a1d), armor: primary });
    if (!heroModel.ownHeadwear) drawHelmet(hero.helmet, app.helmetStyle, primary, secondary, accent);
    parts = hero;
    ridingLeg = { leg: hero.legColor, boot: hero.bootColor };
  } else {
    parts = drawSoldierBody(scene, bodyGroup, app, { primary, secondary, accent, skin });
  }
  const { cloak, legLeft, legRight } = parts;

  // Weapon pivot (right hand)
  const weaponPivot = scene.add.container(7, -15);
  const wGfx = scene.add.graphics();
  wGfx.lineStyle(1.1, 0x17110c, 0.95);
  drawWeaponShape(wGfx, app.weaponType, accent);
  weaponPivot.add(wGfx);
  if (heroModel) weaponPivot.add(scene.add.circle(0.5, 1, 2.6, skin).setStrokeStyle(1.1, 0x1c140e));
  bodyGroup.add(weaponPivot);

  // Shield (optional left hand)
  let shieldGfx: Phaser.GameObjects.Graphics | undefined;
  if (app.shieldStyle !== 'none') {
    shieldGfx = scene.add.graphics();
    shieldGfx.setPosition(-7, -14);
    shieldGfx.lineStyle(1.2, 0x1a140e, 0.95);
    shieldGfx.fillStyle(primary, 1);
    if (app.shieldStyle === 'round') {
      shieldGfx.fillCircle(0, 0, 8.5);
      shieldGfx.strokeCircle(0, 0, 8.5);
      shieldGfx.fillStyle(accent, 1);
      shieldGfx.fillCircle(0, 0, 3);
    } else if (app.shieldStyle === 'buckler') {
      shieldGfx.fillCircle(0, 0, 5.5);
      shieldGfx.strokeCircle(0, 0, 5.5);
      shieldGfx.fillStyle(secondary, 1);
      shieldGfx.fillCircle(0, 0, 2);
    } else if (app.shieldStyle === 'tower') {
      shieldGfx.fillRoundedRect(-7, -13, 14, 24, 2);
      shieldGfx.strokeRoundedRect(-7, -13, 14, 24, 2);
      shieldGfx.fillStyle(accent, 1);
      shieldGfx.fillRect(-1.5, -10, 3, 18);
      shieldGfx.fillRect(-5, -3, 10, 3);
    } else {
      // kite
      shieldGfx.beginPath();
      shieldGfx.moveTo(-7, -9);
      shieldGfx.lineTo(7, -9);
      shieldGfx.lineTo(6, 2);
      shieldGfx.lineTo(0, 12);
      shieldGfx.lineTo(-6, 2);
      shieldGfx.closePath();
      shieldGfx.fillPath();
      shieldGfx.strokePath();
      shieldGfx.fillStyle(accent, 1);
      shieldGfx.fillCircle(0, -1, 2.5);
    }
    bodyGroup.add(shieldGfx);
  }

  // Riders sit in the saddle with one leg over the horse's flank
  if (app.isMounted) {
    legLeft.visible = false;
    legRight.visible = false;
    const leg = scene.add.graphics().lineStyle(1.1, 0x14100d, 1);
    leg.fillStyle(ridingLeg.leg, 1).fillRoundedRect(-1, -7, 5.5, 12, 2).strokeRoundedRect(-1, -7, 5.5, 12, 2);
    leg.fillStyle(ridingLeg.boot, 1).fillRoundedRect(-1, 3, 8, 4.5, 1.5).strokeRoundedRect(-1, 3, 8, 4.5, 1.5);
    bodyGroup.addAt(leg, bodyGroup.getIndex(weaponPivot));
    for (const part of bodyGroup.list as Phaser.GameObjects.Container[]) part.y += 5;
  }

  // Health bar above unit
  const barW = app.isChampion ? 48 : app.isHero ? 38 : 26;
  const barY = (app.isMounted ? -61 : -50) - (heroModel ? 5 : 0);
  const hpBg = scene.add.rectangle(0, barY, barW + 2, 5, 0x16100b, 0.85);
  const hpColor = app.isHero ? 0xf5c84c : app.side === 'ally' ? 0x3db558 : 0xd1382e;
  const hpFill = scene.add.rectangle(-barW / 2, barY, barW, 3, hpColor, 1).setOrigin(0, 0.5);
  container.add(hpBg);
  container.add(hpFill);

  container.setScale(baseScale);

  return {
    container,
    bodyGroup,
    weaponPivot,
    shieldGfx,
    horseGroup,
    legLeft,
    legRight,
    cloak,
    hpBg,
    hpFill,
    heroRing,
    baseScale,
  };
}

function drawSoldierBody(
  scene: Phaser.Scene,
  bodyGroup: Phaser.GameObjects.Container,
  app: SpriteAppearance,
  colors: { primary: number; secondary: number; accent: number; skin: number }
): Pick<LayeredUnitRig, 'cloak' | 'legLeft' | 'legRight'> {
  const { primary, secondary, accent, skin } = colors;

  // Flowing cloak behind torso
  const cloak = scene.add.polygon(
    -7,
    -12,
    [
      { x: 0, y: 0 },
      { x: -10, y: 20 },
      { x: 4, y: 19 },
      { x: 8, y: 0 },
    ],
    app.isHero ? 0x9f2b1c : primary,
    0.92
  );
  cloak.setStrokeStyle(1, 0x1a120c, 0.8);
  bodyGroup.add(cloak);

  // Legs
  const legLeft = scene.add.rectangle(-4, -3, 5, 11, 0x2e2620).setStrokeStyle(1, 0x14100d);
  const legRight = scene.add.rectangle(4, -3, 5, 11, 0x3b3129).setStrokeStyle(1, 0x14100d);
  bodyGroup.add(legLeft);
  bodyGroup.add(legRight);

  // Torso (armor + trim)
  const torso = scene.add.graphics();
  torso.fillStyle(primary, 1);
  torso.fillRoundedRect(-8, -24, 16, 19, 3);
  torso.lineStyle(1.4, 0x1c140e, 0.95);
  torso.strokeRoundedRect(-8, -24, 16, 19, 3);
  // Breastplate highlight & belt
  torso.fillStyle(secondary, 0.72);
  torso.fillRect(-6, -22, 12, 7);
  torso.fillStyle(0x3a2818, 1);
  torso.fillRect(-8, -10, 16, 3);
  torso.fillStyle(accent, 1);
  torso.fillRect(-2, -10, 4, 3);
  // Pauldrons
  torso.fillStyle(secondary, 1);
  torso.fillCircle(-8, -21, 4);
  torso.fillCircle(8, -21, 4);
  torso.lineStyle(1, 0x1c140e, 0.9);
  torso.strokeCircle(-8, -21, 4);
  torso.strokeCircle(8, -21, 4);
  bodyGroup.add(torso);

  // Head
  const head = scene.add.circle(0, -31, 6.2, skin).setStrokeStyle(1.2, 0x291c12);
  bodyGroup.add(head);

  // Helmet layer
  const helmGfx = scene.add.graphics();
  drawHelmet(helmGfx, app.helmetStyle, primary, secondary, accent);
  // Golden crown crest for Hero / Champion
  if (app.isHero || app.isChampion) {
    helmGfx.fillStyle(app.isHero ? 0xffd25a : 0xff5e4d, 1);
    helmGfx.fillTriangle(-5, -41, -3, -46, -1, -41);
    helmGfx.fillTriangle(-2, -41, 0, -48, 2, -41);
    helmGfx.fillTriangle(1, -41, 3, -46, 5, -41);
  }
  bodyGroup.add(helmGfx);

  return { cloak, legLeft, legRight };
}

function drawHelmet(
  helmGfx: Phaser.GameObjects.Graphics,
  style: SpriteAppearance['helmetStyle'],
  primary: number,
  secondary: number,
  accent: number
): void {
  helmGfx.lineStyle(1.2, 0x1a140e, 0.95);
  switch (style) {
    case 'cap':
      helmGfx.fillStyle(0x694e36, 1);
      helmGfx.fillEllipse(0, -35, 13, 6);
      helmGfx.strokeEllipse(0, -35, 13, 6);
      break;
    case 'kettle':
      helmGfx.fillStyle(0x9ca6b0, 1);
      helmGfx.fillRect(-8, -36, 16, 3);
      helmGfx.fillCircle(0, -36, 6.2);
      helmGfx.strokeEllipse(0, -35, 18, 4);
      break;
    case 'greathelm':
      helmGfx.fillStyle(secondary, 1);
      helmGfx.fillRoundedRect(-6.8, -38, 13.6, 13, 2);
      helmGfx.strokeRoundedRect(-6.8, -38, 13.6, 13, 2);
      helmGfx.fillStyle(0x1a1614, 1);
      helmGfx.fillRect(-4.5, -32, 9, 2);
      // Plume
      helmGfx.fillStyle(accent, 1);
      helmGfx.fillEllipse(-2, -41, 10, 5);
      break;
    case 'kabuto':
      helmGfx.fillStyle(primary, 1);
      helmGfx.fillEllipse(0, -35, 17, 9);
      helmGfx.strokeEllipse(0, -35, 17, 9);
      // Crescent crest (maedate)
      helmGfx.lineStyle(2.2, accent, 1);
      helmGfx.beginPath();
      helmGfx.moveTo(-6, -42);
      helmGfx.lineTo(0, -37);
      helmGfx.lineTo(6, -42);
      helmGfx.strokePath();
      break;
    case 'horned':
      helmGfx.fillStyle(0x8c9aa3, 1);
      helmGfx.fillCircle(0, -35, 6.8);
      helmGfx.strokeCircle(0, -35, 6.8);
      helmGfx.fillStyle(0xf0ead8, 1);
      helmGfx.fillTriangle(-6, -37, -12, -44, -4, -39);
      helmGfx.fillTriangle(6, -37, 12, -44, 4, -39);
      break;
    case 'turban':
      helmGfx.fillStyle(secondary, 1);
      helmGfx.fillEllipse(0, -35, 15, 9);
      helmGfx.strokeEllipse(0, -35, 15, 9);
      helmGfx.fillStyle(accent, 1);
      helmGfx.fillCircle(2, -37, 2.5);
      break;
    case 'morion':
      helmGfx.fillStyle(0xb5bfc7, 1);
      helmGfx.fillEllipse(0, -36, 15, 8);
      helmGfx.strokeEllipse(0, -36, 15, 8);
      helmGfx.fillStyle(accent, 1);
      helmGfx.fillRect(-1.5, -43, 3, 6);
      break;
    case 'conical':
      helmGfx.fillStyle(0xb89f72, 1);
      helmGfx.fillTriangle(-11, -34, 11, -34, 0, -43);
      helmGfx.strokeTriangle(-11, -34, 11, -34, 0, -43);
      break;
    default:
      // Hair crown
      helmGfx.fillStyle(0x3a2a1d, 1);
      helmGfx.fillEllipse(0, -36, 11, 5);
      break;
  }
}

function drawWeaponShape(g: Phaser.GameObjects.Graphics, type: WeaponType, accent: number): void {
  switch (type) {
    case 'sword1h':
      g.fillStyle(0x5c3e24, 1);
      g.fillRect(-1, 0, 3, 7);
      g.fillStyle(accent, 1);
      g.fillRect(-5, -2, 11, 2.5);
      g.fillStyle(0xdde4eb, 1);
      g.fillTriangle(-2, -2, 3, -2, 0.5, -24);
      g.strokeTriangle(-2, -2, 3, -2, 0.5, -24);
      break;
    case 'sword2h':
      g.fillStyle(0x5c3e24, 1);
      g.fillRect(-1.5, 0, 3.5, 10);
      g.fillStyle(accent, 1);
      g.fillRect(-7, -2, 14, 3);
      g.fillStyle(0xe5ecf2, 1);
      g.fillTriangle(-3, -2, 3.5, -2, 0.2, -34);
      g.strokeTriangle(-3, -2, 3.5, -2, 0.2, -34);
      break;
    case 'katana':
      g.fillStyle(accent, 1);
      g.fillRect(-1, 0, 2.5, 9);
      g.fillStyle(0xf0f4f7, 1);
      g.beginPath();
      g.moveTo(0, -1);
      g.lineTo(3, -15);
      g.lineTo(1, -31);
      g.lineTo(-1, -15);
      g.closePath();
      g.fillPath();
      g.strokePath();
      break;
    case 'axe':
    case 'throwing':
      g.fillStyle(0x6b4a2b, 1);
      g.fillRect(-1.2, -18, 2.8, 24);
      g.fillStyle(0xbcc6cf, 1);
      g.fillTriangle(1, -19, 10, -15, 7, -7);
      g.strokeTriangle(1, -19, 10, -15, 7, -7);
      break;
    case 'greataxe':
      g.fillStyle(0x5c3d22, 1);
      g.fillRect(-1.6, -28, 3.4, 36);
      g.fillStyle(0xc9d4de, 1);
      g.fillTriangle(1.5, -29, 13, -24, 10, -12);
      g.fillTriangle(-1.5, -28, -9, -23, -7, -14);
      g.strokeTriangle(1.5, -29, 13, -24, 10, -12);
      break;
    case 'mace':
      g.fillStyle(0x5e4229, 1);
      g.fillRect(-1.2, -16, 2.6, 22);
      g.fillStyle(0x8e98a1, 1);
      g.fillCircle(0, -19, 5.5);
      g.strokeCircle(0, -19, 5.5);
      break;
    case 'spear':
    case 'lance':
      g.fillStyle(0x735232, 1);
      g.fillRect(-1.2, -32, 2.6, 44);
      g.fillStyle(type === 'lance' ? accent : 0xd0d8de, 1);
      g.fillTriangle(-3, -31, 3.2, -31, 0, -42);
      g.strokeTriangle(-3, -31, 3.2, -31, 0, -42);
      break;
    case 'polearm':
      g.fillStyle(0x634529, 1);
      g.fillRect(-1.4, -34, 2.8, 48);
      g.fillStyle(0xc9d3db, 1);
      g.fillTriangle(1, -33, 11, -26, 6, -16);
      g.fillTriangle(-2.5, -34, 2.5, -34, 0, -45);
      break;
    case 'dagger':
    case 'dual_blades':
      g.fillStyle(0xe0e8f0, 1);
      g.fillTriangle(-1.5, -2, 2, -2, 0.5, -16);
      if (type === 'dual_blades') {
        g.fillTriangle(3.5, 2, 7, 2, 5.5, -15);
      }
      break;
    case 'bow':
      g.lineStyle(2.8, 0x80532c, 1);
      g.beginPath();
      g.arc(-4, -8, 13, -1.2, 1.2, false);
      g.strokePath();
      g.lineStyle(1, 0xefe7d5, 0.9);
      g.lineBetween(0, -20, 0, 4);
      break;
    case 'crossbow':
      g.fillStyle(0x694626, 1);
      g.fillRect(-2, -11, 14, 4);
      g.fillStyle(0x9ea8b0, 1);
      g.fillRect(8, -19, 3, 20);
      break;
  }
}

export function updateUnitFacing(rig: LayeredUnitRig, facingRight: boolean): void {
  rig.bodyGroup.scaleX = facingRight ? 1 : -1;
  if (rig.horseGroup) {
    rig.horseGroup.scaleX = facingRight ? 1 : -1;
  }
}

export function animateUnitRig(
  rig: LayeredUnitRig,
  t: number,
  moving: boolean,
  isMounted: boolean,
  attackProgress: number, // 0 = idle, 0..1 = swing
  blocking: boolean
): void {
  if (moving) {
    const stride = Math.sin(t * (isMounted ? 14 : 11));
    rig.legLeft.y = -3 + stride * 2.5;
    rig.legRight.y = -3 - stride * 2.5;
    rig.bodyGroup.y = (isMounted ? -14 : 0) + Math.abs(stride) * (isMounted ? -3.2 : -1.8);
    if (rig.horseGroup) {
      rig.horseGroup.y = 6 + Math.abs(stride) * -2.6;
      rig.horseGroup.rotation = stride * 0.06;
    }
    rig.cloak.rotation = -0.18 + stride * 0.08;
  } else {
    rig.legLeft.y = -3;
    rig.legRight.y = -3;
    rig.bodyGroup.y = (isMounted ? -14 : 0) + Math.sin(t * 2.8) * 0.6;
    if (rig.horseGroup) {
      rig.horseGroup.y = 6;
      rig.horseGroup.rotation = 0;
    }
    rig.cloak.rotation = -0.05 + Math.sin(t * 2.2) * 0.04;
  }

  if (attackProgress > 0) {
    rig.weaponPivot.rotation = -0.75 + Math.sin(attackProgress * Math.PI) * 2.15;
  } else if (blocking) {
    rig.weaponPivot.rotation = -0.5;
  } else {
    rig.weaponPivot.rotation = 0.2 + Math.sin(t * 2.5) * 0.05;
  }

  if (rig.shieldGfx) {
    rig.shieldGfx.x = blocking ? 1 : -7;
  }
}
