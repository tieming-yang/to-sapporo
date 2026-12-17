import {
  ELEV_H,
  MAX_ELEVATION,
  TILE_H,
  TILE_W,
  type Direction,
  type SapporoMap,
  type ScreenPoint,
  type TileCoord,
} from './types';

/**
 * Projects continuous isometric tile coordinates `(tx, ty, tz)` to logical
 * 2:1 dimetric screen pixels.
 */
export function tileToScreen(tx: number, ty: number, tz = 0): ScreenPoint {
  return {
    x: (tx - ty) * (TILE_W / 2),
    y: (tx + ty) * (TILE_H / 2) - tz * ELEV_H,
  };
}

/**
 * Converts logical screen pixels back into continuous tile coordinates
 * on a flat elevation plane `tz`.
 */
export function screenToTileExact(sx: number, sy: number, tz = 0): TileCoord {
  const syPlane = sy + tz * ELEV_H;
  const halfW = TILE_W / 2;
  const halfH = TILE_H / 2;
  const diff = sx / halfW;
  const sum = syPlane / halfH;
  return {
    x: (sum + diff) * 0.5,
    y: (sum - diff) * 0.5,
  };
}

/**
 * Picks the exact integer tile at logical screen point `(sx, sy)` across all
 * map elevation levels, checking top diamond surfaces first and extruded block
 * side faces second. Returns `null` if the click falls outside the snow island.
 */
export function screenToTile(
  sx: number,
  sy: number,
  map: SapporoMap,
): TileCoord | null {
  for (let tz = MAX_ELEVATION; tz >= 0; tz -= 1) {
    const exact = screenToTileExact(sx, sy, tz);
    const tx = Math.floor(exact.x);
    const ty = Math.floor(exact.y);
    if (
      tx >= 0 &&
      ty >= 0 &&
      tx < map.width &&
      ty < map.height &&
      map.tiles[ty][tx] !== 'void' &&
      map.elevations[ty][tx] === tz
    ) {
      return { x: tx, y: ty };
    }
  }

  for (let tz = MAX_ELEVATION; tz >= 1; tz -= 1) {
    const maxOffsetPx = tz * ELEV_H;
    for (let dyPx = 2; dyPx <= maxOffsetPx; dyPx += 2) {
      const exact = screenToTileExact(sx, sy - dyPx, tz);
      const tx = Math.floor(exact.x);
      const ty = Math.floor(exact.y);
      if (
        tx >= 0 &&
        ty >= 0 &&
        tx < map.width &&
        ty < map.height &&
        map.tiles[ty][tx] !== 'void' &&
        map.elevations[ty][tx] === tz
      ) {
        return { x: tx, y: ty };
      }
    }
  }

  return null;
}

/**
 * Converts intuitive screen-space input `(dx, dy)` (D-pad / WASD where
 * `dx = +1` is screen right and `dy = -1` is screen up) into a unit-length
 * tile-space velocity vector.
 */
export function screenVectorToTileVelocity(dx: number, dy: number): TileCoord {
  if (dx === 0 && dy === 0) {
    return { x: 0, y: 0 };
  }
  const sumDelta = dy / (TILE_H / 2);
  const diffDelta = dx / (TILE_W / 2);
  const vx = (sumDelta + diffDelta) * 0.5;
  const vy = (sumDelta - diffDelta) * 0.5;
  const mag = Math.hypot(vx, vy);
  if (mag < 1e-6) {
    return { x: 0, y: 0 };
  }
  return {
    x: vx / mag,
    y: vy / mag,
  };
}

/**
 * Resolves the cardinal isometric sprite direction (`ne | nw | se | sw`)
 * that best represents a tile-space movement delta.
 */
export function directionFromDelta(
  vx: number,
  vy: number,
  fallback: Direction = 'se',
): Direction {
  if (Math.abs(vx) < 1e-4 && Math.abs(vy) < 1e-4) {
    return fallback;
  }
  if (Math.abs(vx) >= Math.abs(vy)) {
    return vx >= 0 ? 'se' : 'nw';
  }
  return vy >= 0 ? 'sw' : 'ne';
}

/**
 * Computes a deterministic painter's-algorithm depth sorting key for 2:1
 * isometric entities and props.
 */
export function computeDepthKey(tx: number, ty: number, layerBias = 0): number {
  return tx + ty + layerBias;
}
