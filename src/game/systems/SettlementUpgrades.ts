import { GameState, SettlementState } from '../../data/types';
import { FACTIONS } from '../../data/factions';
import { VETERANCY_THRESHOLDS } from './ArmySystem';
import { getNgPlusTroopCostMult } from './ConquestSystem';
import { getTownPriceMultiplier } from './EconomySystem';

export const UPGRADE_EFFECTS: Record<keyof SettlementState['upgrades'], string> = {
  barracks: '-10% recruit cost per level',
  market: '+35% income per level',
  fortifications: '+10% security per level (raises income)',
  eliteHall: 'Recruits start one rank higher per level',
};

/** Combined price multiplier for recruiting troops at a settlement. */
export function getRecruitPriceMultiplier(state: GameState, settlementId: string): number {
  const st = state.settlements[settlementId];
  const barracks = st?.owner === 'player' ? st.upgrades.barracks : 0;
  return (
    (FACTIONS[state.hero.faction]?.recruitmentDiscount ?? 1) *
    getTownPriceMultiplier(state, settlementId) *
    getNgPlusTroopCostMult(state.newGamePlus ?? 0) *
    (1 - barracks * 0.1)
  );
}

/** Starting experience for new recruits, set by the Elite Hall level. */
export function getRecruitStartingXp(state: GameState, settlementId: string): number {
  const st = state.settlements[settlementId];
  const level = st?.owner === 'player' ? st.upgrades.eliteHall : 0;
  return VETERANCY_THRESHOLDS[Math.min(level, VETERANCY_THRESHOLDS.length - 1)].minXp;
}
