import { useState, type ReactElement } from 'react';
import { ArrowDown, Check, Copy, Footprints } from 'lucide-react';
import {
  STORY_CAPTIONS,
  formatStoryCaptionForCopy,
  type CaptionLang,
} from '../data/campaignCopy';
import { ReelPlayer } from './ReelPlayer';

interface HeroReelSectionProps {
  readonly seekClipId?: number;
  readonly seekRevision: number;
}

/**
 * Section 1: Above-the-fold 9:16 smartphone Reel showcase paired with the
 * campaign headline, 4-language switcher, and 5-line storytelling caption.
 */
export function HeroReelSection({
  seekClipId,
  seekRevision,
}: HeroReelSectionProps): ReactElement {
  const [lang, setLang] = useState<CaptionLang>('en');
  const [copied, setCopied] = useState(false);

  const activeCaption =
    STORY_CAPTIONS.find((item) => item.lang === lang) ?? STORY_CAPTIONS[0];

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
      className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-14"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-14">
        {/* Left Column — 9:16 Smartphone Reel Frame */}
        <div className="flex justify-center">
          <ReelPlayer
            key={`${seekRevision}-${seekClipId ?? 0}`}
            initialClipId={seekClipId}
            enableTilt
            size="hero"
          />
        </div>

        {/* Right Column — Campaign Headline & 4-Language Storytelling Copy */}
        <div className="flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0F172A]/15 bg-white/80 px-3.5 py-1 font-mono-beacon text-[11px] font-semibold tracking-wider text-[#0F172A] shadow-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#DF4B38]" aria-hidden="true" />
            SAPPORO WINTER CAMPAIGN · 20S VERTICAL REEL
          </span>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            {activeCaption.slogan}
          </h1>

          {/* Language Switcher Tabs */}
          <div
            className="mt-5 inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/80 bg-white/65 p-1.5 shadow-sm backdrop-blur-sm"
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
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                    selected
                      ? 'bg-[#0F172A] text-white shadow-sm'
                      : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* 5-Line Storytelling Caption Card */}
          <div className="mt-4 w-full rounded-2xl border border-white/90 bg-white/80 p-5 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-6">
            <div className="space-y-2.5 text-[15px] leading-relaxed text-[#1E293B] sm:text-base">
              {activeCaption.lines.map((line, index) => {
                const isFirst = index === 0;
                const isLast = index === activeCaption.lines.length - 1;
                return (
                  <p
                    key={line}
                    className={
                      isLast
                        ? 'pt-1 font-extrabold text-[#DF4B38]'
                        : isFirst
                          ? 'font-semibold italic text-[#0F172A]'
                          : 'text-[#334155]'
                    }
                  >
                    {line}
                  </p>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3.5">
              <span className="font-mono-beacon text-[11px] font-medium text-[#475569]">
                5-line Reel narrative · {activeCaption.label}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyCaption()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E293B]"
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

          {/* Primary & Secondary Action Row */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#beacon-map"
              className="inline-flex items-center gap-2 rounded-xl bg-[#DF4B38] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(223,75,56,0.3)] transition hover:bg-[#C63D2B]"
            >
              <span>Explore Beacon Coordinates</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="#snow-guestbook"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0F172A]/20 bg-white/85 px-5 py-3 text-sm font-bold text-[#0F172A] shadow-sm backdrop-blur-sm transition hover:border-[#0F172A] hover:bg-white"
            >
              <Footprints className="h-4 w-4 text-[#38BDF8]" />
              <span>Leave Your Footprint</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
