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

export const DIFFICULTY_LABELS: Record<DifficultyMode, string> = {
  casual: 'Casual',
  normal: 'Normal',
  veteran: 'Veteran',
  warlord: 'Warlord',
  hardcore: 'Hardcore',
};

export function describeDifficulty(difficulty: DifficultyMode): string {
  const change = Math.round((getDifficultyEnemyMult(difficulty) - 1) * 100);
  const enemies =
    change === 0
      ? 'Enemies have standard health and damage.'
      : `Enemies have ${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} health and damage.`;
  return `${enemies} Losing a battle costs ${Math.round(getDefeatGoldLoss(difficulty) * 100)}% of your gold.`;
}

export function getDifficultyEnemyMult(difficulty: DifficultyMode): number {
  return ENEMY_STAT_MULT[difficulty] ?? 1;
}

export function getDefeatGoldLoss(difficulty: DifficultyMode): number {
  return DEFEAT_GOLD_LOSS[difficulty] ?? 0.12;
}
