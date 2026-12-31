import React, { useEffect, useRef, useState } from 'react';
import { Flag, Footprints, Pause, RefreshCw, Shield, Swords, Wind } from 'lucide-react';
import { SKILLS } from '../data/skills';
import { BattleHUDProps, BattleStatus, COMMANDS, HeroVitals, PauseOverlay } from './BattleHudParts';

export interface TouchActions {
  onMove: (x: number, y: number) => void;
  onAttack: (held: boolean) => void;
  onBlock: (held: boolean) => void;
  onDodge: () => void;
}

/** Phones send no click while another finger is on the screen, so buttons act as soon as they are touched. */
const press = (action: () => void) => ({
  onPointerDown: (e: React.PointerEvent) => {
    e.preventDefault();
    action();
  },
});

const hold = (action: (held: boolean) => void) => ({
  onPointerDown: (e: React.PointerEvent) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    action(true);
  },
  onPointerUp: () => action(false),
  onLostPointerCapture: () => action(false),
});

const STICK_REACH = 44;

/** The stick appears wherever the thumb lands in the lower left of the screen. */
const Joystick: React.FC<{ onMove: TouchActions['onMove'] }> = ({ onMove }) => {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);

  const move = (e: React.PointerEvent) => {
    const t = touch.current;
    if (!t || t.id !== e.pointerId) return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    const length = Math.hypot(dx, dy);
    const shrink = Math.min(1, STICK_REACH / (length || 1));
    knob.current!.style.transform = `translate(${dx * shrink}px, ${dy * shrink}px)`;
    if (length < 10) onMove(0, 0);
    else onMove(dx / length, dy / length);
  };
  const release = (e: React.PointerEvent) => {
    if (touch.current?.id !== e.pointerId) return;
    touch.current = null;
    base.current!.style.transform = '';
    knob.current!.style.transform = '';
    onMove(0, 0);
  };

  return (
    <div
      aria-label="Movement stick"
      className="pointer-events-auto absolute left-0 bottom-0 w-2/5 h-3/5 touch-none"
      onPointerDown={(e) => {
        if (touch.current) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const box = base.current!.getBoundingClientRect();
        touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        base.current!.style.transform = `translate(${e.clientX - box.left - box.width / 2}px, ${e.clientY - box.top - box.height / 2}px)`;
      }}
      onPointerMove={move}
      onPointerUp={release}
      onLostPointerCapture={release}
    >
      <div
        ref={base}
        className="absolute left-[18px] bottom-[14px] w-[116px] h-[116px] rounded-full border-2 border-[#d4a64a]/70 bg-[#18120e]/45 flex items-center justify-center"
      >
        <div ref={knob} className="w-[52px] h-[52px] rounded-full border-2 border-[#f0cb75] bg-[#8e641d]/85" />
      </div>
    </div>
  );
};

const ROUND = 'pointer-events-auto absolute rounded-full border-2 flex flex-col items-center justify-center font-bold touch-none active:brightness-150';
const SMALL = 'pointer-events-auto w-[42px] h-[42px] border flex flex-col items-center justify-center text-[10px] leading-tight font-bold touch-none active:brightness-150';

