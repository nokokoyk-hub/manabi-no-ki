// ============================================
// 💪 weakQuestions.js - 「にがて」な 問題を えらぶ（2026-12-29 / v1.0.21）
//
// なぜ：まえは 1回でも まちがえた 問題が、そのあと 何回 正解しても 30日間「にがて」の ままで、
//       おなじ 問題ばかり 出て、こたえを おぼえて しまって いた。
// きまり：さいきんの 2回を つづけて 正解した 問題は「にがて」から 卒業する。
//         そのあと また まちがえたら、「にがて」に もどる。
// ============================================

export const GRADUATE_STREAK = 2;

// rows: [{ question_id, is_correct }] を「あたらしい 順」で わたす
export const summarizeWeak = (rows, limit = 20) => {
  const stats = {};
  (rows || []).forEach(({ question_id, is_correct }) => {
    const s = (stats[question_id] ||= { question_id, wrong_count: 0, total_count: 0, streak: 0 });
    s.total_count += 1;
    if (!is_correct) s.wrong_count += 1;
    else if (s.wrong_count === 0) s.streak += 1; // いちばん あたらしい まちがいより あとの 正解
  });
  return Object.values(stats)
    .filter(s => s.wrong_count > 0 && s.streak < GRADUATE_STREAK)
    .map(({ streak, ...s }) => ({ ...s, wrong_rate: s.wrong_count / s.total_count }))
    .sort((a, b) => b.wrong_rate - a.wrong_rate || b.wrong_count - a.wrong_count)
    .slice(0, limit);
};
