import type { BeaconPin } from './beaconPins';
import { STORY_CAPTIONS, type CaptionLang } from './campaignCopy';

/** 4-language localized copy map matching the campaign's languages. */
export type LocalizedText = Readonly<Record<CaptionLang, string>>;

/** Selectable language pill option rendered in the top bar. */
export interface CosmogramLangOption {
  readonly lang: CaptionLang;
  readonly shortLabel: string;
}

/** Video playback state driving the Reel Play/Loading/Error overlays. */
export type VideoPlaybackState = 'idle' | 'loading' | 'playing' | 'error';

/** Creator portfolio identity and Instagram link surfaced across Cosmogram. */
export const CREATOR_PORTFOLIO = {
  name: 'TieMing Yang',
  handle: 'tm_norman_y',
  url: 'https://www.instagram.com/tm_norman_y/',
} as const;

/** UI chrome labels localized in 4 languages (defaulting to English). */
export interface CosmogramUiCopy {
  readonly subtitleBrand: string;
  readonly postsStatLabel: LocalizedText;
  readonly followersStatLabel: LocalizedText;
  readonly followingStatLabel: LocalizedText;
  readonly followBtn: LocalizedText;
  readonly followingBtn: LocalizedText;
  readonly creatorBtn: LocalizedText;
  readonly creatorBioCredit: LocalizedText;
  readonly creatorPromptEyebrow: LocalizedText;
  readonly creatorPromptTitle: LocalizedText;
  readonly creatorPromptCta: LocalizedText;
  readonly pinnedBadge: LocalizedText;
  readonly likesSuffix: LocalizedText;
  readonly commentPlaceholder: LocalizedText;
  readonly postCommentBtn: LocalizedText;
  readonly tabsPosts: LocalizedText;
  readonly tabsReels: LocalizedText;
  readonly tabsCreator: LocalizedText;
  readonly directorHeaderTitle: LocalizedText;
  readonly directorInstagramCta: LocalizedText;
  readonly creatorWorksHeading: LocalizedText;
  readonly watchWithSoundHint: LocalizedText;
  readonly loadingVideoHint: LocalizedText;
}

/** Circular IG Story Highlight metadata. */
export interface CosmogramStoryHighlight {
  readonly id: string;
  readonly imageSrc: string;
  readonly timestampLabel: string;
  readonly title: LocalizedText;
  readonly caption: LocalizedText;
}

/** Seeded comment from off-world crew or Sapporo locals. */
export interface AlienComment {
  readonly id: string;
  readonly authorHandle: string;
  readonly authorBadge?: string;
  readonly isVerified?: boolean;
  readonly timeAgo: string;
  readonly text: LocalizedText;
}

/** Post entry inside Cosmogram's 3x3 grid and split-pane lightbox. */
export interface CosmogramPost {
  readonly id: string;
  readonly order: number;
  readonly pinned: boolean;
  readonly mediaKind: 'video' | 'image';
  readonly mediaSrc: string;
  readonly posterSrc?: string;
  readonly alt: string;
  readonly eyeState: '1 EYE ACTIVE' | '2ND EYE UNLOCKED' | '2 EYES OPEN';
  readonly baseLikes: number;
  readonly solTimestamp: string;
  readonly beaconPinId?: BeaconPin['id'];
  readonly location: LocalizedText;
  readonly caption: LocalizedText;
  readonly comments: readonly AlienComment[];
}

/** Alien personal profile header specification. */
export interface CosmogramProfile {
  readonly handle: string;
  readonly avatarSrc: string;
  readonly baseFollowers: number;
  readonly followingCount: number;
  readonly followingTarget: string;
  readonly coordinatesLabel: string;
  readonly displayName: LocalizedText;
  readonly category: LocalizedText;
  readonly bioLines: readonly LocalizedText[];
}

/** Selected short film work showcased inside the Cosmogram Creator tab. */
export interface CreatorWork {
  readonly id: string;
  readonly youtubeId: string;
  readonly youtubeUrl: string;
  readonly thumbnailSrc: string;
  readonly year: string;
  readonly duration: string;
  readonly title: LocalizedText;
  readonly secondaryTitle: string;
  readonly summary: LocalizedText;
  readonly award?: LocalizedText;
}

/** Language options shown in the top bar (English active by default). */
export const COSMOGRAM_LANG_OPTIONS: readonly CosmogramLangOption[] = [
  { lang: 'en', shortLabel: 'EN' },
  { lang: 'ja', shortLabel: '日本語' },
  { lang: 'zh-TW', shortLabel: '繁中' },
  { lang: 'zh-CN', shortLabel: '简中' },
];

function localized(en: string, ja: string, zhTw: string, zhCn: string): LocalizedText {
  return { en, ja, 'zh-TW': zhTw, 'zh-CN': zhCn };
}

function getReelFiveLineCaption(): LocalizedText {
  const byLang = new Map(STORY_CAPTIONS.map((c) => [c.lang, c.lines.join('\n')]));
  return {
    en: byLang.get('en') ?? '',
    ja: byLang.get('ja') ?? '',
    'zh-TW': byLang.get('zh-TW') ?? '',
    'zh-CN': byLang.get('zh-CN') ?? '',
  };
}

