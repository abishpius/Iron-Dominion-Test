import React, { memo, useCallback, useEffect, useState } from 'react';
import { Map as MapIcon, X } from 'lucide-react';
import { GameState, SettlementState } from '../data/types';
import { FACTIONS } from '../data/factions';
import { SETTLEMENTS } from '../data/settlements';
import { GAME_ASSETS } from '../game/assets';
import { ARMY_FRAME, SETTLEMENT_FRAME } from '../game/animations/MapIcons';
import { armyImage, settlementImage } from '../game/animations/iconImages';
import { isHostileSettlement } from '../game/systems/SettlementAccess';
import { getViewRect } from '../game/systems/WorldView';

interface WorldOverviewProps {
  state: GameState;
  viewHeight: number;
  onSelectSettlement: (id: string) => void;
  onSelectPlace: (x: number, y: number) => void;
}

const percent = (v: number) => `${v * 100}%`;

/** Icon sizes are relative to the 1280-pixel-wide map they were drawn for. */
const iconStyle = (frame: typeof ARMY_FRAME, x: number, y: number, scale = 1): React.CSSProperties => ({
  left: percent(x),
  top: percent(y),
  width: percent((frame.w * scale) / 1280),
  transform: `translate(-${(frame.x / frame.w) * 100}%, -${(frame.y / frame.h) * 100}%)`,
});

const Terrain = () => (
  <img src={GAME_ASSETS.worldMapBg} alt="" draggable={false} className="absolute inset-0 w-full h-full mix-blend-multiply" />
);

/** Kept apart from the moving pieces so it isn't redrawn on every frame of travel. */
const Settlements = memo<{ settlements: Record<string, SettlementState>; questIds: string; hostileIds: string; onSelect: (id: string) => void }>(
  ({ settlements, questIds, hostileIds, onSelect }) => (
    <>
      {SETTLEMENTS.map((s) => {
        const owner = settlements[s.id]?.owner ?? s.initialOwner;
        const quest = questIds.split(',').includes(s.id);
        return (
          <React.Fragment key={s.id}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(s.id);
              }}
              aria-label={`Travel to ${s.name}`}
              title={`${s.name} · ${s.difficulty}★ · ${owner === 'player' ? 'Yours' : FACTIONS[owner].name}`}
              className="absolute cursor-pointer hover:brightness-125 hover:z-10"
              style={iconStyle(SETTLEMENT_FRAME, s.x, s.y)}
            >
              <img src={settlementImage(s, owner)} alt="" draggable={false} className="w-full block" />
              {quest && (
                <span className="absolute left-1/2 -top-1 -translate-x-1/2 w-4 h-4 rounded-full bg-[#f5c84c] border border-[#1c140e] text-[11px] leading-[14px] font-bold text-[#1c140e]">
                  !
                </span>
              )}
            </button>
            <span
              className={`absolute pointer-events-none -translate-x-1/2 whitespace-nowrap leading-none ${
                hostileIds.split(',').includes(s.id) ? 'text-[#c4120a] font-bold' : 'text-[#21160d]'
              } ${
                s.tier === 'capital' ? 'text-xs font-bold' : 'text-[10px] hidden md:block short:hidden'
              }`}
              style={{
                left: percent(s.x),
                top: percent(s.y + 0.026),
                fontFamily: 'var(--font-display)',
                textShadow: [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `${dx}px ${dy}px 1px #f7ebd1`).join() + ', 0 0 4px #f7ebd1',
              }}
            >
              {s.name}
            </span>
          </React.Fragment>
        );
      })}
    </>
  )
);

