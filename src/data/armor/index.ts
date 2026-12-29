import { ArmorWeight, EquipmentItem, EquipmentSlot, FactionId, ItemRarity } from '../types';

interface GearBlueprint {
  templateId: string;
  name: string;
  slot: EquipmentSlot;
  category: 'shield' | 'armor' | 'accessory' | 'mount';
  rarity: ItemRarity;
  faction: FactionId;
  armorWeight?: ArmorWeight;
  isShield?: boolean;
  armor?: number;
  blockChance?: number;
  maxHpBonus?: number;
  maxEnergyBonus?: number;
  staminaBonus?: number;
  moveSpeedMod?: number;
  critChance?: number;
  mountSpeed?: number;
  mountHpBonus?: number;
  attrBonus?: Partial<Record<'strength' | 'dexterity' | 'constitution' | 'spirit' | 'leadership', number>>;
  reqStr?: number;
  reqDex?: number;
  reqLevel?: number;
  value: number;
  maxRunes: number;
  visualColor: string;
  accentColor: string;
  iconKey: string;
  description: string;
}

const G: GearBlueprint[] = [
  // Shields (9)
  { templateId: 'shd_wood_round', name: 'Wooden Round Shield', slot: 'offHand', category: 'shield', rarity: 'common', faction: 'neutral', isShield: true, armor: 8, blockChance: 0.16, value: 65, maxRunes: 1, visualColor: '#7a5a3a', accentColor: '#8d969e', iconKey: 'shield', description: 'Iron-rimmed timber shield against light blows.' },
  { templateId: 'shd_kite', name: 'Dominion Kite Shield', slot: 'offHand', category: 'shield', rarity: 'uncommon', faction: 'aurellian', isShield: true, armor: 16, blockChance: 0.24, reqStr: 9, value: 210, maxRunes: 1, visualColor: '#294c8a', accentColor: '#d9b55f', iconKey: 'shield', description: 'Heraldic heater shield forged for infantry lines.' },
  { templateId: 'shd_northern_round', name: 'Ironfjord Roundshield', slot: 'offHand', category: 'shield', rarity: 'uncommon', faction: 'northern', isShield: true, armor: 15, blockChance: 0.22, reqStr: 10, value: 220, maxRunes: 1, visualColor: '#3d6b80', accentColor: '#d9e3e8', iconKey: 'shield', description: 'Reinforced linden-wood shield bossed with iron.' },
  { templateId: 'shd_buckler', name: 'Dueling Buckler', slot: 'offHand', category: 'shield', rarity: 'uncommon', faction: 'merchant', isShield: true, armor: 10, blockChance: 0.2, moveSpeedMod: 4, reqDex: 10, value: 240, maxRunes: 1, visualColor: '#98a3ab', accentColor: '#2c6b5d', iconKey: 'shield', description: 'Small steel parry shield favored by sellswords.' },
  { templateId: 'shd_tower', name: 'Iron Guard Pavise', slot: 'offHand', category: 'shield', rarity: 'rare', faction: 'aurellian', isShield: true, armor: 28, blockChance: 0.34, moveSpeedMod: -8, reqStr: 14, value: 640, maxRunes: 2, visualColor: '#1f3a6b', accentColor: '#e5bc55', iconKey: 'shield', description: 'Tall steel-banded tower shield blocking arrows.' },
  { templateId: 'shd_sunfire_aegis', name: 'Sunfire Brass Shield', slot: 'offHand', category: 'shield', rarity: 'rare', faction: 'sunfire', isShield: true, armor: 22, blockChance: 0.3, reqDex: 12, value: 680, maxRunes: 2, visualColor: '#c46c22', accentColor: '#f2d072', iconKey: 'shield', description: 'Lightweight hammered brass shield of the oasis.' },
  { templateId: 'shd_legion_scutum', name: 'Republican Scutum', slot: 'offHand', category: 'shield', rarity: 'epic', faction: 'merchant', isShield: true, armor: 36, blockChance: 0.38, moveSpeedMod: -6, reqStr: 16, value: 1850, maxRunes: 2, visualColor: '#205247', accentColor: '#f0ce6e', iconKey: 'shield', description: 'Curved legionnaire shield built for spear walls.' },
  { templateId: 'shd_sovereign', name: 'Aegis of Crownspire', slot: 'offHand', category: 'shield', rarity: 'legendary', faction: 'aurellian', isShield: true, armor: 48, blockChance: 0.44, maxHpBonus: 80, reqStr: 20, reqLevel: 18, value: 5900, maxRunes: 3, visualColor: '#f5e6c0', accentColor: '#294c8a', iconKey: 'shield', description: 'Royal shield emblazoned with the golden lion.' },

  // Helmets (10)
  { templateId: 'hlm_leather_cap', name: 'Leather Cap', slot: 'helmet', category: 'armor', rarity: 'common', faction: 'neutral', armorWeight: 'light', armor: 6, value: 55, maxRunes: 1, visualColor: '#694e36', accentColor: '#8c6f52', iconKey: 'helmet', description: 'Simple stitched cap for recruits.' },
  { templateId: 'hlm_kettle', name: 'Iron Kettle Helm', slot: 'helmet', category: 'armor', rarity: 'common', faction: 'aurellian', armorWeight: 'medium', armor: 12, value: 120, maxRunes: 1, visualColor: '#8f99a1', accentColor: '#5c4630', iconKey: 'helmet', description: 'Broad-brimmed steel helm guarding against arrows.' },
  { templateId: 'hlm_kabuto', name: 'Samurai Kabuto', slot: 'helmet', category: 'armor', rarity: 'rare', faction: 'shogunate', armorWeight: 'medium', armor: 22, critChance: 0.04, attrBonus: { dexterity: 2 }, reqDex: 12, value: 650, maxRunes: 2, visualColor: '#8c2222', accentColor: '#e5be5c', iconKey: 'helmet', description: 'Lacquered crest helm of eastern nobility.' },
  { templateId: 'hlm_horned', name: 'Northern Jarl Helm', slot: 'helmet', category: 'armor', rarity: 'rare', faction: 'northern', armorWeight: 'heavy', armor: 28, maxHpBonus: 35, attrBonus: { strength: 2 }, reqStr: 14, value: 690, maxRunes: 2, visualColor: '#3d6b80', accentColor: '#d9e3e8', iconKey: 'helmet', description: 'Fur-lined steel helm forged in Ironfjord.' },
  { templateId: 'hlm_turban_helm', name: 'Sunfire Turban Helm', slot: 'helmet', category: 'armor', rarity: 'uncommon', faction: 'sunfire', armorWeight: 'light', armor: 14, attrBonus: { spirit: 2, dexterity: 1 }, value: 310, maxRunes: 1, visualColor: '#c46c22', accentColor: '#f2d072', iconKey: 'helmet', description: 'Silk-wrapped gilded steel protecting against sun and blade.' },
  { templateId: 'hlm_morion', name: 'Republican Morion', slot: 'helmet', category: 'armor', rarity: 'uncommon', faction: 'merchant', armorWeight: 'medium', armor: 17, attrBonus: { leadership: 1 }, value: 340, maxRunes: 1, visualColor: '#b3bdc4', accentColor: '#2c6b5d', iconKey: 'helmet', description: 'Plumed coastal steel helm of civic captains.' },
  { templateId: 'hlm_greathelm', name: 'Knight Greathelm', slot: 'helmet', category: 'armor', rarity: 'epic', faction: 'aurellian', armorWeight: 'heavy', armor: 38, maxHpBonus: 55, attrBonus: { constitution: 3 }, reqStr: 16, value: 1850, maxRunes: 2, visualColor: '#cdd6de', accentColor: '#d9b55f', iconKey: 'helmet', description: 'Full-face steel helm worn by Royal Knights.' },
  { templateId: 'hlm_steppe_crown', name: 'Golden Khan Helm', slot: 'helmet', category: 'armor', rarity: 'epic', faction: 'steppe', armorWeight: 'medium', armor: 30, attrBonus: { leadership: 4, dexterity: 2 }, reqLevel: 12, value: 2100, maxRunes: 2, visualColor: '#e0b03b', accentColor: '#362717', iconKey: 'helmet', description: 'Plumed steppe war-helm symbolizing khagan authority.' },
  { templateId: 'hlm_crownspire', name: 'Crown of the Dominion', slot: 'helmet', category: 'armor', rarity: 'legendary', faction: 'aurellian', armorWeight: 'heavy', armor: 46, maxHpBonus: 95, attrBonus: { leadership: 5, strength: 3, constitution: 3 }, reqLevel: 20, value: 6500, maxRunes: 3, visualColor: '#f5d77f', accentColor: '#294c8a', iconKey: 'helmet', description: 'Battle-crown worn by rulers of the continent.' },

  // Chest Armor (14)
  { templateId: 'arm_tunic', name: 'Padded Gambeson', slot: 'chest', category: 'armor', rarity: 'common', faction: 'neutral', armorWeight: 'light', armor: 10, value: 75, maxRunes: 1, visualColor: '#7a6349', accentColor: '#52402d', iconKey: 'chest', description: 'Quilted cloth armor worn by village militias.' },
  { templateId: 'arm_leather', name: 'Studded Leather Brigandine', slot: 'chest', category: 'armor', rarity: 'common', faction: 'neutral', armorWeight: 'light', armor: 16, moveSpeedMod: 4, value: 145, maxRunes: 1, visualColor: '#5e432b', accentColor: '#8d969e', iconKey: 'chest', description: 'Flexible cured hide reinforced with iron rivets.' },
  { templateId: 'arm_chainmail', name: 'Dominion Chainmail', slot: 'chest', category: 'armor', rarity: 'uncommon', faction: 'aurellian', armorWeight: 'medium', armor: 28, moveSpeedMod: -4, reqStr: 9, value: 340, maxRunes: 1, visualColor: '#98a3ad', accentColor: '#294c8a', iconKey: 'chest', description: 'Interlocked steel rings over a blue surcoat.' },
  { templateId: 'arm_shinobi_garb', name: 'Shadow Silks', slot: 'chest', category: 'armor', rarity: 'uncommon', faction: 'shogunate', armorWeight: 'light', armor: 20, moveSpeedMod: 14, critChance: 0.06, attrBonus: { dexterity: 3 }, value: 420, maxRunes: 1, visualColor: '#25272b', accentColor: '#8c2222', iconKey: 'chest', description: 'Whisper-quiet eastern weave tuned for evasion.' },
  { templateId: 'arm_lamellar', name: 'Steppe Lamellar', slot: 'chest', category: 'armor', rarity: 'uncommon', faction: 'steppe', armorWeight: 'medium', armor: 26, moveSpeedMod: 4, attrBonus: { dexterity: 2, leadership: 1 }, value: 380, maxRunes: 1, visualColor: '#b07b22', accentColor: '#3d3020', iconKey: 'chest', description: 'Laced bronze scales that move smoothly in the saddle.' },
  { templateId: 'arm_fur_mail', name: 'Northern Wolfmail', slot: 'chest', category: 'armor', rarity: 'uncommon', faction: 'northern', armorWeight: 'medium', armor: 30, maxHpBonus: 35, attrBonus: { constitution: 2 }, reqStr: 11, value: 410, maxRunes: 1, visualColor: '#3d6b80', accentColor: '#d9d0be', iconKey: 'chest', description: 'Heavy iron rings layered with thick winter pelts.' },
  { templateId: 'arm_silk_caftan', name: 'Sunfire Dervish Coat', slot: 'chest', category: 'armor', rarity: 'rare', faction: 'sunfire', armorWeight: 'light', armor: 28, moveSpeedMod: 12, attrBonus: { dexterity: 3, spirit: 3 }, value: 890, maxRunes: 2, visualColor: '#c46c22', accentColor: '#f2d072', iconKey: 'chest', description: 'Layered desert silk concealing light mail scales.' },
  { templateId: 'arm_republic_cuirass', name: 'Republican Breastplate', slot: 'chest', category: 'armor', rarity: 'rare', faction: 'merchant', armorWeight: 'medium', armor: 40, attrBonus: { leadership: 3 }, reqStr: 13, value: 980, maxRunes: 2, visualColor: '#2c6b5d', accentColor: '#e6c565', iconKey: 'chest', description: 'Polished coastal steel fitted for officers.' },
  { templateId: 'arm_samurai_oyoroi', name: 'Imperial O-Yoroi', slot: 'chest', category: 'armor', rarity: 'epic', faction: 'shogunate', armorWeight: 'medium', armor: 52, critChance: 0.08, moveSpeedMod: 4, attrBonus: { dexterity: 4, strength: 2 }, reqDex: 16, value: 2450, maxRunes: 2, visualColor: '#912323', accentColor: '#e5be5c', iconKey: 'chest', description: 'Lacquered box armor of the Jade Throne elite.' },
  { templateId: 'arm_dominion_plate', name: 'Full Dominion Plate', slot: 'chest', category: 'armor', rarity: 'epic', faction: 'aurellian', armorWeight: 'heavy', armor: 68, maxHpBonus: 70, moveSpeedMod: -12, reqStr: 18, value: 2650, maxRunes: 2, visualColor: '#cfd8e0', accentColor: '#294c8a', iconKey: 'chest', description: 'Articulated steel harness built for shock combat.' },
  { templateId: 'arm_frostborn_plate', name: 'Frostborn Warplate', slot: 'chest', category: 'armor', rarity: 'legendary', faction: 'northern', armorWeight: 'heavy', armor: 84, maxHpBonus: 140, attrBonus: { strength: 4, constitution: 5 }, reqStr: 22, reqLevel: 20, value: 7200, maxRunes: 3, visualColor: '#2c5b75', accentColor: '#e8f1f5', iconKey: 'chest', description: 'Glacier-forged armor worn by Winterhold legends.' },
  { templateId: 'arm_golden_horde', name: 'Golden Horde Armor', slot: 'chest', category: 'armor', rarity: 'legendary', faction: 'steppe', armorWeight: 'medium', armor: 68, moveSpeedMod: 8, attrBonus: { leadership: 5, dexterity: 4 }, reqLevel: 20, value: 6900, maxRunes: 3, visualColor: '#e0b03b', accentColor: '#1f6b58', iconKey: 'chest', description: 'Gilded lamellar worn by the Storm Khan himself.' },

  // Gloves, Boots, Belts (12)
  { templateId: 'glv_leather', name: 'Leather Bracers', slot: 'gloves', category: 'armor', rarity: 'common', faction: 'neutral', armorWeight: 'light', armor: 4, value: 50, maxRunes: 1, visualColor: '#694e36', accentColor: '#8d969e', iconKey: 'gloves', description: 'Protects wrists during melee.' },
  { templateId: 'glv_iron', name: 'Iron Gauntlets', slot: 'gloves', category: 'armor', rarity: 'uncommon', faction: 'aurellian', armorWeight: 'heavy', armor: 10, attrBonus: { strength: 1 }, value: 210, maxRunes: 1, visualColor: '#9ea8b0', accentColor: '#d9b55f', iconKey: 'gloves', description: 'Articulated steel gauntlets.' },
  { templateId: 'glv_shadow', name: 'Shadow Handwraps', slot: 'gloves', category: 'armor', rarity: 'rare', faction: 'shogunate', armorWeight: 'light', armor: 8, critChance: 0.06, attrBonus: { dexterity: 3 }, value: 640, maxRunes: 1, visualColor: '#25272b', accentColor: '#8c2222', iconKey: 'gloves', description: 'Improves grip and critical precision.' },
  { templateId: 'glv_titan', name: 'Jarl Steel Gauntlets', slot: 'gloves', category: 'armor', rarity: 'epic', faction: 'northern', armorWeight: 'heavy', armor: 18, attrBonus: { strength: 4, constitution: 2 }, value: 1650, maxRunes: 2, visualColor: '#3d6b80', accentColor: '#dfe8ec', iconKey: 'gloves', description: 'Massive gauntlets forged for great-axe swings.' },
  { templateId: 'bts_leather', name: 'Traveler Boots', slot: 'boots', category: 'armor', rarity: 'common', faction: 'neutral', armorWeight: 'light', armor: 4, moveSpeedMod: 6, value: 55, maxRunes: 1, visualColor: '#61462e', accentColor: '#3d2c1d', iconKey: 'boots', description: 'Sturdy riding and marching boots.' },
  { templateId: 'bts_greaves', name: 'Steel Greaves', slot: 'boots', category: 'armor', rarity: 'uncommon', faction: 'aurellian', armorWeight: 'heavy', armor: 12, moveSpeedMod: 2, value: 230, maxRunes: 1, visualColor: '#a6b1ba', accentColor: '#294c8a', iconKey: 'boots', description: 'Shinguards suited for front-line infantry.' },
  { templateId: 'bts_windstep', name: 'Steppe Riding Boots', slot: 'boots', category: 'armor', rarity: 'rare', faction: 'steppe', armorWeight: 'light', armor: 10, moveSpeedMod: 18, attrBonus: { dexterity: 2 }, value: 680, maxRunes: 1, visualColor: '#b07b22', accentColor: '#487a6b', iconKey: 'boots', description: 'Featherlight boots made for swift skirmishing.' },
  { templateId: 'bts_royal', name: 'Gilded War Sabatons', slot: 'boots', category: 'armor', rarity: 'epic', faction: 'merchant', armorWeight: 'heavy', armor: 18, moveSpeedMod: 10, attrBonus: { leadership: 2, constitution: 2 }, value: 1750, maxRunes: 2, visualColor: '#c99b2e', accentColor: '#2c6b5d', iconKey: 'boots', description: 'Balanced gilded boots of Republican marshals.' },
  { templateId: 'blt_leather', name: 'Campaign Belt', slot: 'belt', category: 'armor', rarity: 'common', faction: 'neutral', armor: 3, staminaBonus: 12, value: 60, maxRunes: 1, visualColor: '#5c422a', accentColor: '#b08f56', iconKey: 'belt', description: 'Carries pouches and steel buckles.' },
  { templateId: 'blt_warlord', name: 'Warlord Girdle', slot: 'belt', category: 'armor', rarity: 'rare', faction: 'northern', armor: 10, maxHpBonus: 35, attrBonus: { strength: 2, constitution: 2 }, value: 720, maxRunes: 1, visualColor: '#5e3c24', accentColor: '#d4a346', iconKey: 'belt', description: 'Wide studded belt supporting heavy armor.' },
  { templateId: 'blt_marshal', name: 'Silk Sash of Command', slot: 'belt', category: 'armor', rarity: 'epic', faction: 'sunfire', armor: 12, maxEnergyBonus: 35, attrBonus: { spirit: 3, leadership: 4 }, value: 1900, maxRunes: 2, visualColor: '#c46c22', accentColor: '#f2d072', iconKey: 'belt', description: 'Worn by generals leading vast armies.' },

  // Amulets & Rings (9)
  { templateId: 'amu_iron_cross', name: 'Aurellian Medallion', slot: 'amulet', category: 'accessory', rarity: 'uncommon', faction: 'aurellian', maxHpBonus: 25, attrBonus: { constitution: 2 }, value: 280, maxRunes: 1, visualColor: '#d4a635', accentColor: '#294c8a', iconKey: 'amulet', description: 'Blessed emblem strengthening resolve.' },
  { templateId: 'amu_jade_lotus', name: 'Jade Lotus Pendant', slot: 'amulet', category: 'accessory', rarity: 'rare', faction: 'shogunate', maxEnergyBonus: 30, attrBonus: { spirit: 3, dexterity: 2 }, value: 780, maxRunes: 1, visualColor: '#3f7a58', accentColor: '#e2c992', iconKey: 'amulet', description: 'Calms the mind for deadly precision.' },
  { templateId: 'amu_commander', name: 'Seal of the Republic', slot: 'amulet', category: 'accessory', rarity: 'epic', faction: 'merchant', attrBonus: { leadership: 6, spirit: 2 }, value: 2200, maxRunes: 2, visualColor: '#e6c565', accentColor: '#2c6b5d', iconKey: 'amulet', description: 'Commands respect across every harbor and garrison.' },
  { templateId: 'amu_sunfire', name: 'Heart of the Oasis', slot: 'amulet', category: 'accessory', rarity: 'legendary', faction: 'sunfire', maxHpBonus: 80, maxEnergyBonus: 60, attrBonus: { spirit: 4, dexterity: 4, leadership: 3 }, value: 5800, maxRunes: 2, visualColor: '#f5b841', accentColor: '#1f7a68', iconKey: 'amulet', description: 'Radiant gem radiating desert vitality.' },
  { templateId: 'rng_iron_band', name: 'Soldier Signet', slot: 'ring1', category: 'accessory', rarity: 'common', faction: 'neutral', attrBonus: { strength: 1, constitution: 1 }, value: 120, maxRunes: 0, visualColor: '#8d969e', accentColor: '#5c4630', iconKey: 'ring', description: 'Simple stamped band of a veteran.' },
  { templateId: 'rng_wolf', name: 'Ring of the Wolf', slot: 'ring1', category: 'accessory', rarity: 'rare', faction: 'northern', attrBonus: { strength: 3 }, critChance: 0.04, value: 690, maxRunes: 0, visualColor: '#cfd8e0', accentColor: '#b03020', iconKey: 'ring', description: 'Carved silver ring favoring aggressive strikes.' },
  { templateId: 'rng_hawk', name: 'Hawkeye Band', slot: 'ring1', category: 'accessory', rarity: 'rare', faction: 'steppe', attrBonus: { dexterity: 3 }, critChance: 0.05, value: 710, maxRunes: 0, visualColor: '#d9a438', accentColor: '#487a6b', iconKey: 'ring', description: 'Sharpens sight and steady hands.' },
  { templateId: 'rng_guildmaster', name: 'Guildmaster Gold Ring', slot: 'ring1', category: 'accessory', rarity: 'epic', faction: 'merchant', attrBonus: { leadership: 5 }, value: 1850, maxRunes: 0, visualColor: '#f0ce6e', accentColor: '#2c6b5d', iconKey: 'ring', description: 'Opens coffers and expands command.' },
  { templateId: 'rng_bloodstone', name: 'Bloodstone Signet', slot: 'ring1', category: 'accessory', rarity: 'epic', faction: 'sunfire', maxHpBonus: 55, attrBonus: { constitution: 4, spirit: 2 }, value: 1950, maxRunes: 0, visualColor: '#9e2b22', accentColor: '#f2d072', iconKey: 'ring', description: 'Warm crimson stone pulsing with endurance.' },

  // Mounts (7)
  { templateId: 'mnt_sumpter', name: 'Riding Pony', slot: 'mount', category: 'mount', rarity: 'common', faction: 'neutral', mountSpeed: 68, mountHpBonus: 35, value: 240, maxRunes: 0, visualColor: '#7d5634', accentColor: '#3d2817', iconKey: 'mount', description: 'Dependable travel mount for young captains.' },
  { templateId: 'mnt_steppe_steed', name: 'Steppe Courser', slot: 'mount', category: 'mount', rarity: 'uncommon', faction: 'steppe', mountSpeed: 96, mountHpBonus: 55, value: 650, maxRunes: 0, visualColor: '#a67b4d', accentColor: '#b07b22', iconKey: 'mount', description: 'Nimble plains horse born to run all day.' },
  { templateId: 'mnt_desert_arabian', name: 'Sunfire Arabian', slot: 'mount', category: 'mount', rarity: 'rare', faction: 'sunfire', mountSpeed: 108, mountHpBonus: 70, attrBonus: { dexterity: 2 }, value: 1450, maxRunes: 0, visualColor: '#f2e8d5', accentColor: '#c46c22', iconKey: 'mount', description: 'Blazingly fast purebred oasis charger.' },
  { templateId: 'mnt_destrier', name: 'Dominion Destrier', slot: 'mount', category: 'mount', rarity: 'rare', faction: 'aurellian', mountSpeed: 88, mountHpBonus: 130, armor: 16, attrBonus: { strength: 2 }, value: 1600, maxRunes: 0, visualColor: '#453b34', accentColor: '#294c8a', iconKey: 'mount', description: 'Heavy barded warhorse built to shatter lines.' },
  { templateId: 'mnt_storm_horse', name: 'Khanate War Steed', slot: 'mount', category: 'mount', rarity: 'epic', faction: 'steppe', mountSpeed: 122, mountHpBonus: 120, armor: 18, attrBonus: { leadership: 3, dexterity: 2 }, value: 3200, maxRunes: 0, visualColor: '#8c5328', accentColor: '#e0b03b', iconKey: 'mount', description: 'Unmatched speed combined with iron barding.' },
  { templateId: 'mnt_royal_charger', name: 'Crownspire Royal Charger', slot: 'mount', category: 'mount', rarity: 'legendary', faction: 'aurellian', mountSpeed: 118, mountHpBonus: 200, armor: 30, attrBonus: { strength: 3, leadership: 4 }, value: 6800, maxRunes: 0, visualColor: '#f0ece1', accentColor: '#e5bc55', iconKey: 'mount', description: 'Armored white stallion of sovereign monarchs.' },
];

