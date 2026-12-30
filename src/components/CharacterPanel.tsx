import React from 'react';
import { getArmyCapacity } from '../game/systems/ArmySystem';
import { Plus } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { AttributeKey, GameState, WeaponType } from '../data/types';
import { WEAPON_TYPES } from '../data/characters';
import { FACTIONS } from '../data/factions';
import { computeHeroStats } from '../game/systems/CharacterSystem';

interface CharacterPanelProps {
  state: GameState;
  onAllocateAttr: (key: AttributeKey) => void;
  onAllocateProf: (wpn: WeaponType) => void;
  onSelectTitle: (title: string) => void;
}

const ATTR_INFO: { key: AttributeKey; label: string; color: string; desc: string }[] = [
  { key: 'strength', label: 'Strength', color: '#a83224', desc: 'Melee damage, heavy weapons, plate armor & shield block' },
  { key: 'dexterity', label: 'Dexterity', color: '#3f8048', desc: 'Attack speed, ranged damage, critical chance & dodge' },
  { key: 'constitution', label: 'Constitution', color: '#3b6ca8', desc: 'Max health, stamina & resistance to status effects' },
  { key: 'spirit', label: 'Spirit', color: '#6b438c', desc: 'Max energy, energy regeneration & skill potency' },
  { key: 'leadership', label: 'Leadership', color: '#b57b24', desc: 'Army capacity (+1.5 per point), morale & command auras' },
];

export const CharacterPanel: React.FC<CharacterPanelProps> = ({
  state,
  onAllocateAttr,
  onAllocateProf,
  onSelectTitle,
}) => {
  const h = state.hero;
  const stats = computeHeroStats(h);
  const fDef = FACTIONS[h.faction];

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8c704a] pb-4">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <div
              className="w-16 h-16 border-2 border-[#5e472d] flex items-center justify-center text-2xl font-bold text-[#fff4dc]"
              style={{ backgroundColor: fDef.primaryColor, fontFamily: 'var(--font-display)' }}
            >
              {h.level}
            </div>
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {h.name}
              </h2>
              <div className="text-xs text-[#59442b]">
                {h.activeTitle} · {fDef.name} · XP {h.xp.toLocaleString()} / {h.xpToNext.toLocaleString()}
              </div>
              <div className="w-56 h-2 bg-[#cbb994] border border-[#8c704a] mt-1.5 overflow-hidden">
                <div className="h-full bg-[#c99636]" style={{ width: `${Math.min(100, (h.xp / h.xpToNext) * 100)}%` }} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <div className="parchment-inset px-3 py-2 text-center">
              <div className="text-[#694c2c]">Attr Pts</div>
              <div className="text-lg font-bold text-[#9f2b1c]">{h.attributePoints}</div>
            </div>
            <div className="parchment-inset px-3 py-2 text-center">
              <div className="text-[#694c2c]">Prof Pts</div>
              <div className="text-lg font-bold text-[#2860a8]">{h.proficiencyPoints}</div>
            </div>
            <div className="parchment-inset px-3 py-2 text-center">
              <div className="text-[#694c2c]">Battles Won</div>
              <div className="text-lg font-bold">{h.battlesWon}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Attributes */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Primary Attributes
            </h3>
            <div className="space-y-2">
              {ATTR_INFO.map((a) => {
                const base = h.attributes[a.key];
                const total = stats.totalAttributes[a.key];
                const bonus = total - base;
                return (
                  <div key={a.key} className="parchment-inset p-3 flex items-center justify-between gap-3" title={a.desc}>
                    <div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: a.color }} />
                        {a.label}
                      </div>
                      <div className="text-[11px] text-[#5c462e]">{a.desc}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-sm tabular-nums">
                        {base}
                        {bonus > 0 && <span className="text-[#2e7d47]"> (+{bonus})</span>}
                      </span>
                      <button
                        onClick={() => onAllocateAttr(a.key)}
                        disabled={h.attributePoints <= 0}
                        className="btn-gold w-7 h-7 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        title={`Increase ${a.label}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {h.titles.length > 0 && (
              <div className="parchment-inset p-3 space-y-1.5">
                <div className="text-xs font-bold">Title</div>
                <select
                  value={h.activeTitle}
                  onChange={(e) => onSelectTitle(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-[#faf3e2] border border-[#8c704a]"
                >
                  {h.titles.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Derived Combat Stats */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Derived Statistics
            </h3>
            <div className="parchment-inset p-4 space-y-2 text-xs font-mono tabular-nums">
              {([
                ['Max Health', `${stats.maxHp}`],
                ['Max Energy', `${stats.maxEnergy} (+${stats.energyRegen}/s)`],
                ['Max Stamina', `${stats.maxStamina}`],
                ['Active Damage', `${stats.activeDamage}`],
                ['Melee Damage', `${stats.meleeDamage}`],
                ['Ranged Damage', `${stats.rangedDamage}`],
                ['Attack Speed', `${stats.attackSpeed.toFixed(2)} /s`],
                ['Armor', `${stats.armor} (${stats.physicalResistPct}% res)`],
                ['Armor Pen', `${Math.round(stats.armorPen * 100)}%`],
                ['Crit Chance', `${Math.round(stats.critChance * 100)}% (x${stats.critMultiplier.toFixed(2)})`],
                ['Block Chance', `${Math.round(stats.blockChance * 100)}%`],
                ['Dodge Chance', `${Math.round(stats.dodgeChance * 100)}%`],
                ['Move Speed', `${stats.moveSpeed} px/s`],
                ['Life Steal', `${Math.round(stats.lifesteal * 100)}%`],
                ['Army Capacity', getArmyCapacity(state) < stats.armyCapacity ? `${getArmyCapacity(state)} (Maximum)` : `${stats.armyCapacity}`],
                ['Total Kills', `${h.kills}`],
              ] as const).map(([label, value]) => (
                <div key={label} className="flex justify-between border-b border-[#d0be97] pb-1 last:border-0">
                  <span className="text-[#59442b]">{label}</span>
                  <span className="font-bold text-[#291e14]">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Weapon Proficiencies */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Weapon Proficiencies
              </h3>
              <span className="text-xs font-mono text-[#2860a8]">{h.proficiencyPoints} pts</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 max-h-[430px] overflow-y-auto pr-1">
              {WEAPON_TYPES.map((wt) => {
                const val = h.proficiencies[wt.id] ?? 0;
                return (
                  <div key={wt.id} className="parchment-inset px-3 py-2 flex items-center gap-2 text-xs">
                    <span className="w-24 font-semibold truncate">{wt.label}</span>
                    <div className="flex-1 h-2 bg-[#cbb994] border border-[#8c704a] overflow-hidden">
                      <div className="h-full bg-[#2c5d8a]" style={{ width: `${val}%` }} />
                    </div>
                    <span className="w-8 text-right font-mono font-bold tabular-nums">{val}</span>
                    <button
                      onClick={() => onAllocateProf(wt.id)}
                      disabled={h.proficiencyPoints <= 0 || val >= 100}
                      className="btn-medieval w-6 h-6 flex items-center justify-center cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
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
