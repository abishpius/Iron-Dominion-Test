import React from 'react';
import { Crown, Coins } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { GameState } from '../data/types';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { SETTLEMENTS } from '../data/settlements';
import { isAtWarWith } from '../game/systems/SettlementAccess';
import { getRelationLabel } from '../game/systems/FactionSystem';
import { formatGold, getEffectiveSecurity, getSettlementDailyIncome, getTotalKingdomIncome } from '../game/systems/EconomySystem';
import { isWorldConquered } from '../game/systems/ConquestSystem';

interface KingdomPanelProps {
  state: GameState;
  onCollectAllTaxes: () => void;
  onTravelToSettlement: (id: string) => void;
  onOpenVictory?: () => void;
}

export const KingdomPanel: React.FC<KingdomPanelProps> = ({
  state,
  onCollectAllTaxes,
  onTravelToSettlement,
  onOpenVictory,
}) => {
  const owned = SETTLEMENTS.filter((s) => state.settlements[s.id]?.owner === 'player');
  const pendingTotal = owned.reduce((sum, s) => sum + (state.settlements[s.id]?.taxPending ?? 0), 0);
  const dailyIncome = getTotalKingdomIncome(state);
  const worldWon = isWorldConquered(state);

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8c704a] pb-4">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                <Crown className="w-6 h-6 text-[#c99636]" />
                Kingdom &amp; Diplomacy
              </h2>
              <p className="text-xs text-[#59442b]">
                Continent Control: {owned.length} / {SETTLEMENTS.length} settlements · Fame: {state.fame} · Champions Defeated: {state.hero.championsDefeated.length}/6
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="parchment-inset px-3 py-2 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422]">
              <Coins className="w-3.5 h-3.5 text-[#c99636]" />
              <span>Gold: <strong>{formatGold(state)}</strong></span>
            </div>
            <div className="parchment-inset px-3 py-2 text-xs font-mono">
              Income: <strong>{dailyIncome}g/day</strong>
            </div>
            <button
              onClick={onCollectAllTaxes}
              disabled={pendingTotal <= 0}
              className="btn-gold px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Coins className="w-3.5 h-3.5" />
              Collect All ({pendingTotal}g)
            </button>
            {worldWon && onOpenVictory && (
              <button
                onClick={onOpenVictory}
                className="px-4 py-2 text-xs font-bold bg-[#9b26b6] text-[#fff4dc] border border-[#f5c84c] flex items-center gap-1.5 cursor-pointer hover:bg-[#821e99]"
              >
                <Crown className="w-3.5 h-3.5 text-[#f5c84c]" />
                Victory / NG+
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Owned Settlements */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Your Settlements ({owned.length})
            </h3>
            {owned.length === 0 ? (
              <div className="parchment-inset p-4 text-xs text-[#5c462e]">
                You hold no settlements yet. Build your army and assault a 1★ village like Oakford, Willowrest, Pinewatch, Windcamp, Amber Oasis, or Saltbrook!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {owned.map((s) => {
                  const st = state.settlements[s.id];
                  return (
                    <div key={s.id} className="parchment-inset p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                          {s.name}
                        </div>
                        <div className="font-mono text-[#5c462e]">
                          {getSettlementDailyIncome(state, s.id)}g/d · Tax {st.taxPending}g · Sec {getEffectiveSecurity(st)}%
                        </div>
                      </div>
                      <button
                        onClick={() => onTravelToSettlement(s.id)}
                        className="btn-medieval px-2.5 py-1 text-[11px] cursor-pointer"
                      >
                        Visit
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* World Chronicle */}
            <div className="space-y-2 pt-2">
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Chronicle
              </h3>
              <div className="parchment-inset p-3 max-h-48 overflow-y-auto space-y-1 text-xs">
                {state.worldEvents.map((ev) => (
                  <div key={ev.id} className="flex gap-2 border-b border-[#d0be97] pb-1 last:border-0">
                    <span className="font-mono text-[#7a5422] shrink-0">Day {ev.day}</span>
                    <span className="text-[#3b2c1d]">{ev.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Factions */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Six Civilizations
            </h3>
            <div className="space-y-2">
              {PLAYABLE_FACTIONS.map((fid) => {
                const fd = FACTIONS[fid];
                const rel = state.factionRelations[fid] ?? 0;
                const count = SETTLEMENTS.filter((s) => state.settlements[s.id]?.owner === fid).length;
                const champDead = state.hero.championsDefeated.includes(fd.championUnitId);
                return (
                  <div key={fid} className="parchment-inset p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-3.5 h-3.5 border border-black/30 shrink-0" style={{ backgroundColor: fd.primaryColor }} />
                      <div className="min-w-0">
                        <div className="font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                          {fd.name}
                        </div>
                        <div className="text-[11px] text-[#5c462e]">
                          {count} holdings · Champion: {fd.championName} {champDead ? '(Defeated)' : ''}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-right shrink-0">
                      <div className="font-bold">{isAtWarWith(state, fid) ? 'At War' : getRelationLabel(rel)}</div>
                      <div className="text-[10px] text-[#6e5233]">{rel}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
