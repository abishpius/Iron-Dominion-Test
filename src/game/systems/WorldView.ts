/** How many times larger the world is than the screen, in each direction. */
export const WORLD_ZOOM = 3;

/** The map picture's torn edges, which the camera stays inside of. */
const EDGE_X = 0.025;
const EDGE_Y = 0.035;

/** Travel speed in map widths per second. */
export const WALK_SPEED = 0.04;
export const RIDE_SPEED = 0.057;

/** Within this distance of a settlement the hero can step inside. */
export const ENTER_DISTANCE = 0.02;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** The map screen is always this wide. Its height follows the shape of the window. */
export const MAP_VIEW_W = 1280;
export const MAP_VIEW_H = 720;

export function getMapViewHeight(width: number, height: number): number {
  return width > 0 && height > 0 ? Math.round(clamp((MAP_VIEW_W * height) / width, 360, MAP_VIEW_H)) : MAP_VIEW_H;
}

/** The part of the world on screen, in map coordinates, with the hero as close to its center as the edges allow. */
export function getViewRect(x: number, y: number, viewHeight = MAP_VIEW_H): { x: number; y: number; w: number; h: number } {
  const size = 1 / WORLD_ZOOM;
  const h = (size * viewHeight) / MAP_VIEW_H;
  return {
    x: clamp(x - size / 2, EDGE_X, 1 - EDGE_X - size),
    y: clamp(y - h / 2, EDGE_Y, 1 - EDGE_Y - h),
    w: size,
    h,
  };
}
