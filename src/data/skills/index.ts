import { SkillDef, SkillTreeId } from '../types';

export const SKILL_TREES: { id: SkillTreeId; name: string; subtitle: string; color: string }[] = [
  { id: 'guardian', name: 'Guardian', subtitle: 'Shields, taunts, and survival', color: '#3b6ca8' },
  { id: 'warrior', name: 'Warrior', subtitle: 'Cleaving melee & battle fury', color: '#a83224' },
  { id: 'assassin', name: 'Assassin', subtitle: 'Speed, poison, and critical bursts', color: '#6b438c' },
  { id: 'ranger', name: 'Ranger', subtitle: 'Precision archery & arrow storms', color: '#3f8048' },
  { id: 'cavalry', name: 'Cavalry', subtitle: 'Mounted mastery & shock charges', color: '#b57b24' },
  { id: 'commander', name: 'Commander', subtitle: 'Army morale, orders & reinforcements', color: '#2b736c' },
];

export const SKILLS: Record<string, SkillDef> = {
  // Guardian
  grd_shield_bash: {
    id: 'grd_shield_bash', name: 'Shield Bash', tree: 'guardian', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 16, cooldown: 6,
    description: 'Slam the nearest enemy, dealing impact damage and stunning them.',
    effectPerRank: '+25% bash damage & +0.25s stun per rank',
    color: '#3b6ca8', row: 0, col: 0,
  },
  grd_iron_skin: {
    id: 'grd_iron_skin', name: 'Iron Skin', tree: 'guardian', kind: 'active', maxRank: 5,
    reqLevel: 1, reqAttr: { constitution: 10 }, energyCost: 22, cooldown: 14,
    description: 'Harden resolve, dramatically reducing all incoming damage for 6 seconds.',
    effectPerRank: '+7% damage reduction per rank',
    color: '#3b6ca8', row: 0, col: 1,
  },
  grd_defensive_stance: {
    id: 'grd_defensive_stance', name: 'Defensive Stance', tree: 'guardian', kind: 'passive', maxRank: 5,
    reqLevel: 3, reqSkill: 'grd_shield_bash', energyCost: 0, cooldown: 0,
    description: 'Passive: Greatly improves block chance and arrow resistance.',
    effectPerRank: '+5% block chance & +6 armor per rank',
    color: '#4e7eb8', row: 1, col: 0,
  },
  grd_taunt: {
    id: 'grd_taunt', name: 'War Taunt', tree: 'guardian', kind: 'active', maxRank: 5,
    reqLevel: 4, reqSkill: 'grd_iron_skin', energyCost: 18, cooldown: 10,
    description: 'Force nearby enemies to focus you while temporarily weakening their strikes.',
    effectPerRank: '+25px radius & -4% enemy damage per rank',
    color: '#3b6ca8', row: 1, col: 1,
  },
  grd_shield_wall: {
    id: 'grd_shield_wall', name: 'Shield Wall', tree: 'guardian', kind: 'active', maxRank: 5,
    reqLevel: 7, reqSkill: 'grd_defensive_stance', energyCost: 28, cooldown: 16,
    description: 'Fortify all nearby allied infantry with bonus armor and block for 8 seconds.',
    effectPerRank: '+10 armor & +6% block to allies per rank',
    color: '#2e578a', row: 2, col: 0,
  },
  grd_last_stand: {
    id: 'grd_last_stand', name: 'Last Stand', tree: 'guardian', kind: 'passive', maxRank: 5,
    reqLevel: 10, reqSkill: 'grd_shield_wall', reqAttr: { constitution: 16 }, energyCost: 0, cooldown: 0,
    description: 'Passive: Below 35% health, gain massive damage resistance and regeneration.',
    effectPerRank: '+6% extra mitigation & +2 HP/s per rank',
    color: '#2e578a', row: 2, col: 1,
  },

  // Warrior
  war_power_strike: {
    id: 'war_power_strike', name: 'Power Strike', tree: 'warrior', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 14, cooldown: 4.5,
    description: 'Unleash a crushing overhead blow with high armor penetration.',
    effectPerRank: '+35% weapon damage per rank',
    color: '#a83224', row: 0, col: 0,
  },
  war_cleave: {
    id: 'war_cleave', name: 'Cleave', tree: 'warrior', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 18, cooldown: 5.5,
    description: 'Sweep in a wide frontal arc hitting all enemies within reach.',
    effectPerRank: '+25% arc damage & +12px reach per rank',
    color: '#a83224', row: 0, col: 1,
  },
  war_whirlwind: {
    id: 'war_whirlwind', name: 'Whirlwind', tree: 'warrior', kind: 'active', maxRank: 5,
    reqLevel: 4, reqSkill: 'war_cleave', energyCost: 26, cooldown: 8,
    description: 'Spin fiercely to strike every surrounding foe twice.',
    effectPerRank: '+28% spin damage per rank',
    color: '#b83c28', row: 1, col: 1,
  },
  war_battle_rage: {
    id: 'war_battle_rage', name: 'Battle Rage', tree: 'warrior', kind: 'active', maxRank: 5,
    reqLevel: 3, reqSkill: 'war_power_strike', energyCost: 22, cooldown: 14,
    description: 'Enter a furious state boosting damage and attack speed for 7 seconds.',
    effectPerRank: '+10% damage & +8% attack speed per rank',
    color: '#b83c28', row: 1, col: 0,
  },
  war_bloodlust: {
    id: 'war_bloodlust', name: 'Bloodlust', tree: 'warrior', kind: 'passive', maxRank: 5,
    reqLevel: 7, reqSkill: 'war_battle_rage', reqAttr: { strength: 16 }, energyCost: 0, cooldown: 0,
    description: 'Passive: Drain a portion of every melee hit back as health.',
    effectPerRank: '+3% melee life steal per rank',
    color: '#8f2419', row: 2, col: 0,
  },
  war_execution: {
    id: 'war_execution', name: 'Execution', tree: 'warrior', kind: 'active', maxRank: 5,
    reqLevel: 10, reqSkill: 'war_whirlwind', reqAttr: { strength: 18 }, energyCost: 28, cooldown: 10,
    description: 'Brutal strike dealing triple damage to weakened foes below 40% health.',
    effectPerRank: '+45% base & bonus damage per rank',
    color: '#8f2419', row: 2, col: 1,
  },

  // Assassin
  ass_quick_step: {
    id: 'ass_quick_step', name: 'Quick Step', tree: 'assassin', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 12, cooldown: 3.5,
    description: 'Dart rapidly in your movement direction with brief evasion frames.',
    effectPerRank: '+25px dash distance & +0.1s evasion per rank',
    color: '#6b438c', row: 0, col: 0,
  },
  ass_poison_blade: {
    id: 'ass_poison_blade', name: 'Poison Blade', tree: 'assassin', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 18, cooldown: 12,
    description: 'Coat weapons in venom for 8 seconds, poisoning every hit.',
    effectPerRank: '+4 poison DPS per rank',
    color: '#3f8a42', row: 0, col: 1,
  },
  ass_backstab: {
    id: 'ass_backstab', name: 'Backstab', tree: 'assassin', kind: 'passive', maxRank: 5,
    reqLevel: 3, reqSkill: 'ass_quick_step', energyCost: 0, cooldown: 0,
    description: 'Passive: Striking enemies from behind or on criticals deals bonus damage.',
    effectPerRank: '+18% rear/crit bonus per rank',
    color: '#6b438c', row: 1, col: 0,
  },
  ass_blade_flurry: {
    id: 'ass_blade_flurry', name: 'Blade Flurry', tree: 'assassin', kind: 'active', maxRank: 5,
    reqLevel: 4, reqSkill: 'ass_poison_blade', energyCost: 24, cooldown: 7,
    description: 'Execute 4 lightning-fast strikes on nearby enemies.',
    effectPerRank: '+20% strike damage per rank',
    color: '#6b438c', row: 1, col: 1,
  },
  ass_shadow_dash: {
    id: 'ass_shadow_dash', name: 'Shadow Dash', tree: 'assassin', kind: 'active', maxRank: 5,
    reqLevel: 7, reqSkill: 'ass_blade_flurry', reqAttr: { dexterity: 18 }, energyCost: 24, cooldown: 8,
    description: 'Blink straight through the nearest enemy dealing a guaranteed critical hit.',
    effectPerRank: '+35% blink strike damage per rank',
    color: '#4e2f69', row: 2, col: 0,
  },
  ass_fatal_precision: {
    id: 'ass_fatal_precision', name: 'Fatal Precision', tree: 'assassin', kind: 'passive', maxRank: 5,
    reqLevel: 10, reqSkill: 'ass_shadow_dash', reqAttr: { dexterity: 20 }, energyCost: 0, cooldown: 0,
    description: 'Passive: Permanently increases critical chance and critical damage multiplier.',
    effectPerRank: '+4% crit chance & +15% crit dmg per rank',
    color: '#4e2f69', row: 2, col: 1,
  },

  // Ranger
  rng_piercing_shot: {
    id: 'rng_piercing_shot', name: 'Piercing Shot', tree: 'ranger', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 15, cooldown: 4.5,
    description: 'Fire a high-velocity arrow that pierces through multiple enemies and ignores armor.',
    effectPerRank: '+30% damage & +10% armor pen per rank',
    color: '#3f8048', row: 0, col: 0,
  },
  rng_rapid_fire: {
    id: 'rng_rapid_fire', name: 'Rapid Fire', tree: 'ranger', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 20, cooldown: 12,
    description: 'Dramatically increase attack speed for 6 seconds.',
    effectPerRank: '+14% attack speed per rank',
    color: '#3f8048', row: 0, col: 1,
  },
  rng_volley: {
    id: 'rng_volley', name: 'Volley', tree: 'ranger', kind: 'active', maxRank: 5,
    reqLevel: 3, reqSkill: 'rng_piercing_shot', energyCost: 22, cooldown: 6.5,
    description: 'Loose a fan of multiple arrows simultaneously toward your aim.',
    effectPerRank: '+1 arrow (max 7) & +12% dmg per rank',
    color: '#3f8048', row: 1, col: 0,
  },
  rng_crippling_shot: {
    id: 'rng_crippling_shot', name: 'Crippling Shot', tree: 'ranger', kind: 'active', maxRank: 5,
    reqLevel: 4, reqSkill: 'rng_rapid_fire', energyCost: 18, cooldown: 7,
    description: 'Hit enemies with barbed arrows that slow them by 45% for 4 seconds.',
    effectPerRank: '+25% shot dmg & +0.6s slow per rank',
    color: '#2e6336', row: 1, col: 1,
  },
  rng_focused_aim: {
    id: 'rng_focused_aim', name: 'Focused Aim', tree: 'ranger', kind: 'passive', maxRank: 5,
    reqLevel: 7, reqSkill: 'rng_volley', reqAttr: { dexterity: 16 }, energyCost: 0, cooldown: 0,
    description: 'Passive: Sharply boosts ranged weapon damage and critical strike chance.',
    effectPerRank: '+8% ranged dmg & +3% crit per rank',
    color: '#2e6336', row: 2, col: 0,
  },
  rng_arrow_storm: {
    id: 'rng_arrow_storm', name: 'Arrow Storm', tree: 'ranger', kind: 'active', maxRank: 5,
    reqLevel: 10, reqSkill: 'rng_focused_aim', energyCost: 34, cooldown: 14,
    description: 'Call down a hail of arrows over the enemy front line.',
    effectPerRank: '+3 arrows & +22% dmg per rank',
    color: '#234f29', row: 2, col: 1,
  },

  // Cavalry
  cav_mounted_combat: {
    id: 'cav_mounted_combat', name: 'Mounted Combat', tree: 'cavalry', kind: 'passive', maxRank: 5,
    reqLevel: 1, energyCost: 0, cooldown: 0,
    description: 'Passive: Boosts speed, health, and damage while riding any mount.',
    effectPerRank: '+6% mounted dmg & +10px speed per rank',
    color: '#b57b24', row: 0, col: 0,
  },
  cav_cavalry_charge: {
    id: 'cav_cavalry_charge', name: 'Cavalry Charge', tree: 'cavalry', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 20, cooldown: 7,
    description: 'Surge forward, knocking back and slamming every enemy in your path.',
    effectPerRank: '+35% charge impact dmg per rank',
    color: '#b57b24', row: 0, col: 1,
  },
  cav_trample: {
    id: 'cav_trample', name: 'Trample', tree: 'cavalry', kind: 'passive', maxRank: 5,
    reqLevel: 4, reqSkill: 'cav_cavalry_charge', energyCost: 0, cooldown: 0,
    description: 'Passive: Mounted movement deals contact crush damage to enemies.',
    effectPerRank: '+12 trample damage per rank',
    color: '#8f6019', row: 1, col: 1,
  },
  cav_mounted_archery: {
    id: 'cav_mounted_archery', name: 'Mounted Archery', tree: 'cavalry', kind: 'passive', maxRank: 5,
    reqLevel: 3, reqSkill: 'cav_mounted_combat', energyCost: 0, cooldown: 0,
    description: 'Passive: Eliminates penalties when firing bows or crossbows on horseback.',
    effectPerRank: '+8% mounted ranged dmg per rank',
    color: '#8f6019', row: 1, col: 0,
  },
  cav_ride_by: {
    id: 'cav_ride_by', name: 'Ride-by Attack', tree: 'cavalry', kind: 'active', maxRank: 5,
    reqLevel: 7, reqSkill: 'cav_mounted_archery', energyCost: 20, cooldown: 6.5,
    description: 'Dash swiftly sideways while striking enemies you sweep past.',
    effectPerRank: '+30% sweep damage per rank',
    color: '#754e13', row: 2, col: 0,
  },
  cav_thunder_charge: {
    id: 'cav_thunder_charge', name: 'Thunder Charge', tree: 'cavalry', kind: 'active', maxRank: 5,
    reqLevel: 10, reqSkill: 'cav_trample', reqAttr: { strength: 16 }, energyCost: 34, cooldown: 13,
    description: 'Earth-shaking shockwave charge that stuns and devastates infantry lines.',
    effectPerRank: '+50% shockwave dmg & stun per rank',
    color: '#754e13', row: 2, col: 1,
  },

  // Commander
  cmd_rally: {
    id: 'cmd_rally', name: 'Rally', tree: 'commander', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 18, cooldown: 12,
    description: 'Sound the horn to restore allied morale and grant a brief speed surge.',
    effectPerRank: '+25 morale & +6% speed for allies per rank',
    color: '#2b736c', row: 0, col: 0,
  },
  cmd_battle_orders: {
    id: 'cmd_battle_orders', name: 'Battle Orders', tree: 'commander', kind: 'active', maxRank: 5,
    reqLevel: 1, energyCost: 24, cooldown: 16,
    description: 'Order an assault, boosting allied damage and attack speed for 9 seconds.',
    effectPerRank: '+8% allied dmg & speed per rank',
    color: '#2b736c', row: 0, col: 1,
  },
  cmd_defensive_orders: {
    id: 'cmd_defensive_orders', name: 'Defensive Orders', tree: 'commander', kind: 'active', maxRank: 5,
    reqLevel: 3, reqSkill: 'cmd_rally', energyCost: 22, cooldown: 16,
    description: 'Brace the formation, increasing all allied armor for 10 seconds.',
    effectPerRank: '+9 allied armor per rank',
    color: '#205c56', row: 1, col: 0,
  },
  cmd_field_medic: {
    id: 'cmd_field_medic', name: 'Field Medic', tree: 'commander', kind: 'active', maxRank: 5,
    reqLevel: 4, reqSkill: 'cmd_battle_orders', energyCost: 26, cooldown: 14,
    description: 'Heal your hero and every nearby allied soldier immediately.',
    effectPerRank: '+14% max HP restored per rank',
    color: '#2e8050', row: 1, col: 1,
  },
  cmd_reinforcement: {
    id: 'cmd_reinforcement', name: 'Reinforcement Call', tree: 'commander', kind: 'active', maxRank: 5,
    reqLevel: 6, reqSkill: 'cmd_defensive_orders', energyCost: 30, cooldown: 20,
    description: 'Immediately deploy waiting reserve troops onto the battlefield.',
    effectPerRank: '+2 extra reserve troops deployed per rank',
    color: '#205c56', row: 2, col: 0,
  },
  cmd_inspiring_presence: {
    id: 'cmd_inspiring_presence', name: 'Inspiring Presence', tree: 'commander', kind: 'passive', maxRank: 5,
    reqLevel: 7, reqSkill: 'cmd_field_medic', reqAttr: { leadership: 16 }, energyCost: 0, cooldown: 0,
    description: 'Passive aura: Nearby soldiers fight harder and take reduced damage.',
    effectPerRank: '+4% damage & +4 armor to allies per rank',
    color: '#184a45', row: 2, col: 1,
  },
  cmd_grand_commander: {
    id: 'cmd_grand_commander', name: 'Grand Commander', tree: 'commander', kind: 'passive', maxRank: 5,
    reqLevel: 10, reqSkill: 'cmd_inspiring_presence', reqAttr: { leadership: 20 }, energyCost: 0, cooldown: 0,
    description: 'Passive: Greatly expands maximum army capacity and veteran XP gain.',
    effectPerRank: '+6 army capacity & +10% troop XP per rank',
    color: '#184a45', row: 3, col: 0,
  },
};

export const SKILL_LIST: SkillDef[] = Object.values(SKILLS);
