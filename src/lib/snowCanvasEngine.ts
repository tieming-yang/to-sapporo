/** Duration in milliseconds before non-permanent autonomous prints fade out. */
export const STAMP_TTL_MS = 18_000;

/** Maximum concurrent non-permanent footprints retained on canvas. */
export const MAX_USER_STAMPS = 72;

/** Target number of active autonomous footprint walkers traversing open snow. */
export const TARGET_ACTIVE_WALKERS = 3;

/** Six distinct winter footprint shapes extracted from the Direction C reference. */
export type AutoFootprintShape =
  | 'boot'
  | 'geta'
  | 'snowshoe'
  | 'fox'
  | 'bird'
  | 'alien';

/** Exhaustive ordered list of autonomous snow footprint shapes. */
export const ALL_FOOTPRINT_SHAPES: readonly AutoFootprintShape[] = [
  'boot',
  'geta',
  'snowshoe',
  'fox',
  'bird',
  'alien',
];

/** Optional map of preloaded risograph footprint PNG sprites keyed by shape. */
export type FootprintSpriteMap = Readonly<
  Partial<Record<AutoFootprintShape, CanvasImageSource>>
>;

/** Stamped risograph footprint impression on the Layer 0 snow-paper canvas. */
export interface SnowFootprintStamp {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly angleRad: number;
  readonly side: -1 | 1;
  readonly shape: AutoFootprintShape;
  readonly ageMs: number;
  readonly permanent: boolean;
}

/** Unseen winter traveller or creature walking autonomously across the snowfield. */
export interface AutonomousWalker {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly headingRad: number;
  readonly turnRateRad: number;
  readonly shape: AutoFootprintShape;
  readonly stepTimerMs: number;
  readonly stepIntervalMs: number;
  readonly stridePx: number;
  readonly stepsRemaining: number;
  readonly side: -1 | 1;
}

/** Subtle risograph snow speck drifting lazily across the paper ground. */
export interface FallingSnowflake {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly opacity: number;
}

/** Complete immutable state for the Layer 0 autonomous risograph snow canvas. */
export interface SnowCanvasState {
  readonly stamps: readonly SnowFootprintStamp[];
  readonly walkers: readonly AutonomousWalker[];
  readonly snowflakes: readonly FallingSnowflake[];
  readonly nextStampId: number;
  readonly nextWalkerId: number;
  readonly spawnCooldownMs: number;
  readonly rngSeed: number;
  readonly reducedMotion: boolean;
}

function nextRandom(seed: number): { readonly value: number; readonly nextSeed: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return {
    value: nextSeed / 4294967296,
    nextSeed,
  };
}

function pickFrom<T>(items: readonly T[], seed: number): { readonly item: T; readonly nextSeed: number } {
  const { value, nextSeed } = nextRandom(seed);
  const idx = Math.min(items.length - 1, Math.floor(value * items.length));
  return { item: items[idx], nextSeed };
}

function randomInRange(
  min: number,
  max: number,
  seed: number,
): { readonly value: number; readonly nextSeed: number } {
  const { value, nextSeed } = nextRandom(seed);
  return { value: min + (max - min) * value, nextSeed };
}

/**
 * Generates subtle pre-stamped outer left and right margin trails matching
 * the Direction C reference (boots, wooden geta, snow prints, fox paws,
 * bird prints, and 3-toed alien tracks).
 */
