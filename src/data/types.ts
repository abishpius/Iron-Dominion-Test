export type FactionId =
  | 'aurellian'
  | 'shogunate'
  | 'northern'
  | 'steppe'
  | 'sunfire'
  | 'merchant'
  | 'bandits'
  | 'neutral'
  | 'player';

export type AttributeKey =
  | 'strength'
  | 'dexterity'
  | 'constitution'
  | 'spirit'
  | 'leadership';

export type WeaponType =
  | 'sword1h'
  | 'sword2h'
  | 'katana'
  | 'axe'
  | 'greataxe'
  | 'mace'
  | 'spear'
  | 'polearm'
  | 'dagger'
  | 'dual_blades'
  | 'bow'
  | 'crossbow'
  | 'throwing'
  | 'lance';

export type EquipmentSlot =
  | 'primaryWeapon'
  | 'secondaryWeapon'
  | 'offHand'
  | 'helmet'
  | 'chest'
  | 'gloves'
  | 'boots'
  | 'belt'
  | 'amulet'
  | 'ring1'
  | 'ring2'
  | 'mount';

export type ItemCategory =
  | 'weapon'
  | 'shield'
  | 'armor'
  | 'accessory'
  | 'mount'
  | 'consumable'
  | 'rune'
  | 'material';

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type ArmorWeight = 'light' | 'medium' | 'heavy';

export type DifficultyMode = 'casual' | 'normal' | 'veteran' | 'warlord' | 'hardcore';

export type WorldActivityMode = 'classic' | 'living' | 'warlord';

export type BattleType =
  | 'field'
  | 'forest'
  | 'desert'
  | 'mountain'
  | 'snow'
  | 'steppe'
  | 'coastal'
  | 'bandit_camp'
  | 'village_conquest'
  | 'siege'
  | 'arena_duel'
  | 'tournament'
  | 'defense'
  | 'sandbox';

export type UnitRole =
  | 'militia'
  | 'light_infantry'
  | 'heavy_infantry'
  | 'spearman'
  | 'pikeman'
  | 'archer'
  | 'crossbowman'
  | 'light_cavalry'
  | 'heavy_cavalry'
  | 'mounted_archer'
  | 'assassin'
  | 'elite_guard'
  | 'mercenary'
  | 'support';

export type VeterancyRank = 'Recruit' | 'Trained' | 'Experienced' | 'Veteran' | 'Elite';

export type FormationZone =
  | 'front'
  | 'second'
  | 'ranged'
  | 'left_flank'
  | 'right_flank'
  | 'reserve';

export type FormationPreset =
  | 'balanced'
  | 'shield_wall'
  | 'infantry_assault'
  | 'cavalry_charge'
  | 'archer_protection'
  | 'anti_cavalry'
  | 'skirmish';

export type TacticalCommand =
  | 'charge'
  | 'hold'
  | 'follow'
  | 'protect_hero'
  | 'focus_commander'
  | 'target_ranged'
  | 'cavalry_flank'
  | 'archers_hold'
  | 'retreat';

export type SkillTreeId =
  | 'guardian'
  | 'warrior'
  | 'assassin'
  | 'ranger'
  | 'cavalry'
  | 'commander';

export type ActiveTab =
  | 'world'
  | 'town'
  | 'battle'
  | 'character'
  | 'inventory'
  | 'skills'
  | 'army'
  | 'quests'
  | 'kingdom'
  | 'settings'
  | 'debug';

export type ScreenMode = 'TITLE' | 'CHAR_CREATE' | 'GAME';

export type BuildingType =
  | 'town_hall'
  | 'barracks'
  | 'weaponsmith'
  | 'armorer'
  | 'blacksmith'
  | 'apothecary'
  | 'stable'
  | 'tavern'
  | 'arena';

export type SettlementTier =
  | 'village'
  | 'town'
  | 'military'
  | 'fortified'
  | 'capital'
  | 'camp'
  | 'ruin'
  | 'outpost'
  | 'trading_post';

