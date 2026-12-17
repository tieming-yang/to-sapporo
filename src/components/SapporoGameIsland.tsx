import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactElement,
} from 'react';
import {
  SEED_GUESTBOOK_ENTRIES,
  createLocalStorageGuestbookRepository,
} from '../data/guestbookRepository';
import { parseCampaignUrlParams } from '../data/urlParams';
import { screenToTile, screenToTileExact } from '../game/iso';
import {
  SAPPORO_MAP,
  findLandmarkAtScreenPoint,
  getDistrictNameAt,
} from '../game/mapData';
import { createSpriteAtlas, type SpriteAtlas } from '../game/pixelSprites';
import {
  computeLogicalZoom,
  renderGameFrame,
  viewportPointToLogicalWorld,
  type RenderInteractionHints,
} from '../game/renderer';
import {
  closeActiveModal,
  commandInteractWithLandmark,
  commandWalkToTile,
  createInitialGameState,
  openLandmarkModal,
  spawnGuestbookBurst,
  startSnowboardRun,
  stepSimulation,
} from '../game/simulation';
import type {
  ActiveModal,
  GameState,
  LandmarkId,
  TileCoord,
  TrackKind,
} from '../game/types';
import { CampaignNotesModal } from './CampaignNotesModal';
import { GameHud } from './GameHud';
import { GuestbookModal } from './GuestbookModal';
import { KanbanModal } from './KanbanModal';
import { LandmarkModal } from './LandmarkModal';
import { MobileController } from './MobileController';
import { VideoReelModal } from './VideoReelModal';

const TRACK_CYCLE: readonly TrackKind[] = ['alien', 'boot', 'board', 'geta'];

interface HudSnapshot {
  readonly districtName: string;
  readonly eyeCount: 1 | 2;
  readonly discoveredLandmarks: readonly LandmarkId[];
  readonly nearbyLandmarkId: LandmarkId | null;
  readonly activeModal: ActiveModal;
  readonly snowFxEnabled: boolean;
  readonly trackKind: TrackKind;
  readonly hasMovedOnce: boolean;
  readonly lastOmikujiId: string | null;
}

function snapshotFromGameState(state: GameState): HudSnapshot {
  return {
    districtName: getDistrictNameAt(state.alienX, state.alienY),
    eyeCount: state.eyeCount,
    discoveredLandmarks: state.discoveredLandmarks,
    nearbyLandmarkId: state.nearbyLandmarkId,
    activeModal: state.activeModal,
    snowFxEnabled: state.snowFxEnabled,
    trackKind: state.trackKind,
    hasMovedOnce: state.hasMovedOnce,
    lastOmikujiId: state.lastOmikujiId,
  };
}

function snapshotsEqual(a: HudSnapshot, b: HudSnapshot): boolean {
  return (
    a.districtName === b.districtName &&
    a.eyeCount === b.eyeCount &&
    a.discoveredLandmarks.length === b.discoveredLandmarks.length &&
    a.nearbyLandmarkId === b.nearbyLandmarkId &&
    a.activeModal.kind === b.activeModal.kind &&
    (a.activeModal.kind === 'landmark' && b.activeModal.kind === 'landmark'
      ? a.activeModal.landmarkId === b.activeModal.landmarkId
      : true) &&
    (a.activeModal.kind === 'tv_tower' && b.activeModal.kind === 'tv_tower'
      ? a.activeModal.initialClipId === b.activeModal.initialClipId
      : true) &&
    a.snowFxEnabled === b.snowFxEnabled &&
    a.trackKind === b.trackKind &&
    a.hasMovedOnce === b.hasMovedOnce &&
    a.lastOmikujiId === b.lastOmikujiId
  );
}

const emptySubscribe = (): (() => void) => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function useSearchString(): string {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('popstate', notify);
      return () => window.removeEventListener('popstate', notify);
    },
    () => window.location.search,
    () => '',
  );
}

function useCompactTouchDevice(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('resize', notify);
      return () => window.removeEventListener('resize', notify);
    },
    () => window.innerWidth < 820 || (navigator.maxTouchPoints ?? 0) > 0,
    () => false,
  );
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      mql.addEventListener('change', notify);
      return () => mql.removeEventListener('change', notify);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export interface SapporoGameIslandProps {
  readonly compareHref?: string;
}

