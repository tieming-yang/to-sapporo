import { describe, expect, it } from 'vitest';
import {
  computeDepthKey,
  directionFromDelta,
  screenToTile,
  screenVectorToTileVelocity,
  tileToScreen,
} from '../iso';
import { SAPPORO_MAP, getElevationAt } from '../mapData';

describe('isometric 2:1 dimetric math', () => {
  it('round-trips flat and elevated Sapporo tiles accurately', () => {
    const samples = [
      { x: 14, y: 12 }, // Odori Park z=0
      { x: 17, y: 12 }, // Snow Kanban z=0
      { x: 5, y: 5 },   // Hokkaido Jingu courtyard z=1
      { x: 5, y: 19 },  // Ski-jo slope z=1
      { x: 3, y: 20 },  // Ski-jo slope z=2
      { x: 2, y: 20 },  // Ski-jo summit z=3
    ];

    for (const tile of samples) {
      const z = getElevationAt(SAPPORO_MAP, tile.x, tile.y);
      const center = tileToScreen(tile.x + 0.5, tile.y + 0.5, z);
      const picked = screenToTile(center.x, center.y, SAPPORO_MAP);
      expect(picked).toEqual(tile);
    }
  });

  it('returns null when clicking void space outside the snow island', () => {
    const voidPt = tileToScreen(0.5, 0.5, 0);
    expect(screenToTile(voidPt.x, voidPt.y, SAPPORO_MAP)).toBeNull();
    expect(screenToTile(-9000, -9000, SAPPORO_MAP)).toBeNull();
  });

  it('converts screen-aligned directional vectors cleanly into isometric velocities', () => {
    const up = screenVectorToTileVelocity(0, -1);
    expect(up.x).toBeLessThan(0);
    expect(up.y).toBeLessThan(0);
    expect(Math.hypot(up.x, up.y)).toBeCloseTo(1, 5);
    expect(tileToScreen(up.x, up.y, 0).x).toBeCloseTo(0, 5);

    const right = screenVectorToTileVelocity(1, 0);
    expect(right.x).toBeGreaterThan(0);
    expect(right.y).toBeLessThan(0);
    expect(Math.hypot(right.x, right.y)).toBeCloseTo(1, 5);
    expect(tileToScreen(right.x, right.y, 0).y).toBeCloseTo(0, 5);

    const zero = screenVectorToTileVelocity(0, 0);
    expect(zero).toEqual({ x: 0, y: 0 });
  });

  it('resolves facing direction and deterministic painter depth keys', () => {
    expect(directionFromDelta(1, 0)).toBe('se');
    expect(directionFromDelta(-1, 0)).toBe('nw');
    expect(directionFromDelta(0, 1)).toBe('sw');
    expect(directionFromDelta(0, -1)).toBe('ne');
    expect(directionFromDelta(0, 0, 'sw')).toBe('sw');

    const backDepth = computeDepthKey(6.5, 7.5, 0.1);
    const alienDepth = computeDepthKey(7.5, 7.5, 0.32);
    const frontLintelDepth = computeDepthKey(7.5, 7.5, 1.45);
    expect(backDepth).toBeLessThan(alienDepth);
    expect(alienDepth).toBeLessThan(frontLintelDepth);
  });
});
