import { DEFAULT_PREFERENCES, GamePreferences } from '../data/types';

const PREF_KEY = 'iron_dominion_preferences_v1';

export function loadPreferences(): GamePreferences {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES, keybindings: { ...DEFAULT_PREFERENCES.keybindings } };
    const parsed = JSON.parse(raw);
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
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota issues
  }
}