export type RuneEffectType =
  | 'lifesteal'
  | 'poison'
  | 'frost'
  | 'burn'
  | 'crit'
  | 'defense'
  | 'block'
  | 'energy_regen'
  | 'damage'
  | 'command';

export interface RuneDef {
  id: string;
  name: string;
  effectType: RuneEffectType;
  value: number;
  description: string;
  color: string;
  price: number;
  crystalCost: number;
}

export interface Attributes {
  strength: number;
  dexterity: number;
  constitution: number;
  spirit: number;
  leadership: number;
}

export type WeaponProficiencies = Record<WeaponType, number>;

export interface EquipmentItem {
  id: string;
  templateId: string;
  name: string;
  slot: EquipmentSlot | 'consumable' | 'rune' | 'material';
  category: ItemCategory;
  rarity: ItemRarity;
  faction: FactionId;
  weaponType?: WeaponType;
  armorWeight?: ArmorWeight;
  isTwoHanded?: boolean;
  isShield?: boolean;
  damage?: number;
  armor?: number;
  blockChance?: number;
  critChance?: number;
  attackSpeed?: number; // multiplier e.g. 1.0 = normal
  range?: number;
  armorPen?: number; // 0..1
  moveSpeedMod?: number; // flat or pct
  maxHpBonus?: number;
  maxEnergyBonus?: number;
  staminaBonus?: number;
  attrBonus?: Partial<Attributes>;
  statusResist?: number;
  poisonDamage?: number;
  mountSpeed?: number;
  mountHpBonus?: number;
  requirements?: {
    level?: number;
    attributes?: Partial<Attributes>;
    weaponProf?: Partial<Record<WeaponType, number>>;
  };
  value: number;
  refinement: number; // 0..10
  runes: string[]; // rune IDs
  maxRunes: number;
  locked?: boolean;
  description: string;
  visualColor: string;
  accentColor: string;
  iconKey: string;
  consumableEffect?: {
    type: 'hp' | 'energy' | 'antidote' | 'buff_damage' | 'buff_armor';
    amount: number;
    duration?: number;
  };
  quantity?: number;
}

export interface UnitDef {
  id: string;
  name: string;
  faction: FactionId;
  tier: 1 | 2 | 3 | 4 | 5;
  role: UnitRole;
  maxHp: number;
  damage: number;
  armor: number;
  attackSpeed: number; // attacks per second
  moveSpeed: number; // px per second
  range: number;
  critChance: number;
  blockChance: number;
  morale: number;
  cost: number;
  leadershipCost: number;
  upkeep: number;
  isRanged: boolean;
  isMounted: boolean;
  hasShield: boolean;
  armorPen: number;
  weaponType: WeaponType;
  special?: string;
  venomDps?: number; // poison per second applied by melee hits
  lifesteal?: number; // share of melee damage healed
  promotesTo?: string[];
  promotionCost?: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  helmetStyle: 'none' | 'cap' | 'kettle' | 'greathelm' | 'kabuto' | 'horned' | 'turban' | 'morion' | 'conical';
  shieldStyle: 'none' | 'round' | 'kite' | 'tower' | 'buckler';
}

export interface ArmyStack {
  stackId: string;
  unitId: string;
  count: number;
  xp: number;
  rank: VeterancyRank;
  zone: FormationZone;
}

export interface SkillDef {
  id: string;
  name: string;
  tree: SkillTreeId;
  kind: 'active' | 'passive';
  maxRank: number;
  reqLevel: number;
  reqAttr?: Partial<Attributes>;
  reqProf?: Partial<Record<WeaponType, number>>;
  reqSkill?: string;
  energyCost: number;
  cooldown: number; // seconds
  description: string;
  effectPerRank: string;
  color: string;
  row: number;
  col: number;
}

