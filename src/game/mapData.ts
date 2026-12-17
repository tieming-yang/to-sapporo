import { tileToScreen } from './iso';
import type {
  LandmarkDef,
  LandmarkId,
  SapporoMap,
  TileCoord,
  TileKind,
  WorldNpc,
  WorldProp,
} from './types';

/** Map grid dimensions (26x26 isometric tiles). */
export const MAP_SIZE = 26;

/** Starting spawn tile on Odori Park plaza facing the Kanban and TV Tower. */
export const SPAWN_TILE: TileCoord = { x: 14, y: 12 };

/** Pre-authored powder carve route down Sapporo Ski-jo slope. */
export const SKI_RUN_WAYPOINTS: readonly TileCoord[] = [
  { x: 2.5, y: 20.4 },
  { x: 3.6, y: 20.1 },
  { x: 4.8, y: 19.6 },
  { x: 6.1, y: 19.0 },
  { x: 7.4, y: 18.4 },
];

/** Interactable landmarks distributed across the Sapporo winter map. */
export const LANDMARKS: readonly LandmarkDef[] = [
  {
    id: 'tv_tower',
    title: 'Sapporo TV Tower',
    subtitle: 'Clips 7–8 · Watch the 20s 9:16 Campaign Reel',
    actionLabel: 'Watch 20s Reel',
    district: 'Odori East',
    minX: 19,
    maxX: 21,
    minY: 10,
    maxY: 12,
    interactTile: { x: 18, y: 11 },
    hoverHeightPx: 98,
    beaconColor: '#DF4B38',
  },
  {
    id: 'slogan_kanban',
    title: 'Snow Slogan Kanban',
    subtitle: '"From everywhere, to Sapporo." · 4-Language Caption',
    actionLabel: 'Read Slogan & Copy',
    district: 'Odori East',
    minX: 17,
    maxX: 17,
    minY: 12,
    maxY: 12,
    interactTile: { x: 16, y: 12 },
    hoverHeightPx: 42,
    beaconColor: '#F59E0B',
  },
  {
    id: 'odori_guestbook',
    title: 'Odori Snow Guestbook',
    subtitle: 'Tracks from Everywhere · Stamp Your Origin',
    actionLabel: 'Stamp Snow Track',
    district: 'Odori Park',
    minX: 11,
    maxX: 11,
    minY: 11,
    maxY: 11,
    interactTile: { x: 11, y: 12 },
    hoverHeightPx: 32,
    beaconColor: '#38BDF8',
  },
  {
    id: 'hokkaido_jingu',
    title: 'Hokkaido Jingu Shrine',
    subtitle: 'Torii Gate & Winter Omikuji',
    actionLabel: 'Draw Omikuji',
    district: 'Hokkaido Jingu',
    minX: 4,
    maxX: 6,
    minY: 3,
    maxY: 4,
    interactTile: { x: 5, y: 5 },
    hoverHeightPx: 46,
    beaconColor: '#DF4B38',
  },
  {
    id: 'ski_jo',
    title: 'Sapporo Ski-jo',
    subtitle: 'Clip 4 · Low-Gravity Hokkaido Powder Run',
    actionLabel: 'Snowboard Slope',
    district: 'Sapporo Ski-jo',
    minX: 8,
    maxX: 8,
    minY: 17,
    maxY: 17,
    interactTile: { x: 7, y: 18 },
    hoverHeightPx: 36,
    beaconColor: '#38BDF8',
  },
  {
    id: 'susukino',
    title: 'Susukino Ramen Yokocho',
    subtitle: 'Clips 1–3 · Thermal Miso Fuel',
    actionLabel: 'Eat Miso Ramen',
    district: 'Susukino',
    minX: 17,
    maxX: 17,
    minY: 19,
    maxY: 19,
    interactTile: { x: 16, y: 19 },
    hoverHeightPx: 38,
    beaconColor: '#DF4B38',
  },
  {
    id: 'onsen_beacon',
    title: 'Jozankei Onsen & Beacon',
    subtitle: 'Clips 5–6 · Decoded Wrist-Beacon Coordinates',
    actionLabel: 'Inspect Beacon',
    district: 'Jozankei Onsen',
    minX: 10,
    maxX: 12,
    minY: 19,
    maxY: 21,
    interactTile: { x: 11, y: 18 },
    hoverHeightPx: 30,
    beaconColor: '#38BDF8',
  },
  {
    id: 'production_crate',
    title: 'Director Film Crate',
    subtitle: 'Campaign & Production Notes',
    actionLabel: 'Production Notes',
    district: 'Odori East',
    minX: 21,
    maxX: 21,
    minY: 13,
    maxY: 13,
    interactTile: { x: 20, y: 13 },
    hoverHeightPx: 24,
    beaconColor: '#F59E0B',
  },
];

