import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Check, Languages, Share2 } from 'lucide-react';
import {
  COSMOGRAM_LANG_OPTIONS,
  COSMOGRAM_UI,
  type TranslationMode,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import { shareCampaignLink } from '../../lib/shareCampaign';

interface CosmogramTopBarProps {
  readonly mode: TranslationMode;
  readonly isDecoding: boolean;
  readonly onTranslateTo: (lang: CaptionLang) => void;
  readonly onResetToAlien: () => void;
}

/**
 * Sticky top Instagram-style navigation bar for Cosmogram (Cosmic Telegram),
 * featuring the prominent "Translate All" cosmic glyph decoder and native Share.
 */
export function CosmogramTopBar({
  mode,
  isDecoding,
  onTranslateTo,
  onResetToAlien,
}: CosmogramTopBarProps): ReactElement {
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleShare = async (): Promise<void> => {
    const outcome = await shareCampaignLink({
      title: 'Cosmogram (@gx089.442b) — From everywhere, to Sapporo.',
      text: '"To Sapporo, my fellow travellers." Check @gx089.442b’s winter feed from Hokkaido.',
    });
    if (outcome.status === 'copied') {
      setShareState('copied');
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setShareState('idle'), 1800);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#262626] bg-black/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[935px] items-center justify-between gap-2 px-3 sm:px-5">
        {/* Left Brand Lockup */}
        <a
          href="#top"
          onClick={(ev) => {
            ev.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-[#F5F5F5] focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/40 bg-[#0B1220] text-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.22)]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.75" />
              <ellipse
                cx="12"
                cy="12"
                rx="10.5"
                ry="3.6"
                transform="rotate(-24 12 12)"
                stroke="#F59E0B"
                strokeWidth="1.4"
              />
              <circle cx="12" cy="12" r="2.3" fill="#F5F5F5" />
            </svg>
          </span>
          <div className="leading-none">
            <span className="block text-[17px] font-bold tracking-tight text-white">
              Cosmogram
            </span>
            <span className="hidden font-mono-beacon text-[9px] font-semibold tracking-[0.18em] text-[#38BDF8] sm:block">
              {COSMOGRAM_UI.subtitleBrand}
            </span>
          </div>
        </a>

        {/* Right Controls: Translate All / Language Bar + Native Share */}
        <div className="flex items-center gap-2">
          {mode.kind === 'alien' ? (
            <button
              type="button"
              onClick={() => onTranslateTo('en')}
              disabled={isDecoding}
              className="group relative inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#DF4B38] p-[1px] text-xs font-bold text-white shadow-[0_0_18px_rgba(56,189,248,0.28)] transition hover:shadow-[0_0_24px_rgba(56,189,248,0.5)] active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#090E1A] px-3 py-1.5 transition group-hover:bg-[#0F172A]">
                <Languages className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{COSMOGRAM_UI.translateAllCta}</span>
                <span className="rounded bg-[#38BDF8]/15 px-1.5 py-0.5 font-mono-beacon text-[10px] text-[#38BDF8]">
                  EN
                </span>
              </span>
            </button>
          ) : (
            <div
              className="flex items-center gap-0.5 rounded-full border border-[#262626] bg-[#121212] p-0.5"
              role="group"
              aria-label="Translation language selector"
            >
              {COSMOGRAM_LANG_OPTIONS.map((opt) => {
                const active = mode.lang === opt.lang;
                return (
                  <button
                    key={opt.lang}
                    type="button"
                    onClick={() => onTranslateTo(opt.lang)}
                    aria-pressed={active}
                    className={`rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 ${
                      active
                        ? 'bg-[#38BDF8] text-black'
                        : 'text-[#A8A8A8] hover:text-white'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onResetToAlien}
                title="Switch back to Kepler-442b Alien Script"
                className="ml-0.5 rounded-full border border-white/10 bg-[#1B1F2A] px-2 py-1 font-mono-beacon text-[10px] font-semibold text-[#F59E0B] transition hover:border-[#F59E0B]/50 hover:text-white"
              >
                ⌖
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share @gx089.442b Cosmogram profile"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#262626] bg-[#121212] px-2.5 text-xs font-semibold text-[#F5F5F5] transition hover:border-[#404040] hover:bg-[#1E1E1E]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
