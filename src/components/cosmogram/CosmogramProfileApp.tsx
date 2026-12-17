import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react';
import { Clapperboard, Grid3X3, Radio } from 'lucide-react';
import type { BeaconPin } from '../../data/beaconPins';
import type { CaptionLang } from '../../data/campaignCopy';
import {
  COSMOGRAM_POSTS,
  COSMOGRAM_UI,
  resolveCosmogramText,
  type TranslationMode,
} from '../../data/cosmogramData';
import {
  DEFAULT_COSMOGRAM_STATE,
  createCosmogramStorageRepository,
  type CommentInput,
  type CosmogramPersistedState,
} from '../../data/cosmogramStorage';
import { parseCampaignUrlParams } from '../../data/urlParams';
import { CampaignNotesModal } from '../CampaignNotesModal';
import { CosmogramPostGrid } from './CosmogramPostGrid';
import { CosmogramPostModal } from './CosmogramPostModal';
import { CosmogramProfileHeader } from './CosmogramProfileHeader';
import { CosmogramReelsTab } from './CosmogramReelsTab';
import { CosmogramStoryModal } from './CosmogramStoryModal';
import { CosmogramTaggedMapTab } from './CosmogramTaggedMapTab';
import { CosmogramTopBar } from './CosmogramTopBar';

type ProfileTab = 'posts' | 'reels' | 'tagged';

const DECODE_SWEEP_MS = 240;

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

/**
 * Root interactive React island for Cosmogram (Cosmic Telegram) — @gx089.442b's
 * dark-mode Instagram personal profile in Sapporo with animated Keplerian script
 * decoding, Story Highlights, Pinned 20s Reel, 3x3 photo grid, and beacon map.
 */
