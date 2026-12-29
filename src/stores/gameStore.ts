import {
  ArmyStack,
  DEFAULT_DEBUG,
  DifficultyMode,
  EquipmentItem,
  FactionId,
  GameState,
  HeroAppearance,
  SAVE_VERSION,
  SettlementState,
  WorldActivityMode,
} from '../data/types';
import { ARCHETYPE_MAP, HERO_ARCHETYPES, createEmptyProficiencies } from '../data/characters';
import { FACTIONS } from '../data/factions';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../data/settlements';
import { createItemInstance } from '../data/items';
import { createFactionQuestChains, generateRepeatableQuest } from '../data/quests';
import { computeHeroStats } from '../game/systems/CharacterSystem';
import { xpForLevel } from '../game/systems/ProgressionSystem';
import { addUnitsToArmy } from '../game/systems/ArmySystem';
import { spawnInitialWorldArmies } from '../game/systems/WorldEventSystem';

export function createNewGameState(params: {
  heroName: string;
  archetypeId: string;
  startingSettlementId?: string;
  appearance: HeroAppearance;
  difficulty: DifficultyMode;
  worldMode?: WorldActivityMode;
}): GameState {
  const archetype = ARCHETYPE_MAP[params.archetypeId] || HERO_ARCHETYPES[0];
  const faction: FactionId = archetype.faction;
  const factionDef = FACTIONS[faction];
  const startId = params.startingSettlementId || factionDef.startingSettlementId || 'oakford';
  const startDef = SETTLEMENT_MAP[startId] || SETTLEMENTS[0];

  const profs = createEmptyProficiencies();
  Object.assign(profs, archetype.startingProf);

  const equipment: GameState['hero']['equipment'] = {
    primaryWeapon: createItemInstance(archetype.startingWeaponTemplate),
    chest: createItemInstance(archetype.startingArmorTemplate),
    boots: createItemInstance('bts_leather'),
    gloves: createItemInstance('glv_leather'),
    belt: createItemInstance('blt_leather'),
  };
  if (archetype.startingSecondaryTemplate) {
    equipment.secondaryWeapon = createItemInstance(archetype.startingSecondaryTemplate);
  }
  if (archetype.startingOffHandTemplate) {
    equipment.offHand = createItemInstance(archetype.startingOffHandTemplate);
  }
  if (archetype.startingHelmetTemplate) {
    equipment.helmet = createItemInstance(archetype.startingHelmetTemplate);
  }
  if (archetype.startingMountTemplate) {
    equipment.mount = createItemInstance(archetype.startingMountTemplate);
  }

  const skills: Record<string, number> = {};
  const activeSlots: (string | null)[] = [null, null, null, null, null, null];
  const passiveSlots: (string | null)[] = [null, null];
  archetype.startingSkills.forEach((sk, idx) => {
    skills[sk] = 1;
    if (idx < 6) activeSlots[idx] = sk;
  });

  const heroBase: GameState['hero'] = {
    name: params.heroName.trim() || archetype.name,
    archetypeId: archetype.id,
    faction,
    appearance: params.appearance,
    level: 1,
    xp: 0,
    xpToNext: xpForLevel(1),
    attributePoints: 0,
    proficiencyPoints: 0,
    skillPoints: 0,
    attributes: { ...archetype.baseAttributes },
    proficiencies: profs,
    skills,
    activeAbilitySlots: activeSlots,
    passiveAuraSlots: passiveSlots,
    equipment,
    hp: 200,
    energy: 100,
    stamina: 100,
    healthPotions: 4,
    energyPotions: 3,
    antidotes: 1,
    damageBuffTimer: 0,
    armorBuffTimer: 0,
    activeWeaponSet: 'primary',
    isMounted: Boolean(archetype.startingMountTemplate),
    titles: ['Adventurer'],
    activeTitle: 'Adventurer',
    kills: 0,
    battlesWon: 0,
    championsDefeated: [],
  };

  const derived = computeHeroStats(heroBase);
  heroBase.hp = derived.maxHp;
  heroBase.energy = derived.maxEnergy;
  heroBase.stamina = derived.maxStamina;

  // Build settlements
  const settlements: Record<string, SettlementState> = {};
  for (const s of SETTLEMENTS) {
    let garrison: ArmyStack[] = [];
    for (const g of s.garrisonComposition) {
      garrison = addUnitsToArmy(garrison, g.unitId, g.count, Math.max(0, (s.difficulty - 1) * 90));
    }
    settlements[s.id] = {
      id: s.id,
      owner: s.initialOwner,
      garrison,
      upgrades: { barracks: 0, market: 0, fortifications: 0, eliteHall: 0 },
      security: 78,
      reputation: s.faction === faction ? 15 : 0,
      governorName: s.rulerName,
      taxPending: 0,
      conqueredOnce: false,
      championDefeated: false,
    };
  }

  // Starting army
  let army: ArmyStack[] = [];
  for (const u of archetype.startingUnits) {
    army = addUnitsToArmy(army, u.unitId, u.count, 0);
  }

  // Starting inventory
  const inventory: EquipmentItem[] = [
    createItemInstance('wpn_ash_spear'),
    createItemInstance('rng_iron_band'),
  ];

  // Faction relations
  const factionRelations: Record<FactionId, number> = {
    aurellian: faction === 'aurellian' ? 45 : 0,
    shogunate: faction === 'shogunate' ? 45 : 0,
    northern: faction === 'northern' ? 45 : 0,
    steppe: faction === 'steppe' ? 45 : 0,
    sunfire: faction === 'sunfire' ? 45 : 0,
    merchant: faction === 'merchant' ? 45 : 10,
    bandits: -75,
    neutral: 15,
    player: 100,
  };

  // Starting quests (18 chains + 3 immediate local repeatables)
  const quests = [
    ...createFactionQuestChains(faction),
    generateRepeatableQuest(startId, 1),
    generateRepeatableQuest(startId, 1),
    generateRepeatableQuest(startId, 1),
  ];

  return {
    version: SAVE_VERSION,
    saveSlotId: `slot_${Date.now().toString(36)}`,
    campaignId: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    campaignName: `${heroBase.name}'s Campaign`,
    difficulty: params.difficulty,
    worldMode: params.worldMode || 'classic',
    day: 1,
    hour: 8,
    gold: archetype.startingGold,
    iron: 6,
    crystals: 2,
    fame: 10,
    hero: heroBase,
    inventory,
    ownedRunes: { rune_iron: 1 },
    army,
    formationPreset: 'balanced',
    savedFormations: [],
    settlements,
    factionRelations,
    worldArmies: spawnInitialWorldArmies(),
    quests,
    discoveredLocations: [startId, ...startDef.connectedTo],
    currentSettlementId: null,
    homeSettlementId: startId,
    playerX: startDef.x,
    playerY: startDef.y,
    travelTargetX: null,
    travelTargetY: null,
    travelTargetSettlementId: null,
    travelEtaSec: 0,
    activeEncounter: null,
    battleLog: [],
    worldEvents: [
      { id: 'ev_start', text: `${heroBase.name} raised their banner outside ${startDef.name}.`, day: 1 },
    ],
    arenaWins: 0,
    newGamePlus: 0,
    debug: { ...DEFAULT_DEBUG },
    shopCache: {},
  };
}

