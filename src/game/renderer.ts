import { computeDepthKey, tileToScreen } from './iso';
import { getElevationAt } from './mapData';
import type { PixelSprite, SpriteAtlas } from './pixelSprites';
import {
  ELEV_H,
  FOOTPRINT_TTL_MS,
  TILE_H,
  TILE_W,
  type FootprintMark,
  type GameState,
  type LandmarkDef,
  type LandmarkId,
  type SapporoMap,
  type ScreenPoint,
  type TileCoord,
  type TileKind,
} from './types';

/** Viewport pixel dimensions and device pixel ratio. */
export interface ViewportMetrics {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
}

/** Hover/cursor visual hints passed from the React input layer. */
export interface RenderInteractionHints {
  readonly hoveredTile: TileCoord | null;
  readonly hoveredLandmarkId: LandmarkId | null;
}

/** Computes crisp integer pixel scale factor for the current viewport and zoom preset. */
export function computeLogicalZoom(
  viewportWidth: number,
  zoomMode: 'close' | 'overview',
): number {
  if (zoomMode === 'overview') {
    return viewportWidth >= 900 ? 2 : 1.5;
  }
  return viewportWidth >= 960 ? 3 : 2;
}

/** Converts a DOM client coordinate on the canvas into logical isometric screen space. */
export function viewportPointToLogicalWorld(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  state: GameState,
  zoom: number,
): ScreenPoint {
  const localX = clientX - rect.left;
  const localY = clientY - rect.top;
  return {
    x: state.cameraX + (localX - rect.width / 2) / zoom,
    y: state.cameraY + (localY - rect.height / 2) / zoom,
  };
}

function tileColors(kind: TileKind, tx: number, ty: number): {
  top: string;
  accent: string;
  leftFace: string;
  rightFace: string;
} {
  const checker = (tx + ty) % 2 === 0;
  switch (kind) {
    case 'snow':
      return {
        top: checker ? '#EEF3F9' : '#E6EFF8',
        accent: '#FFFFFF',
        leftFace: '#B8CBE0',
        rightFace: '#9AB2CC',
      };
    case 'snow_path':
      return {
        top: checker ? '#E3ECF6' : '#DCE7F4',
        accent: '#EEF3F9',
        leftFace: '#B2C5DC',
        rightFace: '#94ACC8',
      };
    case 'plaza':
      return {
        top: checker ? '#DCE6F2' : '#D2DFEE',
        accent: '#EEF3F9',
        leftFace: '#94A3B8',
        rightFace: '#64748B',
      };
    case 'shrine_stone':
      return {
        top: checker ? '#CBD5E1' : '#C0CCDC',
        accent: '#E2E8F0',
        leftFace: '#64748B',
        rightFace: '#475569',
      };
    case 'shrine_step':
      return {
        top: '#94A3B8',
        accent: '#E2E8F0',
        leftFace: '#475569',
        rightFace: '#334155',
      };
    case 'ski_slope':
      return {
        top: checker ? '#F8FBFF' : '#EEF4FB',
        accent: '#FFFFFF',
        leftFace: '#C5D8EC',
        rightFace: '#A2BCD8',
      };
    case 'susukino_pave':
      return {
        top: checker ? '#334155' : '#293548',
        accent: '#475569',
        leftFace: '#1E293B',
        rightFace: '#0F172A',
      };
    case 'onsen_water':
      return {
        top: checker ? '#38BDF8' : '#0EA5E9',
        accent: '#BAE6FD',
        leftFace: '#475569',
        rightFace: '#334155',
      };
    case 'void':
    default:
      return {
        top: '#0B1324',
        accent: '#0B1324',
        leftFace: '#0B1324',
        rightFace: '#0B1324',
      };
  }
}

