import React, { useRef, useState } from 'react';
import { ChevronRight, Coins, Crown, MapPin } from 'lucide-react';
import { countSoldiers } from '../game/systems/DifficultySystem';
import { StarRating } from './StarRating';
import { WorldMapButton } from './WorldMapButton';
import { FactionId, GameState, SettlementDef } from '../data/types';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { SETTLEMENTS } from '../data/settlements';
import { isAtWarWith } from '../game/systems/SettlementAccess';
import { getRelationLabel } from '../game/systems/FactionSystem';
import { formatGold, getEffectiveSecurity, getSettlementDailyIncome, getTotalKingdomIncome } from '../game/systems/EconomySystem';
import { isWorldConquered } from '../game/systems/ConquestSystem';

/** A kingdom, or the settlements that belong to none. */
type Realm = FactionId | 'free';

const isInRealm = (s: SettlementDef, realm: Realm) =>
  realm === 'free' ? !PLAYABLE_FACTIONS.includes(s.faction) : s.faction === realm;

interface KingdomPanelProps {
  state: GameState;
  onCollectAllTaxes: () => void;
  onVisitSettlement: (id: string) => void;
  onTravelToSettlement: (id: string) => void;
  onOpenVictory?: () => void;
}

export const KingdomPanel: React.FC<KingdomPanelProps> = ({
  state,
  onCollectAllTaxes,
  onVisitSettlement,
  onTravelToSettlement,
  onOpenVictory,
}) => {
  const owned = SETTLEMENTS.filter((s) => state.settlements[s.id]?.owner === 'player');
  const pendingTotal = owned.reduce((sum, s) => sum + (state.settlements[s.id]?.taxPending ?? 0), 0);
  const dailyIncome = getTotalKingdomIncome(state);
  const worldWon = isWorldConquered(state);

  // Which realm's settlements are listed. None means the player's own
  const [realm, setRealm] = useState<Realm | null>(null);
  const listRef = useRef<HTMLHeadingElement>(null);
  const listed = (realm ? SETTLEMENTS.filter((s) => isInRealm(s, realm)) : [...owned]).sort(
    (a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name)
  );
  const listedOwned = listed.filter((s) => state.settlements[s.id]?.owner === 'player').length;
  const selectRealm = (next: Realm | null) => {
    setRealm(next);
    // On narrow screens the list is above the kingdoms, so bring it back into view
    listRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const realms = [
    ...PLAYABLE_FACTIONS.map((fid) => {
      const fd = FACTIONS[fid];
      const rel = state.factionRelations[fid] ?? 0;
      const champDead = state.hero.championsDefeated.includes(fd.championUnitId);
      return {
        id: fid as Realm,
        name: fd.name,
        color: fd.primaryColor,
        note: `Champion: ${fd.championName}${champDead ? ' (Defeated)' : ''}`,
        status: isAtWarWith(state, fid) ? 'At War' : getRelationLabel(rel),
        relation: rel as number | null,
      };
    }),
    {
      id: 'free' as Realm,
      name: 'Free & Outlaw Lands',
      color: FACTIONS.neutral.primaryColor,
      note: 'Neutral towns, ruins and bandit camps',
      status: '',
      relation: null,
    },
  ];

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
          {/* Settlements of the player or the chosen realm */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 ref={listRef} className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {realm ? realms.find((r) => r.id === realm)?.name : 'Your Settlements'} ({listed.length})
              </h3>
              {realm && (
                <button onClick={() => selectRealm(null)} className="btn-medieval px-3 py-1.5 text-xs cursor-pointer">
                  Show Your Settlements
                </button>
              )}
            </div>
            <p className="text-xs text-[#59442b]">
              {realm
                ? `You hold ${listedOwned} of ${listed.length} settlements here.`
                : 'Choose a kingdom to see its settlements.'}
            </p>
            {listed.length === 0 ? (
              <div className="parchment-inset p-4 text-xs text-[#5c462e]">
                You hold no settlements yet. Build your army and assault a 1★ village like Oakford, Willowrest, Pinewatch, Windcamp, Amber Oasis, or Saltbrook!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {listed.map((s) => {
                  const st = state.settlements[s.id];
                  const mine = st.owner === 'player';
                  const owner = FACTIONS[st.owner] ?? FACTIONS.neutral;
                  return (
                    <div
                      key={s.id}
                      className="parchment-inset p-3 flex items-center justify-between gap-2 text-xs"
                      style={{ borderLeft: `4px solid ${owner.primaryColor}` }}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="font-bold text-sm leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                          {s.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[#5c462e]">
                          <StarRating stars={s.difficulty} />
                          <span className="capitalize">{s.tier.replace('_', ' ')}</span>
                        </div>
                        {mine ? (
                          <div className="text-[#5c462e]">
                            <div>Earns {getSettlementDailyIncome(state, s.id)}g a day</div>
                            <div>Security {getEffectiveSecurity(st)}%</div>
                            {st.taxPending > 0 && <div className="font-bold text-[#2e6b3f]">{st.taxPending}g to collect</div>}
                          </div>
                        ) : (
                          <div className="text-[#5c462e]">
                            <div>{owner.name}</div>
                            <div>{countSoldiers(st.garrison, state.difficulty)} defenders</div>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {mine && realm && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-[#7a2e8c]">
                            <Crown className="w-3 h-3" /> Yours
                          </span>
                        )}
                        {mine ? (
                          <button onClick={() => onVisitSettlement(s.id)} className="btn-medieval px-3 py-1.5 text-[11px] cursor-pointer">
                            Visit
                          </button>
                        ) : (
                          <button
                            onClick={() => onTravelToSettlement(s.id)}
                            className="btn-medieval px-3 py-1.5 text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            Travel
                          </button>
                        )}
                      </div>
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
              {realms.map((r) => {
                const lands = SETTLEMENTS.filter((s) => isInRealm(s, r.id));
                const taken = lands.filter((s) => state.settlements[s.id]?.owner === 'player').length;
                const selected = realm === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => selectRealm(selected ? null : r.id)}
                    aria-pressed={selected}
                    className={`w-full p-3 flex items-center justify-between gap-3 text-xs text-left border cursor-pointer ${
                      selected
                        ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                        : 'bg-[#e8d9b5] text-[#291e14] border-[#967e57] hover:bg-[#f3e8cc]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="w-3.5 h-3.5 border border-black/30 shrink-0" style={{ backgroundColor: r.color }} />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold truncate text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                          {r.name}
                        </div>
                        <div className="text-[11px] opacity-80 truncate">{r.note}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="h-1.5 flex-1 bg-black/20 border border-black/20">
                            <div className="h-full bg-[#9b26b6]" style={{ width: `${(taken / lands.length) * 100}%` }} />
                          </div>
                          <span className="text-[11px] opacity-90 shrink-0">
                            {taken} of {lands.length} conquered
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {r.relation !== null && (
                        <div className="text-right">
                          <div className="font-bold">{r.status}</div>
                          <div className="text-[11px] opacity-80">Relations {r.relation > 0 ? '+' : ''}{r.relation}</div>
                        </div>
                      )}
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
