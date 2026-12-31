import React from 'react';
import { FullScreen } from './FullScreen';
import { useTouch } from './useTouch';
import { WorldMapButton } from './WorldMapButton';
import { DifficultyMode, GamePreferences, GameState, WorldActivityMode } from '../data/types';
import { canChangeDifficulty, describeDifficulty, DIFFICULTY_LABELS } from '../game/systems/DifficultySystem';
import { describeWorldActivity, WORLD_ACTIVITY_LABELS } from '../game/systems/WorldEventSystem';

interface SettingsPanelProps {
  state: GameState;
  prefs: GamePreferences;
  onUpdatePrefs: (prefs: GamePreferences) => void;
  onToggleDebug: (enabled: boolean) => void;
  onSetDifficulty: (d: DifficultyMode) => void;
  onSetWorldMode: (w: WorldActivityMode) => void;
  onReturnToTitle: () => void;
}

const KEYBOARD_CONTROLS = [
  ['WASD / Arrows', 'Move'],
  ['Space / Click', 'Attack'],
  ['Shift', 'Swap Weapon'],
  ['Q (Hold)', 'Block'],
  ['E', 'Dodge Roll'],
  ['R', 'Mount / Dismount'],
  ['1–6', 'Abilities'],
  ['Z / X', 'HP / EN Potion'],
  ['Escape', 'Pause Battle'],
];

const TOUCH_CONTROLS = [
  ['Left thumb', 'Move'],
  ['Attack', 'Hold to keep attacking'],
  ['Block', 'Hold to block'],
  ['Dodge', 'Tap to dodge'],
  ['Shots', 'Aim at the nearest enemy'],
  ['Tap an enemy', 'Attack in that direction'],
  ['Orders', 'Command your army'],
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  state,
  prefs,
  onUpdatePrefs,
  onToggleDebug,
  onSetDifficulty,
  onSetWorldMode,
  onReturnToTitle,
}) => {
  const touch = useTouch();
  return (
    <div className="w-full h-full overflow-y-auto p-5 bg-[#201812]">
      <div className="parchment-panel max-w-4xl mx-auto p-6 space-y-6">
        <div className="border-b border-[#8c704a] pb-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <WorldMapButton />
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Settings &amp; Controls
            </h2>
          </div>
          <button onClick={onReturnToTitle} className="btn-medieval px-4 py-1.5 text-xs cursor-pointer">
            Title Screen
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Audio & Effects */}
          <div className="parchment-inset p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>Audio &amp; Visual Feedback</h3>
            <div>
              <label className="flex justify-between mb-1">
                <span>Music Volume</span>
                <span className="font-mono">{Math.round(prefs.musicVolume * 100)}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={prefs.musicVolume}
                onChange={(e) => onUpdatePrefs({ ...prefs, musicVolume: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="flex justify-between mb-1">
                <span>Sound Effects Volume</span>
                <span className="font-mono">{Math.round(prefs.sfxVolume * 100)}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={prefs.sfxVolume}
                onChange={(e) => onUpdatePrefs({ ...prefs, sfxVolume: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={prefs.screenShake}
                onChange={(e) => onUpdatePrefs({ ...prefs, screenShake: e.target.checked })}
              />
              <span>Combat Screen Shake</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.damageNumbers}
                onChange={(e) => onUpdatePrefs({ ...prefs, damageNumbers: e.target.checked })}
              />
              <span>Floating Damage Numbers</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.hitFlash}
                onChange={(e) => onUpdatePrefs({ ...prefs, hitFlash: e.target.checked })}
              />
              <span>Impact Hit Flashes</span>
            </label>
          </div>

          {/* Campaign Rules & Debug */}
          <div className="parchment-inset p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>Campaign Rules</h3>
            <div>
              <label className="block mb-1 font-semibold">Difficulty</label>
              <select
                value={state.difficulty}
                aria-label="Difficulty"
                aria-describedby="difficulty-info"
                disabled={state.difficulty === 'hardcore'}
                onChange={(e) => onSetDifficulty(e.target.value as DifficultyMode)}
                className="w-full px-2 py-1.5 bg-[#faf3e2] border border-[#8c704a]"
              >
                {Object.entries(DIFFICULTY_LABELS).filter(([id]) => canChangeDifficulty(state.difficulty, id as DifficultyMode)).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
              <p id="difficulty-info" className="mt-1 text-[11px] leading-snug text-[#5c462e]">{describeDifficulty(state.difficulty)}</p>
              <p className="mt-1 text-[11px] leading-snug text-[#5c462e]">
                {state.difficulty === 'hardcore' ? 'Hardcore lasts for the whole campaign.' : 'Hardcore can only be chosen when starting a campaign.'}
              </p>
            </div>
            <div>
              <label className="block mb-1 font-semibold">World Activity</label>
              <select
                value={state.worldMode}
                aria-label="World Activity"
                aria-describedby="world-activity-info"
                onChange={(e) => onSetWorldMode(e.target.value as WorldActivityMode)}
                className="w-full px-2 py-1.5 bg-[#faf3e2] border border-[#8c704a]"
              >
                {Object.entries(WORLD_ACTIVITY_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
              <p id="world-activity-info" className="mt-1 text-[11px] leading-snug text-[#5c462e]">{describeWorldActivity(state.worldMode)}</p>
            </div>

            <div className="pt-3 border-t border-[#bfa882]">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#5a2f78]">
                <input
                  type="checkbox"
                  checked={state.debug.enabled}
                  onChange={(e) => onToggleDebug(e.target.checked)}
                />
                <span>Enable Debug &amp; Sandbox Panel</span>
              </label>
              <p className="text-[11px] text-[#695238] mt-1">
                Unlocks the Debug tab for testing economy, hero builds, items, army presets, conquest, and custom sandbox battles.
              </p>
            </div>
          </div>
        </div>

        {/* Keybindings */}
        <div className="parchment-inset p-4 space-y-2 text-xs">
          <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>Combat Controls</h3>
          <FullScreen />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
            {(touch ? TOUCH_CONTROLS : KEYBOARD_CONTROLS).map(([input, action]) => (
              <div key={input}><strong>{input}:</strong> {action}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
