import { describe, expect, it } from 'vitest';
import {
  LANDMARKS,
  SAPPORO_MAP,
  SPAWN_TILE,
  getElevationAt,
  isTileWalkable,
} from '../mapData';
import { findNearestWalkableTile, findPath } from '../pathfinding';

describe('Sapporo isometric A* pathfinding', () => {
  it('reaches every landmark interactTile cleanly from SPAWN_TILE', () => {
    for (const landmark of LANDMARKS) {
      expect(
        isTileWalkable(
          SAPPORO_MAP,
          landmark.interactTile.x,
          landmark.interactTile.y,
        ),
      ).toBe(true);

      const path = findPath(SAPPORO_MAP, SPAWN_TILE, landmark.interactTile);
      expect(path.length).toBeGreaterThan(0);
      expect(path[path.length - 1]).toEqual(landmark.interactTile);

      let prev = SPAWN_TILE;
      for (const step of path) {
        expect(isTileWalkable(SAPPORO_MAP, step.x, step.y)).toBe(true);
        const dz = Math.abs(
          getElevationAt(SAPPORO_MAP, step.x, step.y) -
            getElevationAt(SAPPORO_MAP, prev.x, prev.y),
        );
        expect(dz).toBeLessThanOrEqual(1);
        prev = step;
      }
    }
  });

  it('routes Hokkaido Jingu visitors cleanly underneath the Torii gate', () => {
    const jingu = LANDMARKS.find((l) => l.id === 'hokkaido_jingu');
    expect(jingu).toBeDefined();
    if (!jingu) {
      return;
    }

    const path = findPath(SAPPORO_MAP, SPAWN_TILE, jingu.interactTile);
    const passesTorii = path.some((t) => t.x === 7 && t.y === 7);
    expect(passesTorii).toBe(true);
  });

  it('avoids unwalkable structures and finds nearest walkable edge tile', () => {
    const insideTvTower = { x: 20, y: 11 };
    expect(isTileWalkable(SAPPORO_MAP, insideTvTower.x, insideTvTower.y)).toBe(false);
    expect(findPath(SAPPORO_MAP, SPAWN_TILE, insideTvTower)).toEqual([]);

    const nearest = findNearestWalkableTile(SAPPORO_MAP, insideTvTower, SPAWN_TILE);
    expect(nearest).not.toBeNull();
    if (nearest) {
      expect(isTileWalkable(SAPPORO_MAP, nearest.x, nearest.y)).toBe(true);
      const path = findPath(SAPPORO_MAP, SPAWN_TILE, nearest);
      expect(path.length).toBeGreaterThan(0);
    }

    const corner = findNearestWalkableTile(SAPPORO_MAP, { x: 0, y: 0 }, SPAWN_TILE);
    expect(corner).toEqual({ x: 2, y: 2 });

    const blockedMap = {
      ...SAPPORO_MAP,
      blocked: SAPPORO_MAP.blocked.map((row) => row.map(() => true)),
    };
    expect(findNearestWalkableTile(blockedMap, { x: 5, y: 5 }, SPAWN_TILE)).toBeNull();
  });
});
