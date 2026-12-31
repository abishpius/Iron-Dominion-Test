import React from 'react';
import { getHealthBarColor } from '../game/systems/Bosses';
import { BattleHudSnapshot } from '../game/scenes/BattleScene';
import { TacticalCommand } from '../data/types';

export const COMMANDS: { id: TacticalCommand; label: string }[] = [
  { id: 'charge', label: 'Charge' },
  { id: 'hold', label: 'Hold' },
  { id: 'follow', label: 'Follow' },
  { id: 'protect_hero', label: 'Protect' },
  { id: 'cavalry_flank', label: 'Flank' },
  { id: 'archers_hold', label: 'Volley' },
];

export interface BattleHUDProps {
  snap: BattleHudSnapshot;
  onCastSkill: (slot: number) => void;
  onUseHpPotion: () => void;
  onUseEnPotion: () => void;
  onUseAntidote: () => void;
  onSwapWeapon: () => void;
  onToggleMount: () => void;
  onCommand: (cmd: TacticalCommand) => void;
  onDeployReserves: () => void;
  onTogglePause: () => void;
  onRetreat: () => void;
}

const cssColor = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

const Bar: React.FC<{ value: number; max: number; className: string; color: string }> = ({ value, max, className, color }) => (
  <div className={`${className} bg-[#120c08] border border-[#59442b] overflow-hidden`}>
    <div className="h-full transition-[width] duration-75" style={{ width: `${Math.min(100, (value / max) * 100)}%`, backgroundColor: color }} />
  </div>
);

export const HeroVitals: React.FC<{ snap: BattleHudSnapshot; className: string }> = ({ snap, className }) => (
  <div className={`pointer-events-auto timber-panel ${className}`}>
    <div className="flex items-center justify-between text-xs font-bold text-[#f5e6c5]" style={{ fontFamily: 'var(--font-display)' }}>
      <span>Hero</span>
      <span className="font-mono text-[11px] tabular-nums text-[#f0cb75]">
        {snap.heroHp} / {snap.heroMaxHp}
      </span>
    </div>
    <Bar value={snap.heroHp} max={snap.heroMaxHp} className="h-2.5" color="#b83226" />
    <Bar value={snap.heroEnergy} max={snap.heroMaxEnergy} className="h-2" color="#2f6eb5" />
    <Bar value={snap.heroStamina} max={snap.heroMaxStamina} className="h-1.5" color="#c99636" />
    {snap.buffs.length > 0 && (
      <div className="flex flex-wrap gap-1 pt-0.5">
        {snap.buffs.map((b) => (
          <span key={b.label} className="text-[10px] font-mono px-1 text-[#fff4dc]" style={{ backgroundColor: b.color }}>
            {b.label} {b.time}s
          </span>
        ))}
      </div>
    )}
  </div>
);

export const BattleStatus: React.FC<{ snap: BattleHudSnapshot; compact?: boolean }> = ({ snap, compact }) => (
  <>
    <div
      className={`timber-panel flex items-center font-bold ${compact ? 'px-2 py-1 gap-2.5 text-[11px]' : 'px-4 py-1.5 gap-4 text-xs'}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      <span className="text-[#69d682] font-mono tabular-nums whitespace-nowrap">
        Allies: {snap.alliesAlive}{snap.alliesReserves > 0 ? ` (+${snap.alliesReserves})` : ''}
      </span>
      {(!compact || snap.stageLabel) && (
        <span className="text-[#f0cb75] whitespace-nowrap">
          {compact ? snap.stageLabel : `${snap.battleTitle}${snap.stageLabel ? ` · ${snap.stageLabel}` : ''}`}
        </span>
      )}
      <span className="text-[#f27166] font-mono tabular-nums whitespace-nowrap">
        Foes: {snap.enemiesAlive}{snap.enemiesReserves > 0 ? ` (+${snap.enemiesReserves})` : ''}
      </span>
    </div>

    {snap.bosses.map((boss) => (
      <div key={boss.id} className={`timber-panel ${compact ? 'px-2 py-1 w-60' : 'px-3 py-1.5 w-80'}`}>
        <div className="flex justify-between gap-2 text-[11px] font-bold text-[#ffdf7a] mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          <span className="truncate">{boss.name}</span>
          <span className="font-mono shrink-0">
            {boss.maxHealthBars > 1 && <span className="mr-2">Bar {boss.maxHealthBars - boss.healthBars + 1}/{boss.maxHealthBars}</span>}
            {boss.hpPct}%
          </span>
        </div>
        {/* The next health bar shows behind the current one */}
        <div
          className={`${compact ? 'h-2' : 'h-2.5'} border border-[#9f2b1c] overflow-hidden`}
          style={{ backgroundColor: boss.healthBars > 1 ? cssColor(getHealthBarColor(boss.healthBars - 1)) : '#120c08' }}
        >
          <div className="h-full" style={{ width: `${boss.hpPct}%`, backgroundColor: cssColor(getHealthBarColor(boss.healthBars)) }} />
        </div>
      </div>
    ))}
  </>
);

export const PauseOverlay: React.FC<Pick<BattleHUDProps, 'snap' | 'onTogglePause' | 'onRetreat'>> = ({ snap, onTogglePause, onRetreat }) => (
  <div className="pointer-events-auto absolute inset-0 z-10 bg-black/55 flex items-center justify-center">
    <div className="parchment-panel p-6 text-center space-y-4 w-72">
      <h3 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
        Battle Paused
      </h3>
      <p className="text-xs text-[#5c462e]">
        Active weapon: {snap.activeWeaponName}
      </p>
      <div className="flex flex-col gap-2">
        <button onClick={onTogglePause} className="btn-gold py-2 text-sm font-bold cursor-pointer">
          Resume Battle
        </button>
        <button onClick={onRetreat} className="btn-crimson py-2 text-sm font-bold cursor-pointer">
          Retreat
        </button>
      </div>
    </div>
  </div>
);
