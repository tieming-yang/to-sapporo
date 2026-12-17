import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react';
import { parseCampaignUrlParams } from '../data/urlParams';
import { BeaconMapSection } from './BeaconMapSection';
import { CampaignNotesModal } from './CampaignNotesModal';
import { HeroReelSection } from './HeroReelSection';
import { PowderSnowCanvas } from './PowderSnowCanvas';
import { SynopsisModal } from './SynopsisModal';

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
 * Root interactive island for the "From everywhere, to Sapporo." 1970s
 * Risograph poster micro-site featuring autonomous outer-margin footprints,
 * user-initiated looping 9:16 film reel with sound and native share, 4-row ticket,
 * and pocket map.
 */
export function CampaignMicroSite(): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();
  const urlParams = useMemo(
    () => parseCampaignUrlParams(searchString),
    [searchString],
  );

  const [reelPlaying, setReelPlaying] = useState(false);
  const [reelMuted, setReelMuted] = useState(false);
  const [synopsisOpen, setSynopsisOpen] = useState(false);
  const [reviewDismissed, setReviewDismissed] = useState(false);

  const handleWatchFilm = useCallback((): void => {
    setReelMuted(false);
    setReelPlaying(true);
    document
      .getElementById('hero-reel')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);

  const showReviewModal =
    isHydrated && urlParams.reviewMode && !reviewDismissed;

  return (
    <div className="relative min-h-[100dvh] w-full">
      <PowderSnowCanvas snowFxEnabled />

      <main className="relative z-10">
        <HeroReelSection
          isPlaying={reelPlaying}
          isMuted={reelMuted}
          onTogglePlay={() => setReelPlaying((prev) => !prev)}
          onToggleMute={() => setReelMuted((prev) => !prev)}
          onWatchFilm={handleWatchFilm}
          onOpenSynopsis={() => setSynopsisOpen(true)}
        />

        <BeaconMapSection />
      </main>

      {synopsisOpen && (
        <SynopsisModal
          onClose={() => setSynopsisOpen(false)}
          onWatchFilm={handleWatchFilm}
        />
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
