import { FactionId } from '../../data/types';
import { FACTIONS } from '../../data/factions';

export function getRelationLabel(score: number): string {
  if (score >= 60) return 'Allied';
  if (score >= 25) return 'Friendly';
  if (score > -20) return 'Neutral';
  if (score > -55) return 'Hostile';
  return 'At War';
}

export function getFactionBannerHex(faction: FactionId): string {
  return FACTIONS[faction]?.primaryColor ?? '#696257';
}

export function getFactionAccentHex(faction: FactionId): string {
  return FACTIONS[faction]?.accentColor ?? '#d9b55f';
}
