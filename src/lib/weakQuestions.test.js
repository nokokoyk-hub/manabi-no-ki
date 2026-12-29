import { summarizeWeak } from './weakQuestions';

// ふるい 順に 書いて、あたらしい 順に して わたす（o = 正解、x = まちがい）
const history = (id, marks) => [...marks].reverse().map(m => ({ question_id: id, is_correct: m === 'o' }));
const ids = rows => summarizeWeak(rows).map(w => w.question_id);

test('つづけて 2回 正解したら「にがて」から 卒業する', () => {
  expect(ids(history('a', 'x'))).toEqual(['a']);
  expect(ids(history('a', 'xo'))).toEqual(['a']);
  expect(ids(history('a', 'xoo'))).toEqual([]);
  expect(ids(history('a', 'xxxoo'))).toEqual([]);
});

test('卒業した あとに また まちがえたら もどる', () => {
  expect(ids(history('a', 'xoox'))).toEqual(['a']);
  expect(ids(history('a', 'oooox'))).toEqual(['a']);
  expect(ids(history('a', 'xoxo'))).toEqual(['a']);
});

test('ぜんぶ 正解は 入らない。まちがいの わりあいが 高い 順で、かずの 上限も まもる', () => {
  const rows = [...history('ok', 'oo'), ...history('half', 'ox'), ...history('all', 'xx')];
  expect(summarizeWeak(rows)).toEqual([
    { question_id: 'all', wrong_count: 2, total_count: 2, wrong_rate: 1 },
    { question_id: 'half', wrong_count: 1, total_count: 2, wrong_rate: 0.5 }
  ]);
  expect(summarizeWeak(rows, 1)).toHaveLength(1);
  expect(summarizeWeak(null)).toEqual([]);
});
