import { Attributes, EquipmentItem, FactionId, HeroState, WeaponType } from '../../data/types';
import { RUNES } from '../../data/runes';
import { FACTIONS } from '../../data/factions';
import { isTwoHandedMelee, needsBothHands } from './BlockSystem';
import { diminishingReturns } from './CombatSystem';

export interface DerivedHeroStats {
  totalAttributes: Attributes;
  maxHp: number;
  maxEnergy: number;
  maxStamina: number;
  energyRegen: number;
  meleeDamage: number;
  rangedDamage: number;
  activeDamage: number;
  activeRange: number;
  activeIsRanged: boolean;
  activeWeaponType: WeaponType;
  attackSpeed: number;
  armor: number;
  armorPen: number;
  critChance: number;
  critMultiplier: number;
  blockChance: number;
  shieldActive: boolean; // false while a two-handed weapon keeps the shield stowed
  activeIsTwoHanded: boolean; // wielding a two-handed melee weapon
  dodgeChance: number;
  moveSpeed: number;
  lifesteal: number;
  poisonDps: number;
  burnDps: number;
  frostSlow: number;
  commandBonus: number;
  allyArmorBonus: number; // flat armor granted to soldiers
  allyDefenseShare: number; // share of damage soldiers shrug off
  troopXpMult: number;
  armyCapacity: number;
  physicalResistPct: number;
  backstabBonus: number; // extra damage share on rear hits and criticals
  trampleDamage: number; // contact damage while riding; 0 when on foot
  lastStandResist: number; // damage reduction share while badly wounded
  lastStandRegen: number; // health per second while badly wounded
}

/** Last Stand is active below this share of maximum health. */
export const LAST_STAND_THRESHOLD = 0.35;

export function getRefinementMultiplier(refinement: number): number {
  return 1 + Math.max(0, Math.min(10, refinement)) * 0.08;
}

export function getActiveWeapon(hero: HeroState): EquipmentItem | undefined {
  if (hero.activeWeaponSet === 'secondary' && hero.equipment.secondaryWeapon) {
    return hero.equipment.secondaryWeapon;
  }
  return hero.equipment.primaryWeapon;
}

