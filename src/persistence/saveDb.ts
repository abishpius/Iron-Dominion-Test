import { GameState, SAVE_VERSION, SaveMeta } from '../data/types';
import { migrateSave } from './migrateSave';

const DB_NAME = 'iron_and_dominion_db';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const STORE_META = 'save_meta';
const FALLBACK_KEY = 'iron_dominion_saves_fallback';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        db.createObjectStore(STORE_SAVES, { keyPath: 'slotId' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'slotId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function makeMeta(slotId: string, name: string, state: GameState): SaveMeta {
  const owned = Object.values(state.settlements).filter((s) => s.owner === 'player').length;
  return {
    slotId,
    name,
    heroName: state.hero.name,
    heroLevel: state.hero.level,
    faction: state.hero.faction,
    settlementsOwned: owned,
    gold: state.gold,
    day: state.day,
    updatedAt: Date.now(),
    version: SAVE_VERSION,
  };
}

export async function saveGame(slotId: string, name: string, state: GameState): Promise<SaveMeta> {
  const payload: GameState = { ...state, saveSlotId: slotId, campaignName: name, version: SAVE_VERSION };
  const meta = makeMeta(slotId, name, payload);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SAVES, STORE_META], 'readwrite');
      tx.objectStore(STORE_SAVES).put({ slotId, data: payload });
      tx.objectStore(STORE_META).put(meta);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage for environments blocking IndexedDB
    const raw = localStorage.getItem(FALLBACK_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[slotId] = { meta, data: payload };
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(map));
  }
  return meta;
}

/** Saves a player can keep, auto-saves included. */
export const SAVE_SLOT_LIMIT = 5;

const autoSaveSlot = (campaignId: string) => `autosave_${campaignId}`;

export const isAutoSave = (slotId: string) => slotId.startsWith('autosave_');

/**
 * How many more saves can be made. A slot is held back for the campaign being played if it has no auto-save yet.
 * Players who already have more saves than the limit keep them all, but can't add new ones.
 */
export function getFreeSaveSlots(saves: Pick<SaveMeta, 'slotId'>[], playingCampaignId?: string): number {
  const awaitingAutoSave = playingCampaignId && !saves.some((m) => m.slotId === autoSaveSlot(playingCampaignId));
  return Math.max(0, SAVE_SLOT_LIMIT - saves.length - (awaitingAutoSave ? 1 : 0));
}

/** Saves to the campaign's own autosave slot, so campaigns never overwrite each other. Never refused, so progress is safe. */
export function autoSave(state: GameState): Promise<SaveMeta> {
  return saveGame(autoSaveSlot(state.campaignId), `${state.hero.name}'s Campaign (Auto-Save)`, state);
}

export async function listSaves(): Promise<SaveMeta[]> {
  try {
    const db = await openDb();
    const rows = await new Promise<SaveMeta[]>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).getAll();
      req.onsuccess = () => resolve((req.result as SaveMeta[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, { meta: SaveMeta }>;
    return Object.values(map)
      .map((x) => x.meta)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export async function loadGame(slotId: string): Promise<GameState | null> {
  try {
    const db = await openDb();
    const row = await new Promise<{ slotId: string; data: GameState } | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).get(slotId);
      req.onsuccess = () => resolve(req.result as { slotId: string; data: GameState } | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return migrateSave(row?.data);
  } catch {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { data: GameState }>;
    return migrateSave(map[slotId]?.data);
  }
}

export async function deleteSave(slotId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SAVES, STORE_META], 'readwrite');
      tx.objectStore(STORE_SAVES).delete(slotId);
      tx.objectStore(STORE_META).delete(slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return;
    const map = JSON.parse(raw);
    delete map[slotId];
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(map));
  }
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify({ format: 'iron-and-dominion-save', version: SAVE_VERSION, state }, null, 2);
}

export function parseImportedSaveJson(jsonText: string): GameState | null {
  try {
    const parsed = JSON.parse(jsonText);
    return migrateSave(parsed?.state ?? parsed);
  } catch {
    return null;
  }
}