/** UI strings localized across EN / JA / ZH-TW / ZH-CN. */
export const COSMOGRAM_UI: CosmogramUiCopy = {
  subtitleBrand: 'COSMIC TELEGRAM',
  postsStatLabel: localized('posts', '投稿', '貼文', '帖子'),
  followersStatLabel: localized('followers', 'フォロワー', '粉絲', '粉丝'),
  followingStatLabel: localized('following', 'フォロー中', '追蹤中', '关注'),
  followBtn: localized('Follow', 'フォローする', '追蹤', '关注'),
  followingBtn: localized('Following', 'フォロー中', '追蹤中', '已关注'),
  creatorBtn: localized('Creator', 'クリエイター', '創作者', '创作者'),
  pinnedBadge: localized('PINNED', '固定済み', '已置頂', '已置顶'),
  likesSuffix: localized('likes', '件の「いいね！」', '個讚', '次赞'),
  commentPlaceholder: localized(
    'Add a comment...',
    'コメントを追加...',
    '新增留言...',
    '添加评论...',
  ),
  postCommentBtn: localized('Post', '投稿', '發佈', '发布'),
  tabsPosts: localized('POSTS', '投稿', '貼文', '帖子'),
  tabsReels: localized('REELS', 'リール', '連續短片', '短视频'),
  tabsCreator: localized('CREATOR', 'クリエイター', '創作者', '创作者'),
  directorHeaderTitle: localized(
    'The Creator',
    'The Creator',
    'The Creator',
    'The Creator',
  ),
  directorInstagramCta: localized(
    'Follow @tm_norman_y on Instagram',
    'Instagramで @tm_norman_y を見る',
    '在 Instagram 追蹤 @tm_norman_y',
    '在 Instagram 关注 @tm_norman_y',
  ),
  creatorWorksHeading: localized(
    'Selected Works',
    '過去の映像作品',
    '精選作品',
    '精选作品',
  ),
  watchWithSoundHint: localized(
    'Tap to play with audio',
    'タップして音声付きで再生',
    '點擊開啟有聲播放',
    '点击开启有声播放',
  ),
  loadingVideoHint: localized(
    'Loading video...',
    '動画を読み込み中...',
    '影片載入中...',
    '视频加载中...',
  ),
  creatorBioCredit: localized(
    'Directed by @tm_norman_y',
    '監督・制作 @tm_norman_y',
    '導演・製作 @tm_norman_y',
    '导演・制作 @tm_norman_y',
  ),
  creatorPromptEyebrow: localized(
    'THANKS FOR WATCHING',
    'ご視聴ありがとうございます',
    '感謝收看',
    '感谢观看',
  ),
  creatorPromptTitle: localized(
    'Enjoyed the film? Directed by @tm_norman_y',
    '気に入りましたか？制作：@tm_norman_y',
    '喜歡這支短片嗎？由 @tm_norman_y 創作',
    '喜欢这支短片吗？由 @tm_norman_y 创作',
  ),
  creatorPromptCta: localized(
    'Visit @tm_norman_y',
    '@tm_norman_y を見る',
    '前往 @tm_norman_y',
    '访问 @tm_norman_y',
  ),
};

/** Localized director bio paragraphs displayed in the Creator tab on Cosmogram. */
export const DIRECTOR_BIO_PARAGRAPHS: readonly LocalizedText[] = [
  localized(
    'Visual storyteller blending deadpan short-form filmmaking, AI-assisted character worldbuilding, and interactive web experiences.',
    'シュールで淡々としたショートフィルム映像、AIを活用したキャラクターの世界観設計、そしてインタラクティブなWeb体験を掛け合わせるビジュアル・ストーリーテラー。',
    '結合冷面幽默短片敘事、AI 輔助角色世界觀建構與互動式網頁體驗的視覺創作者。',
    '结合冷幽默短片叙事、AI 辅助角色世界观构建与交互式网页体验的视觉创作者。',
  ),
  localized(
    '"From everywhere, to Sapporo." started with a simple premise: an interstellar visitor lands in Hokkaido for a 20-minute layover, tastes one bowl of steaming Sapporo miso ramen, and cancels the flight home. Instead of a standard video landing page, I built Cosmogram to turn the 20-second Reel into a living personal profile viewers can explore frame by frame.',
    '『From everywhere, to Sapporo.』はシンプルな発想から生まれました。20分間の乗り継ぎで北海道に降り立った異星の旅人が、湯気立つ札幌味噌ラーメンを一口味わって帰りの便をキャンセルしてしまう物語です。通常の動画特設ページの代わりに、この20秒リールを一コマずつ辿れる生きたプロフィール「Cosmogram」として仕立てました。',
    '《From everywhere, to Sapporo.》始於一個簡單的靈感：一位星際旅人原本只打算在北海道短暫轉機 20 分鐘，卻在嚐過一碗熱騰騰的札幌味噌拉麵後，決定取消返程班機。我沒有做傳統的影片登陸頁，而是打造了 Cosmogram，讓這支 20 秒短片化身為可以逐格探索的社群個人檔案。',
    '《From everywhere, to Sapporo.》源于一个简单的设想：一位星际旅人原本只打算在北海道短暂停留 20 分钟转机，却在尝过一碗热气腾腾的札幌味噌拉面后取消了返航。我没有制作常规的视频着陆页，而是打造了 Cosmogram，将这支 20 秒短片变成可以逐帧探索的动态个人主页。',
  ),
];

