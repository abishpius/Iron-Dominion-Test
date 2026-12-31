import React from 'react';
import { Pause, Play, RefreshCw, Shield, Swords, Flag } from 'lucide-react';
import { SKILLS } from '../data/skills';
import { BattleHUDProps, BattleStatus, COMMANDS, HeroVitals, PauseOverlay } from './BattleHudParts';

export const BattleHUD: React.FC<BattleHUDProps> = ({
  snap,
  onCastSkill,
  onUseHpPotion,
  onUseEnPotion,
  onUseAntidote,
  onSwapWeapon,
  onToggleMount,
  onCommand,
  onDeployReserves,
  onTogglePause,
  onRetreat,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 z-20">
      {/* Top Bar: Battle counters + Champion HP + Pause */}
      <div className="flex items-start justify-between gap-3">
        <HeroVitals snap={snap} className="px-3 py-2 w-60 space-y-1.5" />

        <div className="flex flex-col items-center gap-1.5">
          <BattleStatus snap={snap} />
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onTogglePause}
            className="btn-medieval px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {snap.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {snap.paused ? 'Resume' : 'Pause'}
          </button>
          <button
            onClick={onRetreat}
            className="btn-crimson px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            Retreat
          </button>
        </div>
      </div>

      {/* Bottom Bar: Ability Hotbar + Potions + Tactical Commands */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        {/* Skills 1-6 & Potions */}
        <div className="pointer-events-auto timber-panel p-2 flex items-center gap-1.5">
          {snap.activeSkills.map((skId, idx) => {
            const sk = skId ? SKILLS[skId] : null;
            const cd = snap.cooldowns[idx] ?? 0;
            return (
              <button
                key={idx}
                onClick={() => onCastSkill(idx)}
                disabled={!sk || cd > 0}
                title={sk ? `${sk.name} (${sk.energyCost} EN, ${sk.cooldown}s CD) — ${sk.description}` : 'Empty Slot'}
                className="relative w-14 h-14 border border-[#8f6e3f] bg-[#241a12] hover:border-[#f0cb75] flex flex-col items-center justify-center p-1 cursor-pointer disabled:opacity-60"
                style={sk ? { backgroundColor: `${sk.color}38` } : undefined}
              >
                <span className="absolute top-0.5 left-1 text-[10px] font-mono text-[#f0cb75]">{idx + 1}</span>
                {sk ? (
                  <span className="text-[10px] leading-tight text-center font-bold text-[#fff4dc]" style={{ fontFamily: 'var(--font-display)' }}>
                    {sk.name.split(' ')[0]}
                  </span>
                ) : (
                  <span className="text-[10px] text-[#7a6850]">—</span>
                )}
                {cd > 0 && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center font-mono text-sm font-bold text-[#ffdf7a]">
                    {cd.toFixed(0)}
                  </div>
                )}
              </button>
            );
          })}

          <div className="w-px h-10 bg-[#5c452b] mx-1" />

          <button
            onClick={onUseHpPotion}
            className="w-12 h-14 border border-[#9e3a32] bg-[#4a1814] hover:brightness-110 flex flex-col items-center justify-center cursor-pointer"
            title="Health Potion (Z)"
          >
            <span className="text-[9px] font-mono text-[#f0cb75]">Z</span>
            <span className="text-[10px] font-bold text-[#ffbab3]">HP</span>
            <span className="text-xs font-mono font-bold text-white">{snap.healthPotions}</span>
          </button>
          <button
            onClick={onUseEnPotion}
            className="w-12 h-14 border border-[#366b9e] bg-[#162d47] hover:brightness-110 flex flex-col items-center justify-center cursor-pointer"
            title="Spirit Elixir (X)"
          >
            <span className="text-[9px] font-mono text-[#f0cb75]">X</span>
            <span className="text-[10px] font-bold text-[#b8dbff]">EN</span>
            <span className="text-xs font-mono font-bold text-white">{snap.energyPotions}</span>
          </button>
          {snap.antidotes > 0 && (
            <button
              onClick={onUseAntidote}
              className="w-12 h-14 border border-[#3b8a42] bg-[#16361b] hover:brightness-110 flex flex-col items-center justify-center cursor-pointer"
              title="Antidote (C)"
            >
              <span className="text-[9px] font-mono text-[#f0cb75]">C</span>
              <span className="text-[10px] font-bold text-[#b8f0c0]">Cure</span>
              <span className="text-xs font-mono font-bold text-white">{snap.antidotes}</span>
            </button>
          )}
          <button
            onClick={onSwapWeapon}
            className="h-14 px-2 border border-[#7d623c] bg-[#2a1f16] hover:border-[#f0cb75] flex flex-col items-center justify-center cursor-pointer text-[#f5e6c5]"
            title="Swap Weapon Set (Shift)"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#f0cb75]" />
            <span className="text-[9px] mt-0.5 font-mono">Shift</span>
          </button>
          <button
            onClick={onToggleMount}
            className={`h-14 px-2 border flex flex-col items-center justify-center cursor-pointer ${
              snap.isMounted ? 'border-[#e8be5a] bg-[#5c4318] text-[#fff4dc]' : 'border-[#7d623c] bg-[#2a1f16] text-[#d9cbb0]'
            }`}
            title="Mount / Dismount (R)"
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="text-[9px] mt-0.5 font-mono">R</span>
          </button>
        </div>

        {/* Tactical Command Bar */}
        <div className="pointer-events-auto timber-panel p-2 flex flex-wrap items-center gap-1">
          {COMMANDS.map((c) => (
            <button
              key={c.id}
              onClick={() => onCommand(c.id)}
              className={`px-2.5 py-2 text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                snap.command === c.id
                  ? 'bg-[#9f2b1c] text-[#fff4dc] border-[#f0cb75]'
                  : 'bg-[#2a1f16] text-[#e3d4b8] border-[#614a2f] hover:border-[#d4a64a]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {c.label}
            </button>
          ))}
          {snap.alliesReserves > 0 && (
            <button
              onClick={onDeployReserves}
              className="btn-gold px-3 py-2 text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1"
            >
              <Swords className="w-3 h-3" />
              Reinforce
            </button>
          )}
        </div>
      </div>

      {snap.paused && <PauseOverlay snap={snap} onTogglePause={onTogglePause} onRetreat={onRetreat} />}
    </div>
  );
};
