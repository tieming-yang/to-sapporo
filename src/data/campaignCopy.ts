import type { LandmarkId } from '../game/types';

/** Supported storytelling caption languages in the Slogan Kanban plaque. */
export type CaptionLang = 'en' | 'ja' | 'zh-TW' | 'zh-CN';

/** Multilingual caption entry rendered inside the Slogan Kanban modal. */
export interface StoryCaptionEntry {
  readonly lang: CaptionLang;
  readonly label: string;
  readonly slogan: string;
  readonly lines: readonly string[];
}

/** Timed clip beat for the 20-second 9:16 interactive storyboard & Reel scrubber. */
export interface StoryboardClip {
  readonly id: number;
  readonly startSec: number;
  readonly endSec: number;
  readonly timestampLabel: string;
  readonly title: string;
  readonly sceneDesc: string;
  readonly audioCue: string;
  readonly productionMode: 'Live-Action 9:16 Plate' | 'AI Keyframe / CGI Alien';
  readonly landmarkId: LandmarkId;
  readonly paletteAccent: string;
  readonly hasEyeSnap?: boolean;
}

/** Verified 4-language 5-line storytelling captions using Commonwealth `travellers`. */
export const STORY_CAPTIONS: readonly StoryCaptionEntry[] = [
  {
    lang: 'en',
    label: 'EN',
    slogan: 'From everywhere, to Sapporo.',
    lines: [
      '"To Sapporo, my fellow travellers." 🛸❄️',
      'Came from light-years away just for a quick look around.',
      "One bowl of steaming miso ramen, deep Hokkaido powder, and a snowy outdoor onsen later… one eye wasn't enough to take it all in.",
      "Turns out some winter landings aren't meant to be brief—this city makes you want to stay.",
      'From everywhere, to Sapporo.',
    ],
  },
  {
    lang: 'ja',
    label: '日本語',
    slogan: 'どこからでも、札幌へ。',
    lines: [
      '「親愛なる旅の仲間たちへ——札幌で待っている。」🛸❄️',
      'ほんの少し立ち寄るつもりで、何光年も彼方から降り立った。',
      '湯気の立つ味噌ラーメン、極上のパウダースノー、そして雪見露天風呂……ひとつ目のままでは味わいきれない冬がここにある。',
      'どうやらこの街は、一度降りたら帰りたくなくなる場所らしい。',
      'どこからでも、札幌へ。',
    ],
  },
  {
    lang: 'zh-TW',
    label: '繁體中文',
    slogan: '無論來自何方，終點都是札幌。',
    lines: [
      '「致各位旅伴：下一站，札幌。」🛸❄️',
      '跨越好幾光年降落地球，原本只打算短暫路過。',
      '直到遇見熱氣騰騰的味噌拉麵、鬆軟粉雪與雪見露天溫泉——只睜一隻眼，根本看不夠這座城市的冬天。',
      '有些地方一降落就不想返航，因為札幌會讓人想留下來。',
      '無論來自何方，終點都是札幌。',
    ],
  },
  {
    lang: 'zh-CN',
    label: '简体中文',
    slogan: '无论来自何方，终点都是札幌。',
    lines: [
      '“致各位旅伴：下一站，札幌。”🛸❄️',
      '跨越好几光年降落地球，原本只打算短暂路过。',
      '直到遇见热气腾腾的味噌拉面、松软粉雪与雪见露天温泉——只睁一只眼，根本看不够这座城市的冬天。',
      '有些地方一降落就不想返航，因为札幌会让人想留下来。',
      '无论来自何方，终点都是札幌。',
    ],
  },
];

