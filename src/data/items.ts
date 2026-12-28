import { EquipmentItem, FactionId, ItemRarity } from './types';
import { WEAPON_LIST, WEAPON_TEMPLATES } from './weapons';
import { GEAR_LIST, GEAR_TEMPLATES } from './armor';

export const ALL_ITEM_TEMPLATES: Record<string, EquipmentItem> = {
  ...WEAPON_TEMPLATES,
  ...GEAR_TEMPLATES,
};

export const ALL_ITEMS_LIST: EquipmentItem[] = [...WEAPON_LIST, ...GEAR_LIST];

let itemSeq = 1;

export function createItemInstance(templateId: string, overrides?: Partial<EquipmentItem>): EquipmentItem {
  const base = ALL_ITEM_TEMPLATES[templateId] || WEAPON_TEMPLATES['wpn_iron_sword'];
  const uid = `${base.templateId}_${Date.now().toString(36)}_${itemSeq++}`;
  return {
    ...base,
    id: uid,
    runes: [...(base.runes || [])],
    attrBonus: base.attrBonus ? { ...base.attrBonus } : undefined,
    requirements: base.requirements
      ? {
          level: base.requirements.level,
          attributes: base.requirements.attributes ? { ...base.requirements.attributes } : undefined,
          weaponProf: base.requirements.weaponProf ? { ...base.requirements.weaponProf } : undefined,
        }
      : undefined,
    ...overrides,
  };
}

export function getRarityColor(rarity: ItemRarity): string {
  switch (rarity) {
    case 'common': return '#696257';
    case 'uncommon': return '#2e7d47';
    case 'rare': return '#2860a8';
    case 'epic': return '#7a3b9e';
    case 'legendary': return '#c48616';
  }
}

export function getShopItems(
  faction: FactionId,
  category: 'weapons' | 'armor' | 'mounts',
  settlementTier: string,
  unlockAll = false
): EquipmentItem[] {
  const maxRarityRank = unlockAll
    ? 5
    : settlementTier === 'capital'
    ? 4
    : settlementTier === 'fortified'
    ? 4
    : settlementTier === 'military'
    ? 3
    : settlementTier === 'town'
    ? 2
    : 2;
  const rarityRank: Record<ItemRarity, number> = {
    common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5,
  };

  return ALL_ITEMS_LIST.filter((item) => {
    if (category === 'weapons' && item.category !== 'weapon') return false;
    if (category === 'armor' && item.category !== 'armor' && item.category !== 'shield' && item.category !== 'accessory') return false;
    if (category === 'mounts' && item.category !== 'mount') return false;
    if (!unlockAll && rarityRank[item.rarity] > maxRarityRank) return false;
    if (unlockAll) return true;
    return item.faction === faction || item.faction === 'neutral';
  }).map((tpl) => createItemInstance(tpl.templateId));
}