export function CosmogramProfileApp(): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();
  const prefersReducedMotion = usePrefersReducedMotion();

  const urlParams = useMemo(
    () => parseCampaignUrlParams(searchString),
    [searchString],
  );

  const storageRepo = useMemo(
    () => (isHydrated ? createCosmogramStorageRepository() : null),
    [isHydrated],
  );

  const loadedOutcome = useMemo(
    () =>
      storageRepo?.loadState() ?? {
        status: 'ok' as const,
        state: DEFAULT_COSMOGRAM_STATE,
      },
    [storageRepo],
  );

  const [livePersistedState, setLivePersistedState] =
    useState<CosmogramPersistedState | null>(null);
  const persistedState = livePersistedState ?? loadedOutcome.state;

  const [translationMode, setTranslationMode] = useState<TranslationMode>({
    kind: 'alien',
  });
  const [decodeProgress, setDecodeProgress] = useState(1);
  const [isDecoding, setIsDecoding] = useState(false);
  const [individuallyTranslatedIds, setIndividuallyTranslatedIds] = useState<
    readonly string[]
  >([]);

  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [selectedPinId, setSelectedPinId] =
    useState<BeaconPin['id']>('odori-tv-tower');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [reviewDismissed, setReviewDismissed] = useState(false);
  const [manualReviewOpen, setManualReviewOpen] = useState(false);

  const rafIdRef = useRef<number | null>(null);
  const tabsAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const stopActiveSweep = useCallback((): void => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const handleTranslateTo = useCallback(
    (lang: CaptionLang): void => {
      stopActiveSweep();
      setTranslationMode({ kind: 'translated', lang });

      if (prefersReducedMotion || typeof window === 'undefined') {
        setDecodeProgress(1);
        setIsDecoding(false);
        return;
      }

      const startMs = performance.now();
      setDecodeProgress(0);
      setIsDecoding(true);

      const step = (now: number): void => {
        const progress = Math.min(1, (now - startMs) / DECODE_SWEEP_MS);
        setDecodeProgress(progress);
        if (progress < 1) {
          rafIdRef.current = window.requestAnimationFrame(step);
        } else {
          rafIdRef.current = null;
          setIsDecoding(false);
        }
      };

      rafIdRef.current = window.requestAnimationFrame(step);
    },
    [prefersReducedMotion, stopActiveSweep],
  );

  const handleResetToAlien = useCallback((): void => {
    stopActiveSweep();
    setTranslationMode({ kind: 'alien' });
    setIndividuallyTranslatedIds([]);
    setDecodeProgress(1);
    setIsDecoding(false);
  }, [stopActiveSweep]);

  const handleToggleFollow = useCallback((): void => {
    if (!storageRepo) {
      return;
    }
    const res = storageRepo.toggleFollow();
    if (res.status === 'saved') {
      setLivePersistedState(res.state);
    }
  }, [storageRepo]);

  const handleToggleLike = useCallback(
    (postId: string, forceLike?: boolean): void => {
      if (!storageRepo) {
        return;
      }
      const res = storageRepo.toggleLike(postId, forceLike);
      if (res.status === 'saved') {
        setLivePersistedState(res.state);
      }
    },
    [storageRepo],
  );

  const handleToggleSave = useCallback(
    (postId: string): void => {
      if (!storageRepo) {
        return;
      }
      const res = storageRepo.toggleSave(postId);
      if (res.status === 'saved') {
        setLivePersistedState(res.state);
      }
    },
    [storageRepo],
  );

  const handleSubmitComment = useCallback(
    (postId: string, input: CommentInput): string | null => {
      if (!storageRepo) {
        return 'Storage is still initializing.';
      }
      const res = storageRepo.addComment(postId, input);
      if (res.status === 'rejected') {
        return res.reason;
      }
      setLivePersistedState(res.state);
      return null;
    },
    [storageRepo],
  );

  const handleTogglePostTranslation = useCallback((postId: string): void => {
    setIndividuallyTranslatedIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId],
    );
  }, []);

  const handleOpenBeaconTab = useCallback(
    (pinId?: BeaconPin['id']): void => {
      if (pinId) {
        setSelectedPinId(pinId);
      }
      setSelectedPostId(null);
      setActiveTab('tagged');
      tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [],
  );

  const selectedPostIndex = selectedPostId
    ? COSMOGRAM_POSTS.findIndex((p) => p.id === selectedPostId)
    : -1;
  const selectedPost =
    selectedPostIndex >= 0 ? COSMOGRAM_POSTS[selectedPostIndex] : null;
  const pinnedReelPost = COSMOGRAM_POSTS[0];
  const showReviewModal =
    manualReviewOpen || (isHydrated && urlParams.reviewMode && !reviewDismissed);

  const t = (copy: Parameters<typeof resolveCosmogramText>[0]): string =>
    resolveCosmogramText(copy, translationMode, decodeProgress);

  return (
    <div id="top" className="min-h-[100dvh] bg-black text-[#F5F5F5]">
      <CosmogramTopBar
        mode={translationMode}
        isDecoding={isDecoding}
        onTranslateTo={handleTranslateTo}
        onResetToAlien={handleResetToAlien}
      />

      <main className="mx-auto max-w-[935px] pb-16">
        <CosmogramProfileHeader
          postCount={COSMOGRAM_POSTS.length}
          isFollowing={persistedState.isFollowing}
          mode={translationMode}
          decodeProgress={decodeProgress}
          onToggleFollow={handleToggleFollow}
          onOpenBeaconTab={() => handleOpenBeaconTab()}
          onOpenStory={(storyId) => setSelectedStoryId(storyId)}
          onTranslateTo={handleTranslateTo}
          onResetToAlien={handleResetToAlien}
        />

        {/* Instagram Profile Section Tabs */}
        <div
          ref={tabsAnchorRef}
          className="mt-2 border-t border-[#262626]"
          role="tablist"
          aria-label="Profile views"
        >
          <div className="flex justify-center gap-8 sm:gap-14">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'posts'}
              onClick={() => setActiveTab('posts')}
              className={`-mt-[1px] inline-flex items-center gap-1.5 border-t py-3.5 text-xs font-semibold tracking-wider transition ${
                activeTab === 'posts'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#A8A8A8] hover:text-white'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>{t(COSMOGRAM_UI.tabsPosts)}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reels'}
              onClick={() => setActiveTab('reels')}
              className={`-mt-[1px] inline-flex items-center gap-1.5 border-t py-3.5 text-xs font-semibold tracking-wider transition ${
                activeTab === 'reels'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#A8A8A8] hover:text-white'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>{t(COSMOGRAM_UI.tabsReels)}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tagged'}
              onClick={() => setActiveTab('tagged')}
              className={`-mt-[1px] inline-flex items-center gap-1.5 border-t py-3.5 text-xs font-semibold tracking-wider transition ${
                activeTab === 'tagged'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#A8A8A8] hover:text-white'
              }`}
            >
              <Radio className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{t(COSMOGRAM_UI.tabsTagged)}</span>
            </button>
          </div>
        </div>

        {/* Active Tab Viewport */}
        <div className="px-0.5 pt-1 sm:px-4">
          {activeTab === 'posts' && (
            <CosmogramPostGrid
              posts={COSMOGRAM_POSTS}
              persistedState={persistedState}
              onSelectPost={(postId) => setSelectedPostId(postId)}
            />
          )}

          {activeTab === 'reels' && (
            <CosmogramReelsTab
              reelPost={pinnedReelPost}
              isLiked={persistedState.likedPostIds.includes(pinnedReelPost.id)}
              mode={translationMode}
              decodeProgress={decodeProgress}
              onToggleLike={(postId) => handleToggleLike(postId)}
              onSelectPin={(pinId) => handleOpenBeaconTab(pinId)}
              onTranslateTo={handleTranslateTo}
              onResetToAlien={handleResetToAlien}
            />
          )}

          {activeTab === 'tagged' && (
            <CosmogramTaggedMapTab
              posts={COSMOGRAM_POSTS}
              selectedPinId={selectedPinId}
              mode={translationMode}
              decodeProgress={decodeProgress}
              onSelectPin={(pinId) => setSelectedPinId(pinId)}
              onOpenPost={(postId) => setSelectedPostId(postId)}
            />
          )}
        </div>

        {/* Quiet Campaign & Comparison Footer */}
        <footer className="mt-14 border-t border-[#262626] px-4 pt-6 text-center text-xs text-[#737373]">
          <p className="font-mono-beacon text-[11px] uppercase tracking-wider text-[#A8A8A8]">
            Cosmogram · Kepler-442b ↔ Sapporo · From everywhere, to Sapporo.
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span className="text-[#737373]">Compare editions:</span>
            <a
              href="/poster"
              className="font-medium text-[#A8A8A8] underline decoration-[#363636] underline-offset-4 transition hover:text-white"
            >
              1970s Risograph Poster
            </a>
            <a
              href="/pixel-game"
              className="font-medium text-[#A8A8A8] underline decoration-[#363636] underline-offset-4 transition hover:text-white"
            >
              2.5D Isometric Pixel Game
            </a>
            <button
              type="button"
              onClick={() => setManualReviewOpen(true)}
              className="font-medium text-[#737373] underline decoration-[#262626] underline-offset-4 transition hover:text-[#A8A8A8]"
            >
              Behind the Campaign
            </button>
          </div>
        </footer>
      </main>

      {selectedPost && (
        <CosmogramPostModal
          post={selectedPost}
          hasPrev={selectedPostIndex > 0}
          hasNext={selectedPostIndex < COSMOGRAM_POSTS.length - 1}
          isLiked={persistedState.likedPostIds.includes(selectedPost.id)}
          isSaved={persistedState.savedPostIds.includes(selectedPost.id)}
          userComments={persistedState.userCommentsByPostId[selectedPost.id] ?? []}
          globalMode={translationMode}
          globalDecodeProgress={decodeProgress}
          isPostTranslated={individuallyTranslatedIds.includes(selectedPost.id)}
          onPrev={() => {
            if (selectedPostIndex > 0) {
              setSelectedPostId(COSMOGRAM_POSTS[selectedPostIndex - 1].id);
            }
          }}
          onNext={() => {
            if (selectedPostIndex < COSMOGRAM_POSTS.length - 1) {
              setSelectedPostId(COSMOGRAM_POSTS[selectedPostIndex + 1].id);
            }
          }}
          onClose={() => setSelectedPostId(null)}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onTogglePostTranslation={handleTogglePostTranslation}
          onTranslateAll={handleTranslateTo}
          onJumpToBeaconPin={(pinId) => handleOpenBeaconTab(pinId)}
          onSubmitComment={handleSubmitComment}
        />
      )}

      {selectedStoryId && (
        <CosmogramStoryModal
          activeStoryId={selectedStoryId}
          mode={translationMode}
          decodeProgress={decodeProgress}
          onSelectStory={(storyId) => setSelectedStoryId(storyId)}
          onTranslateTo={handleTranslateTo}
          onResetToAlien={handleResetToAlien}
          onClose={() => setSelectedStoryId(null)}
        />
      )}

      {showReviewModal && (
        <CampaignNotesModal
          urlParams={urlParams}
          onClose={() => {
            setReviewDismissed(true);
            setManualReviewOpen(false);
          }}
        />
      )}
    </div>
  );
}
