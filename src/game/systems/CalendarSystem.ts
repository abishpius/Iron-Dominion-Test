import { GameState } from '../../data/types';
import { SETTLEMENTS } from '../../data/settlements';
import { getSettlementDailyIncome } from './EconomySystem';
import { respawnWorldArmies } from './WorldEventSystem';

/** Seconds of travel on the world map that make up one campaign day. */
export const TRAVEL_SECONDS_PER_DAY = 10;

/** Adds travel time, and starts a new day (taxes, returning armies) once enough has built up. */
export function advanceTravelTime(state: GameState, dtSec: number): GameState {
  const travelled = (state.dayProgressSec ?? 0) + dtSec;
  if (travelled < TRAVEL_SECONDS_PER_DAY) return { ...state, dayProgressSec: travelled };

  const settlements = { ...state.settlements };
  for (const s of SETTLEMENTS) {
    const owned = settlements[s.id];
    if (owned?.owner !== 'player') continue;
    settlements[s.id] = { ...owned, taxPending: owned.taxPending + getSettlementDailyIncome(state, s.id) };
  }
  return {
    ...state,
    day: state.day + 1,
    dayProgressSec: travelled - TRAVEL_SECONDS_PER_DAY,
    worldArmies: respawnWorldArmies(state),
    settlements,
  };
}
