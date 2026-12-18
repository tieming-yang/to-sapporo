import type { ReactElement } from 'react';
import { Clapperboard, ExternalLink } from 'lucide-react';
import {
  COSMOGRAM_UI,
  CREATOR_PORTFOLIO,
  DIRECTOR_BIO_PARAGRAPHS,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';

interface CosmogramDirectorTabProps {
  readonly lang: CaptionLang;
}

/**
 * "The Creator" tab on Cosmogram introducing the director behind
 * "From everywhere, to Sapporo." with a direct Instagram portfolio link.
 */
export function CosmogramDirectorTab({
  lang,
}: CosmogramDirectorTabProps): ReactElement {
  return (
    <section
      aria-labelledby="director-tab-heading"
      className="mx-auto min-h-[calc(100dvh-7rem)] max-w-2xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#38BDF8]">
              <Clapperboard className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="director-tab-heading"
                className="text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                {COSMOGRAM_UI.directorHeaderTitle[lang]}
              </h2>
              <a
                href={CREATOR_PORTFOLIO.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-beacon text-xs font-semibold text-[#38BDF8] transition hover:underline"
              >
                @{CREATOR_PORTFOLIO.handle}
              </a>
            </div>
          </div>

          <a
            href={CREATOR_PORTFOLIO.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0095F6] px-4 text-xs font-semibold text-white transition hover:bg-[#1877F2]"
          >
            <span>{COSMOGRAM_UI.directorInstagramCta[lang]}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-5 space-y-4">
          {DIRECTOR_BIO_PARAGRAPHS.map((paragraph, index) => (
            <p
              key={index}
              className="text-[15px] leading-relaxed text-[#E5E5E5]"
            >
              {paragraph[lang]}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
