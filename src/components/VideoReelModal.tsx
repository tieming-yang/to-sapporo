import type { ReactElement } from 'react';
import { BookOpen, MapPin, Tv, X } from 'lucide-react';
import { STORYBOARD_CLIPS, type StoryboardClip } from '../data/campaignCopy';
import type { LandmarkId } from '../game/types';
import { ReelPlayer } from './ReelPlayer';

interface VideoReelModalProps {
  readonly initialClipId?: number;
  readonly onClose: () => void;
  readonly onWalkToLandmark: (landmarkId: LandmarkId) => void;
  readonly onOpenKanban: () => void;
}

/**
 * Diegetic modal opened at Sapporo TV Tower showcasing the 20-second 9:16 Reel
 * alongside quick-jump storyboard beats and a shortcut to the snow Kanban plaque.
 */
export function VideoReelModal({
  initialClipId,
  onClose,
  onWalkToLandmark,
  onOpenKanban,
}: VideoReelModalProps): ReactElement {
  const handleSelectClipLandmark = (clip: StoryboardClip): void => {
    onClose();
    onWalkToLandmark(clip.landmarkId);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#091122]/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tv-tower-modal-title"
    >
      <div className="pixel-panel relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-[#0F172A] text-[#EEF3F9]">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#131F36] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DF4B38] text-white">
              <Tv className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono-beacon text-[10px] tracking-wider text-[#38BDF8]">
                SAPPORO TV TOWER · BROADCAST TERMINAL
              </p>
              <h2 id="tv-tower-modal-title" className="text-base font-extrabold text-white sm:text-lg">
                From everywhere, to Sapporo. (20s Reel)
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close TV Tower modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#DF4B38] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Two-Column Content */}
        <div className="grid gap-5 overflow-y-auto p-4 sm:grid-cols-[auto_1fr] sm:p-6">
          <ReelPlayer
            key={initialClipId ?? 0}
            initialClipId={initialClipId}
            onSelectClipLandmark={handleSelectClipLandmark}
          />

          <div className="flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-mono-beacon text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                8-Beat Commercial Sequence
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Follow our visiting alien across Hokkaido powder, steaming Susukino miso ramen,
                and Jozankei snow steam—or click any beat to send the alien straight to that Sapporo spot.
              </p>

              <div className="mt-3 space-y-1.5">
                {STORYBOARD_CLIPS.map((clip) => (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => handleSelectClipLandmark(clip)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-left transition hover:border-[#38BDF8]/60 hover:bg-slate-800"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-beacon text-[10px] font-bold text-[#38BDF8]">
                          {clip.timestampLabel}
                        </span>
                        <span className="truncate text-xs font-semibold text-white">
                          {clip.title}
                        </span>
                      </div>
                    </div>
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={onOpenKanban}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-bold text-[#0F172A] transition hover:bg-[#FBBF24]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read Snow Kanban (4 Languages)
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                Back to Sapporo Map
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
