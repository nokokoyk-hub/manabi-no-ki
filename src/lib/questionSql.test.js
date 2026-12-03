// ============================================
// 🧪 問題を いれる SQL（docs/sql/*.sql）の 自動チェック（2026-12-03）
//
// docs/sql に ある「insert into public.questions … values」の 行を ぜんぶ よんで しらべる。
// あたらしい SQLファイルを docs/sql に おけば、何も しなくても この チェックが かかる。
//
// しらべること：
//   1. こたえの ばんごうが 選択肢の はんいに あるか、選択肢が 4つとも ちがうか
//   2. こたえの 場所の かたより（2026-12-03 に「こたえは 2ばんめ」に かたよっていたため）
//      - 数として くらべられる 選択肢（optionOrder.js の isNumericOptions）… アプリは 小さい順に ならべる。
//        まちがいの 数の えらびかたで こたえが まんなかに かたよりやすいので、8問 以上 あれば
//        4つの 場所を ぜんぶ つかい、1つの 場所が 半分を こえない ように する
//      - それ いがい（ことば・単位が ちがう・おなじ 大きさが ある など）… アプリが 出題ごとに まぜるが、
//        DBの データも 1つの 場所が 6わりを こえない ように する
// ============================================
import fs from 'fs';
import path from 'path';
import { arrangeOptions, isNumericOptions } from './optionOrder';

const SQL_DIR = path.join(__dirname, '../../docs/sql');
// options, options_advanced（または null）, correct の ならびを よみとる
const ROW = /'(\[[^']*\])'::jsonb, (?:'\[[^']*\]'::jsonb|null), (\d+), '/;

const readRows = () => fs.readdirSync(SQL_DIR).filter(f => f.endsWith('.sql')).flatMap(file => {
  const sql = fs.readFileSync(path.join(SQL_DIR, file), 'utf8');
  if (!/insert into public\.questions/i.test(sql)) return [];
  return sql.split('\n').filter(line => line.startsWith("  ('")).map(line => {
    const m = line.match(ROW);
    return { file, id: line.match(/^ {2}\('([^']+)'/)[1], options: m && JSON.parse(m[1]), correct: m && Number(m[2]) };
  });
});

const rows = readRows();

test('問題の SQLが よみとれて、こたえの ばんごうと 選択肢が ただしい', () => {
  expect(rows.length).toBeGreaterThan(0);
  rows.forEach(r => {
    expect({ id: r.id, ok: !!r.options }).toEqual({ id: r.id, ok: true });
    expect(r.options).toHaveLength(4);
    expect(new Set(r.options).size).toBe(4);
    expect(Number.isInteger(r.correct) && r.correct >= 0 && r.correct < r.options.length).toBe(true);
  });
});

test('こたえの 場所が かたよっていない（ファイルごと）', () => {
  const byFile = {};
  rows.forEach(r => {
    const kind = isNumericOptions(r.options) ? 'numeric' : 'text';
    // 数字は アプリで 小さい順に ならぶので、ならんだ あとの 場所で しらべる
    const shown = kind === 'numeric' ? arrangeOptions(r).correct : r.correct;
    ((byFile[r.file] ||= {})[kind] ||= []).push(shown);
  });
  Object.entries(byFile).forEach(([file, kinds]) => Object.entries(kinds).forEach(([kind, positions]) => {
    if (positions.length < 8) return;
    const counts = [0, 1, 2, 3].map(p => positions.filter(x => x === p).length);
    const share = Math.max(...counts) / positions.length;
    const report = { file, kind, counts };
    if (kind === 'numeric') {
      expect({ ...report, allUsed: counts.every(c => c > 0) }).toEqual({ ...report, allUsed: true });
      expect({ ...report, tooMany: share > 0.5 }).toEqual({ ...report, tooMany: false });
    } else {
      expect({ ...report, tooMany: share > 0.6 }).toEqual({ ...report, tooMany: false });
    }
  }));
});
