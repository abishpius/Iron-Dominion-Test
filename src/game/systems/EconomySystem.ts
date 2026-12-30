import { getIncomeMult } from './DifficultySystem';
import { GameState, SettlementState } from '../../data/types';
import { SETTLEMENT_MAP } from '../../data/settlements';
import { FACTIONS } from '../../data/factions';

export function canAfford(state: GameState, goldCost: number): boolean {
  if (state.debug.infiniteGold || state.debug.freePurchases) return true;
  return state.gold >= Math.max(0, goldCost);
}

export function spendGold(state: GameState, goldCost: number): GameState {
  if (state.debug.infiniteGold || state.debug.freePurchases) return state;
  const next = Math.max(0, Math.round(state.gold - Math.max(0, goldCost)));
  return { ...state, gold: next };
}

export function addGold(state: GameState, amount: number): GameState {
  return { ...state, gold: Math.max(0, Math.round(state.gold + amount)) };
}

/** Base security plus the bonus from upgraded walls. */
export function getEffectiveSecurity(st: SettlementState): number {
  return Math.min(100, st.security + st.upgrades.fortifications * 10);
}

export function getSettlementDailyIncome(state: GameState, settlementId: string): number {
  const def = SETTLEMENT_MAP[settlementId];
  const st = state.settlements[settlementId];
  if (!def || !st) return 0;
  const marketMult = 1 + st.upgrades.market * 0.35;
  const secMult = 0.65 + (getEffectiveSecurity(st) / 100) * 0.45;
  const factionMult = FACTIONS[state.hero.faction]?.economyBonus ?? 1;
  return Math.round(def.baseIncome * marketMult * secMult * factionMult * getIncomeMult(state.difficulty));
}

export function getTotalKingdomIncome(state: GameState): number {
  return Object.entries(state.settlements)
    .filter(([, st]) => st.owner === 'player')
    .reduce((sum, [id]) => sum + getSettlementDailyIncome(state, id), 0);
}

export function isConqueredTown(state: GameState, settlementId: string | null | undefined): boolean {
  if (!settlementId) return false;
  return state.settlements[settlementId]?.owner === 'player';
}

export function getTownPriceMultiplier(state: GameState, settlementId: string | null | undefined): number {
  return isConqueredTown(state, settlementId) ? 0.5 : 1;
}

export function applyTownDiscount(
  baseCost: number,
  state: GameState,
  settlementId: string | null | undefined,
  free = false
): number {
  if (free) return 0;
  return Math.max(0, Math.round(baseCost * getTownPriceMultiplier(state, settlementId)));
}

/** Extra charged on goods bought outside the hero's own kingdom. */
export const FOREIGN_SHOP_TAX = 0.25;

export function getShopTaxRate(state: GameState, settlementId: string): number {
  const owner = state.settlements[settlementId]?.owner;
  return !owner || owner === 'player' || owner === state.hero.faction ? 0 : FOREIGN_SHOP_TAX;
}

/** What a shop charges for goods, including the conquered discount or the foreign tax. */
export function getShopPrice(baseCost: number, state: GameState, settlementId: string): number {
  const price = applyTownDiscount(baseCost, state, settlementId, state.debug.freePurchases);
  return Math.round(price * (1 + getShopTaxRate(state, settlementId)));
}

export function applyMaterialDiscount(
  baseAmount: number,
  state: GameState,
  settlementId: string | null | undefined,
  free = false
): number {
  if (free || baseAmount <= 0) return 0;
  return isConqueredTown(state, settlementId) ? Math.max(1, Math.round(baseAmount * 0.5)) : baseAmount;
}

export function formatGold(state: GameState): string {
  return state.debug.infiniteGold ? '∞' : `${state.gold.toLocaleString()}g`;
}

