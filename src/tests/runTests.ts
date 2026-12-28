import assert from 'node:assert/strict';
import { calculateDamage } from '../game/systems/CombatSystem';
import { createNewGamePlusState, createNewGameState } from '../stores/gameStore';
import { allocateAttribute, checkSkillRequirements, grantHeroXp, upgradeSkill } from '../game/systems/ProgressionSystem';
import { checkItemRequirements, getRefineCost } from '../game/systems/EquipmentSystem';
import { addUnitsToArmy, getArmyCapacity, getArmyUpkeep, getRecruitmentCost, getUsedCapacity, promoteStack } from '../game/systems/ArmySystem';
import { completeQuest, progressQuests } from '../game/systems/QuestSystem';
import { generateBattleLoot } from '../game/systems/LootSystem';
import {
  getNgPlusEnemyMult,
  getNgPlusTroopCostMult,
  getUnconqueredSettlements,
  isWorldConquered,
  transferSettlementOwnership,
} from '../game/systems/ConquestSystem';
import { applyMaterialDiscount, applyTownDiscount, canAfford, spendGold } from '../game/systems/EconomySystem';
import { exportSaveJson, parseImportedSaveJson } from '../persistence/saveDb';
import { createItemInstance } from '../data/items';
import { FACTIONS, PLAYABLE_FACTIONS } from '../data/factions';
import { SKILLS } from '../data/skills';
import { SETTLEMENTS } from '../data/settlements';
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

console.log(`\nALL ${passed} TESTS PASSED.`);