export function createAmbientMarginTracks(
  viewportWidth: number,
  viewportHeight: number,
): readonly SnowFootprintStamp[] {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);
  const stamps: SnowFootprintStamp[] = [];
  let id = 1;

  // Outer left margin curving gently downward (boot, geta, snowshoe)
  const leftBaseX = Math.max(20, Math.min(84, width * 0.044));
  const leftShapes: readonly AutoFootprintShape[] = ['boot', 'geta', 'snowshoe'];
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const rawX = leftBaseX + Math.sin(t * 2.1) * 14 + t * 16;
    stamps.push({
      id,
      x: Math.min(width * 0.11, rawX),
      y: 62 + t * Math.min(540, height - 120),
      angleRad: Math.PI / 2 - 0.18,
      side: i % 2 === 0 ? -1 : 1,
      shape: leftShapes[Math.floor((i / 8) * leftShapes.length)] ?? 'boot',
      ageMs: 0,
      permanent: true,
    });
    id += 1;
  }

  // Outer right margin curving gently downward (fox, bird, alien)
  const rightBaseX = width - Math.max(20, Math.min(84, width * 0.044));
  const rightShapes: readonly AutoFootprintShape[] = ['fox', 'bird', 'alien'];
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const rawX = rightBaseX - Math.sin(t * 2.3) * 14 - t * 16;
    stamps.push({
      id,
      x: Math.max(width * 0.89, rawX),
      y: 72 + t * Math.min(540, height - 130),
      angleRad: Math.PI / 2 + 0.15,
      side: i % 2 === 0 ? -1 : 1,
      shape: rightShapes[Math.floor((i / 8) * rightShapes.length)] ?? 'alien',
      ageMs: 0,
      permanent: true,
    });
    id += 1;
  }

  return stamps;
}

function createInitialSnowflakes(
  viewportWidth: number,
  viewportHeight: number,
): readonly FallingSnowflake[] {
  const w = Math.max(320, viewportWidth);
  const h = Math.max(480, viewportHeight);
  const flakes: FallingSnowflake[] = [];

  for (let i = 0; i < 40; i += 1) {
    const depth = 0.45 + ((i * 23) % 55) / 100;
    flakes.push({
      x: (i * 97 + 19) % Math.floor(w),
      y: (i * 151 + 43) % Math.floor(h),
      radius: i % 5 === 0 ? 1.8 : 1.1,
      speedY: 16 + depth * 26,
      driftX: -7 + ((i * 13) % 15),
      opacity: 0.2 + depth * 0.28,
    });
  }

  return flakes;
}

function spawnWalker(
  walkerId: number,
  viewportWidth: number,
  viewportHeight: number,
  initialSeed: number,
): { readonly walker: AutonomousWalker; readonly nextSeed: number } {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);
  let seed = initialSeed;

  const shapePick = pickFrom(ALL_FOOTPRINT_SHAPES, seed);
  seed = shapePick.nextSeed;

  const laneRoll = nextRandom(seed);
  seed = laneRoll.nextSeed;

  // Strictly outer left (1.5%..10.5%) or outer right (89.5%..98.5%) margins
  let startX: number;
  let startY: number;
  let baseHeading: number;

  if (laneRoll.value < 0.5) {
    const xR = randomInRange(width * 0.015, width * 0.105, seed);
    seed = xR.nextSeed;
    const yR = randomInRange(height * 0.05, height * 0.72, seed);
    seed = yR.nextSeed;
    startX = xR.value;
    startY = yR.value;
    baseHeading = laneRoll.value < 0.25 ? Math.PI * 0.48 : -Math.PI * 0.48;
  } else {
    const xR = randomInRange(width * 0.895, width * 0.985, seed);
    seed = xR.nextSeed;
    const yR = randomInRange(height * 0.05, height * 0.72, seed);
    seed = yR.nextSeed;
    startX = xR.value;
    startY = yR.value;
    baseHeading = laneRoll.value < 0.75 ? Math.PI * 0.52 : -Math.PI * 0.52;
  }

  const headingJitter = randomInRange(-0.14, 0.14, seed);
  seed = headingJitter.nextSeed;
  const turnR = randomInRange(-0.045, 0.045, seed);
  seed = turnR.nextSeed;
  const intervalR = randomInRange(560, 840, seed);
  seed = intervalR.nextSeed;
  const strideR = randomInRange(34, 46, seed);
  seed = strideR.nextSeed;
  const stepsR = randomInRange(9, 18, seed);
  seed = stepsR.nextSeed;

  return {
    walker: {
      id: walkerId,
      x: startX,
      y: startY,
      headingRad: baseHeading + headingJitter.value,
      turnRateRad: turnR.value,
      shape: shapePick.item,
      stepTimerMs: 360,
      stepIntervalMs: Math.round(intervalR.value),
      stridePx: Math.round(strideR.value),
      stepsRemaining: Math.round(stepsR.value),
      side: walkerId % 2 === 0 ? -1 : 1,
    },
    nextSeed: seed,
  };
}

