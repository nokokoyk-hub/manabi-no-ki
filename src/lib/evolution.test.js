// 🌟 がんばり進化（2026-12）のテスト
// - ガチャから進化キャラが出ないこと
// - 進化の回数が保存・合体で消えないこと（読み込み時に未知の項目を捨てていた落とし穴の再発防止）
// - 進化しても「しゅうかく回数」は増えないこと
jest.mock('./supabase', () => ({ supabase: null }));
jest.mock('./storage', () => ({ getCurrentUserId: () => null }));

const loadModules = () => {
  let gacha, fc;
  jest.isolateModules(() => {
    gacha = require('./gachaData');
    fc = require('./fruitCollection');
  });
  return { gacha, fc };
};

const seed = (collection) => localStorage.setItem('manabi_fruit_collection', JSON.stringify(collection));
const stored = () => JSON.parse(localStorage.getItem('manabi_fruit_collection'));

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test('進化キャラは6体で、元キャラとの組み合わせが正しい', () => {
  const { gacha } = loadModules();
  expect(gacha.EVOLUTIONS).toEqual({
    momopi: 'lunapi',
    himenya: 'cosmonya',
    pokke: 'hoshipokke',
    raidora: 'momodora',
    guardian: 'biricabuto',
    nijipiyo: 'fuwakujira',
  });
  expect(gacha.TOTAL_FRUITS).toBe(49);
  Object.values(gacha.EVOLUTIONS).forEach((id) => {
    const f = gacha.getFruitById(id);
    expect(f.type).toBe('character');
    expect(f.rarity).toBe(gacha.RARITY.SUPER_LEGEND);
    expect(gacha.isGachaCharacter(id)).toBe(true);
  });
});

test('ガチャからスーパーレジェンド（進化キャラ）は絶対に出ない', () => {
  const { gacha } = loadModules();
  const seen = new Set();
  const spy = jest.spyOn(Math, 'random');
  for (let i = 0; i < 2000; i++) {
    const r1 = i / 2000;
    const r2 = (i * 7919 % 2000) / 2000;
    spy.mockReturnValueOnce(r1).mockReturnValueOnce(r2);
    const got = gacha.rollGacha();
    expect(got.rarity).not.toBe(gacha.RARITY.SUPER_LEGEND);
    expect(got.evolvesFrom).toBeUndefined();
    seen.add(got.rarity);
  }
  // 端の値（ほぼ1.0）でも4レアのどれかに収まる
  spy.mockReturnValueOnce(0.9999999).mockReturnValueOnce(0.5);
  expect(gacha.GACHA_RARITIES).toContain(gacha.rollGacha().rarity);
  expect([...seen].sort()).toEqual([...gacha.GACHA_RARITIES].sort());
});

test('元キャラを持っていない・進化できないキャラは数えない', () => {
  seed({ items: { apple: { count: 1 } }, totalHarvests: 1, lastHarvestAt: null });
  const { fc } = loadModules();
  expect(fc.recordEvolutionMission('momopi')).toBeNull(); // 未入手
  expect(fc.recordEvolutionMission('mame')).toBeNull(); // 進化しないキャラ
  expect(fc.recordEvolutionMission('lunapi')).toBeNull(); // 進化後のキャラ
  expect(stored().evolution).toBeUndefined(); // 保存も起きない
});

test('7回目で進化し、収穫回数は増えず、進化後はもう数えない', () => {
  seed({ items: { momopi: { count: 1, firstGotAt: '2026-11-01T00:00:00.000Z' } }, totalHarvests: 5, lastHarvestAt: null });
  const { fc, gacha } = loadModules();
  for (let i = 1; i < gacha.EVOLUTION_MISSIONS; i++) {
    const r = fc.recordEvolutionMission('momopi');
    expect(r.count).toBe(i);
    expect(r.evolvedId).toBeNull();
  }
  expect(stored().evolution).toEqual({ momopi: 6 });
  const last = fc.recordEvolutionMission('momopi');
  expect(last.count).toBe(7);
  expect(last.evolvedId).toBe('lunapi');
  expect(stored().items.lunapi).toMatchObject({ count: 1, evolved: true });
  expect(stored().items.momopi.count).toBe(1); // 元の子は残る
  expect(stored().totalHarvests).toBe(5); // 進化は収穫ではない
  expect(fc.recordEvolutionMission('momopi')).toBeNull();
});

test('進化の回数は読み込み直しても消えない', () => {
  seed({ items: { pokke: { count: 2 } }, totalHarvests: 2, lastHarvestAt: null, evolution: { pokke: 4 } });
  const { fc } = loadModules();
  const c = fc.loadFruitCollection();
  expect(fc.getEvolutionCount(c, 'pokke')).toBe(4);
  expect(fc.getEvolutionCount(c, 'momopi')).toBe(0);
});

test('2台のデータを合わせる時は、元キャラごとに多い方の回数を残す', async () => {
  seed({ items: { pokke: { count: 1 }, momopi: { count: 1 } }, totalHarvests: 3, lastHarvestAt: null, evolution: { pokke: 5, momopi: 1 } });
  const cloud = { items: { pokke: { count: 2 } }, totalHarvests: 4, lastHarvestAt: null, evolution: { pokke: 2, raidora: 3 } };
  let fc;
  jest.isolateModules(() => {
    jest.doMock('./supabase', () => ({
      supabase: {
        from: () => ({
          select: () => ({ eq: () => ({ single: async () => ({ data: { fruit_collection: cloud }, error: null }) }) }),
          update: () => ({ eq: async () => ({ error: null }) }),
        }),
      },
    }));
    jest.doMock('./storage', () => ({ getCurrentUserId: () => 'user-1' }));
    fc = require('./fruitCollection');
  });
  const merged = await fc.initFruitCollection('user-1');
  expect(merged.evolution).toEqual({ pokke: 5, momopi: 1, raidora: 3 });
  expect(stored().evolution).toEqual({ pokke: 5, momopi: 1, raidora: 3 });
});

test('図鑑の種類数は知らないIDを数えない（古い版に戻した時のずれ防止）', () => {
  const { fc } = loadModules();
  expect(fc.getCollectedCount({ items: { apple: {}, lunapi: {}, unknown_future_item: {} } })).toBe(2);
});
