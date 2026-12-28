import Phaser from 'phaser';
import { WeaponType } from '../../data/types';

export interface ProjectileEntity {
  active: boolean;
  side: 'ally' | 'enemy';
  fromHero: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  armorPen: number;
  critChance: number;
  weaponType: WeaponType;
  pierceLeft: number;
  slowDuration: number;
  poisonDps: number;
  life: number;
  hitIds: Set<string>;
  sprite: Phaser.GameObjects.Rectangle;
}

export class ProjectilePool {
  private items: ProjectileEntity[] = [];
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, size = 120) {
    this.scene = scene;
    for (let i = 0; i < size; i++) {
      const sprite = scene.add.rectangle(-100, -100, 14, 2.6, 0xf2e4c4);
      sprite.setVisible(false);
      sprite.setDepth(2000);
      this.items.push({
        active: false,
        side: 'ally',
        fromHero: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        damage: 0,
        armorPen: 0,
        critChance: 0,
        weaponType: 'bow',
        pierceLeft: 1,
        slowDuration: 0,
        poisonDps: 0,
        life: 0,
        hitIds: new Set<string>(),
        sprite,
      });
    }
  }

  spawn(cfg: Omit<ProjectileEntity, 'active' | 'sprite' | 'hitIds'>): ProjectileEntity | null {
    const slot = this.items.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.side = cfg.side;
    slot.fromHero = cfg.fromHero;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.vx = cfg.vx;
    slot.vy = cfg.vy;
    slot.damage = cfg.damage;
    slot.armorPen = cfg.armorPen;
    slot.critChance = cfg.critChance;
    slot.weaponType = cfg.weaponType;
    slot.pierceLeft = cfg.pierceLeft;
    slot.slowDuration = cfg.slowDuration;
    slot.poisonDps = cfg.poisonDps;
    slot.life = cfg.life;
    slot.hitIds.clear();

    const angle = Math.atan2(cfg.vy, cfg.vx);
    slot.sprite.setPosition(cfg.x, cfg.y);
    slot.sprite.setRotation(angle);
    slot.sprite.setSize(cfg.weaponType === 'throwing' ? 10 : cfg.weaponType === 'crossbow' ? 12 : 16, cfg.weaponType === 'throwing' ? 5 : 2.5);
    slot.sprite.setFillStyle(
      cfg.fromHero ? 0xffd25a : cfg.weaponType === 'crossbow' ? 0xd9e3eb : cfg.side === 'ally' ? 0xe8f5df : 0xf5c4bc
    );
    slot.sprite.setVisible(true);
    return slot;
  }

  getActive(): ProjectileEntity[] {
    return this.items.filter((p) => p.active);
  }

  deactivate(p: ProjectileEntity): void {
    p.active = false;
    p.sprite.setVisible(false);
    p.hitIds.clear();
  }

  destroy(): void {
    for (const p of this.items) {
      p.sprite.destroy();
    }
    this.items = [];
  }
}