/**
 * Creates the initial Layer 0 snow-paper state with pre-stamped outer-margin
 * reference tracks and autonomous multi-shape winter walkers.
 */
export function createSnowCanvasState(
  viewportWidth: number,
  viewportHeight: number,
  reducedMotion: boolean,
  initialSeed = 19720203,
): SnowCanvasState {
  const permanentTracks = createAmbientMarginTracks(viewportWidth, viewportHeight);
  let seed = initialSeed;
  const walkers: AutonomousWalker[] = [];
  let nextWalkerId = 1;

  for (let i = 0; i < TARGET_ACTIVE_WALKERS; i += 1) {
    const spawned = spawnWalker(nextWalkerId, viewportWidth, viewportHeight, seed);
    walkers.push(spawned.walker);
    seed = spawned.nextSeed;
    nextWalkerId += 1;
  }

  return {
    stamps: permanentTracks,
    walkers,
    snowflakes: createInitialSnowflakes(viewportWidth, viewportHeight),
    nextStampId: permanentTracks.length + 1,
    nextWalkerId,
    spawnCooldownMs: 1400,
    rngSeed: seed,
    reducedMotion,
  };
}

function appendTransientStamp(
  stamps: readonly SnowFootprintStamp[],
  newStamp: SnowFootprintStamp,
): readonly SnowFootprintStamp[] {
  const permanentOnly = stamps.filter((s) => s.permanent);
  const transientOnly = stamps.filter((s) => !s.permanent);
  const nextTransient = [...transientOnly, newStamp].slice(-MAX_USER_STAMPS);
  return [...permanentOnly, ...nextTransient];
}

/**
 * Advances autonomous multi-shape footprint walkers inside outer snow margins,
 * ages transient prints over 18 seconds, and updates falling snow specks.
 */
export function stepSnowCanvasState(
  state: SnowCanvasState,
  rawDtMs: number,
  viewportWidth: number,
  viewportHeight: number,
  snowFxEnabled: boolean,
): SnowCanvasState {
  const dtMs = Math.max(0, Math.min(50, rawDtMs));
  const dtSec = dtMs / 1000;
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);

  let stamps: readonly SnowFootprintStamp[] = state.stamps
    .map((stamp) => (stamp.permanent ? stamp : { ...stamp, ageMs: stamp.ageMs + dtMs }))
    .filter((stamp) => stamp.permanent || stamp.ageMs < STAMP_TTL_MS);

  if (state.reducedMotion) {
    return {
      ...state,
      stamps,
    };
  }

  let nextStampId = state.nextStampId;
  let nextWalkerId = state.nextWalkerId;
  let seed = state.rngSeed;
  const updatedWalkers: AutonomousWalker[] = [];

  for (const walker of state.walkers) {
    const accumMs = walker.stepTimerMs + dtMs;
    if (accumMs < walker.stepIntervalMs) {
      updatedWalkers.push({ ...walker, stepTimerMs: accumMs });
      continue;
    }

    const nextHeading = walker.headingRad + walker.turnRateRad;
    const nx = walker.x + Math.cos(nextHeading) * walker.stridePx;
    const ny = walker.y + Math.sin(nextHeading) * walker.stridePx;
    const nextStepsRemaining = walker.stepsRemaining - 1;

    const inVerticalBounds = ny >= -20 && ny <= height + 20;
    const inMarginLane =
      (nx >= width * 0.01 && nx <= width * 0.13) ||
      (nx >= width * 0.87 && nx <= width * 0.99);
    if (!inVerticalBounds || !inMarginLane) {
      continue;
    }

    stamps = appendTransientStamp(stamps, {
      id: nextStampId,
      x: nx,
      y: ny,
      angleRad: nextHeading,
      side: walker.side,
      shape: walker.shape,
      ageMs: 0,
      permanent: false,
    });
    nextStampId += 1;

    if (nextStepsRemaining > 0) {
      updatedWalkers.push({
        ...walker,
        x: nx,
        y: ny,
        headingRad: nextHeading,
        stepTimerMs: accumMs - walker.stepIntervalMs,
        stepsRemaining: nextStepsRemaining,
        side: walker.side === 1 ? -1 : 1,
      });
    }
  }

  let spawnCooldownMs = Math.max(0, state.spawnCooldownMs - dtMs);
  if (updatedWalkers.length < TARGET_ACTIVE_WALKERS && spawnCooldownMs === 0) {
    const spawned = spawnWalker(nextWalkerId, width, height, seed);
    updatedWalkers.push(spawned.walker);
    seed = spawned.nextSeed;
    nextWalkerId += 1;
    const cd = randomInRange(1200, 2200, seed);
    seed = cd.nextSeed;
    spawnCooldownMs = Math.round(cd.value);
  }

  const snowflakes = snowFxEnabled
    ? state.snowflakes.map((flake) => {
        let ny = flake.y + flake.speedY * dtSec;
        let nx = flake.x + flake.driftX * dtSec;
        if (ny > height + 8) {
          ny = -8;
        }
        if (nx < -8) {
          nx = width + 8;
        } else if (nx > width + 8) {
          nx = -8;
        }
        return { ...flake, x: nx, y: ny };
      })
    : state.snowflakes;

  return {
    ...state,
    stamps,
    walkers: updatedWalkers,
    snowflakes,
    nextStampId,
    nextWalkerId,
    spawnCooldownMs,
    rngSeed: seed,
  };
}

