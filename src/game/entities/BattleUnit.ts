import { UnitRole, VeterancyRank, WeaponType } from '../../data/types';
import { LayeredUnitRig } from '../animations/SpriteRenderer';

export interface BattleUnit {
  id: string;
  name: string;
  unitId: string;
  stackId?: string;
  side: 'ally' | 'enemy';
  isHero: boolean;
  isChampion: boolean;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  damage: number;
  armor: number;
  attackSpeed: number;
  moveSpeed: number;
  range: number;
  critChance: number;
  blockChance: number;
  dodgeChance: number;
  morale: number;
  armorPen: number;
  isRanged: boolean;
  isMounted: boolean;
  hasShield: boolean;
  isTwoHanded: boolean; // wields a two-handed melee weapon
  weaponType: WeaponType;
  role: UnitRole;
  rank: VeterancyRank;
  facingRight: boolean;
  attackCooldown: number;
  attackAnimTimer: number;
  hitFlashTimer: number;
  poisonTimer: number;
  poisonDps: number;
  burnTimer: number;
  burnDps: number;
  slowTimer: number;
  slowMult: number;
  stunTimer: number;
  bleedTimer: number;
  tauntTimer: number;
  tauntDamageMult: number;
  venomDps: number;
  lifesteal: number;
  dead: boolean;
  rig: LayeredUnitRig;
  healthBars: number; // the current one included, only bosses have more than one
  bossPhase2Triggered?: boolean;
}
