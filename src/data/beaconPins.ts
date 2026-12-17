/** Interactive wrist-beacon pin metadata mapped to public/images/sapporo-pocket-map.jpg (1344x756). */
export interface BeaconPin {
  readonly id:
    | 'susukino'
    | 'powder-slopes'
    | 'jozankei-onsen'
    | 'odori-tv-tower'
    | 'niseko-basecamp';
  readonly pinNumber: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly clipRange: string;
  readonly clipId: number;
  readonly tag: string;
  readonly alienNote: string;
  readonly humanTip: string;
  readonly coordinates: string;
  readonly svgX: number;
  readonly svgY: number;
}

/** Five interactive wrist-beacon coordinate pins positioned directly on the 1344x756 pocket map. */
export const BEACON_PINS: readonly BeaconPin[] = [
  {
    id: 'susukino',
    pinNumber: 'Pin 01',
    shortLabel: '01',
    title: 'Susukino Ramen Alley',
    clipRange: 'Clips 1–3 · 0:00–0:07',
    clipId: 3,
    tag: 'THERMAL MISO FUEL',
    alienNote:
      'Followed a glowing red lantern out of the dusk snowfall. First bite of steaming Sapporo miso ramen triggered an involuntary second vertical eye opening. Highly recommended.',
    humanTip: 'Ganso Sapporo Ramen Yokocho · Chuo Ward',
    coordinates: '43.0554° N, 141.3533° E',
    svgX: 868,
    svgY: 468,
  },
  {
    id: 'powder-slopes',
    pinNumber: 'Pin 02',
    shortLabel: '02',
    title: 'Sapporo Powder Slopes',
    clipRange: 'Clip 4 · 0:07–0:09',
    clipId: 4,
    tag: 'LOW-GRAVITY POWDER',
    alienNote:
      'Dry, weightless Hokkaido snow crystals. Custom skis and vertical goggles carved cleanly with minimal gravitational resistance.',
    humanTip: 'Sapporo Teine & Mt. Moiwa · 30–40 min from city center',
    coordinates: '43.0480° N, 141.2015° E',
    svgX: 412,
    svgY: 422,
  },
  {
    id: 'jozankei-onsen',
    pinNumber: 'Pin 03',
    shortLabel: '03',
    title: 'Jozankei Snowy Onsen',
    clipRange: 'Clips 5–6 · 0:09–0:12.5',
    clipId: 6,
    tag: 'BEACON TRANSMISSION SITE',
    alienNote:
      'Sub-zero snowfall above, steaming mineral water below. Balanced a folded white Earth towel on head for thermal equilibrium, then transmitted coordinates home.',
    humanTip: 'Jozankei Onsen Valley · 1 hr south of central Sapporo',
    coordinates: '42.9655° N, 141.1636° E',
    svgX: 636,
    svgY: 678,
  },
  {
    id: 'odori-tv-tower',
    pinNumber: 'Pin 04',
    shortLabel: '04',
    title: 'Odori Snow Festival & TV Tower',
    clipRange: 'Clips 7–8 · 0:12.5–0:20',
    clipId: 8,
    tag: 'PRIMARY RENDEZVOUS',
    alienNote:
      'Fellow travellers arriving from every sector. Blending in effortlessly with winter scarves, snow sculptures, and street snacks beneath the glowing tower.',
    humanTip: 'Odori Park & Sapporo TV Tower · Chuo Ward',
    coordinates: '43.0611° N, 141.3564° E',
    svgX: 892,
    svgY: 368,
  },
  {
    id: 'niseko-basecamp',
    pinNumber: 'Pin 05',
    shortLabel: '05',
    title: 'Niseko Deep-Powder Basecamp',
    clipRange: 'Extended Earth Stay',
    clipId: 4,
    tag: 'EXTENDED STAY SIGNAL · 2 HRS WEST',
    alienNote:
      'Secondary signal detected beneath Mt. Yotei: deeper powder and private onsen chalets for travellers converting a short visit into a proper winter stay.',
    humanTip: 'Niseko & Furano Region · Hokkaido Winter Living',
    coordinates: '42.8622° N, 140.6991° E',
    svgX: 235,
    svgY: 280,
  },
];
