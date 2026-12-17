import type { LandmarkId } from '../game/types';

/** Structured alien & human field notes displayed inside Landmark & Beacon modals. */
export interface LandmarkFieldNote {
  readonly id: 'hokkaido_jingu' | 'susukino' | 'ski_jo' | 'odori_tv_tower' | 'onsen_beacon' | 'niseko_basecamp';
  readonly mapLandmarkId: LandmarkId | null;
  readonly pinNumber: string;
  readonly name: string;
  readonly clipRange: string;
  readonly clipIdToJump?: number;
  readonly tag: string;
  readonly coordinates: string;
  readonly alienNote: string;
  readonly humanTip: string;
}

/** Playful Hokkaido winter omikuji fortune drawn at Hokkaido Jingu. */
export interface WinterOmikuji {
  readonly id: string;
  readonly luckJp: string;
  readonly luckEn: string;
  readonly message: string;
}

/** Complete field notes covering the 5 beacon signals + Hokkaido Jingu sanctuary. */
export const LANDMARK_FIELD_NOTES: readonly LandmarkFieldNote[] = [
  {
    id: 'susukino',
    mapLandmarkId: 'susukino',
    pinNumber: 'PIN 01',
    name: 'Susukino Ramen Alley',
    clipRange: 'Clips 1–3 · 0:00–0:07',
    clipIdToJump: 3,
    tag: 'THERMAL MISO FUEL',
    coordinates: '43.0554° N, 141.3533° E',
    alienNote:
      'Followed a glowing red lantern out of the dusk snowfall. First bite of steaming Sapporo miso ramen triggered an involuntary second vertical eye opening. Highly recommended.',
    humanTip: 'Ganso Sapporo Ramen Yokocho · Chuo Ward',
  },
  {
    id: 'ski_jo',
    mapLandmarkId: 'ski_jo',
    pinNumber: 'PIN 02',
    name: 'Sapporo Powder Slopes',
    clipRange: 'Clip 4 · 0:07–0:09',
    clipIdToJump: 4,
    tag: 'LOW-GRAVITY POWDER',
    coordinates: '43.0480° N, 141.2015° E',
    alienNote:
      'Dry, weightless Hokkaido snow crystals. Custom board carved cleanly with minimal gravitational resistance.',
    humanTip: 'Sapporo Teine & Mt. Moiwa · 30–40 min from city center',
  },
  {
    id: 'onsen_beacon',
    mapLandmarkId: 'onsen_beacon',
    pinNumber: 'PIN 03',
    name: 'Jozankei Snowy Onsen',
    clipRange: 'Clips 5–6 · 0:09–0:12.5',
    clipIdToJump: 6,
    tag: 'BEACON TRANSMISSION SITE',
    coordinates: '42.9655° N, 141.1636° E',
    alienNote:
      'Sub-zero snowfall above, steaming mineral water below. Balanced a folded white Earth towel on head for thermal equilibrium, then transmitted coordinates home.',
    humanTip: 'Jozankei Onsen Valley · 1 hr south of central Sapporo',
  },
  {
    id: 'odori_tv_tower',
    mapLandmarkId: 'tv_tower',
    pinNumber: 'PIN 04',
    name: 'Odori Snow Festival & TV Tower',
    clipRange: 'Clips 7–8 · 0:12.5–0:20',
    clipIdToJump: 8,
    tag: 'PRIMARY RENDEZVOUS',
    coordinates: '43.0611° N, 141.3564° E',
    alienNote:
      'Fellow travellers arriving from every sector. Blending in effortlessly with winter scarves, snow sculptures, and street snacks beneath the glowing tower.',
    humanTip: 'Odori Park & Sapporo TV Tower · Chuo Ward',
  },
  {
    id: 'niseko_basecamp',
    mapLandmarkId: null,
    pinNumber: 'PIN 05',
    name: 'Niseko Deep-Powder Basecamp',
    clipRange: 'Extended Earth Stay',
    tag: 'EXTENDED STAY SIGNAL · 2 HRS WEST',
    coordinates: '42.8622° N, 140.6991° E',
    alienNote:
      'Secondary signal detected beneath Mt. Yotei: deeper powder and private onsen chalets for travellers converting a short visit into a proper winter stay.',
    humanTip: 'Niseko & Furano Region · Hokkaido Winter Living',
  },
  {
    id: 'hokkaido_jingu',
    mapLandmarkId: 'hokkaido_jingu',
    pinNumber: 'SANCTUARY',
    name: 'Hokkaido Jingu Shrine',
    clipRange: 'Maruyama Park Winter Walk',
    tag: 'SNOW TORII SANCTUARY',
    coordinates: '43.0542° N, 141.3078° E',
    alienNote:
      'Walked beneath a towering vermilion Torii dusted in fresh powder. Local Earth travellers shake hexagonal cedar boxes to receive seasonal navigation prophecies.',
    humanTip: 'Hokkaido Jingu · Maruyama Park, Chuo Ward',
  },
];

/** Seasonal winter omikuji fortunes drawn at Hokkaido Jingu. */
export const WINTER_OMIKUJI: readonly WinterOmikuji[] = [
  {
    id: 'daikichi-ramen',
    luckJp: '大吉 · DAIKICHI',
    luckEn: 'Great Winter Blessing',
    message: 'Your first bowl of Sapporo miso ramen will have an extra pat of Hokkaido butter and zero wait in line.',
  },
  {
    id: 'kichi-powder',
    luckJp: '吉 · KICHI',
    luckEn: 'Fresh Powder Fortune',
    message: 'Overnight snowstorms favour your morning Ski-jo descent—expect knee-deep untracked crystals.',
  },
  {
    id: 'chukichi-beacon',
    luckJp: '中吉 · CHUKICHI',
    luckEn: 'Clear Signal Blessing',
    message: 'Every fellow traveller you signal across light-years arrives right on time beneath Sapporo TV Tower.',
  },
  {
    id: 'shokichi-onsen',
    luckJp: '小吉 · SHOKICHI',
    luckEn: 'Thermal Equilibrium',
    message: 'A folded white towel balances effortlessly atop your head while snow melts into the Jozankei steam.',
  },
  {
    id: 'daikichi-stay',
    luckJp: '大吉 · DAIKICHI',
    luckEn: 'Extended Stay Orbit',
    message: 'A brief winter landing quietly becomes a full Hokkaido season. Do not book an early return shuttle.',
  },
  {
    id: 'kichi-tracks',
    luckJp: '吉 · KICHI',
    luckEn: 'Converging Footprints',
    message: 'Snow boots, wooden geta, snowboards, and three-toed prints all meet peacefully along Odori Park.',
  },
];

/** Looks up field notes by ID. */
export function getFieldNoteById(
  id: LandmarkFieldNote['id'],
): LandmarkFieldNote {
  return (
    LANDMARK_FIELD_NOTES.find((note) => note.id === id) ?? LANDMARK_FIELD_NOTES[0]
  );
}