export interface FactionDef {
  id: FactionId;
  name: string;
  shortName: string;
  description: string;
  specialty: string;
  biome: 'grass' | 'snow' | 'steppe' | 'bamboo' | 'desert' | 'coastal';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bannerSymbol: 'lion' | 'lotus' | 'wolf' | 'falcon' | 'crescent' | 'anchor' | 'skull' | 'crown';
  capitalId: string;
  championName: string;
  championTitle: string;
  championUnitId: string;
  startingSettlementId: string;
  bonusText: string;
  economyBonus: number;
  recruitmentDiscount: number;
}

export interface HeroArchetype {
  id: string;
  name: string;
  faction: FactionId;
  description: string;
  strengths: string[];
  weaknesses: string[];
  baseAttributes: Attributes;
  startingProf: Partial<WeaponProficiencies>;
  startingWeaponTemplate: string;
  startingSecondaryTemplate?: string;
  startingOffHandTemplate?: string;
  startingArmorTemplate: string;
  startingHelmetTemplate?: string;
  startingMountTemplate?: string;
  startingUnits: { unitId: string; count: number }[];
  mainSkillTree: SkillTreeId; // tab the Skills page opens on
  startingSkills: string[];
  startingGold: number;
  portraitColor: string;
}

export interface SettlementDef {
  id: string;
  name: string;
  faction: FactionId;
  initialOwner: FactionId;
  tier: SettlementTier;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  x: number; // normalized 0..1 on world map
  y: number;
  biome: 'grass' | 'snow' | 'steppe' | 'bamboo' | 'desert' | 'coastal';
  services: BuildingType[];
  baseIncome: number;
  rulerName: string;
  description: string;
  garrisonComposition: { unitId: string; count: number }[];
  conquestGold: number;
  conquestXp: number;
  connectedTo: string[];
  isHidden?: boolean;
  hasArena?: boolean;
  championId?: string;
}

export interface SettlementState {
  id: string;
  owner: FactionId;
  garrison: ArmyStack[];
  upgrades: {
    barracks: number; // 0..3
    market: number;
    fortifications: number;
    eliteHall: number;
  };
  security: number; // 0..100
  reputation: number; // -100..100
  governorName: string;
  taxPending: number;
  conqueredOnce: boolean;
  championDefeated: boolean;
}

export type QuestType =
  | 'courier'
  | 'bandit_extermination'
  | 'bounty'
  | 'caravan_escort'
  | 'rescue'
  | 'mercenary'
  | 'patrol'
  | 'supply'
  | 'defense'
  | 'arena'
  | 'chain';

export interface QuestStage {
  id: string;
  title: string;
  description: string;
  targetType: 'visit' | 'defeat_army' | 'win_battles' | 'conquer' | 'arena_win' | 'collect_gold';
  targetId?: string; // settlementId or enemyId
  targetCount: number;
  progress: number;
  enemyUnits?: { unitId: string; count: number }[];
  enemyName?: string;
  choiceOptions?: {
    id: string;
    label: string;
    rewardGold?: number;
    rewardXp?: number;
    reputationDelta?: number;
    itemTemplateId?: string;
  }[];
}

export interface QuestState {
  id: string;
  templateId?: string;
  title: string;
  type: QuestType;
  faction: FactionId;
  giverSettlementId: string;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  status: 'available' | 'active' | 'ready' | 'completed' | 'failed';
  stages: QuestStage[];
  currentStage: number;
  rewardGold: number;
  rewardXp: number;
  rewardRep: number;
  rewardItemTemplateId?: string;
  rewardUnit?: { unitId: string; count: number };
  isChain?: boolean;
  chainOrder?: number;
}

export interface HeroAppearance {
  gender: 'male' | 'female';
  skinTone: string;
  hairColor: string;
  hairStyle: 'short' | 'long' | 'braid' | 'topknot' | 'shaved';
  cloakColor: string;
  custom: boolean;
}