/** Visiting alien's Cosmogram personal profile metadata. */
export const COSMOGRAM_PROFILE: CosmogramProfile = {
  handle: 'gx089.442b',
  avatarSrc: '/images/cosmogram/avatar-headshot.jpg',
  baseFollowers: 44200,
  followingCount: 1,
  followingTarget: '@tm_norman_y',
  coordinatesLabel: '43.0618° N, 141.3545° E · Sapporo, Hokkaido',
  displayName: localized(
    'ORB-442 // Sapporo Winter Log',
    'ORB-442 // 札幌冬日観測ログ',
    'ORB-442 // 札幌冬日觀測日誌',
    'ORB-442 // 札幌冬日观测日志',
  ),
  category: localized(
    'Interstellar Tourist · Flight GX-089 · Seat 12A',
    '星間ツーリスト · GX-089便 · 12A席',
    '星際旅人 · GX-089 航班 · 12A 座位',
    '星际旅人 · GX-089 航班 · 12A 座位',
  ),
  bioLines: [
    localized(
      'Came from Kepler-442b for a quick 20-minute Earth layover.',
      'ケプラー442bから20分だけの地球視察で立ち寄ったはずが。',
      '原本只打算從克卜勒 442b 順路來地球停留 20 分鐘。',
      '本来只打算从开普勒 442b 顺路来地球停留 20 分钟。',
    ),
    localized(
      'One bowl of steaming miso ramen forced my 2nd vertical eye open.',
      '熱々の味噌ラーメン一口で2つ目の縦目が開眼した。',
      '一碗熱氣騰騰的味噌拉麵，當場讓我的第二隻垂直眼睜開了。',
      '一碗热气腾腾的味噌拉面，当场让我的第二只垂直眼睁开了。',
    ),
    localized(
      'Wrist-beacon active for fellow travellers. Cancelled my return shuttle.',
      '旅の仲間たちへビーコン発信中。帰還シャトルはキャンセルした。',
      '已向各位旅伴發送手環信標，回程穿梭機票退訂了。',
      '已向各位旅伴发送手环信标，返程穿梭机票退订了。',
    ),
    localized(
      'From everywhere, to Sapporo. 🛸❄️🍜',
      'どこからでも、札幌へ。🛸❄️🍜',
      '無論來自何方，終點都是札幌。🛸❄️🍜',
      '无论来自何方，终点都是札幌。🛸❄️🍜',
    ),
  ],
};

/** Five Instagram Story Highlight circles pinned beneath the bio. */
export const COSMOGRAM_STORIES: readonly CosmogramStoryHighlight[] = [
  {
    id: 'fit-check',
    imageSrc: '/images/cosmogram/story-fit-studio.jpg',
    timestampLabel: 'SOL 00 · PRE-DEPARTURE',
    title: localized('FIT 🧥', '冬装備 🧥', '穿搭 🧥', '穿搭 🧥'),
    caption: localized(
      'Pre-landing thermal armour: yellow quilted cocoon, red wool dome, cyan beacon watch, zero footwear required.',
      '着陸前防寒装備：黄色ダウンコート、赤ニット帽、シアン通信時計。靴は不要。',
      '登陸前防寒裝備測試：亮黃色長羽絨、紅針織帽、青色訊號錶，赤腳三趾踩雪剛剛好。',
      '登陆前防寒装备测试：亮黄色长羽绒、红针织帽、青色信号表，赤脚三趾踩雪刚刚好。',
    ),
  },
  {
    id: 'flight-gx089',
    imageSrc: '/images/cosmogram/post-09-boarding-pass.webp',
    timestampLabel: 'SOL 00 · GATE WORMHOLE 4B',
    title: localized('GX-089 🎫', '搭乗券 🎫', '登機證 🎫', '登机牌 🎫'),
    caption: localized(
      'Tourist class Seat 12A. Wormhole 4B boarding pass validated straight to SAPPORO, HOKKAIDO, EARTH.',
      'ツーリストクラス12A席。ワームホール4Bゲートから北海道・札幌へ直行。',
      '觀光艙 12A 座位，從蟲洞 4B 登機門直飛地球日本北海道札幌。',
      '观光舱 12A 座位，从虫洞 4B 登机口直飞地球日本北海道札幌。',
    ),
  },
  {
    id: 'second-eye',
    imageSrc: '/images/cosmogram/post-06-miso-ramen.webp',
    timestampLabel: 'SOL 01 · THERMAL OVERRIDE',
    title: localized('2ND EYE 👀', '第二の目 👀', '開雙眼 👀', '开双眼 👀'),
    caption: localized(
      'ALERT: Fermented bean broth + chashu + sweetcorn exceeded palate sensors. Emergency upper eyelid activated.',
      '緊急ログ：味噌スープ＋チャーシュー＋コーンの旨味が閾値突破。第二の縦目が自動開放。',
      '警報：味噌湯底加玉米粒鮮味超標，頭頂第二隻垂直眼被強制睜開。',
      '警报：味噌汤底加玉米粒鲜味超标，头顶第二只垂直眼被强制睁开。',
    ),
  },
  {
    id: 'powder-grav',
    imageSrc: '/images/cosmogram/post-04-powder-ski.webp',
    timestampLabel: 'SOL 02 · LOW GRAVITY',
    title: localized('POWDER ⛷️', '粉雪 ⛷️', '粉雪 ⛷️', '粉雪 ⛷️'),
    caption: localized(
      'Sapporo Teine snow density resembles dry zero-G dust. Custom vertical ski goggles locked in; bright yellow puffer still aerodynamic at 40 km/h.',
      '手稲のパウダースノーはほぼ無重力微粒子。縦型特注ゴーグルと黄色いロングダウンで時速40kmの滑走に成功。',
      '札幌粉雪乾爽到像零重力星塵。戴上客製直立雙眼雪鏡與黃羽絨，在林間道絲滑平行大迴轉。',
      '札幌粉雪干爽到像零重力星尘。戴上定制竖排双眼雪镜与黄羽绒，在林间道丝滑平行大回转。',
    ),
  },
  {
    id: 'beacon-ping',
    imageSrc: '/images/cosmogram/post-03-jozankei-onsen.jpg',
    timestampLabel: 'SOL 03 · 42.9655° N',
    title: localized('BEACON 📡', '発信中 📡', '發信標 📡', '发信标 📡'),
    caption: localized(
      'Thermal water 42°C. Snowfall -6°C. White towel stabilized on beanie. Transmitting: "To Sapporo, my fellow travellers."',
      '泉温42°C、外気-6°C。頭上の手ぬぐいで平衡維持。「親愛なる旅の仲間たちへ、札幌へ」送信完了。',
      '湯溫 42°C，雪溫 -6°C，頭頂小毛巾完美平衡。手環發訊：「致各位旅伴：快來札幌。」',
      '汤温 42°C，雪温 -6°C，头顶小毛巾完美平衡。手环发信：“致各位旅伴：快来札幌。”',
    ),
  },
];

