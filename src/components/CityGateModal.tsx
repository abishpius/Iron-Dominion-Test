import React from 'react';
import { Coins, Swords } from 'lucide-react';
import { GameState, SettlementDef } from '../data/types';
import { FACTIONS } from '../data/factions';
import { canAfford, formatGold } from '../game/systems/EconomySystem';

interface CityGateModalProps {
  state: GameState;
  settlement: SettlementDef;
  fee: number;
  hostile: boolean; // at war: no entry at any price
  onPay: () => void;
  onAssault: () => void;
  onLeave: () => void;
}

export const CityGateModal: React.FC<CityGateModalProps> = ({ state, settlement, fee, hostile, onPay, onAssault, onLeave }) => {
  const owner = FACTIONS[state.settlements[settlement.id].owner];
  const affordable = canAfford(state, fee);

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div role="dialog" aria-modal="true" aria-labelledby="city-gate-title" className="parchment-panel w-full max-h-full overflow-y-auto max-w-md p-6 space-y-4">
        <div className="border-b border-[#8c704a] pb-2 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-[#7a5422]">
              {owner.name} · {settlement.difficulty}★ {settlement.tier}
            </div>
            <h3 id="city-gate-title" className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              The Gates of {settlement.name}
            </h3>
          </div>
          <div className="parchment-inset px-2.5 py-1 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422] shrink-0">
            <Coins className="w-3.5 h-3.5 text-[#c99636]" />
            <strong>{formatGold(state)}</strong>
          </div>
        </div>
        <p className="text-sm text-[#3b2c1d] leading-relaxed">
          {hostile
            ? `The gates are barred. ${owner.name} is at war with you because you conquered its land, and none of its settlements will let you in.`
            : `The guards stop your banner. Visitors from other kingdoms must pay ${fee}g to enter for the day. You can come and go until day ${state.day + 1}.`}
        </p>
        {!hostile && !affordable && <p className="text-xs font-bold text-[#9f2b1c]">You don't have enough gold to enter.</p>}
        <div className="flex flex-wrap gap-2 pt-2">
          {!hostile && (
            <button onClick={onPay} disabled={!affordable} className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer">
              Pay {fee}g and Enter
            </button>
          )}
          <button onClick={onLeave} className="btn-medieval px-4 py-2 text-xs cursor-pointer">
            Leave
          </button>
          <button onClick={onAssault} className="btn-crimson px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Swords className="w-3.5 h-3.5" />
            Assault Settlement
          </button>
        </div>
      </div>
    </div>
  );
};
