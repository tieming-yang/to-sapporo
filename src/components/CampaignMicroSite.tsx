import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react';
import {
  SEED_GUESTBOOK_ENTRIES,
  createLocalStorageGuestbookRepository,
} from '../data/guestbookRepository';
import { parseCampaignUrlParams } from '../data/urlParams';
import type { TrackKind } from '../game/types';
import { BeaconMapSection } from './BeaconMapSection';
import { CampaignNotesDrawer } from './CampaignNotesDrawer';
import { FootprintGuestbook } from './FootprintGuestbook';
import { HeroReelSection } from './HeroReelSection';
import { PowderSnowCanvas } from './PowderSnowCanvas';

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
 * Root interactive island for the "From everywhere, to Sapporo." campaign
 * micro-site combining Layer 0 powder-snow canvas with Sections 1-4.
 */
export function CampaignMicroSite(): ReactElement {
  const isHydrated = useIsHydrated();
  const searchString = useSearchString();
  const urlParams = useMemo(
    () => parseCampaignUrlParams(searchString),
    [searchString],
  );

  const [activeTrack, setActiveTrack] = useState<TrackKind>('boot');
  const [snowFxEnabled, setSnowFxEnabled] = useState(true);
  const [seekState, setSeekState] = useState<{
    clipId?: number;
    revision: number;
  }>({ revision: 0 });
  const [notesToggleOverride, setNotesToggleOverride] = useState<boolean | null>(
    null,
  );
  const [guestbookVersion, setGuestbookVersion] = useState(0);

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

  const handleJumpToClip = useCallback((clipId: number): void => {
    setSeekState((prev) => ({ clipId, revision: prev.revision + 1 }));
    const heroEl = document.getElementById('hero-reel');
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSubmitEntry = useCallback(
    (origin: string, trackKind: TrackKind): string | null => {
      if (!guestbookRepo) {
        return 'Guestbook is initializing; please try again.';
      }
      const outcome = guestbookRepo.saveEntry({ origin, trackKind });
      if (outcome.status === 'rejected') {
        return outcome.reason;
      }
      setGuestbookVersion((v) => v + 1);
      return null;
    },
    [guestbookRepo],
  );

  const drawerOpen =
    notesToggleOverride ?? (isHydrated && urlParams.reviewMode);

  return (
    <div className="relative min-h-[100dvh] w-full">
      <PowderSnowCanvas
        activeTrack={activeTrack}
        snowFxEnabled={snowFxEnabled}
        onSelectTrack={setActiveTrack}
        onToggleSnowFx={() => setSnowFxEnabled((prev) => !prev)}
      />

      <main className="relative z-10">
        <HeroReelSection
          seekClipId={seekState.clipId}
          seekRevision={seekState.revision}
        />

        <BeaconMapSection onJumpToClip={handleJumpToClip} />

        <FootprintGuestbook
          entries={guestbookResult.entries}
          activeTrack={activeTrack}
          storageWarning={
            guestbookResult.status === 'recovered' ? guestbookResult.warning : null
          }
          onSelectTrack={setActiveTrack}
          onSubmitEntry={handleSubmitEntry}
        />
      </main>

      <CampaignNotesDrawer
        urlParams={urlParams}
        isOpen={drawerOpen}
        onToggleOpen={() =>
          setNotesToggleOverride((prev) => !(prev ?? drawerOpen))
        }
      />
    </div>
  );
}
