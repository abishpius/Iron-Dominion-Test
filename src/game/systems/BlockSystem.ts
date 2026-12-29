import { EquipmentItem, WeaponType } from '../../data/types';

/** What a fighter blocks with. "light" is a one-handed or ranged weapon without a shield. */
export type GuardType = 'shield' | 'twoHanded' | 'light';

const TWO_HANDED_MELEE: ReadonlySet<WeaponType> = new Set(['sword2h', 'greataxe', 'polearm']);
const RANGED: ReadonlySet<WeaponType> = new Set(['bow', 'crossbow', 'throwing']);

/** Share of damage that still gets through a successful block. */
const BLOCKED_DAMAGE: Record<GuardType, { normal: number; twoHanded: number }> = {
  shield: { normal: 0.35, twoHanded: 0.6 },
  twoHanded: { normal: 0.5, twoHanded: 0.75 },
  light: { normal: 0.65, twoHanded: 0.85 },
};

/** Bows and crossbows need both hands too, but their shots count as projectiles. */
export function isTwoHandedMelee(weaponType: WeaponType, item?: EquipmentItem): boolean {
  if (RANGED.has(weaponType)) return false;
  return Boolean(item?.isTwoHanded) || TWO_HANDED_MELEE.has(weaponType);
}

/** Whether the weapon leaves no hand free for a shield. */
export function needsBothHands(item: EquipmentItem | undefined): boolean {
  if (!item?.weaponType) return false;
  return Boolean(item.isTwoHanded) || TWO_HANDED_MELEE.has(item.weaponType);
}

export function getGuardType(hasShield: boolean, isTwoHanded: boolean): GuardType {
  return hasShield ? 'shield' : isTwoHanded ? 'twoHanded' : 'light';
}

export function getBlockedDamageShare(guard: GuardType, attackerIsTwoHanded: boolean): number {
  return BLOCKED_DAMAGE[guard][attackerIsTwoHanded ? 'twoHanded' : 'normal'];
}