export const GEAR_TEMPLATES: Record<string, EquipmentItem> = Object.fromEntries(
  G.map((g) => [
    g.templateId,
    {
      id: g.templateId,
      templateId: g.templateId,
      name: g.name,
      slot: g.slot,
      category: g.category,
      rarity: g.rarity,
      faction: g.faction,
      armorWeight: g.armorWeight,
      isShield: g.isShield,
      armor: g.armor,
      blockChance: g.blockChance,
      critChance: g.critChance,
      maxHpBonus: g.maxHpBonus,
      maxEnergyBonus: g.maxEnergyBonus,
      staminaBonus: g.staminaBonus,
      moveSpeedMod: g.moveSpeedMod,
      mountSpeed: g.mountSpeed,
      mountHpBonus: g.mountHpBonus,
      attrBonus: g.attrBonus,
      requirements:
        g.reqStr || g.reqDex || g.reqLevel
          ? {
              level: g.reqLevel,
              attributes: {
                ...(g.reqStr ? { strength: g.reqStr } : {}),
                ...(g.reqDex ? { dexterity: g.reqDex } : {}),
              },
            }
          : undefined,
      value: g.value,
      refinement: 0,
      runes: [],
      maxRunes: g.maxRunes,
      description: g.description,
      visualColor: g.visualColor,
      accentColor: g.accentColor,
      iconKey: g.iconKey,
    } satisfies EquipmentItem,
  ])
);

export const CONSUMABLES: Record<string, { id: string; name: string; cost: number; desc: string; color: string }> = {
  hp_potion: { id: 'hp_potion', name: 'Health Potion', cost: 45, desc: 'Restores 55% max health immediately (Z).', color: '#b52820' },
  energy_potion: { id: 'energy_potion', name: 'Spirit Elixir', cost: 40, desc: 'Restores 60% max energy immediately (X).', color: '#2b6cb0' },
  antidote: { id: 'antidote', name: 'Antidote Vial', cost: 35, desc: 'Clears poison, burn, and bleed (C).', color: '#3b8a42' },
  strength_draught: { id: 'strength_draught', name: 'War Draught', cost: 110, desc: '+20% damage for next 60s of combat.', color: '#c46c22' },
  iron_elixir: { id: 'iron_elixir', name: 'Ironbark Tonic', cost: 110, desc: '+25 armor for next 60s of combat.', color: '#5c6670' },
};

export const GEAR_LIST = Object.values(GEAR_TEMPLATES);
