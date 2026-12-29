// Centralized paths to locally generated visual assets
export const GAME_ASSETS = {
  titleBackdrop: new URL('../../assets/images/title_backdrop_1797646924939.jpg', import.meta.url).href,
  worldMapBg: new URL('../../assets/images/world_map_bg_1797646925246.jpg', import.meta.url).href,
  townKeepBg: new URL('../../assets/images/town_keep_bg_1797646925982.jpg', import.meta.url).href,
  battleGrassBg: new URL('../../assets/images/battle_grass_bg_1797646926859.jpg', import.meta.url).href,
  battleDesertBg: new URL('../../assets/images/battle_desert_bg_1797646926339.jpg', import.meta.url).href,
  battleSnowBg: new URL('../../assets/images/battle_snow_bg_1797646927117.jpg', import.meta.url).href,
} as const;