function drawIsoTileBlock(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tz: number,
  kind: TileKind,
  skirtDepthPx: number,
  timeMs: number,
): void {
  const topPt = tileToScreen(tx, ty, tz);
  const rightPt = tileToScreen(tx + 1, ty, tz);
  const bottomPt = tileToScreen(tx + 1, ty + 1, tz);
  const leftPt = tileToScreen(tx, ty + 1, tz);
  const colors = tileColors(kind, tx, ty);

  // Extruded front-left and front-right snow/stone block walls
  if (skirtDepthPx > 0) {
    ctx.fillStyle = colors.leftFace;
    ctx.beginPath();
    ctx.moveTo(leftPt.x, leftPt.y);
    ctx.lineTo(bottomPt.x, bottomPt.y);
    ctx.lineTo(bottomPt.x, bottomPt.y + skirtDepthPx);
    ctx.lineTo(leftPt.x, leftPt.y + skirtDepthPx);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.rightFace;
    ctx.beginPath();
    ctx.moveTo(bottomPt.x, bottomPt.y);
    ctx.lineTo(rightPt.x, rightPt.y);
    ctx.lineTo(rightPt.x, rightPt.y + skirtDepthPx);
    ctx.lineTo(bottomPt.x, bottomPt.y + skirtDepthPx);
    ctx.closePath();
    ctx.fill();
  }

  // Top isometric diamond face
  ctx.fillStyle = colors.top;
  ctx.beginPath();
  ctx.moveTo(topPt.x, topPt.y);
  ctx.lineTo(rightPt.x, rightPt.y);
  ctx.lineTo(bottomPt.x, bottomPt.y);
  ctx.lineTo(leftPt.x, leftPt.y);
  ctx.closePath();
  ctx.fill();

  // Subtle snow sparkle or stone joint pixel detail
  const centerX = topPt.x;
  const centerY = topPt.y + TILE_H / 2;
  if (kind === 'onsen_water') {
    const wave = Math.sin(timeMs * 0.004 + tx * 1.3 + ty) > 0 ? 1 : -1;
    ctx.fillStyle = colors.accent;
    ctx.fillRect(Math.round(centerX - 4 + wave), Math.round(centerY), 6, 1);
  } else if (kind === 'shrine_step') {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(Math.round(centerX - 6), Math.round(centerY - 2), 12, 1);
    ctx.fillRect(Math.round(centerX - 4), Math.round(centerY + 2), 10, 1);
  } else if (kind === 'susukino_pave') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(Math.round(centerX - 2), Math.round(centerY), 3, 1);
    if ((tx + ty) % 3 === 0) {
      // Faint snow dusting along Susukino curb
      ctx.fillStyle = 'rgba(238, 243, 249, 0.25)';
      ctx.fillRect(Math.round(centerX - 5), Math.round(centerY - 3), 4, 1);
    }
  } else if ((tx * 7 + ty * 13) % 5 === 0) {
    ctx.fillStyle = colors.accent;
    ctx.fillRect(Math.round(centerX - 2), Math.round(centerY - 1), 2, 1);
  }

  // Crisp subtle tile outline for plaza & stone tiles
  if (kind === 'plaza' || kind === 'shrine_stone') {
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.16)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
}

