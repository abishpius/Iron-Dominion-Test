import { rollEncounterBoss } from './Bosses';
import { getEnemyForce } from './DifficultySystem';
import { EncounterState, FactionId, GameState, WorldActivityMode, WorldArmyToken } from '../../data/types';
import { SETTLEMENTS } from '../../data/settlements';
import { FACTIONS } from '../../data/factions';

let tokenCounter = 1;

// Includes the time so ids stay unique alongside armies restored from a save
function nextTokenId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${tokenCounter++}`;
}

export function spawnInitialWorldArmies(): WorldArmyToken[] {
  const tokens: WorldArmyToken[] = [];
  // Regional bandit packs
  const banditSpawns = [
    { name: 'Redwood Raiders', x: 0.17, y: 0.39, diff: 1 as const, units: [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'bandit_archer', count: 2 }] },
    { name: 'Westmill Brigands', x: 0.24, y: 0.56, diff: 1 as const, units: [{ unitId: 'bandit_thug', count: 6 }, { unitId: 'bandit_archer', count: 2 }] },
    { name: 'Iron Pass Deserters', x: 0.35, y: 0.31, diff: 2 as const, units: [{ unitId: 'bandit_raider', count: 7 }, { unitId: 'bandit_archer', count: 4 }] },
    { name: 'Pinewatch Outlaws', x: 0.45, y: 0.24, diff: 2 as const, units: [{ unitId: 'bandit_raider', count: 6 }, { unitId: 'nor_tracker', count: 3 }] },
    { name: 'Steppe Rustlers', x: 0.51, y: 0.38, diff: 2 as const, units: [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'ste_scout_rider', count: 3 }] },
    { name: 'Bamboo Ronin', x: 0.81, y: 0.42, diff: 2 as const, units: [{ unitId: 'sho_ronin', count: 5 }, { unitId: 'sho_bowman', count: 4 }] },
    { name: 'Dune Corsairs', x: 0.70, y: 0.64, diff: 2 as const, units: [{ unitId: 'bandit_raider', count: 6 }, { unitId: 'sun_archer', count: 4 }] },
    { name: 'Blackrock Warband', x: 0.33, y: 0.22, diff: 4 as const, units: [{ unitId: 'bandit_chief', count: 2 }, { unitId: 'bandit_rider', count: 6 }, { unitId: 'bandit_raider', count: 8 }] },
  ];

  for (const b of banditSpawns) {
    tokens.push({
      id: nextTokenId('tok_bnd'),
      name: b.name,
      faction: 'bandits',
      x: b.x,
      y: b.y,
      units: b.units,
      kind: 'bandit',
      difficulty: b.diff,
      rewardGold: 160 * b.diff + 90,
      rewardXp: 130 * b.diff + 80,
    });
  }

  // Faction patrols moving around capitals
  const patrolFactions: FactionId[] = ['aurellian', 'shogunate', 'northern', 'steppe', 'sunfire', 'merchant'];
  for (const f of patrolFactions) {
    const cap = SETTLEMENTS.find((s) => s.id === FACTIONS[f].capitalId);
    if (!cap) continue;
    const sampleUnit =
      f === 'aurellian' ? 'aur_footman' :
      f === 'shogunate' ? 'sho_ronin' :
      f === 'northern' ? 'nor_raider' :
      f === 'steppe' ? 'ste_scout_rider' :
      f === 'sunfire' ? 'sun_skirmisher' : 'mer_sword_merc';
    tokens.push({
      id: nextTokenId(`tok_pat_${f}`),
      name: `${FACTIONS[f].shortName} Patrol`,
      faction: f,
      x: Math.min(0.92, Math.max(0.08, cap.x + (Math.random() - 0.5) * 0.06)),
      y: Math.min(0.88, Math.max(0.1, cap.y + (Math.random() - 0.5) * 0.06)),
      units: [{ unitId: sampleUnit, count: 8 }],
      kind: 'patrol',
      difficulty: 3,
      rewardGold: 540,
      rewardXp: 360,
    });
  }

  return tokens;
}

const DAILY_RESPAWN_CHANCE: Record<WorldActivityMode, number> = { classic: 0.12, living: 0.2, warlord: 0.35 };
const ROAMING_SPEED: Record<WorldActivityMode, number> = { classic: 0.004, living: 0.01, warlord: 0.015 };

export const WORLD_ACTIVITY_LABELS: Record<WorldActivityMode, string> = {
  classic: 'Classic',
  living: 'Living World',
  warlord: 'Warlord',
};

export function describeWorldActivity(mode: WorldActivityMode): string {
  const pace = { classic: 'roam slowly', living: 'roam quickly', warlord: 'roam very quickly' }[mode];
  const days = Math.round(1 / DAILY_RESPAWN_CHANCE[mode]);
  return `Bandits and patrols ${pace}. Once beaten, they return in about ${days} days.`;
}

/** Once per campaign day, gives each defeated army a chance to return to its home region. */
export function respawnWorldArmies(state: GameState, rng: () => number = Math.random): WorldArmyToken[] {
  const present = new Set(state.worldArmies.map((t) => t.name));
  const chance = DAILY_RESPAWN_CHANCE[state.worldMode] ?? DAILY_RESPAWN_CHANCE.classic;
  const returning = spawnInitialWorldArmies().filter((t) => {
    if (present.has(t.name)) return false;
    // A faction whose capital has fallen can no longer field patrols
    if (t.kind === 'patrol' && state.settlements[FACTIONS[t.faction].capitalId]?.owner === 'player') return false;
    if (Math.hypot(t.x - state.playerX, t.y - state.playerY) < 0.08) return false;
    return rng() < chance;
  });
  return returning.length ? [...state.worldArmies, ...returning] : state.worldArmies;
}

export function getRegionalDanger(x: number, y: number): 1 | 2 | 3 | 4 | 5 {
  let nearestDiff = 1;
  let bestDist = Infinity;
  for (const s of SETTLEMENTS) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bestDist) {
      bestDist = d;
      nearestDiff = s.difficulty;
    }
  }
  return Math.max(1, Math.min(5, nearestDiff)) as 1 | 2 | 3 | 4 | 5;
}

export function rollTravelEncounter(state: GameState): EncounterState | null {
  if (state.debug.disableEncounters) return null;
  const diff = getRegionalDanger(state.playerX, state.playerY);
  const roll = Math.random();

  if (roll < 0.16) {
    // Friendly merchant
    return {
      id: `enc_${Date.now()}`,
      title: 'Traveling Merchant Caravan',
      description: 'A spice trader hails your banner along the road, offering spare coin for escorting the road briefly or trading supplies.',
      kind: 'merchant',
      faction: 'neutral',
      difficulty: diff,
      enemyName: 'Caravan Guards',
      enemyUnits: [],
      bribeCost: 0,
      rewardGold: 95 + diff * 35,
      rewardXp: 60 + diff * 20,
    };
  }
  if (roll < 0.28) {
    // Mercenaries for hire
    const unitId = diff >= 3 ? 'merc_veteran' : 'bandit_raider';
    const qty = 2 + Math.floor(Math.random() * 3);
    return {
      id: `enc_${Date.now()}`,
      title: 'Stranded Freeblade Company',
      description: 'A small band of veterans sits around a road fire seeking a worthy commander and steady gold.',
      kind: 'mercenaries',
      faction: 'neutral',
      difficulty: diff,
      enemyName: 'Freeblades',
      enemyUnits: getEnemyForce([{ unitId, count: qty + 2 }], state.difficulty),
      bribeCost: 0,
      hireCost: (diff >= 3 ? 280 : 120) * qty,
      hireUnitId: unitId,
      hireCount: qty,
      rewardGold: 150 * diff,
      rewardXp: 110 * diff,
    };
  }
  if (roll < 0.36) {
    // Treasure cache
    return {
      id: `enc_${Date.now()}`,
      title: 'Abandoned Supply Wagon',
      description: 'Broken axles mark the site of an old skirmish. A locked strongbox glints among the reeds.',
      kind: 'treasure',
      faction: 'neutral',
      difficulty: diff,
      enemyName: '',
      enemyUnits: [],
      bribeCost: 0,
      rewardGold: 110 + diff * 65,
      rewardXp: 75 + diff * 25,
    };
  }

  // Hostile encounter scaled strictly to regional geography (NOT player level!)
  const baseUnits =
    diff <= 1
      ? [{ unitId: 'bandit_thug', count: 5 }, { unitId: 'bandit_archer', count: 2 }]
      : diff === 2
      ? [{ unitId: 'bandit_raider', count: 6 }, { unitId: 'bandit_archer', count: 3 }]
      : diff === 3
      ? [{ unitId: 'bandit_raider', count: 8 }, { unitId: 'bandit_rider', count: 4 }, { unitId: 'bandit_archer', count: 4 }]
      : [{ unitId: 'bandit_chief', count: 2 }, { unitId: 'bandit_rider', count: 6 }, { unitId: 'bandit_raider', count: 8 }];

  const enemyUnits = getEnemyForce(baseUnits, state.difficulty);
  const boss = rollEncounterBoss(state.difficulty, diff);

  const titles = ['Highway Robbers', 'Deserter Patrol', 'Rogue Cavalry Band', 'Outlaw Ambush'];
  return {
    id: `enc_${Date.now()}`,
    title: titles[Math.floor(Math.random() * titles.length)],
    description: `Armed raiders block the trail ahead (${enemyUnits.reduce((a, b) => a + b.count, 0)} foes). Choose how your company responds.`,
    kind: diff >= 3 ? 'rogue_cavalry' : 'bandits',
    faction: 'bandits',
    difficulty: diff,
    enemyName: 'Road Bandits',
    enemyUnits,
    boss,
    bribeCost: 60 + diff * 80,
    rewardGold: (120 + diff * 125) * (boss ? 2 : 1),
    rewardXp: (110 + diff * 85) * (boss ? 2 : 1),
  };
}

export function tickWorldArmies(state: GameState, dtSec: number): WorldArmyToken[] {
  const speed = ROAMING_SPEED[state.worldMode] ?? ROAMING_SPEED.classic;
  return state.worldArmies.map((tok) => {
    if (!tok.targetSettlementId || Math.random() < 0.24 * dtSec) {
      const sameRegion = SETTLEMENTS.filter((s) => s.faction === tok.faction || tok.faction === 'bandits');
      const pool = sameRegion.length ? sameRegion : SETTLEMENTS;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return { ...tok, targetSettlementId: pick.id };
    }
    const target = SETTLEMENTS.find((s) => s.id === tok.targetSettlementId);
    if (!target) return tok;
    const dx = target.x - tok.x;
    const dy = target.y - tok.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.015) return { ...tok, targetSettlementId: undefined };
    return {
      ...tok,
      x: tok.x + (dx / dist) * speed * dtSec,
      y: tok.y + (dy / dist) * speed * dtSec,
    };
  });
}
