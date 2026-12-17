import { useEffect, type ReactElement } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_STORIES,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import { CosmicVerifiedBadge } from './CosmogramProfileHeader';

interface CosmogramStoryModalProps {
  readonly activeStoryId: string;
  readonly lang: CaptionLang;
  readonly onSelectStory: (storyId: string) => void;
  readonly onClose: () => void;
}

/**
 * Edge-to-edge 100dvh mobile fullscreen (and 9:16 desktop theater) Instagram Story
 * viewer cycling across @gx089.442b's 5 highlights with segmented progress bars.
 */
export function CosmogramStoryModal({
  activeStoryId,
  lang,
  onSelectStory,
  onClose,
}: CosmogramStoryModalProps): ReactElement {
  const activeIndex = Math.max(
    0,
    COSMOGRAM_STORIES.findIndex((s) => s.id === activeStoryId),
  );
  const story = COSMOGRAM_STORIES[activeIndex] ?? COSMOGRAM_STORIES[0];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const goPrev = (): void => {
      if (activeIndex > 0) {
        onSelectStory(COSMOGRAM_STORIES[activeIndex - 1].id);
      }
    };
    const goNext = (): void => {
      if (activeIndex < COSMOGRAM_STORIES.length - 1) {
        onSelectStory(COSMOGRAM_STORIES[activeIndex + 1].id);
      } else {
        onClose();
      }
    };
    const onKeyDown = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        onClose();
      } else if (ev.key === 'ArrowLeft') {
        goPrev();
      } else if (ev.key === 'ArrowRight') {
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, onClose, onSelectStory]);

  const handlePrev = (): void => {
    if (activeIndex > 0) {
      onSelectStory(COSMOGRAM_STORIES[activeIndex - 1].id);
    }
  };

  const handleNext = (): void => {
    if (activeIndex < COSMOGRAM_STORIES.length - 1) {
      onSelectStory(COSMOGRAM_STORIES[activeIndex + 1].id);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black p-0 sm:bg-black/92 sm:p-6 sm:backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Story highlight: ${story.title.en}`}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Desktop Prev Arrow */}
      <button
        type="button"
        onClick={handlePrev}
        disabled={activeIndex === 0}
        aria-label="Previous story"
        className="mr-3 hidden h-10 w-10 items-center justify-center rounded-full border border-[#363636] bg-[#121212] text-white transition hover:bg-[#262626] disabled:opacity-25 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Fullscreen Mobile Edge-to-Edge / Desktop 9:16 Story Frame */}
      <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-[#0B0E14] sm:aspect-[9/16] sm:h-auto sm:w-full sm:max-w-[380px] sm:rounded-2xl sm:border sm:border-[#262626] sm:shadow-2xl">
        <img
          src={story.imageSrc}
          alt={story.title.en}
          className="h-full w-full object-cover object-top"
        />

        {/* Top & Bottom Contrast Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/92 via-black/60 to-transparent"
        />

        {/* Segmented Progress Bars */}
        <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20 flex gap-1.5">
          {COSMOGRAM_STORIES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Jump to story ${idx + 1}: ${item.title.en}`}
              onClick={() => onSelectStory(item.id)}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
            >
              <span
                className={`block h-full transition-all ${
                  idx <= activeIndex ? 'w-full bg-white' : 'w-0 bg-white'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Story Author Header */}
        <div className="absolute inset-x-3 top-[max(1.6rem,calc(env(safe-area-inset-top)+0.9rem))] z-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={COSMOGRAM_PROFILE.avatarSrc}
              alt=""
              className="h-8 w-8 rounded-full border border-white/40 object-cover object-top"
            />
            <div>
              <div className="flex items-center gap-1 text-xs font-semibold text-white">
                <span>@{COSMOGRAM_PROFILE.handle}</span>
                <CosmicVerifiedBadge size="sm" />
              </div>
              <span className="font-mono-beacon text-[10px] text-white/75">
                {story.timestampLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close story viewer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tap Zones for Previous / Next Story */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous story slide"
          className="absolute inset-y-16 left-0 z-10 w-1/3 cursor-pointer focus:outline-none"
        />
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next story slide"
          className="absolute inset-y-16 right-0 z-10 w-2/3 cursor-pointer focus:outline-none"
        />

        {/* Bottom Caption Overlay */}
        <div className="absolute inset-x-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-[#38BDF8]">
            {story.title[lang]}
          </div>
          <p className="text-sm leading-relaxed text-white drop-shadow">
            {story.caption[lang]}
          </p>
        </div>
      </div>

      {/* Desktop Next Arrow */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next story"
        className="ml-3 hidden h-10 w-10 items-center justify-center rounded-full border border-[#363636] bg-[#121212] text-white transition hover:bg-[#262626] sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
