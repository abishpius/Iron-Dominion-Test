import Phaser from 'phaser';
import { BuildingType, SettlementDef } from '../../data/types';
import { GAME_ASSETS } from '../assets';

export interface TownSceneCallbacks {
  settlement: SettlementDef;
  onSelectBuilding: (b: BuildingType) => void;
}

const TOWN_W = 1280;
const TOWN_H = 720;

const HOTSPOTS: { id: BuildingType; label: string; x: number; y: number }[] = [
  { id: 'town_hall', label: 'Town Hall', x: 0.47, y: 0.25 },
  { id: 'blacksmith', label: 'Blacksmith', x: 0.14, y: 0.62 },
  { id: 'tavern', label: 'Tavern', x: 0.29, y: 0.43 },
  { id: 'apothecary', label: 'Apothecary', x: 0.45, y: 0.56 },
  { id: 'weaponsmith', label: 'Weaponsmith', x: 0.58, y: 0.59 },
  { id: 'armorer', label: 'Armorer', x: 0.58, y: 0.45 },
  { id: 'stable', label: 'Stable', x: 0.35, y: 0.62 },
  { id: 'barracks', label: 'Barracks', x: 0.72, y: 0.42 },
  { id: 'arena', label: 'Arena', x: 0.86, y: 0.53 },
];

export class TownScene extends Phaser.Scene {
  private cb!: TownSceneCallbacks;

  constructor() {
    super({ key: 'TownScene' });
  }

  init(cb: TownSceneCallbacks): void {
    this.cb = cb;
  }

  preload(): void {
    if (!this.textures.exists('town_keep_bg')) {
      this.load.image('town_keep_bg', GAME_ASSETS.townKeepBg);
    }
  }

  create(): void {
    const bg = this.add.image(TOWN_W / 2, TOWN_H / 2, 'town_keep_bg').setDisplaySize(TOWN_W, TOWN_H);
    const biome = this.cb.settlement.biome;
    if (biome === 'snow') bg.setTint(0xd9e8f2);
    else if (biome === 'desert') bg.setTint(0xf5dcad);
    else if (biome === 'bamboo') bg.setTint(0xd4ebd9);
    else if (biome === 'coastal') bg.setTint(0xe3f2f5);

    const available = new Set(this.cb.settlement.services);
    for (const spot of HOTSPOTS) {
      if (!available.has(spot.id)) continue;
      const px = spot.x * TOWN_W;
      const py = spot.y * TOWN_H;

      const btn = this.add.container(px, py).setDepth(20);
      const pill = this.add.rectangle(0, 0, 134, 34, 0x241911, 0.88).setStrokeStyle(2, 0xd4a64a, 0.95);
      const txt = this.add
        .text(0, 0, spot.label, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#f5e6c5',
        })
        .setOrigin(0.5);

      btn.add([pill, txt]);
      btn.setSize(134, 34);
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerover', () => {
        pill.setFillStyle(0x9f2b1c, 0.95);
        btn.setScale(1.06);
      });
      btn.on('pointerout', () => {
        pill.setFillStyle(0x241911, 0.88);
        btn.setScale(1);
      });
      btn.on('pointerdown', () => this.cb.onSelectBuilding(spot.id));
    }
  }
}