/** Nine ordered posts populating Cosmogram's 3x3 grid (Slot #1 is Pinned 20s Reel). */
export const COSMOGRAM_POSTS: readonly CosmogramPost[] = [
  {
    id: 'post-01-reel',
    order: 1,
    pinned: true,
    mediaKind: 'video',
    mediaSrc: '/video/from-everywhere-to-sapporo.mp4',
    posterSrc: '/images/cosmogram/reel-poster.jpg',
    alt: '20-second vertical commercial Reel capturing the visiting alien in Sapporo from landing to Odori TV Tower.',
    eyeState: '2 EYES OPEN',
    baseLikes: 18420,
    solTimestamp: 'SOL 04 · PINNED REEL',
    beaconPinId: 'odori-tv-tower',
    location: localized(
      'Sapporo, Hokkaido, Earth · 43.0618° N',
      '地球・北海道札幌市 · 43.0618° N',
      '地球 · 日本北海道札幌市 · 43.0618° N',
      '地球 · 日本北海道札幌市 · 43.0618° N',
    ),
    caption: getReelFiveLineCaption(),
    comments: [
      {
        id: 'c-01-1',
        authorHandle: 'wormhole.gate4b',
        authorBadge: 'TRANSIT',
        isVerified: true,
        timeAgo: '2h',
        text: localized(
          'Your return boarding pass expired 19 minutes ago. Should we hold Shuttle GX-090?',
          '帰還便の搭乗締切を19分過ぎています。GX-090便は待機させますか？',
          '你的返程登機證 19 分鐘前已過期，需要幫你保留 GX-090 穿梭機嗎？',
          '你的返程登机牌 19 分钟前已过期，需要帮你保留 GX-090 穿梭机吗？',
        ),
      },
      {
        id: 'c-01-2',
        authorHandle: 'gx089.442b',
        isVerified: true,
        timeAgo: '1h',
        text: localized(
          'Keep the seat. Send 300 more guests to 43.0618° N, 141.3545° E instead.',
          '席はそのままで。代わりに同乗者300人を 43.0618° N, 141.3545° E へ誘導してくれ。',
          '機位不用留了，改成把剩下 300 位旅伴全都空投到北緯 43.0618° 札幌吧。',
          '机位不用留了，改成把剩下 300 位旅伴全都空投到北纬 43.0618° 札幌吧。',
        ),
      },
      {
        id: 'c-01-3',
        authorHandle: 'kepler.mom',
        timeAgo: '42m',
        text: localized(
          'YOU HAVE NO BOOTS ON IN THAT SNOW. ALSO WHY ARE BOTH EYES OPEN NOW?!',
          'その雪の中で裸足じゃないの！！それよりなんで目が二つとも開いてるの？！',
          '你在雪地裡居然沒穿鞋！！還有為什麼你的兩隻眼睛都睜開了？！',
          '你在雪地里居然没穿鞋！！还有为什么你的两只眼睛都睁开了？！',
        ),
      },
    ],
  },
  {
    id: 'post-02-odori',
    order: 2,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-02-odori-tv-tower.jpg',
    alt: 'Yellow-puffer alien standing deadpan under glowing Sapporo TV Tower and Odori Snow Festival snow sculptures surrounded by fellow travellers.',
    eyeState: '2 EYES OPEN',
    baseLikes: 9640,
    solTimestamp: 'SOL 04 · 20:15 JST',
    beaconPinId: 'odori-tv-tower',
    location: localized(
      'Odori Snow Festival & TV Tower',
      '大通公園さっぽろ雪まつり・テレビ塔',
      '大通公園札幌雪祭 · 札幌電視塔',
      '大通公园札幌雪祭 · 札幌电视塔',
    ),
    caption: localized(
      'Beacon ping worked. Travellers from Sydney, Taipei, Hong Kong, and Orion just converged beneath the glowing red clock tower. Nobody even noticed my puffer has short sleeves.',
      'ビーコン成功。シドニー、台北、香港、オリオン座からの旅人たちがテレビ塔の下に集結。誰も僕のダウンが半袖なことに気づいていない。',
      '信標奏效了！來自雪梨、台北、香港和獵戶座的旅伴都聚集到閃亮的電視塔下。甚至沒人發現我的羽絨服其實是短袖。',
      '信标奏效了！来自悉尼、台北、香港和猎户座的旅伴都聚集到闪亮的电视塔下。甚至没人发现我的羽绒服其实是短袖。',
    ),
    comments: [
      {
        id: 'c-02-1',
        authorHandle: 'odori.snowman',
        timeAgo: '3h',
        text: localized(
          'Saw you near Odori Chome-3! Your wrist watch lit up our corn soup.',
          '大通3丁目で見かけました！腕時計の青い光でコーンポタージュが照らされてましたよ。',
          '在大通公園三丁目看到你了！你手錶發出的青光連玉米濃湯都照亮了。',
          '在大通公园三丁目看到你了！你手表发出的青光连玉米浓汤都照亮了。',
        ),
      },
      {
        id: 'c-02-2',
        authorHandle: 'europa.ski.club',
        timeAgo: '2h',
        text: localized(
          'Landing at New Chitose Airport tomorrow morning. Save me a yellow coat.',
          '明朝、新千歳空港に着陸予定。その黄色いダウン取り置きしておいて。',
          '明天早上降落新千歲機場，幫我留一件同款黃羽絨！',
          '明早降落新千岁机场，帮我留一件同款黄羽绒！',
        ),
      },
    ],
  },
  {
    id: 'post-03-onsen',
    order: 3,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-03-jozankei-onsen.jpg',
    alt: 'Alien soaking in steaming Jozankei outdoor rock onsen in falling snow with a folded white towel on head and tapping glowing cyan wrist beacon.',
    eyeState: '2 EYES OPEN',
    baseLikes: 11280,
    solTimestamp: 'SOL 03 · 17:40 JST',
    beaconPinId: 'jozankei-onsen',
    location: localized(
      'Jozankei Snowy Onsen Valley',
      '定山渓温泉 · 雪見露天風呂',
      '定山溪溫泉 · 雪見露天風呂',
      '定山溪温泉 · 雪见露天风吕',
    ),
    caption: localized(
      'Earth scientists call this "onsen." Sub-zero snow hits my beanie while 42°C mineral steam repairs 14 light-years of jetlag. Balanced mandatory white rectangle on head and pressed the wrist beacon: To Sapporo, my fellow travellers.',
      '地球人はこれを「露天風呂」と呼ぶらしい。零下の雪と42度の湯気で14光年分の時差ボケが溶けた。頭上の白い小タオルで平衡を保ちつつ発信ボタンを押した：「親愛なる旅の仲間たちへ、札幌へ」。',
      '地球人把這叫「雪見露天溫泉」。零下飄雪配上 42 度熱湯，瞬間治好 14 光年的航程疲勞。頂著標準小白毛巾按下手環：「致各位旅伴，下一站札幌。」',
      '地球人把这叫“雪见露天温泉”。零下飘雪配上 42 度热汤，瞬间治好 14 光年的航程疲劳。顶着标准小白毛巾按下手环：“致各位旅伴，下一站札幌。”',
    ),
    comments: [
      {
        id: 'c-03-1',
        authorHandle: 'kepler.mom',
        timeAgo: '1d',
        text: localized(
          'Is that a folded paper napkin on your beanie?',
          'ニット帽の上に載ってるのは折り畳んだナプキンなの？',
          '你毛帽頂上頂著的是摺好的餐巾紙嗎？',
          '你毛线帽顶上顶着的是叠好的餐巾纸吗？',
        ),
      },
      {
        id: 'c-03-2',
        authorHandle: 'gx089.442b',
        isVerified: true,
        timeAgo: '22h',
        text: localized(
          'Local thermal stabilization linen. Crucial protocol.',
          '現地の熱平衡用リネン布です。最重要プロトコル。',
          '是地球當地的熱平衡棉巾，核心儀式。',
          '是地球当地的热平衡棉巾，核心仪式。',
        ),
      },
    ],
  },
  {
    id: 'post-04-powder',
    order: 4,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-04-powder-ski.webp',
    alt: 'Alien wearing custom vertical ski goggles over two stacked eyes, ski boots, and bright yellow puffer coat skiing through snowy Sapporo birch trees.',
    eyeState: '2 EYES OPEN',
    baseLikes: 8910,
    solTimestamp: 'SOL 02 · 11:20 JST',
    beaconPinId: 'powder-slopes',
    location: localized(
      'Sapporo Teine & Mt. Moiwa Slopes',
      'サッポロテイネ・藻岩山パウダースノー',
      '札幌手稻滑雪場 · 藻岩山粉雪',
      '札幌手稻滑雪场 · 藻岩山粉雪',
    ),
    caption: localized(
      'Post-ramen visual upgrade unlocked 180-degree depth perception just in time for Hokkaido JaPOW. Zero ice, custom vertical ski goggles fitted, clean parallel turns through the birches.',
      'ラーメン後の二眼化で立体視が解放され、北海道の極上パウダースノーに完璧対応。縦型特注ゴーグル装備で白樺コースを綺麗にパラレルターン。',
      '吃完拉麵開啟雙眼立體視後，剛好完美駕馭北海道 JaPOW 乾爽粉雪。換上客製直立護目鏡，在白樺林間順暢平行轉彎。',
      '吃完拉面开启双眼立体视后，刚好完美驾驭北海道 JaPOW 干爽粉雪。换上定制竖排护目镜，在白桦林间顺畅平行转弯。',
    ),
    comments: [
      {
        id: 'c-04-1',
        authorHandle: 'trappist.powder',
        timeAgo: '2d',
        text: localized(
          'Only in Sapporo do custom vertical ski goggles and bare knees make parallel turns look effortless. Respect.',
          '縦型スキーゴーグルに生足のまま綺麗なパラレルターン決めてる……北海道でしか見られない光景。',
          '戴著直立雙眼雪鏡還光著膝蓋平行大轉彎，帥到沒話說，瑞斯拜。',
          '戴着竖排双眼雪镜还光着膝盖平行大转弯，帅到没话说，瑞斯拜。',
        ),
      },
    ],
  },
  {
    id: 'post-06-ramen',
    order: 5,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-06-miso-ramen.webp',
    alt: 'Deadpan alien at a wooden Sapporo ramen counter with TWO stacked vertical eyes wide open lifting steaming miso ramen noodles.',
    eyeState: '2ND EYE UNLOCKED',
    baseLikes: 24390,
    solTimestamp: 'SOL 01 · 19:05 JST',
    beaconPinId: 'susukino',
    location: localized(
      'Ganso Sapporo Ramen Yokocho · Susukino',
      '元祖さっぽろラーメン横丁 · すすきの',
      '元祖札幌拉麵橫丁 · 薄野',
      '元祖札幌拉面横丁 · 薄野',
    ),
    caption: localized(
      'INCIDENT REPORT: Ordered "Rich Miso Ramen with Corn & Roasted Pork." Ingested 1.4 milliliters of broth. Upper dorsal optic organ snapped open autonomously for the first time in 800 orbits. Recommend immediate planetary preservation of Sapporo miso.',
      '事案報告：「濃厚味噌ラーメン・バターコーン乗せ」を注文。スープ1.4ml摂取した瞬間、800公転ぶりに額の第二の目が強制開眼。札幌味噌は銀河遺産として保護すべき。',
      '重大事件報告：點了一碗「濃厚味噌叉燒玉米拉麵」。喝下第一口湯的瞬間，沉睡 800 個公轉週期的額頭第二隻眼當場睜開。建議將札幌味噌列為銀河保護物質。',
      '重大事件报告：点了一碗“浓厚味噌叉烧玉米拉面”。喝下第一口汤的瞬间，沉睡 800 个公转周期的额头第二只眼当场睁开。建议将札幌味噌列为银河保护物质。',
    ),
    comments: [
      {
        id: 'c-06-1',
        authorHandle: 'susukino.master',
        timeAgo: '3d',
        text: localized(
          'Your forehead blinked when you tasted the wok-seared garlic miso. Glad you liked it!',
          '焦がしニンニク味噌を一口飲んだ瞬間、おでこがパチッと開いてびっくりしましたよ。毎度あり！',
          '看你喝到炒香蒜味味噌湯那瞬間，額頭突然「叮」一聲睜開眼睛，歡迎常來吃！',
          '看你喝到炒香蒜味味噌汤那瞬间，额头突然“叮”一声睁开眼睛，欢迎常来吃！',
        ),
      },
      {
        id: 'c-06-2',
        authorHandle: 'niseko.scout',
        timeAgo: '3d',
        text: localized(
          'Try adding a cube of Hokkaido butter next bowl. Might unlock a third eye.',
          '次は北海道バターを追加してみて。第三の目まで開くかも。',
          '下一碗試試加一塊北海道奶油，說不定能開出第三隻眼。',
          '下一碗试试加一块北海道黄油，说不定能开出第三只眼。',
        ),
      },
    ],
  },
  {
    id: 'post-05-alley',
    order: 6,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-05-susukino-alley.jpg',
    alt: 'One-eyed alien in yellow puffer coat standing centered in snowy dusk Susukino Ramen Alley flanked by warm red lanterns.',
    eyeState: '1 EYE ACTIVE',
    baseLikes: 6150,
    solTimestamp: 'SOL 01 · 18:42 JST',
    beaconPinId: 'susukino',
    location: localized(
      'Susukino Lantern Alley · Chuo Ward',
      'すすきの赤提灯横丁 · 中央区',
      '薄野紅燈籠小巷 · 中央區',
      '薄野红灯笼小巷 · 中央区',
    ),
    caption: localized(
      'Followed glowing crimson paper lanterns away from the main avenue. Ambient air smells of toasted sesame, bone broth, and wet snowflakes. Entering wooden doorway for brief scientific sampling.',
      '大通りを外れ、赤い提灯の列を追跡。空気中に焙煎ゴマとスープの熱気が漂っている。純粋な科学的調査のため、これから木戸の中へ入る。',
      '跟著巷子裡發光的紅燈籠轉進來，冷空氣裡全是煎味噌、麻油和拉麵蒸氣的味道。為了科學採樣，準備掀開暖簾進去看看。',
      '跟着巷子里发光的红灯笼转进来，冷空气里全是煎味噌、麻油和拉面蒸气。为了科学采样，准备掀开暖帘进去看看。',
    ),
    comments: [
      {
        id: 'c-05-1',
        authorHandle: 'kepler.dispatch',
        timeAgo: '3d',
        text: localized(
          'Reminder: Stay strictly under 15 minutes or you will miss orbital rendezvous.',
          '業務連絡：調査は必ず15分以内に終了し、軌道ランデブーへ戻ること。',
          '指揮部提醒：採樣嚴格限制在 15 分鐘內，別錯過軌道會合時間。',
          '指挥部提醒：采样严格限制在 15 分钟内，别错过轨道会合时间。',
        ),
      },
    ],
  },
  {
    id: 'post-07-station',
    order: 7,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-07-sapporo-station.webp',
    alt: 'One-eyed alien in rust-red beanie and long yellow puffer standing deadpan outside snowy JR Sapporo Station with JR Tower behind.',
    eyeState: '1 EYE ACTIVE',
    baseLikes: 5430,
    solTimestamp: 'SOL 01 · 16:10 JST',
    location: localized(
      'JR Sapporo Station · North Exit',
      'JR札幌駅 · 北口駅前広場',
      'JR 札幌車站 · 北口廣場',
      'JR 札幌站 · 北口广场',
    ),
    caption: localized(
      'Touchdown confirmed outside Sapporo rail terminal. Frozen sky silica (-4°C) feels pleasant on bare toes. Humans are rushing past inside giant dark wool layers. I intend to inspect one noodle soup and depart promptly.',
      'JR札幌駅前に無事着陸。-4°Cの雪の感触は素足に心地よい。地球人は分厚い黒いコートで足早にすれ違う。念のため熱い麺類を1杯だけ確認して、すぐ帰還する予定。',
      '確認在札幌車站前廣場順利降落。零下 4 度的粉雪踩起來對裸足很友善。打算就近吃一碗熱湯麵便立刻返航。',
      '确认在札幌站前广场顺利着陆。零下 4 度的粉雪踩起来对裸足很友好。打算就近吃一碗热汤面便立刻返航。',
    ),
    comments: [
      {
        id: 'c-07-1',
        authorHandle: 'sapporo.tram.fan',
        timeAgo: '4d',
        text: localized(
          '10/10 coat silhouette against JR Tower. Welcome to Hokkaido!',
          'JRタワーを背にした黄色のダウン、存在感が完璧です。北海道へようこそ！',
          '這件亮黃色長羽絨配 JR 塔背景給滿分！歡迎來到北海道！',
          '这件亮黄色长羽绒配 JR 塔背景给满分！欢迎来到北海道！',
        ),
      },
    ],
  },
  {
    id: 'post-08-orbit',
    order: 8,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-08-orbital-window.webp',
    alt: 'One-eyed alien seated calmly inside retro spaceliner cabin with Earth atmospheric curvature visible in round rear porthole.',
    eyeState: '1 EYE ACTIVE',
    baseLikes: 4890,
    solTimestamp: 'SOL 01 · ORBITAL APPROACH',
    location: localized(
      'Low Earth Orbit · Sector 43°N',
      '地球低軌道 · 北緯43度セクター',
      '近地軌道 · 北緯 43° 航段',
      '近地轨道 · 北纬 43° 航段',
    ),
    caption: localized(
      'Approaching northern island of Honshu/Hokkaido chain. Cabin peanuts were stale. Hoping destination possesses superior warm broth.',
      '北部列島へ降下中。機内食のピーナッツは湿気ていた。現地に温かいスープがあることを期待。',
      '正在接近北方島鏈。機上附的花生不太新鮮，希望抵達目的地能喝到熱騰騰的湯。',
      '正在接近北方岛链。机上附的花生不太新鲜，希望抵达目的地能喝到热腾腾的汤。',
    ),
    comments: [
      {
        id: 'c-08-1',
        authorHandle: 'seat.12b.neighbour',
        timeAgo: '4d',
        text: localized(
          'Hey, was that you next to me hogging the armrest for 11 hours?',
          'おい、11時間ずっとひじ掛け占領してたの君か？',
          '喂，剛剛在機上霸佔扶手整整 11 小時的就是你吧？',
          '喂，刚刚在机上霸占扶手整整 11 小时的就是你吧？',
        ),
      },
    ],
  },
  {
    id: 'post-09-ticket',
    order: 9,
    pinned: false,
    mediaKind: 'image',
    mediaSrc: '/images/cosmogram/post-09-boarding-pass.webp',
    alt: 'First-person POV hands holding retro paper Interstellar Transit boarding pass reading FROM: KEPLER-442b DESTINATION: SAPPORO, HOKKAIDO, JAPAN, EARTH.',
    eyeState: '1 EYE ACTIVE',
    baseLikes: 7320,
    solTimestamp: 'SOL 00 · BOARDING',
    location: localized(
      'Gate Wormhole 4B · Kepler-442b',
      'ワームホール4Bゲート · ケプラー442b',
      '蟲洞 4B 登機門 · 克卜勒 442b',
      '虫洞 4B 登机口 · 开普勒 442b',
    ),
    caption: localized(
      'Booked a round-trip tourist ticket via Wormhole 4B. Seat 12A. Definitely returning Tuesday. #Kepler442b #Sapporo #GX089',
      'ワームホール4B経由の往復観光チケット発券完了。12A席。火曜日には確実に戻る予定。#ケプラー442b #札幌 #GX089',
      '從蟲洞 4B 訂好來回觀光票了，座位 12A。週二一定準時返航。#克卜勒442b #札幌 #GX089',
      '从虫洞 4B 订好往返观光票了，座位 12A。周二一定准时返航。#开普勒442b #札幌 #GX089',
    ),
    comments: [
      {
        id: 'c-09-1',
        authorHandle: 'kepler.mom',
        timeAgo: '5d',
        text: localized(
          'Take a scarf. Earth wind is cold.',
          'マフラー持っていきなさい。地球の風は冷たいわよ。',
          '記得帶圍巾，地球的冬天風很冷。',
          '记得带围巾，地球的冬天风很冷。',
        ),
      },
      {
        id: 'c-09-2',
        authorHandle: 'gx089.442b',
        isVerified: true,
        timeAgo: '5d',
        text: localized(
          'Have yellow puffer. Unbreakable.',
          '黄色い長ダウンがあるから無敵です。',
          '有黃色長羽絨，防禦力拉滿。',
          '有黄色长羽绒，防御力拉满。',
        ),
      },
    ],
  },
];

