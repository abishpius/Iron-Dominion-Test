import Phaser from 'phaser';
import { FactionId, GameState } from '../../data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../../data/settlements';
import { GAME_ASSETS } from '../assets';
import { getHeroAppearance } from '../animations/HeroAppearance';
import {
  ARMY_FRAME,
  armyTexture,
  crownTexture,
  ICON_SCALE,
  questTexture,
  SETTLEMENT_FRAME,
  settlementTexture,
} from '../animations/MapIcons';
import { animateUnitRig, createLayeredUnitRig, LayeredUnitRig, updateUnitFacing } from '../animations/SpriteRenderer';
import { computeHeroStats } from '../systems/CharacterSystem';
import { attacksOnContact, isHostileSettlement } from '../systems/SettlementAccess';
import { getViewRect, MAP_VIEW_H, MAP_VIEW_W, WORLD_ZOOM } from '../systems/WorldView';

export interface WorldMapCallbacks {
  getState: () => GameState;
  onSelectSettlement: (settlementId: string) => void;
  onClickTerrain: (normX: number, normY: number) => void;
  onClickEnemyArmy: (tokenId: string) => void;
  /** Returns false if the fight can't start yet, for example behind an open dialog. */
  onTouchEnemyArmy: (tokenId: string) => boolean;
}

const MAP_W = MAP_VIEW_W * WORLD_ZOOM;
const MAP_H = MAP_VIEW_H * WORLD_ZOOM;
const LABEL_COLOR = '#21160d';
/** Names of settlements that have closed their gates because their kingdom is at war with the hero. */
const HOSTILE_LABEL_COLOR = '#c4120a';
/** Everything on the map grows by this much. It is less than the land does, which makes the world feel larger. */
const SIZE = 1.6;
const ICON = SIZE / ICON_SCALE;
const HERO_SCALE = 0.95 * SIZE;
const MOUNTED_HERO_SCALE = 0.78 * SIZE;
/** How close, in map pixels, the hero and an army must be drawn to meet, and how far apart to part again. */
const TOUCH_DISTANCE = 24 * SIZE;
const PART_DISTANCE = 34 * SIZE;

export class WorldMapScene extends Phaser.Scene {
  private cb!: WorldMapCallbacks;
  private hero!: LayeredUnitRig;
  private heroPulse!: Phaser.GameObjects.Ellipse;
  private heroGlow!: Phaser.GameObjects.Container;
  private heroArrow!: Phaser.GameObjects.Graphics;
  private heroMounted = false;
  private heroSide = 0; // steps aside so the hero doesn't cover the settlement they stand at
  private lastHeroX = 0;
  private lastHeroY = 0;
  // Armies already met. They must part from the hero before meeting again, so a retreat isn't followed by the same fight
  private metArmies = new Set<string>();
  private justArrived = true;
  private settlementIcons = new Map<
    string,
    {
      icon: Phaser.GameObjects.Image;
      label: Phaser.GameObjects.Text;
      quest: Phaser.GameObjects.Image;
      crown: Phaser.GameObjects.Image;
      glow: Phaser.GameObjects.Ellipse;
      pulse: Phaser.GameObjects.Ellipse;
      owner: FactionId;
    }
  >();
  private armyMarkers = new Map<string, Phaser.GameObjects.Image>();
  private armySides = new Map<string, number>();
  private travelLine!: Phaser.GameObjects.Graphics;
  private simT = 0;

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  init(cb: WorldMapCallbacks): void {
    this.cb = cb;
    this.settlementIcons.clear();
    this.armyMarkers.clear();
    this.armySides.clear();
    this.metArmies.clear();
    this.justArrived = true;
  }

  preload(): void {
    if (!this.textures.exists('world_map_bg')) {
      this.load.image('world_map_bg', GAME_ASSETS.worldMapBg);
    }
  }