function getSpriteSize(sprite: CanvasImageSource): { width: number; height: number } {
  if ('naturalWidth' in sprite) {
    return {
      width: (sprite as HTMLImageElement).naturalWidth,
      height: (sprite as HTMLImageElement).naturalHeight,
    };
  }
  if ('width' in sprite && 'height' in sprite) {
    return {
      width: Number(sprite.width) || 0,
      height: Number(sprite.height) || 0,
    };
  }
  return { width: 0, height: 0 };
}

/**
 * Draws a single footprint using the extracted transparent risograph PNG
 * sprite from the reference poster (with a subtle ink dot fallback before load).
 */
export function drawRisographFootprint(
  ctx: CanvasRenderingContext2D,
  stamp: SnowFootprintStamp,
  opacityScale = 1,
  sprites?: FootprintSpriteMap,
): void {
  const rawLife = stamp.permanent
    ? 0.92
    : Math.max(0, 1 - stamp.ageMs / STAMP_TTL_MS);
  const alpha = rawLife * opacityScale;
  if (alpha <= 0.02) {
    return;
  }

  const lateral = stamp.side * 9;
  const ox = -Math.sin(stamp.angleRad) * lateral;
  const oy = Math.cos(stamp.angleRad) * lateral;

  ctx.save();
  ctx.translate(stamp.x + ox, stamp.y + oy);
  ctx.rotate(stamp.angleRad + Math.PI / 2);
  ctx.globalAlpha = Math.min(1, alpha);

  const sprite = sprites?.[stamp.shape];
  if (sprite) {
    const dims = getSpriteSize(sprite);
    if (dims.width > 0 && dims.height > 0) {
      const spriteScale = 0.82;
      const drawW = dims.width * spriteScale;
      const drawH = dims.height * spriteScale;
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
      return;
    }
  }

  // Minimal fallback while sprites finish decoding in the browser
  ctx.fillStyle = 'rgba(24, 54, 96, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders the full Layer 0 risograph snow-paper canvas (extracted reference
 * footprint sprites and soft ink-speck snowfall).
 */
export function renderSnowCanvasFrame(
  ctx: CanvasRenderingContext2D,
  state: SnowCanvasState,
  viewportWidth: number,
  viewportHeight: number,
  dpr: number,
  snowFxEnabled: boolean,
  sprites?: FootprintSpriteMap,
): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewportWidth, viewportHeight);

  const opacityScale = viewportWidth < 760 ? 0.24 : 1;
  for (const stamp of state.stamps) {
    drawRisographFootprint(ctx, stamp, opacityScale, sprites);
  }

  if (snowFxEnabled) {
    for (const flake of state.snowflakes) {
      ctx.fillStyle = `rgba(24, 54, 96, ${(flake.opacity * 0.42).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
