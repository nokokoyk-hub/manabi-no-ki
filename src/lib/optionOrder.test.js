import { arrangeOptions, arrangeQuestions, ascendingOrder, isNumericOptions, leadingNumber, shuffledOrder } from './optionOrder';

// テスト用の きまった 乱数（毎回 おなじ 結果に なる）
const seeded = (seed = 1) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test('ことばの 選択肢は まぜても、こたえの 文字と 漢字モードの ならびが ずれない', () => {
  const q = {
    id: 'd1',
    options: ['わらう', 'こえを かける', 'にげる', 'しらんぷり'],
    optionsAdvanced: ['笑う', '声を かける', '逃げる', '知らんぷり'],
    correct: 1
  };
  const random = seeded(7);
  for (let i = 0; i < 50; i++) {
    const a = arrangeOptions(q, random);
    expect([...a.options].sort()).toEqual([...q.options].sort());
    expect(a.options[a.correct]).toBe('こえを かける');
    expect(a.optionsAdvanced[a.correct]).toBe('声を かける');
    a.options.forEach((o, k) => expect(a.optionsAdvanced[k]).toBe(q.optionsAdvanced[q.options.indexOf(o)]));
  }
  expect(q.options[1]).toBe('こえを かける'); // もとの データは かわらない
});

test('まぜると こたえの ばしょが 4つに ちらばる（2ばんめに かたよらない）', () => {
  const q = { options: ['a', 'b', 'c', 'd'], correct: 1 };
  const random = seeded(42);
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) counts[arrangeOptions(q, random).correct]++;
  counts.forEach(c => {
    expect(c / 4000).toBeGreaterThan(0.2);
    expect(c / 4000).toBeLessThan(0.3);
  });
});

test('数字の 選択肢は まぜずに 小さい順（全角・とけい・はんいも）', () => {
  expect(arrangeOptions({ options: ['13', '3', '12', '11'], correct: 0 })).toMatchObject({ options: ['3', '11', '12', '13'], correct: 3 });
  expect(arrangeOptions({ options: ['10じ', '3じ', '3じはん', '6じ'], correct: 2 })).toMatchObject({ options: ['3じ', '3じはん', '6じ', '10じ'], correct: 1 });
  expect(arrangeOptions({ options: ['１２', '９', '２０', '１５'], correct: 3 })).toMatchObject({ options: ['９', '１２', '１５', '２０'], correct: 2 });
  expect(arrangeOptions({ options: ['57〜71', '21〜38', '89〜103', '39〜56'], correct: 0 })).toMatchObject({ options: ['21〜38', '39〜56', '57〜71', '89〜103'], correct: 2 });
  const sorted = { options: ['1', '2', '3', '4'], correct: 2 };
  expect(arrangeOptions(sorted, () => 0)).toBe(sorted); // もう 小さい順なら そのまま
});

test('数字と ことばが まざっている ときは ことばとして まぜる', () => {
  expect(isNumericOptions(['3', 'わからない'])).toBe(false);
  expect(isNumericOptions(['ごぜん0じ', 'ごご1じ'])).toBe(false);
  expect(leadingNumber('−2')).toBe(-2);
  expect(leadingNumber('0.5L')).toBe(0.5);
  expect(leadingNumber('やく100')).toBeNull();
  expect(ascendingOrder(['3', '1', '2'])).toEqual([1, 2, 0]);
});

test('おかしな データの 問題は さわらない', () => {
  const broken = [
    { options: ['a', 'b'], correct: 5 },
    { options: ['a', 'b'], correct: -1 },
    { options: ['a', 'b'] },
    { options: ['a'], correct: 0 },
    { options: null, correct: 0 }
  ];
  broken.forEach(q => expect(arrangeOptions(q, () => 0)).toBe(q));
  expect(arrangeQuestions(null)).toEqual([]);
  expect(arrangeOptions(undefined)).toBeUndefined();
});

test('漢字モードの 選択肢の 数が ちがう ときは 漢字の ほうは そのまま', () => {
  const q = { options: ['a', 'b', 'c'], optionsAdvanced: ['A', 'B'], correct: 0 };
  const a = arrangeOptions(q, () => 0);
  expect(a.options[a.correct]).toBe('a');
  expect(a.optionsAdvanced).toBe(q.optionsAdvanced);
});

test('まぜかたは どの ならびも でる（フィッシャー–イェーツ）', () => {
  const seen = new Set();
  const random = seeded(3);
  for (let i = 0; i < 2000; i++) seen.add(shuffledOrder(3, random).join(''));
  expect(seen.size).toBe(6);
  expect(shuffledOrder(4, () => 0.99999)).toEqual([0, 1, 2, 3]);
});
