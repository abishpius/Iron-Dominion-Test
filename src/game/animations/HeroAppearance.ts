import { GameState } from '../../data/types';
import { HERO_ARCHETYPES } from '../../data/characters';
import { FACTIONS } from '../../data/factions';
import type { DerivedHeroStats } from '../systems/CharacterSystem';
import type { SpriteAppearance } from './SpriteRenderer';

/** How the hero looks with their current gear, in battle and on the world map. */
export function getHeroAppearance(h: GameState['hero'], stats: DerivedHeroStats): SpriteAppearance {
  const f = FACTIONS[h.faction];
  const chest = h.equipment.chest;
  const helm = h.equipment.helmet;
  const shield = h.equipment.offHand;
  const helmetStyle: 'none' | 'cap' | 'kettle' | 'greathelm' | 'kabuto' | 'horned' | 'turban' | 'morion' | 'conical' =
    !helm
      ? 'none'
      : helm.templateId.includes('greathelm') || helm.templateId.includes('crown')
      ? 'greathelm'
      : helm.templateId.includes('kabuto')
      ? 'kabuto'
      : helm.templateId.includes('horned')
      ? 'horned'
      : helm.templateId.includes('turban')
      ? 'turban'
      : helm.templateId.includes('morion')
      ? 'morion'
      : helm.templateId.includes('kettle')
      ? 'kettle'
      : 'cap';
  const shieldStyle: 'none' | 'round' | 'kite' | 'tower' | 'buckler' =
    !shield || !stats.shieldActive
      ? 'none'
      : shield.templateId.includes('tower') || shield.templateId.includes('scutum')
      ? 'tower'
      : shield.templateId.includes('buckler')
      ? 'buckler'
      : shield.templateId.includes('round')
      ? 'round'
      : 'kite';
  return {
    primaryColor: chest?.visualColor || f.primaryColor,
    secondaryColor: chest?.accentColor || f.secondaryColor,
    accentColor: f.accentColor,
    skinColor: h.appearance.skinTone,
    helmetStyle,
    shieldStyle,
    weaponType: stats.activeWeaponType,
    isMounted: Boolean(h.isMounted && h.equipment.mount),
    isHero: true,
    side: 'ally',
    heroModel: {
      archetypeId: h.archetypeId,
      gender: h.appearance.gender,
      hairColor: h.appearance.hairColor,
      ownHeadwear: !helm || helm.templateId === HERO_ARCHETYPES.find((a) => a.id === h.archetypeId)?.startingHelmetTemplate,
    },
  };
}