const WORLD_PROPS: readonly WorldProp[] = [
  // Hokkaido Jingu Sanctuary (z = 1)
  { id: 'haiden', kind: 'shrine_haiden', x: 5.5, y: 4.0, z: 1, depthBias: 0.4, landmarkId: 'hokkaido_jingu' },
  { id: 'torii_l', kind: 'torii_left', x: 6.5, y: 7.5, z: 1, depthBias: 0.1 },
  { id: 'torii_r', kind: 'torii_right', x: 8.5, y: 7.5, z: 1, depthBias: 0.2 },
  { id: 'torii_top', kind: 'torii_lintel', x: 7.5, y: 7.5, z: 1, depthBias: 1.45 },
  { id: 'toro_1', kind: 'torii_stone_lantern', x: 4.5, y: 6.5, z: 1, depthBias: 0.2 },
  { id: 'toro_2', kind: 'torii_stone_lantern', x: 8.5, y: 5.5, z: 1, depthBias: 0.2 },
  { id: 'pine_j1', kind: 'pine_lg', x: 3.5, y: 8.5, z: 0, depthBias: 0.3 },
  { id: 'pine_j2', kind: 'pine_sm', x: 5.5, y: 8.5, z: 0, depthBias: 0.3 },
  { id: 'pine_j3', kind: 'pine_lg', x: 2.5, y: 4.5, z: 0, depthBias: 0.3 },
  { id: 'pine_j4', kind: 'pine_sm', x: 9.5, y: 4.5, z: 0, depthBias: 0.3 },

  // Odori Park Boulevard & Snow Festival
  { id: 'snow_castle', kind: 'snow_castle', x: 9.5, y: 10.5, z: 0, depthBias: 0.35 },
  { id: 'snow_alien', kind: 'snow_alien', x: 14.5, y: 10.5, z: 0, depthBias: 0.35 },
  { id: 'guestbook_post', kind: 'guestbook_post', x: 11.5, y: 11.5, z: 0, depthBias: 0.35, landmarkId: 'odori_guestbook' },
  { id: 'lamp_o1', kind: 'streetlamp', x: 6.5, y: 10.5, z: 0, depthBias: 0.3 },
  { id: 'lamp_o2', kind: 'streetlamp', x: 12.5, y: 10.5, z: 0, depthBias: 0.3 },
  { id: 'lamp_o3', kind: 'streetlamp', x: 16.5, y: 10.5, z: 0, depthBias: 0.3 },
  { id: 'lamp_o4', kind: 'streetlamp', x: 18.5, y: 10.5, z: 0, depthBias: 0.3 },
  { id: 'slogan_kanban', kind: 'slogan_kanban', x: 17.5, y: 12.5, z: 0, depthBias: 0.45, landmarkId: 'slogan_kanban' },
  { id: 'tv_tower', kind: 'tv_tower', x: 20.5, y: 11.5, z: 0, depthBias: 1.15, landmarkId: 'tv_tower' },
  { id: 'prod_crate', kind: 'production_crate', x: 21.5, y: 13.5, z: 0, depthBias: 0.35, landmarkId: 'production_crate' },

  // Sapporo Ski-jo
  { id: 'ski_lodge', kind: 'ski_lodge', x: 8.5, y: 17.5, z: 0, depthBias: 0.45, landmarkId: 'ski_jo' },
  { id: 'lift_1', kind: 'lift_pylon', x: 4.5, y: 18.5, z: 2, depthBias: 0.35 },
  { id: 'lift_2', kind: 'lift_pylon', x: 2.5, y: 19.5, z: 3, depthBias: 0.35 },
  { id: 'slalom_1', kind: 'slalom_red', x: 5.5, y: 21.5, z: 1, depthBias: 0.1 },
  { id: 'slalom_2', kind: 'slalom_blue', x: 3.5, y: 22.5, z: 2, depthBias: 0.1 },
  { id: 'pine_s1', kind: 'pine_lg', x: 2.5, y: 16.5, z: 0, depthBias: 0.3 },
  { id: 'pine_s2', kind: 'pine_sm', x: 3.5, y: 17.5, z: 0, depthBias: 0.3 },
  { id: 'pine_s3', kind: 'pine_lg', x: 7.5, y: 22.5, z: 0, depthBias: 0.3 },

  // Jozankei Onsen & Beacon Nook
  { id: 'beacon_stone', kind: 'beacon_stone', x: 10.5, y: 19.5, z: 0, depthBias: 0.35, landmarkId: 'onsen_beacon' },
  { id: 'pine_b1', kind: 'pine_sm', x: 9.5, y: 21.5, z: 0, depthBias: 0.3 },

  // Susukino Dusk District
  { id: 'neon_1', kind: 'neon_block_a', x: 18.5, y: 17.5, z: 0, depthBias: 0.45 },
  { id: 'neon_2', kind: 'neon_block_b', x: 19.5, y: 17.5, z: 0, depthBias: 0.45 },
  { id: 'neon_3', kind: 'neon_block_a', x: 20.5, y: 18.5, z: 0, depthBias: 0.45 },
  { id: 'neon_4', kind: 'neon_block_b', x: 20.5, y: 20.5, z: 0, depthBias: 0.45 },
  { id: 'ramen_stall', kind: 'ramen_stall', x: 17.5, y: 19.5, z: 0, depthBias: 0.5, landmarkId: 'susukino' },
  { id: 'sus_lamp_1', kind: 'lantern_post', x: 15.5, y: 17.5, z: 0, depthBias: 0.3 },
  { id: 'sus_lamp_2', kind: 'lantern_post', x: 15.5, y: 20.5, z: 0, depthBias: 0.3 },

  // Outer perimeter winter pines
  { id: 'pine_p1', kind: 'pine_lg', x: 12.5, y: 5.5, z: 0, depthBias: 0.3 },
  { id: 'pine_p2', kind: 'pine_sm', x: 16.5, y: 6.5, z: 0, depthBias: 0.3 },
  { id: 'pine_p3', kind: 'pine_lg', x: 21.5, y: 6.5, z: 0, depthBias: 0.3 },
  { id: 'pine_p4', kind: 'pine_sm', x: 22.5, y: 15.5, z: 0, depthBias: 0.3 },
  { id: 'pine_p5', kind: 'pine_lg', x: 4.5, y: 12.5, z: 0, depthBias: 0.3 },
];

