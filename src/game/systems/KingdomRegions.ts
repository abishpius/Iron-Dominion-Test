import { SETTLEMENTS } from '../../data/settlements';
import { PLAYABLE_FACTIONS } from '../../data/factions';
import type { KingdomId } from '../audio/music/songs';

const KINGDOM_SETTLEMENTS = SETTLEMENTS.filter((s) => PLAYABLE_FACTIONS.includes(s.faction));

/** How much closer another kingdom must be before it takes over, so borders don't flicker. */
const BORDER_MARGIN = 0.02;

/** The kingdom whose land a map position lies in, judged by its nearest settlement. */
export function getKingdomAt(x: number, y: number, current?: KingdomId | null): KingdomId {
  const distance = (faction?: KingdomId | null) =>
    Math.min(...KINGDOM_SETTLEMENTS.filter((s) => !faction || s.faction === faction).map((s) => Math.hypot(s.x - x, s.y - y)));
  const nearest = KINGDOM_SETTLEMENTS.reduce((best, s) =>
    Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best
  ).faction as KingdomId;
  return current && current !== nearest && distance(current) - distance() < BORDER_MARGIN ? current : nearest;
}
