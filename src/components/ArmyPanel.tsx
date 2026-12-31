import React from 'react';
import { ArrowUpCircle, Coins, Trash2 } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { FormationPreset, FormationZone, GameState } from '../data/types';
import { UNITS } from '../data/units';
import {
  canFitPromotion,
  getArmyCapacity,
  getUsedCapacity,
} from '../game/systems/ArmySystem';
import { canAfford, formatGold } from '../game/systems/EconomySystem';
import { getNgPlusTroopCostMult } from '../game/systems/ConquestSystem';

interface ArmyPanelProps {
  state: GameState;
  onApplyPreset: (preset: FormationPreset) => void;
  onChangeZone: (stackId: string, zone: FormationZone) => void;
  onPromoteStack: (stackId: string, targetUnitId: string) => void;
  onDismissStack: (stackId: string) => void;
}

const PRESETS: { id: FormationPreset; label: string }[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'shield_wall', label: 'Shield Wall' },
  { id: 'infantry_assault', label: 'Infantry Assault' },
  { id: 'cavalry_charge', label: 'Cavalry Charge' },
  { id: 'archer_protection', label: 'Archer Guard' },
  { id: 'anti_cavalry', label: 'Anti-Cavalry' },
  { id: 'skirmish', label: 'Skirmish' },
];

const ZONES: { id: FormationZone; label: string }[] = [
  { id: 'left_flank', label: 'Left Flank' },
  { id: 'front', label: 'Front Line' },
  { id: 'second', label: 'Second Line' },
  { id: 'ranged', label: 'Ranged Line' },
  { id: 'right_flank', label: 'Right Flank' },
  { id: 'reserve', label: 'Reserve' },
];

export const ArmyPanel: React.FC<ArmyPanelProps> = ({
  state,
  onApplyPreset,
  onChangeZone,
  onPromoteStack,
  onDismissStack,
}) => {
  const used = getUsedCapacity(state.army);
  const cap = getArmyCapacity(state);

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8c704a] pb-4">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Army &amp; Formation
              </h2>
              <p className="text-xs text-[#59442b]">
                Mix elite soldiers from every conquered realm · Surviving troops earn veterancy
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
            {(state.newGamePlus ?? 0) > 0 && (
              <div className="parchment-inset px-3 py-2 text-[#7a2e8c] font-bold">
                NG+{state.newGamePlus}
              </div>
            )}
            <div className="parchment-inset px-3 py-2 flex items-center gap-1.5 text-[#7a5422]">
              <Coins className="w-3.5 h-3.5 text-[#c99636]" />
              <span>Gold: <strong>{formatGold(state)}</strong></span>
            </div>
            <div className="parchment-inset px-3 py-2">
              Capacity: <strong>{used} / {cap}</strong>
            </div>
          </div>
        </div>

        {/* Formation Presets */}
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Formation Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => onApplyPreset(p.id)}
                className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                  state.formationPreset === p.id
                    ? 'bg-[#9f2b1c] text-[#fff4dc] border-[#f0cb75]'
                    : 'bg-[#ebe0c4] text-[#291e14] border-[#967e57] hover:bg-[#e0cfa8]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Battlefield Formation Board */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {ZONES.map((z) => {
            const stacks = state.army.filter((s) => s.zone === z.id);
            return (
              <div
                key={z.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const sid = e.dataTransfer.getData('text/plain');
                  if (sid) onChangeZone(sid, z.id);
                }}
                className="parchment-inset p-2.5 min-h-[120px] flex flex-col gap-1.5"
              >
                <div className="text-[11px] font-bold text-[#4a3824] border-b border-[#c2ae86] pb-1" style={{ fontFamily: 'var(--font-display)' }}>
                  {z.label}
                </div>
                {stacks.length === 0 ? (
                  <div className="text-[10px] text-[#8a7558] italic pt-2 pointer-coarse:hidden">Drop stack here</div>
                ) : (
                  stacks.map((s) => {
                    const u = UNITS[s.unitId];
                    return (
                      <div
                        key={s.stackId}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', s.stackId)}
                        className="p-1.5 bg-[#f7eed9] border border-[#8c704a] text-[11px] cursor-grab"
                      >
                        <div className="font-bold truncate">{s.count}× {u?.name ?? s.unitId}</div>
                        <div className="text-[10px] text-[#694c2c] font-mono">{s.rank}</div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>

        {/* Roster & Promotions */}
        <div className="space-y-2">
          <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Troop Roster &amp; Promotions
          </h3>
          {state.army.length === 0 ? (
            <div className="parchment-inset p-4 text-xs text-[#59442b]">
              Your banner has no soldiers yet. Recruit at the Barracks of your home or conquered settlements, or hire mercenaries in any Tavern.
            </div>
          ) : (
            <div className="space-y-2">
              {state.army.map((s) => {
                const u = UNITS[s.unitId];
                const promos = u?.promotesTo || [];
                const promoCost = state.debug.freeRecruitment
                  ? 0
                  : Math.round((u?.promotionCost ?? 150) * getNgPlusTroopCostMult(state.newGamePlus ?? 0));
                return (
                  <div key={s.stackId} className="parchment-inset p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-3.5 h-3.5 border border-black/30 shrink-0" style={{ backgroundColor: u?.primaryColor }} />
                      <div>
                        <div className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>
                          {s.count}× {u?.name ?? s.unitId} · <span className="text-[#9f2b1c]">{s.rank}</span>
                        </div>
                        <div className="font-mono text-[11px] text-[#59442b]">
                          HP {u?.maxHp} · DMG {u?.damage} · ARM {u?.armor} · XP {s.xp}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={s.zone}
                        onChange={(e) => onChangeZone(s.stackId, e.target.value as FormationZone)}
                        className="px-2 py-1 text-[11px] bg-[#faf3e2] border border-[#8c704a]"
                      >
                        {ZONES.map((z) => (
                          <option key={z.id} value={z.id}>{z.label}</option>
                        ))}
                      </select>
                      {promos.map((targetId) => {
                        const tDef = UNITS[targetId];
                        if (!tDef) return null;
                        return (
                          <button
                            key={targetId}
                            onClick={() => onPromoteStack(s.stackId, targetId)}
                            disabled={!canAfford(state, promoCost) || !canFitPromotion(state, s.unitId, targetId)}
                            className="btn-gold px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowUpCircle className="w-3 h-3" />
                            Promote → {tDef.name} ({promoCost}g)
                          </button>
                        );
                      })}
                      <button
                        onClick={() => onDismissStack(s.stackId)}
                        className="btn-medieval p-1.5 cursor-pointer"
                        title="Dismiss stack"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#d9786c]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
