import { DEFAULT_PREFERENCES, GamePreferences } from '../data/types';

const PREF_KEY = 'iron_dominion_preferences_v1';
const PREF_VERSION = 2; // settings saved before the kingdom soundtrack have none

export function loadPreferences(): GamePreferences {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES, keybindings: { ...DEFAULT_PREFERENCES.keybindings } };
    const parsed = JSON.parse(raw);
    // 35% was the old default and is far too loud for the new soundtrack
    if (!parsed?.version && parsed?.musicVolume === 0.35) parsed.musicVolume = DEFAULT_PREFERENCES.musicVolume;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      keybindings: {
        ...DEFAULT_PREFERENCES.keybindings,
        ...(parsed?.keybindings || {}),
      },
    };
  } catch {
    return { ...DEFAULT_PREFERENCES, keybindings: { ...DEFAULT_PREFERENCES.keybindings } };
  }
}

export function savePreferences(prefs: GamePreferences): void {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ ...prefs, version: PREF_VERSION }));
  } catch {
    // Ignore storage quota issues
  }
}
