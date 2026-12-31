import React from 'react';
import { Coins, Skull, Swords, Shield } from 'lucide-react';
import { EncounterState, GameState } from '../data/types';
import { UNITS } from '../data/units';
import { getArmyCapacity, getUsedCapacity } from '../game/systems/ArmySystem';
import { canAfford, formatGold } from '../game/systems/EconomySystem';

interface EncounterModalProps {
  state: GameState;
  encounter: EncounterState;
  onFight: () => void;
  onEscape: () => void;
  onBribe: () => void;
  onHire: () => void;
  onClaim: () => void;
  onIgnore: () => void;
}

export const EncounterModal: React.FC<EncounterModalProps> = ({
  state,
  encounter,
  onFight,
  onEscape,
  onBribe,
  onHire,
  onClaim,
  onIgnore,
}) => {
  const isPeaceful = encounter.kind === 'merchant' || encounter.kind === 'treasure';
  const isMerc = encounter.kind === 'mercenaries';
  const hireLeadership = (UNITS[encounter.hireUnitId ?? '']?.leadershipCost ?? 1) * (encounter.hireCount ?? 0);
  const canLeadHires = getUsedCapacity(state.army) + hireLeadership <= getArmyCapacity(state);

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div className="parchment-panel w-full max-h-full overflow-y-auto max-w-md p-6 space-y-4">
        <div className="border-b border-[#8c704a] pb-2 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-[#7a5422]">Danger Rating: {encounter.difficulty}★</div>
            <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {encounter.title}
            </h3>
          </div>
          <div className="parchment-inset px-2.5 py-1 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422] shrink-0">
            <Coins className="w-3.5 h-3.5 text-[#c99636]" />
            <strong>{formatGold(state)}</strong>
          </div>
        </div>
        <p className="text-sm text-[#3b2c1d] leading-relaxed">{encounter.description}</p>

        {!isPeaceful && encounter.enemyUnits.length > 0 && (
          <div className="parchment-inset p-3 text-xs space-y-1">
            <div className="font-bold">Observed Forces:</div>
            <div className="font-mono text-[#5c462e]">
              {encounter.enemyUnits.map((g) => `${g.count}× ${UNITS[g.unitId]?.name || g.unitId}`).join(' · ')}
            </div>
          </div>
        )}

        {encounter.boss && (
          <div role="alert" className="border-2 border-[#9f2b1c] bg-[#ecc9b8] p-3 text-xs text-[#6d1a10] flex items-start gap-2">
            <Skull className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-sm font-bold">Boss: {encounter.boss.name}</div>
              A deadly boss with {encounter.boss.healthBars} health bars leads this band. Winning pays double.
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-2">
          {isPeaceful ? (
            <>
              <button onClick={onClaim} className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer">
                Claim (+{encounter.rewardGold}g, +{encounter.rewardXp} XP)
              </button>
              <button onClick={onIgnore} className="btn-medieval px-4 py-2 text-xs cursor-pointer">
                Leave
              </button>
            </>
          ) : isMerc ? (
            <>
              <button
                onClick={onHire}
                disabled={!canAfford(state, encounter.hireCost ?? 0) || !canLeadHires}
                title={canLeadHires ? undefined : 'Not enough army capacity'}
                className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Hire {encounter.hireCount}× ({encounter.hireCost}g)
              </button>
              <button onClick={onFight} className="btn-crimson px-4 py-2 text-xs font-bold flex items-center gap-1 cursor-pointer">
                <Swords className="w-3.5 h-3.5" />
                Fight Them
              </button>
              <button onClick={onIgnore} className="btn-medieval px-4 py-2 text-xs cursor-pointer">
                Part Ways
              </button>
            </>
          ) : (
            <>
              <button onClick={onFight} className="btn-crimson px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Swords className="w-3.5 h-3.5" />
                Fight!
              </button>
              <button onClick={onEscape} className="btn-medieval px-3 py-2 text-xs flex items-center gap-1 cursor-pointer">
                <Shield className="w-3.5 h-3.5" />
                Escape
              </button>
              <button
                onClick={onBribe}
                disabled={!canAfford(state, encounter.bribeCost)}
                className="btn-gold px-3 py-2 text-xs font-bold cursor-pointer"
              >
                Bribe ({encounter.bribeCost}g)
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