function drawEmbossedFootprint(
  ctx: CanvasRenderingContext2D,
  fp: FootprintMark,
): void {
  const life = Math.max(0, 1 - fp.ageMs / FOOTPRINT_TTL_MS);
  if (life <= 0.02) {
    return;
  }

  const perpX = -Math.sin(fp.angleRad) * fp.side * 0.13;
  const perpY = Math.cos(fp.angleRad) * fp.side * 0.13;
  const pt = tileToScreen(fp.x + perpX, fp.y + perpY, fp.z);
  const cx = Math.round(pt.x);
  const cy = Math.round(pt.y);

  const rimColor = `rgba(255, 255, 255, ${(0.85 * life).toFixed(3)})`;
  const innerShadow = `rgba(100, 125, 155, ${(0.38 * life).toFixed(3)})`;

  if (fp.kind === 'board') {
    ctx.fillStyle = rimColor;
    ctx.fillRect(cx - 4, cy + 1, 9, 2);
    ctx.fillStyle = innerShadow;
    ctx.fillRect(cx - 5, cy, 9, 2);
    return;
  }

  if (fp.kind === 'geta') {
    // Twin wooden sandal cleats
    ctx.fillStyle = rimColor;
    ctx.fillRect(cx - 2, cy, 2, 1);
    ctx.fillRect(cx + 1, cy + 1, 2, 1);
    ctx.fillStyle = innerShadow;
    ctx.fillRect(cx - 3, cy - 1, 2, 1);
    ctx.fillRect(cx, cy, 2, 1);
    return;
  }

  if (fp.kind === 'alien') {
    // 3-toed alien print pressed into snow + subtle cyan rim glint
    ctx.fillStyle = rimColor;
    ctx.fillRect(cx - 1, cy, 3, 2);
    ctx.fillRect(cx - 2, cy - 1, 1, 1);
    ctx.fillRect(cx, cy - 2, 1, 1);
    ctx.fillRect(cx + 2, cy - 1, 1, 1);

    ctx.fillStyle = innerShadow;
    ctx.fillRect(cx - 2, cy - 1, 3, 2);
    ctx.fillRect(cx - 3, cy - 2, 1, 1);
    ctx.fillRect(cx - 1, cy - 3, 1, 1);
    ctx.fillRect(cx + 1, cy - 2, 1, 1);

    ctx.fillStyle = `rgba(56, 189, 248, ${(0.45 * life).toFixed(3)})`;
    ctx.fillRect(cx - 1, cy - 1, 1, 1);
    return;
  }

  // Default winter boot tread
  ctx.fillStyle = rimColor;
  ctx.fillRect(cx - 1, cy, 3, 3);
  ctx.fillStyle = innerShadow;
  ctx.fillRect(cx - 2, cy - 1, 3, 3);
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: PixelSprite,
  sx: number,
  sy: number,
): void {
  ctx.drawImage(
    sprite.canvas,
    Math.round(sx - sprite.anchorX),
    Math.round(sy - sprite.anchorY),
  );
}

