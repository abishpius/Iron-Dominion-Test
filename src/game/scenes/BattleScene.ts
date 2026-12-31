import Phaser from 'phaser';
import { getBossHealthBars, getHealthBarColor } from '../systems/Bosses';
import { BossSpec } from '../../data/types';
import {
  ArmyStack,
  BattleConfig,
  GamePreferences,
  GameState,
  TacticalCommand,
} from '../../data/types';
import { UNITS } from '../../data/units';
import { SKILLS } from '../../data/skills';
import { FACTIONS } from '../../data/factions';
import { GAME_ASSETS } from '../assets';
import {
  animateUnitRig,
  createLayeredUnitRig,
  updateUnitFacing,
} from '../animations/SpriteRenderer';
import { getHeroAppearance } from '../animations/HeroAppearance';
import { BattleUnit } from '../entities/BattleUnit';
import { ProjectilePool } from '../entities/Projectile';
import { SpatialGrid } from '../entities/SpatialGrid';
import { getGuardType, isTwoHandedMelee } from '../systems/BlockSystem';
import { calculateDamage } from '../systems/CombatSystem';
import { computeHeroStats, DerivedHeroStats, LAST_STAND_THRESHOLD } from '../systems/CharacterSystem';
import { getRankForXp, getRankMultipliers, getZoneSpawnAnchor } from '../systems/ArmySystem';
import { ActiveSkillPower, ChargePower, getActiveSkillPower } from '../systems/ActiveSkillPower';
import { decideAlliedBehavior } from '../systems/AlliedAI';
import { decideEnemyBehavior } from '../systems/EnemyAI';
import { getNgPlusEnemyMult } from '../systems/ConquestSystem';
import { getDifficultyEnemyMult } from '../systems/DifficultySystem';
import { SoundEngine } from '../audio/SoundEngine';

export interface BattleHudSnapshot {
  heroHp: number;
  heroMaxHp: number;
  heroEnergy: number;
  heroMaxEnergy: number;
  heroStamina: number;
  heroMaxStamina: number;
  healthPotions: number;
  energyPotions: number;
  antidotes: number;
  activeWeaponName: string;
  activeWeaponSet: 'primary' | 'secondary';
  isMounted: boolean;
  alliesAlive: number;
  alliesReserves: number;
  enemiesAlive: number;
  enemiesReserves: number;
  elapsedSec: number;
  paused: boolean;
  command: TacticalCommand;
  cooldowns: number[]; // 6 slots
  activeSkills: (string | null)[];
  battleTitle: string;
  stageLabel?: string;
  buffs: { label: string; time: number; color: string }[];
  canSwapWeapon: boolean;
  canMount: boolean;
  bosses: { id: string; name: string; hpPct: number; healthBars: number; maxHealthBars: number }[];
}

export interface BattleResultPayload {
  victory: boolean;
  durationSec: number;
  enemiesDefeated: number;
  alliesLost: number;
  alliesSurviving: number;
  heroKills: number;
  survivingAllies: ArmyStack[];
  heroRemainingHp: number;
  heroRemainingEnergy: number;
  healthPotionsLeft: number;
  energyPotionsLeft: number;
  antidotesLeft: number;
  damageBuffLeft: number;
  armorBuffLeft: number;
  retreated: boolean;
}

export interface BattleLaunchData {
  gameState: GameState;
  config: BattleConfig;
  prefs: GamePreferences;
  /** Aim shots at the nearest enemy, for players without a mouse. */
  autoAim?: () => boolean;
  onHudUpdate: (snap: BattleHudSnapshot) => void;
  onFinish: (result: BattleResultPayload) => void;
}

const FIELD_W = 1280;
const FIELD_H = 720;
const MIN_Y = 278;
const MAX_Y = 678;

export class BattleScene extends Phaser.Scene {
  private launchData!: BattleLaunchData;
  private hero!: BattleUnit;
  private heroStats!: DerivedHeroStats;
  private heroEnergy = 80;
  private heroStamina = 100;
  private healthPotions = 3;
  private energyPotions = 2;
  private antidotes = 0;
  private damageBuffTimer = 0;
  private armorBuffTimer = 0;
  private units: BattleUnit[] = [];
  private bossHealthBars = new Map<string, number>(); // at the start of the battle, by unit id
  private grid = new SpatialGrid<BattleUnit>(104);
  private projectiles!: ProjectilePool;

  private allyReserveQueue: { unitId: string; stackId?: string; rank: ArmyStack['rank'] }[] = [];
  private enemyReserveQueue: { unitId: string }[] = [];
  private initialAllyStacks = new Map<string, { unitId: string; count: number; xp: number; rank: ArmyStack['rank']; zone: ArmyStack['zone'] }>();

  private command: TacticalCommand = 'charge';
  private paused = false;
  private finished = false;
  private elapsedSec = 0;
  private simTime = 0;
  private hudTimer = 0;

  private cooldowns = [0, 0, 0, 0, 0, 0];
  private dodgeCooldown = 0;
  private dodgeTimer = 0;
  private dodgeVx = 0;
  private dodgeVy = 0;
  private moveDirX = 0;
  private moveDirY = 0;
  private blocking = false;
  private battleRageTimer = 0;
  private ironSkinTimer = 0;
  private poisonBladeTimer = 0;
  private rapidFireTimer = 0;
  private battleOrdersTimer = 0;
  private defOrdersTimer = 0;
  private shieldWallTimer = 0;
  private rallyTimer = 0;
  private chargeTimer = 0;
  private charge!: ChargePower;
  private skillPower!: ActiveSkillPower;
  private chargeHitIds = new Set<string>();
  private trampleReadyAt = new Map<string, number>(); // enemy id -> battle time
  private lastStandActive = false;

  private enemiesDefeated = 0;
  private heroKills = 0;
  private alliesLost = 0;
  private unitSeq = 1;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private pointerDown = false;
  private touchMove = { x: 0, y: 0 };
  private touchAttack = false;
  private touchBlock = false;

  constructor(key = 'BattleScene') {
    super({ key });
  }

  init(data: BattleLaunchData): void {
    this.launchData = data;
    this.units = [];
    this.bossHealthBars.clear();
    this.allyReserveQueue = [];
    this.enemyReserveQueue = [];
    this.initialAllyStacks.clear();
    this.command = 'charge';
    this.paused = false;
    this.finished = false;
    this.elapsedSec = 0;
    this.simTime = 0;
    this.hudTimer = 0;
    this.cooldowns = [0, 0, 0, 0, 0, 0];
    this.dodgeCooldown = 0;
    this.dodgeTimer = 0;
    this.blocking = false;
    this.battleRageTimer = 0;
    this.ironSkinTimer = 0;
    this.poisonBladeTimer = 0;
    this.rapidFireTimer = 0;
    this.battleOrdersTimer = 0;
    this.defOrdersTimer = 0;
    this.shieldWallTimer = 0;
    this.rallyTimer = 0;
    this.chargeTimer = 0;
    this.trampleReadyAt.clear();
    this.lastStandActive = false;
    this.enemiesDefeated = 0;
    this.heroKills = 0;
    this.alliesLost = 0;
    this.unitSeq = 1;
    this.pointerDown = false;
    this.touchMove = { x: 0, y: 0 };
    this.touchAttack = false;
    this.touchBlock = false;
  }

  preload(): void {
    const biome = this.launchData.config.biome;
    if (biome === 'desert' && !this.textures.exists('bg_desert')) {
      this.load.image('bg_desert', GAME_ASSETS.battleDesertBg);
    } else if (biome === 'snow' && !this.textures.exists('bg_snow')) {
      this.load.image('bg_snow', GAME_ASSETS.battleSnowBg);
    } else if (!this.textures.exists('bg_grass')) {
      this.load.image('bg_grass', GAME_ASSETS.battleGrassBg);
    }
  }

