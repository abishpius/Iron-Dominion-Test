import React from 'react';
import {
  Map,
  User,
  Backpack,
  Sparkles,
  Users,
  ScrollText,
  Crown,
  Settings,
  Wrench,
  Save, Heart } from 'lucide-react';
import { getLivesLeft, MAX_LIVES } from '../game/systems/DifficultySystem';
import { ActiveTab, GameState } from '../data/types';
import { computeHeroStats } from '../game/systems/CharacterSystem';
import { getArmyCapacity, getUsedCapacity } from '../game/systems/ArmySystem';
import { SETTLEMENT_MAP } from '../data/settlements';
import { FACTIONS } from '../data/factions';

interface GameHUDProps {
  state: GameState;
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onOpenSaveModal: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  state,
  activeTab,
  onChangeTab,
  onOpenSaveModal,
}) => {
  const stats = computeHeroStats(state.hero);
  const usedCap = getUsedCapacity(state.army);
  const maxCap = getArmyCapacity(state);
  const livesLeft = getLivesLeft(state);
  const loc = state.currentSettlementId ? SETTLEMENT_MAP[state.currentSettlementId]?.name : 'Overworld';
  const unspentPts = state.hero.attributePoints + state.hero.proficiencyPoints + state.hero.skillPoints;
  const readyQuests = state.quests.filter((q) => q.status === 'ready').length;
  const fColor = FACTIONS[state.hero.faction]?.primaryColor || '#9f2b1c';

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; dot?: boolean }[] = [
    { id: 'world', label: 'World Map', icon: <Map className="w-3.5 h-3.5" /> },
    { id: 'character', label: 'Character', icon: <User className="w-3.5 h-3.5" />, dot: state.hero.attributePoints > 0 || state.hero.proficiencyPoints > 0 },
    { id: 'inventory', label: 'Inventory', icon: <Backpack className="w-3.5 h-3.5" /> },
    { id: 'skills', label: 'Skills', icon: <Sparkles className="w-3.5 h-3.5" />, dot: state.hero.skillPoints > 0 },
    { id: 'army', label: 'Army', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'quests', label: 'Quests', icon: <ScrollText className="w-3.5 h-3.5" />, dot: readyQuests > 0 },
    { id: 'kingdom', label: 'Kingdom', icon: <Crown className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="timber-panel border-t-0 border-l-0 border-r-0 px-3 py-2 short:py-1 flex items-center justify-between gap-3 short:gap-2 z-30 shrink-0">
      {/* Left: Hero Summary */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <div
          className="w-9 h-9 border-2 border-[#d4a64a] flex items-center justify-center font-bold text-sm text-[#fff4dc] shrink-0"
          style={{ backgroundColor: fColor, fontFamily: 'var(--font-display)' }}
          title={`${state.hero.name} · Level ${state.hero.level}`}
        >
          {state.hero.level}
        </div>
        <div className="min-w-0 hidden sm:block">
          <div className="flex items-center gap-2 text-xs font-bold text-[#f7ebd2] truncate" style={{ fontFamily: 'var(--font-display)' }}>
            <span className="truncate max-w-[120px]">{state.hero.name}</span>
            <span className="text-[#c99636] font-mono text-[11px] tabular-nums">{loc}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-20 h-2 bg-[#140e0a] border border-[#6e5233] overflow-hidden" title={`HP ${Math.round(state.hero.hp)}/${stats.maxHp}`}>
              <div className="h-full bg-[#b83226]" style={{ width: `${Math.min(100, (state.hero.hp / stats.maxHp) * 100)}%` }} />
            </div>
            <div className="w-16 h-2 short:hidden bg-[#140e0a] border border-[#6e5233] overflow-hidden" title={`EN ${Math.round(state.hero.energy)}/${stats.maxEnergy}`}>
              <div className="h-full bg-[#2f6eb5]" style={{ width: `${Math.min(100, (state.hero.energy / stats.maxEnergy) * 100)}%` }} />
            </div>
            <div className="w-14 h-1.5 short:hidden bg-[#140e0a] border border-[#5c452b] overflow-hidden" title={`XP ${state.hero.xp}/${state.hero.xpToNext}`}>
              <div className="h-full bg-[#d4a635]" style={{ width: `${Math.min(100, (state.hero.xp / state.hero.xpToNext) * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Center: Navigation Links */}
      <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        {navItems.map((it) => {
          const isActive = activeTab === it.id || (it.id === 'world' && activeTab === 'town');
          return (
            <button
              key={it.id}
              onClick={() => onChangeTab(it.id)}
              aria-label={it.label}
              title={it.label}
              className={`relative px-2.5 py-1.5 short:h-[36px] short:min-w-[33px] short:px-1.5 justify-center text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#9f2b1c] text-[#fff4dc] border-[#e0b25a]'
                  : 'bg-[#2b2017] text-[#e3d4b8] border-[#59442b] hover:border-[#b88b44] hover:text-[#fff4dc]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {it.icon}
              <span className={isActive ? undefined : 'short:hidden'}>{it.label}</span>
              {it.dot && <span className="text-[#ffd45c] font-bold text-[10px]">*</span>}
            </button>
          );
        })}
        {state.debug.enabled && (
          <button
            onClick={() => onChangeTab('debug')}
            className={`px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'debug'
                ? 'bg-[#4f326e] text-[#fff4dc] border-[#c492f0]'
                : 'bg-[#2a1f36] text-[#d8c4f0] border-[#664b85]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span className="short:hidden">Debug</span>
          </button>
        )}
      </nav>

      {/* Right: Economy & Save */}
      <div className="flex items-center gap-3 text-xs shrink-0">
        <div className="flex items-center gap-3 font-mono tabular-nums text-[#f0cb75]">
          {livesLeft !== null && (
            <span className="flex gap-0.5" role="img" aria-label={`${livesLeft} of ${MAX_LIVES} lives left`} title={`${livesLeft} of ${MAX_LIVES} lives left`}>
              {Array.from({ length: MAX_LIVES }, (_, i) => (
                <Heart key={i} className={`w-3.5 h-3.5 ${i < livesLeft ? 'fill-[#d1382e] text-[#d1382e]' : 'text-[#6e5233]'}`} />
              ))}
            </span>
          )}
          <span title="Gold" className="font-bold">{state.debug.infiniteGold ? '∞' : `${state.gold.toLocaleString()}g`}</span>
          <span className="hidden lg:inline text-[#b8c4cc]" title="Iron">{state.iron} Fe</span>
          <span className="hidden lg:inline text-[#b38be0]" title="Rune Crystals">{state.crystals} Cr</span>
          <span className="hidden lg:inline text-[#d9cbb0]" title="Army Capacity">{usedCap}/{maxCap}</span>
          <span className="hidden lg:inline text-[#b5a488]" title="Campaign Day">D{state.day}</span>
          {(state.newGamePlus ?? 0) > 0 && (
            <span className="px-1.5 py-0.5 bg-[#9b26b6] text-[#fff4dc] text-[10px] font-bold border border-[#f5c84c]" title="New Game+ Cycle">
              NG+{state.newGamePlus}
            </span>
          )}
        </div>
        {unspentPts > 0 && (
          <button
            onClick={() => onChangeTab(state.hero.skillPoints > 0 ? 'skills' : 'character')}
            className="btn-gold px-2 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            title="Unspent level-up points"
          >
            +{unspentPts} Pts
          </button>
        )}
        <button
          onClick={onOpenSaveModal}
          className="btn-medieval px-2.5 py-1.5 text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          title="Save / Load Game"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Save</span>
        </button>
      </div>
    </header>
  );
};
