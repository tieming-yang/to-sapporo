import { type ReactElement } from 'react';
import {
  Compass,
  Eye,
  Flame,
  MapPin,
  Radio,
  Snowflake,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import {
  LANDMARK_FIELD_NOTES,
  WINTER_OMIKUJI,
  getFieldNoteById,
  type WinterOmikuji,
} from '../data/landmarksCopy';
import type { LandmarkId } from '../game/types';

interface LandmarkModalProps {
  readonly landmarkId: 'hokkaido_jingu' | 'ski_jo' | 'susukino' | 'onsen_beacon';
  readonly eyeCount: 1 | 2;
  readonly discoveredLandmarks: readonly LandmarkId[];
  readonly lastOmikujiId: string | null;
  readonly onClose: () => void;
  readonly onDrawOmikuji: (omikujiId: string) => void;
  readonly onStartSnowboardRun: () => void;
  readonly onWalkToLandmark: (landmarkId: LandmarkId) => void;
  readonly onWatchClipAtTower: (clipId?: number) => void;
}

/**
 * Context-aware RPG field-note modal for Hokkaido Jingu, Susukino Ramen,
 * Sapporo Ski-jo, and Jozankei Onsen / Wrist-Beacon coordinate signal.
 */
export function LandmarkModal({
  landmarkId,
  eyeCount,
  discoveredLandmarks,
  lastOmikujiId,
  onClose,
  onDrawOmikuji,
  onStartSnowboardRun,
  onWalkToLandmark,
  onWatchClipAtTower,
}: LandmarkModalProps): ReactElement {
  const fieldNote = getFieldNoteById(landmarkId);
  const currentOmikuji: WinterOmikuji | undefined = lastOmikujiId
    ? WINTER_OMIKUJI.find((item) => item.id === lastOmikujiId)
    : undefined;

  const handleDrawNextOmikuji = (): void => {
    const idx = lastOmikujiId
      ? WINTER_OMIKUJI.findIndex((item) => item.id === lastOmikujiId)
      : -1;
    const next = WINTER_OMIKUJI[(idx + 1) % WINTER_OMIKUJI.length];
    onDrawOmikuji(next.id);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#091122]/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="landmark-modal-title"
    >
      <div className="pixel-panel relative flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-[#0F172A] text-[#EEF3F9]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-[#131F36] px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#38BDF8]/15 px-2 py-0.5 font-mono-beacon text-[10px] font-bold text-[#38BDF8] ring-1 ring-[#38BDF8]/40">
                {fieldNote.pinNumber} · {fieldNote.tag}
              </span>
              <span className="font-mono-beacon text-[10px] text-slate-400">
                {fieldNote.coordinates}
              </span>
            </div>
            <h2 id="landmark-modal-title" className="mt-1.5 text-xl font-extrabold text-white">
              {fieldNote.name}
            </h2>
            <p className="font-mono-beacon text-[11px] text-[#F59E0B]">
              {fieldNote.clipRange}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close landmark field note"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#DF4B38] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Alien Field Note */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4">
            <div className="mb-1.5 flex items-center gap-1.5 font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
              <Radio className="h-3.5 w-3.5" />
              Alien Field Note
            </div>
            <p className="text-sm leading-relaxed text-slate-100">
              “{fieldNote.alienNote}”
            </p>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-[#DF4B38]" />
              <span>Human Tip: {fieldNote.humanTip}</span>
            </div>
          </div>

          {/* Susukino Special: 2nd Vertical Eye Celebration */}
          {landmarkId === 'susukino' && (
            <div className="rounded-xl border border-[#DF4B38]/50 bg-[#DF4B38]/12 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#FCA5A5]">
                <Eye className="h-4 w-4 text-[#DF4B38]" />
                {eyeCount === 2
                  ? 'Second Vertical Eye Unlocked!'
                  : 'Steaming Miso Ramen Reaction'}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                One spoonful of hot Sapporo miso broth popped our alien’s second vertical
                eye wide open on the map. Walk anywhere to spot the new 2-eye sprite!
              </p>
            </div>
          )}

          {/* Ski-jo Special: Launch Animated Snowboard Descent */}
          {landmarkId === 'ski_jo' && (
            <div className="rounded-xl border border-[#38BDF8]/50 bg-[#38BDF8]/12 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <Snowflake className="h-4 w-4 text-[#38BDF8]" />
                    Ready on the Powder Ridge
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Launch a live isometric snowboard carve down Sapporo Ski-jo leaving fresh board edges in the snow.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartSnowboardRun}
                  className="shrink-0 rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#7DD3FC]"
                >
                  Ride Snowboard!
                </button>
              </div>
            </div>
          )}

          {/* Hokkaido Jingu Special: Winter Omikuji Draw */}
          {landmarkId === 'hokkaido_jingu' && (
            <div className="rounded-xl border border-[#F59E0B]/40 bg-slate-900/95 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#FCD34D]">
                  <Sparkles className="h-4 w-4" />
                  Sapporo Winter Omikuji
                </div>
                <button
                  type="button"
                  onClick={handleDrawNextOmikuji}
                  className="rounded-lg bg-[#DF4B38] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#C53927]"
                >
                  {currentOmikuji ? 'Draw Another' : 'Draw Fortune'}
                </button>
              </div>
              {currentOmikuji ? (
                <div className="snow-emboss-card mt-3 rounded-lg p-3.5 text-[#0F172A]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-beacon text-xs font-bold text-[#DF4B38]">
                      {currentOmikuji.luckJp}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A]">
                      {currentOmikuji.luckEn}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B]">
                    {currentOmikuji.message}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-400">
                  Shake the cedar box under the snowy Torii to draw a Sapporo winter omen.
                </p>
              )}
            </div>
          )}

          {/* Jozankei Onsen / Wrist-Beacon Signal Directory */}
          {landmarkId === 'onsen_beacon' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 font-mono-beacon text-xs font-bold text-[#38BDF8]">
                  <Compass className="h-3.5 w-3.5" />
                  INCOMING WRIST-BEACON · 43.0618° N, 141.3545° E
                </h3>
                <span className="font-mono-beacon text-[11px] text-slate-400">
                  {discoveredLandmarks.length}/8 spots
                </span>
              </div>
              <p className="text-xs text-slate-300">
                “To Sapporo, my fellow travellers.” Select any decoded Earth winter pin below to guide the alien straight there:
              </p>
              <div className="space-y-2">
                {LANDMARK_FIELD_NOTES.map((pin) => {
                  const visited =
                    pin.mapLandmarkId !== null &&
                    discoveredLandmarks.includes(pin.mapLandmarkId);
                  return (
                    <div
                      key={pin.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-beacon text-[10px] font-bold text-[#F59E0B]">
                            {pin.pinNumber}
                          </span>
                          <span className="truncate text-xs font-bold text-white">
                            {pin.name}
                          </span>
                          {visited && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-beacon text-[9px] text-emerald-300">
                              VISITED
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          {pin.tag} · {pin.coordinates}
                        </p>
                      </div>
                      {pin.mapLandmarkId ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (pin.mapLandmarkId) {
                              onWalkToLandmark(pin.mapLandmarkId);
                            }
                          }}
                          className="shrink-0 rounded bg-slate-800 px-2.5 py-1.5 font-mono-beacon text-[10px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8] hover:text-[#0F172A]"
                        >
                          Guide →
                        </button>
                      ) : (
                        <span className="shrink-0 rounded bg-slate-800/60 px-2 py-1 font-mono-beacon text-[9px] text-slate-400">
                          2 HRS WEST
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
            {fieldNote.clipIdToJump ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onWatchClipAtTower(fieldNote.clipIdToJump);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DF4B38] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#C53927]"
              >
                <Tv className="h-3.5 w-3.5" />
                Watch Clip {fieldNote.clipIdToJump} at TV Tower
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                Sapporo Sanctuary Exploration
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Return to Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
