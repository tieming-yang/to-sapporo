import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react';
import { Clapperboard, ExternalLink, Grid3X3, Radio, X } from 'lucide-react';
import type { BeaconPin } from '../../data/beaconPins';
import type { CaptionLang } from '../../data/campaignCopy';
import {
  COSMOGRAM_POSTS,
  COSMOGRAM_UI,
  CREATOR_PORTFOLIO,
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

/**
 * Root interactive React island for Cosmogram (Cosmic Telegram) — @gx089.442b's
 * dark-mode Instagram personal profile in Sapporo featuring Story Highlights,
 * Pinned 20s Reel, 3x3 photo grid, and beacon map (defaulting to English).
 */
export function CosmogramProfileApp(): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();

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

  const [lang, setLang] = useState<CaptionLang>('en');
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [selectedPinId, setSelectedPinId] =
    useState<BeaconPin['id']>('odori-tv-tower');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [reviewDismissed, setReviewDismissed] = useState(false);
  const [creatorPromptState, setCreatorPromptState] = useState<
    'pending' | 'visible' | 'dismissed'
  >('pending');

  const tabsAnchorRef = useRef<HTMLDivElement | null>(null);

  const handleReelFirstPlayFinished = useCallback((): void => {
    setCreatorPromptState((prev) => (prev === 'pending' ? 'visible' : prev));
  }, []);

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
  const showReviewModal = isHydrated && urlParams.reviewMode && !reviewDismissed;

  return (
    <div id="top" className="min-h-[100dvh] bg-black text-[#F5F5F5]">
      <CosmogramTopBar lang={lang} onSelectLang={setLang} />

      <main className={`mx-auto max-w-[935px] ${activeTab === 'reels' ? 'pb-0 md:pb-10' : 'pb-8'}`}>
        <CosmogramProfileHeader
          postCount={COSMOGRAM_POSTS.length}
          isFollowing={persistedState.isFollowing}
          lang={lang}
          onToggleFollow={handleToggleFollow}
          onOpenBeaconTab={() => handleOpenBeaconTab()}
          onOpenStory={(storyId) => setSelectedStoryId(storyId)}
        />

        {/* Instagram Profile Section Tabs */}
        <div
          ref={tabsAnchorRef}
          className="mt-2 scroll-mt-14 border-t border-[#262626]"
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
              <span>{COSMOGRAM_UI.tabsPosts[lang]}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reels'}
              onClick={() => {
                setActiveTab('reels');
                if (window.innerWidth < 768) {
                  tabsAnchorRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }
              }}
              className={`-mt-[1px] inline-flex items-center gap-1.5 border-t py-3.5 text-xs font-semibold tracking-wider transition ${
                activeTab === 'reels'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#A8A8A8] hover:text-white'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>{COSMOGRAM_UI.tabsReels[lang]}</span>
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
              <span>{COSMOGRAM_UI.tabsTagged[lang]}</span>
            </button>
          </div>
        </div>

        {/* Active Tab Viewport */}
        <div className="px-0 pt-0 sm:px-4 sm:pt-1">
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
              isFollowing={persistedState.isFollowing}
              commentCount={
                pinnedReelPost.comments.length +
                (persistedState.userCommentsByPostId[pinnedReelPost.id]?.length ?? 0)
              }
              lang={lang}
              onToggleLike={(postId) => handleToggleLike(postId)}
              onToggleFollow={handleToggleFollow}
              onSelectPin={(pinId) => handleOpenBeaconTab(pinId)}
              onOpenComments={() => setSelectedPostId(pinnedReelPost.id)}
              onReelFirstPlayFinished={handleReelFirstPlayFinished}
            />
          )}

          {activeTab === 'tagged' && (
            <CosmogramTaggedMapTab
              posts={COSMOGRAM_POSTS}
              selectedPinId={selectedPinId}
              lang={lang}
              onSelectPin={(pinId) => setSelectedPinId(pinId)}
              onOpenPost={(postId) => setSelectedPostId(postId)}
            />
          )}
        </div>
      </main>

      {selectedPost && (
        <CosmogramPostModal
          post={selectedPost}
          postIndex={selectedPostIndex}
          totalPosts={COSMOGRAM_POSTS.length}
          hasPrev={selectedPostIndex > 0}
          hasNext={selectedPostIndex < COSMOGRAM_POSTS.length - 1}
          isLiked={persistedState.likedPostIds.includes(selectedPost.id)}
          isSaved={persistedState.savedPostIds.includes(selectedPost.id)}
          isFollowing={persistedState.isFollowing}
          userComments={persistedState.userCommentsByPostId[selectedPost.id] ?? []}
          lang={lang}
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
          onToggleFollow={handleToggleFollow}
          onJumpToBeaconPin={(pinId) => handleOpenBeaconTab(pinId)}
          onSubmitComment={handleSubmitComment}
          onReelFirstPlayFinished={handleReelFirstPlayFinished}
        />
      )}

      {selectedStoryId && (
        <CosmogramStoryModal
          activeStoryId={selectedStoryId}
          lang={lang}
          onSelectStory={(storyId) => setSelectedStoryId(storyId)}
          onClose={() => setSelectedStoryId(null)}
        />
      )}

      {creatorPromptState === 'visible' && (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Creator portfolio link"
          className="fixed left-1/2 top-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] z-[60] w-[calc(100vw-1.5rem)] max-w-sm -translate-x-1/2 rounded-xl border border-[#38BDF8]/50 bg-[#0D1322]/95 p-3.5 text-[#F5F5F5] shadow-[0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-md sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:translate-x-0"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono-beacon text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                {COSMOGRAM_UI.creatorPromptEyebrow[lang]}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {COSMOGRAM_UI.creatorPromptTitle[lang]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatorPromptState('dismissed')}
              aria-label="Dismiss creator reminder"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#A8A8A8] transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-end">
            <a
              href={CREATOR_PORTFOLIO.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0095F6] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1877F2]"
            >
              <span>{COSMOGRAM_UI.creatorPromptCta[lang]}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </aside>
      )}

      {showReviewModal && (
        <CampaignNotesModal
          urlParams={urlParams}
          onClose={() => setReviewDismissed(true)}
        />
      )}
    </div>
  );
}