export interface HeroState {
  name: string;
  archetypeId: string;
  faction: FactionId;
  appearance: HeroAppearance;
  level: number;
  xp: number;
  xpToNext: number;
  attributePoints: number;
  proficiencyPoints: number;
  skillPoints: number;
  attributes: Attributes;
  proficiencies: WeaponProficiencies;
  skills: Record<string, number>; // skillId -> rank
  activeAbilitySlots: (string | null)[]; // 6 slots
  passiveAuraSlots: (string | null)[]; // 2 slots
  equipment: Partial<Record<EquipmentSlot, EquipmentItem>>;
  hp: number;
  energy: number;
  stamina: number;
  healthPotions: number;
  energyPotions: number;
  antidotes: number;
  damageBuffTimer: number;
  armorBuffTimer: number;
  activeWeaponSet: 'primary' | 'secondary';
  isMounted: boolean;
  titles: string[];
  activeTitle: string;
  kills: number;
  battlesWon: number;
  championsDefeated: string[];
}

export interface WorldArmyToken {
  id: string;
  name: string;
  faction: FactionId;
  x: number;
  y: number;
  targetSettlementId?: string;
  units: { unitId: string; count: number }[];
  kind: 'patrol' | 'bandit' | 'mercenary' | 'warband' | 'caravan';
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  questId?: string;
  rewardGold: number;
  rewardXp: number;
}

/** An enemy leader with a health bar on the battle screen. */
export interface BossSpec {
  unitId: string;
  name: string;
  strength: number; // multiplies the unit's health and damage
  healthBars: number;
}

export interface EncounterState {
  id: string;
  title: string;
  description: string;
  kind: 'bandits' | 'rogue_cavalry' | 'highwaymen' | 'deserters' | 'patrol' | 'mercenaries' | 'merchant' | 'refugees' | 'treasure' | 'champion';
  faction: FactionId;
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  enemyName: string;
  enemyUnits: { unitId: string; count: number }[];
  boss?: BossSpec;
  bribeCost: number;
  hireCost?: number;
  hireUnitId?: string;
  hireCount?: number;
  rewardGold: number;
  rewardXp: number;
  questId?: string;
}

export interface BattleConfig {
  id: string;
  title: string;
  battleType: BattleType;
  biome: 'grass' | 'snow' | 'steppe' | 'bamboo' | 'desert' | 'coastal';
  difficulty: 1 | 2 | 3 | 4 | 5 | 6;
  enemyFaction: FactionId;
  enemyName: string;
  enemyUnits: { unitId: string; count: number }[];
  alliedUnitsOverride?: ArmyStack[];
  settlementId?: string;
  questId?: string;
  encounterId?: string;
  arenaRound?: number;
  isChampionDuel?: boolean;
  championUnitId?: string;
  bosses?: BossSpec[]; // besides the champion
  stageIndex?: number; // for multi-stage siege
  totalStages?: number;
  isSandbox?: boolean;
  maxActivePerSide?: number;
  battleSpeed?: number;
  canRetreat?: boolean;
  rewardGold?: number;
  rewardXp?: number;
  reinforcementPool?: ArmyStack[];
}

export interface BattleSummary {
  victory: boolean;
  battleTitle: string;
  battleType: BattleType;
  durationSec: number;
  enemiesDefeated: number;
  alliesLost: number;
  alliesSurviving: number;
  heroKills: number;
  xpEarned: number;
  goldEarned: number;
  loot: EquipmentItem[];
  runesEarned: string[];
  ironEarned: number;
  crystalsEarned: number;
  promotionsReady: number;
  repChanges: { faction: FactionId; delta: number }[];
  questUpdates: string[];
  settlementConquered?: string;
  levelUps: number;
  isSandbox?: boolean;
  isSiegeContinue?: boolean;
  nextSiegeStage?: number;
  survivingAllies?: ArmyStack[];
  arenaChampionDefeated?: boolean;
  livesLeft?: number; // set when the battle cost a life
}

export interface DebugSettings {
  enabled: boolean;
  infiniteGold: boolean;
  freePurchases: boolean;
  unlockAllShop: boolean;
  godMode: boolean;
  unlimitedStamina: boolean;
  unlimitedEnergy: boolean;
  noCooldowns: boolean;
  damageMultiplier: number;
  unlimitedArmyCap: boolean;
  freeRecruitment: boolean;
  noUpkeep: boolean;
  invulnerableArmy: boolean;
  disableEncounters: boolean;
  revealMap: boolean;
  keepCasualties: boolean;
}