export const TouchBattleHUD: React.FC<BattleHUDProps & TouchActions> = (props) => {
  const { snap } = props;
  const [ordersOpen, setOrdersOpen] = useState(false);
  const skills = snap.activeSkills.map((id, slot) => ({ slot, skill: id ? SKILLS[id] : null })).filter((s) => s.skill);

  // Nothing stays held when the controls disappear
  const actions = useRef(props);
  actions.current = props;
  useEffect(
    () => () => {
      actions.current.onMove(0, 0);
      actions.current.onAttack(false);
      actions.current.onBlock(false);
    },
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none" style={{ fontFamily: 'var(--font-display)' }}>
      <Joystick onMove={props.onMove} />

      <div className="absolute top-2 left-2 space-y-1.5">
        <HeroVitals snap={snap} className="px-2 py-1 w-[190px] space-y-1" />
        <div className="flex gap-1.5">
          <button {...press(props.onUseHpPotion)} aria-label="Health potion" className={`${SMALL} border-[#9e3a32] bg-[#4a1814]/90 text-[#ffbab3]`}>
            HP
            <span className="font-mono text-xs text-white">{snap.healthPotions}</span>
          </button>
          <button {...press(props.onUseEnPotion)} aria-label="Energy potion" className={`${SMALL} border-[#366b9e] bg-[#162d47]/90 text-[#b8dbff]`}>
            EN
            <span className="font-mono text-xs text-white">{snap.energyPotions}</span>
          </button>
          {snap.antidotes > 0 && (
            <button {...press(props.onUseAntidote)} aria-label="Antidote" className={`${SMALL} border-[#3b8a42] bg-[#16361b]/90 text-[#b8f0c0]`}>
              Cure
              <span className="font-mono text-xs text-white">{snap.antidotes}</span>
            </button>
          )}
          {snap.canSwapWeapon && (
            <button {...press(props.onSwapWeapon)} aria-label="Swap weapon" className={`${SMALL} border-[#7d623c] bg-[#2a1f16]/90 text-[#f5e6c5]`}>
              <RefreshCw className="w-3.5 h-3.5 text-[#f0cb75]" />
              Swap
            </button>
          )}
          {snap.canMount && (
            <button
              {...press(props.onToggleMount)}
              aria-label="Mount or dismount"
              className={`${SMALL} ${snap.isMounted ? 'border-[#e8be5a] bg-[#5c4318]/90 text-[#fff4dc]' : 'border-[#7d623c] bg-[#2a1f16]/90 text-[#d9cbb0]'}`}
            >
              <Footprints className="w-3.5 h-3.5" />
              Horse
            </button>
          )}
        </div>
      </div>

      <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
        <BattleStatus snap={snap} compact />
      </div>

      <div className="absolute top-2 right-2 flex flex-col items-end gap-1.5">
        <div className="flex gap-1.5">
          <button {...press(() => setOrdersOpen((o) => !o))} aria-expanded={ordersOpen} className="pointer-events-auto btn-medieval h-[42px] px-3 text-xs flex items-center gap-1.5 touch-none">
            <Flag className="w-3.5 h-3.5" />
            Orders
          </button>
          <button {...press(props.onTogglePause)} aria-label="Pause" className="pointer-events-auto btn-medieval w-[42px] h-[42px] flex items-center justify-center touch-none">
            <Pause className="w-4 h-4" />
          </button>
        </div>
        {ordersOpen && (
          <div className="pointer-events-auto timber-panel p-1.5 grid grid-cols-2 gap-1.5 relative z-10">
            {COMMANDS.map((c) => (
              <button
                key={c.id}
                {...press(() => {
                  props.onCommand(c.id);
                  setOrdersOpen(false);
                })}
                className={`h-[42px] px-3 text-xs font-bold border touch-none ${
                  snap.command === c.id ? 'bg-[#9f2b1c] text-[#fff4dc] border-[#f0cb75]' : 'bg-[#2a1f16] text-[#e3d4b8] border-[#614a2f]'
                }`}
              >
                {c.label}
              </button>
            ))}
            {snap.alliesReserves > 0 && (
              <button {...press(props.onDeployReserves)} className="btn-gold col-span-2 h-[42px] text-xs font-bold touch-none">
                Reinforce (+{snap.alliesReserves})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Closest to the thumb: attack, with block, dodge and skills around it */}
      <button {...hold(props.onAttack)} aria-label="Attack" className={`${ROUND} right-[14px] bottom-[14px] w-[84px] h-[84px] border-[#f0cb75] bg-[#9f2b1c]/85 text-[#fff4dc] text-xs`}>
        <Swords className="w-7 h-7" />
        Attack
      </button>
      <button {...press(props.onDodge)} className={`${ROUND} right-[24px] bottom-[108px] w-[62px] h-[62px] border-[#d4a64a] bg-[#2a1f16]/85 text-[#f5e6c5] text-[10px]`}>
        <Wind className="w-5 h-5" />
        Dodge
      </button>
      <button {...hold(props.onBlock)} className={`${ROUND} right-[108px] bottom-[14px] w-[62px] h-[62px] border-[#7fa8d4] bg-[#1d3147]/85 text-[#dbeafc] text-[10px]`}>
        <Shield className="w-5 h-5" />
        Block
      </button>
      <div className="absolute right-[180px] bottom-[14px] flex flex-row-reverse gap-[5px]">
        {skills.map(({ slot, skill }) => {
          const cooldown = snap.cooldowns[slot] ?? 0;
          return (
            <button
              key={slot}
              {...press(() => props.onCastSkill(slot))}
              aria-label={skill!.name}
              className="pointer-events-auto relative w-[50px] h-[50px] border-2 border-[#8f6e3f] rounded-lg overflow-hidden text-[9px] tracking-tight leading-tight font-bold text-[#fff4dc] touch-none active:brightness-150"
              style={{ backgroundColor: '#241a12d9', borderColor: skill!.color, fontFamily: 'var(--font-body)' }}
            >
              {skill!.name.split(' ')[0]}
              {cooldown > 0 && (
                <span className="absolute inset-0 bg-black/70 flex items-center justify-center font-mono text-sm text-[#ffdf7a]">{Math.ceil(cooldown)}</span>
              )}
            </button>
          );
        })}
      </div>

      {snap.paused && <PauseOverlay {...props} />}
    </div>
  );
};
