import { getElevationAt, isTileWalkable } from './mapData';
import type { SapporoMap, TileCoord } from './types';

const CARDINAL_DIRS: readonly TileCoord[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

const DIAGONAL_DIRS: readonly TileCoord[] = [
  { x: 1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
];

function tileKey(x: number, y: number): number {
  return (y << 8) | x;
}

function octileHeuristic(ax: number, ay: number, bx: number, by: number): number {
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  const minD = Math.min(dx, dy);
  const maxD = Math.max(dx, dy);
  return maxD - minD + Math.SQRT2 * minD;
}

function reconstructPath(
  cameFrom: Map<number, TileCoord>,
  current: TileCoord,
  startX: number,
  startY: number,
): readonly TileCoord[] {
  const result: TileCoord[] = [];
  let cursor: TileCoord | undefined = current;

  while (cursor && !(cursor.x === startX && cursor.y === startY)) {
    result.push(cursor);
    cursor = cameFrom.get(tileKey(cursor.x, cursor.y));
  }

  result.reverse();
  return result;
}

/**
 * Computes an A* path of integer tile coordinates from `start` to `goal`
 * respecting walkability, non-corner-cutting diagonals, and `|dz| <= 1`
 * elevation step constraints. Returns an empty array if unreachable or already there.
 */
export function findPath(
  map: SapporoMap,
  start: TileCoord,
  goal: TileCoord,
): readonly TileCoord[] {
  const sx = Math.floor(start.x);
  const sy = Math.floor(start.y);
  const gx = Math.floor(goal.x);
  const gy = Math.floor(goal.y);

  if (!isTileWalkable(map, sx, sy) || !isTileWalkable(map, gx, gy)) {
    return [];
  }
  if (sx === gx && sy === gy) {
    return [];
  }

  const startKey = tileKey(sx, sy);
  const openSet = new Set<number>([startKey]);
  const openCoords = new Map<number, TileCoord>([[startKey, { x: sx, y: sy }]]);
  const cameFrom = new Map<number, TileCoord>();
  const gScore = new Map<number, number>([[startKey, 0]]);
  const fScore = new Map<number, number>([[startKey, octileHeuristic(sx, sy, gx, gy)]]);
  const closed = new Set<number>();

  while (openSet.size > 0) {
    let bestKey = -1;
    let bestF = Infinity;
    for (const key of openSet) {
      const f = fScore.get(key) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestKey = key;
      }
    }

    const current = openCoords.get(bestKey);
    if (!current) {
      break;
    }

    if (current.x === gx && current.y === gy) {
      return reconstructPath(cameFrom, current, sx, sy);
    }

    openSet.delete(bestKey);
    closed.add(bestKey);
    const curG = gScore.get(bestKey) ?? Infinity;
    const curZ = getElevationAt(map, current.x, current.y);

    const neighbors: Array<{ coord: TileCoord; cost: number }> = [];

    for (const dir of CARDINAL_DIRS) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      if (!isTileWalkable(map, nx, ny)) {
        continue;
      }
      const nz = getElevationAt(map, nx, ny);
      if (Math.abs(nz - curZ) <= 1) {
        neighbors.push({ coord: { x: nx, y: ny }, cost: 1 });
      }
    }

    for (const dir of DIAGONAL_DIRS) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      if (!isTileWalkable(map, nx, ny)) {
        continue;
      }
      const nz = getElevationAt(map, nx, ny);
      if (Math.abs(nz - curZ) > 1) {
        continue;
      }
      // Prevent corner cutting across blocked or steep diagonal shoulders
      const adj1X = current.x + dir.x;
      const adj1Y = current.y;
      const adj2X = current.x;
      const adj2Y = current.y + dir.y;
      if (
        !isTileWalkable(map, adj1X, adj1Y) ||
        !isTileWalkable(map, adj2X, adj2Y) ||
        Math.abs(getElevationAt(map, adj1X, adj1Y) - curZ) > 1 ||
        Math.abs(getElevationAt(map, adj2X, adj2Y) - curZ) > 1
      ) {
        continue;
      }
      neighbors.push({ coord: { x: nx, y: ny }, cost: Math.SQRT2 });
    }

    for (const neighbor of neighbors) {
      const nKey = tileKey(neighbor.coord.x, neighbor.coord.y);
      if (closed.has(nKey)) {
        continue;
      }
      const tentativeG = curG + neighbor.cost;
      const existingG = gScore.get(nKey) ?? Infinity;
      if (tentativeG < existingG) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentativeG);
        fScore.set(
          nKey,
          tentativeG + octileHeuristic(neighbor.coord.x, neighbor.coord.y, gx, gy),
        );
        openSet.add(nKey);
        openCoords.set(nKey, neighbor.coord);
      }
    }
  }

  return [];
}

/**
 * Finds the closest reachable walkable tile around `target` (useful when a
 * user clicks inside a building, snowbank, or hot-spring pool).
 */
export function findNearestWalkableTile(
  map: SapporoMap,
  target: TileCoord,
  from: TileCoord,
): TileCoord | null {
  const tx = Math.max(0, Math.min(map.width - 1, Math.floor(target.x)));
  const ty = Math.max(0, Math.min(map.height - 1, Math.floor(target.y)));

  if (isTileWalkable(map, tx, ty)) {
    return { x: tx, y: ty };
  }

  let best: TileCoord | null = null;
  let bestTargetDist = Infinity;
  let bestFromDist = Infinity;

  for (let radius = 1; radius <= 5; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const cx = tx + dx;
        const cy = ty + dy;
        if (!isTileWalkable(map, cx, cy)) {
          continue;
        }
        const tDist = Math.hypot(dx, dy);
        const fDist = Math.hypot(cx - from.x, cy - from.y);
        if (
          tDist < bestTargetDist - 1e-6 ||
          (Math.abs(tDist - bestTargetDist) <= 1e-6 && fDist < bestFromDist)
        ) {
          bestTargetDist = tDist;
          bestFromDist = fDist;
          best = { x: cx, y: cy };
        }
      }
    }
    if (best !== null) {
      return best;
    }
  }

  return null;
}
