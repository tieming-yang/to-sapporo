/** Isometric tile width in logical pixels (2:1 dimetric ratio). */
export const TILE_W = 32;

/** Isometric tile height in logical pixels (2:1 dimetric ratio). */
export const TILE_H = 16;

/** Vertical step height per elevation level in logical pixels. */
export const ELEV_H = 8;

/** Maximum terrain elevation level across the Sapporo map. */
export const MAX_ELEVATION = 3;

/** Footprint stamp duration before snowfall fills it back in (14 seconds). */
export const FOOTPRINT_TTL_MS = 14_000;

/** Maximum number of active user/alien snow footprints kept on canvas. */
export const MAX_FOOTPRINTS = 96;

/** Cardinal isometric facing directions along the grid axes. */
export type Direction = 'ne' | 'nw' | 'se' | 'sw';

/** Selectable embossed footprint stamp styles. */
export type TrackKind = 'alien' | 'boot' | 'board' | 'geta';

/** Terrain tile types across the 26x26 Sapporo winter diorama. */
export type TileKind =
  | 'snow'
  | 'snow_path'
  | 'shrine_stone'
  | 'shrine_step'
  | 'ski_slope'
  | 'susukino_pave'
  | 'plaza'
  | 'onsen_water'
  | 'void';

/** Interactable landmark identifiers inside the Sapporo world. */
export type LandmarkId =
  | 'tv_tower'
  | 'slogan_kanban'
  | 'odori_guestbook'
  | 'hokkaido_jingu'
  | 'ski_jo'
  | 'susukino'
  | 'onsen_beacon'
  | 'production_crate';

/** Alien animation / activity state inside the world simulation. */
export type AlienActionMode =
  | 'idle'
  | 'walking'
  | 'snowboarding'
  | 'ramen_react'
  | 'onsen_soak';

/** Discrete integer or continuous world tile coordinate. */
export interface TileCoord {
  readonly x: number;
  readonly y: number;
}

/** 2D pixel coordinate in logical isometric canvas space or viewport space. */
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/** Static scenery prop types rendered via the painter's algorithm. */
export type SceneryKind =
  | 'pine_lg'
  | 'pine_sm'
  | 'streetlamp'
  | 'snow_castle'
  | 'snow_alien'
  | 'torii_left'
  | 'torii_right'
  | 'torii_lintel'
  | 'torii_arch'
  | 'torii_stone_lantern'
  | 'shrine_haiden'
  | 'ski_lodge'
  | 'lift_pylon'
  | 'slalom_red'
  | 'slalom_blue'
  | 'neon_block_a'
  | 'neon_block_b'
  | 'lantern_post'
  | 'ramen_stall'
  | 'beacon_stone'
  | 'guestbook_post'
  | 'slogan_kanban'
  | 'tv_tower'
  | 'production_crate';

/** Static prop placed at a fractional tile coordinate for depth sorting. */
export interface WorldProp {
  readonly id: string;
  readonly kind: SceneryKind;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly depthBias: number;
  readonly landmarkId?: LandmarkId;
}

/** Subtle idling NPC types mingling around Odori and Susukino. */
export type NpcKind = 'human_coat' | 'human_camera' | 'fellow_alien';

/** Background NPC placed in the Sapporo diorama. */
export interface WorldNpc {
  readonly id: string;
  readonly kind: NpcKind;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly direction: Direction;
  readonly phaseOffset: number;
}

/** Interactable landmark definition and collision/hover metadata. */
export interface LandmarkDef {
  readonly id: LandmarkId;
  readonly title: string;
  readonly subtitle: string;
  readonly actionLabel: string;
  readonly district: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
  readonly interactTile: TileCoord;
  readonly hoverHeightPx: number;
  readonly beaconColor: string;
}

/** Immutable 26x26 Sapporo map definition. */
export interface SapporoMap {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly (readonly TileKind[])[];
  readonly elevations: readonly (readonly number[])[];
  readonly blocked: readonly (readonly boolean[])[];
  readonly props: readonly WorldProp[];
  readonly npcs: readonly WorldNpc[];
  readonly landmarks: readonly LandmarkDef[];
}

/** Embossed snow footprint stamp left on the snow surface. */
export interface FootprintMark {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly angleRad: number;
  readonly side: -1 | 1;
  readonly kind: TrackKind;
  readonly ageMs: number;
}

/** Ambient falling snow particle in logical screen space around camera. */
export interface SnowParticle {
  readonly x: number;
  readonly y: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly size: 1 | 2;
  readonly depth: number;
}

/** Snow spray particle emitted during Ski-jo snowboarding runs. */
export interface SprayParticle {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly vx: number;
  readonly vy: number;
  readonly ageMs: number;
  readonly ttlMs: number;
}

/** Diegetic modal currently open over the full-screen game world. */
export type ActiveModal =
  | { readonly kind: 'none' }
  | { readonly kind: 'tv_tower'; readonly initialClipId?: number }
  | { readonly kind: 'slogan_kanban' }
  | { readonly kind: 'guestbook' }
  | {
      readonly kind: 'landmark';
      readonly landmarkId: 'hokkaido_jingu' | 'ski_jo' | 'susukino' | 'onsen_beacon';
    }
  | { readonly kind: 'campaign_notes' };

/** Per-frame player steering input gathered from mouse, keyboard, and mobile controller. */
export interface MovementInput {
  /** Normalized screen-space horizontal axis (-1 left, +1 right). */
  readonly screenDx: number;
  /** Normalized screen-space vertical axis (-1 up, +1 down). */
  readonly screenDy: number;
  /** Continuous pointer hold target in continuous tile coordinates, if dragging mouse. */
  readonly pointerSteerTile: TileCoord | null;
}

/** Complete immutable simulation state for the Sapporo pixel game. */
export interface GameState {
  readonly alienX: number;
  readonly alienY: number;
  readonly alienZ: number;
  readonly direction: Direction;
  readonly eyeCount: 1 | 2;
  readonly actionMode: AlienActionMode;
  readonly actionTimerMs: number;
  readonly walkCycle: number;
  readonly distanceSinceLastFootprint: number;
  readonly footprintStepSide: -1 | 1;
  readonly nextFootprintId: number;
  readonly trackKind: TrackKind;
  readonly activePath: readonly TileCoord[];
  readonly destinationMarker: TileCoord | null;
  readonly pendingLandmarkId: LandmarkId | null;
  readonly nearbyLandmarkId: LandmarkId | null;
  readonly discoveredLandmarks: readonly LandmarkId[];
  readonly activeModal: ActiveModal;
  readonly speechBubble: string | null;
  readonly speechTimerMs: number;
  readonly footprints: readonly FootprintMark[];
  readonly snowParticles: readonly SnowParticle[];
  readonly sprayParticles: readonly SprayParticle[];
  readonly snowFxEnabled: boolean;
  readonly reducedMotion: boolean;
  readonly snowboardWaypoints: readonly TileCoord[];
  readonly snowboardWaypointIdx: number;
  readonly cameraX: number;
  readonly cameraY: number;
  readonly hasMovedOnce: boolean;
  readonly lastOmikujiId: string | null;
}
