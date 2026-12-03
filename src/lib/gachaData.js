// ============================================
// 🍎 gachaData.js - 果実コレクション ガチャデータ
// フルーツ定義・レアリティ・ガチャ確率・演出設定
// v1.0.3: 果実コレクション機能追加
// ============================================

// ==============================
// レアリティ定義
// ==============================
export const RARITY = {
  NORMAL:     'normal',
  RARE:       'rare',
  SUPER_RARE: 'super_rare',
  LEGEND:     'legend',
  SUPER_LEGEND: 'super_legend', // 🌟 2026-12: 進化キャラ専用。ガチャでは出ない（GACHA_RARITIES 参照）
};

export const RARITY_INFO = {
  [RARITY.NORMAL]:     { label: 'ノーマル',       emoji: '🍏', color: '#8BC34A', bgColor: '#F1F8E9', weight: 50 },
  [RARITY.RARE]:       { label: 'レア',           emoji: '⭐', color: '#FF9800', bgColor: '#FFF3E0', weight: 30 },
  [RARITY.SUPER_RARE]: { label: 'スーパーレア',   emoji: '💎', color: '#9C27B0', bgColor: '#F3E5F5', weight: 15 },
  [RARITY.LEGEND]:     { label: 'レジェンド',     emoji: '👑', color: '#FFD700', bgColor: '#FFFDE7', weight: 5  },
  [RARITY.SUPER_LEGEND]: { label: 'スーパーレジェンド', emoji: '🌟', color: '#E040FB', bgColor: '#FCE4FF', weight: 0 },
};

// ガチャ抽選に使うレアリティ（スーパーレジェンドは「がんばり進化」でしか手に入らない）
export const GACHA_RARITIES = [RARITY.NORMAL, RARITY.RARE, RARITY.SUPER_RARE, RARITY.LEGEND];

