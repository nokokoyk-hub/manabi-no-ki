import React, { act } from 'react';
import fs from 'fs';
import path from 'path';
import { createRoot } from 'react-dom/client';
import TenFrame, { isValidTenFrame, splitForTen } from './TenFrame';

let host, root;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});
const render = async props => act(async () => root.render(<TenFrame {...props} />));
const count = (sel, frame = 0) => host.querySelectorAll('.tf-frame')[frame].querySelectorAll(sel).length;

test('8 + 5 は、さいしょは 8こ と 5こ の ●だけ', async () => {
  await render({ visual: { kind: 'tenframe', a: 8, b: 5 } });
  expect(count('.is-dot', 0)).toBe(8);
  expect(count('.is-empty', 0)).toBe(2);
  expect(count('.is-dot', 1)).toBe(5);
  expect(host.querySelector('.tf-steps')).toBeNull();
});

test('ヒントで 2こ が うつって 10に なり、5 を 2と3 に わける。こたえは こたえた後だけ', async () => {
  await render({ visual: { kind: 'tenframe', a: 8, b: 5 }, showSteps: true });
  expect(count('.is-dot', 0) + count('.is-moved', 0)).toBe(10);
  expect(count('.is-moved', 0)).toBe(2);
  expect(count('.is-dot', 1)).toBe(3);
  expect(count('.is-ghost', 1)).toBe(2);
  const steps = [...host.querySelectorAll('.tf-steps li')].map(li => li.textContent);
  expect(steps).toEqual(['8は あと 2で 10', '5を 2と 3に わける', '10と 3で ？']);
  expect(host.querySelector('.tf-cherry').textContent).toBe('523');
  await render({ visual: { kind: 'tenframe', a: 8, b: 5 }, showSteps: true, showAnswer: true, kanji: true });
  expect(host.querySelectorAll('.tf-steps li')[1].textContent).toBe('5を 2と 3に 分ける');
  expect(host.querySelectorAll('.tf-steps li')[2].textContent).toBe('10と 3で 13');
});

test('10づくりは あいている ところが ひかり、こたえた後に かずが でる', async () => {
  await render({ visual: { kind: 'tenframe', mode: 'make10', a: 7 }, showSteps: true });
  expect(count('.is-glow', 0)).toBe(3);
  expect(host.textContent).toContain('7と ？で 10');
  await render({ visual: { kind: 'tenframe', mode: 'make10', a: 7 }, showSteps: true, showAnswer: true });
  expect(host.textContent).toContain('7と 3で 10');
});

test('「あたまで チャレンジ」は ヒントを ひらくまで わくを 出さない', async () => {
  await render({ visual: { kind: 'tenframe', a: 9, b: 6, show: 'hint' } });
  expect(host.querySelector('.ten-frame')).toBeNull();
  await render({ visual: { kind: 'tenframe', a: 9, b: 6, show: 'hint' }, showSteps: true });
  expect(host.querySelector('.ten-frame')).not.toBeNull();
});

test('おかしなデータでは 何も 出さない', async () => {
  for (const visual of [null, { kind: 'week' }, { kind: 'tenframe', a: 3, b: 4 }, { kind: 'tenframe', a: 10, b: 5 }, { kind: 'tenframe', a: 8 }, { kind: 'tenframe', mode: 'make10', a: 0 }]) {
    expect(isValidTenFrame(visual)).toBe(false);
    await render({ visual, showSteps: true });
    expect(host.querySelector('.ten-frame')).toBeNull();
  }
});

test('追加する くりあがりの問題は、絵のデータと こたえが すべて あっている', () => {
  const sql = fs.readFileSync(path.join(__dirname, '../../docs/sql/2026-12-03_kuriagari_questions.sql'), 'utf8');
  const rows = sql.split('\n').filter(l => /^ {2}\('(ten|kuri)-l1-/.test(l));
  expect(rows).toHaveLength(31);
  rows.forEach(row => {
    const [options, visual] = [...row.matchAll(/'(\[[^']*\]|\{[^']*\})'::jsonb/g)].map(m => JSON.parse(m[1]));
    const correct = Number(row.match(/::jsonb, null, (\d), '/)[1]);
    expect(isValidTenFrame(visual)).toBe(true);
    const answer = visual.mode === 'make10' ? 10 - visual.a : splitForTen(visual.a, visual.b).sum;
    expect(Number(options[correct])).toBe(answer);
    expect(new Set(options).size).toBe(4);
    expect(options.map(Number)).toEqual([...options.map(Number)].sort((x, y) => x - y));
  });
  const updates = sql.split('\n').filter(l => l.startsWith('update public.questions set visual'));
  expect(updates).toHaveLength(10);
  updates.forEach(u => expect(isValidTenFrame(JSON.parse(u.match(/'(\{[^']*\})'::jsonb/)[1]))).toBe(true));
});
