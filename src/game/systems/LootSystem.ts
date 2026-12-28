import { EquipmentItem, FactionId, ItemRarity } from '../../data/types';
import { ALL_ITEMS_LIST, createItemInstance } from '../../data/items';
import { RUNE_LIST } from '../../data/runes';

export interface LootResult {
  items: EquipmentItem[];
  runes: string[];
  iron: number;
  crystals: number;
}

export function generateBattleLoot(
  enemyFaction: FactionId,
  difficulty: number,
  enemiesDefeated: number,
  isChampion = false
): LootResult {
  const items: EquipmentItem[] = [];
  const runes: string[] = [];

  const rarityWeights = (rarity: ItemRarity): number => {
    if (isChampion) {
      return rarity === 'legendary' ? 40 : rarity === 'epic' ? 45 : rarity === 'rare' ? 15 : 0;
    }
    if (difficulty <= 1) return rarity === 'common' ? 70 : rarity === 'uncommon' ? 28 : 2;
    if (difficulty === 2) return rarity === 'common' ? 45 : rarity === 'uncommon' ? 42 : rarity === 'rare' ? 13 : 0;
    if (difficulty === 3) return rarity === 'uncommon' ? 42 : rarity === 'rare' ? 42 : rarity === 'epic' ? 14 : 2;
    if (difficulty === 4) return rarity === 'rare' ? 46 : rarity === 'epic' ? 40 : rarity === 'legendary' ? 10 : 4;
    return rarity === 'rare' ? 25 : rarity === 'epic' ? 48 : rarity === 'legendary' ? 27 : 0;
  };

  const dropCount = isChampion
    ? 2
    : Math.min(3, Math.max(0, (Math.random() < 0.65 + difficulty * 0.08 ? 1 : 0) + (enemiesDefeated >= 12 ? 1 : 0)));

  const pool = ALL_ITEMS_LIST.filter(
    (it) => it.faction === enemyFaction || it.faction === 'neutral' || difficulty >= 4
  );

  for (let i = 0; i < dropCount; i++) {
    const weighted = pool.map((it) => ({ it, w: rarityWeights(it.rarity) })).filter((x) => x.w > 0);
    if (!weighted.length) continue;
    const total = weighted.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * total;
    for (const entry of weighted) {
      r -= entry.w;
      if (r <= 0) {
        items.push(createItemInstance(entry.it.templateId));
        break;
      }
    }
  }

  // Runes drop on tougher battles & champions
  if (isChampion || (difficulty >= 2 && Math.random() < 0.22 + difficulty * 0.08)) {
    const picked = RUNE_LIST[Math.floor(Math.random() * RUNE_LIST.length)];
    runes.push(picked.id);
  }

  const iron = Math.max(1, Math.round(difficulty * 1.4 + enemiesDefeated * 0.12));
  const crystals = isChampion ? 5 : difficulty >= 3 && Math.random() < 0.5 ? Math.ceil(difficulty / 2) : 0;

  return { items, runes, iron, crystals };
}
