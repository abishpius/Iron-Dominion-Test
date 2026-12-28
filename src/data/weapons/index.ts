import { EquipmentItem, FactionId, ItemRarity, WeaponType } from '../types';

interface WeaponBlueprint {
  templateId: string;
  name: string;
  faction: FactionId;
  weaponType: WeaponType;
  rarity: ItemRarity;
  damage: number;
  attackSpeed: number;
  range: number;
  critChance: number;
  armorPen: number;
  isTwoHanded?: boolean;
  poisonDamage?: number;
  value: number;
  reqStr?: number;
  reqDex?: number;
  reqProf?: number;
  reqLevel?: number;
  maxRunes: number;
  visualColor: string;
  accentColor: string;
  description: string;
}

const W: WeaponBlueprint[] = [
  // One-handed swords (10)
  { templateId: 'wpn_iron_sword', name: 'Iron Shortsword', faction: 'neutral', weaponType: 'sword1h', rarity: 'common', damage: 14, attackSpeed: 1.0, range: 54, critChance: 0.06, armorPen: 0.05, value: 90, maxRunes: 1, visualColor: '#9aa3ad', accentColor: '#6b4f32', description: 'A dependable forged blade carried by footmen.' },
  { templateId: 'wpn_arming_sword', name: 'Aurellian Arming Sword', faction: 'aurellian', weaponType: 'sword1h', rarity: 'uncommon', damage: 22, attackSpeed: 1.02, range: 56, critChance: 0.08, armorPen: 0.08, value: 260, reqStr: 10, maxRunes: 1, visualColor: '#b7c2cc', accentColor: '#d4a63f', description: 'Balanced knightly steel forged in Highbrook.' },
  { templateId: 'wpn_scimitar', name: 'Oasis Scimitar', faction: 'sunfire', weaponType: 'sword1h', rarity: 'uncommon', damage: 21, attackSpeed: 1.15, range: 56, critChance: 0.12, armorPen: 0.08, value: 280, reqDex: 11, maxRunes: 1, visualColor: '#ccd1d6', accentColor: '#c46c22', description: 'Curved desert blade built for sweeping slashes.' },
  { templateId: 'wpn_republic_spatha', name: 'Republican Spatha', faction: 'merchant', weaponType: 'sword1h', rarity: 'rare', damage: 30, attackSpeed: 1.06, range: 58, critChance: 0.11, armorPen: 0.14, value: 640, reqStr: 12, reqProf: 15, maxRunes: 2, visualColor: '#c8d1d9', accentColor: '#2c6b5d', description: 'Officer sword prized by Grand Portus legionnaires.' },
  { templateId: 'wpn_sunfire_blade', name: 'Sunfire Shamshir', faction: 'sunfire', weaponType: 'sword1h', rarity: 'rare', damage: 32, attackSpeed: 1.2, range: 58, critChance: 0.15, armorPen: 0.12, poisonDamage: 4, value: 780, reqDex: 16, reqProf: 18, maxRunes: 2, visualColor: '#e8c468', accentColor: '#b85a14', description: 'Gilded curved sword tempered in desert oils.' },
  { templateId: 'wpn_silver_longsword', name: 'Silverkeep Longsword', faction: 'aurellian', weaponType: 'sword1h', rarity: 'epic', damage: 44, attackSpeed: 1.08, range: 60, critChance: 0.14, armorPen: 0.2, value: 1950, reqStr: 18, reqProf: 28, maxRunes: 2, visualColor: '#dce6ed', accentColor: '#294c8a', description: 'Master-forged silvered steel wielded by royal captains.' },
  { templateId: 'wpn_serpent_saber', name: 'Fang of the Crescent', faction: 'sunfire', weaponType: 'sword1h', rarity: 'legendary', damage: 64, attackSpeed: 1.26, range: 60, critChance: 0.22, armorPen: 0.24, poisonDamage: 12, value: 6200, reqDex: 24, reqLevel: 20, maxRunes: 3, visualColor: '#f5d26a', accentColor: '#22a362', description: 'Royal relic steeped in venomous desert alchemy.' },
  { templateId: 'wpn_dawn_blade', name: 'Dawnbreaker Blade', faction: 'aurellian', weaponType: 'sword1h', rarity: 'legendary', damage: 66, attackSpeed: 1.12, range: 62, critChance: 0.2, armorPen: 0.28, value: 6800, reqStr: 25, reqLevel: 22, maxRunes: 3, visualColor: '#fff0c4', accentColor: '#244787', description: 'Crownspire heirloom carried by the Iron Monarch.' },

  // Two-handed swords (6)
  { templateId: 'wpn_claymore', name: 'Iron Claymore', faction: 'neutral', weaponType: 'sword2h', rarity: 'common', damage: 24, attackSpeed: 0.78, range: 68, critChance: 0.08, armorPen: 0.14, isTwoHanded: true, value: 165, reqStr: 12, maxRunes: 1, visualColor: '#8d969e', accentColor: '#5c4228', description: 'A heavy two-handed sword for cleaving infantry.' },
  { templateId: 'wpn_crusader_greatsword', name: 'Crusader Greatsword', faction: 'aurellian', weaponType: 'sword2h', rarity: 'uncommon', damage: 34, attackSpeed: 0.8, range: 72, critChance: 0.1, armorPen: 0.18, isTwoHanded: true, value: 420, reqStr: 15, maxRunes: 1, visualColor: '#bcc7d1', accentColor: '#9e2b22', description: 'Tempered blade favored by Dominion Crusaders.' },
  { templateId: 'wpn_flamberge', name: 'Mercenary Flamberge', faction: 'merchant', weaponType: 'sword2h', rarity: 'rare', damage: 46, attackSpeed: 0.84, range: 76, critChance: 0.13, armorPen: 0.22, isTwoHanded: true, value: 980, reqStr: 18, reqProf: 18, maxRunes: 2, visualColor: '#ced6de', accentColor: '#c99b2e', description: 'Wave-edged greatsword that tears apart pike walls.' },
  { templateId: 'wpn_bastion_zweihander', name: 'Bastion Zweihander', faction: 'merchant', weaponType: 'sword2h', rarity: 'epic', damage: 64, attackSpeed: 0.86, range: 80, critChance: 0.16, armorPen: 0.28, isTwoHanded: true, value: 2600, reqStr: 22, reqProf: 30, maxRunes: 2, visualColor: '#e0e6eb', accentColor: '#2c6b5d', description: 'Ceremonial warblade carried by the Golden Company.' },
  { templateId: 'wpn_monarch_greatsword', name: 'Sovereign Greatsword', faction: 'aurellian', weaponType: 'sword2h', rarity: 'legendary', damage: 92, attackSpeed: 0.9, range: 84, critChance: 0.22, armorPen: 0.36, isTwoHanded: true, value: 7800, reqStr: 28, reqLevel: 25, maxRunes: 3, visualColor: '#fff2cc', accentColor: '#1f3a6b', description: 'Legend says it shattered the gates of Stonewatch.' },

  // Katanas (6)
  { templateId: 'wpn_ronin_katana', name: 'Iron Katana', faction: 'shogunate', weaponType: 'katana', rarity: 'common', damage: 17, attackSpeed: 1.14, range: 58, critChance: 0.14, armorPen: 0.1, value: 140, reqDex: 10, maxRunes: 1, visualColor: '#bac4cc', accentColor: '#7a2020', description: 'A swift single-edged sword of eastern make.' },
  { templateId: 'wpn_mizuhara_katana', name: 'Mizuhara Blade', faction: 'shogunate', weaponType: 'katana', rarity: 'uncommon', damage: 25, attackSpeed: 1.2, range: 60, critChance: 0.18, armorPen: 0.14, value: 360, reqDex: 14, maxRunes: 1, visualColor: '#d0dae3', accentColor: '#912323', description: 'Folded steel forged in the misty eastern valleys.' },
  { templateId: 'wpn_lotus_katana', name: 'Red Lotus Katana', faction: 'shogunate', weaponType: 'katana', rarity: 'rare', damage: 37, attackSpeed: 1.26, range: 62, critChance: 0.23, armorPen: 0.2, value: 920, reqDex: 18, reqProf: 20, maxRunes: 2, visualColor: '#e0e8ef', accentColor: '#b52424', description: 'Razor-sharp duelists blade soaked in lacquer.' },
  { templateId: 'wpn_dragon_odachi', name: 'Dragonwatch Odachi', faction: 'shogunate', weaponType: 'katana', rarity: 'epic', damage: 54, attackSpeed: 1.12, range: 72, critChance: 0.26, armorPen: 0.26, isTwoHanded: true, value: 2450, reqDex: 22, reqProf: 32, maxRunes: 2, visualColor: '#edf3f7', accentColor: '#3f7a58', description: 'Elongated battlefield katana capable of sweeping arcs.' },
  { templateId: 'wpn_crimson_muramasa', name: 'Crimson Whisper', faction: 'shogunate', weaponType: 'katana', rarity: 'legendary', damage: 76, attackSpeed: 1.38, range: 64, critChance: 0.34, armorPen: 0.34, value: 7600, reqDex: 28, reqLevel: 24, maxRunes: 3, visualColor: '#ffd4cc', accentColor: '#9e1919', description: 'The famed blade of Kaito Kuroda, the Crimson Blade.' },

  // Axes & Great Axes (8)
  { templateId: 'wpn_hand_axe', name: 'Woodsman Axe', faction: 'northern', weaponType: 'axe', rarity: 'common', damage: 16, attackSpeed: 0.92, range: 48, critChance: 0.08, armorPen: 0.14, value: 85, maxRunes: 1, visualColor: '#8d969c', accentColor: '#694a2e', description: 'Sturdy bearded axe useful against wooden shields.' },
  { templateId: 'wpn_fjord_axe', name: 'Ironfjord Waraxe', faction: 'northern', weaponType: 'axe', rarity: 'uncommon', damage: 25, attackSpeed: 0.94, range: 50, critChance: 0.1, armorPen: 0.2, value: 290, reqStr: 12, maxRunes: 1, visualColor: '#a8b4bd', accentColor: '#3d6b80', description: 'Heavy biting head designed for northern shield-walls.' },
  { templateId: 'wpn_huscarl_axe', name: 'Huscarl Battleaxe', faction: 'northern', weaponType: 'axe', rarity: 'rare', damage: 36, attackSpeed: 0.96, range: 52, critChance: 0.12, armorPen: 0.26, value: 740, reqStr: 16, reqProf: 16, maxRunes: 2, visualColor: '#c3d1d9', accentColor: '#b0482b', description: 'Balanced waraxe carried by Winterhold veterans.' },
  { templateId: 'wpn_frost_axe', name: 'Frostbite Cleaver', faction: 'northern', weaponType: 'axe', rarity: 'epic', damage: 49, attackSpeed: 1.0, range: 54, critChance: 0.16, armorPen: 0.3, value: 2150, reqStr: 21, reqProf: 28, maxRunes: 2, visualColor: '#cce8f5', accentColor: '#2c5b75', description: 'Cold-forged iron etched with northern runes.' },
  { templateId: 'wpn_greataxe_iron', name: 'Northern Greataxe', faction: 'northern', weaponType: 'greataxe', rarity: 'uncommon', damage: 36, attackSpeed: 0.78, range: 66, critChance: 0.12, armorPen: 0.28, isTwoHanded: true, value: 390, reqStr: 16, maxRunes: 1, visualColor: '#9eaab3', accentColor: '#694a2e', description: 'Broad Dane-style axe that splits armor.' },
  { templateId: 'wpn_berserker_axe', name: 'Wolfclaw Greataxe', faction: 'northern', weaponType: 'greataxe', rarity: 'rare', damage: 52, attackSpeed: 0.84, range: 70, critChance: 0.15, armorPen: 0.34, isTwoHanded: true, value: 1120, reqStr: 20, reqProf: 22, maxRunes: 2, visualColor: '#bfc9d1', accentColor: '#b03020', description: 'Cruel two-handed cleaver soaked in battle stories.' },
  { templateId: 'wpn_winter_cleaver', name: 'Fang of the White Wolf', faction: 'northern', weaponType: 'greataxe', rarity: 'legendary', damage: 96, attackSpeed: 0.92, range: 74, critChance: 0.24, armorPen: 0.44, isTwoHanded: true, value: 7900, reqStr: 28, reqLevel: 25, maxRunes: 3, visualColor: '#e3f2fa', accentColor: '#b03020', description: 'Mythic great axe of Bjorn Skallagrim.' },

  // Maces (4)
  { templateId: 'wpn_flanged_mace', name: 'Iron Mace', faction: 'neutral', weaponType: 'mace', rarity: 'common', damage: 15, attackSpeed: 0.92, range: 48, critChance: 0.06, armorPen: 0.24, value: 110, maxRunes: 1, visualColor: '#7e868c', accentColor: '#5c4228', description: 'Crushing flanged steel effective against plate armor.' },
  { templateId: 'wpn_morningstar', name: 'Dominion Morningstar', faction: 'aurellian', weaponType: 'mace', rarity: 'uncommon', damage: 24, attackSpeed: 0.9, range: 52, critChance: 0.08, armorPen: 0.32, value: 320, reqStr: 13, maxRunes: 1, visualColor: '#98a1a8', accentColor: '#d9b55f', description: 'Spiked mace built to shatter helms.' },
  { templateId: 'wpn_warhammer', name: 'Silver War Hammer', faction: 'aurellian', weaponType: 'mace', rarity: 'rare', damage: 38, attackSpeed: 0.88, range: 54, critChance: 0.12, armorPen: 0.42, value: 890, reqStr: 17, reqProf: 18, maxRunes: 2, visualColor: '#c9d1d6', accentColor: '#294c8a', description: 'Punishes even the heaviest fortified plate.' },
  { templateId: 'wpn_sun_mace', name: 'Gilded Judgment', faction: 'merchant', weaponType: 'mace', rarity: 'epic', damage: 52, attackSpeed: 0.94, range: 56, critChance: 0.15, armorPen: 0.48, value: 2300, reqStr: 21, reqProf: 28, maxRunes: 2, visualColor: '#f0ce6e', accentColor: '#2c6b5d', description: 'Ornate war-mace of the Bastion captains.' },

  // Spears & Polearms (7)
  { templateId: 'wpn_ash_spear', name: 'Ash Spear', faction: 'neutral', weaponType: 'spear', rarity: 'common', damage: 15, attackSpeed: 0.94, range: 72, critChance: 0.07, armorPen: 0.12, value: 80, maxRunes: 1, visualColor: '#9ea8b0', accentColor: '#805d3b', description: 'Long reach weapon ideal for holding off cavalry.' },
  { templateId: 'wpn_yari', name: 'Shogunate Yari', faction: 'shogunate', weaponType: 'spear', rarity: 'uncommon', damage: 24, attackSpeed: 1.0, range: 78, critChance: 0.1, armorPen: 0.16, value: 300, reqDex: 11, maxRunes: 1, visualColor: '#c2ccd4', accentColor: '#8c2222', description: 'Swift straight-bladed eastern spear.' },
  { templateId: 'wpn_halberd', name: 'Dominion Halberd', faction: 'aurellian', weaponType: 'polearm', rarity: 'rare', damage: 42, attackSpeed: 0.84, range: 86, critChance: 0.12, armorPen: 0.28, isTwoHanded: true, value: 880, reqStr: 16, reqProf: 16, maxRunes: 2, visualColor: '#b7c2cc', accentColor: '#294c8a', description: 'Combines spear reach with axe penetration.' },
  { templateId: 'wpn_naginata', name: 'Dragon Naginata', faction: 'shogunate', weaponType: 'polearm', rarity: 'epic', damage: 56, attackSpeed: 0.96, range: 88, critChance: 0.18, armorPen: 0.3, isTwoHanded: true, value: 2400, reqDex: 18, reqProf: 26, maxRunes: 2, visualColor: '#dce6ed', accentColor: '#2b5e42', description: 'Curved poleblade swept in wide defensive arcs.' },
  { templateId: 'wpn_civic_pike', name: 'Republican War Pike', faction: 'merchant', weaponType: 'polearm', rarity: 'uncommon', damage: 28, attackSpeed: 0.82, range: 94, critChance: 0.08, armorPen: 0.22, isTwoHanded: true, value: 370, reqStr: 12, maxRunes: 1, visualColor: '#aeb8bf', accentColor: '#2c6b5d', description: 'Extra-long pike built to halt any charge.' },
  { templateId: 'wpn_marshal_halberd', name: 'Grand Marshal Partisan', faction: 'merchant', weaponType: 'polearm', rarity: 'legendary', damage: 82, attackSpeed: 0.98, range: 92, critChance: 0.22, armorPen: 0.38, isTwoHanded: true, value: 7200, reqStr: 22, reqLevel: 22, maxRunes: 3, visualColor: '#f5d77f', accentColor: '#1f594c', description: 'Command polearm of Lorenzo Bellini.' },

  // Daggers & Dual Blades (7)
  { templateId: 'wpn_dagger', name: 'Steel Dagger', faction: 'neutral', weaponType: 'dagger', rarity: 'common', damage: 11, attackSpeed: 1.4, range: 40, critChance: 0.16, armorPen: 0.12, value: 75, maxRunes: 1, visualColor: '#a6b0b8', accentColor: '#524030', description: 'Quick stabbing blade for nimble fighters.' },
  { templateId: 'wpn_tanto', name: 'Shadow Tanto', faction: 'shogunate', weaponType: 'dagger', rarity: 'uncommon', damage: 19, attackSpeed: 1.5, range: 42, critChance: 0.22, armorPen: 0.18, value: 310, reqDex: 14, maxRunes: 1, visualColor: '#4e545c', accentColor: '#8c2222', description: 'Blackened assassin dagger crafted for silence.' },
  { templateId: 'wpn_viper_dagger', name: 'Viper Kris', faction: 'sunfire', weaponType: 'dagger', rarity: 'rare', damage: 28, attackSpeed: 1.55, range: 44, critChance: 0.26, armorPen: 0.24, poisonDamage: 7, value: 820, reqDex: 18, reqProf: 18, maxRunes: 2, visualColor: '#7eb865', accentColor: '#c46c22', description: 'Wavy venomous blade dripping desert toxins.' },
  { templateId: 'wpn_dual_scimitars', name: 'Twin Desert Blades', faction: 'sunfire', weaponType: 'dual_blades', rarity: 'uncommon', damage: 22, attackSpeed: 1.48, range: 48, critChance: 0.2, armorPen: 0.15, value: 380, reqDex: 15, maxRunes: 1, visualColor: '#c9d1d6', accentColor: '#d17526', description: 'Paired curved blades built for rapid flurries.' },
  { templateId: 'wpn_dual_kodachi', name: 'Twin Nightblades', faction: 'shogunate', weaponType: 'dual_blades', rarity: 'rare', damage: 34, attackSpeed: 1.58, range: 50, critChance: 0.28, armorPen: 0.22, value: 1050, reqDex: 20, reqProf: 22, maxRunes: 2, visualColor: '#2d3238', accentColor: '#b52424', description: 'Deadly paired blades favored by shadow clans.' },
  { templateId: 'wpn_mirage_twins', name: 'Mirage Fangs', faction: 'sunfire', weaponType: 'dual_blades', rarity: 'epic', damage: 46, attackSpeed: 1.65, range: 52, critChance: 0.32, armorPen: 0.26, poisonDamage: 10, value: 2700, reqDex: 24, reqProf: 30, maxRunes: 2, visualColor: '#f5d26a', accentColor: '#1f7a68', description: 'Paired scimitars forged with enchanted amber steel.' },

  // Bows (6)
  { templateId: 'wpn_shortbow', name: 'Hunting Shortbow', faction: 'neutral', weaponType: 'bow', rarity: 'common', damage: 14, attackSpeed: 0.85, range: 360, critChance: 0.08, armorPen: 0.08, isTwoHanded: true, value: 95, maxRunes: 1, visualColor: '#8c6239', accentColor: '#4f3820', description: 'Light wooden bow suited for skirmishing.' },
  { templateId: 'wpn_steppe_bow', name: 'Composite Horse Bow', faction: 'steppe', weaponType: 'bow', rarity: 'uncommon', damage: 22, attackSpeed: 0.96, range: 400, critChance: 0.14, armorPen: 0.14, isTwoHanded: true, value: 320, reqDex: 12, maxRunes: 1, visualColor: '#b07b22', accentColor: '#362a1d', description: 'Recurve horn bow tuned for mounted firing.' },
  { templateId: 'wpn_yumi_bow', name: 'Great Yumi Bow', faction: 'shogunate', weaponType: 'bow', rarity: 'rare', damage: 32, attackSpeed: 1.05, range: 460, critChance: 0.2, armorPen: 0.2, isTwoHanded: true, value: 860, reqDex: 17, reqProf: 18, maxRunes: 2, visualColor: '#7a2222', accentColor: '#e2c992', description: 'Asymmetrical eastern bow with uncanny accuracy.' },
  { templateId: 'wpn_falcon_bow', name: 'Skyhold Recurve', faction: 'steppe', weaponType: 'bow', rarity: 'epic', damage: 46, attackSpeed: 1.15, range: 470, critChance: 0.24, armorPen: 0.28, isTwoHanded: true, value: 2300, reqDex: 22, reqProf: 28, maxRunes: 2, visualColor: '#e0b03b', accentColor: '#362615', description: 'Royal steppe bow built to pierce iron mail.' },
  { templateId: 'wpn_storm_bow', name: 'Bow of the Storm Khan', faction: 'steppe', weaponType: 'bow', rarity: 'legendary', damage: 68, attackSpeed: 1.25, range: 500, critChance: 0.3, armorPen: 0.36, isTwoHanded: true, value: 7400, reqDex: 26, reqLevel: 24, maxRunes: 3, visualColor: '#ffd96e', accentColor: '#1f7a68', description: 'Arrows loosed from it sing like steppe thunder.' },

  // Crossbows (5)
  { templateId: 'wpn_light_crossbow', name: 'Light Crossbow', faction: 'merchant', weaponType: 'crossbow', rarity: 'common', damage: 22, attackSpeed: 0.54, range: 390, critChance: 0.09, armorPen: 0.25, isTwoHanded: true, value: 140, maxRunes: 1, visualColor: '#785a3a', accentColor: '#8d969e', description: 'Mechanical bow that trades speed for punch.' },
  { templateId: 'wpn_heavy_crossbow', name: 'Dominion Crossbow', faction: 'aurellian', weaponType: 'crossbow', rarity: 'uncommon', damage: 32, attackSpeed: 0.56, range: 420, critChance: 0.12, armorPen: 0.34, isTwoHanded: true, value: 390, reqStr: 10, maxRunes: 1, visualColor: '#5c4630', accentColor: '#294c8a', description: 'Steel-prod crossbow favored by castle garrisons.' },
  { templateId: 'wpn_arbalest', name: 'Republican Arbalest', faction: 'merchant', weaponType: 'crossbow', rarity: 'rare', damage: 46, attackSpeed: 0.6, range: 460, critChance: 0.16, armorPen: 0.44, isTwoHanded: true, value: 990, reqDex: 14, reqProf: 18, maxRunes: 2, visualColor: '#2c6b5d', accentColor: '#e6c565', description: 'Windlass siege bow capable of piercing plate.' },
  { templateId: 'wpn_gilded_arbalest', name: 'Bastion Siegebow', faction: 'merchant', weaponType: 'crossbow', rarity: 'epic', damage: 64, attackSpeed: 0.66, range: 490, critChance: 0.22, armorPen: 0.52, isTwoHanded: true, value: 2700, reqDex: 18, reqProf: 28, maxRunes: 2, visualColor: '#c99b2e', accentColor: '#1f594c', description: 'Masterwork arbalest prized by sharpshooters.' },

  // Throwing & Lances (6)
  { templateId: 'wpn_throwing_axes', name: 'Northern Throwing Axes', faction: 'northern', weaponType: 'throwing', rarity: 'uncommon', damage: 22, attackSpeed: 0.85, range: 280, critChance: 0.12, armorPen: 0.22, value: 250, reqStr: 11, maxRunes: 1, visualColor: '#9aa5ad', accentColor: '#b0482b', description: 'Balanced axes hurled straight into shield walls.' },
  { templateId: 'wpn_javelins', name: 'Sunfire Javelins', faction: 'sunfire', weaponType: 'throwing', rarity: 'rare', damage: 30, attackSpeed: 0.92, range: 310, critChance: 0.15, armorPen: 0.28, poisonDamage: 5, value: 680, reqDex: 14, maxRunes: 2, visualColor: '#c46c22', accentColor: '#f2d072', description: 'Light barbed spears coated with desert resin.' },
  { templateId: 'wpn_wood_lance', name: 'Squire Lance', faction: 'aurellian', weaponType: 'lance', rarity: 'common', damage: 20, attackSpeed: 0.8, range: 76, critChance: 0.08, armorPen: 0.18, value: 130, maxRunes: 1, visualColor: '#8f6b44', accentColor: '#294c8a', description: 'Training lance made for early cavalry charges.' },
  { templateId: 'wpn_khan_lance', name: "Steppe War Lance", faction: 'steppe', weaponType: 'lance', rarity: 'rare', damage: 42, attackSpeed: 0.88, range: 82, critChance: 0.15, armorPen: 0.28, value: 940, reqStr: 15, reqProf: 16, maxRunes: 2, visualColor: '#d1982e', accentColor: '#362615', description: 'Lightweight iron-tipped lance designed for speed.' },
  { templateId: 'wpn_royal_lance', name: 'Crownspire Heavy Lance', faction: 'aurellian', weaponType: 'lance', rarity: 'epic', damage: 60, attackSpeed: 0.86, range: 86, critChance: 0.2, armorPen: 0.36, value: 2550, reqStr: 20, reqProf: 26, maxRunes: 2, visualColor: '#dce6ed', accentColor: '#e5bc55', description: 'Tourney-tested steel lance capable of routing lines.' },
];

