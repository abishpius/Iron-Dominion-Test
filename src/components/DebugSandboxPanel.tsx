import React, { useState } from 'react';
import { Swords, Wrench } from 'lucide-react';
import { WorldMapButton } from './WorldMapButton';
import { BattleConfig, DebugSettings, GameState } from '../data/types';
import { ALL_ITEMS_LIST } from '../data/items';
import { UNIT_LIST } from '../data/units';
import { SETTLEMENTS } from '../data/settlements';
import { RUNE_LIST } from '../data/runes';

interface DebugSandboxPanelProps {
  state: GameState;
  onPatchDebug: (patch: Partial<DebugSettings>) => void;
  onAddGold: (amt: number) => void;
  onAddMaterials: () => void;
  onSetHeroLevel: (lvl: number) => void;
  onMaxHero: () => void;
  onFullHeal: () => void;
  onSpawnItem: (templateId: string) => void;
  onSpawnAllRunes: () => void;
  onMaxRefinement: () => void;
  onAddArmyUnit: (unitId: string, qty: number) => void;
  onPromoteAllArmy: () => void;
  onTeleport: (settlementId: string) => void;
  onConquerSettlement: (settlementId: string) => void;
  onForceEncounter: () => void;
  onLaunchSandbox: (cfg: BattleConfig) => void;
}

const SANDBOX_PRESETS: { label: string; cfg: () => BattleConfig }[] = [
  {
    label: 'Hero vs 10 Bandits',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: Hero vs 10 Bandits', battleType: 'sandbox', biome: 'grass',
      difficulty: 2, enemyFaction: 'bandits', enemyName: 'Bandit Gang',
      enemyUnits: [{ unitId: 'bandit_thug', count: 7 }, { unitId: 'bandit_archer', count: 3 }],
      alliedUnitsOverride: [], isSandbox: true,
    }),
  },
  {
    label: '20 Infantry vs 20 Infantry',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: 20v20 Infantry Clash', battleType: 'sandbox', biome: 'grass',
      difficulty: 3, enemyFaction: 'northern', enemyName: 'Northern Warband',
      enemyUnits: [{ unitId: 'nor_raider', count: 14 }, { unitId: 'nor_skirmisher', count: 6 }],
      alliedUnitsOverride: [
        { stackId: 'sbx_a1', unitId: 'aur_footman', count: 14, xp: 100, rank: 'Trained', zone: 'front' },
        { stackId: 'sbx_a2', unitId: 'aur_spearman', count: 6, xp: 100, rank: 'Trained', zone: 'second' },
      ],
      isSandbox: true,
    }),
  },
  {
    label: 'Heavy Cavalry vs Pikemen',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: Knights vs Pikemen', battleType: 'sandbox', biome: 'steppe',
      difficulty: 4, enemyFaction: 'merchant', enemyName: 'Civic Pike Wall',
      enemyUnits: [{ unitId: 'mer_guard_pikeman', count: 16 }],
      alliedUnitsOverride: [
        { stackId: 'sbx_c1', unitId: 'aur_royal_knight', count: 12, xp: 200, rank: 'Veteran', zone: 'front' },
      ],
      isSandbox: true,
    }),
  },
  {
    label: 'Archers vs Shield Infantry',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: Yumi vs Shield Wall', battleType: 'sandbox', biome: 'bamboo',
      difficulty: 4, enemyFaction: 'aurellian', enemyName: 'Iron Guard Wall',
      enemyUnits: [{ unitId: 'aur_iron_guard', count: 14 }],
      alliedUnitsOverride: [
        { stackId: 'sbx_r1', unitId: 'sho_master_yumi', count: 16, xp: 180, rank: 'Experienced', zone: 'ranged' },
      ],
      isSandbox: true,
    }),
  },
  {
    label: '50 vs 50 Combined Arms',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: 50 vs 50 Grand Battle', battleType: 'sandbox', biome: 'desert',
      difficulty: 5, enemyFaction: 'sunfire', enemyName: 'Sultanate Host',
      enemyUnits: [
        { unitId: 'sun_guardian', count: 18 },
        { unitId: 'sun_dervish', count: 12 },
        { unitId: 'sun_camel_archer', count: 10 },
        { unitId: 'sun_mamluk', count: 10 },
      ],
      alliedUnitsOverride: [
        { stackId: 'sbx_50_1', unitId: 'aur_iron_guard', count: 18, xp: 320, rank: 'Veteran', zone: 'front' },
        { stackId: 'sbx_50_2', unitId: 'sho_samurai', count: 12, xp: 320, rank: 'Veteran', zone: 'second' },
        { stackId: 'sbx_50_3', unitId: 'mer_master_arbalester', count: 10, xp: 320, rank: 'Veteran', zone: 'ranged' },
        { stackId: 'sbx_50_4', unitId: 'ste_khan_lancer', count: 10, xp: 320, rank: 'Veteran', zone: 'left_flank' },
      ],
      isSandbox: true, maxActivePerSide: 60,
    }),
  },
  {
    label: 'Capital Siege',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: Capital Siege', battleType: 'siege', biome: 'snow',
      difficulty: 6, enemyFaction: 'northern', enemyName: 'Winterhold Guard',
      enemyUnits: [{ unitId: 'nor_huscarl', count: 16 }, { unitId: 'nor_wolf_berserker', count: 10 }],
      championUnitId: 'champ_white_wolf',
      alliedUnitsOverride: [
        { stackId: 'sbx_sg1', unitId: 'aur_paladin', count: 16, xp: 560, rank: 'Elite', zone: 'front' },
        { stackId: 'sbx_sg2', unitId: 'aur_royal_crossbowman', count: 10, xp: 320, rank: 'Veteran', zone: 'ranged' },
      ],
      isSandbox: true, stageIndex: 1, totalStages: 1,
    }),
  },
  {
    label: 'Hero vs Legendary Champion',
    cfg: () => ({
      id: `sbx_${Date.now()}`, title: 'Sandbox: Champion Duel', battleType: 'arena_duel', biome: 'grass',
      difficulty: 6, enemyFaction: 'aurellian', enemyName: 'The Iron Monarch',
      enemyUnits: [], championUnitId: 'champ_iron_monarch', alliedUnitsOverride: [], isSandbox: true,
    }),
  },
];

