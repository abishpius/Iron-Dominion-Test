import { BossSpec, DifficultyMode, FactionId, SettlementDef } from '../../data/types';
import { FACTIONS } from '../../data/factions';
import { hasRule } from './DifficultySystem';

/** Health bars of ordinary bosses. */
export function getBossHealthBars(difficulty: DifficultyMode): number {
  return hasRule(difficulty, 'toughBosses') ? 2 : 1;
}

/** Color of a boss's current health bar, by how many it has left. */
export function getHealthBarColor(healthBars: number): number {
  return healthBars >= 3 ? 0x8a3fc4 : healthBars === 2 ? 0xe08a1e : 0xd1382e;
}

const SUPERBOSS_NAMES: Partial<Record<FactionId, string>> = {
  aurellian: 'Caelum, The Undying Sovereign',
  shogunate: 'Kagemaru, The Demon Shogun',
  northern: 'Ymira, The Frost Queen',
  steppe: 'Kharvan, The Endless Khan',
  sunfire: 'Azrakhan, The Eternal Sun',
  merchant: 'Vittoria, The Gilded Tyrant',
};

/** Who leads the defense in the given stage of an assault. The champion is the kingdom's own, others are extra. */
export function getAssaultBosses(
  def: SettlementDef,
  stage: number,
  totalStages: number,
  difficulty: DifficultyMode
): { championUnitId?: string; bosses: BossSpec[] } {
  if (stage < totalStages) return { bosses: [] };
  if (def.tier === 'capital') {
    if (!def.championId || !hasRule(difficulty, 'capitalBosses')) return { bosses: [] };
    const superboss: BossSpec = {
      unitId: def.championId,
      name: SUPERBOSS_NAMES[def.faction] ?? 'The Undying Tyrant',
      strength: 1.3,
      healthBars: 3,
    };
    return { championUnitId: def.championId, bosses: hasRule(difficulty, 'superbosses') ? [superboss] : [] };
  }
  const unitId = FACTIONS[def.faction]?.championUnitId;
  if (def.tier === 'fortified' && unitId && hasRule(difficulty, 'fortressBosses')) {
    return { bosses: [{ unitId, name: def.rulerName, strength: 0.75, healthBars: getBossHealthBars(difficulty) }] };
  }
  return { bosses: [] };
}

const OUTLAW_NAMES = ['Morvane the Butcher', 'Black Isolde', 'Gorath Bonebreaker', 'Red Sable', 'Vargan the Cruel', 'Old Widow Krane'];
const ENCOUNTER_BOSS_CHANCE = 0.3;

/** On the hardest difficulty, some bands met while traveling follow a boss. */
export function rollEncounterBoss(difficulty: DifficultyMode, danger: number, rng: () => number = Math.random): BossSpec | undefined {
  if (!hasRule(difficulty, 'encounterBosses') || rng() >= ENCOUNTER_BOSS_CHANCE) return undefined;
  const champions = ['champ_iron_monarch', 'champ_crimson_blade', 'champ_white_wolf', 'champ_grand_marshal'];
  return {
    unitId: champions[Math.floor(rng() * champions.length)],
    name: OUTLAW_NAMES[Math.floor(rng() * OUTLAW_NAMES.length)],
    strength: 0.2 + danger * 0.1,
    healthBars: getBossHealthBars(difficulty),
  };
}
