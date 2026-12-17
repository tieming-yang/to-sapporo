import { useState, type ReactElement } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  STORY_CAPTIONS,
  formatStoryCaptionForCopy,
  type CaptionLang,
} from '../data/campaignCopy';
import { ReelPlayer } from './ReelPlayer';

interface HeroReelSectionProps {
  readonly seekClipId?: number;
  readonly seekRevision: number;
  readonly snowFxEnabled: boolean;
  readonly onToggleSnowFx: () => void;
}

/**
 * Section 1: 1970s Sapporo Risograph cinema projection plate paired with the
 * vermilion-overprinted display headline and perforated 3-column railway-ticket ledger.
 */
export function HeroReelSection({
  seekClipId,
  seekRevision,
  snowFxEnabled,
  onToggleSnowFx,
}: HeroReelSectionProps): ReactElement {
  const [lang, setLang] = useState<CaptionLang>('en');
  const [copied, setCopied] = useState(false);

  const activeCaption =
    STORY_CAPTIONS.find((item) => item.lang === lang) ?? STORY_CAPTIONS[0];
  const secondarySlogan =
    lang === 'en' ? 'どこからでも、札幌へ。' : 'From everywhere, to Sapporo.';

  const handleCopyCaption = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(formatStoryCaptionForCopy(activeCaption));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="hero-reel"
      className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-8 lg:pb-20 lg:pt-10"
    >
      {/* Architectural Editorial Masthead Rule */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b-[2px] border-[#16325C] pb-3 font-mono-beacon text-[11px] font-semibold uppercase tracking-widest text-[#16325C]">
        <div className="flex flex-wrap items-center gap-3">
          <span>SAPPORO WINTER CAMPAIGN // REEL NO. 1972-20S</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="hidden text-[#4A6B94] sm:inline">43.0618° N, 141.3545° E</span>
          <button
            type="button"
            onClick={onToggleSnowFx}
            aria-pressed={snowFxEnabled}
            className="border border-[#16325C] bg-[#FAF8F3] px-2.5 py-0.5 text-[10px] font-bold transition hover:bg-[#16325C] hover:text-[#FAF8F3]"
          >
            SNOW FX: {snowFxEnabled ? 'ON' : 'OFF'}
          </button>
          <a
            href="/pixel-game"
            className="border-b-[1.5px] border-[#D8432E] pb-0.5 text-[10px] font-bold text-[#D8432E] transition hover:text-[#16325C]"
          >
            2.5D PIXEL EDITION →
          </a>
        </div>
      </div>

      {/* Main Two-Column Poster Composition */}
      <div className="grid items-start gap-10 lg:grid-cols-[auto_1fr] lg:gap-12">
        {/* Left: 9:16 Risograph Cinema Projection Plate */}
        <div className="flex justify-center">
          <ReelPlayer
            key={`${seekRevision}-${seekClipId ?? 0}`}
            initialClipId={seekClipId}
            variant="risograph"
            size="hero"
          />
        </div>

        {/* Right: Overprinted Display Headline & Perforated Railway-Ticket Ledger */}
        <div className="flex flex-col items-start">
          <h1 className="riso-headline text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.65rem]">
            {activeCaption.slogan}
          </h1>
          <p className="mt-2.5 text-lg font-bold tracking-tight text-[#16325C] sm:text-xl">
            {secondarySlogan}
          </p>

          {/* 3-Column Perforated Railway-Ticket Ledger (Zero Capsules) */}
          <div className="mt-7 w-full border-[2px] border-[#16325C] bg-[#FAF8F3]">
            {/* Language Switcher Row */}
            <div
              className="grid grid-cols-4 divide-x-[1.5px] divide-[#16325C] border-b-[1.5px] border-[#16325C]"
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
                        ? 'bg-[#16325C] text-[#FAF8F3]'
                        : 'bg-[#FAF8F3] text-[#16325C] hover:bg-[#ECE7DC]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Ticket Body: Left Stub | Perforated 5-Line Sheet | Right Stub */}
            <div className="grid sm:grid-cols-[88px_1fr_98px]">
              <div className="hidden flex-col justify-between p-3 font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-[#4A6B94] sm:flex">
                <span>NO. 1972-01</span>
                <span className="text-[#D8432E]">5-LINE REEL</span>
              </div>

              <div className="p-4 sm:riso-perforation-v sm:p-5">
                <div className="space-y-2.5 text-[15px] leading-relaxed text-[#16325C]">
                  {activeCaption.lines.map((line, index) => {
                    const isFirst = index === 0;
                    const isLast = index === activeCaption.lines.length - 1;
                    return (
                      <p
                        key={line}
                        className={
                          isLast
                            ? 'pt-1 font-extrabold text-[#D8432E]'
                            : isFirst
                              ? 'font-bold italic text-[#16325C]'
                              : 'text-[#16325C]/90'
                        }
                      >
                        {line}
                      </p>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#D8432E] pt-3">
                  <span className="font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-[#4A6B94]">
                    EDITION · {activeCaption.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCaption()}
                    className="inline-flex items-center gap-1.5 border-[1.5px] border-[#16325C] bg-[#FAF8F3] px-3 py-1 font-mono-beacon text-[11px] font-bold uppercase text-[#16325C] transition hover:bg-[#16325C] hover:text-[#FAF8F3]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#D8432E]" />
                        COPIED
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        COPY CAPTION
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="hidden flex-col justify-between p-3 text-right font-mono-beacon text-[10px] font-semibold uppercase tracking-wider text-[#4A6B94] sm:flex sm:riso-perforation-v">
                <span>HOKKAIDO</span>
                <span>20S FILM</span>
              </div>
            </div>

            {/* Perforated Railway-Ticket Navigation Rows */}
            <div className="divide-y-[1.5px] divide-[#16325C] border-t-[1.5px] border-[#16325C]">
              <a
                href="#beacon-map"
                className="group grid grid-cols-[1fr_auto] items-center transition hover:bg-[#D8432E] hover:text-[#FAF8F3] sm:grid-cols-[88px_1fr_98px]"
              >
                <span className="hidden px-3 py-3 font-mono-beacon text-[10px] font-bold uppercase text-[#4A6B94] group-hover:text-[#FAF8F3] sm:block">
                  NO. 01
                </span>
                <span className="px-4 py-3 font-mono-beacon text-xs font-extrabold uppercase tracking-wider sm:riso-perforation-v sm:px-5">
                  <span className="text-[#D8432E] group-hover:text-[#FAF8F3]">01 / </span>EXPLORE BEACON COORDINATES ↓
                </span>
                <span className="px-3 py-3 text-right font-mono-beacon text-[10px] font-bold uppercase sm:riso-perforation-v">
                  ROUTE MAP
                </span>
              </a>

              <a
                href="#snow-guestbook"
                className="group grid grid-cols-[1fr_auto] items-center transition hover:bg-[#16325C] hover:text-[#FAF8F3] sm:grid-cols-[88px_1fr_98px]"
              >
                <span className="hidden px-3 py-3 font-mono-beacon text-[10px] font-bold uppercase text-[#4A6B94] group-hover:text-[#FAF8F3] sm:block">
                  NO. 02
                </span>
                <span className="px-4 py-3 font-mono-beacon text-xs font-extrabold uppercase tracking-wider sm:riso-perforation-v sm:px-5">
                  <span className="text-[#D8432E] group-hover:text-[#FAF8F3]">02 / </span>LEAVE YOUR ARRIVAL STAMP ↓
                </span>
                <span className="px-3 py-3 text-right font-mono-beacon text-[10px] font-bold uppercase sm:riso-perforation-v">
                  GUESTBOOK
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