// ==============================
// フルーツ定義（果実37種＋キャラ6体＋進化キャラ6体＝49種）
// 画像追加時はここに1行追加するだけ！
// ==============================
export const FRUITS = [
  // --- ノーマル（6種）---
  { id: 'apple',         name: 'りんご',           rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_apple.png' },
  { id: 'peach',         name: 'もも',             rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_peach.png' },
  { id: 'banana',        name: 'バナナ',           rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_banana.png' },
  { id: 'grape',         name: 'ぶどう',           rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_grape.png' },
  { id: 'orange',        name: 'みかん',           rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_orange.png' },
  { id: 'strawberry',    name: 'いちご',           rarity: RARITY.NORMAL,     image: '/public/images/fruits/fruit_strawberry.png' },

  // --- 追加ノーマル（v1.0.3 Phase3: +7種）---
  { id: 'kiwi',       name: 'キウイ',       rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_kiwi.png' },
  { id: 'la_france',  name: 'ラフランス',   rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_la_france.png' },
  { id: 'blueberry',  name: 'ブルーベリー', rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_blueberry.png' },
  { id: 'apricot',    name: 'あんず',       rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_apricot.png' },
  { id: 'lemon',      name: 'レモン',       rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_lemon.png' },
  { id: 'nashi',      name: 'なし',         rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_nashi.png' },
  { id: 'cherry',     name: 'さくらんぼ',   rarity: RARITY.NORMAL, image: '/public/images/fruits/fruit_cherry.png' },

  // --- レア（4種）---
  { id: 'starfruit',     name: 'ほしのみ',         rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_starfruit.png' },
  { id: 'spiral_fruit',  name: 'うずまきのみ',     rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_spiral_fruit.png' },
  { id: 'heart_fruit',   name: 'ハートのみ',       rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_heart_fruit.png' },
  { id: 'melon',         name: 'メロン',           rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_melon.png' },

  // --- スーパーレア（7種）---
  { id: 'rainbow_apple', name: 'にじりんご',       rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_rainbow_apple.png' },
  { id: 'moon_fruit',    name: 'つきのみ',         rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_moon_fruit.png' },
  { id: 'night_apple',   name: 'よぞらりんご',     rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_night_apple.png' },
  { id: 'cosmic_apple',  name: 'コズミックりんご', rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_cosmic_apple.png' },
  { id: 'jewel_peach',   name: 'ジュエルもも',     rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_jewel_peach.png' },
  { id: 'thunder_apple', name: 'いかずちりんご',   rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_thunder_apple.png' },
  { id: 'fire_apple',    name: 'ほのおりんご',     rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_fire_apple.png' },

  // --- レジェンド（3種）---
  { id: 'crown_apple',   name: 'おうかんりんご',   rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_crown_apple.png' },
  { id: 'galaxy_pear',   name: 'ぎんがなし',       rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_galaxy_pear.png' },
  { id: 'galaxy_apple',  name: 'ぎんがりんご',     rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_galaxy_apple.png' },


  // --- 追加フルーツ（v1.0.3 Phase2: +10種）---
  // レア（+2種）
  { id: 'kirameki_peach', name: 'きらめきもも',     rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_kirameki_peach.png' },
  { id: 'konpeitou',      name: 'こんぺいとう',     rarity: RARITY.RARE,       image: '/public/images/fruits/fruit_konpeitou.png' },

  // スーパーレア（+4種）
  { id: 'prism_apple',    name: 'プリズムりんご',   rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_prism_apple.png' },
  { id: 'yume_peach',     name: 'ゆめもも',         rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_yume_peach.png' },
  { id: 'sun_apple',      name: 'たいようりんご',   rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_sun_apple.png' },
  { id: 'dengeki_apple',  name: 'でんげきりんご',   rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/fruit_dengeki_apple.png' },

  // レジェンド（+4種）
  { id: 'aurora_pear',    name: 'オーロラなし',     rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_aurora_pear.png' },
  { id: 'comet_berry',    name: 'すいせいベリー',   rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_comet_berry.png' },
  { id: 'dragon_fruit',   name: 'りゅうのみ',       rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_dragon_fruit.png' },
  { id: 'star_princess',  name: 'ほしひめ',         rarity: RARITY.LEGEND,     image: '/public/images/fruits/fruit_star_princess.png' },

  // --- 🌟 キャラクター（ガチャ限定！）---
  // type: 'character' のアイテムは特別演出で降臨！
  { id: 'nijipiyo',   name: 'にじぴよ',     type: 'character', rarity: RARITY.RARE,       image: '/public/images/fruits/chara_nijipiyo.png',  emoji: '🐥' },
  { id: 'pokke',      name: 'ぽっけ',       type: 'character', rarity: RARITY.RARE,       image: '/public/images/fruits/chara_pokke.png',     emoji: '🦊' },
  { id: 'momopi',     name: 'ももぴ',       type: 'character', rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/chara_momopi.png',     emoji: '🐰' },
  { id: 'guardian',   name: 'ガーディ',     type: 'character', rarity: RARITY.SUPER_RARE, image: '/public/images/fruits/chara_guardian.png',   emoji: '🤖' },
  { id: 'raidora',    name: 'ライドラ',     type: 'character', rarity: RARITY.LEGEND,     image: '/public/images/fruits/chara_raidora.png',   emoji: '🐉' },
  { id: 'himenya',    name: 'ひめにゃ',     type: 'character', rarity: RARITY.LEGEND,     image: '/public/images/fruits/chara_himenya.png',   emoji: '🐱' },

  // --- 🌟 進化キャラ（2026-12 がんばり進化）---
  // ガチャでは出ない。元のキャラを先生にしてミッションを EVOLUTION_MISSIONS 回クリアすると進化して手に入る
  { id: 'lunapi',     name: 'るなぴ',       type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'momopi',   image: '/public/images/fruits/chara_lunapi.png',     emoji: '🌙' },
  { id: 'cosmonya',   name: 'コスモにゃ',   type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'himenya',  image: '/public/images/fruits/chara_cosmonya.png',   emoji: '🌌' },
  { id: 'hoshipokke', name: 'ほしぽっけ',   type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'pokke',    image: '/public/images/fruits/chara_hoshipokke.png', emoji: '🧭' },
  { id: 'momodora',   name: 'ももドラ',     type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'raidora',  image: '/public/images/fruits/chara_momodora.png',   emoji: '🍑' },
  { id: 'biricabuto', name: 'ビリカブト',   type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'guardian', image: '/public/images/fruits/chara_biricabuto.png', emoji: '⚡' },
  { id: 'fuwakujira', name: 'ふわくじら',   type: 'character', rarity: RARITY.SUPER_LEGEND, evolvesFrom: 'nijipiyo', image: '/public/images/fruits/chara_fuwakujira.png', emoji: '☁️' },
];

// ==============================
// 🌟 がんばり進化（2026-12）
// ==============================
// 元のキャラを先生にして「その日最初のミッション」を何回クリアすると進化するか
export const EVOLUTION_MISSIONS = 7;

// 元キャラID → 進化キャラID（FRUITS の evolvesFrom から自動生成）
export const EVOLUTIONS = Object.fromEntries(
  FRUITS.filter(f => f.evolvesFrom).map(f => [f.evolvesFrom, f.id])
);

/** 進化できる元キャラかどうか */
export const canEvolve = (id) => Object.prototype.hasOwnProperty.call(EVOLUTIONS, id);

// ==============================
// エフェクト定義（レアリティ別）
// ==============================
export const EFFECTS = {
  [RARITY.NORMAL]: {
    bg: '/public/images/fruits/effects/effect_burst_green.png',
    overlay: null,
    duration: 2000,
    shakeIntensity: 0,
  },
  [RARITY.RARE]: {
    bg: '/public/images/fruits/effects/effect_cloud_burst.png',
    overlay: '/public/images/fruits/effects/effect_confetti.png',
    duration: 2500,
    shakeIntensity: 2,
  },
  [RARITY.SUPER_RARE]: {
    bg: '/public/images/fruits/effects/effect_ring_rainbow.png',
    overlay: '/public/images/fruits/effects/effect_swirl_rainbow.png',
    duration: 3000,
    shakeIntensity: 4,
  },
  [RARITY.LEGEND]: {
    bg: '/public/images/fruits/effects/effect_stage_legend.png',
    overlay: '/public/images/fruits/effects/effect_sparkles.png',
    duration: 4000,
    shakeIntensity: 6,
  },
  [RARITY.SUPER_LEGEND]: {
    bg: '/public/images/fruits/effects/effect_stage_legend.png',
    overlay: '/public/images/fruits/effects/effect_sparkles.png',
    duration: 4000,
    shakeIntensity: 6,
  },
};

// キャラ降臨時の特別エフェクト（type: 'character' 用）
export const CHARACTER_EFFECT = {
  duration: 5500,
  crackDelay: 800,      // 画面ヒビの溜め時間
  revealDelay: 2500,    // キャラ登場までの時間
  images: {
    glow:    '/public/images/fruits/effects/chara_effect_glow.png',     // ① 予兆光
    crack:   '/public/images/fruits/effects/chara_effect_crack.png',    // ② 小さなヒビ
    shatter: '/public/images/fruits/effects/chara_effect_shatter.png',  // ③ 画面バリバリ
    burst:   '/public/images/fruits/effects/chara_effect_burst.png',    // ④ ガラス破片
    flash:   '/public/images/fruits/effects/chara_effect_flash.png',    // ⑤ 光の爆発
    thunder: '/public/images/fruits/effects/chara_effect_thunder.png',  // ⑥ 虹色稲妻
  },
};

// ==============================
// ガチャロジック
// ==============================

/**
 * ガチャを引く（1回）
 * @returns {object} FRUITS配列の1要素（id, name, rarity, image）
 */
export const rollGacha = () => {
  // 1. レアリティを確率で決定（ガチャ用の4レアだけ。スーパーレジェンドは進化専用）
  const totalWeight = GACHA_RARITIES.reduce((sum, r) => sum + RARITY_INFO[r].weight, 0);
  let roll = Math.random() * totalWeight;
  let selectedRarity = RARITY.NORMAL;

  for (const rarity of GACHA_RARITIES) {
    roll -= RARITY_INFO[rarity].weight;
    if (roll <= 0) {
      selectedRarity = rarity;
      break;
    }
  }

  // 2. そのレアリティの中からランダムに1つ選ぶ（進化キャラは念のため除外）
  const candidates = FRUITS.filter(f => f.rarity === selectedRarity && !f.evolvesFrom);
  const selected = candidates[Math.floor(Math.random() * candidates.length)];

  return { ...selected };
};

/**
 * フルーツIDからフルーツ情報を取得
 */
export const getFruitById = (id) => {
  return FRUITS.find(f => f.id === id) || null;
};

/**
 * 全フルーツ数
 */
export const TOTAL_FRUITS = FRUITS.length;

/**
 * レアリティ別のフルーツ数
 */
export const getFruitCountByRarity = (rarity) => {
  return FRUITS.filter(f => f.rarity === rarity).length;
};

// ==============================
// 🎓 ガチャキャラ せんせい対応（v1.0.13）
// ==============================

/**
 * ガチャ限定キャラ（type: 'character'）だけを抽出した配列
 */
export const GACHA_CHARACTERS = FRUITS.filter(f => f.type === 'character');

/**
 * 指定したidがガチャ限定キャラかどうか
 */
export const isGachaCharacter = (id) => GACHA_CHARACTERS.some(f => f.id === id);
