import { AttributeKey, EquipmentItem, EquipmentSlot, HeroState, WeaponType } from '../../data/types';
import { RUNES } from '../../data/runes';

export function checkItemRequirements(hero: HeroState, item: EquipmentItem): { ok: boolean; reason?: string } {
  const req = item.requirements;
  if (!req) return { ok: true };
  if (req.level && hero.level < req.level) {
    return { ok: false, reason: `Requires Level ${req.level}` };
  }
  if (req.attributes) {
    for (const [k, v] of Object.entries(req.attributes)) {
      if (v && hero.attributes[k as AttributeKey] < v) {
        return { ok: false, reason: `Requires ${v} ${k}` };
      }
    }
  }
  if (req.weaponProf) {
    for (const [k, v] of Object.entries(req.weaponProf)) {
      if (v && (hero.proficiencies[k as WeaponType] ?? 0) < v) {
        return { ok: false, reason: `Requires ${v} ${k} prof` };
      }
    }
  }
  return { ok: true };
}

export function getTargetSlotForItem(item: EquipmentItem, preferred?: EquipmentSlot): EquipmentSlot | null {
  if (item.category === 'weapon') {
    return preferred === 'secondaryWeapon' ? 'secondaryWeapon' : 'primaryWeapon';
  }
  if (item.category === 'shield') return 'offHand';
  if (item.category === 'mount') return 'mount';
  if (item.slot === 'ring1') return preferred === 'ring2' ? 'ring2' : 'ring1';
  if (
    item.slot === 'helmet' ||
    item.slot === 'chest' ||
    item.slot === 'gloves' ||
    item.slot === 'boots' ||
    item.slot === 'belt' ||
    item.slot === 'amulet' ||
    item.slot === 'ring2' ||
    item.slot === 'offHand' ||
    item.slot === 'primaryWeapon' ||
    item.slot === 'secondaryWeapon' ||
    item.slot === 'mount'
  ) {
    return item.slot;
  }
  return null;
}

export function getRefineCost(item: EquipmentItem): { gold: number; iron: number } {
  const level = item.refinement || 0;
  return {
    gold: Math.round(120 * Math.pow(1.48, level) + (item.value * 0.12)),
    iron: 1 + Math.floor(level / 2),
  };
}

export function getRefineChance(currentLevel: number): number {
  // Generous transparent progression: guaranteed through +4, then gradually tighter
  if (currentLevel < 4) return 1.0;
  return Math.max(0.45, 1.0 - (currentLevel - 3) * 0.08);
}

export function canSocketRune(item: EquipmentItem, runeId: string): { ok: boolean; reason?: string } {
  if (!RUNES[runeId]) return { ok: false, reason: 'Invalid rune' };
  if (item.maxRunes <= 0) return { ok: false, reason: 'This item has no rune sockets' };
  if (item.runes.length >= item.maxRunes) return { ok: false, reason: 'All sockets are full' };
  if (item.runes.includes(runeId)) return { ok: false, reason: 'Duplicate rune not allowed on same item' };
  return { ok: true };
}

export function getItemSellValue(item: EquipmentItem): number {
  const refBonus = 1 + (item.refinement || 0) * 0.25;
  const runeBonus = (item.runes?.length ?? 0) * 140;
  return Math.max(15, Math.round(item.value * 0.5 * refBonus + runeBonus));
}
