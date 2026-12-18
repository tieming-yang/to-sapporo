import type { ReactElement } from 'react';
import { Award, Clapperboard, ExternalLink, Play } from 'lucide-react';
import {
  COSMOGRAM_UI,
  CREATOR_PORTFOLIO,
  CREATOR_WORKS,
  DIRECTOR_BIO_PARAGRAPHS,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';

interface CosmogramDirectorTabProps {
  readonly lang: CaptionLang;
}

/**
 * "The Creator" tab on Cosmogram introducing TieMing Yang (@tm_norman_y),
 * the film premise, and a 2x2 YouTube portfolio grid.
 */
export function CosmogramDirectorTab({
  lang,
}: CosmogramDirectorTabProps): ReactElement {
  return (
    <section
      aria-labelledby="director-tab-heading"
      className="mx-auto min-h-[calc(100dvh-7rem)] max-w-3xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="rounded-2xl border border-[#262626] bg-[#0A0A0A] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262626] pb-5">
          <div className="flex items-center gap-3.5">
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
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold text-[#E5E5E5]">
                  {CREATOR_PORTFOLIO.name}
                </span>
                <span aria-hidden="true" className="text-[#525252]">
                  ·
                </span>
                <a
                  href={CREATOR_PORTFOLIO.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-beacon font-semibold text-[#38BDF8] transition hover:underline"
                >
                  @{CREATOR_PORTFOLIO.handle}
                </a>
              </div>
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

      {/* Selected Works (2x2 YouTube Portfolio Grid) */}
      <div className="mt-8">
        <h3 className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#A8A8A8]">
          {COSMOGRAM_UI.creatorWorksHeading[lang]}
        </h3>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CREATOR_WORKS.map((work) => (
            <a
              key={work.id}
              href={work.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#262626] bg-[#0A0A0A] transition hover:border-[#38BDF8]/60"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#121212]">
                <img
                  src={work.thumbnailSrc}
                  alt={work.title[lang]}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/15">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white shadow-lg backdrop-blur-sm transition group-hover:scale-105 group-hover:border-[#38BDF8]/80 group-hover:text-[#38BDF8]">
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </span>
                </div>
                <span className="absolute bottom-2 left-2 rounded bg-black/75 px-1.5 py-0.5 font-mono-beacon text-[10px] font-semibold text-[#E5E5E5] backdrop-blur-sm">
                  {work.year}
                </span>
                <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 font-mono-beacon text-[10px] font-semibold text-white backdrop-blur-sm">
                  {work.duration}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold leading-snug text-white transition group-hover:text-[#38BDF8]">
                    {work.title[lang]}
                  </h4>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#737373] transition group-hover:text-[#38BDF8]" />
                </div>

                {lang === 'en' && (
                  <p className="mt-0.5 text-xs font-medium text-[#A8A8A8]">
                    {work.secondaryTitle}
                  </p>
                )}

                {work.award && (
                  <p className="mt-2 inline-flex w-fit items-center gap-1 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FBBF24]">
                    <Award className="h-3 w-3 shrink-0" />
                    <span>{work.award[lang]}</span>
                  </p>
                )}

                <p className="mt-2 text-xs leading-relaxed text-[#B8B8B8]">
                  {work.summary[lang]}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
