import { useMemo, useState, useSyncExternalStore, type ReactElement, type SyntheticEvent } from 'react';
import { ExternalLink, MapPin, Radio, Sparkles } from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../../data/beaconPins';
import {
  COSMOGRAM_UI,
  resolveCosmogramText,
  resolveDynamicVisitorText,
  type CosmogramPost,
  type TranslationMode,
} from '../../data/cosmogramData';
import {
  GUESTBOOK_QUICK_CHIPS,
  SEED_GUESTBOOK_ENTRIES,
  createLocalStorageGuestbookRepository,
} from '../../data/guestbookRepository';
import type { TrackKind } from '../../game/types';
import { FootprintIcon, trackKindLabel } from '../FootprintIcon';

const MAP_WIDTH = 1344;
const MAP_HEIGHT = 756;

const emptySubscribe = (): (() => void) => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

const STAMP_OPTIONS: readonly { readonly kind: TrackKind; readonly label: string }[] = [
  { kind: 'boot', label: 'Snow Boot' },
  { kind: 'board', label: 'Snowboard' },
  { kind: 'geta', label: 'Onsen Geta' },
  { kind: 'alien', label: '3-Toed Alien' },
];

interface CosmogramTaggedMapTabProps {
  readonly posts: readonly CosmogramPost[];
  readonly selectedPinId: BeaconPin['id'];
  readonly mode: TranslationMode;
  readonly decodeProgress: number;
  readonly onSelectPin: (pinId: BeaconPin['id']) => void;
  readonly onOpenPost: (postId: string) => void;
}

/**
 * Interactive Sapporo Wrist-Beacon Coordinate Map + "From [Origin], to Sapporo."
 * visitor check-in ledger inside Cosmogram's 3rd profile tab.
 */
