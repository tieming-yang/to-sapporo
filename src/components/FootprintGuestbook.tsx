import { useState, type ReactElement, type SyntheticEvent } from 'react';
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
  readonly storageWarning: string | null;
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
 * Section 3: Station Arrival Stamp Register ("Tracks from Everywhere") styled
 * as perforated 1970s risograph arrival tickets backed by Zod persistence.
 */
export function FootprintGuestbook({
  entries,
  storageWarning,
  onSubmitEntry,
}: FootprintGuestbookProps): ReactElement {
  const [selectedTrack, setSelectedTrack] = useState<TrackKind>('boot');
  const [origin, setOrigin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestStampedOrigin, setLatestStampedOrigin] = useState<string | null>(null);

  const handleSubmit = (ev: SyntheticEvent<HTMLFormElement>): void => {
    ev.preventDefault();
    const submittedOrigin = origin.trim();
    const err = onSubmitEntry(origin, selectedTrack);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setLatestStampedOrigin(submittedOrigin);
    setOrigin('');
  };

  return (
    <section
      id="snow-guestbook"
      className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20"
    >
      {/* Ruled Editorial Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t-[2px] border-[#16325C] pt-8">
        <div className="max-w-2xl">
          <p className="font-mono-beacon text-xs font-bold uppercase tracking-widest text-[#16325C]">
            <span className="text-[#D8432E]">02 /</span> TRACKS FROM EVERYWHERE — ARRIVAL LEDGER
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#16325C] sm:text-4xl">
            From everywhere, to Sapporo.
          </h2>
          <p className="mt-2 text-base text-[#4A6B94]">
            Stamp your arrival origin into the register and see fellow travellers landing
            from around the globe—and beyond.
          </p>
        </div>

        <p className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#16325C]">
          LOGGED TRACKS: {entries.length}
        </p>
      </div>

      {storageWarning && (
        <div className="mb-5 border-[1.5px] border-[#D8432E] bg-[#FAF8F3] px-4 py-2.5 font-mono-beacon text-xs font-semibold text-[#D8432E]">
          {storageWarning}
        </div>
      )}

      {/* Cobalt-Bordered Arrival Registration Form */}
      <form
        onSubmit={handleSubmit}
        className="border-[2px] border-[#16325C] bg-[#FAF8F3] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end">
          {/* Square Track Stamp Picker */}
          <div>
            <span className="block font-mono-beacon text-[10px] font-bold uppercase tracking-wider text-[#4A6B94]">
              1. Select Stamp
            </span>
            <div className="mt-2 grid grid-cols-4 divide-x-[1.5px] divide-[#16325C] border-[1.5px] border-[#16325C]">
              {TRACK_OPTIONS.map((opt) => {
                const selected = opt.kind === selectedTrack;
                return (
                  <button
                    key={opt.kind}
                    type="button"
                    onClick={() => setSelectedTrack(opt.kind)}
                    aria-pressed={selected}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 font-mono-beacon text-xs font-bold uppercase transition ${
                      selected
                        ? opt.kind === 'alien'
                          ? 'bg-[#D8432E] text-[#FAF8F3]'
                          : 'bg-[#16325C] text-[#FAF8F3]'
                        : 'bg-[#FAF8F3] text-[#16325C] hover:bg-[#ECE7DC]'
                    }`}
                  >
                    <FootprintIcon kind={opt.kind} className="h-4 w-4" />
                    <span className="hidden sm:inline">{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin Input + Stamp Submit */}
          <div className="flex-1">
            <label
              htmlFor="campaign-guestbook-origin"
              className="block font-mono-beacon text-[10px] font-bold uppercase tracking-wider text-[#4A6B94]"
            >
              2. Origin (Max 28 Chars)
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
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
                className="flex-1 border-[1.5px] border-[#16325C] bg-white px-4 py-2.5 text-sm font-semibold text-[#16325C] placeholder:text-[#4A6B94]/70 focus:border-[#D8432E] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 border-[1.5px] border-[#16325C] bg-[#D8432E] px-5 py-2.5 font-mono-beacon text-xs font-extrabold uppercase tracking-wider text-[#FAF8F3] transition hover:bg-[#16325C]"
              >
                Stamp into the Snow
              </button>
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="mt-2.5 font-mono-beacon text-xs font-bold text-[#D8432E]" role="alert">
            {errorMsg}
          </p>
        )}

        {/* Slash-Separated Print Quick-Fill Row (Zero Pill Chips) */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-dashed border-[#D8432E] pt-3 font-mono-beacon text-[11px]">
          <span className="font-bold uppercase tracking-wider text-[#4A6B94]">
            QUICK-FILL:
          </span>
          {GUESTBOOK_QUICK_CHIPS.map((chip, idx) => (
            <span key={chip} className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrigin(chip);
                  setErrorMsg(null);
                }}
                className="border-b border-transparent font-bold uppercase text-[#16325C] transition hover:border-[#D8432E] hover:text-[#D8432E]"
              >
                {chip}
              </button>
              {idx < GUESTBOOK_QUICK_CHIPS.length - 1 && (
                <span className="text-[#D8432E]" aria-hidden="true">
                  /
                </span>
              )}
            </span>
          ))}
        </div>
      </form>

      {/* Perforated Arrival Ticket Grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {entries.map((entry) => {
          const isNew = !entry.seeded && latestStampedOrigin === entry.origin;
          return (
            <article
              key={entry.id}
              className={`border-[1.5px] border-[#16325C] bg-[#FAF8F3] text-[#16325C] ${
                isNew ? 'riso-stamp-enter outline outline-2 outline-[#D8432E]' : ''
              }`}
            >
              {/* Ticket Stub Header */}
              <div className="flex items-center justify-between border-b border-dashed border-[#D8432E] bg-[#F4F1EA] px-3.5 py-2">
                <div className="inline-flex items-center gap-1.5 font-mono-beacon text-[10px] font-bold uppercase tracking-wider">
                  <FootprintIcon
                    kind={entry.trackKind}
                    className={`h-4 w-4 ${
                      entry.trackKind === 'alien' ? 'text-[#D8432E]' : 'text-[#16325C]'
                    }`}
                  />
                  <span>{trackKindLabel(entry.trackKind)}</span>
                </div>
                <span className="font-mono-beacon text-[10px] text-[#4A6B94]">
                  {formatStampTimestamp(entry.createdAt)}
                </span>
              </div>

              {/* Ticket Body */}
              <div className="p-3.5">
                <p className="text-base font-extrabold leading-snug text-[#16325C]">
                  From {entry.origin}, to Sapporo.
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