export function computeHeroStats(hero: HeroState): DerivedHeroStats {
  const attrs: Attributes = { ...hero.attributes };
  let armor = 0;
  let maxHpBonus = 0;
  let maxEnergyBonus = 0;
  let staminaBonus = 0;
  let moveSpeedMod = 0;
  let critBonus = 0;
  let blockBonus = 0;
  let lifesteal = 0;
  let poisonDps = 0;
  let burnDps = 0;
  let frostSlow = 0;
  let energyRegenBonus = 0;
  let flatDamageRune = 0;
  let commandBonus = 0;
  let allyDefenseShare = 0;
  let mountSpeed = 0;
  let mountHp = 0;

  // A shield is stowed, and gives nothing, while the weapon in hand needs both hands
  const shieldStowed = needsBothHands(getActiveWeapon(hero));

  // Tally all equipped items & runes
  Object.entries(hero.equipment).forEach(([slot, item]) => {
    if (!item) return;
    // Skip inactive weapon slot's runes/stats
    if (slot === 'primaryWeapon' && hero.activeWeaponSet === 'secondary' && hero.equipment.secondaryWeapon) return;
    if (slot === 'secondaryWeapon' && hero.activeWeaponSet === 'primary') return;

    if (item.isShield && shieldStowed) return;

    const refMult = getRefinementMultiplier(item.refinement || 0);
    if (item.armor) armor += item.armor * refMult;
    if (item.blockChance) blockBonus += item.blockChance;
    if (item.critChance && item.category !== 'weapon') critBonus += item.critChance;
    if (item.maxHpBonus) maxHpBonus += item.maxHpBonus;
    if (item.maxEnergyBonus) maxEnergyBonus += item.maxEnergyBonus;
    if (item.staminaBonus) staminaBonus += item.staminaBonus;
    if (item.moveSpeedMod) moveSpeedMod += item.moveSpeedMod;
    if (slot === 'mount' && hero.isMounted) {
      mountSpeed = item.mountSpeed ?? 70;
      mountHp = item.mountHpBonus ?? 40;
    }
    if (item.poisonDamage && (slot === 'primaryWeapon' || slot === 'secondaryWeapon')) {
      poisonDps += item.poisonDamage;
    }
    if (item.attrBonus) {
      for (const k of Object.keys(item.attrBonus) as (keyof Attributes)[]) {
        attrs[k] += item.attrBonus[k] ?? 0;
      }
    }
    for (const rId of item.runes || []) {
      const rune = RUNES[rId];
      if (!rune) continue;
      switch (rune.effectType) {
        case 'lifesteal': lifesteal += rune.value; break;
        case 'poison': poisonDps += rune.value; break;
        case 'frost': frostSlow = Math.max(frostSlow, rune.value); break;
        case 'burn': burnDps += rune.value; break;
        case 'crit': critBonus += rune.value; break;
        case 'defense': armor += rune.value; break;
        case 'block': blockBonus += rune.value; break;
        case 'energy_regen': energyRegenBonus += rune.value; break;
        case 'damage': flatDamageRune += rune.value; break;
        case 'command': commandBonus += rune.value; allyDefenseShare += rune.value; break;
      }
    }
  });

  // Passive skill bonuses
  const bloodlustRank = hero.skills['war_bloodlust'] ?? 0;
  lifesteal += bloodlustRank * 0.03;

  const defStanceRank = hero.skills['grd_defensive_stance'] ?? 0;
  blockBonus += defStanceRank * 0.05;
  armor += defStanceRank * 6;

  const fatalRank = hero.skills['ass_fatal_precision'] ?? 0;
  critBonus += fatalRank * 0.04;

  const focusRank = hero.skills['rng_focused_aim'] ?? 0;
  critBonus += focusRank * 0.03;

  const mountedRank = hero.skills['cav_mounted_combat'] ?? 0;
  const cmdGrandRank = hero.skills['cmd_grand_commander'] ?? 0;
  const cmdInspireRank = hero.skills['cmd_inspiring_presence'] ?? 0;
  commandBonus += cmdInspireRank * 0.04;

  // Faction bonuses
  const fId: FactionId = hero.faction;
  const factionBonusHp = fId === 'northern' ? 1.12 : 1.0;
  if (fId === 'aurellian') {
    blockBonus += 0.1;
    armor *= 1.08;
  }
  if (fId === 'shogunate') {
    critBonus += 0.08;
  }
  if (fId === 'sunfire') {
    poisonDps *= 1.35;
  }
  if (hero.armorBuffTimer > 0) {
    armor += 25;
  }

  const effCon = diminishingReturns(attrs.constitution, 55, 130);
  const effStr = diminishingReturns(attrs.strength, 60, 140);
  const effDex = diminishingReturns(attrs.dexterity, 60, 140);
  const effSpi = diminishingReturns(attrs.spirit, 55, 130);
  const effLead = attrs.leadership;

  const activeWpn = getActiveWeapon(hero);
  const wpnType: WeaponType = activeWpn?.weaponType ?? 'sword1h';
  const wpnProf = hero.proficiencies[wpnType] ?? 0;
  const wpnRefMult = getRefinementMultiplier(activeWpn?.refinement ?? 0);
  const isRanged = wpnType === 'bow' || wpnType === 'crossbow' || wpnType === 'throwing';
  const baseWpnDmg = (activeWpn?.damage ?? 10) * wpnRefMult;

  const meleeAttrBonus = effStr * 0.72;
  const rangedAttrBonus = effDex * 0.65;
  const profDmgBonus = wpnProf * 0.28;

  const isRiding = Boolean(hero.isMounted && hero.equipment.mount);
  const mountedBonus = isRiding ? 1 + mountedRank * 0.06 : 1;
  const mountedArcheryBonus = isRiding ? 1 + (hero.skills['cav_mounted_archery'] ?? 0) * 0.08 : 1;
  const buffDmgMult = hero.damageBuffTimer > 0 ? 1.2 : 1;

  const meleeDamage = Math.round((baseWpnDmg + meleeAttrBonus + profDmgBonus + flatDamageRune) * mountedBonus * buffDmgMult);
  const rangedDamage = Math.round(
    (baseWpnDmg + rangedAttrBonus + profDmgBonus + flatDamageRune) *
      (1 + focusRank * 0.08) *
      mountedArcheryBonus *
      buffDmgMult
  );

  const rawAtkSpeed = (activeWpn?.attackSpeed ?? 1.0) * (1 + effDex * 0.008 + wpnProf * 0.003 + (fId === 'shogunate' ? 0.08 : 0));
  const attackSpeed = Math.min(2.6, Math.max(0.45, rawAtkSpeed));

  const maxHp = Math.round((120 + hero.level * 14 + effCon * 10 + maxHpBonus + mountHp) * factionBonusHp);
  const maxEnergy = Math.round(70 + hero.level * 4 + effSpi * 7 + maxEnergyBonus);
  const maxStamina = Math.round(80 + effCon * 3 + staminaBonus);
  const energyRegen = Number((5.5 + effSpi * 0.22 + energyRegenBonus).toFixed(1));

  const critChance = Math.min(0.75, 0.05 + effDex * 0.004 + (activeWpn?.critChance ?? 0.05) + wpnProf * 0.0018 + critBonus);
  const critMultiplier = 1.75 + fatalRank * 0.15;
  const shieldActive = Boolean(hero.equipment.offHand?.isShield) && !shieldStowed;
  const activeIsTwoHanded = isTwoHandedMelee(wpnType, activeWpn);
  const blockChance = shieldActive
    ? Math.min(0.68, blockBonus + effStr * 0.003)
    : activeIsTwoHanded
    ? Math.min(0.45, 0.12 + blockBonus * 0.5 + effStr * 0.002)
    : Math.min(0.32, blockBonus * 0.35);
  const dodgeChance = Math.min(0.45, 0.04 + effDex * 0.0045 + (fId === 'sunfire' ? 0.1 : 0));

  const baseSpeed = 162 + effDex * 0.65 + moveSpeedMod + (hero.isMounted && hero.equipment.mount ? mountSpeed * (fId === 'steppe' ? 1.15 : 1) + mountedRank * 10 : 0);
  const moveSpeed = Math.max(100, Math.min(340, Math.round(baseSpeed)));

  const armyCapacity =
    12 +
    Math.floor(effLead * 1.5) +
    cmdGrandRank * 6 +
    (fId === 'merchant' ? 6 : 0);

  const physicalResistPct = Math.round((armor / (armor + 100)) * 100);

  return {
    totalAttributes: attrs,
    maxHp,
    maxEnergy,
    maxStamina,
    energyRegen,
    meleeDamage,
    rangedDamage,
    activeDamage: isRanged ? rangedDamage : meleeDamage,
    activeRange: activeWpn?.range ?? 52,
    activeIsRanged: isRanged,
    activeWeaponType: wpnType,
    attackSpeed,
    armor: Math.round(armor),
    armorPen: Math.min(0.8, (activeWpn?.armorPen ?? 0.08) + wpnProf * 0.002),
    critChance,
    critMultiplier,
    blockChance,
    shieldActive,
    activeIsTwoHanded,
    dodgeChance,
    moveSpeed,
    lifesteal: Math.min(0.45, lifesteal),
    poisonDps,
    burnDps,
    frostSlow,
    commandBonus,
    allyArmorBonus: cmdInspireRank * 4,
    allyDefenseShare: Math.min(0.4, allyDefenseShare),
    troopXpMult: 1 + cmdGrandRank * 0.1,
    armyCapacity,
    physicalResistPct,
    backstabBonus: (hero.skills['ass_backstab'] ?? 0) * 0.18,
    trampleDamage: isRiding ? (hero.skills['cav_trample'] ?? 0) * 12 : 0,
    lastStandResist: (hero.skills['grd_last_stand'] ?? 0) * 0.06,
    lastStandRegen: (hero.skills['grd_last_stand'] ?? 0) * 2,
  };
}

export function getFactionDisplayName(id: FactionId): string {
  return FACTIONS[id]?.name ?? id;
}