const WORLD_NPCS: readonly WorldNpc[] = [
  { id: 'npc_odori_1', kind: 'human_coat', x: 10.5, y: 12.4, z: 0, direction: 'ne', phaseOffset: 0.2 },
  { id: 'npc_odori_2', kind: 'human_camera', x: 13.3, y: 11.4, z: 0, direction: 'sw', phaseOffset: 1.7 },
  { id: 'npc_odori_3', kind: 'fellow_alien', x: 15.3, y: 11.2, z: 0, direction: 'se', phaseOffset: 2.9 },
  { id: 'npc_susukino_1', kind: 'fellow_alien', x: 15.4, y: 19.3, z: 0, direction: 'se', phaseOffset: 4.1 },
];

function isVoidCell(x: number, y: number): boolean {
  if (x <= 0 || x >= MAP_SIZE - 1 || y <= 0 || y >= MAP_SIZE - 1) {
    return true;
  }
  const distTL = x + y;
  const distTR = MAP_SIZE - 1 - x + y;
  const distBL = x + (MAP_SIZE - 1 - y);
  const distBR = MAP_SIZE - 1 - x + (MAP_SIZE - 1 - y);
  return distTL <= 3 || distTR <= 3 || distBL <= 3 || distBR <= 3;
}

function buildSapporoMap(): SapporoMap {
  const tiles: TileKind[][] = [];
  const elevations: number[][] = [];
  const blocked: boolean[][] = [];

  for (let y = 0; y < MAP_SIZE; y += 1) {
    const tileRow: TileKind[] = [];
    const elevRow: number[] = [];
    const blockRow: boolean[] = [];

    for (let x = 0; x < MAP_SIZE; x += 1) {
      if (isVoidCell(x, y)) {
        tileRow.push('void');
        elevRow.push(0);
        blockRow.push(true);
        continue;
      }

      let kind: TileKind = 'snow';
      let elev = 0;
      let isBlocked = false;

      // Hokkaido Jingu (North-West elevated stone sanctuary)
      if (x >= 3 && x <= 8 && y >= 3 && y <= 8) {
        if (y === 8 && (x === 7 || x === 8)) {
          kind = 'shrine_step';
          elev = 1;
        } else if (y <= 7) {
          kind = 'shrine_stone';
          elev = 1;
        }
      }
      if (x >= 4 && x <= 6 && y >= 3 && y <= 4) {
        isBlocked = true; // Haiden pavilion
      }
      if (y === 8 && x >= 3 && x <= 6) {
        isBlocked = true; // Shrine fence / trees forcing Torii entry
      }

      // Northern path between Odori and Hokkaido Jingu
      if ((x === 7 || x === 8) && y >= 9 && y <= 10) {
        kind = 'snow_path';
      }

      // Odori Park Boulevard
      if (x >= 6 && x <= 18 && y >= 10 && y <= 13) {
        kind = y === 11 || y === 12 ? 'plaza' : 'snow_path';
      }
      if (x >= 18 && x <= 20 && y === 13) {
        kind = 'snow_path';
      }

      // Sapporo TV Tower footprint
      if (x >= 19 && x <= 21 && y >= 10 && y <= 12) {
        kind = 'plaza';
        isBlocked = true;
      }

      // South-West Ski-jo trail and stepped powder slopes
      if (x >= 7 && x <= 9 && y >= 13 && y <= 17) {
        kind = 'snow_path';
      }
      if (x >= 5 && x <= 6 && y >= 17 && y <= 22) {
        kind = 'ski_slope';
        elev = 1;
      }
      if (x >= 3 && x <= 4 && y >= 18 && y <= 22) {
        kind = 'ski_slope';
        elev = 2;
      }
      if (x === 2 && y >= 19 && y <= 22) {
        kind = 'ski_slope';
        elev = 3;
      }

      // Connecting southern promenade across Onsen & Susukino
      if (x >= 8 && x <= 16 && (y === 17 || y === 18)) {
        kind = 'snow_path';
      }
      if ((x === 15 || x === 16) && y >= 13 && y <= 16) {
        kind = y >= 15 ? 'susukino_pave' : 'snow_path';
      }

      // Jozankei Onsen Nook
      if (x >= 10 && x <= 12 && y >= 19 && y <= 21) {
        if (y >= 20) {
          kind = 'onsen_water';
          isBlocked = true;
        } else {
          kind = 'shrine_stone';
        }
      }

      // Susukino Dusk District
      if (x >= 14 && x <= 21 && y >= 17 && y <= 22) {
        kind = 'susukino_pave';
      }

      tileRow.push(kind);
      elevRow.push(elev);
      blockRow.push(isBlocked);
    }

    tiles.push(tileRow);
    elevations.push(elevRow);
    blocked.push(blockRow);
  }

  // Mark static prop tiles blocked unless walk-under or flush ground marker
  const nonBlockingProps = new Set(['torii_lintel', 'slalom_red', 'slalom_blue']);
  for (const prop of WORLD_PROPS) {
    if (nonBlockingProps.has(prop.kind)) {
      continue;
    }
    const tx = Math.floor(prop.x);
    const ty = Math.floor(prop.y);
    if (tx >= 0 && ty >= 0 && tx < MAP_SIZE && ty < MAP_SIZE) {
      blocked[ty][tx] = true;
    }
  }

  // Reserve NPC stand tiles so alien walks cleanly around mingling NPCs
  for (const npc of WORLD_NPCS) {
    const tx = Math.floor(npc.x);
    const ty = Math.floor(npc.y);
    if (tx >= 0 && ty >= 0 && tx < MAP_SIZE && ty < MAP_SIZE) {
      blocked[ty][tx] = true;
    }
  }

  // Keep every landmark interactTile explicitly walkable
  for (const landmark of LANDMARKS) {
    const { x, y } = landmark.interactTile;
    blocked[y][x] = false;
  }

  return {
    width: MAP_SIZE,
    height: MAP_SIZE,
    tiles,
    elevations,
    blocked,
    props: WORLD_PROPS,
    npcs: WORLD_NPCS,
    landmarks: LANDMARKS,
  };
}