export function createNewGamePlusState(prev: GameState): GameState {
  const nextCycle = (prev.newGamePlus ?? 0) + 1;
  const faction = prev.hero.faction;
  const startId = FACTIONS[faction]?.startingSettlementId || 'oakford';
  const startDef = SETTLEMENT_MAP[startId] || SETTLEMENTS[0];

  const settlements: Record<string, SettlementState> = {};
  for (const s of SETTLEMENTS) {
    let garrison: ArmyStack[] = [];
    for (const g of s.garrisonComposition) {
      const scaledCount = Math.max(1, Math.ceil(g.count * (1 + nextCycle * 0.2)));
      const scaledXp = Math.max(0, (s.difficulty - 1) * 90 + nextCycle * 140);
      garrison = addUnitsToArmy(garrison, g.unitId, scaledCount, scaledXp);
    }
    settlements[s.id] = {
      id: s.id,
      owner: s.initialOwner,
      garrison,
      upgrades: { barracks: 0, market: 0, fortifications: 0, eliteHall: 0 },
      security: Math.min(100, 78 + nextCycle * 5),
      reputation: s.faction === faction ? 15 : 0,
      governorName: s.rulerName,
      taxPending: 0,
      conqueredOnce: false,
      championDefeated: false,
    };
  }

  const factionRelations: Record<FactionId, number> = {
    aurellian: faction === 'aurellian' ? 45 : 0,
    shogunate: faction === 'shogunate' ? 45 : 0,
    northern: faction === 'northern' ? 45 : 0,
    steppe: faction === 'steppe' ? 45 : 0,
    sunfire: faction === 'sunfire' ? 45 : 0,
    merchant: faction === 'merchant' ? 45 : 10,
    bandits: -75,
    neutral: 15,
    player: 100,
  };

  const derived = computeHeroStats(prev.hero);
  const ngTitle = `Emperor NG+${nextCycle}`;
  const titles = Array.from(new Set([...prev.hero.titles, 'Continent Conqueror', ngTitle]));

  return {
    ...prev,
    day: 1,
    hour: 8,
    newGamePlus: nextCycle,
    hero: {
      ...prev.hero,
      hp: derived.maxHp,
      energy: derived.maxEnergy,
      stamina: derived.maxStamina,
      titles,
      activeTitle: ngTitle,
    },
    settlements,
    factionRelations,
    worldArmies: spawnInitialWorldArmies(),
    currentSettlementId: null,
    homeSettlementId: startId,
    entryPasses: {},
    tavernHires: {},
    dayProgressSec: 0,
    restedLast: false,
    playerX: startDef.x,
    playerY: startDef.y,
    travelTargetX: null,
    travelTargetY: null,
    travelTargetSettlementId: null,
    travelEtaSec: 0,
    activeEncounter: null,
    worldEvents: [
      {
        id: `ev_ngp_${Date.now()}`,
        text: `${prev.hero.name} began New Game+${nextCycle}! Enemy forces grew stronger and troop costs rose.`,
        day: 1,
      },
      ...prev.worldEvents.slice(0, 19),
    ],
  };
}

