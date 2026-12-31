import React from 'react';
import { Crown, RotateCcw, Flame, Compass } from 'lucide-react';
import { GameState } from '../data/types';
import { FACTIONS } from '../data/factions';
import { SETTLEMENTS } from '../data/settlements';
import { getNgPlusEnemyMult, getNgPlusTroopCostMult } from '../game/systems/ConquestSystem';

interface VictoryModalProps {
  state: GameState;
  onStartNewGamePlus: () => void;
  onRestartCampaign: () => void;
  onKeepExploring: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  state,
  onStartNewGamePlus,
  onRestartCampaign,
  onKeepExploring,
}) => {
  const currentCycle = state.newGamePlus ?? 0;
  const nextCycle = currentCycle + 1;
  const nextEnemyPct = Math.round((getNgPlusEnemyMult(nextCycle) - 1) * 100);
  const nextTroopCostPct = Math.round((getNgPlusTroopCostMult(nextCycle) - 1) * 100);
  const fDef = FACTIONS[state.hero.faction];

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 short:p-1.5">
      <div className="parchment-panel w-full max-h-full overflow-y-auto max-w-xl p-6 space-y-5 border-2 border-[#c99636]">
        <div className="text-center space-y-2 border-b border-[#8c704a] pb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#9b26b6] border-2 border-[#f5c84c] mx-auto">
            <Crown className="w-6 h-6 text-[#f5c84c]" />
          </div>
          <div className="text-xs font-mono tracking-wider uppercase text-[#7a2e8c] font-bold">
            {currentCycle > 0 ? `New Game+${currentCycle} Complete` : 'Total Conquest Achieved'}
          </div>
          <h2 className="text-3xl font-bold text-[#291e14]" style={{ fontFamily: 'var(--font-display)' }}>
            Realm Conquered!
          </h2>
          <p className="text-sm text-[#4a3824]">
            All {SETTLEMENTS.length} territories—every kingdom, fortress, outlaw camp, and free settlement—now fly your banner.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs tabular-nums">
          <div className="parchment-inset p-2.5">
            <div className="text-[10px] text-[#694c2c]">Hero</div>
            <div className="font-bold text-sm truncate">{state.hero.name}</div>
            <div className="text-[10px] text-[#5c462e]">Lvl {state.hero.level} · {fDef?.shortName}</div>
          </div>
          <div className="parchment-inset p-2.5">
            <div className="text-[10px] text-[#694c2c]">Campaign Day</div>
            <div className="font-bold text-lg">{state.day}</div>
          </div>
          <div className="parchment-inset p-2.5">
            <div className="text-[10px] text-[#694c2c]">Battles Won</div>
            <div className="font-bold text-lg">{state.hero.battlesWon}</div>
          </div>
          <div className="parchment-inset p-2.5">
            <div className="text-[10px] text-[#694c2c]">Foes Defeated</div>
            <div className="font-bold text-lg">{state.hero.kills}</div>
          </div>
        </div>

        <div className="parchment-inset p-3.5 text-xs space-y-1 border border-[#9b26b6]/50">
          <div className="font-bold text-[#6d1f7f] flex items-center gap-1.5" style={{ fontFamily: 'var(--font-display)' }}>
            <Flame className="w-3.5 h-3.5" />
            New Game+{nextCycle} Scaling Preview
          </div>
          <p className="text-[#3b2c1d]">
            Keep your hero level, skills, gear, inventory, runes, gold, and army. All {SETTLEMENTS.length} territories reset to their original rulers with tougher garrisons.
          </p>
          <div className="font-mono text-[11px] text-[#5c462e] flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
            <span>Enemy HP &amp; Damage: <strong>+{nextEnemyPct}%</strong></span>
            <span>Troop Costs: <strong>+{nextTroopCostPct}%</strong></span>
            <span>Garrison Size: <strong>+{nextCycle * 20}%</strong></span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            onClick={onStartNewGamePlus}
            className="btn-gold px-5 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Flame className="w-4 h-4" />
            Start New Game+{nextCycle}
          </button>
          <button
            onClick={onRestartCampaign}
            className="btn-crimson px-4 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Campaign
          </button>
          <button
            onClick={onKeepExploring}
            className="btn-medieval px-4 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            Keep Exploring
          </button>
        </div>
      </div>
    </div>
  );
};