  create(): void {
    SoundEngine.unlock();
    SoundEngine.playBattleMusic();

    this.drawBattlefieldBackdrop();
    this.projectiles = new ProjectilePool(this, 140);

    const { gameState, config } = this.launchData;
    this.antidotes = gameState.hero.antidotes;
    this.damageBuffTimer = gameState.hero.damageBuffTimer;
    this.armorBuffTimer = gameState.hero.armorBuffTimer;
    this.heroStats = this.computeCurrentHeroStats();
    this.skillPower = getActiveSkillPower(gameState.hero.skills);
    this.charge = this.skillPower.cavalryCharge;
    this.heroEnergy = Math.min(this.heroStats.maxEnergy, Math.max(this.heroStats.maxEnergy * 0.8, gameState.hero.energy));
    this.heroStamina = this.heroStats.maxStamina;
    this.healthPotions = gameState.hero.healthPotions;
    this.energyPotions = gameState.hero.energyPotions;

    // Spawn player hero
    this.spawnHero();

    // Prepare allied stacks (skip army in arena duels)
    const maxPerSide = config.maxActivePerSide ?? 60;
    if (config.battleType !== 'arena_duel') {
      const sourceArmy = config.alliedUnitsOverride ?? gameState.army;
      let spawnedCount = 0;
      for (const stack of sourceArmy) {
        if (stack.count <= 0) continue;
        this.initialAllyStacks.set(stack.stackId, {
          unitId: stack.unitId,
          count: stack.count,
          xp: stack.xp,
          rank: stack.rank,
          zone: stack.zone,
        });
        for (let i = 0; i < stack.count; i++) {
          if (spawnedCount < maxPerSide && stack.zone !== 'reserve') {
            this.spawnSoldier(stack.unitId, 'ally', stack.zone, stack.rank, stack.stackId);
            spawnedCount++;
          } else {
            this.allyReserveQueue.push({ unitId: stack.unitId, stackId: stack.stackId, rank: stack.rank });
          }
        }
      }
    }

    // Prepare enemy troops
    let enemySpawned = 0;
    for (const grp of config.enemyUnits) {
      for (let i = 0; i < grp.count; i++) {
        if (enemySpawned < maxPerSide) {
          const def = UNITS[grp.unitId];
          const z = def?.isRanged ? 'ranged' : def?.isMounted ? (enemySpawned % 2 === 0 ? 'left_flank' : 'right_flank') : 'front';
          this.spawnSoldier(grp.unitId, 'enemy', z, config.difficulty >= 4 ? 'Veteran' : config.difficulty >= 3 ? 'Experienced' : 'Recruit');
          enemySpawned++;
        } else {
          this.enemyReserveQueue.push({ unitId: grp.unitId });
        }
      }
    }

    // Spawn legendary champion boss if duel or capital siege
    if (config.championUnitId && UNITS[config.championUnitId]) {
      this.spawnBoss({
        unitId: config.championUnitId,
        name: UNITS[config.championUnitId].name,
        strength: 1,
        healthBars: getBossHealthBars(gameState.difficulty),
      });
    }
    for (const boss of config.bosses ?? []) this.spawnBoss(boss);

    // Keyboard & mouse controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      const kb = this.launchData.prefs.keybindings;
      const toPhaserKeyCode = (code: string): number | string => {
        const KC = Phaser.Input.Keyboard.KeyCodes;
        if (code.startsWith('Key') && code.length === 4) {
          const ch = code.slice(3).toUpperCase() as keyof typeof KC;
          if (ch in KC) return KC[ch];
        }
        if (code.startsWith('Digit') && code.length === 6) {
          const digitNames = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'] as const;
          const idx = Number(code.slice(5));
          if (idx >= 0 && idx <= 9) return KC[digitNames[idx]];
        }
        if (code === 'Space') return KC.SPACE;
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Shift') return KC.SHIFT;
        if (code === 'Escape' || code === 'Esc') return KC.ESC;
        if (code === 'Enter') return KC.ENTER;
        if (code === 'Tab') return KC.TAB;
        if (code === 'ControlLeft' || code === 'ControlRight') return KC.CTRL;
        if (code === 'AltLeft' || code === 'AltRight') return KC.ALT;
        if (code === 'ArrowUp') return KC.UP;
        if (code === 'ArrowDown') return KC.DOWN;
        if (code === 'ArrowLeft') return KC.LEFT;
        if (code === 'ArrowRight') return KC.RIGHT;
        return code;
      };

      const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'KeyQ', 'KeyE', 'KeyR', 'KeyZ', 'KeyX', 'KeyC', 'Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
      for (const c of new Set([...codes, ...Object.values(kb)])) {
        this.keys[c] = this.input.keyboard.addKey(toPhaserKeyCode(c), false);
      }

      const bindAction = (keyCode: string, fallbackKeyCode: string, handler: () => void) => {
        const keyObj = this.keys[keyCode] ?? this.keys[fallbackKeyCode];
        if (keyObj) keyObj.on('down', handler);
      };
      bindAction(kb.pause, 'Escape', () => this.togglePause());
      bindAction(kb.mount, 'KeyR', () => this.toggleMount());
      bindAction(kb.switchWeapon, 'ShiftLeft', () => this.switchWeapon());
      bindAction(kb.dodge, 'KeyE', () => this.performDodge());
      bindAction(kb.hpPotion, 'KeyZ', () => this.useHealthPotion());
      bindAction(kb.energyPotion, 'KeyX', () => this.useEnergyPotion());
      bindAction(kb.antidote, 'KeyC', () => this.useAntidote());
      for (let i = 1; i <= 6; i++) {
        const slotCode = kb[`skill${i}`] || `Digit${i}`;
        bindAction(slotCode, `Digit${i}`, () => this.castAbilitySlot(i - 1));
      }
    }

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (ptr.button === 0 && !this.paused && !this.finished) {
        this.pointerDown = true;
        this.heroAttack(ptr.worldX, ptr.worldY);
      }
    });
    // On the window, so releasing over a button or outside the canvas also stops the attack
    const releaseAttack = () => {
      this.pointerDown = false;
    };
    const releaseEvents = ['pointerup', 'pointercancel', 'blur'];
    releaseEvents.forEach((e) => window.addEventListener(e, releaseAttack));
    const stopListening = () => releaseEvents.forEach((e) => window.removeEventListener(e, releaseAttack));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopListening);
    this.events.once(Phaser.Scenes.Events.DESTROY, stopListening);

    // Expose safe control hooks for React HUD buttons
    this.events.emit('ready');
    this.emitHudSnapshot();
  }

  private drawBattlefieldBackdrop(): void {
    const { biome, battleType } = this.launchData.config;

    // Textured generated backdrop when available
    if (biome === 'desert' && this.textures.exists('bg_desert')) {
      this.add.image(FIELD_W / 2, FIELD_H / 2, 'bg_desert').setDisplaySize(FIELD_W, FIELD_H).setDepth(-50);
    } else if (biome === 'snow' && this.textures.exists('bg_snow')) {
      this.add.image(FIELD_W / 2, FIELD_H / 2, 'bg_snow').setDisplaySize(FIELD_W, FIELD_H).setDepth(-50);
    } else if (this.textures.exists('bg_grass')) {
      const img = this.add.image(FIELD_W / 2, FIELD_H / 2, 'bg_grass').setDisplaySize(FIELD_W, FIELD_H).setDepth(-50);
      if (biome === 'bamboo') img.setTint(0xb5d9be);
      else if (biome === 'steppe') img.setTint(0xf2d99b);
      else if (biome === 'coastal') img.setTint(0xcce8f0);
    } else {
      this.add.rectangle(FIELD_W / 2, FIELD_H / 2, FIELD_W, FIELD_H, 0x5c7542).setDepth(-50);
    }

    // Biome atmospheric overlays & props
    const g = this.add.graphics().setDepth(-40);
    if (biome === 'bamboo') {
      // Stylized bamboo stalks along upper horizon
      for (let i = 0; i < 18; i++) {
        const bx = 40 + i * 72 + (i % 3) * 14;
        g.fillStyle(0x2d5e3b, 0.72);
        g.fillRect(bx, 120, 7, 155);
        g.fillStyle(0x528f5d, 0.65);
        g.fillEllipse(bx + 10, 140 + (i % 4) * 16, 26, 8);
      }
    } else if (biome === 'steppe') {
      // Distant painted yurts
      for (const yx of [220, 460, 860, 1060]) {
        g.fillStyle(0xf0e6cc, 0.85);
        g.fillRoundedRect(yx - 22, 224, 44, 24, 6);
        g.fillStyle(0xb07b22, 0.85);
        g.fillTriangle(yx - 26, 226, yx + 26, 226, yx, 204);
      }
    } else if (biome === 'coastal') {
      g.fillStyle(0x2d7aa1, 0.45);
      g.fillRect(0, 180, FIELD_W, 64);
    }

    // Siege wall gatehouse on right side
    if (battleType === 'siege') {
      const wg = this.add.graphics().setDepth(-30);
      wg.fillStyle(0x7a736b, 1);
      wg.fillRect(FIELD_W - 140, 120, 140, 560);
      wg.lineStyle(3, 0x38322c, 1);
      wg.strokeRect(FIELD_W - 140, 120, 140, 560);
      // Crenellations
      for (let y = 135; y < 650; y += 44) {
        wg.fillStyle(0x5e5851, 1);
        wg.fillRect(FIELD_W - 154, y, 18, 26);
      }
      // Wooden reinforced gate
      wg.fillStyle(0x54361e, 1);
      wg.fillRoundedRect(FIELD_W - 142, 410, 46, 120, 8);
      wg.lineStyle(2, 0x26170b, 1);
      wg.strokeRoundedRect(FIELD_W - 142, 410, 46, 120, 8);
    }

    // Arena ring visual
    if (battleType === 'arena_duel' || battleType === 'tournament') {
      const ag = this.add.graphics().setDepth(-35);
      ag.lineStyle(4, 0xd4a635, 0.65);
      ag.strokeEllipse(FIELD_W / 2, 485, 860, 290);
      ag.lineStyle(2, 0x7a5928, 0.5);
      ag.strokeEllipse(FIELD_W / 2, 485, 890, 310);
    }

    // Subtle battlefield ground contact strip for readability
    const fg = this.add.graphics().setDepth(-20);
    fg.fillStyle(0x21170e, 0.08);
    fg.fillRect(0, MIN_Y, FIELD_W, MAX_Y - MIN_Y + 40);
  }

  private spawnHero(): void {
    const h = this.launchData.gameState.hero;
    const x = this.launchData.config.battleType === 'arena_duel' ? FIELD_W * 0.32 : 240;
    const y = 475;
    const rig = createLayeredUnitRig(this, x, y, getHeroAppearance(this.launchData.gameState.hero, this.heroStats));
    this.hero = {
      id: 'hero_player',
      name: h.name,
      unitId: 'hero',
      side: 'ally',
      isHero: true,
      isChampion: false,
      x,
      y,
      homeX: x,
      homeY: y,
      hp: Math.min(this.heroStats.maxHp, Math.max(this.heroStats.maxHp * 0.4, h.hp)),
      maxHp: this.heroStats.maxHp,
      damage: this.heroStats.activeDamage,
      armor: this.heroStats.armor,
      attackSpeed: this.heroStats.attackSpeed,
      moveSpeed: this.heroStats.moveSpeed,
      range: this.heroStats.activeRange,
      critChance: this.heroStats.critChance,
      blockChance: this.heroStats.blockChance,
      dodgeChance: this.heroStats.dodgeChance,
      morale: 100,
      armorPen: this.heroStats.armorPen,
      isRanged: this.heroStats.activeIsRanged,
      isMounted: Boolean(h.isMounted && h.equipment.mount),
      hasShield: this.heroStats.shieldActive,
      isTwoHanded: this.heroStats.activeIsTwoHanded,
      weaponType: this.heroStats.activeWeaponType,
      role: 'elite_guard',
      rank: 'Elite',
      facingRight: true,
      attackCooldown: 0,
      attackAnimTimer: 0,
      hitFlashTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      slowTimer: 0,
      slowMult: 1,
      stunTimer: 0,
      bleedTimer: 0,
      tauntTimer: 0,
      tauntDamageMult: 1,
      venomDps: 0,
      lifesteal: 0,
      healthBars: 1,
      dead: false,
      rig,
    };
    this.units.push(this.hero);
  }

  private rebuildHeroRig(): void {
    const { x, y, facingRight } = this.hero;
    this.hero.rig.container.destroy();
    this.hero.rig = createLayeredUnitRig(this, x, y, getHeroAppearance(this.launchData.gameState.hero, this.heroStats));
    updateUnitFacing(this.hero.rig, facingRight);
  }

  private spawnBoss(boss: BossSpec): void {
    const u = this.spawnSoldier(boss.unitId, 'enemy', 'front', 'Elite', undefined, true, boss.healthBars >= 3);
    u.name = boss.name;
    u.maxHp = Math.round(u.maxHp * boss.strength);
    u.hp = u.maxHp;
    u.damage = Math.round(u.damage * boss.strength);
    u.healthBars = boss.healthBars;
    this.bossHealthBars.set(u.id, boss.healthBars);
    u.rig.hpFill.setFillStyle(getHealthBarColor(u.healthBars));
  }

  private spawnSoldier(
    unitId: string,
    side: 'ally' | 'enemy',
    zone: ArmyStack['zone'],
    rank: ArmyStack['rank'] = 'Recruit',
    stackId?: string,
    isChampion = false,
    isSuperboss = false
  ): BattleUnit {
    const def = UNITS[unitId] || UNITS['bandit_thug'];
    const mult = getRankMultipliers(rank);
    const diff = this.launchData.gameState.difficulty;
    const ngMult = getNgPlusEnemyMult(this.launchData.gameState.newGamePlus ?? 0);
    const enemyDiffMult =
      side === 'enemy'
        ? getDifficultyEnemyMult(diff) * ngMult
        : 1.0;

    const anchor = getZoneSpawnAnchor(zone, side, FIELD_W, FIELD_H);
    const x = Phaser.Math.Clamp(anchor.x + (Math.random() - 0.5) * 95, 70, FIELD_W - (this.launchData.config.battleType === 'siege' ? 175 : 70));
    const y = Phaser.Math.Clamp(anchor.y + (Math.random() - 0.5) * 180, MIN_Y, MAX_Y);

    const rig = createLayeredUnitRig(this, x, y, {
      primaryColor: isSuperboss ? '#2b1238' : def.primaryColor,
      secondaryColor: isSuperboss ? '#120a18' : def.secondaryColor,
      accentColor: isSuperboss ? '#ffcf4a' : def.accentColor,
      scale: isSuperboss ? 1.85 : undefined,
      helmetStyle: def.helmetStyle,
      shieldStyle: def.shieldStyle,
      weaponType: def.weaponType,
      isMounted: def.isMounted,
      isChampion,
      side,
    });
    updateUnitFacing(rig, side === 'ally');

    const maxHp = Math.round(def.maxHp * mult.hpMult * enemyDiffMult);
    const unit: BattleUnit = {
      id: `u_${this.unitSeq++}`,
      name: def.name,
      unitId,
      stackId,
      side,
      isHero: false,
      isChampion,
      x,
      y,
      homeX: x,
      homeY: y,
      hp: maxHp,
      maxHp,
      damage: Math.round(def.damage * mult.dmgMult * enemyDiffMult),
      armor: def.armor,
      attackSpeed: def.attackSpeed,
      moveSpeed: def.moveSpeed,
      range: def.range,
      critChance: def.critChance,
      blockChance: def.blockChance,
      dodgeChance: def.role === 'assassin' ? 0.16 : 0.03,
      morale: def.morale + mult.moraleBonus,
      armorPen: def.armorPen,
      isRanged: def.isRanged,
      isMounted: def.isMounted,
      hasShield: def.hasShield,
      isTwoHanded: isTwoHandedMelee(def.weaponType),
      weaponType: def.weaponType,
      role: def.role,
      rank,
      facingRight: side === 'ally',
      attackCooldown: Math.random() * 0.4,
      attackAnimTimer: 0,
      hitFlashTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      slowTimer: 0,
      slowMult: 1,
      stunTimer: 0,
      bleedTimer: 0,
      tauntTimer: 0,
      tauntDamageMult: 1,
      venomDps: def.venomDps ?? 0,
      lifesteal: def.lifesteal ?? 0,
      healthBars: 1,
      dead: false,
      rig,
    };
    this.units.push(unit);
    return unit;
  }

  /** Hero stats using this battle's remaining draught time rather than the saved value. */
  private computeCurrentHeroStats(): DerivedHeroStats {
    return computeHeroStats({
      ...this.launchData.gameState.hero,
      damageBuffTimer: this.damageBuffTimer,
      armorBuffTimer: this.armorBuffTimer,
    });
  }

  private isLastStandActive(): boolean {
    return this.heroStats.lastStandResist > 0 && this.hero.hp < this.hero.maxHp * LAST_STAND_THRESHOLD;
  }

  private tickLastStand(dt: number): void {
    const active = this.isLastStandActive();
    if (active && !this.lastStandActive) {
      this.spawnRingEffect(this.hero.x, this.hero.y, 58, 0x3b6ca8);
      this.spawnFloatingText(this.hero.x, this.hero.y - 74, 'Last Stand!', '#9cc4ff', 14);
    }
    this.lastStandActive = active;
    if (active) this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + this.heroStats.lastStandRegen * dt);
  }

  /** Riding into enemies crushes them, at most once every 0.8s each. */
  private trampleNearbyEnemies(): void {
    const damage = this.heroStats.trampleDamage;
    if (damage <= 0) return;
    for (const e of this.grid.queryRadius(this.hero.x, this.hero.y, 34, 'enemy')) {
      if ((this.trampleReadyAt.get(e.id) ?? 0) > this.simTime) continue;
      this.trampleReadyAt.set(e.id, this.simTime + 0.8);
      const { finalDamage } = calculateDamage({
        weaponDamage: damage,
        attributeBonus: 0,
        proficiencyBonus: 0,
        armorPen: 0,
        defenderArmor: e.armor,
        critChance: 0,
        damageMultiplier: this.launchData.gameState.debug.damageMultiplier,
      });
      e.hp -= finalDamage;
      e.hitFlashTimer = 0.12;
      if (this.launchData.prefs.damageNumbers) {
        this.spawnFloatingText(e.x, e.y - 52, `${finalDamage}`, '#e8c07a', 12);
      }
      if (e.hp <= 0) this.killUnit(e, true);
    }
  }

  private tickDraughts(dt: number): void {
    if (this.damageBuffTimer <= 0 && this.armorBuffTimer <= 0) return;
    const hadDamage = this.damageBuffTimer > 0;
    const hadArmor = this.armorBuffTimer > 0;
    this.damageBuffTimer = Math.max(0, this.damageBuffTimer - dt);
    this.armorBuffTimer = Math.max(0, this.armorBuffTimer - dt);
    if (hadDamage !== this.damageBuffTimer > 0 || hadArmor !== this.armorBuffTimer > 0) {
      this.heroStats = this.computeCurrentHeroStats();
      this.hero.damage = this.heroStats.activeDamage;
      this.hero.armor = this.heroStats.armor;
    }
  }

  // Public commands triggered by React BattleHUD
  public setCommand(cmd: TacticalCommand): void {
    this.command = cmd;
    SoundEngine.playAbility();
    this.spawnFloatingText(this.hero.x, this.hero.y - 68, cmd.replace('_', ' ').toUpperCase(), '#f5d06e', 13);
    this.emitHudSnapshot();
  }

  public deployReserves(maxTroops = 6): void {
    let spawned = 0;
    while (this.allyReserveQueue.length > 0 && spawned < maxTroops) {
      const next = this.allyReserveQueue.shift()!;
      this.spawnSoldier(next.unitId, 'ally', 'front', next.rank, next.stackId);
      spawned++;
    }
    if (spawned > 0) {
      this.spawnFloatingText(this.hero.x, this.hero.y - 74, `+${spawned} Reinforcements!`, '#6ce68e', 16);
      SoundEngine.playVictory();
    }
    this.emitHudSnapshot();
  }

  /** Direction of the on-screen stick, or 0, 0 when it is let go. */
  public setTouchMove(x: number, y: number): void {
    // Nearly vertical movement shouldn't make the hero flip from side to side
    this.touchMove = { x: Math.abs(x) < 0.2 ? 0 : x, y: Math.abs(y) < 0.2 ? 0 : y };
  }

  public setTouchAttack(held: boolean): void {
    this.touchAttack = held;
  }

  public setTouchBlock(held: boolean): void {
    this.touchBlock = held;
  }

  /** Where the hero shoots: at the pointer, or at the nearest enemy when playing by touch. */
  private getAimPoint(): { x: number; y: number } {
    if (!this.launchData.autoAim?.()) {
      const ptr = this.input.activePointer;
      return { x: ptr.worldX, y: ptr.worldY };
    }
    const target = this.grid.findNearest(this.hero.x, this.hero.y, 'enemy', 900);
    return target ? { x: target.x, y: target.y - 18 } : { x: this.hero.x + (this.hero.facingRight ? 300 : -300), y: this.hero.y - 18 };
  }

  /** Pauses when the player can't see the battle. Resuming is up to them. */
  public pause(): void {
    if (!this.paused) this.togglePause();
  }

  public togglePause(): void {
    if (this.finished) return;
    this.paused = !this.paused;
    this.emitHudSnapshot();
  }

  public retreat(): void {
    if (this.finished) return;
    this.finishBattle(false, true);
  }

  public switchWeapon(): void {
    const h = this.launchData.gameState.hero;
    if (!h.equipment.secondaryWeapon) return;
    h.activeWeaponSet = h.activeWeaponSet === 'primary' ? 'secondary' : 'primary';
    this.heroStats = this.computeCurrentHeroStats();
    this.hero.damage = this.heroStats.activeDamage;
    this.hero.range = this.heroStats.activeRange;
    this.hero.isRanged = this.heroStats.activeIsRanged;
    this.hero.weaponType = this.heroStats.activeWeaponType;
    this.hero.attackSpeed = this.heroStats.attackSpeed;
    this.hero.armorPen = this.heroStats.armorPen;
    this.hero.critChance = this.heroStats.critChance;
    this.hero.armor = this.heroStats.armor;
    this.hero.blockChance = this.heroStats.blockChance;
    this.hero.hasShield = this.heroStats.shieldActive;
    this.hero.isTwoHanded = this.heroStats.activeIsTwoHanded;
    this.rebuildHeroRig();
    this.spawnFloatingText(this.hero.x, this.hero.y - 64, 'Swapped Weapon', '#e6d5b3', 12);
    this.emitHudSnapshot();
  }

  public toggleMount(): void {
    const h = this.launchData.gameState.hero;
    if (!h.equipment.mount) return;
    h.isMounted = !h.isMounted;
    this.heroStats = this.computeCurrentHeroStats();
    this.hero.isMounted = h.isMounted;
    this.hero.moveSpeed = this.heroStats.moveSpeed;
    this.hero.damage = this.heroStats.activeDamage;
    this.rebuildHeroRig();
    this.spawnFloatingText(this.hero.x, this.hero.y - 68, h.isMounted ? 'Mounted' : 'Dismounted', '#f5d06e', 13);
    this.emitHudSnapshot();
  }

  public useHealthPotion(): void {
    if (this.finished || this.paused || this.healthPotions <= 0 || this.hero.hp >= this.hero.maxHp) return;
    this.healthPotions--;
    const heal = Math.round(this.hero.maxHp * 0.55);
    this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + heal);
    this.spawnRingEffect(this.hero.x, this.hero.y, 46, 0x4cd16d);
    this.spawnFloatingText(this.hero.x, this.hero.y - 64, `+${heal} HP`, '#5ef083', 15);
    SoundEngine.playAbility();
    this.emitHudSnapshot();
  }

  public useEnergyPotion(): void {
    if (this.finished || this.paused || this.energyPotions <= 0) return;
    this.energyPotions--;
    const gain = Math.round(this.heroStats.maxEnergy * 0.6);
    this.heroEnergy = Math.min(this.heroStats.maxEnergy, this.heroEnergy + gain);
    this.spawnRingEffect(this.hero.x, this.hero.y, 42, 0x4ba3f5);
    this.spawnFloatingText(this.hero.x, this.hero.y - 64, `+${gain} EN`, '#6cbaff', 15);
    SoundEngine.playAbility();
    this.emitHudSnapshot();
  }

  public useAntidote(): void {
    const h = this.hero;
    if (this.finished || this.paused || this.antidotes <= 0) return;
    if (h.poisonTimer <= 0 && h.burnTimer <= 0 && h.bleedTimer <= 0) return;
    this.antidotes--;
    h.poisonTimer = 0;
    h.burnTimer = 0;
    h.bleedTimer = 0;
    this.spawnRingEffect(h.x, h.y, 42, 0x58cf68);
    this.spawnFloatingText(h.x, h.y - 64, 'Cured', '#7df094', 14);
    SoundEngine.playAbility();
    this.emitHudSnapshot();
  }

  /** Dashes along the current movement direction, or forward when standing still. */
  private startDash(speed: number): void {
    const moving = this.moveDirX !== 0 || this.moveDirY !== 0;
    const dx = moving ? this.moveDirX : this.hero.facingRight ? 1 : -1;
    const dy = moving ? this.moveDirY : 0;
    const len = Math.hypot(dx, dy);
    this.dodgeVx = (dx / len) * speed;
    this.dodgeVy = (dy / len) * speed;
  }

  public performDodge(): void {
    if (this.finished || this.paused || this.dodgeCooldown > 0) return;
    const unlimited = this.launchData.gameState.debug.unlimitedStamina;
    if (!unlimited && this.heroStamina < 18) return;
    if (!unlimited) this.heroStamina -= 18;
    this.dodgeCooldown = 1.05;
    this.dodgeTimer = 0.24;
    this.startDash(430);
    this.spawnRingEffect(this.hero.x, this.hero.y, 28, 0xe8dcc2);
  }

  public castAbilitySlot(slotIdx: number): void {
    if (this.finished || this.paused) return;
    const h = this.launchData.gameState.hero;
    const skillId = h.activeAbilitySlots[slotIdx];
    if (!skillId) return;
    const skill = SKILLS[skillId];
    if (!skill || skill.kind !== 'active') return;
    const rank = h.skills[skillId] ?? 1;
    const dbg = this.launchData.gameState.debug;
    if (!dbg.noCooldowns && this.cooldowns[slotIdx] > 0) return;
    if (!dbg.unlimitedEnergy && this.heroEnergy < skill.energyCost) {
      this.spawnFloatingText(this.hero.x, this.hero.y - 64, 'Low Energy', '#7eb8ff', 12);
      return;
    }

    if (!dbg.unlimitedEnergy) this.heroEnergy -= skill.energyCost;
    this.cooldowns[slotIdx] = dbg.noCooldowns ? 0 : skill.cooldown;
    SoundEngine.playAbility();
    this.spawnFloatingText(this.hero.x, this.hero.y - 76, skill.name, skill.color, 15);

    const nearby = this.nearestEnemies(175);

    switch (skillId) {
      case 'grd_shield_bash': {
        this.spawnRingEffect(this.hero.x + (this.hero.facingRight ? 34 : -34), this.hero.y, 64, 0x4b8ad4);
        for (const e of nearby.slice(0, 3)) {
          this.applyHit(this.hero, e, 1.3 + rank * 0.25, 0.25, false);
          e.stunTimer = Math.max(e.stunTimer, 1.1 + rank * 0.25);
        }
        break;
      }
      case 'grd_iron_skin':
        this.ironSkinTimer = 6;
        this.spawnRingEffect(this.hero.x, this.hero.y, 58, 0x8fa8c2);
        break;
      case 'grd_taunt': {
        const radius = 175 + rank * 25;
        this.spawnRingEffect(this.hero.x, this.hero.y, radius, 0xd4a635);
        for (const e of this.grid.queryRadius(this.hero.x, this.hero.y, radius, 'enemy')) {
          e.tauntTimer = 5;
          e.tauntDamageMult = 0.9 - rank * 0.04;
          this.spawnFloatingText(e.x, e.y - 52, 'Taunted!', '#ffd45e', 11);
        }
        break;
      }
      case 'grd_shield_wall':
        this.shieldWallTimer = 8;
        this.spawnRingEffect(this.hero.x, this.hero.y, 210, 0x3b6ca8);
        break;
      case 'war_power_strike': {
        const tgt = this.grid.findNearest(this.hero.x, this.hero.y, 'enemy', 140);
        if (tgt) this.applyHit(this.hero, tgt, 1.9 + rank * 0.35, 0.35, false);
        this.spawnSlashArc(this.hero.x + (this.hero.facingRight ? 36 : -36), this.hero.y - 16, this.hero.facingRight, 0xff9259, 54);
        this.shake(6, 120);
        break;
      }
      case 'war_cleave': {
        const reach = 120 + rank * 12;
        this.spawnSlashArc(this.hero.x + (this.hero.facingRight ? 40 : -40), this.hero.y - 16, this.hero.facingRight, 0xffb347, reach * 0.6);
        for (const e of this.grid.queryRadius(this.hero.x, this.hero.y, reach, 'enemy')) {
          this.applyHit(this.hero, e, 1.45 + rank * 0.25, 0.2, false);
        }
        this.shake(5, 110);
        break;
      }
      case 'war_whirlwind': {
        this.spawnRingEffect(this.hero.x, this.hero.y, 125, 0xe85a3c);
        for (const e of this.grid.queryRadius(this.hero.x, this.hero.y, 130, 'enemy')) {
          // Two spins, each dealing half of the total
          this.applyHit(this.hero, e, (1.65 + rank * 0.28) / 2, 0.25, false);
          this.applyHit(this.hero, e, (1.65 + rank * 0.28) / 2, 0.25, false);
        }
        this.shake(7, 150);
        break;
      }
      case 'war_battle_rage':
        this.battleRageTimer = 7;
        this.spawnRingEffect(this.hero.x, this.hero.y, 68, 0xd43b2a);
        break;
      case 'war_execution': {
        const tgt = this.grid.findNearest(this.hero.x, this.hero.y, 'enemy', 150);
        if (tgt) {
          const mult = tgt.hp < tgt.maxHp * 0.4 ? 3.0 + rank * 0.45 : 1.7 + rank * 0.3;
          this.applyHit(this.hero, tgt, mult, 0.45, false, true);
          this.shake(9, 170);
        }
        break;
      }
      case 'ass_quick_step':
        this.dodgeTimer = 0.25 + (rank - 1) * 0.1;
        this.startDash((130 + (rank - 1) * 25) / this.dodgeTimer);
        this.spawnRingEffect(this.hero.x, this.hero.y, 38, 0x9b66c4);
        break;
      case 'ass_poison_blade':
        this.poisonBladeTimer = 8;
        this.spawnRingEffect(this.hero.x, this.hero.y, 52, 0x4ad45c);
        break;
      case 'ass_blade_flurry': {
        const tgts = this.grid.queryRadius(this.hero.x, this.hero.y, 120, 'enemy');
        for (let k = 0; k < 4; k++) {
          const t = tgts[k % Math.max(1, tgts.length)];
          if (t) this.applyHit(this.hero, t, 0.8 + rank * 0.2, 0.25, false);
        }
        this.spawnSlashArc(this.hero.x + (this.hero.facingRight ? 28 : -28), this.hero.y - 16, this.hero.facingRight, 0xc384f5, 48);
        break;
      }
      case 'ass_shadow_dash': {
        const tgt = this.grid.findNearest(this.hero.x, this.hero.y, 'enemy', 340);
        if (tgt) {
          this.spawnRingEffect(this.hero.x, this.hero.y, 34, 0x7a48a3);
          this.hero.x = Phaser.Math.Clamp(tgt.x - 24, 60, FIELD_W - 60);
          this.hero.y = Phaser.Math.Clamp(tgt.y, MIN_Y, MAX_Y);
          this.applyHit(this.hero, tgt, 2.2 + rank * 0.35, 0.4, false, true);
        }
        break;
      }
      case 'rng_piercing_shot': {
        const aim = this.getAimPoint();
        this.fireHeroProjectile(aim.x, aim.y, 1.55 + rank * 0.3, 4, 0.4 + rank * 0.1, 0);
        break;
      }
      case 'rng_rapid_fire':
        this.rapidFireTimer = 6;
        this.spawnRingEffect(this.hero.x, this.hero.y, 50, 0x52c468);
        break;
      case 'rng_volley': {
        const aim = this.getAimPoint();
        const arrows = Math.min(7, 3 + rank);
        const baseAngle = Math.atan2(aim.y - (this.hero.y - 18), aim.x - this.hero.x);
        for (let i = 0; i < arrows; i++) {
          const off = ((i - (arrows - 1) / 2) * 0.12);
          this.fireHeroProjectile(
            this.hero.x + Math.cos(baseAngle + off) * 300,
            this.hero.y - 18 + Math.sin(baseAngle + off) * 300,
            0.9 + rank * 0.12,
            1,
            0.15,
            0
          );
        }
        break;
      }
      case 'rng_crippling_shot': {
        const aim = this.getAimPoint();
        this.fireHeroProjectile(aim.x, aim.y, 1.3 + rank * 0.25, 2, 0.2, 4 + rank * 0.6);
        break;
      }
      case 'rng_arrow_storm': {
        const tgt = this.grid.findNearest(this.hero.x, this.hero.y, 'enemy', 750);
        const cx = tgt ? tgt.x : this.hero.x + 280;
        const cy = tgt ? tgt.y : this.hero.y;
        this.spawnRingEffect(cx, cy, 130, 0xf2d072);
        const rainTargets = this.grid.queryRadius(cx, cy, 145, 'enemy');
        for (const e of rainTargets) {
          this.applyHit(this.hero, e, 1.7 + rank * 0.22, 0.25, true);
        }
        this.shake(6, 160);
        break;
      }
      case 'cav_cavalry_charge':
      case 'cav_thunder_charge': {
        const isThunder = skillId === 'cav_thunder_charge';
        this.charge = isThunder ? this.skillPower.thunderCharge : this.skillPower.cavalryCharge;
        this.chargeTimer = 0.65;
        this.chargeHitIds.clear();
        this.spawnRingEffect(this.hero.x, this.hero.y, this.charge.radius, isThunder ? 0x8fc7ff : 0xe8b23c);
        this.shake(isThunder ? 10 : 6, isThunder ? 220 : 140);
        break;
      }
      case 'cav_ride_by': {
        this.dodgeTimer = 0.3;
        this.startDash(440);
        for (const e of this.grid.queryRadius(this.hero.x, this.hero.y, 140, 'enemy')) {
          this.applyHit(this.hero, e, 1.4 + rank * 0.3, 0.25, false);
        }
        break;
      }
      case 'cmd_rally':
        this.rallyTimer = 8;
        this.spawnRingEffect(this.hero.x, this.hero.y, 260, 0xf2c94c);
        break;
      case 'cmd_battle_orders':
        this.battleOrdersTimer = 9;
        this.spawnRingEffect(this.hero.x, this.hero.y, 280, 0xe06c44);
        break;
      case 'cmd_defensive_orders':
        this.defOrdersTimer = 10;
        this.spawnRingEffect(this.hero.x, this.hero.y, 280, 0x3b86b8);
        break;
      case 'cmd_field_medic': {
        this.spawnRingEffect(this.hero.x, this.hero.y, 240, 0x4cd16d);
        const pct = 0.14 * rank;
        for (const u of this.units) {
          if (u.dead || u.side !== 'ally') continue;
          const heal = Math.round(u.maxHp * pct);
          u.hp = Math.min(u.maxHp, u.hp + heal);
          if (u.isHero || Math.random() < 0.25) {
            this.spawnFloatingText(u.x, u.y - 54, `+${heal}`, '#63f085', 12);
          }
        }
        break;
      }
      case 'cmd_reinforcement':
        this.deployReserves(this.skillPower.reinforcementTroops);
        break;
    }

    this.emitHudSnapshot();
  }

  private fireHeroProjectile(targetX: number, targetY: number, dmgMult: number, pierce: number, extraPen: number, slowDur: number): void {
    const startX = this.hero.x;
    const startY = this.hero.y - 18;
    const angle = Math.atan2(targetY - startY, targetX - startX);
    this.hero.facingRight = Math.cos(angle) >= 0;
    updateUnitFacing(this.hero.rig, this.hero.facingRight);
    const speed = this.hero.weaponType === 'crossbow' ? 680 : 540;
    this.projectiles.spawn({
      side: 'ally',
      fromHero: true,
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage: Math.round(this.hero.damage * dmgMult),
      armorPen: Math.min(0.85, this.hero.armorPen + extraPen),
      critChance: this.hero.critChance,
      weaponType: this.hero.weaponType,
      pierceLeft: pierce,
      slowDuration: slowDur,
      poisonDps: this.heroStats.poisonDps + (this.poisonBladeTimer > 0 ? this.skillPower.poisonBladeDps : 0),
      life: 1.5,
    });
    SoundEngine.playArrowShot();
  }

  private nearestEnemies(radius: number): BattleUnit[] {
    const { x, y } = this.hero;
    return this.grid
      .queryRadius(x, y, radius, 'enemy')
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  }

  private heroAttack(aimX?: number, aimY?: number): void {
    if (this.hero.dead || this.hero.attackCooldown > 0) return;
    const atkSpd = this.hero.attackSpeed * (this.battleRageTimer > 0 ? 1 + this.skillPower.battleRageSpeed : 1) * (this.rapidFireTimer > 0 ? 1 + this.skillPower.rapidFireSpeed : 1);
    this.hero.attackCooldown = 1 / Math.max(0.4, atkSpd);
    this.hero.attackAnimTimer = 0.24;

    if (this.hero.isRanged) {
      const tx = aimX ?? (this.hero.facingRight ? this.hero.x + 300 : this.hero.x - 300);
      const ty = aimY ?? this.hero.y - 18;
      this.fireHeroProjectile(tx, ty, 1.0, 1, 0, 0);
      return;
    }

    // Melee strike hits closest enemies in front/reach
    const reach = this.hero.range + 28;
    const hitList = this.nearestEnemies(reach);
    this.spawnSlashArc(
      this.hero.x + (this.hero.facingRight ? 28 : -28),
      this.hero.y - 14,
      this.hero.facingRight,
      0xfff1c9,
      Math.min(54, reach * 0.6)
    );
    SoundEngine.playSwordClash(this.hero.weaponType === 'sword2h' || this.hero.weaponType === 'greataxe');

    const isCleave = this.hero.weaponType === 'sword2h' || this.hero.weaponType === 'greataxe' || this.hero.weaponType === 'polearm';
    const maxHits = isCleave ? 3 : 2;
    let hits = 0;
    for (const e of hitList) {
      if (hits >= maxHits) break;
      this.applyHit(this.hero, e, 1.0, 0, false);
      hits++;
    }
  }

  private applyHit(
    attacker: BattleUnit,
    defender: BattleUnit,
    abilityMult: number,
    extraPen: number,
    isRanged: boolean,
    forceCrit = false
  ): void {
    if (defender.dead) return;
    const dbg = this.launchData.gameState.debug;
    if (defender.isHero && dbg.godMode) return;
    if (defender.side === 'ally' && !defender.isHero && dbg.invulnerableArmy) return;

    const isDodged = (defender.isHero && this.dodgeTimer > 0) || Math.random() < defender.dodgeChance;
    const blockBonus = defender.isHero && this.blocking ? 0.42 : 0;
    const shieldWallBonus = defender.side === 'ally' && this.shieldWallTimer > 0 ? this.skillPower.shieldWallBlock : 0;
    const isBlocked = !isDodged && Math.random() < Math.min(0.78, defender.blockChance + blockBonus + shieldWallBonus);

    const dmgBoost =
      attacker.isHero
        ? (this.battleRageTimer > 0 ? 1 + this.skillPower.battleRageDamage : 1) * dbg.damageMultiplier
        : attacker.side === 'ally'
        ? (1 + this.heroStats.commandBonus + (this.battleOrdersTimer > 0 ? this.skillPower.battleOrdersDamage : 0))
        : attacker.tauntTimer > 0
        ? attacker.tauntDamageMult
        : 1;

    const extraArmor =
      defender.side === 'ally'
        ? (this.defOrdersTimer > 0 ? this.skillPower.defensiveOrdersArmor : 0) + (this.shieldWallTimer > 0 ? this.skillPower.shieldWallArmor : 0) +
          (defender.isHero ? 0 : this.heroStats.allyArmorBonus)
        : 0;

    const res = calculateDamage({
      weaponDamage: attacker.damage,
      attributeBonus: 0,
      proficiencyBonus: 0,
      abilityMultiplier: abilityMult,
      armorPen: attacker.armorPen + extraPen,
      defenderArmor: defender.armor + extraArmor,
      critChance: attacker.critChance,
      critMultiplier: attacker.isHero ? this.heroStats.critMultiplier : 1.65,
      isBlocked,
      defenderGuard: getGuardType(defender.hasShield, defender.isTwoHanded),
      attackerIsTwoHanded: attacker.isTwoHanded && !isRanged,
      isDodged,
      attackerWeapon: attacker.weaponType,
      defenderHasShield: defender.hasShield,
      defenderIsMounted: defender.isMounted,
      attackerIsAntiCav: attacker.role === 'spearman' || attacker.role === 'pikeman',
      damageMultiplier:
        dmgBoost *
        (defender.side === 'ally' && !defender.isHero ? 1 - this.heroStats.allyDefenseShare : 1) *
        (defender.isHero && this.ironSkinTimer > 0 ? 1 - this.skillPower.ironSkinReduction : 1) *
        (defender.isHero && this.isLastStandActive() ? 1 - this.heroStats.lastStandResist : 1),
      isBackstab: attacker.isHero && defender.facingRight === defender.x > attacker.x,
      backstabBonus: attacker.isHero ? this.heroStats.backstabBonus : 0,
      forceCrit,
    });

    if (res.isDodged) {
      this.spawnFloatingText(defender.x, defender.y - 50, 'Dodge', '#d6e3f0', 11);
      return;
    }

    defender.hp -= res.finalDamage;
    defender.hitFlashTimer = 0.12;

    if (attacker.isHero && !isRanged && this.heroStats.lifesteal > 0) {
      const heal = Math.round(res.finalDamage * this.heroStats.lifesteal);
      if (heal > 0) this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + heal);
    }

    // Status effects from runes or Poison Blade
    if (attacker.isHero) {
      const pDps = this.heroStats.poisonDps + (this.poisonBladeTimer > 0 ? this.skillPower.poisonBladeDps : 0);
      if (pDps > 0) {
        defender.poisonTimer = 4;
        defender.poisonDps = pDps;
      }
      if (this.heroStats.burnDps > 0) {
        defender.burnTimer = 3;
        defender.burnDps = this.heroStats.burnDps;
      }
      if (this.heroStats.frostSlow > 0) {
        this.applySlow(defender, 3, 1 - this.heroStats.frostSlow);
      }
    }

    if (!attacker.isHero && !isRanged && attacker.lifesteal > 0) {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + res.finalDamage * attacker.lifesteal);
    }

    // Venomous troops (projectile hits carry their own poison)
    if (!attacker.isHero && !isRanged && !res.isBlocked && attacker.venomDps > 0) {
      defender.poisonTimer = 4;
      defender.poisonDps = attacker.venomDps;
    }

    if (res.isBlocked) {
      if (attacker.isHero || defender.isHero) SoundEngine.playShieldBlock();
      if (this.launchData.prefs.damageNumbers) {
        this.spawnFloatingText(defender.x, defender.y - 48, `Block ${res.finalDamage}`, '#a5cbf0', 11);
      }
    } else if (this.launchData.prefs.damageNumbers && (attacker.isHero || defender.isHero || res.isCrit || defender.isChampion || Math.random() < 0.35)) {
      this.spawnFloatingText(
        defender.x + (Math.random() - 0.5) * 14,
        defender.y - 52,
        res.isCrit ? `${res.finalDamage}!` : `${res.finalDamage}`,
        res.isCrit ? '#ffd24c' : defender.side === 'enemy' ? '#fff4e0' : '#ff7b70',
        res.isCrit ? 16 : 12
      );
    }

    if (res.isCrit && (attacker.isHero || defender.isChampion)) {
      this.shake(4, 90);
    }

    // Bosses rage once half of their last health bar is gone
    if (defender.isChampion && defender.healthBars <= 1 && !defender.bossPhase2Triggered && defender.hp < defender.maxHp * 0.5 && defender.hp > 0) {
      defender.bossPhase2Triggered = true;
      defender.damage = Math.round(defender.damage * 1.25);
      defender.attackSpeed *= 1.2;
      this.spawnRingEffect(defender.x, defender.y, 140, 0xd93626);
      this.spawnFloatingText(defender.x, defender.y - 84, `${defender.name} Enraged!`, '#ff6b57', 16);
      this.shake(9, 220);
    }

    if (defender.hp <= 0) {
      this.killUnit(defender, attacker.isHero);
    }
  }

  /** Slows a unit to the given share of its speed. A weaker slow never replaces a stronger one. */
  private applySlow(u: BattleUnit, duration: number, speedMult: number): void {
    if (u.slowTimer > 0 && u.slowMult < speedMult) return;
    u.slowTimer = u.slowMult === speedMult ? Math.max(u.slowTimer, duration) : duration;
    u.slowMult = speedMult;
  }

  /** The boss fights on with a full new health bar. */
  private breakHealthBar(u: BattleUnit): void {
    u.healthBars--;
    u.hp = u.maxHp;
    u.poisonTimer = 0;
    u.burnTimer = 0;
    u.rig.hpFill.setFillStyle(getHealthBarColor(u.healthBars));
    this.spawnRingEffect(u.x, u.y, 120, getHealthBarColor(u.healthBars));
    this.spawnFloatingText(u.x, u.y - 84, u.healthBars > 1 ? `${u.healthBars} health bars left!` : 'Last health bar!', '#ffd24c', 16);
    this.shake(7, 180);
  }

  private killUnit(u: BattleUnit, byHero: boolean): void {
    if (u.dead) return;
    if (u.healthBars > 1) {
      this.breakHealthBar(u);
      return;
    }
    u.dead = true;
    u.hp = 0;

    if (u.side === 'enemy') {
      this.enemiesDefeated++;
      if (byHero) this.heroKills++;
    } else if (!u.isHero) {
      this.alliesLost++;
    }

    // Collapse & fade death animation
    this.tweens.add({
      targets: u.rig.container,
      alpha: 0,
      angle: u.facingRight ? -75 : 75,
      y: u.y + 8,
      duration: 480,
      ease: 'Power2',
      onComplete: () => u.rig.container.destroy(),
    });

    if (u.isHero) {
      this.finishBattle(false, false);
    }
  }

  private shake(intensity: number, duration: number): void {
    if (!this.launchData.prefs.screenShake) return;
    this.cameras.main.shake(duration, intensity / 1000);
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, size: number): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: `${size}px`,
        color,
        fontStyle: 'bold',
        stroke: '#160f0a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(3000);
    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private spawnRingEffect(x: number, y: number, radius: number, color: number): void {
    const circle = this.add.circle(x, y, 10, color, 0.25).setStrokeStyle(3, color, 0.9).setDepth(1800);
    this.tweens.add({
      targets: circle,
      scaleX: radius / 10,
      scaleY: (radius / 10) * 0.55,
      alpha: 0,
      duration: 380,
      ease: 'Quad.easeOut',
      onComplete: () => circle.destroy(),
    });
  }

  private spawnSlashArc(x: number, y: number, facingRight: boolean, color: number, size: number): void {
    const g = this.add.graphics().setDepth(1900);
    g.lineStyle(4, color, 0.92);
    const start = facingRight ? -1.1 : Math.PI - 1.1;
    const end = facingRight ? 1.1 : Math.PI + 1.1;
    g.beginPath();
    g.arc(x, y, size, start, end, false);
    g.strokePath();
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: 180,
      onComplete: () => g.destroy(),
    });
  }

  update(_time: number, rawDelta: number): void {
    if (this.paused || this.finished) return;
    const speedMult = this.launchData.config.battleSpeed ?? 1;
    const dt = Math.min(0.05, rawDelta / 1000) * speedMult;
    this.elapsedSec += dt;
    this.simTime += dt;

    // Tick cooldowns & buffs
    for (let i = 0; i < this.cooldowns.length; i++) {
      this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    }
    this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
    this.dodgeTimer = Math.max(0, this.dodgeTimer - dt);
    this.battleRageTimer = Math.max(0, this.battleRageTimer - dt);
    this.ironSkinTimer = Math.max(0, this.ironSkinTimer - dt);
    this.poisonBladeTimer = Math.max(0, this.poisonBladeTimer - dt);
    this.rapidFireTimer = Math.max(0, this.rapidFireTimer - dt);
    this.battleOrdersTimer = Math.max(0, this.battleOrdersTimer - dt);
    this.defOrdersTimer = Math.max(0, this.defOrdersTimer - dt);
    this.shieldWallTimer = Math.max(0, this.shieldWallTimer - dt);
    this.rallyTimer = Math.max(0, this.rallyTimer - dt);
    this.chargeTimer = Math.max(0, this.chargeTimer - dt);
    this.tickDraughts(dt);

    // Hero energy & stamina regen
    this.heroEnergy = Math.min(this.heroStats.maxEnergy, this.heroEnergy + this.heroStats.energyRegen * dt);
    this.heroStamina = Math.min(this.heroStats.maxStamina, this.heroStamina + 14 * dt);

    // Rebuild spatial grid
    this.grid.clear();
    let alliesAlive = 0;
    let enemiesAlive = 0;
    for (const u of this.units) {
      if (u.dead) continue;
      this.grid.insert(u);
      if (u.side === 'ally' && !u.isHero) alliesAlive++;
      if (u.side === 'enemy') enemiesAlive++;
    }

    // Auto-deploy reserve waves if battlefield below cap
    const cap = this.launchData.config.maxActivePerSide ?? 60;
    if (alliesAlive < Math.min(cap, 18) && this.allyReserveQueue.length > 0 && Math.random() < dt * 1.6) {
      const next = this.allyReserveQueue.shift()!;
      this.spawnSoldier(next.unitId, 'ally', 'reserve', next.rank, next.stackId);
      alliesAlive++;
    }
    if (enemiesAlive < Math.min(cap, 18) && this.enemyReserveQueue.length > 0 && Math.random() < dt * 1.6) {
      const next = this.enemyReserveQueue.shift()!;
      this.spawnSoldier(next.unitId, 'enemy', 'reserve');
      enemiesAlive++;
    }

    // Player hero input update
    this.updateHero(dt);
    if (this.finished) return;

    // Update soldiers AI
    for (const u of this.units) {
      if (u.dead || u.isHero) continue;
      this.updateSoldier(u, dt);
    }

    // Update pooled projectiles
    this.updateProjectiles(dt);

    // Victory / Defeat check
    if (enemiesAlive === 0 && this.enemyReserveQueue.length === 0) {
      this.finishBattle(true, false);
      return;
    }

    // Throttled HUD snapshot update (~8Hz keeps React fast!)
    this.hudTimer += dt;
    if (this.hudTimer >= 0.12) {
      this.hudTimer = 0;
      this.emitHudSnapshot();
    }
  }

  private updateHero(dt: number): void {
    const h = this.hero;
    if (h.dead) return;
    h.attackCooldown = Math.max(0, h.attackCooldown - dt);
    h.attackAnimTimer = Math.max(0, h.attackAnimTimer - dt);
    h.hitFlashTimer = Math.max(0, h.hitFlashTimer - dt);

    if (h.poisonTimer > 0 && !this.launchData.gameState.debug.godMode) {
      h.poisonTimer -= dt;
      h.hp -= h.poisonDps * dt;
      if (h.hp <= 0) { this.killUnit(h, false); return; }
    }
    this.tickLastStand(dt);

    let mx = 0;
    let my = 0;
    const kb = this.launchData.prefs.keybindings;
    if (this.keys[kb.moveLeft]?.isDown || this.keys['KeyA']?.isDown || this.cursors?.left?.isDown) mx -= 1;
    if (this.keys[kb.moveRight]?.isDown || this.keys['KeyD']?.isDown || this.cursors?.right?.isDown) mx += 1;
    if (this.keys[kb.moveUp]?.isDown || this.keys['KeyW']?.isDown || this.cursors?.up?.isDown) my -= 1;
    if (this.keys[kb.moveDown]?.isDown || this.keys['KeyS']?.isDown || this.cursors?.down?.isDown) my += 1;
    if (mx === 0 && my === 0) {
      mx = this.touchMove.x;
      my = this.touchMove.y;
    }
    this.moveDirX = mx;
    this.moveDirY = my;
    this.blocking = Boolean(this.keys[kb.block]?.isDown || this.keys['KeyQ']?.isDown || this.touchBlock);

    if (this.dodgeTimer > 0) {
      h.x += this.dodgeVx * dt;
      h.y += this.dodgeVy * dt;
    } else if (this.chargeTimer > 0) {
      const dir = h.facingRight ? 1 : -1;
      h.x += dir * 370 * dt;
      for (const e of this.grid.queryRadius(h.x, h.y, this.charge.radius, 'enemy')) {
        if (!this.chargeHitIds.has(e.id)) {
          this.chargeHitIds.add(e.id);
          this.applyHit(h, e, this.charge.damageMult, 0.3, false);
          e.x = Phaser.Math.Clamp(e.x + dir * 28, 60, FIELD_W - 60);
          e.stunTimer = Math.max(e.stunTimer, this.charge.stunSec);
        }
      }
    } else if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      const spd = h.moveSpeed * (this.blocking ? 0.58 : 1);
      h.x += (mx / len) * spd * dt;
      h.y += (my / len) * spd * dt;
      if (mx !== 0) h.facingRight = mx > 0;
    }

    const maxX = this.launchData.config.battleType === 'siege' ? FIELD_W - 155 : FIELD_W - 50;
    h.x = Phaser.Math.Clamp(h.x, 45, maxX);
    h.y = Phaser.Math.Clamp(h.y, MIN_Y, MAX_Y);
    const isMoving = mx !== 0 || my !== 0 || this.dodgeTimer > 0 || this.chargeTimer > 0;
    if (isMoving) this.trampleNearbyEnemies();

    if (this.keys[kb.attack]?.isDown || this.keys['Space']?.isDown || this.pointerDown) {
      const ptr = this.input.activePointer;
      this.heroAttack(this.pointerDown ? ptr.worldX : undefined, this.pointerDown ? ptr.worldY : undefined);
    } else if (this.touchAttack) {
      const aim = this.getAimPoint();
      if (!isMoving && Math.abs(aim.x - h.x) > 4) h.facingRight = aim.x > h.x;
      this.heroAttack(aim.x, aim.y);
    }

    // Visual sync
    updateUnitFacing(h.rig, h.facingRight);
    h.rig.container.setPosition(h.x, h.y);
    h.rig.container.setDepth(Math.round(h.y));
    animateUnitRig(
      h.rig,
      this.simTime,
      isMoving,
      h.isMounted,
      h.attackAnimTimer > 0 ? 1 - h.attackAnimTimer / 0.24 : 0,
      this.blocking
    );
    const barW = 38;
    h.rig.hpFill.setSize(Math.max(0, barW * (h.hp / h.maxHp)), 3);
    h.rig.bodyGroup.setAlpha(h.hitFlashTimer > 0 && this.launchData.prefs.hitFlash ? 0.6 : 1);
  }

  private updateSoldier(u: BattleUnit, dt: number): void {
    u.attackCooldown = Math.max(0, u.attackCooldown - dt);
    u.attackAnimTimer = Math.max(0, u.attackAnimTimer - dt);
    u.hitFlashTimer = Math.max(0, u.hitFlashTimer - dt);
    u.slowTimer = Math.max(0, u.slowTimer - dt);
    u.stunTimer = Math.max(0, u.stunTimer - dt);
    u.tauntTimer = Math.max(0, u.tauntTimer - dt);

    if (u.poisonTimer > 0) {
      u.poisonTimer -= dt;
      u.hp -= u.poisonDps * dt;
      if (u.hp <= 0) { this.killUnit(u, true); return; }
    }
    if (u.burnTimer > 0) {
      u.burnTimer -= dt;
      u.hp -= u.burnDps * dt;
      if (u.hp <= 0) { this.killUnit(u, true); return; }
    }

    if (u.stunTimer > 0) return;

    const enemySide = u.side === 'ally' ? 'enemy' : 'ally';
    const nearest = u.tauntTimer > 0 ? this.hero : this.grid.findNearest(u.x, u.y, enemySide, 950);
    const decision =
      u.side === 'ally'
        ? decideAlliedBehavior(u, nearest, this.hero.x, this.hero.y, this.command)
        : decideEnemyBehavior(u, nearest);

    const dx = decision.moveX - u.x;
    const dy = decision.moveY - u.y;
    const dist = Math.hypot(dx, dy);
    const speedMult = (u.slowTimer > 0 ? u.slowMult : 1) * (u.side === 'ally' && this.rallyTimer > 0 ? 1 + this.skillPower.rallySpeed : 1);
    let moving = false;

    if (dist > 14 && !(decision.shouldAttack && !u.isRanged)) {
      const spd = u.moveSpeed * speedMult;
      u.x += (dx / dist) * spd * dt;
      u.y += (dy / dist) * spd * dt;
      moving = true;
      u.facingRight = dx >= 0;
    } else if (nearest) {
      u.facingRight = nearest.x >= u.x;
    }

    // Soft separation so crowds fan out nicely
    const neighbors = this.grid.queryRadius(u.x, u.y, 26);
    for (let i = 0; i < Math.min(4, neighbors.length); i++) {
      const n = neighbors[i];
      if (n.id === u.id) continue;
      const sx = u.x - n.x;
      const sy = u.y - n.y;
      const d = Math.hypot(sx, sy);
      if (d > 0.1 && d < 24) {
        u.x += (sx / d) * 32 * dt;
        u.y += (sy / d) * 32 * dt;
      }
    }

    const maxX = this.launchData.config.battleType === 'siege' ? FIELD_W - 155 : FIELD_W - 45;
    u.x = Phaser.Math.Clamp(u.x, 40, maxX);
    u.y = Phaser.Math.Clamp(u.y, MIN_Y, MAX_Y);

    if (decision.shouldAttack && nearest && u.attackCooldown <= 0) {
      const ordersSpeed = u.side === 'ally' && this.battleOrdersTimer > 0 ? 1 + this.skillPower.battleOrdersSpeed : 1;
      u.attackCooldown = 1 / Math.max(0.35, u.attackSpeed * ordersSpeed);
      u.attackAnimTimer = 0.24;
      if (u.isRanged) {
        const ang = Math.atan2(nearest.y - u.y, nearest.x - u.x);
        const pSpd = u.weaponType === 'crossbow' ? 540 : 420;
        this.projectiles.spawn({
          side: u.side,
          fromHero: false,
          x: u.x,
          y: u.y - 16,
          vx: Math.cos(ang) * pSpd,
          vy: Math.sin(ang) * pSpd,
          damage: u.tauntTimer > 0 ? u.damage * u.tauntDamageMult : u.damage,
          armorPen: u.armorPen,
          critChance: u.critChance,
          weaponType: u.weaponType,
          pierceLeft: 1,
          slowDuration: 0,
          poisonDps: 0,
          life: 1.5,
        });
      } else {
        this.applyHit(u, nearest, 1.0, 0, false);
      }
    }

    updateUnitFacing(u.rig, u.facingRight);
    u.rig.container.setPosition(u.x, u.y);
    u.rig.container.setDepth(Math.round(u.y));
    animateUnitRig(
      u.rig,
      this.simTime + (u.id.charCodeAt(2) || 0) * 0.2,
      moving,
      u.isMounted,
      u.attackAnimTimer > 0 ? 1 - u.attackAnimTimer / 0.24 : 0,
      false
    );
    const barW = u.isChampion ? 48 : 26;
    u.rig.hpFill.setSize(Math.max(0, barW * (u.hp / u.maxHp)), 3);
    u.rig.bodyGroup.setAlpha(u.hitFlashTimer > 0 && this.launchData.prefs.hitFlash ? 0.55 : 1);
  }

  private updateProjectiles(dt: number): void {
    const active = this.projectiles.getActive();
    for (const p of active) {
      p.life -= dt;
      if (p.life <= 0) {
        this.projectiles.deactivate(p);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.sprite.setPosition(p.x, p.y);
      if (p.x < 0 || p.x > FIELD_W || p.y < 0 || p.y > FIELD_H) {
        this.projectiles.deactivate(p);
        continue;
      }

      const targetSide = p.side === 'ally' ? 'enemy' : 'ally';
      const hits = this.grid.queryRadius(p.x, p.y, 24, targetSide);
      for (const t of hits) {
        if (p.hitIds.has(t.id)) continue;
        p.hitIds.add(t.id);
        // Hit with the stats the shot was fired with, including any ability bonuses
        const shooter: BattleUnit = {
          ...this.hero,
          isHero: p.fromHero,
          damage: p.damage,
          armorPen: p.armorPen,
          critChance: p.critChance,
          weaponType: p.weaponType,
          side: p.side,
        };
        this.applyHit(shooter, t, 1.0, 0, true);
        if (p.slowDuration > 0) this.applySlow(t, p.slowDuration, 0.55);
        if (p.poisonDps > 0) {
          t.poisonTimer = 4;
          t.poisonDps = p.poisonDps;
        }
        p.pierceLeft--;
        if (p.pierceLeft <= 0) {
          this.projectiles.deactivate(p);
          break;
        }
      }
    }
  }

  private finishBattle(victory: boolean, retreated: boolean): void {
    if (this.finished) return;
    this.finished = true;
    this.projectiles?.destroy();
    SoundEngine.endBattleMusic();
    if (victory) SoundEngine.playVictory();

    // Tally surviving allied stacks
    const survivingAllies: ArmyStack[] = [];
    if (this.launchData.config.battleType !== 'arena_duel') {
      const aliveCounts = new Map<string, number>();
      for (const u of this.units) {
        if (!u.dead && u.side === 'ally' && !u.isHero && u.stackId) {
          aliveCounts.set(u.stackId, (aliveCounts.get(u.stackId) ?? 0) + 1);
        }
      }
      for (const r of this.allyReserveQueue) {
        if (r.stackId) aliveCounts.set(r.stackId, (aliveCounts.get(r.stackId) ?? 0) + 1);
      }

      for (const [stackId, info] of this.initialAllyStacks.entries()) {
        const keep = this.launchData.gameState.debug.keepCasualties
          ? info.count
          : (aliveCounts.get(stackId) ?? 0);
        if (keep > 0) {
          const xpBonus = victory ? 55 + this.launchData.config.difficulty * 22 : 18;
          const xp = info.xp + Math.round(xpBonus * this.heroStats.troopXpMult);
          survivingAllies.push({ stackId, unitId: info.unitId, count: keep, xp, rank: getRankForXp(xp), zone: info.zone });
        }
      }
    }

    const totalSurviving = survivingAllies.reduce((a, b) => a + b.count, 0);

    this.launchData.onFinish({
      victory,
      durationSec: Math.round(this.elapsedSec),
      enemiesDefeated: this.enemiesDefeated,
      alliesLost: this.launchData.gameState.debug.keepCasualties ? 0 : this.alliesLost,
      alliesSurviving: totalSurviving,
      heroKills: this.heroKills,
      survivingAllies,
      heroRemainingHp: Math.max(1, Math.round(this.hero.hp)),
      heroRemainingEnergy: Math.round(this.heroEnergy),
      healthPotionsLeft: this.healthPotions,
      energyPotionsLeft: this.energyPotions,
      antidotesLeft: this.antidotes,
      damageBuffLeft: this.damageBuffTimer,
      armorBuffLeft: this.armorBuffTimer,
      retreated,
    });
  }

  private emitHudSnapshot(): void {
    const h = this.launchData.gameState.hero;
    const activeWpn = h.activeWeaponSet === 'secondary' && h.equipment.secondaryWeapon ? h.equipment.secondaryWeapon : h.equipment.primaryWeapon;
    const buffs: { label: string; time: number; color: string }[] = [];
    if (this.hero.poisonTimer > 0) buffs.push({ label: 'Poisoned', time: Math.ceil(this.hero.poisonTimer), color: '#3b8a42' });
    if (this.damageBuffTimer > 0) buffs.push({ label: 'Draught', time: Math.ceil(this.damageBuffTimer), color: '#c46c22' });
    if (this.armorBuffTimer > 0) buffs.push({ label: 'Ironbark', time: Math.ceil(this.armorBuffTimer), color: '#5c6670' });
    if (this.battleRageTimer > 0) buffs.push({ label: 'Rage', time: Math.ceil(this.battleRageTimer), color: '#e05a3c' });
    if (this.ironSkinTimer > 0) buffs.push({ label: 'Iron Skin', time: Math.ceil(this.ironSkinTimer), color: '#7fa8d4' });
    if (this.poisonBladeTimer > 0) buffs.push({ label: 'Venom', time: Math.ceil(this.poisonBladeTimer), color: '#58cf68' });
    if (this.rapidFireTimer > 0) buffs.push({ label: 'Rapid', time: Math.ceil(this.rapidFireTimer), color: '#78d986' });
    if (this.rallyTimer > 0) buffs.push({ label: 'Rally', time: Math.ceil(this.rallyTimer), color: '#b8902c' });
    if (this.battleOrdersTimer > 0) buffs.push({ label: 'Orders', time: Math.ceil(this.battleOrdersTimer), color: '#e89d48' });
    if (this.defOrdersTimer > 0) buffs.push({ label: 'Brace', time: Math.ceil(this.defOrdersTimer), color: '#4d9fd4' });
    if (this.shieldWallTimer > 0) buffs.push({ label: 'Wall', time: Math.ceil(this.shieldWallTimer), color: '#4d82cf' });

    this.launchData.onHudUpdate({
      heroHp: Math.max(0, Math.round(this.hero.hp)),
      heroMaxHp: this.hero.maxHp,
      heroEnergy: Math.max(0, Math.round(this.heroEnergy)),
      heroMaxEnergy: this.heroStats.maxEnergy,
      heroStamina: Math.max(0, Math.round(this.heroStamina)),
      heroMaxStamina: this.heroStats.maxStamina,
      healthPotions: this.healthPotions,
      energyPotions: this.energyPotions,
      antidotes: this.antidotes,
      activeWeaponName: activeWpn?.name ?? 'Fists',
      activeWeaponSet: h.activeWeaponSet,
      isMounted: Boolean(h.isMounted && h.equipment.mount),
      alliesAlive: this.units.filter((u) => !u.dead && u.side === 'ally' && !u.isHero).length,
      alliesReserves: this.allyReserveQueue.length,
      enemiesAlive: this.units.filter((u) => !u.dead && u.side === 'enemy').length,
      enemiesReserves: this.enemyReserveQueue.length,
      elapsedSec: Math.round(this.elapsedSec),
      paused: this.paused,
      command: this.command,
      cooldowns: this.cooldowns.map((c) => Number(c.toFixed(1))),
      activeSkills: [...h.activeAbilitySlots],
      battleTitle: this.launchData.config.title,
      stageLabel:
        this.launchData.config.stageIndex && this.launchData.config.totalStages
          ? `Stage ${this.launchData.config.stageIndex} / ${this.launchData.config.totalStages}`
          : undefined,
      buffs,
      canSwapWeapon: Boolean(h.equipment.secondaryWeapon),
      canMount: Boolean(h.equipment.mount),
      bosses: this.units
        .filter((u) => u.isChampion && !u.dead)
        .map((u) => ({
          id: u.id,
          name: u.name,
          hpPct: Math.max(0, Math.ceil((u.hp / u.maxHp) * 100)),
          healthBars: u.healthBars,
          maxHealthBars: this.bossHealthBars.get(u.id) ?? 1,
        })),
    });
  }
}
