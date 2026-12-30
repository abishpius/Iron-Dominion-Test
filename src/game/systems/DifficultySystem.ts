import { DifficultyMode, GameState } from '../../data/types';

type Rule = 'capitalBosses' | 'toughBosses' | 'fortressBosses' | 'superbosses' | 'encounterBosses' | 'armyCap' | 'lives';

interface DifficultyRules {
  /** Multiplies enemy health and damage. */
  enemyStats: number;
  /** Multiplies the number of enemy soldiers. */
  enemyCount: number;
  /** Share of carried gold lost when the hero falls in battle. */
  goldLoss: number;
  /** Multiplies the taxes settlements pay. */
  income: number;
  /** Everything this tier adds. Each tier keeps the rules of the one before it. */
  rules: Rule[];
}

const VETERAN_RULES: Rule[] = ['capitalBosses', 'toughBosses'];
const WARLORD_RULES: Rule[] = [...VETERAN_RULES, 'fortressBosses'];

const DIFFICULTIES: Record<DifficultyMode, DifficultyRules> = {
  casual: { enemyStats: 0.8, enemyCount: 1, goldLoss: 0.1, income: 1, rules: [] },
  normal: { enemyStats: 1, enemyCount: 1, goldLoss: 0.15, income: 1, rules: ['capitalBosses'] },
  veteran: { enemyStats: 1.25, enemyCount: 1.15, goldLoss: 0.2, income: 0.9, rules: VETERAN_RULES },
  warlord: { enemyStats: 1.5, enemyCount: 1.3, goldLoss: 0.3, income: 0.8, rules: WARLORD_RULES },
  hardcore: {
    enemyStats: 1.75,
    enemyCount: 1.5,
    goldLoss: 0.4,
    income: 0.7,
    rules: [...WARLORD_RULES, 'superbosses', 'encounterBosses', 'armyCap', 'lives'],
  },
};

const rulesOf = (difficulty: DifficultyMode) => DIFFICULTIES[difficulty] ?? DIFFICULTIES.normal;

export const DIFFICULTY_LABELS: Record<DifficultyMode, string> = {
  casual: 'Casual',
  normal: 'Normal',
  veteran: 'Veteran',
  warlord: 'Warlord',
  hardcore: 'Hardcore',
};

const percent = (share: number) => `${Math.round(Math.abs(share) * 100)}%`;

export function describeDifficulty(difficulty: DifficultyMode): string {
  // Its rules are left for the player to discover
  if (difficulty === 'hardcore') return "Not for the faint of heart. 3 lives and you're out.";
  const { enemyStats, enemyCount, goldLoss, income } = rulesOf(difficulty);
  const parts = [
    enemyStats === 1
      ? 'Enemies have standard health and damage.'
      : `Enemies have ${percent(enemyStats - 1)} ${enemyStats > 1 ? 'more' : 'less'} health and damage${
          enemyCount > 1 ? `, and ${percent(enemyCount - 1)} more soldiers` : ''
        }.`,
  ];
  if (!hasRule(difficulty, 'capitalBosses')) parts.push('Capitals have no boss.');
  if (hasRule(difficulty, 'toughBosses')) parts.push('Bosses have 2 health bars.');
  if (hasRule(difficulty, 'fortressBosses')) parts.push('4-star cities have a boss too.');
  if (income < 1) parts.push(`Your settlements pay ${percent(1 - income)} less.`);
  parts.push(`Losing a battle costs ${percent(goldLoss)} of your gold.`);
  return parts.join(' ');
}

export function hasRule(difficulty: DifficultyMode, rule: Rule): boolean {
  return rulesOf(difficulty).rules.includes(rule);
}

export function getDifficultyEnemyMult(difficulty: DifficultyMode): number {
  return rulesOf(difficulty).enemyStats;
}

export function getDefeatGoldLoss(difficulty: DifficultyMode): number {
  return rulesOf(difficulty).goldLoss;
}

export function getIncomeMult(difficulty: DifficultyMode): number {
  return rulesOf(difficulty).income;
}

/** The soldiers an enemy force really brings on this difficulty. */
export function getEnemyForce<T extends { count: number }>(units: T[], difficulty: DifficultyMode): T[] {
  const mult = rulesOf(difficulty).enemyCount;
  return mult === 1 ? units : units.map((u) => ({ ...u, count: Math.round(u.count * mult) }));
}

export const countSoldiers = (units: { count: number }[], difficulty: DifficultyMode) =>
  getEnemyForce(units, difficulty).reduce((sum, u) => sum + u.count, 0);

const ARMY_CAP = 100;

export function capArmyCapacity(capacity: number, difficulty: DifficultyMode): number {
  return hasRule(difficulty, 'armyCap') ? Math.min(ARMY_CAP, capacity) : capacity;
}

export const MAX_LIVES = 3;

/** Lives remaining, or null on difficulties without lives. */
export function getLivesLeft(state: Pick<GameState, 'difficulty' | 'livesLost'>): number | null {
  return hasRule(state.difficulty, 'lives') ? Math.max(0, MAX_LIVES - (state.livesLost ?? 0)) : null;
}

/** Hardcore can only be chosen at the start and never left, or its lives would mean nothing. */
export function canChangeDifficulty(from: DifficultyMode, to: DifficultyMode): boolean {
  return from === to || (!hasRule(from, 'lives') && !hasRule(to, 'lives'));
}
