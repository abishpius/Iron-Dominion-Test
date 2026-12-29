import { WeaponType } from '../../data/types';
import { getBlockedDamageShare, GuardType } from './BlockSystem';

export interface DamageCalcInput {
  weaponDamage: number;
  attributeBonus: number;
  proficiencyBonus: number;
  abilityMultiplier?: number;
  armorPen: number; // 0..0.9
  defenderArmor: number;
  critChance: number; // 0..0.9
  critMultiplier?: number; // default 1.75
  isBlocked?: boolean;
  defenderGuard?: GuardType; // what the defender blocks with, default shield
  attackerIsTwoHanded?: boolean; // melee hit from a two-handed weapon
  isDodged?: boolean;
  attackerWeapon?: WeaponType;
  defenderHasShield?: boolean;
  defenderIsMounted?: boolean;
  attackerIsAntiCav?: boolean;
  isBackstab?: boolean; // struck from behind
  backstabBonus?: number; // extra damage share on rear hits and criticals
  damageMultiplier?: number;
  forceCrit?: boolean;
  rng?: () => number;
}

export interface DamageCalcResult {
  finalDamage: number;
  isCrit: boolean;
  isBlocked: boolean;
  isDodged: boolean;
  mitigation: number;
  situationalMultiplier: number;
}

/**
 * Diminishing returns helper so a single stat can never grant invulnerability.
 */
export function diminishingReturns(raw: number, softCap: number, hardMax: number): number {
  if (raw <= 0) return 0;
  if (raw <= softCap) return raw;
  const excess = raw - softCap;
  return Math.min(hardMax, softCap + (excess * (hardMax - softCap)) / (excess + softCap));
}

/**
 * Documented damage model:
 * Raw = (weaponDamage + attributeBonus + proficiencyBonus) * abilityMultiplier
 * EffectiveArmor = defenderArmor * (1 - armorPen)
 * Mitigation = EffectiveArmor / (EffectiveArmor + 100)
 * Final = Raw * (1 - Mitigation) * critMod * situationalMod * damageMultiplier
 */
export function calculateDamage(input: DamageCalcInput): DamageCalcResult {
  const rand = input.rng ?? Math.random;

  if (input.isDodged) {
    return {
      finalDamage: 0,
      isCrit: false,
      isBlocked: false,
      isDodged: true,
      mitigation: 0,
      situationalMultiplier: 1,
    };
  }

  const raw =
    Math.max(1, input.weaponDamage + input.attributeBonus + input.proficiencyBonus) *
    (input.abilityMultiplier ?? 1);

  const clampedPen = Math.max(0, Math.min(0.85, input.armorPen));
  const effArmor = Math.max(0, input.defenderArmor) * (1 - clampedPen);
  const mitigation = Math.min(0.82, effArmor / (effArmor + 100));

  const isCrit = input.forceCrit ? true : rand() < Math.max(0, Math.min(0.85, input.critChance));
  const critMod = isCrit ? (input.critMultiplier ?? 1.75) : 1;

  let sitMod = 1;
  // Spears & polearms counter mounted units
  if (input.defenderIsMounted && (input.attackerIsAntiCav || input.attackerWeapon === 'spear' || input.attackerWeapon === 'polearm')) {
    sitMod *= 1.45;
  }
  // Axes break through shielded infantry better
  if (input.defenderHasShield && (input.attackerWeapon === 'axe' || input.attackerWeapon === 'greataxe')) {
    sitMod *= 1.22;
  }
  // Crossbows punch heavy armor naturally via armorPen, slight extra vs high armor
  if (input.attackerWeapon === 'crossbow' && input.defenderArmor >= 35) {
    sitMod *= 1.1;
  }
  if (input.backstabBonus && (input.isBackstab || isCrit)) {
    sitMod *= 1 + input.backstabBonus;
  }

  const blockMod = input.isBlocked
    ? getBlockedDamageShare(input.defenderGuard ?? 'shield', Boolean(input.attackerIsTwoHanded))
    : 1;
  const globalMod = Math.max(0.1, input.damageMultiplier ?? 1);

  const rawFinal = raw * (1 - mitigation) * critMod * sitMod * blockMod * globalMod;
  const finalDamage = Math.max(1, Math.round(rawFinal));

  return {
    finalDamage,
    isCrit,
    isBlocked: Boolean(input.isBlocked),
    isDodged: false,
    mitigation,
    situationalMultiplier: sitMod,
  };
}
