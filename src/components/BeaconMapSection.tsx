import { useState, type ReactElement } from 'react';
import { MapPin, Play } from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../data/beaconPins';

interface BeaconMapSectionProps {
  readonly onJumpToClip: (clipId: number) => void;
}

/**
 * Section 2: Folded 1970s Hokkaido risograph pocket route map with 5 clickable
 * coordinate stops, vermilion hanko seal, and perforated field-note ticket.
 */
export function BeaconMapSection({
  onJumpToClip,
}: BeaconMapSectionProps): ReactElement {
  const [activePinId, setActivePinId] = useState<BeaconPin['id']>('susukino');

  const activePin =
    BEACON_PINS.find((pin) => pin.id === activePinId) ?? BEACON_PINS[0];

  return (
    <section
      id="beacon-map"
      className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20"
    >
      {/* Ruled Editorial Section Header (Zero Capsules) */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t-[2px] border-[#16325C] pt-8">
        <div className="max-w-2xl">
          <p className="font-mono-beacon text-xs font-bold uppercase tracking-widest text-[#16325C]">
            <span className="text-[#D8432E]">01 /</span> WRIST-BEACON LANDING GUIDE
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#16325C] sm:text-4xl">
            “To Sapporo, my fellow travellers.”
          </h2>
          <p className="mt-2 text-base text-[#4A6B94]">
            Decoded Earth winter coordinates from the reel. Select any signal pin to
            inspect field notes.
          </p>
        </div>

        <p className="border-b-[1.5px] border-[#D8432E] pb-1 font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#16325C]">
          INCOMING SIGNAL // 43.0618° N, 141.3545° E
        </p>
      </div>

      {/* Two-Column Pocket Map + Perforated Field-Note Ticket */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.85fr]">
        {/* Folded 1970s Cream-Paper Risograph Pocket Map */}
        <div className="border-[2px] border-[#16325C] bg-[#FAF7F0] p-2.5">
          <div className="border border-[#16325C]">
            <svg
              viewBox="0 0 460 360"
              className="h-auto w-full select-none"
              role="img"
              aria-label="1970s risograph folded Sapporo pocket route map with 5 interactive beacon stops"
            >
              <defs>
                <marker
                  id="risoWestArrow"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#D8432E" />
                </marker>
                <pattern
                  id="odoriHatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#16325C" strokeWidth="0.9" strokeOpacity="0.22" />
                </pattern>
              </defs>

              {/* Cream Paper Stock */}
              <rect x="0" y="0" width="460" height="360" fill="#FAF7F0" />

              {/* Quarter Paper-Fold Crease Lines */}
              <g stroke="#4A6B94" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="3 5">
                <line x1="230" y1="0" x2="230" y2="360" />
                <line x1="0" y1="180" x2="460" y2="180" />
              </g>

              {/* Fine Prussian Cobalt Urban Sapporo Street Grid */}
              <g stroke="#16325C" strokeOpacity="0.14" strokeWidth="0.9">
                {[210, 240, 270, 300, 330, 360, 390, 420].map((gx) => (
                  <line key={`gx-${gx}`} x1={gx} y1="16" x2={gx} y2="344" />
                ))}
                {[42, 72, 102, 132, 162, 192, 222, 252, 282, 312].map((gy) => (
                  <line key={`gy-${gy}`} x1="190" y1={gy} x2="444" y2={gy} />
                ))}
              </g>

              {/* Mt. Yotei & Moiwa/Teine Risograph Hachure Mountain Silhouettes */}
              <g fill="none" strokeLinecap="round">
                {/* Mt. Yotei volcanic cone in the West (Niseko) */}
                <path
                  d="M 18 232 L 54 176 L 68 179 L 82 176 L 122 232"
                  stroke="#16325C"
                  strokeWidth="1.6"
                />
                <path
                  d="M 50 183 Q 68 190 86 183 M 41 196 L 64 218 M 74 194 L 98 220"
                  stroke="#D8432E"
                  strokeWidth="1.1"
                  strokeOpacity="0.7"
                />
                {/* Southwest Moiwa & Teine Powder Ridges */}
                <path d="M 96 292 Q 146 218 198 258 T 264 338" stroke="#16325C" strokeWidth="1.4" strokeOpacity="0.65" />
                <path d="M 118 320 Q 168 258 214 294" stroke="#4A6B94" strokeWidth="1" strokeDasharray="3 3" />
              </g>
              <text
                x="114"
                y="278"
                fill="#4A6B94"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                MOIWA &amp; TEINE SLOPES
              </text>

              {/* Halftone Toyohira River */}
              <path
                d="M 232 356 C 272 294, 348 256, 378 178 C 394 136, 412 84, 438 22"
                fill="none"
                stroke="#4A6B94"
                strokeOpacity="0.34"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M 232 356 C 272 294, 348 256, 378 178 C 394 136, 412 84, 438 22"
                fill="none"
                stroke="#16325C"
                strokeOpacity="0.45"
                strokeWidth="1.1"
                strokeDasharray="6 5"
              />
              <text
                x="356"
                y="112"
                fill="#16325C"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                TOYOHIRA RIVER
              </text>

              {/* Odori Park Axis Strip */}
              <rect
                x="208"
                y="153"
                width="136"
                height="18"
                fill="url(#odoriHatch)"
                stroke="#16325C"
                strokeWidth="1.2"
              />
              <text
                x="276"
                y="146"
                textAnchor="middle"
                fill="#16325C"
                fontSize="8.5"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
              >
                ODORI PARK AXIS
              </text>

              {/* Vermilion Overprint Route Line Connecting Pins 1 -> 2 -> 3 -> 4 */}
              <path
                d="M 282 222 Q 225 228 172 242 Q 186 286 212 314 Q 268 258 306 162"
                fill="none"
                stroke="#D8432E"
                strokeWidth="2.4"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              {/* Westward Vector Arrow to Niseko Basecamp (Pin 05) */}
              <path
                d="M 162 238 Q 118 220 82 208"
                fill="none"
                stroke="#D8432E"
                strokeWidth="2"
                strokeDasharray="3 4"
                markerEnd="url(#risoWestArrow)"
              />
              <text
                x="72"
                y="156"
                textAnchor="middle"
                fill="#D8432E"
                fontSize="8.5"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
              >
                2 HRS WEST → NISEKO
              </text>

              {/* Compass North Registration */}
              <g transform="translate(422, 42)">
                <circle r="14" fill="#FAF7F0" stroke="#16325C" strokeWidth="1.2" />
                <path d="M 0 -10 L 3 2 L 0 -1 L -3 2 Z" fill="#D8432E" />
                <text
                  y="10"
                  textAnchor="middle"
                  fill="#16325C"
                  fontSize="7"
                  fontWeight="800"
                  fontFamily="JetBrains Mono, monospace"
                >
                  N
                </text>
              </g>

              {/* 5 Interactive Station Markers */}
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
                        stroke="#D8432E"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      r={selected ? 12 : 10}
                      fill={selected ? '#D8432E' : '#FAF7F0'}
                      stroke="#16325C"
                      strokeWidth="2"
                    />
                    <text
                      y="3.2"
                      textAnchor="middle"
                      fill={selected ? '#FAF7F0' : '#16325C'}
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
          </div>

          {/* Flat 5-Cell Station Index Bar */}
          <div className="mt-2.5 grid grid-cols-5 divide-x-[1.5px] divide-[#16325C] border-[1.5px] border-[#16325C]">
            {BEACON_PINS.map((pin) => {
              const selected = pin.id === activePin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  className={`px-1.5 py-2 text-center font-mono-beacon text-[10px] font-bold uppercase transition ${
                    selected
                      ? 'bg-[#D8432E] text-[#FAF8F3]'
                      : 'bg-[#FAF8F3] text-[#16325C] hover:bg-[#ECE7DC]'
                  }`}
                >
                  <span className="block text-[9px] opacity-75">{pin.shortLabel}</span>
                  <span className="block truncate">{pin.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Perforated Field-Note Inspector Ticket */}
        <div className="flex flex-col justify-between border-[2px] border-[#16325C] bg-[#FAF8F3]">
          <div>
            {/* Ticket Header + Square Hanko Seal */}
            <div className="flex items-start justify-between gap-3 p-5">
              <div>
                <p className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#D8432E]">
                  {activePin.pinNumber} // {activePin.tag}
                </p>
                <h3 className="mt-2 text-2xl font-extrabold leading-tight text-[#16325C]">
                  {activePin.title}
                </h3>
                <p className="mt-1 font-mono-beacon text-xs text-[#4A6B94]">
                  {activePin.coordinates} · {activePin.clipRange}
                </p>
              </div>

              {/* Square Vermilion Hanko Stamp */}
              <div
                aria-hidden="true"
                className="shrink-0 -rotate-3 border-2 border-[#D8432E] px-2 py-1.5 text-center font-mono-beacon text-[10px] font-extrabold leading-tight text-[#D8432E]"
              >
                <span className="block">札幌</span>
                <span className="block text-[8px] tracking-widest">BEACON</span>
              </div>
            </div>

            {/* Perforated Divider + Alien Field Note */}
            <div className="riso-perforation-h p-5">
              <p className="font-mono-beacon text-[10px] font-bold uppercase tracking-wider text-[#4A6B94]">
                TRANSMITTED ALIEN FIELD NOTE
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#16325C]">
                “{activePin.alienNote}”
              </p>

              <div className="mt-4 flex items-start gap-2 border-l-2 border-[#D8432E] bg-[#F4F1EA] px-3 py-2.5 text-xs text-[#16325C]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D8432E]" />
                <div>
                  <span className="font-bold">Human Tip: </span>
                  <span>{activePin.humanTip}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Flat Ticket Action Row */}
          <button
            type="button"
            onClick={() => onJumpToClip(activePin.clipId)}
            className="flex w-full items-center justify-between border-t-[1.5px] border-[#16325C] bg-[#D8432E] px-5 py-3.5 font-mono-beacon text-xs font-extrabold uppercase tracking-wider text-[#FAF8F3] transition hover:bg-[#16325C]"
          >
            <span className="inline-flex items-center gap-2">
              <Play className="h-3.5 w-3.5" />
              Jump to Clip Timestamp
            </span>
            <span>{activePin.clipRange} →</span>
          </button>
        </div>
      </div>
    </section>
  );
}
