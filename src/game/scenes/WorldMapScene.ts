import Phaser from 'phaser';
import { GameState } from '../../data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../../data/settlements';
import { FACTIONS } from '../../data/factions';
import { GAME_ASSETS } from '../assets';

export interface WorldMapCallbacks {
  getState: () => GameState;
  onSelectSettlement: (settlementId: string) => void;
  onClickTerrain: (normX: number, normY: number) => void;
  onClickEnemyArmy: (tokenId: string) => void;
}

const MAP_W = 1280;
const MAP_H = 720;

export class WorldMapScene extends Phaser.Scene {
  private cb!: WorldMapCallbacks;
  private heroMarker!: Phaser.GameObjects.Container;
  private settlementDots = new Map<string, { circle: Phaser.GameObjects.Arc; flag: Phaser.GameObjects.Triangle; label: Phaser.GameObjects.Text }>();
  private armyMarkers = new Map<string, Phaser.GameObjects.Container>();
  private travelLine!: Phaser.GameObjects.Graphics;
  private simT = 0;

  constructor() {
    super({ key: 'WorldMapScene' });
  }

  init(cb: WorldMapCallbacks): void {
    this.cb = cb;
    this.settlementDots.clear();
    this.armyMarkers.clear();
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

    // Subtle roads connecting settlements
    const roads = this.add.graphics().setDepth(5);
    roads.lineStyle(2, 0x5c4228, 0.45);
    const drawn = new Set<string>();
    for (const s of SETTLEMENTS) {
      for (const nid of s.connectedTo) {
        const key = [s.id, nid].sort().join('--');
        if (drawn.has(key)) continue;
        drawn.add(key);
        const n = SETTLEMENT_MAP[nid];
        if (!n) continue;
        roads.lineBetween(s.x * MAP_W, s.y * MAP_H, n.x * MAP_W, n.y * MAP_H);
      }
    }

    // Active travel route line
    this.travelLine = this.add.graphics().setDepth(8);

    // Subtle regional parchment names
    const regionLabels = [
      { text: 'Aurellian Dominion', x: 0.24, y: 0.30, color: '#203b6b' },
      { text: 'Northern Clans', x: 0.52, y: 0.09, color: '#244657' },
      { text: 'Steppe Khanate', x: 0.54, y: 0.42, color: '#6b4914' },
      { text: 'Eastern Shogunate', x: 0.80, y: 0.22, color: '#6e1919' },
      { text: 'Sunfire Sultanate', x: 0.74, y: 0.86, color: '#7a4010' },
      { text: 'Merchant Republic', x: 0.38, y: 0.86, color: '#1b4f43' },
    ];
    for (const rl of regionLabels) {
      this.add
        .text(rl.x * MAP_W, rl.y * MAP_H, rl.text, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: rl.color,
          stroke: '#f5ead0',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setAlpha(0.86)
        .setDepth(6);
    }

    // Settlement markers
    const st = this.cb.getState();
    for (const s of SETTLEMENTS) {
      const px = s.x * MAP_W;
      const py = s.y * MAP_H;
      const owner = st.settlements[s.id]?.owner ?? s.initialOwner;
      const color = Phaser.Display.Color.HexStringToColor(FACTIONS[owner]?.primaryColor || '#696257').color;
      const r = s.tier === 'capital' ? 11 : s.tier === 'fortified' ? 9 : s.tier === 'military' ? 8 : 6.5;

      const circle = this.add.circle(px, py, r, color, 1).setStrokeStyle(2, 0xf7ecd2, 0.95).setDepth(20);
      const flag = this.add.triangle(px, py - r - 6, -4, 4, 4, 4, 0, -5, owner === 'player' ? 0xf5c84c : color).setDepth(21);
      const label = this.add
        .text(px, py + r + 8, s.name, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: s.tier === 'capital' ? '12px' : '10px',
          fontStyle: s.tier === 'capital' ? 'bold' : 'normal',
          color: '#21160d',
          stroke: '#f7ebd1',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(22);

      circle.setInteractive({ useHandCursor: true });
      circle.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
        ptr.event.stopPropagation();
        this.cb.onSelectSettlement(s.id);
      });
      circle.on('pointerover', () => circle.setScale(1.28));
      circle.on('pointerout', () => circle.setScale(1));

      this.settlementDots.set(s.id, { circle, flag, label });
    }

    // Player Hero Token
    this.heroMarker = this.add.container(st.playerX * MAP_W, st.playerY * MAP_H).setDepth(50);
    const halo = this.add.circle(0, 0, 14, 0xf5c84c, 0.3).setStrokeStyle(2, 0xf5c84c, 0.95);
    const core = this.add.circle(0, 0, 8, 0x9b26b6, 1).setStrokeStyle(2, 0xfff0c8, 1);
    const crest = this.add.triangle(0, -14, -5, 4, 5, 4, 0, -6, 0xffd764).setStrokeStyle(1, 0x2b180b);
    this.heroMarker.add([halo, core, crest]);
  }

