import { useState, type ReactElement } from 'react';
import { MapPin, Play } from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../data/beaconPins';

interface BeaconMapSectionProps {
  readonly onJumpToClip: (clipId: number) => void;
}

/**
 * Section 2: Peeking panoramic 1970s Hokkaido pocket route map framed on
 * warm cream mat stock with Mt. Yotei / Moiwa hachure ridges on the left,
 * Sapporo street grid & Toyohira River on the right, and compact pin readout.
 */
export function BeaconMapSection({
  onJumpToClip,
}: BeaconMapSectionProps): ReactElement {
  const [activePinId, setActivePinId] = useState<BeaconPin['id']>('susukino');

  const activePin =
    BEACON_PINS.find((pin) => pin.id === activePinId) ?? BEACON_PINS[0];

  return (
    <section
      id="route-map"
      aria-label="Hokkaido and Sapporo route map"
      className="relative z-10 mx-auto max-w-[1040px] px-4 pb-16 pt-4 sm:px-8"
    >
      {/* White-Mat Framed Panoramic Pocket Map Sheet */}
      <div className="border border-[#183660]/15 bg-[#FCFBF8] p-2.5 shadow-[0_2px_18px_rgba(24,54,96,0.09)] sm:p-3">
        <div className="border-[1.5px] border-[#183660] bg-[#FAF7F0]">
          <svg
            viewBox="0 0 860 320"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Panoramic 1970s Hokkaido ski peak and Sapporo street route map with 5 clickable beacon stops"
          >
            <defs>
              <marker
                id="pocketWestArrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#D85A44" />
              </marker>
              <pattern
                id="pocketOdoriHatch"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line x1="0" y1="0" x2="0" y2="6" stroke="#183660" strokeWidth="0.9" strokeOpacity="0.22" />
              </pattern>
            </defs>

            {/* Cream Paper Stock */}
            <rect x="0" y="0" width="860" height="320" fill="#FAF7F0" />

            {/* Subtle Fold Creases */}
            <g stroke="#4A6B94" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 5">
              <line x1="430" y1="0" x2="430" y2="320" />
              <line x1="0" y1="160" x2="860" y2="160" />
            </g>

            {/* Left Half: 1970s Hachured Hokkaido Winter Mountain Peak (Yotei / Teine / Moiwa) */}
            <g fill="none" strokeLinecap="round">
              {/* Soft ice-blue snow mountain shadow fill */}
              <path
                d="M 12 292 Q 95 215 160 66 Q 175 58 190 68 Q 258 195 362 298 L 12 298 Z"
                fill="#DCE6F1"
                fillOpacity="0.55"
                stroke="none"
              />
              {/* Main crisp Prussian cobalt mountain ridge & crater lip */}
              <path
                d="M 12 292 Q 95 215 160 66 Q 175 60 190 68 Q 258 195 362 298"
                stroke="#183660"
                strokeWidth="1.8"
              />
              <path d="M 155 78 Q 175 88 196 76" stroke="#183660" strokeWidth="1.2" />

              {/* Left flank cobalt ridge hachures */}
              <path d="M 150 96 Q 112 168 42 266" stroke="#183660" strokeWidth="1.2" strokeOpacity="0.7" />
              <path d="M 162 108 Q 134 185 88 282" stroke="#4A6B94" strokeWidth="1" strokeOpacity="0.65" />
              <path d="M 174 114 Q 166 205 152 294" stroke="#4A6B94" strokeWidth="1" strokeOpacity="0.55" />

              {/* Vermilion ski-slope contour trails descending right flank */}
              <path
                d="M 186 78 C 206 134, 242 152, 288 168"
                stroke="#D85A44"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <path
                d="M 188 104 C 228 168, 284 205, 344 268"
                stroke="#D85A44"
                strokeWidth="1.4"
                strokeOpacity="0.72"
              />
              <path
                d="M 182 138 C 215 198, 250 238, 286 286"
                stroke="#D85A44"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />

              {/* Secondary ridge behind Moiwa */}
              <path d="M 272 222 Q 332 162 396 244" stroke="#183660" strokeWidth="1.2" strokeOpacity="0.5" />
            </g>

            {/* Right Half: Dense Sapporo Urban Street Grid */}
            <g stroke="#183660" strokeOpacity="0.16" strokeWidth="0.9">
              {[420, 448, 476, 504, 532, 560, 588, 616, 644, 672, 700, 728, 756, 784, 812, 840].map(
                (gx) => (
                  <line key={`sgx-${gx}`} x1={gx} y1="12" x2={gx - 18} y2="308" />
                ),
              )}
              {[28, 56, 84, 112, 140, 168, 196, 224, 252, 280].map((gy) => (
                <line key={`sgy-${gy}`} x1="392" y1={gy} x2="848" y2={gy + 12} />
              ))}
            </g>

            {/* Vintage Railway Line with Cross-Ticks */}
            <g stroke="#183660" strokeOpacity="0.55">
              <path d="M 380 86 Q 585 96 850 62" fill="none" strokeWidth="1.4" />
              <path
                d="M 380 86 Q 585 96 850 62"
                fill="none"
                strokeWidth="5"
                strokeDasharray="1.5 9"
              />
            </g>

            {/* Toyohira River Winding Through Sapporo */}
            <path
              d="M 440 318 C 510 264, 646 254, 718 168 C 756 122, 792 84, 854 24"
              fill="none"
              stroke="#7AA6C9"
              strokeOpacity="0.52"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 440 318 C 510 264, 646 254, 718 168 C 756 122, 792 84, 854 24"
              fill="none"
              stroke="#183660"
              strokeOpacity="0.48"
              strokeWidth="1.1"
              strokeDasharray="6 5"
            />
            <text
              x="738"
              y="188"
              fill="#183660"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              TOYOHIRA RIVER
            </text>

            {/* Odori Park Axis Strip */}
            <rect
              x="512"
              y="120"
              width="148"
              height="16"
              fill="url(#pocketOdoriHatch)"
              stroke="#183660"
              strokeWidth="1.2"
            />
            <text
              x="586"
              y="112"
              textAnchor="middle"
              fill="#183660"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              ODORI PARK AXIS
            </text>

            {/* Vermilion Route Line Connecting Pins 1 -> 2 -> 3 -> 4 */}
            <path
              d="M 592 204 Q 440 202 288 168 Q 312 232 372 256 Q 515 215 626 126"
              fill="none"
              stroke="#D85A44"
              strokeWidth="2.4"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />

            {/* Westward Signal Arrow to Niseko (05) */}
            <path
              d="M 274 170 Q 192 178 128 176"
              fill="none"
              stroke="#D85A44"
              strokeWidth="1.9"
              strokeDasharray="3 4"
              markerEnd="url(#pocketWestArrow)"
            />

            {/* 5 Interactive Numbered Station Markers */}
            {BEACON_PINS.map((pin) => {
              const selected = pin.id === activePin.id;
              return (
                <g
                  key={pin.id}
                  transform={`translate(${pin.svgX}, ${pin.svgY})`}
                  onClick={() => setActivePinId(pin.id)}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setActivePinId(pin.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${pin.pinNumber}: ${pin.title}`}
                  aria-pressed={selected}
                  className="cursor-pointer outline-none"
                >
                  {selected && (
                    <circle
                      r="18"
                      fill="none"
                      stroke="#D85A44"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    r={selected ? 12 : 10}
                    fill={selected ? '#D85A44' : '#FAF7F0'}
                    stroke="#183660"
                    strokeWidth="2"
                  />
                  <text
                    y="3.3"
                    textAnchor="middle"
                    fill={selected ? '#FAF7F0' : '#183660'}
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pin.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Selected Pin Readout Bar Inside the Map Sheet */}
          <div className="flex flex-col justify-between gap-4 border-t-[1.5px] border-[#183660] bg-[#FAF8F3] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#D85A44]">
                  {activePin.pinNumber} · {activePin.tag}
                </span>
                <span className="font-mono-beacon text-[10px] text-[#4A6B94]">
                  {activePin.coordinates}
                </span>
              </div>
              <p className="text-base font-extrabold text-[#183660]">
                {activePin.title}
              </p>
              <p className="text-xs leading-relaxed text-[#183660]/85">
                “{activePin.alienNote}”
              </p>
              <p className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-semibold text-[#4A6B94]">
                <MapPin className="h-3 w-3 shrink-0 text-[#D85A44]" />
                <span>{activePin.humanTip}</span>
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
              <div className="flex border-[1.5px] border-[#183660] divide-x-[1.5px] divide-[#183660]">
                {BEACON_PINS.map((pin) => {
                  const selected = pin.id === activePin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      aria-label={`Select ${pin.title}`}
                      className={`px-2.5 py-1.5 font-mono-beacon text-[10px] font-bold transition ${
                        selected
                          ? 'bg-[#D85A44] text-[#FAF8F3]'
                          : 'bg-[#FAF8F3] text-[#183660] hover:bg-[#ECE7DC]'
                      }`}
                    >
                      {pin.shortLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onJumpToClip(activePin.clipId)}
                className="inline-flex items-center justify-center gap-1.5 border-[1.5px] border-[#183660] bg-[#183660] px-3.5 py-2 font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#FAF8F3] transition hover:bg-[#D85A44]"
              >
                <Play className="h-3 w-3" />
                Watch Clip ({activePin.clipRange}) →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
