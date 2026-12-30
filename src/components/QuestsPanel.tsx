import React, { useMemo, useState } from 'react';
import { Swords, MapPin, Crown, Search } from 'lucide-react';
import { countSoldiers } from '../game/systems/DifficultySystem';
import { WorldMapButton } from './WorldMapButton';
import { FactionId, GameState, QuestState } from '../data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../data/settlements';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { getUnconqueredSettlements } from '../game/systems/ConquestSystem';

interface QuestsPanelProps {
  state: GameState;
  onTravelToSettlement: (settlementId: string) => void;
  onAcceptQuest: (questId: string) => void;
  onCompleteQuest: (questId: string, choiceId?: string) => void;
  onEngageQuestEnemy: (quest: QuestState) => void;
}

export const QuestsPanel: React.FC<QuestsPanelProps> = ({
  state,
  onTravelToSettlement,
  onAcceptQuest,
  onCompleteQuest,
  onEngageQuestEnemy,
}) => {
  const [filter, setFilter] = useState<'active' | 'available' | 'completed' | 'unconquered'>('active');
  const [ownerFilter, setOwnerFilter] = useState<'all' | 'capitals' | 'neutral_bandits' | FactionId>('all');
  const [search, setSearch] = useState('');

  const unconquered = useMemo(() => getUnconqueredSettlements(state), [state]);
  const conqueredCount = SETTLEMENTS.length - unconquered.length;

  const filteredUnconquered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return unconquered
      .filter((s) => {
        const owner = state.settlements[s.id]?.owner ?? s.initialOwner;
        if (ownerFilter === 'capitals' && s.tier !== 'capital') return false;
        if (ownerFilter === 'neutral_bandits' && owner !== 'neutral' && owner !== 'bandits') return false;
        if (
          ownerFilter !== 'all' &&
          ownerFilter !== 'capitals' &&
          ownerFilter !== 'neutral_bandits' &&
          owner !== ownerFilter
        ) {
          return false;
        }
        if (q && !s.name.toLowerCase().includes(q) && !(FACTIONS[owner]?.name.toLowerCase().includes(q))) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
  }, [unconquered, state.settlements, ownerFilter, search]);

  const list = state.quests.filter((q) => {
    if (filter === 'active') return q.status === 'active' || q.status === 'ready';
    if (filter === 'available') return q.status === 'available';
    return q.status === 'completed' || q.status === 'failed';
  });

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-5xl mx-auto p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8c704a] pb-4">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Quest Journal
              </h2>
              <p className="text-xs text-[#59442b]">
                Regional contracts &amp; conquest ledger · Territories Conquered:{' '}
                <strong className="text-[#7a2e8c] font-mono">
                  {conqueredCount} / {SETTLEMENTS.length}
                </strong>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['active', 'Active'],
              ['available', 'Available'],
              ['completed', 'Completed'],
              ['unconquered', `Unconquered (${unconquered.length})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`px-3 py-1.5 text-xs font-bold border cursor-pointer whitespace-nowrap ${
                  filter === id ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]' : 'bg-[#ebe0c4] text-[#291e14] border-[#967e57]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filter === 'unconquered' ? (
          <div className="space-y-4">
            {unconquered.length === 0 ? (
              <div className="parchment-inset p-6 text-center space-y-2 border border-[#9b26b6]/50">
                <Crown className="w-8 h-8 text-[#c99636] mx-auto" />
                <div className="text-base font-bold text-[#6d1f7f]" style={{ fontFamily: 'var(--font-display)' }}>
                  Every Territory Conquered!
                </div>
                <p className="text-xs text-[#4a3824]">
                  All {SETTLEMENTS.length} cities, fortresses, outlaw camps, and free settlements belong to your banner.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm parchment-inset px-2.5 py-1.5">
                    <Search className="w-3.5 h-3.5 text-[#694c2c] shrink-0" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search unconquered city or faction..."
                      className="w-full bg-transparent text-xs outline-none text-[#291e14] placeholder:text-[#8a7558]"
                    />
                  </div>
                  <select
                    value={ownerFilter}
                    onChange={(e) => setOwnerFilter(e.target.value as 'all' | 'capitals' | 'neutral_bandits' | FactionId)}
                    className="px-2.5 py-1.5 text-xs bg-[#faf3e2] border border-[#8c704a]"
                  >
                    <option value="all">All Remaining ({unconquered.length})</option>
                    <option value="capitals">Capitals Only</option>
                    <option value="neutral_bandits">Neutral &amp; Outlaws</option>
                    {PLAYABLE_FACTIONS.map((fid) => {
                      const cnt = unconquered.filter((s) => (state.settlements[s.id]?.owner ?? s.initialOwner) === fid).length;
                      return (
                        <option key={fid} value={fid}>
                          {FACTIONS[fid].name} ({cnt})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="text-xs font-mono text-[#5c462e]">
                  Showing {filteredUnconquered.length} of {unconquered.length} unconquered settlements
                </div>

                {filteredUnconquered.length === 0 ? (
                  <div className="parchment-inset p-4 text-xs text-[#5c462e]">
                    No unconquered settlements match your filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {filteredUnconquered.map((s) => {
                      const st = state.settlements[s.id];
                      const ownerId = st?.owner ?? s.initialOwner;
                      const ownerDef = FACTIONS[ownerId] || FACTIONS.neutral;
                      const defenders = st ? countSoldiers(st.garrison, state.difficulty) : 0;
                      return (
                        <div key={s.id} className="parchment-inset p-3 flex items-center justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 border border-black/30 shrink-0"
                                style={{ backgroundColor: ownerDef.primaryColor }}
                                title={ownerDef.name}
                              />
                              <span className="text-sm font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                                {s.name}
                              </span>
                              <span className="text-[11px] font-mono text-[#7a5422] shrink-0">{s.difficulty}★</span>
                            </div>
                            <div className="text-[11px] text-[#59442b] truncate">
                              {ownerDef.name} · {s.tier} · Garrison: {defenders}
                            </div>
                            <div className="text-[10px] font-mono text-[#694c2c]">
                              Conquest Reward: {s.conquestGold.toLocaleString()}g · {s.conquestXp} XP
                            </div>
                          </div>
                          <button
                            onClick={() => onTravelToSettlement(s.id)}
                            className="btn-medieval px-3 py-1.5 text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <MapPin className="w-3 h-3" />
                            Travel
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        ) : list.length === 0 ? (
          <div className="parchment-inset p-5 text-sm text-[#5c462e]">
            No quests in this category. Visit any settlement Town Hall to accept local contracts.
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((q) => {
              const stage = q.stages[q.currentStage];
              const giver = SETTLEMENT_MAP[q.giverSettlementId];
              const targetTown = stage?.targetId ? SETTLEMENT_MAP[stage.targetId] : undefined;
              return (
                <div key={q.id} className="parchment-inset p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                        <span>{q.title}</span>
                        <span className="text-xs font-mono text-[#7a5422]">{q.difficulty}★</span>
                        {q.isChain && <span className="text-xs text-[#9f2b1c]">Story Chain</span>}
                        {q.status === 'ready' && <span className="text-xs text-[#2e7d47]">Ready to Turn In</span>}
                      </div>
                      <p className="text-xs text-[#4a3824] mt-0.5">{q.description}</p>
                    </div>
                    <div className="text-xs font-mono text-[#5c462e] shrink-0">
                      {q.rewardGold}g · {q.rewardXp} XP
                    </div>
                  </div>

                  {stage && q.status === 'active' && (
                    <div className="text-xs bg-[#ede0c0] border border-[#bfa882] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Current Objective:</strong> {stage.title} ({stage.progress}/{stage.targetCount}) — {stage.description}
                      </span>
                      <div className="flex items-center gap-2">
                        {stage.targetType === 'defeat_army' && stage.enemyUnits && (
                          <button
                            onClick={() => onEngageQuestEnemy(q)}
                            className="btn-crimson px-3 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Swords className="w-3 h-3" />
                            Track &amp; Fight
                          </button>
                        )}
                        {targetTown && (
                          <button
                            onClick={() => onTravelToSettlement(targetTown.id)}
                            className="btn-medieval px-3 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            Go to {targetTown.name}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#695238]">
                    <span>From: {giver?.name ?? q.giverSettlementId}</span>
                    <div className="flex items-center gap-2">
                      {q.status === 'available' && (
                        <button onClick={() => onAcceptQuest(q.id)} className="btn-gold px-3 py-1 text-xs font-bold cursor-pointer">
                          Accept Quest
                        </button>
                      )}
                      {q.status === 'ready' && q.stages[q.stages.length - 1]?.choiceOptions?.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => onCompleteQuest(q.id, ch.id)}
                          className="btn-gold px-3 py-1 text-xs font-bold cursor-pointer"
                        >
                          {ch.label}
                        </button>
                      ))}
                      {q.status === 'ready' && !q.stages[q.stages.length - 1]?.choiceOptions && (
                        <button onClick={() => onCompleteQuest(q.id)} className="btn-crimson px-3 py-1 text-xs font-bold cursor-pointer">
                          Claim Reward
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
