// Centralized paths to locally generated visual assets
export const GAME_ASSETS = {
  titleBackdrop: new URL('../../assets/images/title_backdrop.webp', import.meta.url).href,
  worldMapBg: new URL('../../assets/images/world_map_bg.webp', import.meta.url).href,
  townKeepBg: new URL('../../assets/images/town_keep_bg.webp', import.meta.url).href,
  battleGrassBg: new URL('../../assets/images/battle_grass_bg.webp', import.meta.url).href,
  battleDesertBg: new URL('../../assets/images/battle_desert_bg.webp', import.meta.url).href,
  battleSnowBg: new URL('../../assets/images/battle_snow_bg.webp', import.meta.url).href,
} as const;
