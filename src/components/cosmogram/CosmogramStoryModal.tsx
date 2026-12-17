import { useEffect, useState, type ReactElement } from 'react';
import { ChevronLeft, ChevronRight, Languages, X } from 'lucide-react';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_STORIES,
  COSMOGRAM_UI,
  resolveCosmogramText,
  type TranslationMode,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import { CosmicVerifiedBadge } from './CosmogramProfileHeader';

interface CosmogramStoryModalProps {
  readonly activeStoryId: string;
  readonly mode: TranslationMode;
  readonly decodeProgress: number;
  readonly onSelectStory: (storyId: string) => void;
  readonly onTranslateTo: (lang: CaptionLang) => void;
  readonly onResetToAlien: () => void;
  readonly onClose: () => void;
}

/**
 * Fullscreen 9:16 Instagram Story viewer cycling across @gx089.442b's 5 highlights
 * with segmented top progress bars, tap/keyboard stepping, and inline translation.
 */
export function CosmogramStoryModal({
  activeStoryId,
  mode,
  decodeProgress,
  onSelectStory,
  onTranslateTo,
  onResetToAlien,
  onClose,
}: CosmogramStoryModalProps): ReactElement {
  const [localTranslate, setLocalTranslate] = useState(false);

  const activeIndex = Math.max(
    0,
    COSMOGRAM_STORIES.findIndex((s) => s.id === activeStoryId),
  );
  const story = COSMOGRAM_STORIES[activeIndex] ?? COSMOGRAM_STORIES[0];

  const effectiveMode: TranslationMode =
    mode.kind === 'translated'
      ? mode
      : localTranslate
        ? { kind: 'translated', lang: 'en' }
        : { kind: 'alien' };

  const effectiveProgress = mode.kind === 'translated' ? decodeProgress : 1;

  useEffect(() => {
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
    return () => window.removeEventListener('keydown', onKeyDown);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-sm sm:p-6"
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

      {/* 9:16 Story Frame */}
      <div className="relative aspect-[9/16] w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#262626] bg-[#0B0E14] shadow-2xl">
        <img
          src={story.imageSrc}
          alt={story.title.en}
          className="h-full w-full object-cover object-top"
        />

        {/* Top & Bottom Contrast Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/60 to-transparent"
        />

        {/* Segmented Progress Bars */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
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
        <div className="absolute inset-x-3 top-6 z-20 flex items-center justify-between">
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (mode.kind === 'alien') {
                  setLocalTranslate((prev) => !prev);
                } else {
                  onResetToAlien();
                  setLocalTranslate(false);
                }
              }}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-black/60 px-2.5 text-[11px] font-semibold text-white backdrop-blur transition hover:bg-black/85"
            >
              <Languages className="h-3 w-3 text-[#38BDF8]" />
              <span>
                {effectiveMode.kind === 'alien'
                  ? 'Translate'
                  : COSMOGRAM_UI.seeOriginal[effectiveMode.lang]}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story viewer"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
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
        <div className="absolute inset-x-4 bottom-5 z-20 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-[#38BDF8]">
            {resolveCosmogramText(story.title, effectiveMode, effectiveProgress)}
          </div>
          <p className="text-sm leading-relaxed text-white drop-shadow">
            {resolveCosmogramText(story.caption, effectiveMode, effectiveProgress)}
          </p>
          {effectiveMode.kind === 'alien' && (
            <button
              type="button"
              onClick={() => onTranslateTo('en')}
              className="text-xs font-semibold text-[#38BDF8] hover:underline"
            >
              Translate all stories & posts to English →
            </button>
          )}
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
