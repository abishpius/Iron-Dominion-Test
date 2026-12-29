import { BuildingType, SettlementDef } from '../types';

const VILLAGE_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'weaponsmith', 'apothecary', 'tavern'];
const TOWN_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'weaponsmith', 'armorer', 'apothecary', 'tavern', 'stable'];
const MILITARY_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'weaponsmith', 'armorer', 'blacksmith', 'apothecary', 'stable'];
const FORTIFIED_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'weaponsmith', 'armorer', 'blacksmith', 'apothecary', 'stable', 'tavern', 'arena'];
const CAPITAL_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'weaponsmith', 'armorer', 'blacksmith', 'apothecary', 'stable', 'tavern', 'arena'];
const OUTPOST_SERVICES: BuildingType[] = ['town_hall', 'barracks', 'tavern', 'apothecary'];

// Coordinates carefully mapped onto our generated world_map_bg continent illustration
// Free settlements and outlaw camps have no barracks; only the six kingdoms raise troops
export const SETTLEMENTS: SettlementDef[] = [
  // =========================================================================
  // 1. AURELLIAN DOMINION (West lush green kingdom)
  // =========================================================================
  {
    id: 'oakford', name: 'Oakford', faction: 'aurellian', initialOwner: 'aurellian',
    tier: 'village', difficulty: 1, x: 0.16, y: 0.45, biome: 'grass',
    services: VILLAGE_SERVICES, baseIncome: 110, rulerName: 'Reeve Thomas',
    description: 'A quiet timber village surrounded by golden wheatfields and oak groves.',
    garrisonComposition: [{ unitId: 'aur_militia', count: 7 }, { unitId: 'aur_hunter', count: 3 }],
    conquestGold: 420, conquestXp: 240, connectedTo: ['highbrook', 'westmill'],
  },
  {
    id: 'highbrook', name: 'Highbrook', faction: 'aurellian', initialOwner: 'aurellian',
    tier: 'town', difficulty: 2, x: 0.23, y: 0.40, biome: 'grass',
    services: TOWN_SERVICES, baseIncome: 220, rulerName: 'Baron Halvard',
    description: 'A bustling market town bridging western farmlands and stone trade roads.',
    garrisonComposition: [{ unitId: 'aur_footman', count: 9 }, { unitId: 'aur_hunter', count: 5 }, { unitId: 'aur_spearman', count: 4 }],
    conquestGold: 850, conquestXp: 480, connectedTo: ['oakford', 'stonewatch', 'silverkeep', 'westmill'],
  },
  {
    id: 'stonewatch', name: 'Stonewatch', faction: 'aurellian', initialOwner: 'aurellian',
    tier: 'military', difficulty: 3, x: 0.31, y: 0.36, biome: 'grass',
    services: MILITARY_SERVICES, baseIncome: 340, rulerName: 'Sir Roland',
    description: 'A grim hilltop garrison guarding the mountain passes against northern raiders.',
    garrisonComposition: [{ unitId: 'aur_man_at_arms', count: 10 }, { unitId: 'aur_heavy_spearman', count: 7 }, { unitId: 'aur_crossbowman', count: 8 }],
    conquestGold: 1650, conquestXp: 820, connectedTo: ['highbrook', 'crownspire', 'silverkeep', 'iron_pass'],
  },
  {
    id: 'silverkeep', name: 'Silverkeep', faction: 'aurellian', initialOwner: 'aurellian',
    tier: 'fortified', difficulty: 4, x: 0.25, y: 0.51, biome: 'grass',
    services: FORTIFIED_SERVICES, baseIncome: 520, rulerName: 'Lady Eveline',
    description: 'A shimmering white-walled fortress famous for smiths and tourney arenas.',
    garrisonComposition: [{ unitId: 'aur_man_at_arms', count: 14 }, { unitId: 'aur_iron_guard', count: 8 }, { unitId: 'aur_royal_crossbowman', count: 8 }, { unitId: 'aur_squire_cavalry', count: 6 }],
    conquestGold: 2900, conquestXp: 1350, connectedTo: ['highbrook', 'stonewatch', 'crownspire', 'crossroads_post'], hasArena: true,
  },
  {
    id: 'crownspire', name: 'Crownspire', faction: 'aurellian', initialOwner: 'aurellian',
    tier: 'capital', difficulty: 6, x: 0.34, y: 0.48, biome: 'grass',
    services: CAPITAL_SERVICES, baseIncome: 950, rulerName: 'King Aldric Valen',
    description: 'The soaring marble seat of the Aurellian Dominion and its Royal Knights.',
    garrisonComposition: [{ unitId: 'aur_iron_guard', count: 16 }, { unitId: 'aur_paladin', count: 10 }, { unitId: 'aur_royal_knight', count: 8 }, { unitId: 'aur_royal_crossbowman', count: 12 }],
    conquestGold: 8500, conquestXp: 3600, connectedTo: ['stonewatch', 'silverkeep', 'crossroads_post', 'golden_grass'], hasArena: true, championId: 'champ_iron_monarch',
  },

  // =========================================================================
  // 2. EASTERN SHOGUNATE (East jade hills & bamboo forests)
  // =========================================================================
  {
    id: 'willowrest', name: 'Willowrest', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'village', difficulty: 1, x: 0.85, y: 0.49, biome: 'bamboo',
    services: VILLAGE_SERVICES, baseIncome: 115, rulerName: 'Elder Haruki',
    description: 'Terraced rice paddies and swaying bamboo welcome travelers near the eastern coast.',
    garrisonComposition: [{ unitId: 'sho_ashigaru', count: 7 }, { unitId: 'sho_bowman', count: 4 }],
    conquestGold: 440, conquestXp: 250, connectedTo: ['mizuhara', 'bamboo_shrine'],
  },
  {
    id: 'mizuhara', name: 'Mizuhara', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'town', difficulty: 2, x: 0.78, y: 0.45, biome: 'bamboo',
    services: TOWN_SERVICES, baseIncome: 230, rulerName: 'Lady Akane',
    description: 'Lantern-lit river town renowned for folded ironwork and silk weavers.',
    garrisonComposition: [{ unitId: 'sho_ronin', count: 8 }, { unitId: 'sho_yari_guard', count: 6 }, { unitId: 'sho_bowman', count: 5 }],
    conquestGold: 880, conquestXp: 500, connectedTo: ['willowrest', 'red_lotus', 'dragonwatch'],
  },
  {
    id: 'red_lotus', name: 'Red Lotus', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'military', difficulty: 3, x: 0.72, y: 0.40, biome: 'bamboo',
    services: MILITARY_SERVICES, baseIncome: 350, rulerName: 'Lord Shinji',
    description: 'A mountain dojo fortress where yumi archers and shinobi hone their craft.',
    garrisonComposition: [{ unitId: 'sho_samurai', count: 10 }, { unitId: 'sho_shinobi', count: 7 }, { unitId: 'sho_yumi_archer', count: 9 }],
    conquestGold: 1700, conquestXp: 850, connectedTo: ['mizuhara', 'dragonwatch', 'jade_throne', 'wind_pass'],
  },
  {
    id: 'dragonwatch', name: 'Dragonwatch', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'fortified', difficulty: 4, x: 0.80, y: 0.34, biome: 'bamboo',
    services: FORTIFIED_SERVICES, baseIncome: 540, rulerName: 'General Kenji',
    description: 'Pagoda ramparts overlooking mist-shrouded jade cliffs and secret trails.',
    garrisonComposition: [{ unitId: 'sho_samurai', count: 14 }, { unitId: 'sho_dragon_guard', count: 9 }, { unitId: 'sho_master_yumi', count: 9 }, { unitId: 'sho_shinobi', count: 6 }],
    conquestGold: 3000, conquestXp: 1400, connectedTo: ['mizuhara', 'red_lotus', 'jade_throne'], hasArena: true,
  },
  {
    id: 'jade_throne', name: 'Jade Throne', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'capital', difficulty: 6, x: 0.76, y: 0.27, biome: 'bamboo',
    services: CAPITAL_SERVICES, baseIncome: 960, rulerName: 'Shogun Kaito Kuroda',
    description: 'The imperial eastern citadel guarded by Imperial Samurai and Shadow Assassins.',
    garrisonComposition: [{ unitId: 'sho_imperial_samurai', count: 14 }, { unitId: 'sho_dragon_guard', count: 12 }, { unitId: 'sho_shadow_assassin', count: 10 }, { unitId: 'sho_master_yumi', count: 12 }],
    conquestGold: 8600, conquestXp: 3650, connectedTo: ['red_lotus', 'dragonwatch', 'skyhold'], hasArena: true, championId: 'champ_crimson_blade',
  },

  // =========================================================================
  // 3. NORTHERN CLANS (Snow mountains & pine forests)
  // =========================================================================
  {
    id: 'pinewatch', name: 'Pinewatch', faction: 'northern', initialOwner: 'northern',
    tier: 'village', difficulty: 1, x: 0.42, y: 0.21, biome: 'snow',
    services: VILLAGE_SERVICES, baseIncome: 105, rulerName: 'Skald Halvar',
    description: 'Timber longhouses nestled among frost-tipped pines above the western pass.',
    garrisonComposition: [{ unitId: 'nor_thrall', count: 7 }, { unitId: 'nor_tracker', count: 3 }],
    conquestGold: 410, conquestXp: 240, connectedTo: ['frostholm', 'iron_pass'],
  },
  {
    id: 'frostholm', name: 'Frostholm', faction: 'northern', initialOwner: 'northern',
    tier: 'town', difficulty: 2, x: 0.49, y: 0.17, biome: 'snow',
    services: TOWN_SERVICES, baseIncome: 215, rulerName: 'Jarl Astrid',
    description: 'A hardy fur-trading town beside an ice-ringed highland tarn.',
    garrisonComposition: [{ unitId: 'nor_raider', count: 9 }, { unitId: 'nor_skirmisher', count: 6 }, { unitId: 'nor_axe_thrower', count: 4 }],
    conquestGold: 860, conquestXp: 490, connectedTo: ['pinewatch', 'bears_crossing', 'ironfjord'],
  },
  {
    id: 'bears_crossing', name: "Bear's Crossing", faction: 'northern', initialOwner: 'northern',
    tier: 'military', difficulty: 3, x: 0.56, y: 0.25, biome: 'snow',
    services: MILITARY_SERVICES, baseIncome: 330, rulerName: 'Torsten Ironjaw',
    description: 'Palisaded river-fort commanding the snowy approaches down to the steppe.',
    garrisonComposition: [{ unitId: 'nor_berserker', count: 9 }, { unitId: 'nor_raider', count: 10 }, { unitId: 'nor_axe_thrower', count: 8 }],
    conquestGold: 1620, conquestXp: 830, connectedTo: ['frostholm', 'ironfjord', 'winterhold', 'windcamp'],
  },
  {
    id: 'ironfjord', name: 'Ironfjord', faction: 'northern', initialOwner: 'northern',
    tier: 'fortified', difficulty: 4, x: 0.62, y: 0.17, biome: 'snow',
    services: FORTIFIED_SERVICES, baseIncome: 510, rulerName: 'Freya Stormborn',
    description: 'Iron-rich stronghold carved straight into black northern crags.',
    garrisonComposition: [{ unitId: 'nor_huscarl', count: 14 }, { unitId: 'nor_greataxe_warrior', count: 9 }, { unitId: 'nor_berserker', count: 8 }, { unitId: 'nor_axe_thrower', count: 8 }],
    conquestGold: 2950, conquestXp: 1380, connectedTo: ['frostholm', 'bears_crossing', 'winterhold'], hasArena: true,
  },
  {
    id: 'winterhold', name: 'Winterhold', faction: 'northern', initialOwner: 'northern',
    tier: 'capital', difficulty: 6, x: 0.55, y: 0.12, biome: 'snow',
    services: CAPITAL_SERVICES, baseIncome: 920, rulerName: 'High Jarl Bjorn',
    description: 'The frost-wrapped capital hall of the White Wolf and his Frostborn Champions.',
    garrisonComposition: [{ unitId: 'nor_frostborn', count: 14 }, { unitId: 'nor_wolf_berserker', count: 12 }, { unitId: 'nor_huscarl', count: 12 }, { unitId: 'nor_greataxe_warrior', count: 10 }],
    conquestGold: 8400, conquestXp: 3600, connectedTo: ['bears_crossing', 'ironfjord'], hasArena: true, championId: 'champ_white_wolf',
  },

  // =========================================================================
  // 4. STEPPE KHANATE (Central golden grasslands)
  // =========================================================================
  {
    id: 'windcamp', name: 'Windcamp', faction: 'steppe', initialOwner: 'steppe',
    tier: 'village', difficulty: 1, x: 0.53, y: 0.34, biome: 'steppe',
    services: VILLAGE_SERVICES, baseIncome: 110, rulerName: 'Chieftain Batu',
    description: 'A ring of painted yurts and horse corrals swaying under wide prairie skies.',
    garrisonComposition: [{ unitId: 'ste_herder', count: 6 }, { unitId: 'ste_steppe_archer', count: 4 }],
    conquestGold: 420, conquestXp: 245, connectedTo: ['golden_grass', 'bears_crossing', 'thunder_crossing'],
  },
  {
    id: 'golden_grass', name: 'Golden Grass', faction: 'steppe', initialOwner: 'steppe',
    tier: 'town', difficulty: 2, x: 0.46, y: 0.42, biome: 'steppe',
    services: TOWN_SERVICES, baseIncome: 225, rulerName: 'Elder Sorkha',
    description: 'Central caravan crossroads where horse breeders barter with western merchants.',
    garrisonComposition: [{ unitId: 'ste_scout_rider', count: 7 }, { unitId: 'ste_horse_archer', count: 5 }, { unitId: 'ste_herder', count: 6 }],
    conquestGold: 870, conquestXp: 500, connectedTo: ['windcamp', 'crownspire', 'falcons_rest', 'crossroads_post'],
  },
  {
    id: 'falcons_rest', name: "Falcon's Rest", faction: 'steppe', initialOwner: 'steppe',
    tier: 'military', difficulty: 3, x: 0.56, y: 0.48, biome: 'steppe',
    services: MILITARY_SERVICES, baseIncome: 345, rulerName: 'Captain Jochi',
    description: 'A swift cavalry outrider post overlooking the southern desert ridge.',
    garrisonComposition: [{ unitId: 'ste_scout_rider', count: 10 }, { unitId: 'ste_horse_archer', count: 9 }, { unitId: 'ste_steppe_infantry', count: 7 }],
    conquestGold: 1680, conquestXp: 840, connectedTo: ['golden_grass', 'thunder_crossing', 'sandgate'],
  },
  {
    id: 'thunder_crossing', name: 'Thunder Crossing', faction: 'steppe', initialOwner: 'steppe',
    tier: 'fortified', difficulty: 4, x: 0.62, y: 0.37, biome: 'steppe',
    services: FORTIFIED_SERVICES, baseIncome: 525, rulerName: 'Warlord Subutai',
    description: 'The main steppe ford pounded daily by thousands of hooves.',
    garrisonComposition: [{ unitId: 'ste_storm_rider', count: 12 }, { unitId: 'ste_royal_horse_archer', count: 10 }, { unitId: 'ste_steppe_infantry', count: 10 }],
    conquestGold: 2950, conquestXp: 1380, connectedTo: ['windcamp', 'falcons_rest', 'skyhold', 'wind_pass'], hasArena: true,
  },
  {
    id: 'skyhold', name: 'Skyhold', faction: 'steppe', initialOwner: 'steppe',
    tier: 'capital', difficulty: 6, x: 0.65, y: 0.31, biome: 'steppe',
    services: CAPITAL_SERVICES, baseIncome: 940, rulerName: 'Temur Altai',
    description: 'The great golden tent-citadel of the Storm Khan and the Golden Horde.',
    garrisonComposition: [{ unitId: 'ste_khan_lancer', count: 14 }, { unitId: 'ste_golden_horde', count: 12 }, { unitId: 'ste_royal_horse_archer', count: 14 }],
    conquestGold: 8550, conquestXp: 3620, connectedTo: ['thunder_crossing', 'jade_throne'], hasArena: true, championId: 'champ_storm_khan',
  },

  // =========================================================================
  // 5. SUNFIRE SULTANATE (South-east amber desert & oasis)
  // =========================================================================
  {
    id: 'amber_oasis', name: 'Amber Oasis', faction: 'sunfire', initialOwner: 'sunfire',
    tier: 'village', difficulty: 1, x: 0.64, y: 0.65, biome: 'desert',
    services: VILLAGE_SERVICES, baseIncome: 125, rulerName: 'Sheikh Tariq',
    description: 'Palm-shaded spring where desert caravans rest and hire oasis guards.',
    garrisonComposition: [{ unitId: 'sun_levy', count: 7 }, { unitId: 'sun_archer', count: 4 }],
    conquestGold: 460, conquestXp: 255, connectedTo: ['qamar', 'sandgate', 'salt_dunes'],
  },
  {
    id: 'qamar', name: 'Qamar', faction: 'sunfire', initialOwner: 'sunfire',
    tier: 'town', difficulty: 2, x: 0.72, y: 0.69, biome: 'desert',
    services: TOWN_SERVICES, baseIncome: 245, rulerName: 'Vizier Leila',
    description: 'Spice bazaar famous for gilded silks, curved scimitars, and rare venom oils.',
    garrisonComposition: [{ unitId: 'sun_skirmisher', count: 9 }, { unitId: 'sun_spearman', count: 6 }, { unitId: 'sun_archer', count: 5 }],
    conquestGold: 920, conquestXp: 510, connectedTo: ['amber_oasis', 'sandgate', 'sunwall'],
  },
  {
    id: 'sandgate', name: 'Sandgate', faction: 'sunfire', initialOwner: 'sunfire',
    tier: 'military', difficulty: 3, x: 0.64, y: 0.57, biome: 'desert',
    services: MILITARY_SERVICES, baseIncome: 355, rulerName: 'Emir Karim',
    description: 'Sandstone archway fort sealing the desert trade roads from the northern steppe.',
    garrisonComposition: [{ unitId: 'sun_dervish', count: 9 }, { unitId: 'sun_camel_archer', count: 8 }, { unitId: 'sun_spearman', count: 9 }],
    conquestGold: 1720, conquestXp: 860, connectedTo: ['amber_oasis', 'qamar', 'falcons_rest', 'sunwall'],
  },
  {
    id: 'sunwall', name: 'Sunwall', faction: 'sunfire', initialOwner: 'sunfire',
    tier: 'fortified', difficulty: 4, x: 0.78, y: 0.62, biome: 'desert',
    services: FORTIFIED_SERVICES, baseIncome: 560, rulerName: 'Commander Rashid',
    description: 'Towering adobe bastion gleaming bronze in the scorching midday sun.',
    garrisonComposition: [{ unitId: 'sun_guardian', count: 14 }, { unitId: 'sun_silent_blade', count: 8 }, { unitId: 'sun_camel_archer', count: 10 }, { unitId: 'sun_dervish', count: 8 }],
    conquestGold: 3100, conquestXp: 1420, connectedTo: ['qamar', 'sandgate', 'golden_crescent'], hasArena: true,
  },
  {
    id: 'golden_crescent', name: 'Golden Crescent', faction: 'sunfire', initialOwner: 'sunfire',
    tier: 'capital', difficulty: 6, x: 0.79, y: 0.78, biome: 'desert',
    services: CAPITAL_SERVICES, baseIncome: 1020, rulerName: 'Sultan Zahir Al-Mansoor',
    description: 'Jewel of the southern sands ruled by the Golden Serpent and Royal Mamluks.',
    garrisonComposition: [{ unitId: 'sun_mamluk', count: 14 }, { unitId: 'sun_cataphract', count: 12 }, { unitId: 'sun_silent_blade', count: 10 }, { unitId: 'sun_guardian', count: 12 }],
    conquestGold: 8900, conquestXp: 3750, connectedTo: ['sunwall', 'qamar', 'salt_dunes'], hasArena: true, championId: 'champ_golden_serpent',
  },

  // =========================================================================
  // 6. MERCHANT REPUBLIC (South-west coastal peninsula & harbors)
  // =========================================================================
  {
    id: 'saltbrook', name: 'Saltbrook', faction: 'merchant', initialOwner: 'merchant',
    tier: 'village', difficulty: 1, x: 0.30, y: 0.72, biome: 'coastal',
    services: VILLAGE_SERVICES, baseIncome: 130, rulerName: 'Syndic Marco',
    description: 'A sunlit fishing cove along the western trade bay with modest harbor docks.',
    garrisonComposition: [{ unitId: 'mer_militia', count: 7 }, { unitId: 'mer_crossbow_novice', count: 4 }],
    conquestGold: 470, conquestXp: 260, connectedTo: ['maravista', 'crossroads_post'],
  },
  {
    id: 'maravista', name: 'Maravista', faction: 'merchant', initialOwner: 'merchant',
    tier: 'town', difficulty: 2, x: 0.36, y: 0.78, biome: 'coastal',
    services: TOWN_SERVICES, baseIncome: 260, rulerName: 'Duchess Bianca',
    description: 'Whitewashed cliffside villas looking out over emerald bays and merchant galleys.',
    garrisonComposition: [{ unitId: 'mer_sword_merc', count: 8 }, { unitId: 'mer_pikeman', count: 6 }, { unitId: 'mer_crossbow_novice', count: 6 }],
    conquestGold: 950, conquestXp: 520, connectedTo: ['saltbrook', 'goldharbor'],
  },
  {
    id: 'goldharbor', name: 'Goldharbor', faction: 'merchant', initialOwner: 'merchant',
    tier: 'military', difficulty: 3, x: 0.44, y: 0.65, biome: 'coastal',
    services: MILITARY_SERVICES, baseIncome: 380, rulerName: 'Admiral Paolo',
    description: 'Fortified naval arsenal training civic pikemen and heavy windlass arbalesters.',
    garrisonComposition: [{ unitId: 'mer_pikeman', count: 10 }, { unitId: 'mer_arbalester', count: 9 }, { unitId: 'mer_sword_merc', count: 8 }],
    conquestGold: 1800, conquestXp: 880, connectedTo: ['maravista', 'bastion', 'crossroads_post', 'amber_oasis'],
  },
  {
    id: 'bastion', name: 'Bastion', faction: 'merchant', initialOwner: 'merchant',
    tier: 'fortified', difficulty: 4, x: 0.50, y: 0.72, biome: 'coastal',
    services: FORTIFIED_SERVICES, baseIncome: 590, rulerName: 'Captain Cesare',
    description: 'A star-shaped coastal citadel defending the treasuries of the Republic.',
    garrisonComposition: [{ unitId: 'mer_legionnaire', count: 12 }, { unitId: 'mer_guard_pikeman', count: 10 }, { unitId: 'mer_arbalester', count: 10 }, { unitId: 'mer_golden_vet', count: 6 }],
    conquestGold: 3250, conquestXp: 1460, connectedTo: ['goldharbor', 'grand_portus'], hasArena: true,
  },
  {
    id: 'grand_portus', name: 'Grand Portus', faction: 'merchant', initialOwner: 'merchant',
    tier: 'capital', difficulty: 6, x: 0.42, y: 0.80, biome: 'coastal',
    services: CAPITAL_SERVICES, baseIncome: 1080, rulerName: 'Doge Lorenzo Bellini',
    description: 'The glittering banking capital of the world, home to the Golden Company.',
    garrisonComposition: [{ unitId: 'mer_legionnaire', count: 14 }, { unitId: 'mer_golden_vet', count: 12 }, { unitId: 'mer_guard_pikeman', count: 12 }, { unitId: 'mer_master_arbalester', count: 12 }],
    conquestGold: 9200, conquestXp: 3800, connectedTo: ['bastion', 'maravista'], hasArena: true, championId: 'champ_grand_marshal',
  },

  // =========================================================================
  // INDEPENDENT, OUTPOSTS, BANDIT CAMPS, RUINS & ARENAS (14 extra -> 44 total!)
  // =========================================================================
  {
    id: 'westmill', name: 'Westmill Hamlet', faction: 'neutral', initialOwner: 'neutral',
    tier: 'village', difficulty: 1, x: 0.21, y: 0.59, biome: 'grass',
    services: ['town_hall', 'weaponsmith', 'apothecary', 'tavern'], baseIncome: 95, rulerName: 'Miller Owen',
    description: 'Independent farming hamlet squeezed between Aurellian marches and the coast.',
    garrisonComposition: [{ unitId: 'aur_militia', count: 5 }, { unitId: 'bandit_archer', count: 2 }],
    conquestGold: 360, conquestXp: 210, connectedTo: ['oakford', 'highbrook', 'redwood_hideout'],
  },
  {
    id: 'redwood_hideout', name: 'Redwood Hideout', faction: 'bandits', initialOwner: 'bandits',
    tier: 'camp', difficulty: 1, x: 0.14, y: 0.34, biome: 'grass',
    services: ['town_hall', 'tavern'], baseIncome: 130, rulerName: 'Scarred Red',
    description: 'Stockaded bandit camp preying on Oakford grain wagons.',
    garrisonComposition: [{ unitId: 'bandit_thug', count: 7 }, { unitId: 'bandit_archer', count: 4 }],
    conquestGold: 520, conquestXp: 310, connectedTo: ['oakford', 'westmill'],
  },
  {
    id: 'crossroads_post', name: 'Crossroads Post', faction: 'neutral', initialOwner: 'neutral',
    tier: 'trading_post', difficulty: 2, x: 0.38, y: 0.57, biome: 'grass',
    services: ['town_hall', 'weaponsmith', 'armorer', 'blacksmith', 'apothecary', 'tavern', 'arena'],
    baseIncome: 290, rulerName: 'Captain Garrick',
    description: 'Neutral free-market fort and famous continental gladiator arena.',
    garrisonComposition: [{ unitId: 'merc_veteran', count: 8 }, { unitId: 'merc_crossbow', count: 6 }],
    conquestGold: 1150, conquestXp: 640, connectedTo: ['silverkeep', 'crownspire', 'golden_grass', 'saltbrook', 'goldharbor'], hasArena: true,
  },
  {
    id: 'iron_pass', name: 'Iron Pass Outpost', faction: 'bandits', initialOwner: 'bandits',
    tier: 'outpost', difficulty: 2, x: 0.37, y: 0.27, biome: 'snow',
    services: ['town_hall', 'tavern', 'apothecary'], baseIncome: 165, rulerName: 'Varg One-Eye',
    description: 'Deserters and raiders taxing caravans crossing between north and west.',
    garrisonComposition: [{ unitId: 'bandit_raider', count: 9 }, { unitId: 'bandit_archer', count: 6 }],
    conquestGold: 920, conquestXp: 520, connectedTo: ['stonewatch', 'pinewatch'],
  },
  {
    id: 'wind_pass', name: 'Wind Pass Fort', faction: 'neutral', initialOwner: 'neutral',
    tier: 'outpost', difficulty: 3, x: 0.69, y: 0.33, biome: 'steppe',
    services: ['town_hall', 'blacksmith', 'apothecary', 'tavern'],
    baseIncome: 250, rulerName: 'Warden Ren',
    description: 'Mercenary border keep linking the Steppe Khanate and Eastern Shogunate.',
    garrisonComposition: [{ unitId: 'merc_veteran', count: 10 }, { unitId: 'sho_bowman', count: 8 }, { unitId: 'ste_scout_rider', count: 4 }],
    conquestGold: 1450, conquestXp: 780, connectedTo: ['thunder_crossing', 'red_lotus'],
  },
  {
    id: 'bamboo_shrine', name: 'Misty Bamboo Shrine', faction: 'neutral', initialOwner: 'neutral',
    tier: 'ruin', difficulty: 2, x: 0.84, y: 0.56, biome: 'bamboo',
    services: ['town_hall', 'apothecary', 'blacksmith'], baseIncome: 180, rulerName: 'Abbot Takeshi',
    description: 'Ancient stone shrine holding forgotten rune lore and wandering monks.',
    garrisonComposition: [{ unitId: 'sho_ronin', count: 7 }, { unitId: 'sho_yumi_archer', count: 4 }],
    conquestGold: 980, conquestXp: 560, connectedTo: ['willowrest', 'sunwall'],
  },
  {
    id: 'salt_dunes', name: 'Salt Dune Ruins', faction: 'bandits', initialOwner: 'bandits',
    tier: 'ruin', difficulty: 3, x: 0.68, y: 0.78, biome: 'desert',
    services: ['town_hall', 'tavern', 'blacksmith'], baseIncome: 210, rulerName: 'Khalid the Jackal',
    description: 'Half-buried sandstone tombs occupied by desert corsairs and treasure hunters.',
    garrisonComposition: [{ unitId: 'bandit_raider', count: 10 }, { unitId: 'bandit_rider', count: 6 }, { unitId: 'sun_archer', count: 6 }],
    conquestGold: 1550, conquestXp: 820, connectedTo: ['amber_oasis', 'golden_crescent'],
  },
  {
    id: 'wolfs_den', name: "Wolf's Den Camp", faction: 'bandits', initialOwner: 'bandits',
    tier: 'camp', difficulty: 3, x: 0.45, y: 0.28, biome: 'snow',
    services: ['town_hall', 'tavern'], baseIncome: 190, rulerName: 'Hakon Redblade',
    description: 'Mountain brigand stronghold raiding northern sled caravans.',
    garrisonComposition: [{ unitId: 'nor_raider', count: 10 }, { unitId: 'bandit_chief', count: 2 }, { unitId: 'nor_tracker', count: 6 }],
    conquestGold: 1480, conquestXp: 790, connectedTo: ['pinewatch', 'bears_crossing'],
  },
  {
    id: 'sellsword_haven', name: 'Sellsword Haven', faction: 'neutral', initialOwner: 'neutral',
    tier: 'trading_post', difficulty: 3, x: 0.56, y: 0.62, biome: 'steppe',
    services: ['town_hall', 'weaponsmith', 'armorer', 'tavern', 'arena'],
    baseIncome: 310, rulerName: 'Captain Mara',
    description: 'Rough border camp where free companies from all six realms offer blades for coin.',
    garrisonComposition: [{ unitId: 'merc_veteran', count: 12 }, { unitId: 'merc_crossbow', count: 8 }, { unitId: 'bandit_rider', count: 5 }],
    conquestGold: 1750, conquestXp: 920, connectedTo: ['falcons_rest', 'sandgate', 'goldharbor'], hasArena: true,
  },
  {
    id: 'blackrock_ruin', name: 'Blackrock Citadel', faction: 'bandits', initialOwner: 'bandits',
    tier: 'ruin', difficulty: 4, x: 0.30, y: 0.24, biome: 'grass',
    services: ['town_hall', 'blacksmith', 'tavern'], baseIncome: 280, rulerName: 'King Blackthorn',
    description: 'Ruined watch-castle infested by the continent’s most dangerous outlaw legion.',
    garrisonComposition: [{ unitId: 'bandit_chief', count: 4 }, { unitId: 'bandit_rider', count: 10 }, { unitId: 'bandit_raider', count: 14 }, { unitId: 'bandit_archer', count: 8 }],
    conquestGold: 2700, conquestXp: 1320, connectedTo: ['stonewatch', 'iron_pass'],
  },
  {
    id: 'emerald_cove', name: 'Emerald Cove', faction: 'neutral', initialOwner: 'neutral',
    tier: 'village', difficulty: 2, x: 0.27, y: 0.65, biome: 'coastal',
    services: ['town_hall', 'weaponsmith', 'armorer', 'apothecary', 'tavern', 'stable'], baseIncome: 195, rulerName: 'Harbormaster Nino',
    description: 'Hidden smuggler bay trading northern iron for southern spices.',
    garrisonComposition: [{ unitId: 'mer_sword_merc', count: 7 }, { unitId: 'mer_crossbow_novice', count: 5 }],
    conquestGold: 780, conquestXp: 440, connectedTo: ['westmill', 'saltbrook'], isHidden: false,
  },
  {
    id: 'crimson_watch', name: 'Crimson Watch', faction: 'shogunate', initialOwner: 'shogunate',
    tier: 'outpost', difficulty: 3, x: 0.87, y: 0.39, biome: 'bamboo',
    services: OUTPOST_SERVICES, baseIncome: 240, rulerName: 'Captain Yori',
    description: 'Cliffside sea-watch guarding eastern harbors from corsairs.',
    garrisonComposition: [{ unitId: 'sho_samurai', count: 8 }, { unitId: 'sho_yumi_archer', count: 8 }, { unitId: 'sho_yari_guard', count: 6 }],
    conquestGold: 1550, conquestXp: 820, connectedTo: ['dragonwatch', 'willowrest'],
  },
  {
    id: 'sunless_tomb', name: 'Sunken Vault', faction: 'neutral', initialOwner: 'neutral',
    tier: 'ruin', difficulty: 5, x: 0.72, y: 0.54, biome: 'desert',
    services: ['town_hall', 'blacksmith'], baseIncome: 380, rulerName: 'Silent Warden',
    description: 'Ancient vault between desert and bamboo mountains brimming with rune crystals.',
    garrisonComposition: [{ unitId: 'sun_guardian', count: 14 }, { unitId: 'sho_dragon_guard', count: 10 }, { unitId: 'sun_silent_blade', count: 8 }],
    conquestGold: 4200, conquestXp: 1950, connectedTo: ['sandgate', 'bamboo_shrine'], isHidden: false,
  },
  {
    id: 'frost_isle', name: 'Frozen Bastion', faction: 'northern', initialOwner: 'northern',
    tier: 'outpost', difficulty: 5, x: 0.41, y: 0.13, biome: 'snow',
    services: ['town_hall', 'barracks', 'blacksmith', 'arena'], baseIncome: 340, rulerName: 'Sigrid Ice-Eye',
    description: 'Icebound northern proving ground for the bravest warriors in the world.',
    garrisonComposition: [{ unitId: 'nor_huscarl', count: 12 }, { unitId: 'nor_wolf_berserker', count: 8 }, { unitId: 'nor_frostborn', count: 6 }],
    conquestGold: 3900, conquestXp: 1850, connectedTo: ['pinewatch', 'frostholm'], hasArena: true,
  },
];

export const SETTLEMENT_MAP: Record<string, SettlementDef> = Object.fromEntries(
  SETTLEMENTS.map((s) => [s.id, s])
);
