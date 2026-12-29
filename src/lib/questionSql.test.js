// ============================================
// 🧪 問題を いれる SQL（docs/sql/*.sql）の 自動チェック（2026-12-03）
//
// docs/sql に ある「insert into public.questions … values」の 行を ぜんぶ よんで しらべる。
// あたらしい SQLファイルを docs/sql に おけば、何も しなくても この チェックが かかる。
// まちがいの 選択肢を 作りなおす「update public.questions … from (values …)」の ファイル
// （2026-12-03_distractors_lv1-2.sql の 形）も よむ。こたえの 文字が かわって いないかも しらべる。
//
// しらべること：
//   1. こたえの ばんごうが 選択肢の はんいに あるか、選択肢が 4つとも ちがうか
//   2. こたえの 場所の かたより（2026-12-03 に「こたえは 2ばんめ」に かたよっていたため）
//      - 数として くらべられる 選択肢（optionOrder.js の isNumericOptions）… 小さい順に ならべて しらべる。
//        まちがいの 数の えらびかたで こたえが まんなかに かたよりやすいので、8問 以上 あれば
//        4つの 場所を ぜんぶ つかい、1つの 場所が 半分を こえない ように する
//      - それ いがい（ことば・単位が ちがう・おなじ 大きさが ある など）… アプリが 出題ごとに まぜるが、
//        DBの データも 1つの 場所が 6わりを こえない ように する
// ============================================
import fs from 'fs';
import path from 'path';
import { isNumericOptions, numericOrder, parseOption } from './optionOrder';

const SQL_DIR = path.join(__dirname, '../../docs/sql');
// options, options_advanced（または null）, correct の ならびを よみとる
const ROW = /'(\[[^']*\])'::jsonb, (?:'\[[^']*\]'::jsonb|null), (\d+), '/;

// update の 行：(question_id, answer, options, options_advanced, correct, old_options)
const UPDATE_ROW = /^ {2}\('([^']+)', '([^']*)', '(\[[^']*\])'::jsonb, (?:'(\[[^']*\])'::jsonb|null), (\d+), '(\[[^']*\])'::jsonb\),?$/;

const sqlFiles = () => fs.readdirSync(SQL_DIR).filter(f => f.endsWith('.sql'))
  .map(file => ({ file, sql: fs.readFileSync(path.join(SQL_DIR, file), 'utf8') }));

const readRows = () => sqlFiles().flatMap(({ file, sql }) => {
  if (!/insert into public\.questions/i.test(sql)) return [];
  return sql.split('\n').filter(line => line.startsWith("  ('")).map(line => {
    const m = line.match(ROW);
    return { file, id: line.match(/^ {2}\('([^']+)'/)[1], options: m && JSON.parse(m[1]), correct: m && Number(m[2]) };
  });
});

const readUpdates = () => sqlFiles().flatMap(({ file, sql }) => {
  if (!/update public\.questions/i.test(sql) || !/old_options/.test(sql)) return [];
  return sql.split('\n').filter(line => line.startsWith("  ('")).map(line => {
    const m = line.match(UPDATE_ROW);
    return m
      ? { file, id: m[1], answer: m[2], options: JSON.parse(m[3]), advanced: m[4] ? JSON.parse(m[4]) : null, correct: Number(m[5]), old: JSON.parse(m[6]) }
      : { file, id: line.slice(0, 40), options: null };
  });
});

const updates = readUpdates();
const rows = readRows().concat(updates);

test('まちがいを 作りなおす SQLは、こたえの 文字を かえず、漢字版も そろっている', () => {
  expect(updates.length).toBeGreaterThan(0);
  updates.forEach(u => {
    const report = { id: u.id };
    expect({ ...report, parsed: !!u.options }).toEqual({ ...report, parsed: true });
    expect({ ...report, answer: u.options[u.correct] }).toEqual({ ...report, answer: u.answer });
    expect({ ...report, wasAnswer: u.old.includes(u.answer) }).toEqual({ ...report, wasAnswer: true });
    expect({ ...report, sortable: isNumericOptions(u.options) }).toEqual({ ...report, sortable: true });
    // DBの ならびは 小さい順に して ある（画面では v1.0.21 から まぜて 出す）
    expect({ ...report, order: numericOrder(u.options) }).toEqual({ ...report, order: [0, 1, 2, 3] });
    if (u.advanced) expect({ ...report, advanced: u.advanced.length }).toEqual({ ...report, advanced: u.options.length });
  });
  expect(new Set(updates.map(u => u.id)).size).toBe(updates.length);
});

// jsonb_to_recordset($fix$[ … ]$fix$) の 形の なおし（2026-12-29_fix_double_answers.sql）
const fixes = sqlFiles().flatMap(({ file, sql }) => {
  const m = sql.match(/\$fix\$([\s\S]*?)\$fix\$/);
  return m ? JSON.parse(m[1]).map(r => ({ file, ...r })) : [];
});

// 正しく こたえても ×に ならない ように：こたえと おなじ 大きさの 選択肢が ほかに ないか
test('こたえと おなじ 大きさの 選択肢が ほかに ない', () => {
  const size = o => { const p = parseOption(o); return p && [p.kind, p.value, p.value2].join('|'); };
  expect(size('6/4')).toBe(size('3/2'));
  expect(size('93ぷん')).toBe(size('1じかん33ぷん'));
  rows.concat(fixes).forEach(r => {
    const answer = size(r.options[r.correct]);
    const same = answer ? r.options.filter((o, i) => i !== r.correct && size(o) === answer) : [];
    expect({ id: r.id, same }).toEqual({ id: r.id, same: [] });
  });
});

test('まるごと なおす SQLは、選択肢 4つ・漢字版も おなじ ならび', () => {
  expect(fixes.length).toBeGreaterThan(0);
  expect(new Set(fixes.map(r => r.id)).size).toBe(fixes.length);
  const marks = o => o.replace(/[^0-9A-Za-z/.]/g, '');
  fixes.forEach(r => {
    [r.options, r.options_advanced].filter(Boolean).forEach(list => {
      expect(list).toHaveLength(4);
      expect(new Set(list).size).toBe(4);
    });
    expect(r.options[r.correct]).toBeTruthy();
    if (r.options_advanced) expect({ id: r.id, m: r.options_advanced.map(marks) }).toEqual({ id: r.id, m: r.options.map(marks) });
  });
});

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
    // 数字は 小さい順に ならべた ときの 場所で しらべる（画面では まぜるが、「まんなかの 数が こたえ」の クセを ふせぐ）
    const shown = kind === 'numeric' ? numericOrder(r.options).indexOf(r.correct) : r.correct;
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
