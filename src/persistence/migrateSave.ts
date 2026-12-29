import { DEFAULT_DEBUG, GameState, SAVE_VERSION } from '../data/types';
import { createNewGameState } from '../stores/gameStore';

type RawSave = Record<string, any>;

/**
 * One entry per save format change: MIGRATIONS[n] upgrades a version n save to n + 1.
 * When GameState changes incompatibly, bump SAVE_VERSION and add an entry here.
 * Newly added fields need no entry; they are filled in from a fresh campaign below.
 */
const MIGRATIONS: Record<number, (save: RawSave) => RawSave> = {};

function isObject(v: unknown): v is RawSave {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Upgrades a stored save to the current format, or returns null if it cannot be used. */
export function migrateSave(input: unknown): GameState | null {
  if (!isObject(input) || !isObject(input.hero) || !isObject(input.settlements)) return null;
  if (!isObject(input.hero.attributes) || !isObject(input.hero.equipment)) return null;
  if (!Array.isArray(input.army) || typeof input.hero.name !== 'string') return null;

  let save: RawSave = input;
  let version = typeof save.version === 'number' ? save.version : 1;
  if (version > SAVE_VERSION) return null; // made by a newer release
  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (step) save = step(save);
    version++;
  }

  const base = createNewGameState({
    heroName: save.hero.name,
    archetypeId: save.hero.archetypeId,
    appearance: save.hero.appearance,
    difficulty: save.difficulty ?? 'normal',
    worldMode: save.worldMode,
  });

  const settlements = { ...base.settlements };
  for (const [id, fresh] of Object.entries(base.settlements)) {
    const old = save.settlements[id];
    if (!isObject(old)) continue;
    settlements[id] = { ...fresh, ...old, upgrades: { ...fresh.upgrades, ...old.upgrades } };
  }

  // Older saves did not store the home settlement, but it is always the first discovered location
  const homeSettlementId = [save.homeSettlementId, save.discoveredLocations?.[0]].find((id) => id in settlements);

  return {
    ...base,
    ...save,
    homeSettlementId: homeSettlementId ?? base.homeSettlementId,
    version: SAVE_VERSION,
    hero: {
      ...base.hero,
      ...save.hero,
      attributes: { ...base.hero.attributes, ...save.hero.attributes },
      proficiencies: { ...base.hero.proficiencies, ...save.hero.proficiencies },
    },
    settlements,
    factionRelations: { ...base.factionRelations, ...save.factionRelations },
    debug: { ...DEFAULT_DEBUG, ...save.debug },
  } as GameState;
}