export interface GamePreferences {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  screenShake: boolean;
  damageNumbers: boolean;
  hitFlash: boolean;
  keybindings: Record<string, string>;
}

export interface FormationTemplate {
  id: string;
  name: string;
  preset: FormationPreset;
  zones: Record<string, FormationZone>;
}

export interface SaveMeta {
  slotId: string;
  name: string;
  heroName: string;
  heroLevel: number;
  faction: FactionId;
  settlementsOwned: number;
  gold: number;
  day: number;
  updatedAt: number;
  version: number;
}

export interface GameState {
  version: number;
  saveSlotId: string;
  campaignName: string;
  campaignId: string; // shared by every save of one campaign
  difficulty: DifficultyMode;
  livesLost?: number; // only counts on Hardcore
  worldMode: WorldActivityMode;
  day: number;
  dayProgressSec?: number; // time counted towards the next day
  restedLast?: boolean; // the last day passed by resting, so another rest pays no taxes
  hour: number;
  gold: number;
  iron: number;
  crystals: number;
  fame: number;
  hero: HeroState;
  inventory: EquipmentItem[];
  ownedRunes: Record<string, number>;
  army: ArmyStack[];
  formationPreset: FormationPreset;
  savedFormations: FormationTemplate[];
  settlements: Record<string, SettlementState>;
  factionRelations: Record<FactionId, number>; // -100..100
  worldArmies: WorldArmyToken[];
  quests: QuestState[];
  discoveredLocations: string[];
  currentSettlementId: string | null;
  homeSettlementId: string; // where the campaign started; its barracks always serve the hero
  entryPasses?: Record<string, number>; // day the entry fee was last paid, by settlement
  tavernHires?: Record<string, number>; // day each mercenary type was last hired
  playerX: number; // normalized world coords 0..1
  playerY: number;
  travelTargetX: number | null;
  travelTargetY: number | null;
  travelTargetSettlementId: string | null;
  travelEtaSec: number;
  activeEncounter: EncounterState | null;
  battleLog: { id: string; title: string; victory: boolean; day: number }[];
  worldEvents: { id: string; text: string; day: number }[];
  arenaWins: number;
  newGamePlus: number;
  debug: DebugSettings;
  shopCache: Record<string, { day: number; items: EquipmentItem[] }>;
}

export const SAVE_VERSION = 1;

export const DEFAULT_KEYBINDINGS: Record<string, string> = {
  moveUp: 'KeyW',
  moveDown: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  attack: 'Space',
  switchWeapon: 'ShiftLeft',
  block: 'KeyQ',
  dodge: 'KeyE',
  mount: 'KeyR',
  interact: 'KeyF',
  hpPotion: 'KeyZ',
  energyPotion: 'KeyX',
  antidote: 'KeyC',
  tactics: 'KeyT',
  pause: 'Escape',
  skill1: 'Digit1',
  skill2: 'Digit2',
  skill3: 'Digit3',
  skill4: 'Digit4',
  skill5: 'Digit5',
  skill6: 'Digit6',
};

export const DEFAULT_PREFERENCES: GamePreferences = {
  musicVolume: 0.05,
  sfxVolume: 0.6,
  screenShake: true,
  damageNumbers: true,
  hitFlash: true,
  keybindings: { ...DEFAULT_KEYBINDINGS },
};

export const DEFAULT_DEBUG: DebugSettings = {
  enabled: false,
  infiniteGold: false,
  freePurchases: false,
  unlockAllShop: false,
  godMode: false,
  unlimitedStamina: false,
  unlimitedEnergy: false,
  noCooldowns: false,
  damageMultiplier: 1,
  unlimitedArmyCap: false,
  freeRecruitment: false,
  noUpkeep: false,
  invulnerableArmy: false,
  disableEncounters: false,
  revealMap: false,
  keepCasualties: false,
};
