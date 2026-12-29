import { HeroState } from '../../data/types';

export interface ChargePower {
  damageMult: number;
  radius: number;
  stunSec: number;
}

/** Strength of the hero's rank-based combat abilities. Shares are fractions, so 0.35 means 35%. */
export interface ActiveSkillPower {
  ironSkinReduction: number;
  shieldWallArmor: number;
  shieldWallBlock: number;
  battleRageDamage: number;
  battleRageSpeed: number;
  rapidFireSpeed: number;
  poisonBladeDps: number;
  cavalryCharge: ChargePower;
  thunderCharge: ChargePower;
  rallySpeed: number;
  battleOrdersDamage: number;
  battleOrdersSpeed: number;
  defensiveOrdersArmor: number;
  reinforcementTroops: number;
}

export function getActiveSkillPower(skills: HeroState['skills']): ActiveSkillPower {
  // Value at rank 1, plus a fixed step for every rank after it
  const scale = (skillId: string, rankOne: number, perRank: number) =>
    rankOne + perRank * (Math.max(1, skills[skillId] ?? 1) - 1);

  return {
    ironSkinReduction: scale('grd_iron_skin', 0.42, 0.07),
    shieldWallArmor: scale('grd_shield_wall', 20, 10),
    shieldWallBlock: scale('grd_shield_wall', 0.2, 0.06),
    battleRageDamage: scale('war_battle_rage', 0.35, 0.1),
    battleRageSpeed: scale('war_battle_rage', 0.35, 0.08),
    rapidFireSpeed: scale('rng_rapid_fire', 0.55, 0.14),
    poisonBladeDps: scale('ass_poison_blade', 12, 4),
    cavalryCharge: { damageMult: scale('cav_cavalry_charge', 1.85, 0.35), radius: 68, stunSec: 0.8 },
    thunderCharge: {
      damageMult: scale('cav_thunder_charge', 2.4, 0.5),
      radius: 110,
      stunSec: scale('cav_thunder_charge', 1.2, 0.3),
    },
    rallySpeed: scale('cmd_rally', 0.18, 0.06),
    battleOrdersDamage: scale('cmd_battle_orders', 0.25, 0.08),
    battleOrdersSpeed: scale('cmd_battle_orders', 0.08, 0.08),
    defensiveOrdersArmor: scale('cmd_defensive_orders', 22, 9),
    reinforcementTroops: scale('cmd_reinforcement', 8, 2),
  };
}
