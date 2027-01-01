/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  ActiveTab,
  AttributeKey,
  BattleConfig,
  BattleSummary,
  BuildingType,
  DebugSettings,
  EquipmentItem,
  EquipmentSlot,
  FormationPreset,
  FormationZone,
  GamePreferences,
  GameState,
  QuestState,
  ScreenMode,
  TacticalCommand,
  WeaponType,
} from './data/types';
import { SETTLEMENT_MAP, SETTLEMENTS } from './data/settlements';
import { FACTIONS } from './data/factions';
import { UNITS } from './data/units';
import { RUNE_LIST, RUNES } from './data/runes';
import { SKILLS, SKILL_LIST } from './data/skills';
import { CONSUMABLES } from './data/armor';
import { createItemInstance } from './data/items';
import { generateRepeatableQuest } from './data/quests';
import { createNewGamePlusState, createNewGameState } from './stores/gameStore';
import { BattleHudSnapshot, BattleResultPayload, BattleScene } from './game/scenes/BattleScene';
import { SiegeScene } from './game/scenes/SiegeScene';
import { ArenaScene } from './game/scenes/ArenaScene';
import { WorldMapScene } from './game/scenes/WorldMapScene';
import { TownScene } from './game/scenes/TownScene';
import { SoundEngine } from './game/audio/SoundEngine';
import { computeHeroStats } from './game/systems/CharacterSystem';
import { allocateAttribute, allocateProficiency, grantHeroXp, upgradeSkill, xpForLevel } from './game/systems/ProgressionSystem';
import {
  addUnitsToArmy,
  applyFormationPreset,
  canFitPromotion,
  promoteStack,
} from './game/systems/ArmySystem';
import {
  applyMaterialDiscount,
  applyTownDiscount,
  getShopPrice,
  canAfford,
  spendGold,
} from './game/systems/EconomySystem';
import {
  canSocketRune,
  getItemSellValue,
  getRefineChance,
  getRefineCost,
  getTargetSlotForItem,
} from './game/systems/EquipmentSystem';
import { generateBattleLoot } from './game/systems/LootSystem';
import { acceptQuest, canPostContract, completeQuest, progressQuests } from './game/systems/QuestSystem';
import {
  getNgPlusTroopCostMult,
  isWorldConquered,
  transferSettlementOwnership,
} from './game/systems/ConquestSystem';
import { getKingdomAt } from './game/systems/KingdomRegions';
import type { KingdomId } from './game/audio/music/songs';
import { getAssaultBosses } from './game/systems/Bosses';
import { canChangeDifficulty, getDefeatGoldLoss, getEnemyForce, getLivesLeft } from './game/systems/DifficultySystem';
import { checkGates, canEnterFreely, getEntryFee, isAtWarWith, isHostileSettlement, payEntryFee, recruitAt } from './game/systems/SettlementAccess';
import { advanceBattleTime, advanceTravelTime, restUntilTomorrow } from './game/systems/CalendarSystem';
import { rollTravelEncounter, tickWorldArmies } from './game/systems/WorldEventSystem';
import { autoSave, getFreeSaveSlots, listSaves, loadGame, SAVE_SLOT_LIMIT, saveLostLife } from './persistence/saveDb';
import { loadPreferences, savePreferences } from './persistence/preferences';

import { GameErrorBoundary } from './components/GameErrorBoundary';
import { TitleScreen } from './components/TitleScreen';
import { CharacterCreation } from './components/CharacterCreation';
import { GameHUD } from './components/GameHUD';
import { CityGateModal } from './components/CityGateModal';
import { WorldMapNavigation } from './components/WorldMapButton';
import { TownPanel } from './components/TownPanel';
import { BattleHUD } from './components/BattleHUD';
import { CharacterPanel } from './components/CharacterPanel';
import { InventoryPanel } from './components/InventoryPanel';
import { SkillsPanel } from './components/SkillsPanel';
import { ArmyPanel } from './components/ArmyPanel';
import { QuestsPanel } from './components/QuestsPanel';
import { KingdomPanel } from './components/KingdomPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { DebugSandboxPanel } from './components/DebugSandboxPanel';
import { SaveLoadModal } from './components/SaveLoadModal';
import { BattleResultsModal } from './components/BattleResultsModal';
import { EncounterModal } from './components/EncounterModal';
import { PreBattleModal } from './components/PreBattleModal';
import { VictoryModal } from './components/VictoryModal';
import { WorldOverview } from './components/WorldOverview';
import { ENTER_DISTANCE, RIDE_SPEED, WALK_SPEED, getMapViewHeight, MAP_VIEW_H } from './game/systems/WorldView';
import { BattleHUDProps } from './components/BattleHudParts';
import { TouchBattleHUD } from './components/TouchBattleHUD';
import { RotatePrompt } from './components/RotatePrompt';
import { isTouch, UPRIGHT_PHONE, useMediaQuery, useTouch } from './components/useTouch';

