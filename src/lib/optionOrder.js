// ============================================
// 🔀 optionOrder.js - 選択肢の ならびを きめる（2026-12-03 / v1.0.19）
//
// なぜ：DBの問題は こたえが 2ばんめに かたよっていた（どうとく 120問中107問、全体でも約半分）。
//       「とりあえず 2ばん」で あたって しまわないように、出題するたびに ならびを まぜる。
//
// きまり：
//   - ことばの 選択肢 … 出題ごとに ランダムに まぜる（こたえの ばんごうも いっしょに つけかえる）
//   - 数字で はじまる 選択肢（さんすう・とけい・10のわく など）… まぜずに「小さい順」に そろえる
//     （数の ならびが わかりやすい ように、わざと 小さい順に している）
//   - 漢字モードの 選択肢（optionsAdvanced）も おなじ ならびに する
//   - データが おかしい 問題（こたえの ばんごうが はんいがい など）は さわらない
//
// DBの データは かえない。画面に 出す 直前だけ ならべかえる。
// 学習の 記録は「あってた／まちがえた」だけなので、ならびを かえても 記録には えいきょう しない。
// ============================================

const LEADING_NUMBER = /^\s*([-−]?)([0-9０-９]+(?:[.．][0-9０-９]+)?)/;
const toHalfWidth = s => s.replace(/[０-９．]/g, ch => ch === '．' ? '.' : String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));

// 先頭の 数字を よみとる（"3じ15ふん" → 3, "21〜38" → 21, "−2" → -2）。数字で はじまらなければ null
export const leadingNumber = (option) => {
  const m = String(option ?? '').match(LEADING_NUMBER);
  if (!m) return null;
  const n = Number(toHalfWidth(m[2]));
  return m[1] ? -n : n;
};

// すべての 選択肢が 数字で はじまる ときは「小さい順」に ならべる 問題として あつかう
export const isNumericOptions = (options) =>
  Array.isArray(options) && options.length > 0 && options.every(o => leadingNumber(o) !== null);

// 0〜n-1 を まぜた ならび（フィッシャー–イェーツ）。random は テスト用に さしかえ できる
export const shuffledOrder = (n, random = Math.random) => {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

// 数字の 選択肢を 小さい順に ならべる ならび（おなじ 数どうしは もとの じゅんばんの まま）
export const ascendingOrder = (options) =>
  options.map((o, i) => [leadingNumber(o), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => i);

// 問題1つぶんの 選択肢を 画面用に ならべかえる。もとの q は かえない
export const arrangeOptions = (q, random = Math.random) => {
  const options = q?.options;
  if (!Array.isArray(options) || options.length < 2) return q;
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= options.length) return q;
  const order = isNumericOptions(options) ? ascendingOrder(options) : shuffledOrder(options.length, random);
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
