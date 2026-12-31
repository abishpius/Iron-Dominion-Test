import React from 'react';
import { Swords, X } from 'lucide-react';
import { GameState, SettlementDef } from '../data/types';
import { FACTIONS } from '../data/factions';
import { UNITS } from '../data/units';
import { getAssaultBosses, getBossHealthBars } from '../game/systems/Bosses';
import { countSoldiers, getEnemyForce } from '../game/systems/DifficultySystem';
import { isAtWarWith, isForeignKingdom } from '../game/systems/SettlementAccess';

interface PreBattleModalProps {
  state: GameState;
  settlement: SettlementDef;
  onCancel: () => void;
  onAssault: () => void;
}

export const PreBattleModal: React.FC<PreBattleModalProps> = ({
  state,
  settlement,
  onCancel,
  onAssault,
}) => {
  const st = state.settlements[settlement.id];
  const ownerDef = FACTIONS[st.owner] || FACTIONS.neutral;
  const totalDefenders = countSoldiers(st.garrison, state.difficulty);
  const totalAllies = state.army.reduce((a, b) => a + b.count, 0);
  const isSiege = settlement.tier === 'fortified' || settlement.tier === 'capital';
  const stages = settlement.tier === 'capital' ? 3 : settlement.tier === 'fortified' ? 2 : 1;

  const { championUnitId, bosses } = getAssaultBosses(settlement, stages, stages, state.difficulty);
  const leaders = [
    ...(championUnitId ? [{ name: UNITS[championUnitId]?.name ?? 'Champion', healthBars: getBossHealthBars(state.difficulty) }] : []),
    ...bosses,
  ];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div className="parchment-panel w-full max-h-full overflow-y-auto max-w-lg p-6 space-y-4">
        <div className="flex items-start justify-between border-b border-[#8c704a] pb-3">
          <div>
            <div className="text-xs font-mono text-[#9f2b1c]">
              {isSiege ? 'Fortified Siege' : 'Settlement Assault'} · {settlement.difficulty}★
            </div>
            <h3 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {settlement.name}
            </h3>
          </div>
          <button onClick={onCancel} className="btn-medieval p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="parchment-inset p-3">
            <div className="text-[#694c2c]">Your Force</div>
            <div className="text-lg font-bold text-[#2e7d47]">{totalAllies} soldiers + Hero</div>
          </div>
          <div className="parchment-inset p-3">
            <div className="text-[#694c2c]">Defenders ({ownerDef.shortName})</div>
            <div className="text-lg font-bold text-[#9f2b1c]">{totalDefenders} garrison</div>
          </div>
        </div>

        <div className="parchment-inset p-3 text-xs space-y-1">
          <div className="font-bold">Known Defenders</div>
          <div className="font-mono text-[#4a3824]">
            {getEnemyForce(st.garrison, state.difficulty).map((g) => `${g.count}× ${UNITS[g.unitId]?.name || g.unitId}`).join(' · ')}
          </div>
          <div className="pt-1 text-[#5c462e]">
            Battle Stages: <strong>{stages}</strong> · Reward: <strong>{settlement.conquestGold.toLocaleString()}g, {settlement.conquestXp} XP</strong>
            {settlement.services.includes('barracks') && <> · Unlocks {FACTIONS[settlement.faction]?.shortName} recruitment!</>}
          </div>
        </div>

        {leaders.length > 0 && (
          <div className="parchment-inset p-3 text-xs space-y-1">
            <div className="font-bold text-[#9f2b1c]">{leaders.length > 1 ? 'Bosses' : 'Boss'} in the final stage</div>
            {leaders.map((b) => (
              <div key={b.name}>
                {b.name}
                {b.healthBars > 1 && <strong> · {b.healthBars} health bars</strong>}
              </div>
            ))}
          </div>
        )}

        {isForeignKingdom(state, settlement.id) && !isAtWarWith(state, st.owner) && (
          <p className="text-xs font-bold text-[#9f2b1c]">
            Conquering this settlement starts a war with {ownerDef.name}. You won't be able to visit any of its other settlements, only assault them.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onCancel} className="btn-medieval px-4 py-2 text-xs cursor-pointer">
            Hold Back
          </button>
          <button onClick={onAssault} className="btn-crimson px-6 py-2 text-sm font-bold flex items-center gap-2 cursor-pointer">
            <Swords className="w-4 h-4" />
            Begin {isSiege ? 'Siege' : 'Assault'}
          </button>
        </div>
      </div>
    </div>
  );
};
