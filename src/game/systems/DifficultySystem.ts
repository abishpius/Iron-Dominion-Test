import { DifficultyMode } from '../../data/types';

/** Multiplier applied to enemy health and damage. */
const ENEMY_STAT_MULT: Record<DifficultyMode, number> = {
  casual: 0.78,
  normal: 1,
  veteran: 1.15,
  warlord: 1.3,
  hardcore: 1.4,
};

/** Share of carried gold lost when the hero falls in battle. */
const DEFEAT_GOLD_LOSS: Record<DifficultyMode, number> = {
  casual: 0.12,
  normal: 0.12,
  veteran: 0.12,
  warlord: 0.12,
  hardcore: 0.4,
};

export function getDifficultyEnemyMult(difficulty: DifficultyMode): number {
  return ENEMY_STAT_MULT[difficulty] ?? 1;
}

export function getDefeatGoldLoss(difficulty: DifficultyMode): number {
  return DEFEAT_GOLD_LOSS[difficulty] ?? 0.12;
}
