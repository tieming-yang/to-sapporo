import { useState, type ReactElement, type SyntheticEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { GUESTBOOK_QUICK_CHIPS } from '../data/guestbookRepository';
import type { GuestbookEntry } from '../data/guestbookSchema';
import type { TrackKind } from '../game/types';
import { FootprintIcon, trackKindLabel } from './FootprintIcon';

const TRACK_OPTIONS: readonly TrackKind[] = ['boot', 'board', 'geta', 'alien'];

interface GuestbookModalProps {
  readonly entries: readonly GuestbookEntry[];
  readonly activeTrackKind: TrackKind;
  readonly storageWarning: string | null;
  readonly onSubmit: (origin: string, trackKind: TrackKind) => string | null;
  readonly onClose: () => void;
}

function formatEntryDate(createdAtMs: number): string {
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
 * Odori Snow Guestbook modal ("Tracks from Everywhere") allowing visitors to
 * stamp their origin into Sapporo's snow wall with localStorage persistence.
 */
export function GuestbookModal({
  entries,
  activeTrackKind,
  storageWarning,
  onSubmit,
  onClose,
}: GuestbookModalProps): ReactElement {
  const [origin, setOrigin] = useState('');
  const [trackKind, setTrackKind] = useState<TrackKind>(activeTrackKind);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justStampedId, setJustStampedId] = useState<string | null>(null);

  const handleSubmit = (ev: SyntheticEvent<HTMLFormElement>): void => {
    ev.preventDefault();
    const err = onSubmit(origin, trackKind);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setJustStampedId(origin.trim());
    setOrigin('');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#091122]/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guestbook-modal-title"
    >
      <div className="pixel-panel relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-[#0F172A] text-[#EEF3F9]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-[#131F36] px-5 py-4">
          <div>
            <span className="inline-block rounded bg-[#38BDF8]/15 px-2 py-0.5 font-mono-beacon text-[10px] font-bold text-[#38BDF8] ring-1 ring-[#38BDF8]/40">
              ODORI PARK · TRACKS FROM EVERYWHERE
            </span>
            <h2 id="guestbook-modal-title" className="mt-1.5 text-xl font-extrabold text-white">
              Leave Your Track in the Snow
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Snow Guestbook"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#DF4B38] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {storageWarning && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              {storageWarning}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4"
          >
            <div>
              <span className="block font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                1. Choose Track Stamp
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TRACK_OPTIONS.map((kind) => {
                  const selected = kind === trackKind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setTrackKind(kind)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                        selected
                          ? 'bg-[#38BDF8] text-[#0F172A]'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      <FootprintIcon kind={kind} className="h-4 w-4" />
                      {trackKindLabel(kind)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="guestbook-origin-input"
                className="block font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-slate-400"
              >
                2. Where are you landing from?
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="guestbook-origin-input"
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
                  className="flex-1 rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#DF4B38] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#C53927]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Stamp into the Snow
                </button>
              </div>
              {errorMsg && (
                <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]" role="alert">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Quick-fill origin chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-beacon text-[10px] text-slate-400">Quick fill:</span>
              {GUESTBOOK_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setOrigin(chip);
                    setErrorMsg(null);
                  }}
                  className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition hover:border-[#38BDF8] hover:text-white"
                >
                  {chip}
                </button>
              ))}
            </div>
          </form>

          {/* Tactile Snowfield Embossed Grid */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-mono-beacon text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Snowfield Wall ({entries.length} travellers)
              </h3>
              {justStampedId && (
                <span className="font-mono-beacon text-[10px] text-[#38BDF8]">
                  Stamped: From {justStampedId}, to Sapporo.
                </span>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {entries.map((entry) => {
                const highlight = justStampedId === entry.origin && !entry.seeded;
                return (
                  <div
                    key={entry.id}
                    className={`snow-emboss-card flex items-center gap-3 rounded-xl border border-white/80 p-3 text-[#0F172A] transition ${
                      highlight ? 'ring-2 ring-[#38BDF8] animate-pulse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg shadow-inner ${
                        entry.trackKind === 'alien'
                          ? 'bg-[#0F172A] text-[#38BDF8]'
                          : 'bg-[#DCE7F5] text-[#475569]'
                      }`}
                    >
                      <FootprintIcon kind={entry.trackKind} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-[#0F172A]">
                        From {entry.origin}, to Sapporo.
                      </p>
                      <p className="font-mono-beacon text-[10px] text-[#475569]">
                        {trackKindLabel(entry.trackKind)} · {formatEntryDate(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