export const WEAPON_TEMPLATES: Record<string, EquipmentItem> = Object.fromEntries(
  W.map((w) => [
    w.templateId,
    {
      id: w.templateId,
      templateId: w.templateId,
      name: w.name,
      slot: 'primaryWeapon',
      category: 'weapon',
      rarity: w.rarity,
      faction: w.faction,
      weaponType: w.weaponType,
      isTwoHanded: w.isTwoHanded,
      damage: w.damage,
      attackSpeed: w.attackSpeed,
      range: w.range,
      critChance: w.critChance,
      armorPen: w.armorPen,
      poisonDamage: w.poisonDamage,
      requirements:
        w.reqStr || w.reqDex || w.reqProf || w.reqLevel
          ? {
              level: w.reqLevel,
              attributes: {
                ...(w.reqStr ? { strength: w.reqStr } : {}),
                ...(w.reqDex ? { dexterity: w.reqDex } : {}),
              },
              weaponProf: w.reqProf ? { [w.weaponType]: w.reqProf } : undefined,
            }
          : undefined,
      value: w.value,
      refinement: 0,
      runes: [],
      maxRunes: w.maxRunes,
      description: w.description,
      visualColor: w.visualColor,
      accentColor: w.accentColor,
      iconKey: w.weaponType,
    } satisfies EquipmentItem,
  ])
);

export const WEAPON_LIST = Object.values(WEAPON_TEMPLATES);