function drawLandmarkHighlightRing(
  ctx: CanvasRenderingContext2D,
  landmark: LandmarkDef,
  elev: number,
  color: string,
  pulse: number,
): void {
  const ix = landmark.interactTile.x;
  const iy = landmark.interactTile.y;
  const top = tileToScreen(ix, iy, elev);
  const right = tileToScreen(ix + 1, iy, elev);
  const bottom = tileToScreen(ix + 1, iy + 1, elev);
  const left = tileToScreen(ix, iy + 1, elev);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45 + 0.35 * pulse;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(top.x, top.y + 1);
  ctx.lineTo(right.x - 1, right.y);
  ctx.lineTo(bottom.x, bottom.y - 1);
  ctx.lineTo(left.x + 1, left.y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawBackgroundTwilight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeMs: number,
  reducedMotion: boolean,
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#091122');
  grad.addColorStop(0.55, '#13213B');
  grad.addColorStop(1, '#1E3252');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Twinkling twilight stars
  for (let i = 0; i < 34; i += 1) {
    const sx = ((i * 197 + 41) % Math.max(100, Math.floor(width)));
    const sy = ((i * 89 + 23) % Math.max(80, Math.floor(height * 0.48)));
    const twinkle = reducedMotion
      ? 0.65
      : 0.35 + 0.65 * Math.abs(Math.sin(timeMs * 0.0014 + i * 1.7));
    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(56, 189, 248, ${twinkle.toFixed(2)})`
        : `rgba(238, 243, 249, ${(twinkle * 0.8).toFixed(2)})`;
    ctx.fillRect(Math.floor(sx), Math.floor(sy), i % 5 === 0 ? 2 : 1, 1);
  }
}

function drawTvTowerClockAndBeacon(
  ctx: CanvasRenderingContext2D,
  towerScreen: ScreenPoint,
  timeMs: number,
  reducedMotion: boolean,
): void {
  // Digital clock readout on the TV Tower observation deck
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const clockStr = `${hh}:${mm}`;

  ctx.save();
  ctx.font = 'bold 5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#DF4B38';
  ctx.fillText(clockStr, Math.round(towerScreen.x), Math.round(towerScreen.y - 57));

  // Pulsing cyan beacon at the antenna tip
  const pulse = reducedMotion ? 0.8 : 0.4 + 0.6 * Math.abs(Math.sin(timeMs * 0.005));
  const tipX = Math.round(towerScreen.x);
  const tipY = Math.round(towerScreen.y - 108);
  ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * pulse).toFixed(2)})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 3 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawInWorldKanbanSign(
  ctx: CanvasRenderingContext2D,
  kanbanScreen: ScreenPoint,
  highlighted: boolean,
): void {
  const cx = Math.round(kanbanScreen.x);
  const cy = Math.round(kanbanScreen.y - 42);

  ctx.save();
  // Crisp snow-lit wooden plaque mounted right in front of TV Tower
  const boxW = 92;
  const boxH = 22;
  const left = Math.round(cx - boxW / 2);
  const top = Math.round(cy - boxH / 2);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(left - 1, top - 1, boxW + 2, boxH + 2);
  ctx.fillStyle = highlighted ? '#DF4B38' : '#F59E0B';
  ctx.fillRect(left, top, boxW, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(left - 1, top - 2, boxW + 2, 2); // Snow crest on placard

  ctx.font = 'bold 6.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#EEF3F9';
  ctx.fillText('From everywhere,', cx, top + 8);
  ctx.fillStyle = '#FCD34D';
  ctx.fillText('to Sapporo.', cx, top + 16);
  ctx.restore();
}

function drawSteamPuffs(
  ctx: CanvasRenderingContext2D,
  origin: ScreenPoint,
  timeMs: number,
  reducedMotion: boolean,
  count: number,
): void {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const phase = reducedMotion ? i * 0.3 : ((timeMs * 0.0009 + i * 0.33) % 1);
    const py = origin.y - phase * 16;
    const px = origin.x + Math.sin(phase * 6 + i * 2) * 2.5;
    const alpha = Math.max(0, 0.65 * (1 - phase));
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 3, 2);
  }
  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  anchor: ScreenPoint,
  text: string,
): void {
  ctx.save();
  ctx.font = 'bold 6px "Silkscreen", monospace';
  const paddingX = 5;
  const textWidth = ctx.measureText(text).width;
  const w = Math.ceil(textWidth + paddingX * 2);
  const h = 13;
  const x = Math.round(anchor.x - w / 2);
  const y = Math.round(anchor.y - 38);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#EEF3F9';
  ctx.fillRect(x, y, w, h);
  ctx.fillRect(Math.round(anchor.x - 1), y + h, 2, 3);

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(anchor.x), y + h / 2 + 0.5);
  ctx.restore();
}

function drawPromptTag(
  ctx: CanvasRenderingContext2D,
  anchor: ScreenPoint,
  label: string,
  accentColor: string,
): void {
  ctx.save();
  ctx.font = 'bold 5.5px "Silkscreen", monospace';
  const textWidth = ctx.measureText(label).width;
  const w = Math.ceil(textWidth + 10);
  const h = 12;
  const x = Math.round(anchor.x - w / 2);
  const y = Math.round(anchor.y);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = accentColor;
  ctx.fillRect(x, y, w, 1.5);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(x, y + 1.5, w, h - 1.5);

  ctx.fillStyle = '#EEF3F9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, Math.round(anchor.x), y + h / 2 + 0.5);
  ctx.restore();
}

function drawTwilightGlows(
  ctx: CanvasRenderingContext2D,
  timeMs: number,
  reducedMotion: boolean,
): void {
  const flicker = reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(timeMs * 0.005);
  const pools: Array<{
    x: number;
    y: number;
    z: number;
    offsetY: number;
    radius: number;
    rgba: string;
  }> = [
    // TV Tower deck & antenna cyan pulse
    { x: 20.5, y: 11.5, z: 0, offsetY: -60, radius: 34, rgba: `rgba(223, 75, 56, ${(0.22 * flicker).toFixed(3)})` },
    { x: 20.5, y: 11.5, z: 0, offsetY: -108, radius: 22, rgba: 'rgba(56, 189, 248, 0.20)' },
    // Snow Slogan Kanban warm lamps
    { x: 17.5, y: 12.5, z: 0, offsetY: -28, radius: 26, rgba: `rgba(245, 158, 11, ${(0.18 * flicker).toFixed(3)})` },
    // Susukino ramen & lantern alley
    { x: 17.5, y: 19.5, z: 0, offsetY: -20, radius: 32, rgba: `rgba(223, 75, 56, ${(0.22 * flicker).toFixed(3)})` },
    { x: 19.5, y: 18.0, z: 0, offsetY: -24, radius: 36, rgba: 'rgba(56, 189, 248, 0.16)' },
    // Hokkaido Jingu stone lanterns & Haiden glow
    { x: 5.5, y: 4.5, z: 1, offsetY: -18, radius: 28, rgba: `rgba(245, 158, 11, ${(0.18 * flicker).toFixed(3)})` },
    // Jozankei Onsen cyan wrist-beacon pool
    { x: 11.0, y: 20.0, z: 0, offsetY: -6, radius: 28, rgba: 'rgba(56, 189, 248, 0.18)' },
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const pool of pools) {
    const pt = tileToScreen(pool.x, pool.y, pool.z);
    const cy = pt.y + pool.offsetY;
    const grad = ctx.createRadialGradient(pt.x, cy, 1, pt.x, cy, pool.radius);
    grad.addColorStop(0, pool.rgba);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, cy, pool.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

interface DepthRenderable {
  readonly depth: number;
  readonly draw: () => void;
}

/**
 * Renders the full 2.5D isometric pixel-art Sapporo frame onto the viewport canvas.
 */
export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  map: SapporoMap,
  atlas: SpriteAtlas,
  viewport: ViewportMetrics,
  zoom: number,
  hints: RenderInteractionHints,
  timeMs: number,
): void {
  const { width, height, dpr } = viewport;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;

  drawBackgroundTwilight(ctx, width, height, timeMs, state.reducedMotion);

  const camOffsetX = width / 2 - state.cameraX * zoom;
  const camOffsetY = height / 2 - state.cameraY * zoom;

  ctx.save();
  ctx.translate(camOffsetX, camOffsetY);
  ctx.scale(zoom, zoom);
  ctx.imageSmoothingEnabled = false;

  // 1. Terrain tiles in isometric painter order
  for (let sum = 0; sum <= (map.width - 1) * 2; sum += 1) {
    for (let tx = 0; tx < map.width; tx += 1) {
      const ty = sum - tx;
      if (ty < 0 || ty >= map.height) {
        continue;
      }
      const kind = map.tiles[ty][tx];
      if (kind === 'void') {
        continue;
      }
      const elev = map.elevations[ty][tx];
      const nextRightVoid = tx + 1 >= map.width || map.tiles[ty][tx + 1] === 'void';
      const nextLeftVoid = ty + 1 >= map.height || map.tiles[ty + 1][tx] === 'void';
      const neighborMinElev = Math.min(
        tx + 1 < map.width ? map.elevations[ty][tx + 1] : 0,
        ty + 1 < map.height ? map.elevations[ty + 1][tx] : 0,
      );
      const skirtDepth =
        nextRightVoid || nextLeftVoid
          ? elev * ELEV_H + 12
          : Math.max(0, (elev - neighborMinElev) * ELEV_H);

      drawIsoTileBlock(ctx, tx, ty, elev, kind, skirtDepth, timeMs);
    }
  }

  // 2. Pressed snow footprints
  for (const fp of state.footprints) {
    drawEmbossedFootprint(ctx, fp);
  }

  // 3. Landmark interaction rings & cursor overlays
  const pulse = state.reducedMotion ? 0.6 : 0.5 + 0.5 * Math.sin(timeMs * 0.004);
  for (const lm of map.landmarks) {
    const isHighlighted =
      hints.hoveredLandmarkId === lm.id || state.nearbyLandmarkId === lm.id;
    const isDiscovered = state.discoveredLandmarks.includes(lm.id);
    if (isHighlighted || !isDiscovered) {
      const elev = getElevationAt(map, lm.interactTile.x, lm.interactTile.y);
      drawLandmarkHighlightRing(
        ctx,
        lm,
        elev,
        isHighlighted ? '#F59E0B' : lm.beaconColor,
        pulse,
      );
    }
  }

  if (hints.hoveredTile) {
    const hx = hints.hoveredTile.x;
    const hy = hints.hoveredTile.y;
    const hz = getElevationAt(map, hx, hy);
    const tPt = tileToScreen(hx, hy, hz);
    const rPt = tileToScreen(hx + 1, hy, hz);
    const bPt = tileToScreen(hx + 1, hy + 1, hz);
    const lPt = tileToScreen(hx, hy + 1, hz);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tPt.x, tPt.y);
    ctx.lineTo(rPt.x, rPt.y);
    ctx.lineTo(bPt.x, bPt.y);
    ctx.lineTo(lPt.x, lPt.y);
    ctx.closePath();
    ctx.stroke();
  }

  if (state.destinationMarker) {
    const dx = state.destinationMarker.x;
    const dy = state.destinationMarker.y;
    const dz = getElevationAt(map, dx, dy);
    const dPt = tileToScreen(dx + 0.5, dy + 0.5, dz);
    const bob = state.reducedMotion ? 0 : Math.sin(timeMs * 0.008) * 2;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(Math.round(dPt.x - 3), Math.round(dPt.y - 6 + bob), 6, 4);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(Math.round(dPt.x - 2), Math.round(dPt.y - 5 + bob), 4, 2);
  }

  // Pulsing cyan wrist-beacon wave at Jozankei Onsen stone
  const onsenStonePt = tileToScreen(10.5, 19.5, 0);
  const beaconRadius = state.reducedMotion ? 10 : 6 + ((timeMs * 0.018) % 18);
  const beaconAlpha = Math.max(0, 0.55 * (1 - (beaconRadius - 6) / 18));
  ctx.save();
  ctx.strokeStyle = `rgba(56, 189, 248, ${beaconAlpha.toFixed(2)})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(
    onsenStonePt.x,
    onsenStonePt.y - 4,
    beaconRadius,
    beaconRadius * 0.5,
    0,
    0,
    Math.PI * 2,
  );
  ctx.stroke();
  ctx.restore();

  // 4. Depth-sorted architecture, NPCs, and playable alien
  const renderables: DepthRenderable[] = [];

  for (const prop of map.props) {
    const sprite = atlas.scenery[prop.kind];
    const screenPt = tileToScreen(prop.x, prop.y, prop.z);
    renderables.push({
      depth: computeDepthKey(prop.x, prop.y, prop.depthBias),
      draw: () => {
        drawSprite(ctx, sprite, screenPt.x, screenPt.y);
        if (prop.kind === 'tv_tower') {
          drawTvTowerClockAndBeacon(ctx, screenPt, timeMs, state.reducedMotion);
        } else if (prop.kind === 'ramen_stall') {
          drawSteamPuffs(
            ctx,
            { x: screenPt.x - 2, y: screenPt.y - 20 },
            timeMs,
            state.reducedMotion,
            3,
          );
        }
      },
    });
  }

  for (const npc of map.npcs) {
    const npcSprite = atlas.npcs[npc.kind];
    const nPt = tileToScreen(npc.x, npc.y, npc.z);
    const swayY = state.reducedMotion
      ? 0
      : Math.sin(timeMs * 0.003 + npc.phaseOffset) > 0.65
        ? -1
        : 0;
    renderables.push({
      depth: computeDepthKey(npc.x, npc.y, 0.3),
      draw: () => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fillRect(Math.round(nPt.x - 5), Math.round(nPt.y - 1), 10, 3);
        drawSprite(ctx, npcSprite, nPt.x, nPt.y + swayY);
      },
    });
  }

  // Playable alien entity
  const alienPt = tileToScreen(state.alienX, state.alienY, state.alienZ);
  let alienSprite: PixelSprite;
  if (state.actionMode === 'snowboarding') {
    alienSprite = atlas.alienSnowboard;
  } else if (state.actionMode === 'onsen_soak') {
    alienSprite = atlas.alienOnsen;
  } else {
    const walkFrame: 0 | 1 | 2 =
      state.actionMode === 'walking'
        ? (Math.floor(state.walkCycle) % 2 === 0 ? 1 : 2)
        : 0;
    alienSprite =
      atlas.alienWalk[`${state.direction}_${walkFrame}_${state.eyeCount}`] ??
      atlas.alienWalk.se_0_1;
  }

  renderables.push({
    depth: computeDepthKey(state.alienX, state.alienY, 0.32),
    draw: () => {
      // Crisp oval snow shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(Math.round(alienPt.x - 6), Math.round(alienPt.y - 1), 12, 3);
      drawSprite(ctx, alienSprite, alienPt.x, alienPt.y);

      if (state.actionMode === 'onsen_soak') {
        drawSteamPuffs(
          ctx,
          { x: alienPt.x, y: alienPt.y - 8 },
          timeMs,
          state.reducedMotion,
          4,
        );
      }
    },
  });

  renderables.sort((a, b) => a.depth - b.depth);
  for (const item of renderables) {
    item.draw();
  }

  // Onsen water steam puffs
  const onsenWaterCenter = tileToScreen(11.5, 20.8, 0);
  drawSteamPuffs(ctx, onsenWaterCenter, timeMs + 400, state.reducedMotion, 4);

  // Snowboard powder spray particles
  for (const sp of state.sprayParticles) {
    const sPt = tileToScreen(sp.x, sp.y, sp.z);
    const alpha = Math.max(0, 1 - sp.ageMs / sp.ttlMs);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(sPt.x), Math.round(sPt.y - 2), 2, 2);
  }

  // 5. In-world Slogan Kanban placard directly in front of Sapporo TV Tower
  const kanbanBase = tileToScreen(17.5, 12.5, 0);
  const kanbanHighlighted =
    hints.hoveredLandmarkId === 'slogan_kanban' ||
    state.nearbyLandmarkId === 'slogan_kanban';
  drawInWorldKanbanSign(ctx, kanbanBase, kanbanHighlighted);

  // 6. Contextual landmark prompt & alien speech bubble
  const activePromptLandmarkId = hints.hoveredLandmarkId ?? state.nearbyLandmarkId;
  if (activePromptLandmarkId && state.activeModal.kind === 'none') {
    const lm = map.landmarks.find((l) => l.id === activePromptLandmarkId);
    if (lm) {
      const cx = (lm.minX + lm.maxX + 1) * 0.5;
      const cy = (lm.minY + lm.maxY + 1) * 0.5;
      const cz = getElevationAt(map, Math.floor(cx), Math.floor(cy));
      const lmPt = tileToScreen(cx, cy, cz);
      const yOffset = lm.id === 'slogan_kanban' ? -60 : -Math.min(72, lm.hoverHeightPx + 6);
      drawPromptTag(
        ctx,
        { x: lmPt.x, y: lmPt.y + yOffset },
        `${lm.title} · ${lm.actionLabel}`,
        lm.beaconColor,
      );
    }
  }

  if (state.speechBubble && state.activeModal.kind === 'none') {
    drawSpeechBubble(ctx, alienPt, state.speechBubble);
  }

  // 7. Warm twilight lantern & neon glows
  drawTwilightGlows(ctx, timeMs, state.reducedMotion);

  // 8. Gentle falling pixel snowfall across viewport window
  if (state.snowFxEnabled) {
    for (const flake of state.snowParticles) {
      const fx = Math.round(state.cameraX + flake.x);
      const fy = Math.round(state.cameraY + flake.y);
      ctx.fillStyle =
        flake.depth > 0.85
          ? 'rgba(255, 255, 255, 0.82)'
          : 'rgba(226, 238, 252, 0.52)';
      ctx.fillRect(fx, fy, flake.size, flake.size);
    }
  }

  ctx.restore();
}

/** Exports logical isometric tile constants for external layout debugging. */
export const ISO_TILE_DIMENSIONS = {
  width: TILE_W,
  height: TILE_H,
} as const;
