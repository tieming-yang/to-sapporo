import type { ReactElement } from 'react';
import { ReelPlayer } from './ReelPlayer';

interface HeroReelSectionProps {
  readonly seekClipId?: number;
  readonly seekRevision: number;
  readonly isReelActive: boolean;
  readonly onActivatePlay: () => void;
  readonly onReturnToPoster: () => void;
  readonly onOpenSynopsis: () => void;
}

/**
 * Section 1: Exact 1:1 1970s Risograph Sapporo poster hero featuring the
 * 9:16 trim-marked projection plate, fixed 3-line display headline lockup,
 * Japanese subtitle, and 4-row perforated railway ticket table.
 */
export function HeroReelSection({
  seekClipId,
  seekRevision,
  isReelActive,
  onActivatePlay,
  onReturnToPoster,
  onOpenSynopsis,
}: HeroReelSectionProps): ReactElement {
  return (
    <section
      id="hero-reel"
      className="relative z-10 mx-auto max-w-[960px] px-4 pb-8 pt-6 sm:px-8 sm:pt-10 lg:pt-12"
    >
      <div className="grid items-center justify-center gap-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16">
        {/* Left Column: 9:16 Risograph Poster & Reel Plate */}
        <div className="flex justify-center">
          <ReelPlayer
            key={`${seekRevision}-${seekClipId ?? 0}`}
            initialClipId={seekClipId}
            variant="risograph"
            size="hero"
            autoPlayActive={isReelActive}
            onActivatePlay={onActivatePlay}
            onReturnToPoster={onReturnToPoster}
          />
        </div>

        {/* Right Column: Fixed 3-Line Headline + Japanese Subtitle + 4-Row Perforated Ticket */}
        <div className="flex flex-col items-start">
          <h1 className="riso-headline text-[2.85rem] font-extrabold leading-[1.03] tracking-[-0.03em] sm:text-[3.6rem] lg:text-[4.25rem]">
            <span className="block whitespace-nowrap">From</span>
            <span className="block whitespace-nowrap">everywhere,</span>
            <span className="block whitespace-nowrap">to Sapporo.</span>
          </h1>

          <p className="mt-3 text-lg font-bold tracking-tight text-[#183660] sm:text-[1.35rem]">
            どこからでも、札幌へ。
          </p>

          {/* Exact 4-Row x 3-Column Perforated Railway-Ticket Table */}
          <div className="mt-7 w-full max-w-[468px] divide-y-[1.5px] divide-[#183660] border-[1.5px] border-[#183660]">
            {/* Row 1: 01 / SYNOPSIS */}
            <button
              type="button"
              onClick={onOpenSynopsis}
              className="group grid min-h-[54px] w-full grid-cols-[68px_1fr_76px] text-left transition hover:bg-[#183660] hover:text-[#F3EFE6] sm:min-h-[58px] sm:grid-cols-[88px_1fr_98px]"
            >
              <span className="p-2 font-mono-beacon text-[8px] font-semibold uppercase tracking-wider text-[#183660]/80 group-hover:text-[#F3EFE6]/85 sm:p-2.5">
                NO. 1972-02
              </span>
              <span className="flex items-center justify-center border-x-[1.5px] border-dashed border-[#D85A44] px-3 py-2 text-center text-[15px] font-extrabold uppercase tracking-[0.04em] text-[#183660] group-hover:text-[#F3EFE6] sm:text-[18px]">
                <span>
                  01<span className="mx-1 text-[#D85A44] group-hover:text-[#F3EFE6]">/</span>SYNOPSIS
                </span>
              </span>
              <span className="p-2 text-right font-mono-beacon text-[8px] font-semibold uppercase leading-tight tracking-wider text-[#183660]/80 group-hover:text-[#F3EFE6]/85 sm:p-2.5">
                <span className="block">WINTER FILM</span>
                <span className="block">FESTIVAL</span>
              </span>
            </button>

            {/* Row 2: 02 / WATCH FILM */}
            <button
              type="button"
              onClick={onActivatePlay}
              className="group grid min-h-[54px] w-full grid-cols-[68px_1fr_76px] text-left transition hover:bg-[#D85A44] hover:text-[#FAF8F3] sm:min-h-[58px] sm:grid-cols-[88px_1fr_98px]"
            >
              <span aria-hidden="true" className="p-2" />
              <span className="flex items-center justify-center border-x-[1.5px] border-dashed border-[#D85A44] px-3 py-2 text-center text-[15px] font-extrabold uppercase tracking-[0.04em] text-[#183660] group-hover:text-[#FAF8F3] sm:text-[18px]">
                <span>
                  02<span className="mx-1 text-[#D85A44] group-hover:text-[#FAF8F3]">/</span>WATCH FILM
                </span>
              </span>
              <span aria-hidden="true" className="p-2" />
            </button>

            {/* Row 3: 03 / ROUTE MAP */}
            <a
              href="#route-map"
              className="group grid min-h-[54px] w-full grid-cols-[68px_1fr_76px] transition hover:bg-[#183660] hover:text-[#F3EFE6] sm:min-h-[58px] sm:grid-cols-[88px_1fr_98px]"
            >
              <span aria-hidden="true" className="p-2" />
              <span className="flex items-center justify-center border-x-[1.5px] border-dashed border-[#D85A44] px-3 py-2 text-center text-[15px] font-extrabold uppercase tracking-[0.04em] text-[#183660] group-hover:text-[#F3EFE6] sm:text-[18px]">
                <span>
                  03<span className="mx-1 text-[#D85A44] group-hover:text-[#F3EFE6]">/</span>ROUTE MAP
                </span>
              </span>
              <span aria-hidden="true" className="p-2" />
            </a>

            {/* Row 4: SAPPORO 20S */}
            <div className="grid min-h-[54px] w-full grid-cols-[68px_1fr_76px] sm:min-h-[58px] sm:grid-cols-[88px_1fr_98px]">
              <span className="flex flex-col justify-end p-2 font-mono-beacon text-[8px] font-semibold uppercase leading-tight tracking-wider text-[#183660]/80 sm:p-2.5">
                <span className="block">SPECIAL</span>
                <span className="block">SCREENING</span>
              </span>
              <span className="flex items-center justify-center border-x-[1.5px] border-dashed border-[#D85A44] px-3 py-2 text-center text-[15px] font-extrabold uppercase tracking-[0.04em] text-[#183660] sm:text-[18px]">
                SAPPORO 20S
              </span>
              <span className="flex flex-col justify-end p-2 text-right font-mono-beacon text-[8px] font-semibold uppercase leading-tight tracking-wider text-[#183660]/80 sm:p-2.5">
                <span className="block">TICKET TO</span>
                <span className="block">THE NORTH</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
