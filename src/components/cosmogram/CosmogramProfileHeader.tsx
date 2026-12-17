import type { ReactElement } from 'react';
import { Languages, MapPin, Radio, UserCheck, UserPlus } from 'lucide-react';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_STORIES,
  COSMOGRAM_UI,
  resolveCosmogramText,
  resolveDynamicVisitorText,
  type TranslationMode,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';

interface CosmogramProfileHeaderProps {
  readonly postCount: number;
  readonly isFollowing: boolean;
  readonly mode: TranslationMode;
  readonly decodeProgress: number;
  readonly onToggleFollow: () => void;
  readonly onOpenBeaconTab: () => void;
  readonly onOpenStory: (storyId: string) => void;
  readonly onTranslateTo: (lang: CaptionLang) => void;
  readonly onResetToAlien: () => void;
}

function formatFollowerCount(baseFollowers: number, isFollowing: boolean): string {
  const total = baseFollowers + (isFollowing ? 1 : 0);
  if (!isFollowing) {
    return '44.2K';
  }
  return total.toLocaleString('en-US');
}

/** Inline cosmic verified tick icon styled after Instagram verification badges. */
export function CosmicVerifiedBadge({ size = 'md' }: { readonly size?: 'sm' | 'md' }): ReactElement {
  const dim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Verified cosmic traveller"
      className={`${dim} shrink-0 text-[#38BDF8]`}
      fill="currentColor"
    >
      <path d="M12 1.75 14.8 4l3.56-.32.92 3.45 3.16 1.66-1.15 3.38 1.15 3.38-3.16 1.66-.92 3.45L14.8 20 12 22.25 9.2 20l-3.56.32-.92-3.45L1.56 15.2l1.15-3.38-1.15-3.38 3.16-1.66.92-3.45L9.2 4 12 1.75Z" />
      <path
        d="M9.2 12.2 11.1 14.1 15.2 9.8"
        fill="none"
        stroke="#000000"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Instagram-faithful dark-mode profile header for @gx089.442b featuring
 * story-ring avatar, Follow/Beacon actions, live follower stats, translatable bio,
 * inline See translation toggle, and 5 circular Story Highlights.
 */
export function CosmogramProfileHeader({
  postCount,
  isFollowing,
  mode,
  decodeProgress,
  onToggleFollow,
  onOpenBeaconTab,
  onOpenStory,
  onTranslateTo,
  onResetToAlien,
}: CosmogramProfileHeaderProps): ReactElement {
  const t = (copy: Parameters<typeof resolveCosmogramText>[0]): string =>
    resolveCosmogramText(copy, mode, decodeProgress);

  const followerDisplay = formatFollowerCount(
    COSMOGRAM_PROFILE.baseFollowers,
    isFollowing,
  );
  const firstStoryId = COSMOGRAM_STORIES[0]?.id ?? 'fit-check';

  return (
    <section className="mx-auto max-w-[935px] px-4 pb-4 pt-5 sm:px-6 sm:pt-8">
      {/* Main Header Grid (Avatar Left, Identity & Bio Right on >=sm) */}
      <div className="flex items-start gap-5 sm:items-center sm:gap-12 md:gap-16">
        {/* Story-Ring Avatar */}
        <div className="shrink-0 sm:pl-4">
          <button
            type="button"
            onClick={() => onOpenStory(firstStoryId)}
            aria-label="Open @gx089.442b story highlights"
            className="group relative block rounded-full p-[3px] cosmogram-story-ring transition hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <span className="block rounded-full bg-black p-[3px]">
              <img
                src={COSMOGRAM_PROFILE.avatarSrc}
                alt="Portrait avatar of @gx089.442b in red beanie and yellow puffer coat"
                className="h-[84px] w-[84px] rounded-full object-cover object-top sm:h-[146px] sm:w-[146px]"
              />
            </span>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#38BDF8]/60 bg-[#0B1220] px-1.5 py-0.5 font-mono-beacon text-[9px] font-bold uppercase tracking-wider text-[#38BDF8] shadow">
              43.06°N
            </span>
          </button>
        </div>

        {/* Right Info Column */}
        <div className="min-w-0 flex-1">
          {/* Row 1: Handle + Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                @{COSMOGRAM_PROFILE.handle}
              </h1>
              <CosmicVerifiedBadge />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleFollow}
                aria-pressed={isFollowing}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition active:scale-[0.98] ${
                  isFollowing
                    ? 'bg-[#262626] text-[#F5F5F5] hover:bg-[#363636]'
                    : 'bg-[#0095F6] text-white hover:bg-[#1877F2]'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>{t(COSMOGRAM_UI.followingBtn)}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{t(COSMOGRAM_UI.followBtn)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenBeaconTab}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#262626] px-3.5 text-xs font-semibold text-[#F5F5F5] transition hover:bg-[#363636]"
              >
                <Radio className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{t(COSMOGRAM_UI.sendBeaconBtn)}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Desktop Stats Bar */}
          <ul className="mt-4 hidden items-center gap-8 text-sm sm:flex">
            <li>
              <span className="font-semibold text-white">{postCount}</span>{' '}
              <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.postsStatLabel)}</span>
            </li>
            <li>
              <span className="font-semibold text-white">{followerDisplay}</span>{' '}
              <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.followersStatLabel)}</span>
            </li>
            <li title={COSMOGRAM_PROFILE.followingTarget}>
              <span className="font-semibold text-white">
                {COSMOGRAM_PROFILE.followingCount}
              </span>{' '}
              <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.followingStatLabel)}</span>
            </li>
          </ul>

          {/* Desktop Bio Copy */}
          <div className="mt-3.5 hidden sm:block">
            <p className="text-sm font-semibold text-white">
              {t(COSMOGRAM_PROFILE.displayName)}
            </p>
            <p className="text-xs font-medium text-[#A8A8A8]">
              {t(COSMOGRAM_PROFILE.category)}
            </p>
            <div className="mt-1.5 space-y-0.5 text-sm leading-snug text-[#F5F5F5]">
              {COSMOGRAM_PROFILE.bioLines.map((line, index) => (
                <p key={line.en} className={index === 3 ? 'pt-0.5 font-semibold text-[#F5F5F5]' : ''}>
                  {t(line)}
                </p>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenBeaconTab}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {resolveDynamicVisitorText(
                    COSMOGRAM_PROFILE.coordinatesLabel,
                    mode,
                    decodeProgress,
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  mode.kind === 'alien' ? onTranslateTo('en') : onResetToAlien()
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A8A8] transition hover:text-white"
              >
                <Languages className="h-3 w-3 text-[#38BDF8]" />
                <span>
                  {mode.kind === 'alien'
                    ? 'See translation'
                    : COSMOGRAM_UI.seeOriginal[mode.lang]}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bio Copy */}
      <div className="mt-4 sm:hidden">
        <p className="text-sm font-semibold text-white">
          {t(COSMOGRAM_PROFILE.displayName)}
        </p>
        <p className="text-xs text-[#A8A8A8]">{t(COSMOGRAM_PROFILE.category)}</p>
        <div className="mt-1.5 space-y-0.5 text-[13px] leading-snug text-[#F5F5F5]">
          {COSMOGRAM_PROFILE.bioLines.map((line, index) => (
            <p key={line.en} className={index === 3 ? 'pt-0.5 font-semibold' : ''}>
              {t(line)}
            </p>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenBeaconTab}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8]"
          >
            <MapPin className="h-3 w-3" />
            <span>
              {resolveDynamicVisitorText(
                COSMOGRAM_PROFILE.coordinatesLabel,
                mode,
                decodeProgress,
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              mode.kind === 'alien' ? onTranslateTo('en') : onResetToAlien()
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A8A8] hover:text-white"
          >
            <Languages className="h-3 w-3 text-[#38BDF8]" />
            <span>
              {mode.kind === 'alien'
                ? 'See translation'
                : COSMOGRAM_UI.seeOriginal[mode.lang]}
            </span>
          </button>
        </div>
      </div>

      {/* Story Highlights Strip */}
      <div className="mt-6 flex items-start gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-8 sm:gap-7 sm:px-2 [&::-webkit-scrollbar]:hidden">
        {COSMOGRAM_STORIES.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpenStory(story.id)}
            className="group flex shrink-0 flex-col items-center gap-1.5 focus:outline-none"
          >
            <span className="rounded-full border border-[#363636] bg-[#121212] p-[2.5px] transition group-hover:border-[#38BDF8]/80">
              <img
                src={story.imageSrc}
                alt={story.title.en}
                className="h-14 w-14 rounded-full object-cover object-top sm:h-[72px] sm:w-[72px]"
              />
            </span>
            <span className="max-w-[74px] truncate text-center text-[11px] font-medium text-[#F5F5F5]">
              {t(story.title)}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile Full-Width Stats Bar (IG Mobile Fidelity) */}
      <div className="mt-4 grid grid-cols-3 border-t border-[#262626] py-3 text-center text-xs sm:hidden">
        <div>
          <span className="block font-semibold text-white">{postCount}</span>
          <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.postsStatLabel)}</span>
        </div>
        <div>
          <span className="block font-semibold text-white">{followerDisplay}</span>
          <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.followersStatLabel)}</span>
        </div>
        <div>
          <span className="block font-semibold text-white">
            {COSMOGRAM_PROFILE.followingCount}
          </span>
          <span className="text-[#A8A8A8]">{t(COSMOGRAM_UI.followingStatLabel)}</span>
        </div>
      </div>
    </section>
  );
}
