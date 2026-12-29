import { arrangeOptions, arrangeQuestions, isNumericOptions, numericOrder, parseOption, shuffledOrder } from './optionOrder';

// テスト用の きまった 乱数（毎回 おなじ 結果に なる）
const seeded = (seed = 1) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

// 小さい順に ならべた あとの 選択肢（くらべられない ときは null）
const sortedOf = options => {
  const order = numericOrder(options);
  return order && order.map(i => options[i]);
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

test('数の 選択肢も まぜる。どの 問題も こたえの 場所が 4つに ちらばる（v1.0.21）', () => {
  const cases = [
    { options: ['10', '11', '12', '13'], correct: 3 },
    { options: ['1/3', '1/2', '2/3', '3/4'], correct: 0 },
    { options: ['7じ5ふん', '7じ10ぷん', '7じ15ふん', '7じ20ぷん'], optionsAdvanced: ['7時5分', '7時10分', '7時15分', '7時20分'], correct: 1 }
  ];
  const random = seeded(11);
  cases.forEach(q => {
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 4000; i++) {
      const a = arrangeOptions(q, random);
      expect(a.options[a.correct]).toBe(q.options[q.correct]);
      if (q.optionsAdvanced) expect(a.optionsAdvanced[a.correct]).toBe(q.optionsAdvanced[q.correct]);
      counts[a.correct]++;
    }
    counts.forEach(c => {
      expect(c / 4000).toBeGreaterThan(0.2);
      expect(c / 4000).toBeLessThan(0.3);
    });
  });
});

// ここから 下の「小さい順」は 点検用の numericOrder の テスト（画面の ならびでは ない）
test('ふつうの 数の 小さい順（全角・単位・小数・マイナス・はんいも）', () => {
  expect(sortedOf(['13', '3', '12', '11'])).toEqual(['3', '11', '12', '13']);
  expect(sortedOf(['１２', '９', '２０', '１５'])).toEqual(['９', '１２', '１５', '２０']);
  expect(sortedOf(['57〜71', '21〜38', '89〜103', '39〜56'])).toEqual(['21〜38', '39〜56', '57〜71', '89〜103']);
  expect(sortedOf(['8ほん', '10ぽん', '9ほん', '2ほん'])).toEqual(['2ほん', '8ほん', '9ほん', '10ぽん']); // 「ほん・ぽん」は おなじ 単位
  expect(sortedOf(['3.5', '3.8', '3.2', '4.0'])).toEqual(['3.2', '3.5', '3.8', '4.0']);
  expect(sortedOf(['0K', '100K', '-100K', '273K'])).toEqual(['-100K', '0K', '100K', '273K']);
  expect(sortedOf(['75km/h', '50km/h', '65km/h', '60km/h'])).toEqual(['50km/h', '60km/h', '65km/h', '75km/h']);
  expect(sortedOf(['500円', '200円', '750円', '600円'])).toEqual(['200円', '500円', '600円', '750円']);
});

test('じこくは「じ」が おなじでも ふんまで 見て 小さい順', () => {
  // v1.0.19 では 先頭の 数字だけ 見ていたので 7じ5ふん が さいごに なっていた
  expect(sortedOf(['7じ10ぷん', '7じ15ふん', '7じ20ぷん', '7じ5ふん'])).toEqual(['7じ5ふん', '7じ10ぷん', '7じ15ふん', '7じ20ぷん']);
  expect(sortedOf(['10じ', '3じ', '3じはん', '6じ'])).toEqual(['3じ', '3じはん', '6じ', '10じ']);
  expect(sortedOf(['7じ', '7じはん', '8じ', '6じはん'])).toEqual(['6じはん', '7じ', '7じはん', '8じ']);
});

test('12じを またぐ じこくは とけいの まわる 順', () => {
  expect(sortedOf(['11じはん', '12じ', '12じはん', '1じ'])).toEqual(['11じはん', '12じ', '12じはん', '1じ']);
  expect(sortedOf(['12じ', '1じ', '2じ', '3じ'])).toEqual(['12じ', '1じ', '2じ', '3じ']);
  expect(sortedOf(['10じ', '11じ', '12じ', '1じ'])).toEqual(['10じ', '11じ', '12じ', '1じ']);
  expect(sortedOf(['1じ5ふん', '1じ15ふん', '12じ5ふん', '1じ10ぷん'])).toEqual(['12じ5ふん', '1じ5ふん', '1じ10ぷん', '1じ15ふん']);
  expect(sortedOf(['11じ50ぷん', '11じ55ふん', '12じ', '11じ45ふん'])).toEqual(['11じ45ふん', '11じ50ぷん', '11じ55ふん', '12じ']);
  // 文字盤に ひろく ちらばる ときは ふつうの 小さい順（12じは さいご）
  expect(sortedOf(['3じ', '6じ', '9じ', '12じ'])).toEqual(['3じ', '6じ', '9じ', '12じ']);
  expect(sortedOf(['12じ', '9じ', '1じ', '5じ'])).toEqual(['1じ', '5じ', '9じ', '12じ']);
  // 13じ〜 を つかう（24じかんの よみかた）ときは そのまま 小さい順
  expect(sortedOf(['14じ10ぷん', '12じ10ぷん', '13じ20ぷん', '13じ10ぷん'])).toEqual(['12じ10ぷん', '13じ10ぷん', '13じ20ぷん', '14じ10ぷん']);
  expect(sortedOf(['25じ30ぷん', '0じ30ぷん', '1じ30ぷん', '2じ30ぷん'])).toEqual(['0じ30ぷん', '1じ30ぷん', '2じ30ぷん', '25じ30ぷん']);
});