  create(): void {
    const bg = this.add.image(MAP_W / 2, MAP_H / 2, 'world_map_bg').setDisplaySize(MAP_W, MAP_H).setInteractive();
    bg.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      const nx = Phaser.Math.Clamp(ptr.worldX / MAP_W, 0.06, 0.94);
      const ny = Phaser.Math.Clamp(ptr.worldY / MAP_H, 0.08, 0.92);
      this.cb.onClickTerrain(nx, ny);
    });

    // Dotted trails connecting settlements
    const roads = this.add.graphics().setDepth(5);
    roads.fillStyle(0x5c4228, 0.5);
    const drawn = new Set<string>();
    for (const s of SETTLEMENTS) {
      for (const nid of s.connectedTo) {
        const key = [s.id, nid].sort().join('--');
        if (drawn.has(key)) continue;
        drawn.add(key);
        const n = SETTLEMENT_MAP[nid];
        if (!n) continue;
        const length = Math.hypot((n.x - s.x) * MAP_W, (n.y - s.y) * MAP_H);
        for (let d = 60; d < length - 60; d += 18) {
          roads.fillCircle((s.x + ((n.x - s.x) * d) / length) * MAP_W, (s.y + ((n.y - s.y) * d) / length) * MAP_H, 2.6);
        }
      }
    }

    // Active travel route line
    this.travelLine = this.add.graphics().setDepth(8);

    // Subtle regional parchment names
    const regionLabels = [
      { text: 'Aurellian Dominion', x: 0.24, y: 0.30, color: '#203b6b' },
      { text: 'Northern Clans', x: 0.655, y: 0.085, color: '#244657' },
      { text: 'Steppe Khanate', x: 0.54, y: 0.42, color: '#6b4914' },
      { text: 'Eastern Shogunate', x: 0.845, y: 0.185, color: '#6e1919' },
      { text: 'Sunfire Sultanate', x: 0.74, y: 0.885, color: '#7a4010' },
      { text: 'Merchant Republic', x: 0.38, y: 0.885, color: '#1b4f43' },
    ];
    for (const rl of regionLabels) {
      this.add
        .text(rl.x * MAP_W, rl.y * MAP_H, rl.text, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '34px',
          fontStyle: 'bold',
          color: rl.color,
          stroke: '#f5ead0',
          strokeThickness: 6,
        })
        .setOrigin(0.5)
        .setAlpha(0.7)
        .setDepth(6);
    }

    // Settlement markers
    const st = this.cb.getState();
    for (const s of SETTLEMENTS) {
      const px = s.x * MAP_W;
      const py = s.y * MAP_H;
      const owner = st.settlements[s.id]?.owner ?? s.initialOwner;

      const icon = this.add
        .image(px, py, settlementTexture(this, s, owner))
        .setOrigin(SETTLEMENT_FRAME.x / SETTLEMENT_FRAME.w, SETTLEMENT_FRAME.y / SETTLEMENT_FRAME.h)
        .setScale(ICON)
        .setDepth(20 + s.y);
      const label = this.add
        .text(px, py + 23 * SIZE, s.name, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: s.tier === 'capital' ? '20px' : '16px',
          fontStyle: s.tier === 'capital' ? 'bold' : 'normal',
          color: LABEL_COLOR,
          stroke: '#f7ebd1',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(22);
      const quest = this.add.image(px, py, questTexture(this)).setScale(ICON).setDepth(23).setVisible(false);

      // Shown once the player has conquered the settlement
      const crown = this.add.image(px, py, crownTexture(this)).setScale(ICON).setDepth(23).setVisible(false);
      const width = SIZE * (s.tier === 'capital' ? 70 : s.tier === 'fortified' ? 58 : 48);
      const glow = this.add.ellipse(px, py + 2, width + 16, 26 * SIZE, 0xffe9a0, 0.4).setDepth(18).setVisible(false);
      const pulse = this.add.ellipse(px, py + 2, width, 18 * SIZE).setStrokeStyle(4, 0xf5c84c, 1).setDepth(19).setVisible(false);

      const reach = s.tier === 'capital' ? 28 : s.tier === 'fortified' ? 23 : 18;
      const height = reach + 8;
      icon.setInteractive({
        hitArea: new Phaser.Geom.Rectangle(
          (SETTLEMENT_FRAME.x - reach) * ICON_SCALE,
          (SETTLEMENT_FRAME.y - height) * ICON_SCALE,
          reach * 2 * ICON_SCALE,
          (height + 14) * ICON_SCALE
        ),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
        useHandCursor: true,
      });
      icon.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
        ptr.event.stopPropagation();
        this.cb.onSelectSettlement(s.id);
      });
      icon.on('pointerover', () => icon.setScale(ICON * 1.15));
      icon.on('pointerout', () => icon.setScale(ICON));

      this.settlementIcons.set(s.id, { icon, label, quest, crown, glow, pulse, owner });
    }

    // The player's own hero, as they look in battle
    const look = getHeroAppearance(st.hero, computeHeroStats(st.hero));
    this.heroMounted = look.isMounted;
    // A glow and pulsing ring underfoot, and an arrow overhead, make the hero easy to find
    const glow = [58, 46, 34].map((w) => this.add.ellipse(0, 0, w, w * 0.5, 0xffffff, 0.3));
    this.heroPulse = this.add.ellipse(0, 0, 44, 22).setStrokeStyle(3.5, 0x9b26b6, 1);
    this.heroGlow = this.add.container(0, 0, [...glow, this.heroPulse]).setDepth(49).setScale(SIZE);
    this.heroArrow = this.add.graphics().setDepth(51).setScale(SIZE);
    const arrow = [[-4, -15], [4, -15], [4, -8], [9, -8], [0, 2], [-9, -8], [-4, -8]].map(([x, y]) => new Phaser.Math.Vector2(x, y));
    this.heroArrow.lineStyle(5, 0x1c140e, 1).strokePoints(arrow, true, true);
    this.heroArrow.lineStyle(2.5, 0xf5c84c, 1).strokePoints(arrow, true, true);
    this.heroArrow.fillStyle(0x9b26b6, 1).fillPoints(arrow, true);
    this.hero = createLayeredUnitRig(this, st.playerX * MAP_W, st.playerY * MAP_H, look);
    this.hero.container.setScale(this.heroMounted ? MOUNTED_HERO_SCALE : HERO_SCALE).setDepth(50);
    this.hero.hpBg.setVisible(false);
    this.hero.hpFill.setVisible(false);
    this.lastHeroX = st.playerX * MAP_W;
    this.lastHeroY = st.playerY * MAP_H;
    this.heroSide = this.getHeroSide(st);
    this.moveCamera(st, 1);
  }

  /** How far an army steps aside so it doesn't stand on top of a settlement. */
  private getArmySide(x: number, y: number, current: number): number {
    for (const s of SETTLEMENTS) {
      const dx = x * MAP_W - s.x * MAP_W;
      const reach = SIZE * (s.tier === 'capital' ? 44 : s.tier === 'fortified' ? 38 : 30);
      if (Math.abs(dx) >= reach || Math.abs(y - s.y) * MAP_H > 26 * SIZE) continue;
      // The hero stands on the left, so armies prefer the right
      const right = current !== 0 ? current > 0 : dx > -reach / 2;
      return (right ? reach : -reach) - dx;
    }
    return 0;
  }

  /** Starts a battle when the hero and a hostile army walk into each other. */
  private meetArmies(st: GameState, heroX: number, heroY: number): void {
    let fighting = false;
    for (const tok of st.worldArmies) {
      const marker = this.armyMarkers.get(tok.id);
      if (!marker) continue;
      const distance = Math.hypot(marker.x - heroX, (marker.y - heroY) * 1.3);
      if (distance > PART_DISTANCE) this.metArmies.delete(tok.id);
      if (distance > TOUCH_DISTANCE || this.metArmies.has(tok.id)) continue;
      if (this.justArrived) this.metArmies.add(tok.id);
      else if (!fighting && attacksOnContact(st, tok) && this.cb.onTouchEnemyArmy(tok.id)) {
        this.metArmies.add(tok.id);
        fighting = true;
      }
    }
    this.justArrived = false;
  }

  /** Keeps the hero in the middle of the screen, except near the edges of the world. */
  private moveCamera(st: GameState, amount: number): void {
    const cam = this.cameras.main;
    const view = getViewRect(st.playerX, st.playerY, this.scale.height);
    cam.scrollX += (view.x * MAP_W - cam.scrollX) * amount;
    cam.scrollY += (view.y * MAP_H - cam.scrollY) * amount;
  }

  private getHeroSide(st: GameState): number {
    const at = SETTLEMENTS.find((s) => Math.hypot((s.x - st.playerX) * MAP_W, (s.y - st.playerY) * MAP_H) < 12 * SIZE);
    return !at ? 0 : SIZE * (at.tier === 'capital' ? -46 : at.tier === 'fortified' ? -40 : -36);
  }

  update(_t: number, dtMs: number): void {
    this.simT += dtMs / 1000;
    const st = this.cb.getState();

    // Update hero marker
    const hx = st.playerX * MAP_W;
    const hy = st.playerY * MAP_H;
    const moved = hx - this.lastHeroX;
    this.lastHeroX = hx;
    if (Math.abs(moved) > 0.01) updateUnitFacing(this.hero, moved > 0);
    const moving = hy !== this.lastHeroY || moved !== 0;
    const jumped = Math.hypot(moved, hy - this.lastHeroY) > 150; // another save was loaded
    if (jumped) this.justArrived = true;
    this.moveCamera(st, jumped ? 1 : Math.min(1, dtMs / 160));
    this.lastHeroY = hy;
    this.heroSide += (this.getHeroSide(st) - this.heroSide) * Math.min(1, dtMs / 120);
    const heroX = hx + this.heroSide;
    this.hero.container.setPosition(heroX, hy);
    this.heroGlow.setPosition(heroX, hy + SIZE * (this.heroMounted ? 9 : 3));
    const pulse = (this.simT * 0.7) % 1;
    this.heroPulse.setScale(0.7 + pulse * 1.1).setAlpha(1 - pulse);
    this.heroArrow.setPosition(heroX, hy - SIZE * ((this.heroMounted ? 60 : 54) + Math.abs(Math.sin(this.simT * 3.5)) * 6));
    animateUnitRig(this.hero, this.simT, moving, this.heroMounted, 0, false);

    // Draw travel destination line
    this.travelLine.clear();
    if (st.travelTargetX !== null && st.travelTargetY !== null) {
      this.travelLine.lineStyle(5, 0x9f2b1c, 0.8);
      this.travelLine.lineBetween(hx, hy, st.travelTargetX * MAP_W, st.travelTargetY * MAP_H);
      this.travelLine.strokeCircle(st.travelTargetX * MAP_W, st.travelTargetY * MAP_H, 18);
    }

    // Sync settlement ownership colors
    for (const s of SETTLEMENTS) {
      const m = this.settlementIcons.get(s.id);
      if (!m) continue;
      const owner = st.settlements[s.id]?.owner ?? s.initialOwner;
      if (owner !== m.owner) {
        m.owner = owner;
        m.icon.setTexture(settlementTexture(this, s, owner));
      }
      const labelColor = isHostileSettlement(st, s.id) ? HOSTILE_LABEL_COLOR : LABEL_COLOR;
      if (m.label.style.color !== labelColor) m.label.setColor(labelColor);
      // Mark where active quests lead
      const hasQuestHere = st.quests.some(
        (q) =>
          (q.status === 'active' && q.stages[q.currentStage]?.targetId === s.id) ||
          (q.status === 'ready' && q.giverSettlementId === s.id)
      );
      m.quest.setVisible(hasQuestHere);
      const top = m.icon.y - SIZE * (s.tier === 'capital' ? 56 : s.tier === 'fortified' ? 46 : s.tier === 'village' ? 25 : 36);
      const conquered = owner === 'player';
      m.crown.setVisible(conquered);
      m.glow.setVisible(conquered);
      m.pulse.setVisible(conquered);
      if (conquered) {
        // Offset by position so a large realm doesn't pulse all at once
        const phase = (this.simT * 0.35 + s.x * 7) % 1;
        m.crown.y = top + Math.sin(this.simT * 2 + s.x * 40) * 1.5;
        m.pulse.setScale(0.9 + phase * 0.6).setAlpha(1 - phase);
      }
      m.quest.y = top - (conquered ? 16 * SIZE : 0) + Math.sin(this.simT * 4) * 2;
    }

    // Sync moving world army tokens
    const activeIds = new Set<string>();
    for (const tok of st.worldArmies) {
      activeIds.add(tok.id);
      let mc = this.armyMarkers.get(tok.id);
      if (!mc) {
        mc = this.add
          .image(tok.x * MAP_W, tok.y * MAP_H, armyTexture(this, tok))
          .setOrigin(ARMY_FRAME.x / ARMY_FRAME.w, ARMY_FRAME.y / ARMY_FRAME.h)
          .setScale(ICON);
        mc.setInteractive({
          hitArea: new Phaser.Geom.Rectangle(10 * ICON_SCALE, 12 * ICON_SCALE, 28 * ICON_SCALE, 32 * ICON_SCALE),
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true,
        });
        mc.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
          ptr.event.stopPropagation();
          this.cb.onClickEnemyArmy(tok.id);
        });
        this.armyMarkers.set(tok.id, mc);
      }
      const known = this.armySides.get(tok.id);
      const target = this.getArmySide(tok.x, tok.y, known ?? 0);
      const side = known === undefined ? target : known + (target - known) * Math.min(1, dtMs / 300);
      this.armySides.set(tok.id, Math.abs(side) < 0.5 && target === 0 ? 0 : side);
      const x = tok.x * MAP_W + side;
      const dx = x - mc.x;
      if (Math.abs(dx) > 0.02) mc.setFlipX(dx < 0);
      mc.setPosition(x, tok.y * MAP_H).setDepth(35 + tok.y);
    }
    for (const [id, mc] of this.armyMarkers.entries()) {
      if (!activeIds.has(id)) {
        mc.destroy();
        this.armyMarkers.delete(id);
        this.armySides.delete(id);
        this.metArmies.delete(id);
      }
    }
    this.meetArmies(st, heroX, hy);
  }
}