function IronAndDominionApp() {
  const [screen, setScreen] = useState<ScreenMode>('TITLE');
  const [activeTab, setActiveTab] = useState<ActiveTab>('world');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const stateRef = useRef<GameState | null>(null);
  stateRef.current = gameState;

  // Settlement whose guards are stopping the hero
  const [gateSettlementId, setGateSettlementId] = useState<string | null>(null);
  const atGatesRef = useRef<string | null>(null); // the settlement the hero is at or has just left
  const gateRef = useRef<string | null>(null);
  gateRef.current = gateSettlementId;

  const [prefs, setPrefs] = useState<GamePreferences>(() => loadPreferences());
  const [hasSaves, setHasSaves] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [activeBuilding, setActiveBuilding] = useState<BuildingType>('town_hall');
  const [preBattleSettlementId, setPreBattleSettlementId] = useState<string | null>(null);
  const [activeBattleConfig, setActiveBattleConfig] = useState<BattleConfig | null>(null);
  const [battleHud, setBattleHud] = useState<BattleHudSnapshot | null>(null);
  const [battleSummary, setBattleSummary] = useState<BattleSummary | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sandboxReturnToTitle, setSandboxReturnToTitle] = useState(false);
  const [victoryDismissed, setVictoryDismissed] = useState(false);

  // A dialog is open over the world map, so armies must wait
  const uprightRef = useRef(false);
  const mapCoveredRef = useRef(false);
  mapCoveredRef.current =
    showSaveModal ||
    uprightRef.current ||
    Boolean(gateSettlementId || preBattleSettlementId) ||
    Boolean(gameState && !victoryDismissed && isWorldConquered(gameState));

  const [mapViewHeight, setMapViewHeight] = useState(MAP_VIEW_H);
  const touch = useTouch();
  const phaserHostRef = useRef<HTMLDivElement | null>(null);
  const phaserGameRef = useRef<Phaser.Game | null>(null);
  const activeSceneRef = useRef<BattleScene | null>(null);
  const travelEncounterCooldown = useRef(0);
  const isTitleSandbox = useRef(false); // the title screen's practice battle is never saved

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  useEffect(() => SoundEngine.attachToPage(), []);

  // Init saves & audio volumes
  useEffect(() => {
    SoundEngine.setVolumes(prefs.musicVolume, prefs.sfxVolume);
    listSaves().then((list) => setHasSaves(list.length > 0)).catch(() => {});
  }, [prefs.musicVolume, prefs.sfxVolume]);

  const updatePrefs = useCallback((next: GamePreferences) => {
    setPrefs(next);
    savePreferences(next);
    SoundEngine.setVolumes(next.musicVolume, next.sfxVolume);
  }, []);

  // Keep progress when the app is hidden or closed, which phones may do without warning
  useEffect(() => {
    if (screen !== 'GAME') return;
    const onHidden = () => {
      const cur = stateRef.current;
      if (document.visibilityState === 'hidden' && cur && !isTitleSandbox.current) autoSave(cur).catch(() => {});
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, [screen]);

  // Destroy Phaser helper
  const destroyPhaser = useCallback(() => {
    if (phaserGameRef.current) {
      // Phaser would look for its listeners on the outer page, which is off limits on sites like itch.io
      const { mouse, touch } = phaserGameRef.current.input;
      if (mouse) Object.assign(mouse, { isTop: false });
      if (touch) Object.assign(touch, { isTop: false });
      phaserGameRef.current.destroy(true);
      phaserGameRef.current = null;
      activeSceneRef.current = null;
    }
  }, []);

  useEffect(() => () => destroyPhaser(), [destroyPhaser]);

  // Launch a real-time battle
  const launchBattle = useCallback((cfg: BattleConfig, stateOverride?: GameState, fromTitleSandbox = false) => {
    const st = stateOverride || stateRef.current;
    if (!st) return;
    setSandboxReturnToTitle(fromTitleSandbox);
    setActiveBattleConfig(cfg);
    setBattleSummary(null);
    setActiveTab('battle');
    setPreBattleSettlementId(null);
  }, []);

  // Fight an army roaming the world map
  const fightArmy = useCallback((tokenId: string) => {
    const tok = stateRef.current?.worldArmies.find((t) => t.id === tokenId);
    if (!tok) return;
    launchBattle({
      id: `bat_tok_${tok.id}_${Date.now()}`,
      title: `Skirmish: ${tok.name}`,
      battleType: 'field',
      biome: FACTIONS[tok.faction]?.biome || 'grass',
      difficulty: tok.difficulty,
      enemyFaction: tok.faction,
      enemyName: tok.name,
      enemyUnits: getEnemyForce(tok.units, stateRef.current!.difficulty),
      encounterId: tok.id,
      rewardGold: tok.rewardGold,
      rewardXp: tok.rewardXp,
    });
  }, [launchBattle]);

  // Handle battle finish
  const handleBattleFinish = useCallback((cfg: BattleConfig, res: BattleResultPayload) => {
    const cur = stateRef.current;
    if (!cur) return;

    if (cfg.isSandbox) {
      setBattleSummary({
        victory: res.victory,
        battleTitle: cfg.title,
        battleType: cfg.battleType,
        durationSec: res.durationSec,
        enemiesDefeated: res.enemiesDefeated,
        alliesLost: res.alliesLost,
        alliesSurviving: res.alliesSurviving,
        heroKills: res.heroKills,
        xpEarned: 0,
        goldEarned: 0,
        loot: [],
        runesEarned: [],
        ironEarned: 0,
        crystalsEarned: 0,
        promotionsReady: 0,
        repChanges: [],
        questUpdates: [],
        levelUps: 0,
        isSandbox: true,
      });
      return;
    }

    let next: GameState = {
      ...cur,
      army: cfg.battleType === 'arena_duel' ? cur.army : res.survivingAllies,
      hero: {
        ...cur.hero,
        hp: res.victory ? Math.max(res.heroRemainingHp, Math.round(computeHeroStats(cur.hero).maxHp * 0.5)) : Math.round(computeHeroStats(cur.hero).maxHp * 0.45),
        energy: res.heroRemainingEnergy,
        healthPotions: res.healthPotionsLeft,
        energyPotions: res.energyPotionsLeft,
        antidotes: res.antidotesLeft,
        damageBuffTimer: res.damageBuffLeft,
        armorBuffTimer: res.armorBuffLeft,
        kills: cur.hero.kills + res.heroKills,
        battlesWon: cur.hero.battlesWon + (res.victory ? 1 : 0),
      },
      battleLog: [
        { id: `bl_${Date.now()}`, title: cfg.title, victory: res.victory, day: cur.day },
        ...cur.battleLog.slice(0, 29),
      ],
    };

    // Multi-stage siege continuation
    const stageIdx = cfg.stageIndex ?? 1;
    const totalStages = cfg.totalStages ?? 1;
    if (res.victory && cfg.battleType === 'siege' && stageIdx < totalStages) {
      setGameState(next);
      setBattleSummary({
        victory: true,
        battleTitle: cfg.title,
        battleType: cfg.battleType,
        durationSec: res.durationSec,
        enemiesDefeated: res.enemiesDefeated,
        alliesLost: res.alliesLost,
        alliesSurviving: res.alliesSurviving,
        heroKills: res.heroKills,
        xpEarned: 0,
        goldEarned: 0,
        loot: [],
        runesEarned: [],
        ironEarned: 0,
        crystalsEarned: 0,
        promotionsReady: 0,
        repChanges: [],
        questUpdates: [`Stage ${stageIdx} breached! Prepare to assault Stage ${stageIdx + 1}.`],
        levelUps: 0,
        isSiegeContinue: true,
        nextSiegeStage: stageIdx + 1,
        survivingAllies: res.survivingAllies,
      });
      return;
    }

    // Once per battle, so a multi-stage siege counts as one
    next = advanceBattleTime(next);

    let xpEarned = 0;
    let goldEarned = 0;
    let levelUps = 0;
    let settlementConquered: string | undefined;
    let livesLeft: number | undefined;
    const questUpdates: string[] = [];
    let lootResult = { items: [] as EquipmentItem[], runes: [] as string[], iron: 0, crystals: 0 };

    if (res.victory) {
      xpEarned = cfg.rewardXp ?? Math.round(120 + cfg.difficulty * 95 + res.enemiesDefeated * 18);
      goldEarned = cfg.rewardGold ?? Math.round(90 + cfg.difficulty * 110 + res.enemiesDefeated * 16);
      lootResult = generateBattleLoot(cfg.enemyFaction, cfg.difficulty, res.enemiesDefeated, Boolean(cfg.isChampionDuel || cfg.championUnitId));

      next.gold += goldEarned;
      next.iron += lootResult.iron;
      next.crystals += lootResult.crystals;
      next.inventory = [...next.inventory, ...lootResult.items];
      const runesMap = { ...next.ownedRunes };
      for (const r of lootResult.runes) runesMap[r] = (runesMap[r] ?? 0) + 1;
      next.ownedRunes = runesMap;

      const xpRes = grantHeroXp(next.hero, xpEarned);
      next.hero = xpRes.hero;
      levelUps = xpRes.levelsGained;
      if (levelUps > 0) SoundEngine.playLevelUp();

      // Remove defeated world army token
      if (cfg.encounterId) {
        next.worldArmies = next.worldArmies.filter((w) => w.id !== cfg.encounterId);
      }

      // Settlement conquest
      if (cfg.settlementId && !cfg.isChampionDuel) {
        const stDef = SETTLEMENT_MAP[cfg.settlementId];
        const wasAtWar = isAtWarWith(next, stDef.faction);
        next = transferSettlementOwnership(next, cfg.settlementId, 'player', false);
        if (!wasAtWar && isAtWarWith(next, stDef.faction)) {
          questUpdates.push(`${FACTIONS[stDef.faction].name} is now at war with you. Its settlements have closed their gates.`);
        }
        settlementConquered = stDef?.name;
        const pq = progressQuests(next, { kind: 'conquer', settlementId: cfg.settlementId });
        next = pq.state;
        questUpdates.push(...pq.updates);
      }

      // Champion defeated
      if (cfg.championUnitId) {
        if (!next.hero.championsDefeated.includes(cfg.championUnitId)) {
          next.hero = {
            ...next.hero,
            championsDefeated: [...next.hero.championsDefeated, cfg.championUnitId],
            titles: Array.from(new Set([...next.hero.titles, 'Champion Slayer'])),
            activeTitle: 'Champion Slayer',
          };
        }
        if (cfg.settlementId && next.settlements[cfg.settlementId]) {
          next.settlements[cfg.settlementId] = {
            ...next.settlements[cfg.settlementId],
            championDefeated: true,
          };
        }
      }

      // Arena win tracking
      if (cfg.battleType === 'arena_duel') {
        next.arenaWins += 1;
        next.fame += 15 * (cfg.arenaRound ?? 1);
        const aq = progressQuests(next, { kind: 'arena_win' });
        next = aq.state;
        questUpdates.push(...aq.updates);
      }

      // General battle & quest enemy tracking
      const bq1 = progressQuests(next, { kind: 'win_battles' });
      next = bq1.state;
      questUpdates.push(...bq1.updates);
      const bq2 = progressQuests(next, { kind: 'defeat_army', questId: cfg.questId });
      next = bq2.state;
      questUpdates.push(...bq2.updates);
    } else {
      // Defeat penalty: lose small portion of carried gold unless Infinite Gold or retreated
      if (!next.debug.infiniteGold && !res.retreated) {
        goldEarned = -Math.round(next.gold * getDefeatGoldLoss(next.difficulty));
        next.gold = Math.max(0, next.gold + goldEarned);
      }
      // Arena bouts are not to the death
      if (getLivesLeft(next) !== null && !res.retreated && cfg.battleType !== 'arena_duel') {
        next.livesLost = (next.livesLost ?? 0) + 1;
        livesLeft = getLivesLeft(next) ?? undefined;
      }
    }

    setGameState(next);
    stateRef.current = next; // at once, so hiding the app can't bring back a save that is about to be deleted
    // Auto-save after battle
    (async () => {
      if (livesLeft !== undefined) await saveLostLife(next);
      if (livesLeft !== 0) await autoSave(next);
      setHasSaves((await listSaves()).length > 0);
    })().catch(() => {});

    setBattleSummary({
      victory: res.victory,
      battleTitle: cfg.title,
      battleType: cfg.battleType,
      durationSec: res.durationSec,
      enemiesDefeated: res.enemiesDefeated,
      alliesLost: res.alliesLost,
      alliesSurviving: res.alliesSurviving,
      heroKills: res.heroKills,
      xpEarned,
      goldEarned,
      loot: lootResult.items,
      runesEarned: lootResult.runes,
      ironEarned: lootResult.iron,
      crystalsEarned: lootResult.crystals,
      promotionsReady: 0,
      repChanges: [],
      questUpdates,
      settlementConquered,
      levelUps,
      livesLeft,
    });
  }, [showToast]);

  // Mount/switch Phaser scene cleanly whenever screen/activeTab/settlement changes
  useEffect(() => {
    const needPhaser = screen === 'GAME' && (activeTab === 'world' || activeTab === 'town' || activeTab === 'battle');
    if (!needPhaser || !phaserHostRef.current || !gameState) {
      destroyPhaser();
      return;
    }

    destroyPhaser();

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: phaserHostRef.current,
      width: 1280,
      height: activeTab === 'world' ? getMapViewHeight(phaserHostRef.current.clientWidth, phaserHostRef.current.clientHeight) : 720,
      backgroundColor: '#18120e',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      // Otherwise clicks on menus and dialogs also hit the map or battlefield behind them
      input: { windowEvents: false },
      scene: [],
    };

    const game = new Phaser.Game(config);
    phaserGameRef.current = game;

    if (activeTab === 'world') {
      game.scene.add('WorldMapScene', WorldMapScene, true, {
        getState: () => stateRef.current!,
        onSelectSettlement: selectSettlement,
        onClickTerrain: travelToPlace,
        onClickEnemyArmy: fightArmy,
        onTouchEnemyArmy: (tokenId: string) => {
          const cur = stateRef.current;
          const tok = cur?.worldArmies.find((t) => t.id === tokenId);
          if (!cur || !tok || cur.activeEncounter || mapCoveredRef.current || cur.debug.disableEncounters) return false;
          // Reaching the gates first counts as getting away
          const goal = cur.travelTargetSettlementId ? SETTLEMENT_MAP[cur.travelTargetSettlementId] : null;
          if (goal && Math.hypot(goal.x - cur.playerX, goal.y - cur.playerY) < 0.015) return false;
          showToast(`You ran into the ${tok.name}!`);
          fightArmy(tokenId);
          return true;
        },
      });
    } else if (activeTab === 'town' && gameState.currentSettlementId) {
      const def = SETTLEMENT_MAP[gameState.currentSettlementId];
      if (def) {
        game.scene.add('TownScene', TownScene, true, {
          settlement: def,
          onSelectBuilding: (b: BuildingType) => setActiveBuilding(b),
        });
      }
    } else if (activeTab === 'battle' && activeBattleConfig) {
      const sceneClass =
        activeBattleConfig.battleType === 'siege'
          ? SiegeScene
          : activeBattleConfig.battleType === 'arena_duel' || activeBattleConfig.battleType === 'tournament'
          ? ArenaScene
          : BattleScene;
      const key =
        activeBattleConfig.battleType === 'siege'
          ? 'SiegeScene'
          : activeBattleConfig.battleType === 'arena_duel' || activeBattleConfig.battleType === 'tournament'
          ? 'ArenaScene'
          : 'BattleScene';

      const sceneInstance = new sceneClass();
      activeSceneRef.current = sceneInstance;
      game.scene.add(key, sceneInstance, true, {
        gameState,
        config: activeBattleConfig,
        prefs,
        autoAim: isTouch,
        onHudUpdate: (snap: BattleHudSnapshot) => setBattleHud(snap),
        onFinish: (res: BattleResultPayload) => handleBattleFinish(activeBattleConfig, res),
      });
    }

    return () => {
      destroyPhaser();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeTab, gameState?.currentSettlementId, activeBattleConfig?.id]);

  // Enter settlement helper
  const enterSettlement = useCallback((sid: string) => {
    atGatesRef.current = sid;
    if (stateRef.current && !canEnterFreely(stateRef.current, sid)) {
      setGameState((prev) =>
        prev ? { ...prev, travelTargetX: null, travelTargetY: null, travelTargetSettlementId: null, travelEtaSec: 0 } : prev
      );
      setGateSettlementId(sid);
      return;
    }
    setGateSettlementId(null);
    setGameState((prev) => {
      if (!prev) return prev;
      let next: GameState = {
        ...prev,
        currentSettlementId: sid,
        travelTargetX: null,
        travelTargetY: null,
        travelTargetSettlementId: null,
        discoveredLocations: Array.from(new Set([...prev.discoveredLocations, sid])),
      };
      const pq = progressQuests(next, { kind: 'visit', settlementId: sid });
      next = pq.state;
      if (pq.updates.length > 0) showToast(pq.updates[0]);
      return next;
    });
    setActiveBuilding('town_hall');
    setActiveTab('town');
  }, [showToast]);

  // Step inside a settlement the hero is standing at, or set out for it
  const selectSettlement = useCallback((sid: string) => {
    const cur = stateRef.current;
    const def = SETTLEMENT_MAP[sid];
    if (!cur || !def) return;
    const dist = Math.hypot(def.x - cur.playerX, def.y - cur.playerY);
    if (dist < ENTER_DISTANCE) {
      enterSettlement(sid);
      return;
    }
    setGameState((prev) =>
      prev
        ? { ...prev, travelTargetX: def.x, travelTargetY: def.y, travelTargetSettlementId: sid, travelEtaSec: Math.max(1, Math.round(dist / WALK_SPEED)) }
        : prev
    );
  }, [enterSettlement]);

  const travelToPlace = useCallback((x: number, y: number) => {
    const nx = Math.max(0.06, Math.min(0.94, x));
    const ny = Math.max(0.08, Math.min(0.92, y));
    setGameState((prev) =>
      prev
        ? {
            ...prev,
            travelTargetX: nx,
            travelTargetY: ny,
            travelTargetSettlementId: null,
            travelEtaSec: Math.max(1, Math.round(Math.hypot(nx - prev.playerX, ny - prev.playerY) / WALK_SPEED)),
          }
        : prev
    );
  }, []);

  // The map fills the window, whatever its shape
  useEffect(() => {
    const host = phaserHostRef.current;
    if (!host || screen !== 'GAME' || activeTab !== 'world') return;
    const observer = new ResizeObserver(() => {
      const height = getMapViewHeight(host.clientWidth, host.clientHeight);
      setMapViewHeight(height);
      const game = phaserGameRef.current;
      if (game?.scale && game.scale.height !== height) game.scale.setGameSize(1280, height);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [screen, activeTab]);

  // Battles wait while the app is in the background or the phone is held upright
  const upright = useMediaQuery(UPRIGHT_PHONE);
  uprightRef.current = upright;
  useEffect(() => {
    if (upright) activeSceneRef.current?.pause?.();
    const onHidden = () => {
      if (document.visibilityState === 'hidden' && isTouch()) activeSceneRef.current?.pause?.();
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, [upright]);

  // World map real-time travel (WASD/Arrows + click-to-move) & living-world tick
  useEffect(() => {
    if (screen !== 'GAME' || activeTab !== 'world') return;
    let last = performance.now();
    let rafId = 0;
    const heldKeys = new Set<string>();
    let firstTick = true;

    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      const code = e.code;
      if (
        code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD' ||
        code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight'
      ) {
        heldKeys.add(code);
      } else if ((code === 'KeyF' || code === 'Enter') && !e.repeat) {
        const cur = stateRef.current;
        if (!cur || cur.activeEncounter || gateRef.current) return;
        const near = SETTLEMENTS.reduce((best, s) =>
          Math.hypot(s.x - cur.playerX, s.y - cur.playerY) <
          Math.hypot(best.x - cur.playerX, best.y - cur.playerY)
            ? s
            : best
        );
        if (Math.hypot(near.x - cur.playerX, near.y - cur.playerY) < ENTER_DISTANCE) {
          enterSettlement(near.id);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
    };

    const clearKeys = () => heldKeys.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      const cur = stateRef.current;

      if (cur && !cur.activeEncounter && !gateRef.current && !uprightRef.current) {
        const travelSpeed = cur.hero.isMounted && cur.hero.equipment.mount ? RIDE_SPEED : WALK_SPEED;

        let kx = 0;
        let ky = 0;
        if (heldKeys.has('KeyA') || heldKeys.has('ArrowLeft')) kx -= 1;
        if (heldKeys.has('KeyD') || heldKeys.has('ArrowRight')) kx += 1;
        if (heldKeys.has('KeyW') || heldKeys.has('ArrowUp')) ky -= 1;
        if (heldKeys.has('KeyS') || heldKeys.has('ArrowDown')) ky += 1;

        const keyMoving = kx !== 0 || ky !== 0;
        const clickMoving = !keyMoving && cur.travelTargetX !== null && cur.travelTargetY !== null;
        const moving = keyMoving || clickMoving;

        // Walking into a settlement leads inside or to its gates. Longer marches only pass by
        const marchEndsHere = (sid: string) =>
          clickMoving && !cur.travelTargetSettlementId && checkGates(null, cur.travelTargetX!, cur.travelTargetY!, true).enter === sid;
        const gates = checkGates(atGatesRef.current, cur.playerX, cur.playerY, moving && !firstTick);
        firstTick = false;
        atGatesRef.current = gates.at;
        if (gates.enter && !mapCoveredRef.current && (keyMoving || marchEndsHere(gates.enter))) {
          heldKeys.clear();
          enterSettlement(gates.enter);
          rafId = requestAnimationFrame(tick);
          return;
        }

        if (keyMoving) {
          const len = Math.hypot(kx, ky);
          const vx = (kx / len) * travelSpeed;
          const vy = (ky / len) * travelSpeed;

          travelEncounterCooldown.current += dt;
          let triggeredEncounter: GameState['activeEncounter'] = null;
          if (travelEncounterCooldown.current > 6.3 && !cur.debug.disableEncounters && Math.random() < 1.27 * dt) {
            travelEncounterCooldown.current = 0;
            triggeredEncounter = rollTravelEncounter(cur);
            if (triggeredEncounter) heldKeys.clear();
          }

          setGameState((prev) => {
            if (!prev) return prev;
            const nextX = Math.max(0.06, Math.min(0.94, prev.playerX + vx * dt));
            const nextY = Math.max(0.08, Math.min(0.92, prev.playerY + vy * dt));
            return {
              ...prev,
              playerX: nextX,
              playerY: nextY,
              travelTargetX: null,
              travelTargetY: null,
              travelTargetSettlementId: null,
              travelEtaSec: 0,
              activeEncounter: triggeredEncounter,
              worldArmies: tickWorldArmies(prev, dt),
            };
          });
        } else if (clickMoving) {
          const dx = cur.travelTargetX! - cur.playerX;
          const dy = cur.travelTargetY! - cur.playerY;
          const dist = Math.hypot(dx, dy);

          // Settlements are entered at the gates, anywhere else is walked to exactly
          if (dist < (cur.travelTargetSettlementId ? 0.012 : travelSpeed * dt)) {
            const arriveSid = cur.travelTargetSettlementId;
            if (arriveSid) {
              enterSettlement(arriveSid);
            } else {
              setGameState((prev) =>
                prev ? { ...prev, playerX: cur.travelTargetX!, playerY: cur.travelTargetY!, travelTargetX: null, travelTargetY: null, travelEtaSec: 0 } : prev
              );
            }
          } else {
            travelEncounterCooldown.current += dt;
            let triggeredEncounter: GameState['activeEncounter'] = null;
            if (travelEncounterCooldown.current > 6.3 && !cur.debug.disableEncounters && Math.random() < 1.27 * dt) {
              travelEncounterCooldown.current = 0;
              triggeredEncounter = rollTravelEncounter(cur);
            }

            setGameState((prev) => {
              if (!prev) return prev;
              const nextX = prev.playerX + (dx / dist) * travelSpeed * dt;
              const nextY = prev.playerY + (dy / dist) * travelSpeed * dt;
              return {
                ...prev,
                playerX: nextX,
                playerY: nextY,
                travelTargetX: triggeredEncounter ? null : prev.travelTargetX,
                travelTargetY: triggeredEncounter ? null : prev.travelTargetY,
                travelTargetSettlementId: triggeredEncounter ? null : prev.travelTargetSettlementId,
                travelEtaSec: Math.max(0, Math.round(dist / travelSpeed)),
                activeEncounter: triggeredEncounter,
                worldArmies: tickWorldArmies(prev, dt),
              };
            });
          }
        } else {
          // Gentle patrol movement when idle
          setGameState((prev) =>
            prev ? { ...prev, worldArmies: tickWorldArmies(prev, dt) } : prev
          );
        }

        // Kept in the campaign state so towns, battles, menus and saves don't reset it
        if (moving) setGameState((prev) => (prev ? advanceTravelTime(prev, dt) : prev));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, [screen, activeTab, enterSettlement]);

  // Every campaign needs a save slot. Without one, open the saves so the player can free one up
  const hasRoomForCampaign = async () => {
    if (getFreeSaveSlots(await listSaves()) > 0) return true;
    setSaveNotice(`All ${SAVE_SLOT_LIMIT} save slots are in use. Delete a save to start a new campaign.`);
    setShowSaveModal(true);
    return false;
  };

  // Start campaign handler
  const handleStartCampaign = async (params: Parameters<typeof createNewGameState>[0]) => {
    if (!(await hasRoomForCampaign())) return;
    const fresh = createNewGameState(params);
    isTitleSandbox.current = false;
    setVictoryDismissed(false);
    setGameState(fresh);
    setScreen('GAME');
    setActiveTab('world');
    autoSave(fresh).then(() => setHasSaves(true)).catch(() => {});
    SoundEngine.unlock();
    SoundEngine.playVictory();
    showToast(`Welcome, ${fresh.hero.name}! Choose a settlement to explore or fight.`);
  };

  // Continue latest save
  const handleContinue = async () => {
    const saves = await listSaves();
    if (!saves.length) {
      setScreen('CHAR_CREATE');
      return;
    }
    const loaded = await loadGame(saves[0].slotId);
    if (loaded) {
      isTitleSandbox.current = false;
      setVictoryDismissed(false);
      setGameState({ ...loaded, currentSettlementId: null });
      setScreen('GAME');
      setActiveTab('world');
    } else {
      setShowSaveModal(true); // latest save is unusable, let the player pick another
    }
  };

  // Title quick battle sandbox
  const handleTitleSandbox = () => {
    const temp = createNewGameState({
      heroName: 'Champion',
      archetypeId: 'knight_commander',
      appearance: { gender: 'male', skinTone: '#e0b48d', hairColor: '#52341f', hairStyle: 'short', cloakColor: '#9f2b1c', custom: false },
      difficulty: 'normal',
      worldMode: 'classic',
    });
    temp.hero.level = 12;
    temp.hero.attributes = { strength: 26, dexterity: 18, constitution: 24, spirit: 16, leadership: 22 };
    temp.debug.enabled = true;
    isTitleSandbox.current = true;
    setGameState(temp);
    setScreen('GAME');
    launchBattle(
      {
        id: `sbx_quick_${Date.now()}`,
        title: 'Quick Battle Sandbox',
        battleType: 'sandbox',
        biome: 'grass',
        difficulty: 3,
        enemyFaction: 'northern',
        enemyName: 'Northern Raiders',
        enemyUnits: [
          { unitId: 'nor_raider', count: 10 },
          { unitId: 'nor_skirmisher', count: 6 },
          { unitId: 'nor_axe_thrower', count: 4 },
        ],
        alliedUnitsOverride: [
          { stackId: 'q_a1', unitId: 'aur_footman', count: 10, xp: 120, rank: 'Trained', zone: 'front' },
          { stackId: 'q_a2', unitId: 'aur_crossbowman', count: 6, xp: 120, rank: 'Trained', zone: 'ranged' },
          { stackId: 'q_a3', unitId: 'aur_squire_cavalry', count: 4, xp: 120, rank: 'Trained', zone: 'left_flank' },
        ],
        isSandbox: true,
      },
      temp,
      true
    );
  };

  // Assault settlement launcher
  const startSettlementAssault = (sid: string, stage = 1, carriedArmy?: GameState['army']) => {
    const cur = stateRef.current;
    const def = SETTLEMENT_MAP[sid];
    if (!cur || !def) return;
    const st = cur.settlements[sid];
    const totalStages = def.tier === 'capital' ? 3 : def.tier === 'fortified' ? 2 : 1;
    const isSiege = totalStages > 1 || def.tier === 'fortified' || def.tier === 'capital';

    const { championUnitId, bosses } = getAssaultBosses(def, stage, totalStages, cur.difficulty);
    const stageEnemyUnits = getEnemyForce(st.garrison, cur.difficulty).map((g) => ({
      unitId: g.unitId,
      count: Math.max(1, Math.ceil(g.count / totalStages)),
    }));

    launchBattle({
      id: `siege_${sid}_s${stage}_${Date.now()}`,
      title: `${def.name} ${isSiege ? 'Siege' : 'Assault'}`,
      battleType: isSiege ? 'siege' : 'village_conquest',
      biome: def.biome,
      difficulty: def.difficulty,
      enemyFaction: st.owner,
      enemyName: `${def.name} Garrison`,
      enemyUnits: stageEnemyUnits,
      settlementId: sid,
      championUnitId,
      bosses,
      stageIndex: stage,
      totalStages,
      alliedUnitsOverride: carriedArmy,
      rewardGold: def.conquestGold,
      rewardXp: def.conquestXp,
    });
  };

  const currentSettlement = gameState?.currentSettlementId ? SETTLEMENT_MAP[gameState.currentSettlementId] : null;
  // Each kingdom has its own music, which changes as the hero crosses its border
  const kingdomRef = useRef<KingdomId | null>(null);
  if (gameState) {
    kingdomRef.current = currentSettlement
      ? getKingdomAt(currentSettlement.x, currentSettlement.y)
      : getKingdomAt(gameState.playerX, gameState.playerY, kingdomRef.current);
  }
  const musicKingdom = screen === 'GAME' && activeTab !== 'battle' ? kingdomRef.current : null;
  useEffect(() => {
    if (musicKingdom) SoundEngine.playKingdomMusic(musicKingdom);
  }, [musicKingdom]);

  // Also stops a visitor already inside once the day they paid for is over
  const gateSettlement = gateSettlementId
    ? SETTLEMENT_MAP[gateSettlementId]
    : gameState && activeTab === 'town' && currentSettlement && !canEnterFreely(gameState, currentSettlement.id)
    ? currentSettlement
    : null;
  const openWorldMap = () => {
    setGameState((p) => (p ? { ...p, currentSettlementId: null } : p));
    setActiveTab('world');
  };
  const nearest =
    gameState &&
    SETTLEMENTS.reduce((best, s) =>
      Math.hypot(s.x - gameState.playerX, s.y - gameState.playerY) < Math.hypot(best.x - gameState.playerX, best.y - gameState.playerY) ? s : best
    );
  /** Shows the world map with the hero on their way to a settlement. */
  const marchTo = (sid: string) => {
    const def = SETTLEMENT_MAP[sid];
    if (!def) return;
    setGameState((p) =>
      p ? { ...p, currentSettlementId: null, travelTargetX: def.x, travelTargetY: def.y, travelTargetSettlementId: sid, travelEtaSec: 4 } : p
    );
    setActiveTab('world');
  };
  const leaveGate = () => {
    setGateSettlementId(null);
    openWorldMap();
  };
  const preBattleSettlement = preBattleSettlementId ? SETTLEMENT_MAP[preBattleSettlementId] : null;

  return (
    <GameErrorBoundary>
      <div className="w-screen h-dvh overflow-hidden bg-[#18120e] flex flex-col relative safe-sides">
        {upright && <RotatePrompt />}
        {screen === 'TITLE' && (
          <TitleScreen
            hasSaves={hasSaves}
            onNewGame={async () => {
              if (await hasRoomForCampaign()) setScreen('CHAR_CREATE');
            }}
            onContinue={handleContinue}
            onOpenLoad={() => setShowSaveModal(true)}
            onOpenSandbox={handleTitleSandbox}
          />
        )}

        {screen === 'CHAR_CREATE' && (
          <CharacterCreation onBack={() => setScreen('TITLE')} onStart={handleStartCampaign} />
        )}

        {screen === 'GAME' && gameState && (
          <>
            {activeTab !== 'battle' && (
              <GameHUD
                state={gameState}
                activeTab={activeTab}
                onChangeTab={(tab) => (tab === 'world' ? openWorldMap() : setActiveTab(tab))}
                onOpenSaveModal={() => setShowSaveModal(true)}
              />
            )}

            <WorldMapNavigation value={openWorldMap}>
            <main className="relative flex-1 overflow-hidden">
              {/* Shared Phaser Canvas Host */}
              {(activeTab === 'world' || activeTab === 'town' || activeTab === 'battle') && (
                <div ref={phaserHostRef} className="w-full h-full flex items-center justify-center bg-[#18120e]" />
              )}

              {/* World Map Subtle Floating Controls */}
              {activeTab === 'world' && (
                <WorldOverview state={gameState} viewHeight={mapViewHeight} onSelectSettlement={selectSettlement} onSelectPlace={travelToPlace} />
              )}
              {activeTab === 'world' && nearest && (
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 short:bottom-2 short:left-2 short:right-2 flex flex-wrap items-end justify-between gap-2 z-20">
                  <div className="pointer-events-auto timber-panel px-4 py-2 text-xs flex items-center gap-3">
                    <span className="text-[#f0cb75] font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                      {touch ? 'Tap the map to travel' : 'WASD or click to travel · M opens the map'}
                    </span>
                    {gameState.travelTargetX !== null && (
                      <span className="font-mono text-[#e8dcc2]">
                        Marching · ETA {gameState.travelEtaSec}s
                      </span>
                    )}
                  </div>
                  <div className="pointer-events-auto flex items-center gap-2">
                    <button onClick={() => selectSettlement(nearest.id)} className="btn-gold px-4 py-2 text-xs font-bold cursor-pointer">
                      {Math.hypot(nearest.x - gameState.playerX, nearest.y - gameState.playerY) < ENTER_DISTANCE ? 'Enter' : 'Travel to'} {nearest.name}
                    </button>
                  </div>
                </div>
              )}

              {/* Town Interactive Panel Overlay */}
              {activeTab === 'town' && currentSettlement && !gateSettlement && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 short:p-1 bg-black/30 z-20">
                  <TownPanel
                    state={gameState}
                    settlement={currentSettlement}
                    activeBuilding={activeBuilding}
                    onSelectBuilding={setActiveBuilding}
                    onLeaveTown={() => {
                      setGameState((p) => (p ? { ...p, currentSettlementId: null } : p));
                      setActiveTab('world');
                    }}
                    onAcceptQuest={(qid) => {
                      setGameState((p) => (p ? acceptQuest(p, qid) : p));
                      SoundEngine.playCoin();
                      showToast('Quest accepted! Open Quests to track it.');
                    }}
                    onCompleteQuest={(qid, choiceId) => {
                      setGameState((p) => {
                        if (!p) return p;
                        const next = completeQuest(p, qid, choiceId);
                        autoSave(next).catch(() => {});
                        return next;
                      });
                      SoundEngine.playVictory();
                      showToast('Quest completed! Rewards granted.');
                    }}
                    onRefreshQuests={() => {
                      if (!canPostContract(gameState, currentSettlement.id)) return;
                      const q = generateRepeatableQuest(currentSettlement.id, gameState.hero.level);
                      setGameState((p) => (p ? { ...p, quests: [q, ...p.quests] } : p));
                      showToast(`New contract posted: ${q.title}`);
                    }}
                    onRecruit={(uid, qty) => {
                      const result = recruitAt(gameState, currentSettlement.id, uid, qty);
                      if (result.error) {
                        showToast(result.error);
                        return;
                      }
                      setGameState(result.state);
                      SoundEngine.playCoin();
                      showToast(`Recruited ${qty}× ${UNITS[uid]?.name}`);
                    }}
                    onBuyItem={(tpl) => {
                      setGameState((p) => {
                        if (!p) return p;
                        const cost = getShopPrice(tpl.value, p, currentSettlement.id);
                        if (!canAfford(p, cost)) return p;
                        const paid = spendGold(p, cost);
                        return { ...paid, inventory: [...paid.inventory, createItemInstance(tpl.templateId)] };
                      });
                      SoundEngine.playCoin();
                      showToast(`Purchased ${tpl.name}`);
                    }}
                    onSellItem={(itemId) => {
                      const sold = gameState.inventory.find((x) => x.id === itemId);
                      if (!sold || sold.locked) return;
                      setGameState((p) => {
                        if (!p) return p;
                        const it = p.inventory.find((x) => x.id === itemId);
                        if (!it || it.locked) return p;
                        return {
                          ...p,
                          gold: p.gold + getItemSellValue(it),
                          inventory: p.inventory.filter((x) => x.id !== itemId),
                        };
                      });
                      SoundEngine.playCoin();
                      showToast(`Sold ${sold.name} for ${getItemSellValue(sold)}g`);
                    }}
                    onBuyConsumable={(cid) => {
                      const c = CONSUMABLES[cid];
                      if (!c) return;
                      setGameState((p) => {
                        if (!p) return p;
                        const cost = getShopPrice(c.cost, p, currentSettlement.id);
                        if (!canAfford(p, cost)) return p;
                        const paid = spendGold(p, cost);
                        const h = { ...paid.hero };
                        if (cid === 'hp_potion') h.healthPotions += 1;
                        else if (cid === 'energy_potion') h.energyPotions += 1;
                        else if (cid === 'antidote') h.antidotes += 1;
                        else if (cid === 'strength_draught') h.damageBuffTimer = 60;
                        else if (cid === 'iron_elixir') h.armorBuffTimer = 60;
                        return { ...paid, hero: h };
                      });
                      SoundEngine.playCoin();
                      showToast(`Bought ${c.name}`);
                    }}
                    onRefineItem={(itemId, isEquipped) => {
                      setGameState((p) => {
                        if (!p) return p;
                        const updateFn = (it: EquipmentItem) => {
                          if (it.refinement >= 10) return it;
                          const ok = p.debug.freePurchases || Math.random() < getRefineChance(it.refinement);
                          if (!ok) {
                            showToast(`Refinement failed on ${it.name}.`);
                            return it;
                          }
                          showToast(`${it.name} refined to +${it.refinement + 1}!`);
                          return { ...it, refinement: it.refinement + 1 };
                        };
                        if (isEquipped) {
                          const eq = { ...p.hero.equipment };
                          for (const [sl, item] of Object.entries(eq)) {
                            if (item?.id === itemId) {
                              const baseCost = getRefineCost(item);
                              const goldCost = applyTownDiscount(baseCost.gold, p, currentSettlement.id, p.debug.freePurchases);
                              const ironCost = applyMaterialDiscount(baseCost.iron, p, currentSettlement.id, p.debug.freePurchases);
                              if (!canAfford(p, goldCost) || (!p.debug.freePurchases && p.iron < ironCost)) return p;
                              eq[sl as EquipmentSlot] = updateFn(item);
                              const paid = spendGold(p, goldCost);
                              return { ...paid, iron: Math.max(0, p.iron - ironCost), hero: { ...paid.hero, equipment: eq } };
                            }
                          }
                          return p;
                        } else {
                          const target = p.inventory.find((x) => x.id === itemId);
                          if (!target) return p;
                          const baseCost = getRefineCost(target);
                          const goldCost = applyTownDiscount(baseCost.gold, p, currentSettlement.id, p.debug.freePurchases);
                          const ironCost = applyMaterialDiscount(baseCost.iron, p, currentSettlement.id, p.debug.freePurchases);
                          if (!canAfford(p, goldCost) || (!p.debug.freePurchases && p.iron < ironCost)) return p;
                          const paid = spendGold(p, goldCost);
                          return {
                            ...paid,
                            iron: Math.max(0, p.iron - ironCost),
                            inventory: paid.inventory.map((x) => (x.id === itemId ? updateFn(x) : x)),
                          };
                        }
                      });
                    }}
                    onSocketRune={(itemId, runeId, isEquipped) => {
                      setGameState((p) => {
                        if (!p || (p.ownedRunes[runeId] ?? 0) <= 0) return p;
                        const runes = { ...p.ownedRunes, [runeId]: p.ownedRunes[runeId] - 1 };
                        if (isEquipped) {
                          const eq = { ...p.hero.equipment };
                          for (const [sl, item] of Object.entries(eq)) {
                            if (item?.id === itemId && canSocketRune(item, runeId).ok) {
                              eq[sl as EquipmentSlot] = { ...item, runes: [...item.runes, runeId] };
                              showToast(`Socketed ${RUNES[runeId]?.name}!`);
                              return { ...p, ownedRunes: runes, hero: { ...p.hero, equipment: eq } };
                            }
                          }
                        } else {
                          const target = p.inventory.find((x) => x.id === itemId);
                          if (target && canSocketRune(target, runeId).ok) {
                            showToast(`Socketed ${RUNES[runeId]?.name}!`);
                            return {
                              ...p,
                              ownedRunes: runes,
                              inventory: p.inventory.map((x) => (x.id === itemId ? { ...x, runes: [...x.runes, runeId] } : x)),
                            };
                          }
                        }
                        return p;
                      });
                    }}
                    onBuyRune={(runeId) => {
                      const r = RUNES[runeId];
                      if (!r) return;
                      setGameState((p) => {
                        if (!p) return p;
                        const goldCost = getShopPrice(r.price, p, currentSettlement.id);
                        const crystalCost = applyMaterialDiscount(r.crystalCost, p, currentSettlement.id, p.debug.freePurchases);
                        if (!canAfford(p, goldCost)) return p;
                        if (!p.debug.freePurchases && p.crystals < crystalCost) return p;
                        const paid = spendGold(p, goldCost);
                        return {
                          ...paid,
                          crystals: Math.max(0, p.crystals - crystalCost),
                          ownedRunes: { ...paid.ownedRunes, [runeId]: (paid.ownedRunes[runeId] ?? 0) + 1 },
                        };
                      });
                      SoundEngine.playCoin();
                      showToast(`Acquired ${r.name}`);
                    }}
                    onAttackSettlement={() => setPreBattleSettlementId(currentSettlement.id)}
                    onChallengeChampion={() => {
                      if (!currentSettlement.championId) return;
                      launchBattle({
                        id: `champ_${currentSettlement.championId}_${Date.now()}`,
                        title: `Champion Duel: ${FACTIONS[currentSettlement.faction]?.championName}`,
                        battleType: 'arena_duel',
                        biome: currentSettlement.biome,
                        difficulty: 6,
                        enemyFaction: currentSettlement.faction,
                        enemyName: FACTIONS[currentSettlement.faction]?.championName || 'Champion',
                        enemyUnits: [],
                        championUnitId: currentSettlement.championId,
                        isChampionDuel: true,
                        settlementId: currentSettlement.id,
                        rewardGold: 4500,
                        rewardXp: 2400,
                      });
                    }}
                    onStartArenaDuel={(round) => {
                      const foe =
                        round === 1 ? 'bandit_raider' : round === 2 ? 'merc_veteran' : 'aur_iron_guard';
                      launchBattle({
                        id: `arena_${currentSettlement.id}_r${round}_${Date.now()}`,
                        title: `${currentSettlement.name} Arena · Round ${round}`,
                        battleType: 'arena_duel',
                        biome: currentSettlement.biome,
                        difficulty: Math.min(5, round + 1) as 1 | 2 | 3 | 4 | 5 | 6,
                        enemyFaction: currentSettlement.faction,
                        enemyName: UNITS[foe]?.name || 'Gladiator',
                        enemyUnits: [{ unitId: foe, count: round === 3 ? 2 : 1 }],
                        arenaRound: round,
                        rewardGold: 220 * round,
                        rewardXp: 160 * round,
                      });
                    }}
                    onCollectTaxes={() => {
                      setGameState((p) => {
                        if (!p) return p;
                        const amt = p.settlements[currentSettlement.id]?.taxPending ?? 0;
                        if (amt <= 0) return p;
                        return {
                          ...p,
                          gold: p.gold + amt,
                          settlements: {
                            ...p.settlements,
                            [currentSettlement.id]: { ...p.settlements[currentSettlement.id], taxPending: 0 },
                          },
                        };
                      });
                      SoundEngine.playCoin();
                    }}
                    onUpgradeBuilding={(kind) => {
                      const bases = { barracks: 500, market: 450, fortifications: 600, eliteHall: 900 };
                      setGameState((p) => {
                        if (!p) return p;
                        const st = p.settlements[currentSettlement.id];
                        const lvl = st.upgrades[kind];
                        const cost = applyTownDiscount(bases[kind] * (lvl + 1), p, currentSettlement.id, p.debug.freePurchases);
                        if (lvl >= 3 || !canAfford(p, cost)) return p;
                        const paid = spendGold(p, cost);
                        return {
                          ...paid,
                          settlements: {
                            ...paid.settlements,
                            [currentSettlement.id]: {
                              ...st,
                              upgrades: { ...st.upgrades, [kind]: lvl + 1 },
                            },
                          },
                        };
                      });
                      SoundEngine.playCoin();
                    }}
                    onHealHeroInn={() => {
                      setGameState((p) => {
                        if (!p) return p;
                        const restCost = applyTownDiscount(35, p, currentSettlement.id, p.debug.freePurchases);
                        if (!canAfford(p, restCost)) return p;
                        const paid = restUntilTomorrow(spendGold(p, restCost));
                        const stats = computeHeroStats(paid.hero);
                        return { ...paid, hero: { ...paid.hero, hp: stats.maxHp, energy: stats.maxEnergy, stamina: stats.maxStamina } };
                      });
                      showToast(`Day ${gameState.day + 1}: rested and restored to full health.`);
                    }}
                  />
                </div>
              )}

              {/* Battle Real-Time HUD */}
              {activeTab === 'battle' && battleHud && (
                (() => {
                  const hudProps: BattleHUDProps = {
                    snap: battleHud,
                    onCastSkill: (slot) => activeSceneRef.current?.castAbilitySlot(slot),
                    onUseHpPotion: () => activeSceneRef.current?.useHealthPotion(),
                    onUseEnPotion: () => activeSceneRef.current?.useEnergyPotion(),
                    onUseAntidote: () => activeSceneRef.current?.useAntidote(),
                    onSwapWeapon: () => activeSceneRef.current?.switchWeapon(),
                    onToggleMount: () => activeSceneRef.current?.toggleMount(),
                    onCommand: (cmd: TacticalCommand) => activeSceneRef.current?.setCommand(cmd),
                    onDeployReserves: () => activeSceneRef.current?.deployReserves(),
                    onTogglePause: () => activeSceneRef.current?.togglePause(),
                    onRetreat: () => activeSceneRef.current?.retreat(),
                  };
                  return touch ? (
                    <TouchBattleHUD
                      {...hudProps}
                      onMove={(x, y) => activeSceneRef.current?.setTouchMove(x, y)}
                      onAttack={(held) => activeSceneRef.current?.setTouchAttack(held)}
                      onBlock={(held) => activeSceneRef.current?.setTouchBlock(held)}
                      onDodge={() => activeSceneRef.current?.performDodge()}
                    />
                  ) : (
                    <BattleHUD {...hudProps} />
                  );
                })()
              )}

              {/* RPG Management Tabs */}
              {activeTab === 'character' && (
                <CharacterPanel
                  state={gameState}
                  onAllocateAttr={(k: AttributeKey) =>
                    setGameState((p) => (p ? { ...p, hero: allocateAttribute(p.hero, k, 1) } : p))
                  }
                  onAllocateProf={(w: WeaponType) =>
                    setGameState((p) => (p ? { ...p, hero: allocateProficiency(p.hero, w, 1) } : p))
                  }
                  onSelectTitle={(title) =>
                    setGameState((p) => (p ? { ...p, hero: { ...p.hero, activeTitle: title } } : p))
                  }
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryPanel
                  state={gameState}
                  onEquipItem={(itemId, preferred) => {
                    setGameState((p) => {
                      if (!p) return p;
                      const it = p.inventory.find((x) => x.id === itemId);
                      if (!it) return p;
                      const slot = getTargetSlotForItem(it, preferred);
                      if (!slot) return p;
                      const prevEquipped = p.hero.equipment[slot];
                      const nextInv = p.inventory.filter((x) => x.id !== itemId);
                      if (prevEquipped) nextInv.push(prevEquipped);
                      return {
                        ...p,
                        inventory: nextInv,
                        hero: {
                          ...p.hero,
                          isMounted: slot === 'mount' ? true : p.hero.isMounted,
                          equipment: { ...p.hero.equipment, [slot]: it },
                        },
                      };
                    });
                    SoundEngine.playCoin();
                  }}
                  onUnequipSlot={(slot) => {
                    setGameState((p) => {
                      if (!p) return p;
                      const prev = p.hero.equipment[slot];
                      if (!prev) return p;
                      const eq = { ...p.hero.equipment };
                      delete eq[slot];
                      return {
                        ...p,
                        inventory: [...p.inventory, prev],
                        hero: { ...p.hero, equipment: eq },
                      };
                    });
                  }}
                  onSellItem={(itemId) => {
                    setGameState((p) => {
                      if (!p) return p;
                      const it = p.inventory.find((x) => x.id === itemId);
                      if (!it || it.locked) return p;
                      return { ...p, gold: p.gold + getItemSellValue(it), inventory: p.inventory.filter((x) => x.id !== itemId) };
                    });
                  }}
                  onToggleLock={(itemId) =>
                    setGameState((p) =>
                      p ? { ...p, inventory: p.inventory.map((x) => (x.id === itemId ? { ...x, locked: !x.locked } : x)) } : p
                    )
                  }
                  onBulkSellCommon={() => {
                    setGameState((p) => {
                      if (!p) return p;
                      const toSell = p.inventory.filter((x) => x.rarity === 'common' && !x.locked);
                      if (!toSell.length) return p;
                      const gain = toSell.reduce((a, b) => a + getItemSellValue(b), 0);
                      showToast(`Sold ${toSell.length} common items for ${gain}g.`);
                      return {
                        ...p,
                        gold: p.gold + gain,
                        inventory: p.inventory.filter((x) => !(x.rarity === 'common' && !x.locked)),
                      };
                    });
                  }}
                />
              )}

              {activeTab === 'skills' && (
                <SkillsPanel
                  state={gameState}
                  onUpgradeSkill={(skillId) => {
                    setGameState((p) => (p ? { ...p, hero: upgradeSkill(p.hero, skillId) } : p));
                    SoundEngine.playLevelUp();
                  }}
                  onAssignActiveSlot={(slotIdx, skillId) => {
                    setGameState((p) => {
                      if (!p) return p;
                      // An ability can only sit in one slot, otherwise it would dodge its own cooldown
                      const slots = p.hero.activeAbilitySlots.map((s) => (s === skillId ? null : s));
                      slots[slotIdx] = skillId || null;
                      return { ...p, hero: { ...p.hero, activeAbilitySlots: slots } };
                    });
                  }}
                  onResetSkills={() => {
                    setGameState((p) => {
                      if (!p || !canAfford(p, 250)) return p;
                      const paid = spendGold(p, 250);
                      const spent = Object.values(paid.hero.skills).reduce((a, b) => a + b, 0);
                      return {
                        ...paid,
                        hero: {
                          ...paid.hero,
                          skills: {},
                          skillPoints: paid.hero.skillPoints + spent,
                          activeAbilitySlots: [null, null, null, null, null, null],
                          passiveAuraSlots: [null, null],
                        },
                      };
                    });
                    showToast('Skills reset! Reallocate your ability points.');
                  }}
                />
              )}

              {activeTab === 'army' && (
                <ArmyPanel
                  state={gameState}
                  onApplyPreset={(preset: FormationPreset) =>
                    setGameState((p) => (p ? { ...p, formationPreset: preset, army: applyFormationPreset(p.army, preset) } : p))
                  }
                  onChangeZone={(stackId, zone: FormationZone) =>
                    setGameState((p) =>
                      p ? { ...p, army: p.army.map((s) => (s.stackId === stackId ? { ...s, zone } : s)) } : p
                    )
                  }
                  onPromoteStack={(stackId, targetUnitId) => {
                    setGameState((p) => {
                      if (!p) return p;
                      const stack = p.army.find((s) => s.stackId === stackId);
                      const u = stack ? UNITS[stack.unitId] : undefined;
                      const cost = p.debug.freeRecruitment
                        ? 0
                        : Math.round((u?.promotionCost ?? 150) * getNgPlusTroopCostMult(p.newGamePlus ?? 0));
                      if (!stack || !canAfford(p, cost) || !canFitPromotion(p, stack.unitId, targetUnitId)) return p;
                      const paid = spendGold(p, cost);
                      return { ...paid, army: promoteStack(paid.army, stackId, targetUnitId, 1) };
                    });
                    SoundEngine.playLevelUp();
                  }}
                  onDismissStack={(stackId) =>
                    setGameState((p) => (p ? { ...p, army: p.army.filter((s) => s.stackId !== stackId) } : p))
                  }
                />
              )}

              {activeTab === 'quests' && (
                <QuestsPanel
                  state={gameState}
                  onTravelToSettlement={marchTo}
                  onAcceptQuest={(qid) => {
                    setGameState((p) => (p ? acceptQuest(p, qid) : p));
                    showToast('Quest accepted!');
                  }}
                  onCompleteQuest={(qid, choiceId) => {
                    setGameState((p) => (p ? completeQuest(p, qid, choiceId) : p));
                    SoundEngine.playVictory();
                    showToast('Quest reward claimed!');
                  }}
                  onEngageQuestEnemy={(q: QuestState) => {
                    const stage = q.stages[q.currentStage];
                    if (!stage?.enemyUnits) return;
                    launchBattle({
                      id: `qbat_${q.id}_${Date.now()}`,
                      title: stage.title,
                      battleType: 'bandit_camp',
                      biome: FACTIONS[q.faction]?.biome || 'grass',
                      difficulty: q.difficulty,
                      enemyFaction: 'bandits',
                      enemyName: stage.enemyName || 'Outlaws',
                      enemyUnits: getEnemyForce(stage.enemyUnits, gameState.difficulty),
                      questId: q.id,
                    });
                  }}
                />
              )}

              {activeTab === 'kingdom' && (
                <KingdomPanel
                  state={gameState}
                  onCollectAllTaxes={() => {
                    setGameState((p) => {
                      if (!p) return p;
                      let gain = 0;
                      const nextSet = { ...p.settlements };
                      for (const [id, st] of Object.entries(nextSet)) {
                        if (st.owner === 'player' && st.taxPending > 0) {
                          gain += st.taxPending;
                          nextSet[id] = { ...st, taxPending: 0 };
                        }
                      }
                      if (gain > 0) showToast(`Collected ${gain.toLocaleString()}g in royal taxes!`);
                      return { ...p, gold: p.gold + gain, settlements: nextSet };
                    });
                    SoundEngine.playCoin();
                  }}
                  onVisitSettlement={(sid) => enterSettlement(sid)}
                  onTravelToSettlement={marchTo}
                  onOpenVictory={() => setVictoryDismissed(false)}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPanel
                  state={gameState}
                  prefs={prefs}
                  onUpdatePrefs={updatePrefs}
                  onToggleDebug={(enabled) =>
                    setGameState((p) => (p ? { ...p, debug: { ...p.debug, enabled } } : p))
                  }
                  onSetDifficulty={(difficulty) =>
                    setGameState((p) => (p && canChangeDifficulty(p.difficulty, difficulty) ? { ...p, difficulty } : p))
                  }
                  onSetWorldMode={(worldMode) =>
                    setGameState((p) => (p ? { ...p, worldMode } : p))
                  }
                  onReturnToTitle={() => {
                    if (!isTitleSandbox.current) autoSave(gameState).then(() => setHasSaves(true)).catch(() => {});
                    destroyPhaser();
                    SoundEngine.stopMusic();
                    setScreen('TITLE');
                  }}
                />
              )}

              {activeTab === 'debug' && (
                <DebugSandboxPanel
                  state={gameState}
                  onPatchDebug={(patch: Partial<DebugSettings>) =>
                    setGameState((p) => (p ? { ...p, debug: { ...p.debug, ...patch } } : p))
                  }
                  onAddGold={(amt) => setGameState((p) => (p ? { ...p, gold: p.gold + amt } : p))}
                  onAddMaterials={() => setGameState((p) => (p ? { ...p, iron: p.iron + 50, crystals: p.crystals + 25 } : p))}
                  onSetHeroLevel={(lvl) =>
                    setGameState((p) => {
                      if (!p) return p;
                      const clamped = Math.max(1, Math.min(100, lvl));
                      const delta = Math.max(0, clamped - p.hero.level);
                      return {
                        ...p,
                        hero: {
                          ...p.hero,
                          level: clamped,
                          xpToNext: xpForLevel(clamped),
                          attributePoints: p.hero.attributePoints + delta * 5,
                          proficiencyPoints: p.hero.proficiencyPoints + delta * 2,
                          skillPoints: p.hero.skillPoints + delta,
                        },
                      };
                    })
                  }
                  onMaxHero={() =>
                    setGameState((p) => {
                      if (!p) return p;
                      const maxProfs = Object.fromEntries(Object.keys(p.hero.proficiencies).map((k) => [k, 100])) as Record<WeaponType, number>;
                      const maxSkills = Object.fromEntries(SKILL_LIST.map((s) => [s.id, s.maxRank]));
                      const h = {
                        ...p.hero,
                        level: Math.max(p.hero.level, 60),
                        attributes: { strength: 55, dexterity: 55, constitution: 55, spirit: 50, leadership: 50 },
                        proficiencies: maxProfs,
                        skills: maxSkills,
                      };
                      const st = computeHeroStats(h);
                      h.hp = st.maxHp;
                      h.energy = st.maxEnergy;
                      return { ...p, hero: h };
                    })
                  }
                  onFullHeal={() =>
                    setGameState((p) => {
                      if (!p) return p;
                      const st = computeHeroStats(p.hero);
                      return { ...p, hero: { ...p.hero, hp: st.maxHp, energy: st.maxEnergy, stamina: st.maxStamina } };
                    })
                  }
                  onSpawnItem={(tid) => {
                    setGameState((p) => (p ? { ...p, inventory: [...p.inventory, createItemInstance(tid)] } : p));
                    showToast('Item spawned into backpack.');
                  }}
                  onSpawnAllRunes={() => {
                    setGameState((p) => {
                      if (!p) return p;
                      const next = { ...p.ownedRunes };
                      for (const r of RUNE_LIST) next[r.id] = (next[r.id] ?? 0) + 3;
                      return { ...p, ownedRunes: next };
                    });
                    showToast('Added +3 of every rune.');
                  }}
                  onMaxRefinement={() =>
                    setGameState((p) => {
                      if (!p) return p;
                      const eq = { ...p.hero.equipment };
                      for (const [sl, it] of Object.entries(eq)) {
                        if (it) eq[sl as EquipmentSlot] = { ...it, refinement: 10 };
                      }
                      return { ...p, hero: { ...p.hero, equipment: eq } };
                    })
                  }
                  onAddArmyUnit={(uid, qty) => {
                    setGameState((p) => (p ? { ...p, army: addUnitsToArmy(p.army, uid, qty, 0) } : p));
                    showToast(`Added ${qty}× ${UNITS[uid]?.name}`);
                  }}
                  onPromoteAllArmy={() =>
                    setGameState((p) =>
                      p ? { ...p, army: p.army.map((s) => ({ ...s, xp: 600, rank: 'Elite' })) } : p
                    )
                  }
                  onTeleport={(sid) => {
                    const def = SETTLEMENT_MAP[sid];
                    if (!def) return;
                    setGameState((p) => (p ? { ...p, playerX: def.x, playerY: def.y, currentSettlementId: sid } : p));
                    setActiveBuilding('town_hall');
                    setActiveTab('town');
                  }}
                  onConquerSettlement={(sid) => {
                    setGameState((p) => (p ? transferSettlementOwnership(p, sid, 'player', true) : p));
                    showToast(`Conquered ${SETTLEMENT_MAP[sid]?.name}!`);
                  }}
                  onForceEncounter={() => {
                    const enc = rollTravelEncounter({ ...gameState, debug: { ...gameState.debug, disableEncounters: false } });
                    if (enc) setGameState((p) => (p ? { ...p, activeEncounter: enc } : p));
                  }}
                  onLaunchSandbox={(cfg) => launchBattle(cfg)}
                />
              )}
            </main>
            </WorldMapNavigation>

            {/* Toast Notification */}
            {toast && (
              <div className="pointer-events-none fixed top-16 short:top-auto short:bottom-14 left-1/2 -translate-x-1/2 z-50 timber-panel px-5 py-2 text-xs font-bold text-[#ffdf7a]">
                {toast}
              </div>
            )}

            {/* Pre-Battle Assault Preview */}
            {preBattleSettlement && (
              <PreBattleModal
                state={gameState}
                settlement={preBattleSettlement}
                onCancel={() => setPreBattleSettlementId(null)}
                onAssault={() => {
                  autoSave(gameState).catch(() => {});
                  startSettlementAssault(preBattleSettlement.id, 1);
                }}
              />
            )}

            {/* Entry fee or closed gates at another kingdom's settlement */}
            {gateSettlement && !battleSummary && (
              <CityGateModal
                state={gameState}
                settlement={gateSettlement}
                fee={getEntryFee(gameState, gateSettlement.id)}
                hostile={isHostileSettlement(gameState, gateSettlement.id)}
                onPay={() => {
                  const paid = payEntryFee(gameState, gateSettlement.id);
                  if (!paid) return;
                  stateRef.current = paid;
                  setGameState(paid);
                  enterSettlement(gateSettlement.id);
                  SoundEngine.playCoin();
                }}
                onLeave={leaveGate}
                onAssault={() => {
                  leaveGate();
                  setPreBattleSettlementId(gateSettlement.id);
                }}
              />
            )}

            {/* Random Encounter Modal */}
            {gameState.activeEncounter && (
              <EncounterModal
                state={gameState}
                encounter={gameState.activeEncounter}
                onFight={() => {
                  const enc = gameState.activeEncounter!;
                  setGameState((p) => (p ? { ...p, activeEncounter: null } : p));
                  launchBattle({
                    id: `enc_bat_${enc.id}`,
                    title: enc.title,
                    battleType: 'field',
                    biome: FACTIONS[enc.faction]?.biome || 'grass',
                    difficulty: enc.difficulty,
                    enemyFaction: enc.faction,
                    enemyName: enc.enemyName,
                    enemyUnits: enc.enemyUnits,
                    bosses: enc.boss ? [enc.boss] : undefined,
                    rewardGold: enc.rewardGold,
                    rewardXp: enc.rewardXp,
                  });
                }}
                onEscape={() => {
                  setGameState((p) => (p ? { ...p, activeEncounter: null } : p));
                  showToast('Your company broke free and slipped away.');
                }}
                onBribe={() => {
                  const enc = gameState.activeEncounter!;
                  setGameState((p) => (p ? { ...spendGold(p, enc.bribeCost), activeEncounter: null } : p));
                  showToast(`Paid ${enc.bribeCost}g toll.`);
                }}
                onHire={() => {
                  const enc = gameState.activeEncounter!;
                  setGameState((p) => {
                    if (!p || !enc.hireUnitId || !enc.hireCount) return p;
                    const paid = spendGold(p, enc.hireCost ?? 0);
                    return {
                      ...paid,
                      activeEncounter: null,
                      army: addUnitsToArmy(paid.army, enc.hireUnitId, enc.hireCount, 60),
                    };
                  });
                  SoundEngine.playCoin();
                }}
                onClaim={() => {
                  const enc = gameState.activeEncounter!;
                  setGameState((p) => {
                    if (!p) return p;
                    const xpRes = grantHeroXp(p.hero, enc.rewardXp);
                    return {
                      ...p,
                      gold: p.gold + enc.rewardGold,
                      hero: xpRes.hero,
                      activeEncounter: null,
                    };
                  });
                  SoundEngine.playCoin();
                }}
                onIgnore={() => setGameState((p) => (p ? { ...p, activeEncounter: null } : p))}
              />
            )}

            {/* Battle Results Summary */}
            {battleSummary && (
              <BattleResultsModal
                summary={battleSummary}
                onContinueSiege={
                  battleSummary.isSiegeContinue && activeBattleConfig?.settlementId
                    ? () => {
                        const sid = activeBattleConfig.settlementId!;
                        const nextStage = battleSummary.nextSiegeStage ?? 2;
                        const carried = battleSummary.survivingAllies;
                        setBattleSummary(null);
                        startSettlementAssault(sid, nextStage, carried);
                      }
                    : undefined
                }
                onContinue={() => {
                  setBattleSummary(null);
                  setBattleHud(null);
                  setActiveBattleConfig(null);
                  if (battleSummary.livesLeft === 0) {
                    destroyPhaser();
                    SoundEngine.stopMusic();
                    setScreen('TITLE');
                    setGameState(null);
                  } else if (sandboxReturnToTitle) {
                    setSandboxReturnToTitle(false);
                    setScreen('TITLE');
                  } else if (gameState.currentSettlementId) {
                    setActiveTab('town');
                  } else {
                    setActiveTab('world');
                  }
                }}
              />
            )}
            {/* Game Won / Total Conquest Victory Screen */}
            {!battleSummary && isWorldConquered(gameState) && !victoryDismissed && (
              <VictoryModal
                state={gameState}
                onStartNewGamePlus={() => {
                  const ngState = createNewGamePlusState(gameState);
                  setVictoryDismissed(false);
                  setGameState(ngState);
                  setActiveTab('world');
                  autoSave(ngState).then(() => setHasSaves(true)).catch(() => {});
                  SoundEngine.playVictory();
                  showToast(`New Game+${ngState.newGamePlus} begun! Enemies & troop costs scaled up.`);
                }}
                onRestartCampaign={() => {
                  destroyPhaser();
                  SoundEngine.stopMusic();
                  setVictoryDismissed(false);
                  setBattleSummary(null);
                  setActiveBattleConfig(null);
                  setScreen('CHAR_CREATE');
                }}
                onKeepExploring={() => setVictoryDismissed(true)}
              />
            )}
          </>
        )}

        {/* Save / Load Modal */}
        {showSaveModal && (
          <SaveLoadModal
            currentState={screen === 'GAME' ? gameState : null}
            notice={saveNotice}
            onClose={() => {
              setShowSaveModal(false);
              setSaveNotice('');
              listSaves().then((list) => setHasSaves(list.length > 0)).catch(() => {});
            }}
            onLoaded={(loaded) => {
              setVictoryDismissed(false);
              isTitleSandbox.current = false;
              setGameState({ ...loaded, currentSettlementId: null });
              setScreen('GAME');
              setActiveTab('world');
              setHasSaves(true);
              showToast(`Loaded "${loaded.campaignName}".`);
            }}
            onSaved={(name) => {
              setHasSaves(true);
              showToast(`Saved "${name}".`);
            }}
          />
        )}
      </div>
    </GameErrorBoundary>
  );
}

export default function App() {
  return <IronAndDominionApp />;
}