/**
 * Full-screen interactive 2.5D isometric Sapporo pixel-art game island.
 * Coordinates canvas simulation, desktop mouse/keyboard controls, mobile
 * virtual controller, localStorage snow guestbook, and diegetic campaign modals.
 */
export function SapporoGameIsland({ compareHref }: SapporoGameIslandProps = {}): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();
  const isCompactTouch = useCompactTouchDevice();
  const prefersReducedMotion = usePrefersReducedMotion();

  const urlParams = useMemo(
    () => parseCampaignUrlParams(searchString),
    [searchString],
  );

  const [reviewAutoDismissed, setReviewAutoDismissed] = useState(false);
  const [zoomMode, setZoomMode] = useState<'close' | 'overview'>('close');
  const [mobilePadOverride, setMobilePadOverride] = useState<boolean | null>(null);
  const [cursorPointer, setCursorPointer] = useState(false);
  const [guestbookVersion, setGuestbookVersion] = useState(0);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    snapshotFromGameState(createInitialGameState(false)),
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atlasRef = useRef<SpriteAtlas | null>(null);
  const simRef = useRef<GameState>(createInitialGameState(false));
  const hintsRef = useRef<RenderInteractionHints>({
    hoveredTile: null,
    hoveredLandmarkId: null,
  });
  const keysPressedRef = useRef<Set<string>>(new Set());
  const stickVectorRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const pointerStateRef = useRef<{
    isDown: boolean;
    pointerId: number | null;
    downClientX: number;
    downClientY: number;
    isSteerDragging: boolean;
    steerTile: TileCoord | null;
  }>({
    isDown: false,
    pointerId: null,
    downClientX: 0,
    downClientY: 0,
    isSteerDragging: false,
    steerTile: null,
  });
  const zoomModeRef = useRef<'close' | 'overview'>('close');

  const showMobileController = mobilePadOverride ?? isCompactTouch;

  const guestbookRepo = useMemo(
    () => (isHydrated ? createLocalStorageGuestbookRepository() : null),
    [isHydrated],
  );

  const guestbookResult = useMemo(() => {
    void guestbookVersion;
    if (!guestbookRepo) {
      return { status: 'ok' as const, entries: SEED_GUESTBOOK_ENTRIES };
    }
    return guestbookRepo.loadEntries();
  }, [guestbookRepo, guestbookVersion]);

  const applySimUpdate = useCallback((updater: (prev: GameState) => GameState): void => {
    const next = updater(simRef.current);
    simRef.current = next;
    const nextHud = snapshotFromGameState(next);
    setHud((prevHud) => (snapshotsEqual(prevHud, nextHud) ? prevHud : nextHud));
  }, []);

  // Keep reduced-motion & zoom refs synchronized with simulation
  useEffect(() => {
    zoomModeRef.current = zoomMode;
  }, [zoomMode]);

  useEffect(() => {
    const prev = simRef.current;
    if (prev.reducedMotion !== prefersReducedMotion) {
      simRef.current = {
        ...prev,
        reducedMotion: prefersReducedMotion,
        snowFxEnabled: prefersReducedMotion ? false : prev.snowFxEnabled,
      };
    }
  }, [prefersReducedMotion]);

  // Keyboard controls (WASD / Arrows / E / Space / Escape)
  useEffect(() => {
    const handleKeyDown = (ev: KeyboardEvent): void => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (ev.key === 'Escape') {
        if (simRef.current.activeModal.kind !== 'none') {
          applySimUpdate((prev) => closeActiveModal(prev));
          return;
        }
        setReviewAutoDismissed(true);
        return;
      }

      if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
        if (simRef.current.activeModal.kind === 'none' && simRef.current.nearbyLandmarkId) {
          ev.preventDefault();
          const lmId = simRef.current.nearbyLandmarkId;
          applySimUpdate((prev) => openLandmarkModal(prev, lmId));
        }
        return;
      }

      const lower = ev.key.toLowerCase();
      if (
        lower === 'w' ||
        lower === 'a' ||
        lower === 's' ||
        lower === 'd' ||
        ev.key.startsWith('Arrow')
      ) {
        keysPressedRef.current.add(ev.key);
      }
    };

    const handleKeyUp = (ev: KeyboardEvent): void => {
      keysPressedRef.current.delete(ev.key);
    };

    const handleBlur = (): void => {
      keysPressedRef.current.clear();
      stickVectorRef.current = { dx: 0, dy: 0 };
      pointerStateRef.current.isDown = false;
      pointerStateRef.current.steerTile = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [applySimUpdate]);

  // Main Canvas ResizeObserver + requestAnimationFrame game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    if (!atlasRef.current) {
      atlasRef.current = createSpriteAtlas();
    }

    let viewportWidth = canvas.clientWidth || window.innerWidth;
    let viewportHeight = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncCanvasSize = (): void => {
      const rect = canvas.getBoundingClientRect();
      viewportWidth = Math.max(1, Math.round(rect.width));
      viewportHeight = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(viewportWidth * dpr);
      canvas.height = Math.round(viewportHeight * dpr);
    };

    syncCanvasSize();
    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(canvas);

    let lastTime = performance.now();
    let frameId = 0;

    const loop = (now: number): void => {
      const dtMs = now - lastTime;
      lastTime = now;

      const keys = keysPressedRef.current;
      let kbDx = 0;
      let kbDy = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) {
        kbDx -= 1;
      }
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) {
        kbDx += 1;
      }
      if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) {
        kbDy -= 1;
      }
      if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) {
        kbDy += 1;
      }

      const stick = stickVectorRef.current;
      const screenDx = kbDx !== 0 || kbDy !== 0 ? kbDx : stick.dx;
      const screenDy = kbDx !== 0 || kbDy !== 0 ? kbDy : stick.dy;

      const nextState = stepSimulation(
        simRef.current,
        SAPPORO_MAP,
        {
          screenDx,
          screenDy,
          pointerSteerTile: pointerStateRef.current.steerTile,
        },
        dtMs,
      );

      simRef.current = nextState;
      const nextHud = snapshotFromGameState(nextState);
      setHud((prevHud) => (snapshotsEqual(prevHud, nextHud) ? prevHud : nextHud));

      if (atlasRef.current) {
        const zoom = computeLogicalZoom(viewportWidth, zoomModeRef.current);
        renderGameFrame(
          ctx,
          nextState,
          SAPPORO_MAP,
          atlasRef.current,
          { width: viewportWidth, height: viewportHeight, dpr },
          zoom,
          hintsRef.current,
          now,
        );
      }

      frameId = window.requestAnimationFrame(loop);
    };

    frameId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, []);

  const toLogicalWorld = (clientX: number, clientY: number): TileCoord | null => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const zoom = computeLogicalZoom(rect.width, zoomModeRef.current);
    return viewportPointToLogicalWorld(clientX, clientY, rect, simRef.current, zoom);
  };

  const handleCanvasPointerDown = (ev: PointerEvent<HTMLCanvasElement>): void => {
    if (simRef.current.activeModal.kind !== 'none') {
      return;
    }
    if (ev.pointerType === 'mouse' && ev.button !== 0) {
      return;
    }
    ev.currentTarget.setPointerCapture(ev.pointerId);
    pointerStateRef.current = {
      isDown: true,
      pointerId: ev.pointerId,
      downClientX: ev.clientX,
      downClientY: ev.clientY,
      isSteerDragging: false,
      steerTile: null,
    };
  };

  const handleCanvasPointerMove = (ev: PointerEvent<HTMLCanvasElement>): void => {
    if (simRef.current.activeModal.kind !== 'none') {
      return;
    }
    const worldPt = toLogicalWorld(ev.clientX, ev.clientY);
    if (!worldPt) {
      return;
    }

    const landmarkHit = findLandmarkAtScreenPoint(worldPt.x, worldPt.y, SAPPORO_MAP);
    const tileHit = landmarkHit ? null : screenToTile(worldPt.x, worldPt.y, SAPPORO_MAP);
    hintsRef.current = {
      hoveredLandmarkId: landmarkHit?.id ?? null,
      hoveredTile: tileHit,
    };
    const shouldPointer = landmarkHit !== null || tileHit !== null;
    setCursorPointer((prev) => (prev === shouldPointer ? prev : shouldPointer));

    const pState = pointerStateRef.current;
    if (pState.isDown && pState.pointerId === ev.pointerId) {
      const movedPx = Math.hypot(
        ev.clientX - pState.downClientX,
        ev.clientY - pState.downClientY,
      );
      if (movedPx > 6 || pState.isSteerDragging) {
        pState.isSteerDragging = true;
        pState.steerTile = screenToTileExact(
          worldPt.x,
          worldPt.y,
          Math.round(simRef.current.alienZ),
        );
      }
    }
  };

  const handleCanvasPointerUp = (ev: PointerEvent<HTMLCanvasElement>): void => {
    const pState = pointerStateRef.current;
    if (!pState.isDown || pState.pointerId !== ev.pointerId) {
      return;
    }
    const wasDragging = pState.isSteerDragging;
    pointerStateRef.current = {
      isDown: false,
      pointerId: null,
      downClientX: 0,
      downClientY: 0,
      isSteerDragging: false,
      steerTile: null,
    };

    if (wasDragging || simRef.current.activeModal.kind !== 'none') {
      return;
    }

    const worldPt = toLogicalWorld(ev.clientX, ev.clientY);
    if (!worldPt) {
      return;
    }

    const landmarkHit = findLandmarkAtScreenPoint(worldPt.x, worldPt.y, SAPPORO_MAP);
    if (landmarkHit) {
      applySimUpdate((prev) =>
        commandInteractWithLandmark(prev, SAPPORO_MAP, landmarkHit.id),
      );
      return;
    }

    const tileHit = screenToTile(worldPt.x, worldPt.y, SAPPORO_MAP);
    if (tileHit) {
      applySimUpdate((prev) => commandWalkToTile(prev, SAPPORO_MAP, tileHit));
    }
  };

  const handleCanvasPointerLeave = (): void => {
    hintsRef.current = { hoveredTile: null, hoveredLandmarkId: null };
    setCursorPointer(false);
  };

  const handleCycleTrack = useCallback((): void => {
    applySimUpdate((prev) => {
      const idx = TRACK_CYCLE.indexOf(prev.trackKind);
      const nextTrack = TRACK_CYCLE[(idx + 1) % TRACK_CYCLE.length];
      return {
        ...prev,
        trackKind: nextTrack,
        speechBubble: `${nextTrack.toUpperCase()} tracks`,
        speechTimerMs: 1400,
      };
    });
  }, [applySimUpdate]);

  const handleToggleSnowFx = useCallback((): void => {
    applySimUpdate((prev) => ({
      ...prev,
      snowFxEnabled: !prev.snowFxEnabled,
    }));
  }, [applySimUpdate]);

  const handleInteractNearby = useCallback((): void => {
    const lmId = simRef.current.nearbyLandmarkId;
    if (!lmId) {
      return;
    }
    applySimUpdate((prev) => openLandmarkModal(prev, lmId));
  }, [applySimUpdate]);

  const handleCloseModal = useCallback((): void => {
    setReviewAutoDismissed(true);
    applySimUpdate((prev) => closeActiveModal(prev));
  }, [applySimUpdate]);

  const handleWalkToLandmark = useCallback(
    (landmarkId: LandmarkId): void => {
      setReviewAutoDismissed(true);
      applySimUpdate((prev) =>
        commandInteractWithLandmark(prev, SAPPORO_MAP, landmarkId),
      );
    },
    [applySimUpdate],
  );

  const handleWatchClipAtTower = useCallback(
    (clipId?: number): void => {
      applySimUpdate((prev) => openLandmarkModal(prev, 'tv_tower', clipId));
    },
    [applySimUpdate],
  );

  const handleSubmitGuestbook = useCallback(
    (origin: string, trackKind: TrackKind): string | null => {
      if (!guestbookRepo) {
        return 'Storage is initializing; please try again.';
      }
      const result = guestbookRepo.saveEntry({ origin, trackKind });
      if (result.status === 'rejected') {
        return result.reason;
      }
      setGuestbookVersion((v) => v + 1);
      applySimUpdate((prev) => spawnGuestbookBurst(prev, trackKind));
      return null;
    },
    [guestbookRepo, applySimUpdate],
  );

  const effectiveModal: ActiveModal =
    hud.activeModal.kind !== 'none'
      ? hud.activeModal
      : isHydrated && urlParams.reviewMode && !reviewAutoDismissed
        ? { kind: 'campaign_notes' }
        : { kind: 'none' };

  return (
    <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-[#0B1324] select-none">
      <canvas
        ref={canvasRef}
        aria-label="Interactive 2.5D isometric pixel-art map of winter Sapporo"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onPointerLeave={handleCanvasPointerLeave}
        className={`pixel-canvas ${cursorPointer ? 'cursor-pointer' : 'cursor-crosshair'}`}
      />

      <GameHud
        districtName={hud.districtName}
        eyeCount={hud.eyeCount}
        discoveredCount={hud.discoveredLandmarks.length}
        totalLandmarks={SAPPORO_MAP.landmarks.length}
        nearbyLandmarkId={hud.nearbyLandmarkId}
        snowFxEnabled={hud.snowFxEnabled}
        zoomMode={zoomMode}
        trackKind={hud.trackKind}
        showMobileController={showMobileController}
        hasMovedOnce={hud.hasMovedOnce}
        compareHref={compareHref}
        onToggleSnowFx={handleToggleSnowFx}
        onToggleZoom={() =>
          setZoomMode((prev) => (prev === 'close' ? 'overview' : 'close'))
        }
        onCycleTrack={handleCycleTrack}
        onToggleMobileController={() =>
          setMobilePadOverride((prev) => !(prev ?? isCompactTouch))
        }
        onOpenBeaconGuide={() =>
          applySimUpdate((prev) => ({
            ...prev,
            activeModal: { kind: 'landmark', landmarkId: 'onsen_beacon' },
          }))
        }
        onInteractNearby={handleInteractNearby}
      />

      {showMobileController && effectiveModal.kind === 'none' && (
        <MobileController
          nearbyLandmarkId={hud.nearbyLandmarkId}
          trackKind={hud.trackKind}
          onVectorChange={(dx, dy) => {
            stickVectorRef.current = { dx, dy };
          }}
          onInteract={handleInteractNearby}
          onCycleTrack={handleCycleTrack}
        />
      )}

      {effectiveModal.kind === 'tv_tower' && (
        <VideoReelModal
          initialClipId={effectiveModal.initialClipId}
          onClose={handleCloseModal}
          onWalkToLandmark={handleWalkToLandmark}
          onOpenKanban={() =>
            applySimUpdate((prev) => openLandmarkModal(prev, 'slogan_kanban'))
          }
        />
      )}

      {effectiveModal.kind === 'slogan_kanban' && (
        <KanbanModal
          onClose={handleCloseModal}
          onOpenTvTower={() =>
            applySimUpdate((prev) =>
              commandInteractWithLandmark(prev, SAPPORO_MAP, 'tv_tower'),
            )
          }
        />
      )}

      {effectiveModal.kind === 'landmark' && (
        <LandmarkModal
          landmarkId={effectiveModal.landmarkId}
          eyeCount={hud.eyeCount}
          discoveredLandmarks={hud.discoveredLandmarks}
          lastOmikujiId={hud.lastOmikujiId}
          onClose={handleCloseModal}
          onDrawOmikuji={(omikujiId) =>
            applySimUpdate((prev) => ({
              ...prev,
              lastOmikujiId: omikujiId,
              speechBubble: 'Omikuji drawn!',
              speechTimerMs: 2200,
            }))
          }
          onStartSnowboardRun={() =>
            applySimUpdate((prev) => startSnowboardRun(prev))
          }
          onWalkToLandmark={handleWalkToLandmark}
          onWatchClipAtTower={handleWatchClipAtTower}
        />
      )}

      {effectiveModal.kind === 'guestbook' && (
        <GuestbookModal
          entries={guestbookResult.entries}
          activeTrackKind={hud.trackKind}
          storageWarning={
            guestbookResult.status === 'recovered' ? guestbookResult.warning : null
          }
          onSubmit={handleSubmitGuestbook}
          onClose={handleCloseModal}
        />
      )}

      {effectiveModal.kind === 'campaign_notes' && (
        <CampaignNotesModal urlParams={urlParams} onClose={handleCloseModal} />
      )}
    </div>
  );
}
