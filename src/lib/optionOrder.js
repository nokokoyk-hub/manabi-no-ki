// ============================================
// 🔀 optionOrder.js - 選択肢の ならびを きめる（2026-12-03 / v1.0.19 → v1.0.21）
//
// なぜ：DBの問題は こたえが 2ばんめに かたよっていた（どうとく 120問中107問、全体でも約半分）。
//       「とりあえず 2ばん」で あたって しまわないように、出題するたびに ならびを まぜる。
//
// きまり（v1.0.21）：
//   - 画面では、ことばも 数も ぜんぶ 出題ごとに まぜる（こたえの ばんごうも いっしょに つけかえる）
//       → v1.0.20 までは 数を「小さい順」に していたので、おなじ 問題は いつも おなじ 場所が こたえになり、
//         「場所で おぼえて しまう」と 連絡が あった（2026-12-29）
//
// numericOrder（小さい順の ならび）は、画面では つかわない。問題を つくる ときの 点検（questionSql.test.js）用：
//   - 数として 正しく くらべられる 選択肢 … 小さい順の ならびを かえす
//       ふつうの 数（単位が ぜんぶ おなじ：12こ・8cm・3.5・50km/h・−100K など）
//       分数（1/2・3ぶんの1。ただの 数とも くらべられる）
//       じこく（3じ・3じはん・7じ15ふん）… 12じを またぐ ときは とけいの まわる 順（11じはん→12じ→12じはん→1じ）
//       じかんの ながさ（1じかん15ふん・90ぷん・1ぷん50びょう）
//       はんい（21〜38）
//   - それ いがいは null
//       ことば、単位が ちがう（1km と 500m）、「2にち あと／2にち まえ」、日づけ、比（1:2）など
//       おなじ 大きさが ある とき（1/2 と 2/4、5じ10ぷん と 4じ70ぷん）も null
//       → v1.0.19 は 先頭の 数字だけで ならべていたので、7じ10ぷん→7じ15ふん→7じ20ぷん→7じ5ふん の ように
//         くずれたり、DBの「2ばんめ」の かたよりが そのまま 出たり していた
//   - 漢字モードの 選択肢（optionsAdvanced）も おなじ ならびに する
//   - データが おかしい 問題（こたえの ばんごうが はんいがい など）は さわらない
//
// DBの データは かえない。画面に 出す 直前だけ ならべかえる。
// 学習の 記録は「あってた／まちがえた」だけなので、ならびを かえても 記録には えいきょう しない。
// iPhone（古めの Safari）でも うごく ように、後読みの 正規表現などは つかわない。
// ============================================

const HALF_DAY = 12 * 60; // とけいの 文字盤 1しゅう（ふん）

// くらべる ためだけに 書きかたの ゆれを そろえる（画面に 出す 文字は かえない）
const normalize = (option) => String(option == null ? '' : option)
  .replace(/[０-９．]/g, ch => (ch === '．' ? '.' : String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)))
  .replace(/[−－]/g, '-')
  .replace(/[～~]/g, '〜')
  .replace(/\s+/g, '')
  .replace(/ぷん/g, 'ふん')
  .replace(/[ぽぼ]ん/g, 'ほん')
  .replace(/[びぴ]き/g, 'ひき')
  .replace(/[ばぱ]い/g, 'はい')
  .replace(/がい/g, 'かい');

const NUM = '(-?\\d+(?:\\.\\d+)?)';
const CLOCK = /^(\d{1,2})じ(?:(はん)|(\d{1,2})ふん)?$/;
const DURATION = /^(?:(\d+)じかん)?(?:(\d+)ふん)?(?:(\d+)びょう)?$/;
const FRACTION = /^(\d+)\/(\d+)$/;
const FRACTION_JA = /^(\d+)ぶんの(\d+)$/;
const RANGE = new RegExp('^' + NUM + '〜' + NUM + '(\\D*)$');
const PLAIN = new RegExp('^' + NUM + '(\\D*)$');

const fraction = (top, bottom) => (bottom > 0 ? { kind: 'num:', value: top / bottom } : null);