  update(_t: number, dtMs: number): void {
    this.simT += dtMs / 1000;
    const st = this.cb.getState();

    // Update hero marker
    const hx = st.playerX * MAP_W;
    const hy = st.playerY * MAP_H;
    this.heroMarker.setPosition(hx, hy + Math.sin(this.simT * 5) * 1.6);

    // Draw travel destination line
    this.travelLine.clear();
    if (st.travelTargetX !== null && st.travelTargetY !== null) {
      this.travelLine.lineStyle(3, 0x9f2b1c, 0.8);
      this.travelLine.lineBetween(hx, hy, st.travelTargetX * MAP_W, st.travelTargetY * MAP_H);
      this.travelLine.strokeCircle(st.travelTargetX * MAP_W, st.travelTargetY * MAP_H, 10);
    }

    // Sync settlement ownership colors
    for (const s of SETTLEMENTS) {
      const m = this.settlementDots.get(s.id);
      if (!m) continue;
      const owner = st.settlements[s.id]?.owner ?? s.initialOwner;
      const color = Phaser.Display.Color.HexStringToColor(FACTIONS[owner]?.primaryColor || '#696257').color;
      m.circle.setFillStyle(color, 1);
      m.flag.setFillStyle(owner === 'player' ? 0xf5c84c : color, 1);
      // Show active quest gold glow on destination
      const hasQuestHere = st.quests.some(
        (q) =>
          (q.status === 'active' && q.stages[q.currentStage]?.targetId === s.id) ||
          (q.status === 'ready' && q.giverSettlementId === s.id)
      );
      m.circle.setStrokeStyle(hasQuestHere ? 3 : 2, hasQuestHere ? 0xffd24c : 0xf7ecd2, 1);
    }

    // Sync moving world army tokens
    const activeIds = new Set<string>();
    for (const tok of st.worldArmies) {
      activeIds.add(tok.id);
      let mc = this.armyMarkers.get(tok.id);
      if (!mc) {
        mc = this.add.container(tok.x * MAP_W, tok.y * MAP_H).setDepth(35);
        const col = Phaser.Display.Color.HexStringToColor(FACTIONS[tok.faction]?.primaryColor || '#5e4a38').color;
        const badge = this.add.circle(0, 0, 7.5, col, 0.95).setStrokeStyle(1.5, tok.kind === 'bandit' ? 0xff806b : 0xede0c2);
        const hit = this.add.rectangle(0, 0, 22, 22, 0x000000, 0).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
          ptr.event.stopPropagation();
          this.cb.onClickEnemyArmy(tok.id);
        });
        mc.add([badge, hit]);
        this.armyMarkers.set(tok.id, mc);
      }
      mc.setPosition(tok.x * MAP_W, tok.y * MAP_H);
    }
    for (const [id, mc] of this.armyMarkers.entries()) {
      if (!activeIds.has(id)) {
        mc.destroy();
        this.armyMarkers.delete(id);
      }
    }
  }
}