/** A small live map of the whole world that opens into a full window. */
export const WorldOverview: React.FC<WorldOverviewProps> = ({ state, viewHeight, onSelectSettlement, onSelectPlace }) => {
  const [open, setOpen] = useState(false);
  const { playerX: x, playerY: y } = state;
  const view = getViewRect(x, y, viewHeight);

  const selectSettlement = useCallback(
    (id: string) => {
      onSelectSettlement(id);
      setOpen(false);
    },
    [onSelectSettlement]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (e.repeat || (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)))) return;
      if (e.code === 'KeyM') setOpen((o) => !o);
      if (e.code === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const viewFrame = (
    <div
      className="absolute border-2 border-[#9b26b6] bg-white/15 pointer-events-none"
      style={{ left: percent(view.x), top: percent(view.y), width: percent(view.w), height: percent(view.h) }}
    />
  );
  const heroDot = (size: string) => (
    <div className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2" style={{ left: percent(x), top: percent(y) }}>
      <span className={`absolute inset-0 rounded-full bg-[#9b26b6] animate-ping`} />
      <span className={`relative block rounded-full bg-[#9b26b6] border-2 border-[#f5c84c] ${size}`} />
    </div>
  );

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open the world map window"
        className="pointer-events-auto absolute top-3 right-3 z-20 w-36 sm:w-56 short:w-32 short:top-2 short:right-2 border-2 border-[#8c704a] bg-[#f3e6c8] shadow-lg cursor-pointer hover:border-[#f5c84c]"
      >
        <div className="relative aspect-video overflow-hidden">
          <Terrain />
          {SETTLEMENTS.map((s) => {
            const owner = state.settlements[s.id]?.owner ?? s.initialOwner;
            return (
              <span
                key={s.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1c140e] ${s.tier === 'capital' ? 'w-2 h-2' : 'w-1.5 h-1.5'}`}
                style={{ left: percent(s.x), top: percent(s.y), backgroundColor: FACTIONS[owner].primaryColor }}
              />
            );
          })}
          {viewFrame}
          {heroDot('w-2.5 h-2.5')}
        </div>
        <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] font-bold bg-[#2e2217] text-[#f0cb75]" style={{ fontFamily: 'var(--font-display)' }}>
          <MapIcon className="w-3 h-3" />
          Map<span className="pointer-coarse:hidden">(M)</span>
        </div>
      </button>
    );
  }

  const hostileIds = SETTLEMENTS.filter((s) => isHostileSettlement(state, s.id)).map((s) => s.id).join();
  const questIds = state.quests
    .map((q) => (q.status === 'active' ? q.stages[q.currentStage]?.targetId : q.status === 'ready' ? q.giverSettlementId : null))
    .filter(Boolean)
    .join();

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center p-3 short:p-1 bg-black/60"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-label="World map"
        className="border-2 border-[#8c704a] shadow-2xl"
        style={{ width: 'min(100%, calc((100dvh - var(--map-window-chrome)) * 16 / 9))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-3 py-2 short:py-0.5 bg-[#2e2217] text-[#f5e6c5]">
          <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            The Known World
            <span className="ml-3 text-xs font-normal opacity-80 hidden sm:inline">Choose anywhere to travel there</span>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close map" className="btn-medieval p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div
          className="relative aspect-video overflow-hidden bg-[#f3e6c8] cursor-pointer"
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            onSelectPlace((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
            setOpen(false);
          }}
        >
          <Terrain />
          {viewFrame}
          <Settlements
            settlements={state.settlements}
            questIds={questIds}
            hostileIds={hostileIds}
            onSelect={selectSettlement}
          />
          {state.worldArmies.map((a) => (
            <img
              key={a.id}
              src={armyImage(a)}
              alt=""
              title={`${a.name} · ${a.difficulty}★`}
              draggable={false}
              className="absolute pointer-events-none"
              style={iconStyle(ARMY_FRAME, a.x, a.y, 0.8)}
            />
          ))}
          {state.travelTargetX !== null && state.travelTargetY !== null && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1600 900">
              <line
                x1={x * 1600}
                y1={y * 900}
                x2={state.travelTargetX * 1600}
                y2={state.travelTargetY * 900}
                stroke="#9f2b1c"
                strokeWidth="4"
                strokeDasharray="12 8"
              />
            </svg>
          )}
          {heroDot('w-4 h-4')}
        </div>
      </div>
    </div>
  );
};