/** Singleton immutable 26x26 Sapporo map dataset. */
export const SAPPORO_MAP: SapporoMap = buildSapporoMap();

/** Returns the tile kind at `(tx, ty)`, or `'void'` when out of bounds. */
export function getTileAt(map: SapporoMap, tx: number, ty: number): TileKind {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
    return 'void';
  }
  return map.tiles[ty][tx];
}

/** Returns integer elevation level (`0..3`) at `(tx, ty)`. */
export function getElevationAt(map: SapporoMap, tx: number, ty: number): number {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
    return 0;
  }
  return map.elevations[ty][tx];
}

/** Returns whether integer tile `(tx, ty)` is inside the island and walkable. */
export function isTileWalkable(map: SapporoMap, tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
    return false;
  }
  return map.tiles[ty][tx] !== 'void' && !map.blocked[ty][tx];
}

/** Looks up a landmark definition by its ID. */
export function getLandmarkById(
  map: SapporoMap,
  id: LandmarkId,
): LandmarkDef | undefined {
  return map.landmarks.find((lm) => lm.id === id);
}

/** Returns the human-readable Sapporo district name for continuous coordinates. */
export function getDistrictNameAt(tx: number, ty: number): string {
  if (tx <= 9 && ty <= 9) {
    return 'Hokkaido Jingu';
  }
  if (tx <= 9 && ty >= 15) {
    return 'Sapporo Ski-jo';
  }
  if (tx >= 10 && tx <= 13 && ty >= 18) {
    return 'Jozankei Onsen';
  }
  if (tx >= 14 && ty >= 16) {
    return 'Susukino';
  }
  if (tx >= 17 && yInRange(ty, 9, 14)) {
    return 'Odori · TV Tower';
  }
  if (yInRange(ty, 9, 14)) {
    return 'Odori Park';
  }
  return 'Sapporo Snowfield';
}

function yInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * Checks whether a logical screen coordinate hits a landmark's visual sprite
 * column (including elevated building height above its ground footprint).
 */
export function findLandmarkAtScreenPoint(
  sx: number,
  sy: number,
  map: SapporoMap,
): LandmarkDef | null {
  const sorted = [...map.landmarks].sort(
    (a, b) => b.maxX + b.maxY - (a.maxX + a.maxY),
  );

  for (const lm of sorted) {
    const cx = (lm.minX + lm.maxX + 1) * 0.5;
    const cy = (lm.minY + lm.maxY + 1) * 0.5;
    const baseElev = getElevationAt(map, Math.floor(cx), Math.floor(cy));
    const anchor = tileToScreen(cx, cy, baseElev);
    const spanTiles = Math.max(1, (lm.maxX - lm.minX + 1 + (lm.maxY - lm.minY + 1)) * 0.5);
    const halfWidthPx = spanTiles * 15 + 6;
    const topY = anchor.y - lm.hoverHeightPx;
    const bottomY = anchor.y + spanTiles * 8 + 4;

    if (
      sx >= anchor.x - halfWidthPx &&
      sx <= anchor.x + halfWidthPx &&
      sy >= topY &&
      sy <= bottomY
    ) {
      return lm;
    }
  }

  return null;
}
