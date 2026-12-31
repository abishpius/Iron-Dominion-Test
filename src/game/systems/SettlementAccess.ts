import { FactionId, GameState, WorldArmyToken } from '../../data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../../data/settlements';
import { UNITS } from '../../data/units';
import { addUnitsToArmy, getArmyCapacity, getRecruitmentCost, getUsedCapacity } from './ArmySystem';
import { canAfford, spendGold } from './EconomySystem';
import { getRecruitPriceMultiplier, getRecruitStartingXp } from './SettlementUpgrades';

/** Gold to visit another kingdom's settlement for one day, by its star level. */
const ENTRY_FEES: Record<number, number> = { 1: 40, 2: 80, 3: 150, 4: 250, 5: 400, 6: 600 };

/** Mercenaries for hire in every tavern, one of each per day. */
export const TAVERN_UNITS: readonly string[] = ['merc_veteran', 'merc_crossbow'];
const FOREIGN_TAVERN_PRICE_MULT = 2;

/** Ruled by a kingdom other than the hero's own. Free settlements and outlaws are not kingdoms. */
export function isForeignKingdom(state: GameState, settlementId: string): boolean {
  const owner = state.settlements[settlementId]?.owner;
  return Boolean(owner) && !['player', 'neutral', 'bandits', state.hero.faction].includes(owner);
}

/** Conquering any settlement of another kingdom puts the hero at war with all of it. */
export function isAtWarWith(state: GameState, faction: FactionId): boolean {
  if (['player', 'neutral', 'bandits', state.hero.faction].includes(faction)) return false;
  return SETTLEMENTS.some((s) => s.faction === faction && state.settlements[s.id]?.owner === 'player');
}

/** Bandits and the armies of kingdoms at war attack the hero on contact. Other patrols leave them alone. */
export function attacksOnContact(state: GameState, army: Pick<WorldArmyToken, 'faction'>): boolean {
  return army.faction === 'bandits' || isAtWarWith(state, army.faction);
}

/** A settlement of a kingdom at war with the hero: it can be assaulted but not visited. */
export function isHostileSettlement(state: GameState, settlementId: string): boolean {
  const owner = state.settlements[settlementId]?.owner;
  return Boolean(owner) && isAtWarWith(state, owner);
}

/** Walking this close to a settlement takes the hero to its gates. */
const GATE_DISTANCE = 0.014;
/** After a visit, the hero must get this far away before the same settlement takes them in again. */
const LEAVE_DISTANCE = 0.03;

/**
 * Follows the hero past the settlements. `at` is the one they are already at or have just left,
 * and `enter` is one they have walked into.
 */
export function checkGates(at: string | null, x: number, y: number, walking: boolean): { at: string | null; enter: string | null } {
  const distance = (s: { x: number; y: number }) => Math.hypot(s.x - x, s.y - y);
  const still = at && distance(SETTLEMENT_MAP[at]) < LEAVE_DISTANCE ? at : null;
  const reached = SETTLEMENTS.find((s) => s.id !== still && distance(s) < GATE_DISTANCE);
  if (!reached) return { at: still, enter: null };
  return { at: reached.id, enter: walking ? reached.id : null };
}

export function canEnterFreely(state: GameState, settlementId: string): boolean {
  return !isHostileSettlement(state, settlementId) && getEntryFee(state, settlementId) === 0;
}

/** What the hero must pay to enter now: 0 if entry is free or already paid for today. */
export function getEntryFee(state: GameState, settlementId: string): number {
  if (!isForeignKingdom(state, settlementId) || state.debug.freePurchases) return 0;
  if (state.entryPasses?.[settlementId] === state.day) return 0;
  return ENTRY_FEES[SETTLEMENT_MAP[settlementId]?.difficulty ?? 1];
}

/** Pays for the rest of the day, or returns null if the hero cannot afford it or is not let in. */
export function payEntryFee(state: GameState, settlementId: string): GameState | null {
  if (isHostileSettlement(state, settlementId)) return null;
  const fee = getEntryFee(state, settlementId);
  if (!canAfford(state, fee)) return null;
  return {
    ...spendGold(state, fee),
    entryPasses: { ...state.entryPasses, [settlementId]: state.day },
  };
}

/** Barracks only serve the hero's home settlement and conquered ones. */
export function canUseBarracks(state: GameState, settlementId: string): boolean {
  if (!SETTLEMENT_MAP[settlementId]?.services.includes('barracks')) return false;
  return settlementId === state.homeSettlementId || state.settlements[settlementId]?.owner === 'player';
}

export function isTavernUnitHiredToday(state: GameState, unitId: string): boolean {
  return state.tavernHires?.[unitId] === state.day;
}

export function getRecruitCostAt(state: GameState, settlementId: string, unitId: string, count: number): number {
  const foreignTavern = TAVERN_UNITS.includes(unitId) && isForeignKingdom(state, settlementId);
  const mult = getRecruitPriceMultiplier(state, settlementId) * (foreignTavern ? FOREIGN_TAVERN_PRICE_MULT : 1);
  return getRecruitmentCost(unitId, count, mult, state.debug.freeRecruitment);
}

/** Recruits at a barracks or tavern, or explains why it is not possible. */
export function recruitAt(
  state: GameState,
  settlementId: string,
  unitId: string,
  count: number
): { state: GameState; error?: string } {
  const isTavern = TAVERN_UNITS.includes(unitId);
  if (isTavern && (count !== 1 || isTavernUnitHiredToday(state, unitId))) {
    return { state, error: 'Only one of each mercenary can be hired per day.' };
  }
  if (!isTavern && !canUseBarracks(state, settlementId)) {
    return { state, error: 'You can only recruit at home or in settlements you have conquered.' };
  }
  const cost = getRecruitCostAt(state, settlementId, unitId, count);
  if (!canAfford(state, cost)) return { state, error: 'Not enough gold!' };
  if (getUsedCapacity(state.army) + (UNITS[unitId]?.leadershipCost ?? 1) * count > getArmyCapacity(state)) {
    return { state, error: 'Not enough army leadership capacity!' };
  }
  const paid = spendGold(state, cost);
  return {
    state: {
      ...paid,
      army: addUnitsToArmy(paid.army, unitId, count, getRecruitStartingXp(state, settlementId)),
      ...(isTavern ? { tavernHires: { ...state.tavernHires, [unitId]: state.day } } : {}),
    },
  };
}
