import { FactionId, GameState } from '../../data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../../data/settlements';
import { grantHeroXp } from './ProgressionSystem';

export function transferSettlementOwnership(
  state: GameState,
  settlementId: string,
  newOwner: FactionId,
  payReward = true // battles pay the gold and XP reward themselves
): GameState {
  const def = SETTLEMENT_MAP[settlementId];
  const st = state.settlements[settlementId];
  if (!def || !st) return state;

  const firstTimePlayerConquest = newOwner === 'player' && !st.conqueredOnce;
  const goldBonus = firstTimePlayerConquest && payReward ? def.conquestGold : 0;
  const xpBonus = firstTimePlayerConquest && payReward ? def.conquestXp : 0;
  const fameBonus = firstTimePlayerConquest ? def.difficulty * 45 : 0;
  const prevOwner = st.owner;

  const updatedHero = xpBonus > 0 ? grantHeroXp(state.hero, xpBonus).hero : state.hero;

  const updatedSettlements = {
    ...state.settlements,
    [settlementId]: {
      ...st,
      owner: newOwner,
      security: newOwner === 'player' ? 68 : st.security,
      conqueredOnce: st.conqueredOnce || newOwner === 'player',
      garrison:
        newOwner === 'player'
          ? []
          : st.garrison,
      governorName: newOwner === 'player' ? 'Steward Appointed' : def.rulerName,
    },
  };

  const rel = { ...state.factionRelations };
  if (newOwner === 'player' && prevOwner !== 'player' && prevOwner !== 'bandits') {
    rel[prevOwner] = Math.max(-100, (rel[prevOwner] ?? 0) - 25);
  }

  return {
    ...state,
    gold: state.gold + goldBonus,
    fame: state.fame + fameBonus,
    hero: updatedHero,
    settlements: updatedSettlements,
    factionRelations: rel,
    worldEvents: [
      {
        id: `conq_${Date.now()}`,
        text:
          newOwner === 'player'
            ? `Conquered ${def.name}!${goldBonus ? ` (+${goldBonus}g, +${xpBonus} XP)` : ''}`
            : `${def.name} changed banner to ${newOwner}.`,
        day: state.day,
      },
      ...state.worldEvents.slice(0, 19),
    ],
  };
}

export function getPlayerSettlementCount(state: GameState): number {
  return Object.values(state.settlements).filter((s) => s.owner === 'player').length;
}

export function isWorldConquered(state: GameState): boolean {
  return SETTLEMENTS.every((s) => state.settlements[s.id]?.owner === 'player');
}

export function getUnconqueredSettlements(state: GameState) {
  return SETTLEMENTS.filter((s) => state.settlements[s.id]?.owner !== 'player');
}

export function getNgPlusEnemyMult(newGamePlus = 0): number {
  return 1 + Math.max(0, newGamePlus) * 0.4;
}

export function getNgPlusTroopCostMult(newGamePlus = 0): number {
  return 1 + Math.max(0, newGamePlus) * 0.35;
}

