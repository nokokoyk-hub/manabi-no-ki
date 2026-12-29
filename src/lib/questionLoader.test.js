import { getTodayQuestions } from './questionLoader';
import { getRecentQuestionIds, getWeakQuestions } from './storage';

// ミッション：さいきん 出た 問題は、にがてな 問題が ない 回でも 後回しに なる（v1.0.21）
jest.mock('./storage', () => ({ getRecentQuestionIds: jest.fn(), getWeakQuestions: jest.fn() }));
jest.mock('./supabase', () => {
  const data = Array.from({ length: 40 }, (_, i) => ({
    question_id: 'q' + i, subject: i % 2 ? 'さんすう' : 'こくご', grade_level: 2,
    question: 'もんだい', hint: '', options: ['1', '2', '3', '4'], correct: 0
  }));
  const query = { select: () => query, eq: () => query, order: () => Promise.resolve({ data, error: null }) };
  return { supabase: { from: () => query } };
});

test('さいきん 出た 問題は ミッションに 出ない（あたらしい 問題が 足りて いる とき）', async () => {
  const recent = Array.from({ length: 30 }, (_, i) => 'q' + i);
  getRecentQuestionIds.mockResolvedValue(recent);
  getWeakQuestions.mockResolvedValue([]);
  for (let i = 0; i < 20; i++) {
    const ids = (await getTodayQuestions(8, { さんすう: 2, こくご: 2 })).map(q => q.id);
    expect(new Set(ids).size).toBe(8);
    expect(ids.filter(id => recent.includes(id))).toEqual([]);
  }
});

test('あたらしい 問題が 足りない ときは、さいきんの 問題も つかって 8問 そろえる', async () => {
  getRecentQuestionIds.mockResolvedValue(Array.from({ length: 36 }, (_, i) => 'q' + i));
  getWeakQuestions.mockResolvedValue([]);
  expect(await getTodayQuestions(8, { さんすう: 2, こくご: 2 })).toHaveLength(8);
});