test('じかんの ながさは じかん・ふん・びょうを そろえて くらべる', () => {
  expect(sortedOf(['1じかん', '0じかん45ふん', '1じかん15ふん', '0じかん30ぷん'])).toEqual(['0じかん30ぷん', '0じかん45ふん', '1じかん', '1じかん15ふん']);
  expect(sortedOf(['2じかん55ぷん', '2じかん45ぷん', '3じかん', '2じかん35ぷん'])).toEqual(['2じかん35ぷん', '2じかん45ぷん', '2じかん55ぷん', '3じかん']);
  expect(sortedOf(['1ぷん50びょう', '2ふん15びょう', '2ふん30びょう', '3ぷん'])).toEqual(['1ぷん50びょう', '2ふん15びょう', '2ふん30びょう', '3ぷん']);
  expect(sortedOf(['120ぷん', '30ぷん', '60ぷん', '45ふん'])).toEqual(['30ぷん', '45ふん', '60ぷん', '120ぷん']);
});

test('分数は 大きさで くらべる（1/2 の 書きかたも「2ぶんの1」も）', () => {
  expect(sortedOf(['2/5', '3/5', '5/6', '2/6'])).toEqual(['2/6', '2/5', '3/5', '5/6']);
  expect(sortedOf(['2ぶんの1', '3ぶんの1', '3ぶんの2', '4ぶんの3'])).toEqual(['3ぶんの1', '2ぶんの1', '3ぶんの2', '4ぶんの3']);
  expect(sortedOf(['1', '1/2', '0.3', '3/4'])).toEqual(['0.3', '1/2', '3/4', '1']);
});

test('正しく くらべられない ときは 小さい順を つくらない', () => {
  const shuffleCases = [
    ['1km', '500m', '2km', '800m'],                       // 単位が ちがう
    ['1/4', '2/4', '3/4', '1/2'],                         // おなじ 大きさ（2/4 と 1/2）
    ['4じ70ぷん', '5じ10ぷん', '5じ20ぷん', '5じ5ふん'],     // おなじ じこく（4じ70ぷん = 5じ10ぷん）
    ['1じかん23ぷん', '1じかん33ぷん', '1じかん43ぷん', '93ぷん'], // おなじ ながさ
    ['2にち あと', '1にち まえ', '2にち まえ', '3にち まえ'], // あと・まえ
    ['1:2', '2:3', '4:6', '2:4'],                         // 比
    ['12がつ31にち ごぜん10じ', '12がつ31にち ごご2じ', '1がつ1にち ごご2じ', '12がつ30にち ごぜん10じ'],
    ['1/6', '1/3', '1/0', '2/6'],                         // 0で わる
    ['3じ', '3じかん', '4じ', '5じ'],                      // じこく と ながさが まざる
    ['3', 'わからない'],
    ['ごぜん0じ', 'ごご1じ'],
    ['6.02×10の23じょう', '3.14×10の10じょう']
  ];
  shuffleCases.forEach(options => expect({ options, order: numericOrder(options) }).toEqual({ options, order: null }));
  expect(isNumericOptions(['3', 'わからない'])).toBe(false);
  expect(isNumericOptions(['3', '1', '2'])).toBe(true);
});

test('まぜる 数字の 問題は DBの こたえの 場所が そのまま 出ない', () => {
  // v1.0.19 では こういう 問題が DBの ならび（こたえ 2ばんめ）の まま 出ていた
  const q = { options: ['1にち あと', '2にち あと', '3にち あと', '2にち まえ'], correct: 1 };
  const random = seeded(9);
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 4000; i++) {
    const a = arrangeOptions(q, random);
    expect(a.options[a.correct]).toBe('2にち あと');
    counts[a.correct]++;
  }
  counts.forEach(c => expect(c / 4000).toBeGreaterThan(0.2));
});

test('選択肢の よみとり', () => {
  expect(parseOption('−2')).toEqual({ kind: 'num:', value: -2 });
  expect(parseOption('０．５L')).toEqual({ kind: 'num:L', value: 0.5 });
  expect(parseOption('3じはん')).toMatchObject({ kind: 'clock', value: 210 });
  expect(parseOption('3じ 15ふん')).toMatchObject({ kind: 'clock', value: 195 });
  expect(parseOption('1じかん30ぷん')).toEqual({ kind: 'time', value: 5400 });
  expect(parseOption('3ぶんの2').value).toBeCloseTo(2 / 3);
  expect(parseOption('21〜38')).toEqual({ kind: 'range:', value: 21, value2: 38 });
  expect(parseOption('やく100')).toBeNull();
  expect(parseOption('1/0')).toBeNull();
  expect(parseOption(null)).toBeNull();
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

test('漢字モードの 選択肢も おなじ ならびに なる（数が ちがう ときは そのまま）', () => {
  const clock = arrangeOptions({
    options: ['7じ10ぷん', '7じ15ふん', '7じ20ぷん', '7じ5ふん'],
    optionsAdvanced: ['7時10分', '7時15分', '7時20分', '7時5分'],
    correct: 3
  }, () => 0);
  expect(clock.options).not.toEqual(['7じ10ぷん', '7じ15ふん', '7じ20ぷん', '7じ5ふん']);
  expect(clock.optionsAdvanced).toEqual(clock.options.map(o => o.replace('じ', '時').replace(/[ふぷ]ん/, '分')));
  expect(clock.optionsAdvanced[clock.correct]).toBe('7時5分');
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
