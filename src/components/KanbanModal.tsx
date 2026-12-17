import { useState, type ReactElement } from 'react';
import { Check, Copy, Tv, X } from 'lucide-react';
import {
  STORY_CAPTIONS,
  formatStoryCaptionForCopy,
  type CaptionLang,
} from '../data/campaignCopy';

interface KanbanModalProps {
  readonly onClose: () => void;
  readonly onOpenTvTower: () => void;
}

/**
 * Diegetic signboard modal opened from the Snow Kanban planted directly in
 * front of Sapporo TV Tower. Displays the campaign slogan and 4-language
 * 5-line storytelling caption with one-click copy.
 */
export function KanbanModal({
  onClose,
  onOpenTvTower,
}: KanbanModalProps): ReactElement {
  const [selectedLang, setSelectedLang] = useState<CaptionLang>('en');
  const [copied, setCopied] = useState(false);

  const entry =
    STORY_CAPTIONS.find((item) => item.lang === selectedLang) ?? STORY_CAPTIONS[0];

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(formatStoryCaptionForCopy(entry));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#091122]/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kanban-modal-title"
    >
      <div className="pixel-panel relative flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-[#0F172A] text-[#EEF3F9]">
        {/* Snow-capped Kanban Header */}
        <div className="border-b border-slate-800 bg-[#131F36] px-5 pb-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded bg-[#F59E0B]/15 px-2 py-0.5 font-mono-beacon text-[10px] font-semibold tracking-wider text-[#F59E0B] ring-1 ring-[#F59E0B]/40">
                SAPPORO WINTER CAMPAIGN · SNOW KANBAN
              </span>
              <h2
                id="kanban-modal-title"
                className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                From everywhere, to Sapporo.
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Kanban signboard"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#DF4B38] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 4-Language Switcher Tabs */}
          <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Caption languages">
            {STORY_CAPTIONS.map((item) => {
              const active = item.lang === selectedLang;
              return (
                <button
                  key={item.lang}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedLang(item.lang);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#DF4B38] text-white shadow-sm'
                      : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5-Line Storytelling Caption Card */}
        <div className="overflow-y-auto p-5">
          <div className="snow-emboss-card rounded-xl border border-white/70 p-4 text-[#0F172A] sm:p-5">
            <div className="space-y-2.5 text-sm leading-relaxed sm:text-[15px]">
              {entry.lines.map((line, index) => {
                const isLast = index === entry.lines.length - 1;
                const isFirst = index === 0;
                return (
                  <p
                    key={line}
                    className={
                      isLast
                        ? 'pt-1 font-extrabold text-[#DF4B38]'
                        : isFirst
                          ? 'font-semibold italic text-[#0F172A]'
                          : 'text-[#1E293B]'
                    }
                  >
                    {line}
                  </p>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-300/80 pt-3">
              <span className="font-mono-beacon text-[11px] font-semibold text-[#475569]">
                {entry.slogan}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E293B]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Caption
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTvTower();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#DF4B38] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#C53927]"
            >
              <Tv className="h-3.5 w-3.5" />
              Watch 20s Reel at TV Tower
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Keep Exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
