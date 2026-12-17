import { useEffect, useState, type ReactElement } from 'react';
import { Check, Copy, Play, X } from 'lucide-react';
import {
  STORY_CAPTIONS,
  formatStoryCaptionForCopy,
  type CaptionLang,
} from '../data/campaignCopy';

interface SynopsisModalProps {
  readonly onClose: () => void;
  readonly onWatchFilm: () => void;
}

/**
 * Clean 1970s Risograph print sheet modal displaying the 4-language
 * 5-line storytelling caption when the user clicks "01 / SYNOPSIS".
 */
export function SynopsisModal({
  onClose,
  onWatchFilm,
}: SynopsisModalProps): ReactElement {
  const [lang, setLang] = useState<CaptionLang>('en');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeCaption =
    STORY_CAPTIONS.find((item) => item.lang === lang) ?? STORY_CAPTIONS[0];

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(formatStoryCaptionForCopy(activeCaption));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#183660]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="synopsis-modal-title"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl border-[2px] border-[#183660] bg-[#FAF8F3] text-[#183660]">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b-[1.5px] border-[#183660] bg-[#F3EFE6] px-5 py-3.5">
          <div>
            <p className="font-mono-beacon text-[10px] font-bold uppercase tracking-widest text-[#D85A44]">
              NO. 1972-02 // 01 / SYNOPSIS
            </p>
            <h2
              id="synopsis-modal-title"
              className="mt-0.5 text-xl font-extrabold tracking-tight text-[#183660]"
            >
              {activeCaption.slogan}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close synopsis sheet"
            className="flex h-8 w-8 items-center justify-center border-[1.5px] border-[#183660] bg-[#FAF8F3] text-[#183660] transition hover:bg-[#183660] hover:text-[#FAF8F3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Language Index Tabs */}
        <div
          className="grid grid-cols-4 divide-x-[1.5px] divide-[#183660] border-b-[1.5px] border-[#183660]"
          role="tablist"
          aria-label="Storytelling caption language"
        >
          {STORY_CAPTIONS.map((item) => {
            const selected = item.lang === lang;
            return (
              <button
                key={item.lang}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setLang(item.lang);
                  setCopied(false);
                }}
                className={`px-2 py-2.5 font-mono-beacon text-xs font-bold transition ${
                  selected
                    ? 'bg-[#183660] text-[#FAF8F3]'
                    : 'bg-[#FAF8F3] text-[#183660] hover:bg-[#ECE7DC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 5-Line Storytelling Caption */}
        <div className="space-y-2.5 p-5 text-[15px] leading-relaxed sm:p-6">
          {activeCaption.lines.map((line, index) => {
            const isFirst = index === 0;
            const isLast = index === activeCaption.lines.length - 1;
            return (
              <p
                key={line}
                className={
                  isLast
                    ? 'pt-1 font-extrabold text-[#D85A44]'
                    : isFirst
                      ? 'font-bold italic text-[#183660]'
                      : 'text-[#183660]/90'
                }
              >
                {line}
              </p>
            );
          })}
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#D85A44] bg-[#F3EFE6] px-5 py-3.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 border-[1.5px] border-[#183660] bg-[#FAF8F3] px-3.5 py-2 font-mono-beacon text-xs font-bold uppercase text-[#183660] transition hover:bg-[#183660] hover:text-[#FAF8F3]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#D85A44]" />
                COPIED
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                COPY CAPTION
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onWatchFilm();
            }}
            className="inline-flex items-center gap-1.5 border-[1.5px] border-[#183660] bg-[#D85A44] px-4 py-2 font-mono-beacon text-xs font-extrabold uppercase text-[#FAF8F3] transition hover:bg-[#183660]"
          >
            <Play className="h-3.5 w-3.5" />
            02 / WATCH FILM →
          </button>
        </div>
      </div>
    </div>
  );
}
