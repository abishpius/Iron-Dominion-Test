import { capArmyCapacity } from './DifficultySystem';
import { ArmyStack, FormationPreset, FormationZone, GameState, VeterancyRank } from '../../data/types';
import { UNITS } from '../../data/units';
import { computeHeroStats } from './CharacterSystem';

export const VETERANCY_THRESHOLDS: { rank: VeterancyRank; minXp: number; hpMult: number; dmgMult: number; moraleBonus: number }[] = [
  { rank: 'Recruit', minXp: 0, hpMult: 1.0, dmgMult: 1.0, moraleBonus: 0 },
  { rank: 'Trained', minXp: 60, hpMult: 1.08, dmgMult: 1.07, moraleBonus: 5 },
  { rank: 'Experienced', minXp: 160, hpMult: 1.16, dmgMult: 1.14, moraleBonus: 10 },
  { rank: 'Veteran', minXp: 320, hpMult: 1.25, dmgMult: 1.22, moraleBonus: 16 },
  { rank: 'Elite', minXp: 560, hpMult: 1.36, dmgMult: 1.32, moraleBonus: 24 },
];

export function getRankForXp(xp: number): VeterancyRank {
  let result: VeterancyRank = 'Recruit';
  for (const t of VETERANCY_THRESHOLDS) {
    if (xp >= t.minXp) result = t.rank;
  }
  return result;
}

export function getRankMultipliers(rank: VeterancyRank) {
  return VETERANCY_THRESHOLDS.find((t) => t.rank === rank) ?? VETERANCY_THRESHOLDS[0];
}

export function getArmyCapacity(state: GameState): number {
  if (state.debug.unlimitedArmyCap) return 999;
  return capArmyCapacity(computeHeroStats(state.hero).armyCapacity, state.difficulty);
}

export function getUsedCapacity(army: ArmyStack[]): number {
  return army.reduce((sum, stack) => {
    const def = UNITS[stack.unitId];
    return sum + (def?.leadershipCost ?? 1) * stack.count;
  }, 0);
}

export function getTotalUnitCount(army: ArmyStack[]): number {
  return army.reduce((sum, stack) => sum + stack.count, 0);
}

export function getArmyUpkeep(_army: ArmyStack[], _noUpkeep = false): number {
  return 0;
}

export function getDefaultZoneForUnit(unitId: string): FormationZone {
  const def = UNITS[unitId];
  if (!def) return 'front';
  if (def.isRanged) return 'ranged';
  if (def.isMounted) return 'left_flank';
  if (def.role === 'heavy_infantry' || def.role === 'militia' || def.role === 'elite_guard') return 'front';
  return 'second';
}

export function applyFormationPreset(army: ArmyStack[], preset: FormationPreset): ArmyStack[] {
  let cavToggle = false;
  return army.map((stack) => {
    const def = UNITS[stack.unitId];
    if (!def) return stack;
    let zone: FormationZone = stack.zone;
    switch (preset) {
      case 'balanced':
        if (def.isRanged) zone = 'ranged';
        else if (def.isMounted) {
          zone = cavToggle ? 'right_flank' : 'left_flank';
          cavToggle = !cavToggle;
        } else if (def.role === 'heavy_infantry' || def.role === 'militia' || def.role === 'spearman' || def.role === 'pikeman') {
          zone = 'front';
        } else {
          zone = 'second';
        }
        break;
      case 'shield_wall':
        if (def.isRanged) zone = 'ranged';
        else if (def.hasShield || def.role === 'heavy_infantry') zone = 'front';
        else zone = 'second';
        break;
      case 'infantry_assault':
        zone = def.isRanged ? 'second' : 'front';
        break;
      case 'cavalry_charge':
        if (def.isMounted) {
          zone = cavToggle ? 'right_flank' : 'left_flank';
          cavToggle = !cavToggle;
        } else if (def.isRanged) zone = 'ranged';
        else zone = 'second';
        break;
      case 'archer_protection':
        if (def.isRanged) zone = 'ranged';
        else if (def.role === 'spearman' || def.role === 'pikeman' || def.hasShield) zone = 'front';
        else zone = 'second';
        break;
      case 'anti_cavalry':
        if (def.role === 'spearman' || def.role === 'pikeman') zone = 'front';
        else if (def.isRanged) zone = 'ranged';
        else zone = 'second';
        break;
      case 'skirmish':
        if (def.isRanged || def.role === 'mounted_archer') zone = 'front';
        else if (def.isMounted) zone = 'right_flank';
        else zone = 'second';
        break;
    }
    return { ...stack, zone };
  });
}

let stackCounter = 1;
export function addUnitsToArmy(army: ArmyStack[], unitId: string, count: number, xp = 0): ArmyStack[] {
  if (count <= 0) return army;
  const existing = army.find((s) => s.unitId === unitId && s.rank === getRankForXp(xp));
  if (existing) {
    return army.map((s) =>
      s.stackId === existing.stackId ? { ...s, count: s.count + count } : s
    );
  }
  return [
    ...army,
    {
      stackId: `stk_${unitId}_${Date.now().toString(36)}_${stackCounter++}`,
      unitId,
      count,
      xp,
      rank: getRankForXp(xp),
      zone: getDefaultZoneForUnit(unitId),
    },
  ];
}

export function canFitPromotion(state: GameState, unitId: string, targetUnitId: string): boolean {
  const extra = (UNITS[targetUnitId]?.leadershipCost ?? 1) - (UNITS[unitId]?.leadershipCost ?? 1);
  return extra <= 0 || getUsedCapacity(state.army) + extra <= getArmyCapacity(state);
}

export function promoteStack(
  army: ArmyStack[],
  stackId: string,
  targetUnitId: string,
  quantity: number
): ArmyStack[] {
  const src = army.find((s) => s.stackId === stackId);
  if (!src) return army;
  const qty = Math.min(src.count, Math.max(1, quantity));
  const reduced = army
    .map((s) => (s.stackId === stackId ? { ...s, count: s.count - qty } : s))
    .filter((s) => s.count > 0);
  return addUnitsToArmy(reduced, targetUnitId, qty, Math.max(60, src.xp));
}

export function getRecruitmentCost(unitId: string, count: number, discount = 1, free = false): number {
  if (free) return 0;
  const def = UNITS[unitId];
  return Math.max(0, Math.round((def?.cost ?? 50) * count * discount));
}

export function getZoneSpawnAnchor(
  zone: FormationZone,
  side: 'ally' | 'enemy',
  fieldW: number,
  fieldH: number
): { x: number; y: number } {
  const dir = side === 'ally' ? 1 : -1;
  const centerX = fieldW * 0.5;
  const baseLine = side === 'ally' ? centerX - fieldW * 0.2 : centerX + fieldW * 0.2;
  const midY = fieldH * 0.62;
  switch (zone) {
    case 'front':
      return { x: baseLine + dir * 70, y: midY };
    case 'second':
      return { x: baseLine - dir * 20, y: midY };
    case 'ranged':
      return { x: baseLine - dir * 135, y: midY };
    case 'left_flank':
      return { x: baseLine + dir * 20, y: fieldH * 0.44 };
    case 'right_flank':
      return { x: baseLine + dir * 20, y: fieldH * 0.80 };
    case 'reserve':
      return { x: side === 'ally' ? 75 : fieldW - 75, y: midY };
  }
}
