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
 * trim-marked 9:16 film plate, 4-row perforated ticket, and peeking pocket map.
 */
export function CampaignMicroSite(): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();
  const urlParams = useMemo(
    () => parseCampaignUrlParams(searchString),
    [searchString],
  );

  const [seekState, setSeekState] = useState<{
    clipId?: number;
    revision: number;
    active: boolean;
  }>({ revision: 0, active: false });
  const [synopsisOpen, setSynopsisOpen] = useState(false);
  const [reviewDismissed, setReviewDismissed] = useState(false);

  const handleActivatePlay = useCallback((): void => {
    setSeekState((prev) => ({ ...prev, active: true }));
  }, []);

  const handleReturnToPoster = useCallback((): void => {
    setSeekState((prev) => ({ ...prev, active: false }));
  }, []);

  const handleJumpToClip = useCallback((clipId: number): void => {
    setSeekState((prev) => ({
      clipId,
      revision: prev.revision + 1,
      active: true,
    }));
    const heroEl = document.getElementById('hero-reel');
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const showReviewModal =
    isHydrated && urlParams.reviewMode && !reviewDismissed;

  return (
    <div className="relative min-h-[100dvh] w-full">
      <PowderSnowCanvas snowFxEnabled />

      <main className="relative z-10">
        <HeroReelSection
          seekClipId={seekState.clipId}
          seekRevision={seekState.revision}
          isReelActive={seekState.active}
          onActivatePlay={handleActivatePlay}
          onReturnToPoster={handleReturnToPoster}
          onOpenSynopsis={() => setSynopsisOpen(true)}
        />

        <BeaconMapSection onJumpToClip={handleJumpToClip} />
      </main>

      {synopsisOpen && (
        <SynopsisModal
          onClose={() => setSynopsisOpen(false)}
          onWatchFilm={handleActivatePlay}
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
