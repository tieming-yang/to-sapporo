import { useState, type ReactElement, type SyntheticEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { GUESTBOOK_QUICK_CHIPS } from '../data/guestbookRepository';
import type { GuestbookEntry } from '../data/guestbookSchema';
import type { TrackKind } from '../game/types';
import { FootprintIcon, trackKindLabel } from './FootprintIcon';

const TRACK_OPTIONS: readonly { readonly kind: TrackKind; readonly shortLabel: string }[] = [
  { kind: 'boot', shortLabel: 'Boot' },
  { kind: 'board', shortLabel: 'Board' },
  { kind: 'geta', shortLabel: 'Geta' },
  { kind: 'alien', shortLabel: 'Alien' },
];

interface FootprintGuestbookProps {
  readonly entries: readonly GuestbookEntry[];
  readonly activeTrack: TrackKind;
  readonly storageWarning: string | null;
  readonly onSelectTrack: (kind: TrackKind) => void;
  readonly onSubmitEntry: (origin: string, trackKind: TrackKind) => string | null;
}

function formatStampTimestamp(createdAtMs: number): string {
  try {
    return new Intl.DateTimeFormat('en-AU', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(createdAtMs));
  } catch {
    return 'Winter';
  }
}

/**
 * Section 3: Participatory "Tracks from Everywhere" interactive snow
 * guestbook persisted via the Zod-validated repository interface.
 */
export function FootprintGuestbook({
  entries,
  activeTrack,
  storageWarning,
  onSelectTrack,
  onSubmitEntry,
}: FootprintGuestbookProps): ReactElement {
  const [origin, setOrigin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestStampedId, setLatestStampedId] = useState<string | null>(null);

  const handleSubmit = (ev: SyntheticEvent<HTMLFormElement>): void => {
    ev.preventDefault();
    const submittedOrigin = origin.trim();
    const err = onSubmitEntry(origin, activeTrack);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setLatestStampedId(submittedOrigin);
    setOrigin('');
  };

  return (
    <section
      id="snow-guestbook"
      className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#0F172A]/15 bg-white/80 px-3.5 py-1 font-mono-beacon text-[11px] font-semibold tracking-wider text-[#0F172A] shadow-sm backdrop-blur-sm">
          TRACKS FROM EVERYWHERE · INTERACTIVE SNOW GUESTBOOK
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
          From everywhere, to Sapporo.
        </h2>
        <p className="mt-2 text-base text-[#475569]">
          Press your track into the Hokkaido powder and see fellow travellers landing from around the globe—and beyond.
        </p>
      </div>

      {storageWarning && (
        <div className="mb-4 rounded-2xl border border-amber-400/50 bg-amber-50/90 px-4 py-2.5 text-xs font-medium text-amber-900">
          {storageWarning}
        </div>
      )}

      {/* Participatory Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/90 bg-white/80 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          {/* Choose Track Icon */}
          <div>
            <span className="block font-mono-beacon text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Choose Track Icon
            </span>
            <div className="mt-2 inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#E3ECF6] p-1.5">
              {TRACK_OPTIONS.map((opt) => {
                const selected = opt.kind === activeTrack;
                return (
                  <button
                    key={opt.kind}
                    type="button"
                    onClick={() => onSelectTrack(opt.kind)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      selected
                        ? opt.kind === 'alien'
                          ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                          : 'bg-[#0F172A] text-white shadow-sm'
                        : 'text-[#475569] hover:bg-white/80 hover:text-[#0F172A]'
                    }`}
                  >
                    <FootprintIcon kind={opt.kind} className="h-4 w-4" />
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin Input + Submit */}
          <div className="flex-1">
            <label
              htmlFor="campaign-guestbook-origin"
              className="block font-mono-beacon text-[11px] font-semibold uppercase tracking-wider text-[#475569]"
            >
              Origin
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="campaign-guestbook-origin"
                type="text"
                maxLength={28}
                value={origin}
                onChange={(ev) => {
                  setOrigin(ev.target.value);
                  if (errorMsg) {
                    setErrorMsg(null);
                  }
                }}
                placeholder="Where are you landing from?"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:border-[#DF4B38] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#DF4B38] px-5 py-2.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(223,75,56,0.28)] transition hover:bg-[#C63D2B]"
              >
                <Sparkles className="h-4 w-4" />
                Stamp into the Snow
              </button>
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="mt-2.5 text-xs font-semibold text-[#DF4B38]" role="alert">
            {errorMsg}
          </p>
        )}

        {/* Quick-Fill Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono-beacon text-[11px] font-medium text-[#475569]">
            Quick-fill:
          </span>
          {GUESTBOOK_QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setOrigin(chip);
                setErrorMsg(null);
              }}
              className="rounded-full border border-slate-300/90 bg-[#EEF3F9] px-3 py-1 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-white"
            >
              {chip}
            </button>
          ))}
        </div>
      </form>

      {/* Tactile Snowfield Grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {entries.map((entry) => {
          const isNew = !entry.seeded && latestStampedId === entry.origin;
          return (
            <article
              key={entry.id}
              className={`snow-emboss-card flex flex-col justify-between gap-3 rounded-2xl border border-white/80 p-4 text-[#0F172A] ${
                isNew ? 'snow-puff-enter ring-2 ring-[#38BDF8]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    entry.trackKind === 'alien'
                      ? 'bg-[#0F172A] text-[#38BDF8] shadow-[inset_1px_1px_3px_rgba(56,189,248,0.3)]'
                      : 'bg-[#DCE7F5] text-[#475569] shadow-[inset_1px_1px_3px_rgba(100,125,155,0.35),inset_-1px_-1px_2px_rgba(255,255,255,0.85)]'
                  }`}
                >
                  <FootprintIcon kind={entry.trackKind} className="h-5 w-5" />
                </div>
                <span className="font-mono-beacon text-[10px] font-medium text-[#475569]">
                  {formatStampTimestamp(entry.createdAt)}
                </span>
              </div>

              <div>
                <p className="text-base font-extrabold leading-snug text-[#0F172A]">
                  From {entry.origin}, to Sapporo.
                </p>
                <p className="mt-1 font-mono-beacon text-[10px] uppercase tracking-wider text-[#475569]">
                  {trackKindLabel(entry.trackKind)}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