/** Ordered YouTube portfolio works displayed in the Cosmogram Creator tab. */
export const CREATOR_WORKS: readonly CreatorWork[] = [
  {
    id: 'drunken-ping-pong',
    youtubeId: 'mDLiFYdaF5g',
    youtubeUrl: 'https://www.youtube.com/watch?v=mDLiFYdaF5g',
    thumbnailSrc: 'https://i.ytimg.com/vi/mDLiFYdaF5g/hqdefault.jpg',
    year: '2018',
    duration: '2:45',
    title: localized(
      'Drunken Ping-Pong',
      '醉乒乓 (Drunken Ping-Pong) 4K',
      '《醉乒乓》4K',
      '《醉乒乓》4K',
    ),
    secondaryTitle: '《醉乒乓》 4K',
    summary: localized(
      'Dialogue-free 4K comedic action short built around visual rhythm, sound effects, and kinetic editing.',
      'セリフなしで、映像のリズムと効果音、キレのある編集だけで魅せる4Kコメディ・アクション短編。',
      '無對白 4K 動作喜劇短片，以畫面節奏、音效與俐落剪接推疊出喜劇張力。',
      '无对白 4K 动作喜剧短片，凭借画面节奏、音效与利落剪辑推叠出喜剧张力。',
    ),
  },
  {
    id: 'resurrection-of-supreme-four',
    youtubeId: 'b0YdRmWP5KA',
    youtubeUrl: 'https://www.youtube.com/watch?v=b0YdRmWP5KA',
    thumbnailSrc: 'https://i.ytimg.com/vi/b0YdRmWP5KA/hqdefault.jpg',
    year: '2020',
    duration: '18:51',
    title: localized(
      'Resurrection of Supreme Four',
      '一個四字頭的誕生 (Resurrection of Supreme Four)',
      '《一個四字頭的誕生》',
      '《一个四字头的诞生》',
    ),
    secondaryTitle: '《一個四字頭的誕生》',
    award: localized(
      '2020 Runner-Up · 黃標Youtuber大賞',
      '2020年 準優勝 · 黃標Youtuber大賞',
      '2020 公民參戰 黃標Youtuber大賞 次獎',
      '2020 公民参战 黄标Youtuber大赏 次奖',
    ),
    summary: localized(
      'Campus mockumentary and found-footage thriller turning weight-loss anxiety into a secret "40-something kg" cult.',
      '体重への焦りを謎のカルト教団「四字頭真理教」へと転化した、英語字幕付きのキャンパス・モキュメンタリー。',
      '將減重焦慮轉化為神秘「四字頭真理教」的校園偽紀錄驚悚片（附英文字幕）。',
      '将减重焦虑转化为神秘「四字头真理教」的校园伪纪录惊悚片（附英文字幕）。',
    ),
  },
  {
    id: 'afterward',
    youtubeId: '5MgUNRLT9nQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=5MgUNRLT9nQ',
    thumbnailSrc: 'https://i.ytimg.com/vi/5MgUNRLT9nQ/hqdefault.jpg',
    year: '2019',
    duration: '4:52',
    title: localized(
      'Afterward',
      '事後 (Afterward)',
      '《事後》',
      '《事后》',
    ),
    secondaryTitle: '《事後》',
    summary: localized(
      'Amélie-inspired campus romantic comedy featuring deadpan voiceover narration and a fourth-wall-breaking rewind twist ending.',
      '『アメリ』に着想を得た、淡々としたナレーションと第四の壁を越える巻き戻しのオチが光るキャンパス恋愛コメディ。',
      '向《艾蜜莉的異想世界》致敬的校園愛情喜劇，結合冷調旁白與打破第四面牆的倒轉結局。',
      '致敬《天使爱美丽》的校园爱情喜剧，结合冷静旁白与打破第四面墙的倒带结局。',
    ),
  },
  {
    id: 'everything-about-cocaine',
    youtubeId: '2fqD0-lkF9s',
    youtubeUrl: 'https://www.youtube.com/watch?v=2fqD0-lkF9s',
    thumbnailSrc: 'https://i.ytimg.com/vi/2fqD0-lkF9s/hqdefault.jpg',
    year: '2019',
    duration: '5:21',
    title: localized(
      'Everything You Need To Know About Cocaine',
      '河粉 (Everything You Need To Know About Cocaine)',
      '《河粉》',
      '《河粉》',
    ),
    secondaryTitle: '《河粉》',
    summary: localized(
      'Stylized crime-comedy short spinning a classroom misunderstanding between Vietnamese rice noodles and illicit powder into a farce.',
      '教室での何気ない会話から、ベトナムのフォー（河粉）と違法粉末を取り違えて転がり落ちるスタイリッシュな犯罪コメディ短編。',
      '從課堂對話出發的風格化犯罪喜劇，將越式「河粉」與違禁粉末的誤會一路荒謬升級。',
      '从课堂对话出发的风格化犯罪喜剧，将越式「河粉」与违禁粉末的误会一路荒诞升级。',
    ),
  },
];
