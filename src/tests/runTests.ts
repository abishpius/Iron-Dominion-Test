import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateDamage } from '../game/systems/CombatSystem';
import { createNewGamePlusState, createNewGameState } from '../stores/gameStore';
import { allocateAttribute, checkSkillRequirements, grantHeroXp, upgradeSkill } from '../game/systems/ProgressionSystem';
import { checkItemRequirements, getRefineCost } from '../game/systems/EquipmentSystem';
import { addUnitsToArmy, canFitPromotion, getArmyCapacity, getArmyUpkeep, getRecruitmentCost, getUsedCapacity, promoteStack } from '../game/systems/ArmySystem';
import { acceptQuest, canPostContract, completeQuest, progressQuests } from '../game/systems/QuestSystem';
import { generateBattleLoot } from '../game/systems/LootSystem';
import {
  getNgPlusEnemyMult,
  getNgPlusTroopCostMult,
  getUnconqueredSettlements,
  isWorldConquered,
  transferSettlementOwnership,
} from '../game/systems/ConquestSystem';
import { applyMaterialDiscount, applyTownDiscount, canAfford, getSettlementDailyIncome, getShopPrice, spendGold } from '../game/systems/EconomySystem';
import {
  canChangeDifficulty,
  countSoldiers,
  describeDifficulty,
  getDefeatGoldLoss,
  getDifficultyEnemyMult,
  getIncomeMult,
  getLivesLeft,
} from '../game/systems/DifficultySystem';
import { getAssaultBosses, rollEncounterBoss } from '../game/systems/Bosses';
import { getRecruitPriceMultiplier, getRecruitStartingXp } from '../game/systems/SettlementUpgrades';
import { advanceBattleTime, advanceTravelTime, restUntilTomorrow, TRAVEL_SECONDS_PER_DAY } from '../game/systems/CalendarSystem';
import { attacksOnContact, canEnterFreely, checkGates, canUseBarracks, isAtWarWith, isHostileSettlement, getEntryFee, getRecruitCostAt, payEntryFee, recruitAt } from '../game/systems/SettlementAccess';
import { ARMY_FRAME, CROWN_FRAME, drawArmyIcon, drawCrownIcon, drawSettlementIcon, SETTLEMENT_FRAME } from '../game/animations/MapIcons';
import { getMapViewHeight, getViewRect } from '../game/systems/WorldView';
import { getKingdomAt } from '../game/systems/KingdomRegions';
import { buildScore, chordToMidi, parseMelody } from '../game/audio/music/score';
import { SONGS } from '../game/audio/music/songs';
import { describeWorldActivity, respawnWorldArmies, spawnInitialWorldArmies } from '../game/systems/WorldEventSystem';
import { getRankForXp } from '../game/systems/ArmySystem';
import { migrateSave } from '../persistence/migrateSave';
import { DifficultyMode, SAVE_VERSION } from '../data/types';
import { computeHeroStats } from '../game/systems/CharacterSystem';
import { getActiveSkillPower } from '../game/systems/ActiveSkillPower';
import { generateRepeatableQuest } from '../data/quests';
import { getGuardType, isTwoHandedMelee, needsBothHands } from '../game/systems/BlockSystem';
import { exportSaveJson, getFreeSaveSlots, parseImportedSaveJson, SAVE_SLOT_LIMIT } from '../persistence/saveDb';
import { createItemInstance } from '../data/items';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { SKILLS } from '../data/skills';
import { SETTLEMENT_MAP, SETTLEMENTS } from '../data/settlements';
import { HERO_ARCHETYPES } from '../data/characters';
import { UNIT_LIST } from '../data/units';
import { ALL_ITEMS_LIST } from '../data/items';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS  ${name}`);
}

test('Data completeness: 6 factions, 12 heroes, 40+ settlements, 100+ items, 50+ units', () => {
  assert.equal(HERO_ARCHETYPES.length, 12);
  assert.ok(SETTLEMENTS.length >= 42, `Expected >=42 settlements, got ${SETTLEMENTS.length}`);
  assert.ok(UNIT_LIST.length >= 50, `Expected >=50 units, got ${UNIT_LIST.length}`);
  assert.ok(ALL_ITEMS_LIST.length >= 100, `Expected >=100 items, got ${ALL_ITEMS_LIST.length}`);
});

test('Damage calculation: armor mitigation, penetration, crit, block, dodge, anti-cav', () => {
  const base = calculateDamage({
    weaponDamage: 50, attributeBonus: 10, proficiencyBonus: 10,
    armorPen: 0, defenderArmor: 100, critChance: 0, rng: () => 0.99,
  });
  assert.equal(base.finalDamage, 35); // 70 * (1 - 0.5) = 35

  const pen = calculateDamage({
    weaponDamage: 50, attributeBonus: 10, proficiencyBonus: 10,
    armorPen: 0.5, defenderArmor: 100, critChance: 0, rng: () => 0.99,
  });
  assert.ok(pen.finalDamage > base.finalDamage);

  const crit = calculateDamage({
    weaponDamage: 50, attributeBonus: 10, proficiencyBonus: 10,
    armorPen: 0, defenderArmor: 0, critChance: 1, rng: () => 0,
  });
  assert.equal(crit.isCrit, true);
  assert.equal(crit.finalDamage, Math.round(70 * 1.75));

  const dodged = calculateDamage({
    weaponDamage: 90, attributeBonus: 20, proficiencyBonus: 20,
    armorPen: 0, defenderArmor: 0, critChance: 0, isDodged: true,
  });
  assert.equal(dodged.finalDamage, 0);

  const antiCav = calculateDamage({
    weaponDamage: 40, attributeBonus: 0, proficiencyBonus: 0,
    armorPen: 0, defenderArmor: 0, critChance: 0, attackerWeapon: 'spear', defenderIsMounted: true, rng: () => 0.99,
  });
  assert.equal(antiCav.finalDamage, 58);
});

test('Progression: XP grant, level-up points, attribute allocation', () => {
  const state = createNewGameState({
    heroName: 'TestKnight', archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#294c8a', custom: false },
    difficulty: 'normal',
  });
  const leveled = grantHeroXp(state.hero, 600);
  assert.ok(leveled.levelsGained >= 2);
  assert.equal(leveled.hero.attributePoints, leveled.levelsGained * 5);
  assert.equal(leveled.hero.proficiencyPoints, leveled.levelsGained * 2);
  assert.equal(leveled.hero.skillPoints, leveled.levelsGained);

  const beforeStr = leveled.hero.attributes.strength;
  const allocated = allocateAttribute(leveled.hero, 'strength', 2);
  assert.equal(allocated.attributes.strength, beforeStr + 2);
  assert.equal(allocated.attributePoints, leveled.hero.attributePoints - 2);
});

test('Equipment & skill requirements validation', () => {
  const state = createNewGameState({
    heroName: 'Rookie', archetypeId: 'shadowblade',
    appearance: { gender: 'female', skinTone: '#e0b48d', hairColor: '#261a12', hairStyle: 'braid', cloakColor: '#8c2222', custom: false },
    difficulty: 'normal',
  });
  const legendSword = createItemInstance('wpn_monarch_greatsword');
  assert.equal(checkItemRequirements(state.hero, legendSword).ok, false);

  const highSkill = SKILLS['war_execution'];
  assert.equal(checkSkillRequirements(state.hero, highSkill).ok, false);

  const withPt = { ...state.hero, skillPoints: 1 };
  const upgraded = upgradeSkill(withPt, 'grd_shield_bash');
  assert.equal(upgraded.skills['grd_shield_bash'], 1);
  assert.equal(upgraded.skillPoints, 0);

  assert.ok(getRefineCost(legendSword).gold > 0);
});

test('Army capacity, recruitment cost, and promotions', () => {
  const state = createNewGameState({
    heroName: 'Captain', archetypeId: 'mercenary_captain',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#2c6b5d', custom: false },
    difficulty: 'normal',
  });
  const cap = getArmyCapacity(state);
  assert.ok(cap >= 39, `Expected leadership 18 capacity >= 39, got ${cap}`);
  const cost = getRecruitmentCost('aur_militia', 5, 1, false);
  assert.equal(cost, 200);
  const freeCost = getRecruitmentCost('aur_militia', 5, 1, true);
  assert.equal(freeCost, 0);

  let army = addUnitsToArmy([], 'aur_militia', 4, 80);
  assert.equal(getUsedCapacity(army), 4);
  army = promoteStack(army, army[0].stackId, 'aur_footman', 2);
  assert.equal(army.find((s) => s.unitId === 'aur_footman')?.count, 2);
  assert.equal(getArmyUpkeep(army, false), 0);
});

test('Quest progression, completion rewards, and loot generation', () => {
  let state = createNewGameState({
    heroName: 'QuestsHero', archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#294c8a', custom: false },
    difficulty: 'normal',
  });
  const q = state.quests.find((x) => x.stages[0]?.targetType === 'defeat_army' && x.stages.length === 1);
  if (q) {
    state = { ...state, quests: state.quests.map((x) => (x.id === q.id ? { ...x, status: 'active' } : x)) };
    const startGold = state.gold;
    const progressed = progressQuests(state, { kind: 'defeat_army', questId: q.id });
    assert.equal(progressed.state.quests.find((x) => x.id === q.id)?.status, 'ready');
    const finished = completeQuest(progressed.state, q.id);
    assert.equal(finished.gold, startGold + q.rewardGold);
  }
  const loot = generateBattleLoot('aurellian', 5, 18, true);
  assert.ok(loot.items.length >= 1);
  assert.ok(loot.runes.length >= 1);
});

test('Settlement conquest, debug infinite gold, and JSON save roundtrip', () => {
  let state = createNewGameState({
    heroName: 'Conqueror', archetypeId: 'berserker',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#8c5f2c', hairStyle: 'short', cloakColor: '#3d6b80', custom: false },
    difficulty: 'normal',
  });
  const beforeGold = state.gold;
  assert.equal(applyTownDiscount(200, state, 'oakford'), 200);
  state = transferSettlementOwnership(state, 'oakford', 'player', true);
  assert.equal(state.settlements['oakford'].owner, 'player');
  assert.equal(applyTownDiscount(200, state, 'oakford'), 100);
  assert.equal(applyTownDiscount(35, state, 'oakford'), 18);
  assert.equal(applyMaterialDiscount(2, state, 'oakford'), 1);
  assert.ok(state.gold > beforeGold);

  // Infinite Gold debug bypasses cost cleanly without corrupting gold
  state = { ...state, debug: { ...state.debug, infiniteGold: true } };
  assert.equal(canAfford(state, 9999999), true);
  const afterSpend = spendGold(state, 9999999);
  assert.equal(afterSpend.gold, state.gold);

  // Export & parse JSON roundtrip
  const json = exportSaveJson(state);
  const restored = parseImportedSaveJson(json);
  assert.ok(restored !== null);
  assert.equal(restored!.hero.name, 'Conqueror');
  assert.equal(restored!.settlements['oakford'].owner, 'player');
});

test('Unique conquered color, unconquered tracking, and New Game+ scaling', () => {
  const playerColor = FACTIONS.player.primaryColor.toLowerCase();
  for (const fid of [...PLAYABLE_FACTIONS, 'neutral', 'bandits'] as const) {
    assert.notEqual(playerColor, FACTIONS[fid].primaryColor.toLowerCase());
  }

  let state = createNewGameState({
    heroName: 'Sovereign', archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#9b26b6', custom: false },
    difficulty: 'normal',
  });
  state.gold = 12345;
  state.hero.level = 15;
  assert.equal(getUnconqueredSettlements(state).length, SETTLEMENTS.length);
  assert.equal(isWorldConquered(state), false);

  for (const s of SETTLEMENTS) {
    state = transferSettlementOwnership(state, s.id, 'player', false);
  }
  assert.equal(getUnconqueredSettlements(state).length, 0);
  assert.equal(isWorldConquered(state), true);

  const ng = createNewGamePlusState(state);
  assert.equal(ng.newGamePlus, 1);
  assert.equal(ng.hero.level, 15);
  assert.equal(ng.gold, 12345);
  assert.equal(isWorldConquered(ng), false);
  assert.equal(getUnconqueredSettlements(ng).length, SETTLEMENTS.length);
  assert.ok(getNgPlusEnemyMult(1) > 1);
  assert.ok(getNgPlusTroopCostMult(1) > 1);
});

function newState(difficulty: DifficultyMode = 'normal') {
  return createNewGameState({
    heroName: 'Tester', archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#294c8a', custom: false },
    difficulty,
  });
}

test('Conquest in battle does not pay the reward a second time', () => {
  const state = newState();
  const after = transferSettlementOwnership(state, 'oakford', 'player', false);
  assert.equal(after.gold, state.gold);
  assert.equal(after.hero.xp, state.hero.xp);
  assert.ok(after.fame > state.fame);
  assert.equal(after.settlements.oakford.conqueredOnce, true);
});

test('Every settlement upgrade has an effect', () => {
  const owned = transferSettlementOwnership(newState(), 'oakford', 'player', false);
  const withUpgrade = (kind: 'barracks' | 'market' | 'fortifications' | 'eliteHall', level: number) => {
    const st = owned.settlements.oakford;
    return { ...owned, settlements: { ...owned.settlements, oakford: { ...st, upgrades: { ...st.upgrades, [kind]: level } } } };
  };
  assert.ok(getRecruitPriceMultiplier(withUpgrade('barracks', 3), 'oakford') < getRecruitPriceMultiplier(owned, 'oakford'));
  assert.ok(getSettlementDailyIncome(withUpgrade('market', 1), 'oakford') > getSettlementDailyIncome(owned, 'oakford'));
  assert.ok(getSettlementDailyIncome(withUpgrade('fortifications', 3), 'oakford') > getSettlementDailyIncome(owned, 'oakford'));
  assert.equal(getRankForXp(getRecruitStartingXp(owned, 'oakford')), 'Recruit');
  assert.equal(getRankForXp(getRecruitStartingXp(withUpgrade('eliteHall', 1), 'oakford')), 'Trained');
  assert.equal(getRankForXp(getRecruitStartingXp(withUpgrade('eliteHall', 3), 'oakford')), 'Veteran');
});

test('Hardcore is the harshest difficulty', () => {
  for (const d of ['casual', 'normal', 'veteran', 'warlord'] as const) {
    assert.ok(getDifficultyEnemyMult('hardcore') > getDifficultyEnemyMult(d));
    assert.ok(getDefeatGoldLoss('hardcore') > getDefeatGoldLoss(d));
  }
});

test('Each difficulty has its enemy numbers, gold loss and income', () => {
  const table = { casual: [0.8, 100, 0.1, 1], normal: [1, 100, 0.15, 1], veteran: [1.25, 115, 0.2, 0.9], warlord: [1.5, 130, 0.3, 0.8], hardcore: [1.75, 150, 0.4, 0.7] };
  for (const [id, expected] of Object.entries(table)) {
    const d = id as DifficultyMode;
    assert.deepEqual([getDifficultyEnemyMult(d), countSoldiers([{ count: 100 }], d), getDefeatGoldLoss(d), getIncomeMult(d)], expected);
  }
});

test('Bosses defend cities according to the difficulty', () => {
  const capital = SETTLEMENT_MAP.winterhold;
  const fortress = SETTLEMENT_MAP.silverkeep;
  const bars = (def: typeof capital, stages: number, d: DifficultyMode) => {
    const { championUnitId, bosses } = getAssaultBosses(def, stages, stages, d);
    return [Boolean(championUnitId), ...bosses.map((b) => b.healthBars)];
  };
  const result = (['casual', 'normal', 'veteran', 'warlord', 'hardcore'] as const).map((d) => [bars(capital, 3, d), bars(fortress, 2, d)]);
  assert.deepEqual(result, [
    [[false], [false]],
    [[true], [false]],
    [[true], [false]],
    [[true], [false, 2]],
    [[true, 3], [false, 2]],
  ]);
  assert.ok(getAssaultBosses(fortress, 2, 2, 'warlord').bosses[0].strength < 1);
  assert.deepEqual(getAssaultBosses(capital, 2, 3, 'hardcore'), { bosses: [] });
  assert.deepEqual(getAssaultBosses(fortress, 1, 2, 'hardcore'), { bosses: [] });
  assert.equal(rollEncounterBoss('warlord', 3, () => 0), undefined);
  assert.equal(rollEncounterBoss('hardcore', 3, () => 0)?.healthBars, 2);
  assert.equal(rollEncounterBoss('hardcore', 3, () => 0.99), undefined);
});

test('Hardcore limits the army to 100 and gives 3 lives', () => {
  const at = (difficulty: DifficultyMode, leadership: number) => {
    const s = newState();
    return { ...s, difficulty, hero: { ...s.hero, attributes: { ...s.hero.attributes, leadership } } };
  };
  assert.ok(getArmyCapacity(at('warlord', 200)) > 100);
  assert.equal(getArmyCapacity(at('hardcore', 200)), 100);
  assert.equal(getArmyCapacity(at('hardcore', 5)), getArmyCapacity(at('normal', 5)));
  assert.equal(getLivesLeft({ difficulty: 'warlord' }), null);
  assert.deepEqual([undefined, 1, 3, 4].map((livesLost) => getLivesLeft({ difficulty: 'hardcore', livesLost })), [3, 2, 0, 0]);
  assert.ok(canChangeDifficulty('casual', 'warlord'));
  assert.ok(!canChangeDifficulty('casual', 'hardcore') && !canChangeDifficulty('hardcore', 'casual'));
});

test('Defeated world armies return without duplicates', () => {
  const state = { ...newState(), playerX: 0, playerY: 0 };
  const total = state.worldArmies.length;
  assert.equal(respawnWorldArmies(state, () => 0).length, total);

  const thinned = { ...state, worldArmies: state.worldArmies.slice(5) };
  assert.equal(respawnWorldArmies(thinned, () => 1).length, total - 5);
  const refilled = respawnWorldArmies(thinned, () => 0);
  assert.equal(refilled.length, total);
  assert.equal(new Set(refilled.map((a) => a.id)).size, total);

  const capital = FACTIONS.aurellian.capitalId;
  const noPatrols = transferSettlementOwnership({ ...state, worldArmies: [] }, capital, 'player', false);
  assert.ok(!respawnWorldArmies(noPatrols, () => 0).some((a) => a.kind === 'patrol' && a.faction === 'aurellian'));
});

test('Saves: old ones are upgraded, bad or newer ones are rejected', () => {
  const state = newState('veteran');
  state.gold = 777;
  assert.deepEqual(migrateSave(structuredClone(state)), state);

  const old = JSON.parse(JSON.stringify(state));
  delete old.version;
  delete old.debug;
  delete old.newGamePlus;
  delete old.hero.antidotes;
  delete old.settlements.oakford.upgrades.eliteHall;
  delete old.settlements[FACTIONS.steppe.capitalId];
  const upgraded = migrateSave(old)!;
  assert.equal(upgraded.version, SAVE_VERSION);
  assert.equal(upgraded.gold, 777);
  assert.equal(upgraded.difficulty, 'veteran');
  assert.equal(upgraded.debug.damageMultiplier, 1);
  assert.equal(upgraded.newGamePlus, 0);
  assert.equal(upgraded.hero.antidotes, 1);
  assert.equal(upgraded.settlements.oakford.upgrades.eliteHall, 0);
  assert.ok(upgraded.settlements[FACTIONS.steppe.capitalId]);

  assert.equal(migrateSave({ ...state, version: SAVE_VERSION + 1 }), null);
  assert.equal(migrateSave(undefined), null);
  assert.equal(migrateSave({ hero: {}, settlements: {}, army: [] }), null);
  assert.equal(parseImportedSaveJson('not json'), null);
});

test('Backstab, Trample, Mounted Archery and Last Stand scale with rank', () => {
  const { hero } = newState();
  const riding = {
    ...hero, isMounted: true,
    equipment: { ...hero.equipment, primaryWeapon: createItemInstance('wpn_shortbow'), mount: createItemInstance('mnt_sumpter') },
  };
  const withSkill = (h: typeof hero, id: string, rank: number) => computeHeroStats({ ...h, skills: { ...h.skills, [id]: rank } });

  const base = computeHeroStats(riding);
  assert.equal(base.activeIsRanged, true);
  assert.ok(Math.abs(withSkill(riding, 'cav_mounted_archery', 5).activeDamage / base.activeDamage - 1.4) < 0.03);
  assert.equal(withSkill({ ...riding, isMounted: false }, 'cav_mounted_archery', 5).activeDamage,
    computeHeroStats({ ...riding, isMounted: false }).activeDamage);
  assert.equal(withSkill(riding, 'cav_trample', 3).trampleDamage, 36);
  assert.equal(withSkill({ ...riding, isMounted: false }, 'cav_trample', 3).trampleDamage, 0);
  assert.ok(Math.abs(withSkill(hero, 'grd_last_stand', 5).lastStandResist - 0.3) < 1e-9);
  assert.equal(withSkill(hero, 'grd_last_stand', 5).lastStandRegen, 10);

  const hit = (isBackstab: boolean, forceCrit: boolean, backstabBonus: number) => calculateDamage({
    weaponDamage: 100, attributeBonus: 0, proficiencyBonus: 0, armorPen: 0, defenderArmor: 0,
    critChance: 0, critMultiplier: 2, forceCrit, isBackstab, backstabBonus,
  }).finalDamage;
  assert.equal(hit(true, false, 0), 100);
  assert.equal(hit(false, false, 0.9), 100);
  assert.equal(hit(true, false, 0.9), 190);
  assert.equal(hit(false, true, 0.9), 380);
});

test('Every rank of the timed combat abilities makes them stronger', () => {
  const ids = [
    'grd_iron_skin', 'grd_shield_wall', 'war_battle_rage', 'rng_rapid_fire', 'cav_cavalry_charge',
    'cav_thunder_charge', 'ass_poison_blade', 'cmd_rally', 'cmd_battle_orders', 'cmd_defensive_orders', 'cmd_reinforcement',
  ];
  const total = (id: string, rank: number) =>
    Object.values(getActiveSkillPower({ [id]: rank }))
      .flatMap((v) => (typeof v === 'number' ? [v] : Object.values(v as object) as number[]))
      .reduce((a, b) => a + b, 0);
  for (const id of ids) {
    assert.ok(SKILLS[id], `Unknown skill ${id}`);
    for (let rank = 1; rank < SKILLS[id].maxRank; rank++) {
      assert.ok(total(id, rank + 1) > total(id, rank), `${id} rank ${rank + 1} adds nothing`);
    }
  }
  const max = getActiveSkillPower(Object.fromEntries(ids.map((id) => [id, 5])));
  assert.ok(max.ironSkinReduction < 0.75);
  assert.ok(max.thunderCharge.damageMult > max.cavalryCharge.damageMult);
  assert.deepEqual(getActiveSkillPower({}), getActiveSkillPower(Object.fromEntries(ids.map((id) => [id, 1]))));
});

test('Quests: only the matching battle counts, and held towns satisfy conquest goals', () => {
  let state = newState();
  const bounty = (id: string): typeof state.quests[number] => ({
    ...state.quests[0], id, isChain: false, status: 'active', currentStage: 0,
    stages: [{ id: 's', title: 't', description: '', targetType: 'defeat_army', targetCount: 1, progress: 0 }],
  });
  const two = { ...state, quests: [bounty('a'), bounty('b')] };
  const status = (s: typeof state, id: string) => s.quests.find((q) => q.id === id)?.status;
  assert.equal(status(progressQuests(two, { kind: 'defeat_army' }).state, 'a'), 'active');
  const won = progressQuests(two, { kind: 'defeat_army', questId: 'a' }).state;
  assert.equal(status(won, 'a'), 'ready');
  assert.equal(status(won, 'b'), 'active');

  state = transferSettlementOwnership(state, 'redwood_hideout', 'player', false);
  state = acceptQuest(state, 'chain_aur_1');
  assert.equal(status(state, 'chain_aur_1'), 'active');
  assert.equal(status(progressQuests(state, { kind: 'defeat_army', questId: 'chain_aur_1' }).state, 'chain_aur_1'), 'ready');
  const capital = transferSettlementOwnership(newState(), 'crownspire', 'player', false);
  assert.equal(status(acceptQuest(capital, 'chain_aur_3'), 'chain_aur_3'), 'ready');
});

test('Contract boards and finished contracts are capped', () => {
  let state = { ...newState(), quests: [] as ReturnType<typeof newState>['quests'] };
  for (let i = 0; i < 3; i++) {
    assert.equal(canPostContract(state, 'oakford'), true);
    state = { ...state, quests: [generateRepeatableQuest('oakford', 1), ...state.quests] };
  }
  assert.equal(canPostContract(state, 'oakford'), false);
  for (let i = 0; i < 40; i++) {
    const q = { ...generateRepeatableQuest('oakford', 1), status: 'ready' as const };
    state = completeQuest({ ...state, quests: [q, ...state.quests] }, q.id);
  }
  assert.equal(state.quests.filter((q) => q.status === 'completed').length, 20);
  assert.equal(state.quests.filter((q) => q.status === 'available').length, 3);
});

test('Promotions respect army capacity', () => {
  const state = newState();
  const heavier = UNIT_LIST.find((u) => u.leadershipCost > 1 && !u.id.startsWith('champ_'))!;
  const full = { ...state, army: addUnitsToArmy([], 'aur_militia', getArmyCapacity(state)) };
  assert.equal(canFitPromotion(full, 'aur_militia', 'aur_footman'), true);
  assert.equal(canFitPromotion(full, 'aur_militia', heavier.id), false);
});

test('Commander passives strengthen soldiers', () => {
  const { hero } = newState();
  const stats = computeHeroStats({ ...hero, skills: { cmd_inspiring_presence: 3, cmd_grand_commander: 2 } });
  assert.equal(stats.allyArmorBonus, 12);
  assert.ok(Math.abs(stats.troopXpMult - 1.2) < 1e-9);
  assert.notEqual(newState().campaignId, newState().campaignId);
});

test('Block strength depends on the guard and on the attacking weapon', () => {
  const blocked = (defenderGuard: 'shield' | 'twoHanded' | 'light', attackerIsTwoHanded: boolean) => calculateDamage({
    weaponDamage: 100, attributeBonus: 0, proficiencyBonus: 0, armorPen: 0, defenderArmor: 0,
    critChance: 0, isBlocked: true, defenderGuard, attackerIsTwoHanded,
  }).finalDamage;
  assert.deepEqual([blocked('shield', false), blocked('shield', true)], [35, 50]);
  assert.deepEqual([blocked('twoHanded', false), blocked('twoHanded', true)], [50, 75]);
  assert.deepEqual([blocked('light', false), blocked('light', true)], [65, 85]);
  assert.equal(getGuardType(true, false), 'shield');
  assert.equal(getGuardType(false, true), 'twoHanded');
});

test('Shields are stowed while the weapon in hand needs both hands', () => {
  const { hero } = newState(); // sword and kite shield, with a crossbow as second weapon
  const armed = computeHeroStats(hero);
  assert.equal(armed.shieldActive, true);

  const without = { ...hero, equipment: { ...hero.equipment, offHand: undefined } };
  const crossbow = computeHeroStats({ ...hero, activeWeaponSet: 'secondary' });
  assert.equal(crossbow.shieldActive, false);
  assert.equal(crossbow.activeIsTwoHanded, false);
  assert.deepEqual(crossbow, computeHeroStats({ ...without, activeWeaponSet: 'secondary' }));

  for (const id of ['wpn_crusader_greatsword', 'wpn_greataxe_iron', 'wpn_dragon_odachi']) {
    const primaryWeapon = createItemInstance(id);
    const stats = computeHeroStats({ ...hero, equipment: { ...hero.equipment, primaryWeapon } });
    assert.equal(needsBothHands(primaryWeapon), true, id);
    assert.equal(stats.shieldActive, false, id);
    assert.equal(stats.activeIsTwoHanded, true, id);
    assert.ok(stats.blockChance >= 0.12 && stats.blockChance <= 0.45, id);
    assert.deepEqual(stats, computeHeroStats({ ...without, equipment: { ...without.equipment, primaryWeapon } }));
  }
  for (const u of UNIT_LIST) assert.ok(!(u.hasShield && isTwoHandedMelee(u.weaponType)), `${u.id} has a shield and a two-handed weapon`);
});

test('Campaign rule descriptions match the real numbers', () => {
  assert.equal(describeDifficulty('casual'), 'Enemies have 20% less health and damage. Capitals have no boss. Losing a battle costs 10% of your gold.');
  assert.equal(describeDifficulty('normal'), 'Enemies have standard health and damage. Losing a battle costs 15% of your gold.');
  assert.equal(
    describeDifficulty('warlord'),
    'Enemies have 50% more health and damage, and 30% more soldiers. Bosses have 2 health bars. 4-star cities have a boss too. Your settlements pay 20% less. Losing a battle costs 30% of your gold.'
  );
  assert.equal(describeDifficulty('hardcore'), "Not for the faint of heart. 3 lives and you're out.");
  assert.match(describeWorldActivity('classic'), /slowly.*about 8 days/);
  assert.match(describeWorldActivity('living'), /quickly.*about 5 days/);
  assert.match(describeWorldActivity('warlord'), /very quickly.*about 3 days/);
});

test('Travel time adds up to days across stops and saves', () => {
  let state = newState();
  const town = SETTLEMENTS[0].id;
  state = transferSettlementOwnership(state, town, 'player', false);
  const tax = state.settlements[town].taxPending;
  state = advanceTravelTime(state, TRAVEL_SECONDS_PER_DAY * 0.6);
  assert.equal(state.day, 1);
  state = migrateSave(JSON.parse(JSON.stringify(state)))!;
  state = advanceTravelTime(state, TRAVEL_SECONDS_PER_DAY * 0.6);
  assert.equal(state.day, 2);
  assert.ok(Math.abs(state.dayProgressSec! - TRAVEL_SECONDS_PER_DAY * 0.2) < 1e-9);
  assert.ok(state.settlements[town].taxPending > tax);
});

test('Battles take half a day and repeated rests earn no extra taxes', () => {
  const town = SETTLEMENTS[0].id;
  let state = transferSettlementOwnership(newState(), town, 'player', false);
  const income = getSettlementDailyIncome(state, town);
  const tax = () => state.settlements[town].taxPending;
  const start = tax();

  state = advanceBattleTime(state);
  assert.equal(state.day, 1);
  state = advanceBattleTime(state);
  assert.deepEqual([state.day, tax()], [2, start + income]);

  state = restUntilTomorrow(advanceTravelTime(state, 3));
  assert.deepEqual([state.day, state.dayProgressSec, tax()], [3, 0, start + income * 2]);
  state = restUntilTomorrow(state);
  assert.deepEqual([state.day, tax()], [4, start + income * 2]);
  state = restUntilTomorrow(advanceBattleTime(state));
  assert.deepEqual([state.day, tax()], [5, start + income * 3]);
  state = restUntilTomorrow(advanceTravelTime(state, TRAVEL_SECONDS_PER_DAY));
  assert.deepEqual([state.day, tax()], [7, start + income * 5]);
});

test('Barracks only serve the home settlement and conquered ones', () => {
  const state = { ...newState(), gold: 5000 };
  const home = state.homeSettlementId;
  assert.deepEqual(SETTLEMENTS.filter((s) => canUseBarracks(state, s.id)).map((s) => s.id), [home]);
  assert.equal(recruitAt(state, home, 'aur_militia', 1).error, undefined);
  assert.ok(recruitAt(state, 'highbrook', 'aur_militia', 1).error);
  const conquered = transferSettlementOwnership(state, 'willowrest', 'player', false);
  assert.equal(canUseBarracks(conquered, 'willowrest'), true);
  for (const s of SETTLEMENTS) {
    if (s.faction === 'neutral' || s.faction === 'bandits') assert.ok(!s.services.includes('barracks'), s.id);
  }
  const { homeSettlementId: _, ...old } = { ...state, discoveredLocations: ['highbrook', 'oakford'] };
  assert.equal(migrateSave(old)!.homeSettlementId, 'highbrook');
});

test('Other kingdoms charge a daily entry fee that grows with city level', () => {
  const state = { ...newState(), gold: 1000 };
  for (const id of ['oakford', 'crownspire', 'westmill', 'iron_pass']) assert.equal(getEntryFee(state, id), 0, id);
  const fees = ['willowrest', 'mizuhara', 'red_lotus', 'dragonwatch', 'frost_isle', 'jade_throne'].map((id) => getEntryFee(state, id));
  assert.ok(fees.every((f, i) => f > (fees[i - 1] ?? 0)), fees.join());
  assert.equal(getEntryFee(transferSettlementOwnership(state, 'willowrest', 'player', false), 'willowrest'), 0);

  const paid = payEntryFee(state, 'willowrest')!;
  assert.equal(paid.gold, 1000 - fees[0]);
  assert.equal(getEntryFee(paid, 'willowrest'), 0);
  assert.equal(getEntryFee(paid, 'mizuhara'), fees[1]);
  assert.equal(getEntryFee(restUntilTomorrow(paid), 'willowrest'), fees[0]);
  assert.equal(payEntryFee({ ...state, gold: fees[0] - 1 }, 'willowrest'), null);
  assert.equal(getEntryFee(createNewGamePlusState(paid), 'willowrest'), fees[0]);
});

test('Taverns hire out one of each mercenary per day, at double price abroad', () => {
  const state = { ...newState(), gold: 9000 };
  const price = getRecruitCostAt(state, 'oakford', 'merc_veteran', 1);
  assert.equal(getRecruitCostAt(state, 'westmill', 'merc_veteran', 1), price);
  assert.ok(Math.abs(getRecruitCostAt(state, 'willowrest', 'merc_veteran', 1) - price * 2) <= 1);
  const hired = recruitAt(state, 'oakford', 'merc_veteran', 1).state;
  assert.equal(hired.gold, 9000 - price);
  assert.ok(recruitAt(hired, 'westmill', 'merc_veteran', 1).error);
  assert.equal(recruitAt(hired, 'westmill', 'merc_crossbow', 1).error, undefined);
  assert.equal(recruitAt(restUntilTomorrow(hired), 'oakford', 'merc_veteran', 1).error, undefined);
});

test('Conquering a kingdom settlement closes the rest of that kingdom', () => {
  const state = { ...newState(), gold: 9000 };
  const visiting = payEntryFee(state, 'mizuhara')!;
  assert.equal(canEnterFreely(visiting, 'mizuhara'), true);

  const war = transferSettlementOwnership(visiting, 'willowrest', 'player', false);
  assert.equal(isAtWarWith(war, 'shogunate'), true);
  for (const s of SETTLEMENTS) assert.equal(isHostileSettlement(war, s.id), s.faction === 'shogunate' && s.id !== 'willowrest', s.id);
  assert.equal(canEnterFreely(war, 'willowrest'), true);
  assert.equal(canEnterFreely(war, 'mizuhara'), false); // even though today was paid for
  assert.equal(payEntryFee(war, 'jade_throne'), null);
  assert.equal(canEnterFreely(transferSettlementOwnership(war, 'mizuhara', 'player', false), 'mizuhara'), true);

  // Taking land from the hero's own kingdom, free settlements or outlaws starts no war
  for (const id of ['highbrook', 'westmill', 'iron_pass']) {
    const after = transferSettlementOwnership(state, id, 'player', false);
    assert.ok(!SETTLEMENTS.some((s) => isHostileSettlement(after, s.id)), id);
  }
  assert.equal(isAtWarWith(createNewGamePlusState(war), 'shogunate'), false);
});

test('Every hero opens the Skills page on a tree they start with', () => {
  for (const a of HERO_ARCHETYPES) {
    assert.ok(a.startingSkills.some((id) => SKILLS[id].tree === a.mainSkillTree), a.id);
  }
});

test('Every kingdom has a well-formed song of its own', () => {
  for (const f of PLAYABLE_FACTIONS) assert.ok(f in SONGS, f);
  for (const [id, song] of Object.entries(SONGS)) {
    for (const [name, theme] of Object.entries(song.themes)) {
      const bars = parseMelody(theme.melody);
      const chords = theme.chords.split(' ');
      assert.equal(bars.length, chords.length, `${id} ${name}`);
      bars.forEach((bar, i) => {
        assert.equal(bar.reduce((sum, n) => sum + n.beats, 0), song.beatsPerBar, `${id} ${name} bar ${i + 1}`);
        const tones = chordToMidi(chords[i], 4).map((m) => m % 12);
        assert.ok(tones.includes(bar[0].midi! % 12), `${id} ${name} bar ${i + 1} starts off its chord`);
      });
    }
    const score = buildScore(song);
    assert.ok(score.events.every((e) => Number.isFinite(e.beat) && e.beat >= 0 && e.beat < score.beats), id);
  }
});

test('Map regions follow the nearest kingdom without flickering at borders', () => {
  for (const s of SETTLEMENTS) {
    if (PLAYABLE_FACTIONS.includes(s.faction)) assert.equal(getKingdomAt(s.x, s.y), s.faction, s.id);
    else assert.ok(PLAYABLE_FACTIONS.includes(getKingdomAt(s.x, s.y)), s.id);
  }
  // Walk from one capital to another, stepping back and forth at the border
  const [a, b] = ['crownspire', 'grand_portus'].map((id) => SETTLEMENTS.find((s) => s.id === id)!);
  let current = getKingdomAt(a.x, a.y);
  let changes = 0;
  for (let i = 0; i <= 200; i++) {
    const t = Math.min(1, i / 200 + (i % 2 ? 0.004 : 0));
    const now = getKingdomAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, current);
    if (now !== current) changes++;
    current = now;
  }
  assert.equal(current, 'merchant');
  assert.ok(changes <= 2, `changed ${changes} times`);
});

test('Every hero has their own battle model', () => {
  // Read as text: the module needs Phaser, which only loads in a browser
  const source = readFileSync(new URL('../game/animations/HeroModels.ts', import.meta.url), 'utf8');
  for (const a of HERO_ARCHETYPES) assert.match(source, new RegExp(`^  ${a.id}: \\{`, 'm'));
});

test('Shops outside the home kingdom add a tax until conquered', () => {
  const state = createNewGameState({
    heroName: 'Tester',
    archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#9f2b1c', custom: false },
    difficulty: 'normal',
    worldMode: 'classic',
  });
  assert.equal(getShopPrice(200, state, 'oakford'), 200);
  assert.equal(getShopPrice(200, state, 'willowrest'), 250);
  assert.equal(getShopPrice(200, state, 'westmill'), 250);
  assert.equal(getShopPrice(200, transferSettlementOwnership(state, 'willowrest', 'player', false), 'willowrest'), 100);
  assert.equal(getShopPrice(200, { ...state, debug: { ...state.debug, freePurchases: true } }, 'willowrest'), 0);
});

test('Bandits and enemy kingdoms attack on contact, other patrols do not', () => {
  const state = createNewGameState({
    heroName: 'Tester',
    archetypeId: 'knight_commander',
    appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#9f2b1c', custom: false },
    difficulty: 'normal',
    worldMode: 'classic',
  });
  const attackers = (s: typeof state) => new Set(s.worldArmies.filter((a) => attacksOnContact(s, a)).map((a) => a.faction));
  assert.deepEqual([...attackers(state)], ['bandits']);
  const atWar = transferSettlementOwnership(state, 'willowrest', 'player', false);
  assert.deepEqual([...attackers(atWar)].sort(), ['bandits', 'shogunate']);
});

test('Walking into a settlement enters it once, until the hero has moved away', () => {
  const { x, y } = SETTLEMENT_MAP.oakford;
  assert.deepEqual(checkGates(null, x - 0.02, y, true), { at: null, enter: null });
  assert.deepEqual(checkGates(null, x - 0.013, y, true), { at: 'oakford', enter: 'oakford' });
  // Not when starting out there, nor while wandering around it after a visit
  assert.deepEqual(checkGates(null, x, y, false), { at: 'oakford', enter: null });
  for (const d of [0, 0.013, 0.02, 0.028, 0.01]) assert.deepEqual(checkGates('oakford', x + d, y, true), { at: 'oakford', enter: null });
  assert.deepEqual(checkGates('oakford', x + 0.031, y, true), { at: null, enter: null });
  // Another settlement takes the hero in right away
  assert.equal(checkGates('oakford', SETTLEMENT_MAP.highbrook.x, SETTLEMENT_MAP.highbrook.y, true).enter, 'highbrook');
});

test('The view follows the hero and stays inside the world', () => {
  const middle = getViewRect(0.5, 0.5);
  assert.ok(Math.abs(middle.x + middle.w / 2 - 0.5) < 1e-9 && Math.abs(middle.y + middle.h / 2 - 0.5) < 1e-9);
  for (const s of [...SETTLEMENTS, { x: 0.06, y: 0.08 }, { x: 0.94, y: 0.92 }]) {
    const v = getViewRect(s.x, s.y);
    assert.ok(v.x > 0 && v.y > 0 && v.x + v.w < 1 && v.y + v.h < 1);
    assert.ok(s.x > v.x && s.x < v.x + v.w && s.y > v.y && s.y < v.y + v.h, 'the hero is off screen');
    const phone = getViewRect(s.x, s.y, getMapViewHeight(844, 344));
    assert.ok(phone.h < v.h && phone.y > 0 && phone.y + phone.h < 1 && s.y > phone.y && s.y < phone.y + phone.h, 'the hero is off a phone screen');
  }
  assert.equal(getMapViewHeight(1280, 720), 720);
  assert.equal(getMapViewHeight(0, 0), 720);
});

test('Players have five save slots, with one held for the auto-save', () => {
  const saves = (...ids: string[]) => ids.map((slotId) => ({ slotId }));
  assert.equal(SAVE_SLOT_LIMIT, 5);
  assert.equal(getFreeSaveSlots([]), 5);
  assert.equal(getFreeSaveSlots([], 'a'), 4);
  assert.equal(getFreeSaveSlots(saves('autosave_a', 'slot_1'), 'a'), 3);
  assert.equal(getFreeSaveSlots(saves('slot_1', 'slot_2', 'slot_3', 'slot_4'), 'a'), 0);
  assert.equal(getFreeSaveSlots(saves('autosave_a', 's1', 's2', 's3', 's4', 's5', 's6'), 'a'), 0);
});

test('Map icons fit their frames and differ by region, tier, owner and danger', () => {
  const record = (frame: { w: number; h: number; x: number; y: number }, draw: (g: any) => void) => {
    const calls: string[] = [];
    const check = (x: number, y: number) =>
      assert.ok(x >= -frame.x && x <= frame.w - frame.x && y >= -frame.y && y <= frame.h - frame.y, `drawn outside the icon at ${x}, ${y}`);
    const oval = (x: number, y: number, w: number, h: number) => (check(x - w / 2, y - h / 2), check(x + w / 2, y + h / 2));
    draw(
      new Proxy({}, {
        get: (_t, name) => (...args: any[]) => {
          calls.push(`${String(name)}${JSON.stringify(args)}`);
          if (String(name).endsWith('Points')) args[0].forEach((p: any) => check(p.x, p.y));
          if (String(name).endsWith('Ellipse')) oval(args[0], args[1], args[2], args[3]);
        },
      })
    );
    return calls.join();
  };
  const settlement = (s: (typeof SETTLEMENTS)[number], owner = s.initialOwner) =>
    record(SETTLEMENT_FRAME, (g) => drawSettlementIcon(g, s, owner));
  const looks = new Map<string, string>();
  for (const s of SETTLEMENTS) {
    looks.set(`${s.biome} ${s.tier} ${s.difficulty} ${s.initialOwner}`, settlement(s));
    assert.notEqual(settlement(s, 'player'), settlement(s));
  }
  assert.equal(new Set(looks.values()).size, looks.size);
  record(CROWN_FRAME, drawCrownIcon);
  for (const army of spawnInitialWorldArmies()) record(ARMY_FRAME, (g) => drawArmyIcon(g, army));
});

console.log(`\nALL ${passed} TESTS PASSED.`);
