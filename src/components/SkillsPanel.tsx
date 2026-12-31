import React, { useState } from 'react';
import { Coins, RefreshCw } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { HERO_ARCHETYPES } from '../data/characters';
import { GameState, SkillTreeId } from '../data/types';
import { SKILL_TREES, SKILLS, SKILL_LIST } from '../data/skills';
import { checkSkillRequirements } from '../game/systems/ProgressionSystem';
import { canAfford, formatGold } from '../game/systems/EconomySystem';

interface SkillsPanelProps {
  state: GameState;
  onUpgradeSkill: (skillId: string) => void;
  onAssignActiveSlot: (slotIdx: number, skillId: string) => void;
  onResetSkills: () => void;
}

export const SkillsPanel: React.FC<SkillsPanelProps> = ({
  state,
  onUpgradeSkill,
  onAssignActiveSlot,
  onResetSkills,
}) => {
  const h = state.hero;
  const [tree, setTree] = useState<SkillTreeId>(
    () => HERO_ARCHETYPES.find((a) => a.id === h.archetypeId)?.mainSkillTree ?? 'warrior'
  );
  const treeSkills = SKILL_LIST.filter((s) => s.tree === tree).sort((a, b) => a.row - b.row || a.col - b.col);
  const learnedActive = SKILL_LIST.filter((s) => s.kind === 'active' && (h.skills[s.id] ?? 0) > 0);
  const resetCost = 250;

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8c704a] pb-4">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Skill Trees &amp; Combat Hotbar
              </h2>
              <p className="text-xs text-[#59442b]">
                Six interconnected disciplines · Mix freely for hybrid builds
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="parchment-inset px-3 py-1.5 text-xs font-mono tabular-nums flex items-center gap-1.5 text-[#7a5422]">
              <Coins className="w-3.5 h-3.5 text-[#c99636]" />
              <span>Gold: <strong>{formatGold(state)}</strong></span>
            </div>
            <div className="parchment-inset px-3 py-1.5 text-xs font-mono">
              Ability Points: <strong className="text-[#9f2b1c] text-sm">{h.skillPoints}</strong>
            </div>
            <button
              onClick={onResetSkills}
              disabled={!canAfford(state, resetCost)}
              className="btn-medieval px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Skills ({resetCost}g)
            </button>
          </div>
        </div>

        {/* Hotbar Assignment */}
        <div className="parchment-inset p-3 space-y-2">
          <div className="text-xs font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Assigned Combat Slots<span className="pointer-coarse:hidden"> (Keys 1–6)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {h.activeAbilitySlots.map((skId, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-[10px] font-mono text-[#694c2c]">Slot {idx + 1}</div>
                <select
                  value={skId ?? ''}
                  onChange={(e) => onAssignActiveSlot(idx, e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-[#faf3e2] border border-[#8c704a]"
                >
                  <option value="">— Empty —</option>
                  {learnedActive.map((sk) => (
                    <option key={sk.id} value={sk.id}>
                      {sk.name} (R{h.skills[sk.id]})
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Tree Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {SKILL_TREES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTree(t.id)}
              className={`px-3.5 py-2 text-xs font-bold border cursor-pointer ${
                tree === t.id
                  ? 'bg-[#2e2217] text-[#f5e6c5] border-[#c99636]'
                  : 'bg-[#ebe0c4] text-[#291e14] border-[#967e57] hover:bg-[#dfd0a9]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {treeSkills.map((sk) => {
            const rank = h.skills[sk.id] ?? 0;
            const check = checkSkillRequirements(h, sk);
            const reqName = sk.reqSkill ? SKILLS[sk.reqSkill]?.name : undefined;
            return (
              <div key={sk.id} className="parchment-inset p-4 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                      <span className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: sk.color }} />
                      {sk.name}
                    </div>
                    <span className="text-xs font-mono font-bold">
                      {rank} / {sk.maxRank} · {sk.kind === 'active' ? `${sk.energyCost} EN / ${sk.cooldown}s` : 'Passive'}
                    </span>
                  </div>
                  <p className="text-xs text-[#3b2c1d]">{sk.description}</p>
                  <div className="text-[11px] text-[#2e6b3f] font-semibold">{sk.effectPerRank}</div>
                  {reqName && (
                    <div className="text-[10px] text-[#6e5233]">Prerequisite: {reqName}</div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#cbb994]">
                  <span className="text-[11px] text-[#9f2b1c]">{!check.ok && rank < sk.maxRank ? check.reason : ''}</span>
                  <button
                    onClick={() => onUpgradeSkill(sk.id)}
                    disabled={!check.ok || h.skillPoints <= 0}
                    className="btn-gold px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    {rank >= sk.maxRank ? 'Maxed' : rank === 0 ? 'Learn' : 'Upgrade'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