export const DebugSandboxPanel: React.FC<DebugSandboxPanelProps> = (props) => {
  const { state } = props;
  const dbg = state.debug;
  const [itemId, setItemId] = useState(ALL_ITEMS_LIST[0].templateId);
  const [unitId, setUnitId] = useState('aur_royal_knight');
  const [unitQty, setUnitQty] = useState(5);
  const [targetTown, setTargetTown] = useState(SETTLEMENTS[0].id);
  const [levelInput, setLevelInput] = useState(state.hero.level);

  const toggle = (key: keyof DebugSettings, label: string) => (
    <label className="flex items-center gap-2 cursor-pointer text-xs">
      <input
        type="checkbox"
        checked={Boolean(dbg[key])}
        onChange={(e) => props.onPatchDebug({ [key]: e.target.checked })}
      />
      <span>{label}</span>
    </label>
  );

  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#1b1420]">
      <div className="parchment-panel max-w-6xl mx-auto p-6 space-y-6">
        <div className="border-b border-[#8c704a] pb-3 flex items-center gap-2">
          <WorldMapButton />
          <Wrench className="w-5 h-5 text-[#5a2f78]" />
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Debug &amp; Battle Sandbox
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Economy */}
          <div className="parchment-inset p-3 space-y-2 text-xs">
            <h3 className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Economy</h3>
            <div className="flex flex-wrap gap-1">
              {[1000, 10000, 100000].map((g) => (
                <button key={g} onClick={() => props.onAddGold(g)} className="btn-gold px-2 py-1 text-[11px] cursor-pointer">
                  +{g.toLocaleString()}g
                </button>
              ))}
              <button onClick={props.onAddMaterials} className="btn-medieval px-2 py-1 text-[11px] cursor-pointer">
                +50 Fe / +25 Cr
              </button>
            </div>
            {toggle('infiniteGold', 'Infinite Gold')}
            {toggle('freePurchases', 'Free Purchases')}
            {toggle('unlockAllShop', 'Unlock All Shop Stock')}
          </div>

          {/* Character */}
          <div className="parchment-inset p-3 space-y-2 text-xs">
            <h3 className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Character</h3>
            <div className="flex gap-1 items-center">
              <input
                type="number"
                min={1}
                max={100}
                value={levelInput}
                onChange={(e) => setLevelInput(Number(e.target.value))}
                className="w-16 px-2 py-1 bg-[#faf3e2] border border-[#8c704a]"
              />
              <button onClick={() => props.onSetHeroLevel(levelInput)} className="btn-medieval px-2 py-1 text-[11px] cursor-pointer">
                Set Lvl
              </button>
              <button onClick={props.onFullHeal} className="btn-gold px-2 py-1 text-[11px] cursor-pointer">
                Heal
              </button>
            </div>
            <button onClick={props.onMaxHero} className="btn-crimson w-full py-1 text-[11px] font-bold cursor-pointer">
              Max Attrs, Profs &amp; Skills
            </button>
            {toggle('godMode', 'God Mode')}
            {toggle('unlimitedEnergy', 'Unlimited Energy')}
            {toggle('unlimitedStamina', 'Unlimited Stamina')}
            {toggle('noCooldowns', 'No Ability Cooldowns')}
            <div className="flex items-center justify-between pt-1">
              <span>Dmg Mult: {dbg.damageMultiplier}x</span>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={dbg.damageMultiplier}
                onChange={(e) => props.onPatchDebug({ damageMultiplier: Number(e.target.value) })}
                className="w-24"
              />
            </div>
          </div>

          {/* Equipment & Runes */}
          <div className="parchment-inset p-3 space-y-2 text-xs">
            <h3 className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Equipment &amp; Runes</h3>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="w-full px-2 py-1 bg-[#faf3e2] border border-[#8c704a]"
            >
              {ALL_ITEMS_LIST.map((i) => (
                <option key={i.templateId} value={i.templateId}>
                  [{i.rarity[0].toUpperCase()}] {i.name}
                </option>
              ))}
            </select>
            <button onClick={() => props.onSpawnItem(itemId)} className="btn-gold w-full py-1 text-[11px] font-bold cursor-pointer">
              Spawn Item to Pack
            </button>
            <button onClick={props.onSpawnAllRunes} className="btn-medieval w-full py-1 text-[11px] cursor-pointer">
              +3 of Every Rune ({RUNE_LIST.length})
            </button>
            <button onClick={props.onMaxRefinement} className="btn-crimson w-full py-1 text-[11px] cursor-pointer">
              Refine Equipped to +10
            </button>
          </div>

          {/* Army & World */}
          <div className="parchment-inset p-3 space-y-2 text-xs">
            <h3 className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>Army &amp; World</h3>
            <select
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="w-full px-2 py-1 bg-[#faf3e2] border border-[#8c704a]"
            >
              {UNIT_LIST.filter((u) => !u.id.startsWith('champ_')).map((u) => (
                <option key={u.id} value={u.id}>
                  T{u.tier} {u.name}
                </option>
              ))}
            </select>
            <div className="flex gap-1">
              <input
                type="number"
                min={1}
                max={50}
                value={unitQty}
                onChange={(e) => setUnitQty(Number(e.target.value))}
                className="w-16 px-2 py-1 bg-[#faf3e2] border border-[#8c704a]"
              />
              <button onClick={() => props.onAddArmyUnit(unitId, unitQty)} className="btn-gold flex-1 py-1 text-[11px] cursor-pointer">
                Add Troops
              </button>
            </div>
            <button onClick={props.onPromoteAllArmy} className="btn-medieval w-full py-1 text-[11px] cursor-pointer">
              Max Troop Veterancy
            </button>
            {toggle('unlimitedArmyCap', 'Unlimited Capacity')}
            {toggle('freeRecruitment', 'Free Recruitment')}
            {toggle('invulnerableArmy', 'Invulnerable Army')}
            {toggle('keepCasualties', 'Restore Casualties')}
            {toggle('disableEncounters', 'Disable Encounters')}
          </div>
        </div>

        {/* World Jump & Conquest */}
        <div className="parchment-inset p-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold mr-2" style={{ fontFamily: 'var(--font-display)' }}>Settlement Tool:</span>
          <select
            value={targetTown}
            onChange={(e) => setTargetTown(e.target.value)}
            className="px-2 py-1.5 bg-[#faf3e2] border border-[#8c704a]"
          >
            {SETTLEMENTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.difficulty}★ · {state.settlements[s.id]?.owner})
              </option>
            ))}
          </select>
          <button onClick={() => props.onTeleport(targetTown)} className="btn-medieval px-3 py-1.5 cursor-pointer">
            Teleport Here
          </button>
          <button onClick={() => props.onConquerSettlement(targetTown)} className="btn-gold px-3 py-1.5 font-bold cursor-pointer">
            Instant Conquer
          </button>
          <button onClick={props.onForceEncounter} className="btn-crimson px-3 py-1.5 font-bold cursor-pointer">
            Force Encounter
          </button>
        </div>

        {/* Dedicated Battle Sandbox */}
        <div className="space-y-2">
          <h3 className="text-base font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
            <Swords className="w-4 h-4 text-[#9f2b1c]" />
            Battle Sandbox Presets (Does not affect campaign)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SANDBOX_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => props.onLaunchSandbox(p.cfg())}
                className="btn-crimson px-3 py-3 text-xs font-bold cursor-pointer text-center"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
