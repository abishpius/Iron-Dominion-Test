import { GameState } from '../../data/types';
import { SETTLEMENTS } from '../../data/settlements';
import { getSettlementDailyIncome } from './EconomySystem';
import { respawnWorldArmies } from './WorldEventSystem';

/** Seconds of travel on the world map that make up one campaign day. */
export const TRAVEL_SECONDS_PER_DAY = 10;

/** A battle takes half a day, however long it lasts on screen. */
const BATTLE_TIME_SEC = TRAVEL_SECONDS_PER_DAY / 2;

function startNewDay(state: GameState, leftoverSec: number, paysTaxes: boolean): GameState {
  const settlements = { ...state.settlements };
  if (paysTaxes) {
    for (const s of SETTLEMENTS) {
      const owned = settlements[s.id];
      if (owned?.owner !== 'player') continue;
      settlements[s.id] = { ...owned, taxPending: owned.taxPending + getSettlementDailyIncome(state, s.id) };
    }
  }
  return {
    ...state,
    day: state.day + 1,
    dayProgressSec: leftoverSec,
    restedLast: false,
    worldArmies: respawnWorldArmies(state),
    settlements,
  };
}

/** Adds travel time, and starts a new day (taxes, returning armies) once enough has built up. */
export function advanceTravelTime(state: GameState, dtSec: number): GameState {
  const elapsed = (state.dayProgressSec ?? 0) + dtSec;
  return elapsed < TRAVEL_SECONDS_PER_DAY
    ? { ...state, dayProgressSec: elapsed }
    : startNewDay(state, elapsed - TRAVEL_SECONDS_PER_DAY, true);
}

export function advanceBattleTime(state: GameState): GameState {
  return { ...advanceTravelTime(state, BATTLE_TIME_SEC), restedLast: false };
}

/** Skips to the next morning. Resting again before a battle or a day of travel earns no taxes. */
export function restUntilTomorrow(state: GameState): GameState {
  return { ...startNewDay(state, 0, !state.restedLast), restedLast: true };
}