export function CosmogramTaggedMapTab({
  posts,
  selectedPinId,
  mode,
  decodeProgress,
  onSelectPin,
  onOpenPost,
}: CosmogramTaggedMapTabProps): ReactElement {
  const isHydrated = useIsHydrated();
  const [guestbookVersion, setGuestbookVersion] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState<TrackKind>('alien');
  const [origin, setOrigin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const activePin =
    BEACON_PINS.find((pin) => pin.id === selectedPinId) ?? BEACON_PINS[0];

  // Prefer opening a matching photo post for that landmark, falling back to the pinned Reel.
  const linkedPost =
    posts.find((p) => p.beaconPinId === activePin.id && p.mediaKind === 'image') ??
    posts.find((p) => p.beaconPinId === activePin.id) ??
    posts[0];

  const handleSubmitCheckIn = (ev: SyntheticEvent<HTMLFormElement>): void => {
    ev.preventDefault();
    if (!guestbookRepo) {
      return;
    }
    const outcome = guestbookRepo.saveEntry({ origin, trackKind: selectedTrack });
    if (outcome.status === 'rejected') {
      setErrorMsg(outcome.reason);
      return;
    }
    setErrorMsg(null);
    setOrigin('');
    setGuestbookVersion((prev) => prev + 1);
  };

  const t = (copy: Parameters<typeof resolveCosmogramText>[0]): string =>
    resolveCosmogramText(copy, mode, decodeProgress);
  const d = (raw: string): string =>
    resolveDynamicVisitorText(raw, mode, decodeProgress);

  return (
    <div className="space-y-8">
      {/* Section A: Interactive Wrist-Beacon Sapporo Map */}
      <div className="overflow-hidden rounded-2xl border border-[#262626] bg-[#0E1015]">
        <div className="border-b border-[#262626] px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>WRIST-BEACON TELEMETRY · 43.0618° N, 141.3545° E</span>
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">
                {t(COSMOGRAM_UI.taggedMapHeading)}
              </h2>
              <p className="mt-0.5 text-xs text-[#A8A8A8]">
                {t(COSMOGRAM_UI.taggedMapSubheading)}
              </p>
            </div>
          </div>
        </div>

        {/* Illustrated Sapporo Map Surface */}
        <div className="relative bg-[#07090E] p-3 sm:p-5">
          <div className="relative mx-auto max-w-[880px] overflow-hidden rounded-xl border border-[#262626]">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label="Sapporo wrist-beacon landing coordinate map"
              className="block h-auto w-full select-none"
            >
              <image
                href="/images/sapporo-pocket-map.jpg"
                x="0"
                y="0"
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                preserveAspectRatio="xMidYMid slice"
              />
              {BEACON_PINS.map((pin) => {
                const isSelected = pin.id === activePin.id;
                return (
                  <g
                    key={pin.id}
                    onClick={() => onSelectPin(pin.id)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        onSelectPin(pin.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${pin.pinNumber}: ${pin.title}`}
                    aria-pressed={isSelected}
                    className="cursor-pointer focus:outline-none"
                  >
                    {isSelected && (
                      <circle
                        cx={pin.svgX}
                        cy={pin.svgY}
                        r={32}
                        fill="#DF4B38"
                        fillOpacity="0.24"
                        stroke="#DF4B38"
                        strokeWidth="3"
                      />
                    )}
                    <circle
                      cx={pin.svgX}
                      cy={pin.svgY}
                      r={isSelected ? 22 : 17}
                      fill={isSelected ? '#DF4B38' : '#0F172A'}
                      stroke="#FAF8F3"
                      strokeWidth="3"
                    />
                    <text
                      x={pin.svgX}
                      y={pin.svgY + 5}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="800"
                      fill="#FAF8F3"
                      fontFamily="'JetBrains Mono', monospace"
                    >
                      {pin.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Pin Field-Note Card */}
          <div className="mx-auto mt-4 flex max-w-[880px] flex-col justify-between gap-4 rounded-xl border border-[#262626] bg-[#141720] p-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono-beacon text-[11px]">
                <span className="rounded bg-[#DF4B38] px-2 py-0.5 font-bold text-white">
                  {activePin.pinNumber}
                </span>
                <span className="font-semibold text-[#38BDF8]">{activePin.tag}</span>
                <span className="text-[#A8A8A8]">{activePin.coordinates}</span>
              </div>
              <h3 className="text-base font-bold text-white">
                {d(activePin.title)}
              </h3>
              <p className="text-xs leading-relaxed text-[#D4D4D4]">
                &ldquo;{d(activePin.alienNote)}&rdquo;
              </p>
              <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A8A8A8]">
                <MapPin className="h-3 w-3 text-[#38BDF8]" />
                <span>{d(activePin.humanTip)}</span>
              </p>
            </div>

            {linkedPost && (
              <button
                type="button"
                onClick={() => onOpenPost(linkedPost.id)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-bold text-black transition hover:bg-white"
              >
                <span>{t(COSMOGRAM_UI.openLinkedPostBtn)}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Section B: Fellow Travellers Check-In Wall */}
      <div className="rounded-2xl border border-[#262626] bg-[#0E1015] p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>FROM EVERYWHERE, TO SAPPORO · LIVE LOG</span>
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              {d('Fellow Travellers Checked In')}
            </h3>
            <p className="text-xs text-[#A8A8A8]">
              {d('Drop your origin planet or city to reply to @gx089.442b’s beacon signal.')}
            </p>
          </div>
          <span className="font-mono-beacon text-xs font-semibold text-[#38BDF8]">
            {guestbookResult.entries.length} TRACKS
          </span>
        </div>

        <form onSubmit={handleSubmitCheckIn} className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {STAMP_OPTIONS.map((opt) => {
              const active = opt.kind === selectedTrack;
              return (
                <button
                  key={opt.kind}
                  type="button"
                  onClick={() => setSelectedTrack(opt.kind)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                      : 'border-[#262626] bg-[#141414] text-[#A8A8A8] hover:text-white'
                  }`}
                >
                  <FootprintIcon kind={opt.kind} className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              maxLength={28}
              value={origin}
              onChange={(ev) => {
                setOrigin(ev.target.value);
                if (errorMsg) {
                  setErrorMsg(null);
                }
              }}
              placeholder="Where are you landing from? (e.g. Sydney, Kepler-186f)"
              className="flex-1 rounded-lg border border-[#262626] bg-[#141414] px-3.5 py-2 text-sm text-white placeholder:text-[#737373] focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#0095F6] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1877F2]"
            >
              Check In to Sapporo
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-mono-beacon text-[#737373]">QUICK FILL:</span>
            {GUESTBOOK_QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setOrigin(chip);
                  setErrorMsg(null);
                }}
                className="rounded-full border border-[#262626] bg-[#141414] px-2.5 py-0.5 text-[#D4D4D4] transition hover:border-[#38BDF8] hover:text-white"
              >
                {chip}
              </button>
            ))}
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-[#FCA5A5]" role="alert">
              {errorMsg}
            </p>
          )}
        </form>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {guestbookResult.entries.slice(0, 12).map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-[#262626] bg-[#121212] p-3"
            >
              <div className="flex items-center justify-between text-[10px] text-[#A8A8A8]">
                <span className="inline-flex items-center gap-1 font-mono-beacon font-semibold text-[#38BDF8]">
                  <FootprintIcon kind={entry.trackKind} className="h-3.5 w-3.5" />
                  <span>{trackKindLabel(entry.trackKind)}</span>
                </span>
                <span>{entry.seeded ? 'VERIFIED' : 'NEW'}</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-white">
                {d(`From ${entry.origin}, to Sapporo.`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