/** Complete 8-clip breakdown covering the 20-second 9:16 vertical Reel. */
export const STORYBOARD_CLIPS: readonly StoryboardClip[] = [
  {
    id: 1,
    startSec: 0,
    endSec: 2.5,
    timestampLabel: '0:00–0:02.5',
    title: 'Dusk Arrival in Susukino',
    sceneDesc: 'Heavy Hokkaido snowfall under blue-hour streetlights; a calm one-eyed alien steps beneath glowing ramen lanterns.',
    audioCue: 'Crisp snow crunch + low cosmic synth hum',
    productionMode: 'Live-Action 9:16 Plate',
    landmarkId: 'susukino',
    paletteAccent: '#38BDF8',
  },
  {
    id: 2,
    startSec: 2.5,
    endSec: 5.0,
    timestampLabel: '0:02.5–0:05',
    title: 'Steaming Miso Ramen Close-Up',
    sceneDesc: 'Red noren parted; rich Hokkaido miso broth, butter, and sweetcorn curl upward in hot winter steam.',
    audioCue: 'Sizzling wok + gentle slurp + warm ambient chord',
    productionMode: 'Live-Action 9:16 Plate',
    landmarkId: 'susukino',
    paletteAccent: '#F59E0B',
  },
  {
    id: 3,
    startSec: 5.0,
    endSec: 7.0,
    timestampLabel: '0:05–0:07',
    title: 'The Second Vertical Eye Snap',
    sceneDesc: 'After the first bite of Sapporo miso ramen, a second vertical eye snaps wide open in deadpan amazement.',
    audioCue: 'Crisp chime pop + bass drop swell',
    productionMode: 'AI Keyframe / CGI Alien',
    landmarkId: 'susukino',
    paletteAccent: '#DF4B38',
    hasEyeSnap: true,
  },
  {
    id: 4,
    startSec: 7.0,
    endSec: 9.0,
    timestampLabel: '0:07–0:09',
    title: 'Low-Gravity Hokkaido Powder',
    sceneDesc: 'Carving weightless Sapporo Ski-jo powder down twilight pines, sending white rooster-tails flying past the lens.',
    audioCue: 'Whoosh of dry snow edge carve',
    productionMode: 'AI Keyframe / CGI Alien',
    landmarkId: 'ski_jo',
    paletteAccent: '#38BDF8',
  },
  {
    id: 5,
    startSec: 9.0,
    endSec: 11.0,
    timestampLabel: '0:09–0:11',
    title: 'Jozankei Snow Onsen & Towel',
    sceneDesc: 'Sub-zero snowflakes drifting onto steaming mineral water while our alien balances a folded white towel on its head.',
    audioCue: 'Soft water ripple + serene lo-fi koto note',
    productionMode: 'Live-Action 9:16 Plate',
    landmarkId: 'onsen_beacon',
    paletteAccent: '#38BDF8',
  },
  {
    id: 6,
    startSec: 11.0,
    endSec: 12.5,
    timestampLabel: '0:11–0:12.5',
    title: 'Wrist-Beacon Coordinate Pulse',
    sceneDesc: 'Tapping the cyan wrist beacon in the onsen steam: "To Sapporo, my fellow travellers." beams out to deep space.',
    audioCue: 'Sonar beacon ping (43.06° N, 141.35° E)',
    productionMode: 'AI Keyframe / CGI Alien',
    landmarkId: 'onsen_beacon',
    paletteAccent: '#38BDF8',
  },
  {
    id: 7,
    startSec: 12.5,
    endSec: 16.5,
    timestampLabel: '0:12.5–0:16.5',
    title: 'Odori Snow Festival Convergence',
    sceneDesc: 'Diverse off-world visitors and winter travellers mingle seamlessly around glowing Odori Snow Festival sculptures.',
    audioCue: 'Warm festive crowd murmur + uplifting chorus',
    productionMode: 'Live-Action 9:16 Plate',
    landmarkId: 'odori_guestbook',
    paletteAccent: '#F59E0B',
  },
  {
    id: 8,
    startSec: 16.5,
    endSec: 20.0,
    timestampLabel: '0:16.5–0:20',
    title: 'Sapporo TV Tower & Snow Kanban',
    sceneDesc: 'Wide dusk reveal beneath glowing Sapporo TV Tower. Title lockup planted in the snow: "From everywhere, to Sapporo."',
    audioCue: 'Bell chime over crisp night wind',
    productionMode: 'Live-Action 9:16 Plate',
    landmarkId: 'tv_tower',
    paletteAccent: '#DF4B38',
  },
];

/** Cross-platform campaign copy for IG/FB Reels vs. Xiaohongshu (Little Red Book). */
export const PLATFORM_COPY = {
  igFb: {
    heading: 'Instagram & Facebook Reels (EN)',
    caption: [
      '"To Sapporo, my fellow travellers." 🛸❄️',
      'Came from light-years away just for a quick look around.',
      "One bowl of steaming miso ramen, deep Hokkaido powder, and a snowy outdoor onsen later… one eye wasn't enough to take it all in.",
      "Turns out some winter landings aren't meant to be brief—this city makes you want to stay.",
      'From everywhere, to Sapporo.',
    ].join('\n'),
  },
  xiaohongshu: {
    heading: 'Xiaohongshu / 小红书 (简体中文)',
    title: '连外星人都舍不得返航的冬天🛸札幌雪季必体验清单❄️',
    bodyLines: [
      '本来只打算路过地球看一眼，结果被札幌的冬天彻底硬控住了👀✨',
      '🍜 钻进薄野热气腾腾的拉面横丁，一口浓郁味噌汤底直接“大开眼界”',
      '🏂 在松软的北海道粉雪里丝滑刻滑，连雪板都停不下来',
      '♨️ 顶着小毛巾泡进定山溪雪见露天温泉，当场给全宇宙旅伴发信号：快飞来札幌集合！',
    ],
    tags: '#札幌旅行 #北海道冬天 #札幌雪祭 #北海道粉雪 #雪见温泉 #札幌拉面',
  },
} as const;

/** Funnel attribution bridge stages displayed inside Campaign & Production Notes. */
export const ATTRIBUTION_BRIDGE_STEPS = [
  {
    step: '01',
    title: '20s Social Reel Hook',
    detail: 'High-shareability 9:16 narrative on IG, FB & Xiaohongshu stops scrolls with the 0:05 vertical eye snap.',
  },
  {
    step: '02',
    title: 'Tracked UTM Bio / Story Link',
    detail: 'Tagged entry (?utm_source=ig_reel&utm_campaign=from_everywhere_sapporo) routes curious viewers straight into pixel Sapporo.',
  },
  {
    step: '03',
    title: 'Interactive Micro-World & Guestbook',
    detail: 'Playable exploration captures visitor origin tracks ("From [Origin], to Sapporo.") and inspires longer Hokkaido winter stays.',
  },
] as const;

/** Formats a StoryCaptionEntry into a clean clipboard string. */
export function formatStoryCaptionForCopy(entry: StoryCaptionEntry): string {
  return entry.lines.join('\n');
}