// 選択肢 1つを「なにで くらべるか（kind）」と「大きさ（value）」に よみとる。よめなければ null
export const parseOption = (option) => {
  const s = normalize(option);
  let m = s.match(CLOCK);
  if (m) return { kind: 'clock', hour: Number(m[1]), value: Number(m[1]) * 60 + (m[2] ? 30 : Number(m[3] || 0)) };
  m = /\d/.test(s) ? s.match(DURATION) : null;
  if (m) return { kind: 'time', value: (Number(m[1] || 0) * 60 + Number(m[2] || 0)) * 60 + Number(m[3] || 0) };
  m = s.match(FRACTION);
  if (m) return fraction(Number(m[1]), Number(m[2]));
  m = s.match(FRACTION_JA);
  if (m) return fraction(Number(m[2]), Number(m[1]));
  m = s.match(RANGE);
  if (m) return { kind: 'range:' + m[3], value: Number(m[1]), value2: Number(m[2]) };
  m = s.match(PLAIN);
  if (m) return { kind: 'num:' + m[2], value: Number(m[1]) };
  return null;
};

const byValue = parsed => (a, b) =>
  (parsed[a].value - parsed[b].value) || ((parsed[a].value2 || 0) - (parsed[b].value2 || 0));

// じこくの ならび。12じかんの とけいで 選択肢が 文字盤の はんぶんより せまい ところに
// かたまって いれば、とけいの まわる 順（11じはん→12じ→12じはん→1じ）。それ いがいは 小さい順
const clockOrder = (parsed) => {
  const indexes = parsed.map((_, i) => i);
  const linear = indexes.slice().sort(byValue(parsed));
  if (parsed.some(p => p.hour > 12)) return linear; // 13じ〜 は 24じかんの よみかた
  const face = i => parsed[i].value % HALF_DAY; // 12じ = 0
  const around = indexes.slice().sort((a, b) => face(a) - face(b));
  let widest = -1;
  let start = 0;
  around.forEach((i, k) => {
    const next = around[(k + 1) % around.length];
    const gap = (face(next) - face(i) + HALF_DAY) % HALF_DAY;
    if (gap > widest) { widest = gap; start = (k + 1) % around.length; }
  });
  return widest > HALF_DAY / 2 ? around.slice(start).concat(around.slice(0, start)) : linear;
};

// 数として 小さい順に ならべた ときの ならび（点検用）。正しく くらべられない ときは null
export const numericOrder = (options) => {
  if (!Array.isArray(options) || options.length < 2) return null;
  const parsed = options.map(parseOption);
  if (parsed.some(p => !p)) return null;
  const kind = parsed[0].kind;
  if (parsed.some(p => p.kind !== kind)) return null;
  const sizes = parsed.map(p => (p.value2 === undefined ? String(p.value) : p.value + '〜' + p.value2));
  if (new Set(sizes).size !== sizes.length) return null; // おなじ 大きさが ある
  if (kind === 'clock') return clockOrder(parsed);
  return parsed.map((_, i) => i).sort(byValue(parsed));
};

// 数として くらべられる 選択肢か どうか（点検用）
export const isNumericOptions = (options) => numericOrder(options) !== null;

// 0〜n-1 を まぜた ならび（フィッシャー–イェーツ）。random は テスト用に さしかえ できる
export const shuffledOrder = (n, random = Math.random) => {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

// 問題1つぶんの 選択肢を 画面用に ならべかえる。もとの q は かえない
export const arrangeOptions = (q, random = Math.random) => {
  const options = q && q.options;
  if (!Array.isArray(options) || options.length < 2) return q;
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= options.length) return q;
  const order = shuffledOrder(options.length, random);
  if (order.every((from, to) => from === to)) return q;
  const pick = list => order.map(i => list[i]);
  const advanced = q.optionsAdvanced;
  return {
    ...q,
    options: pick(options),
    optionsAdvanced: Array.isArray(advanced) && advanced.length === options.length ? pick(advanced) : advanced,
    correct: order.indexOf(q.correct)
  };
};

export const arrangeQuestions = (questions, random = Math.random) =>
  (questions || []).map(q => arrangeOptions(q, random));
