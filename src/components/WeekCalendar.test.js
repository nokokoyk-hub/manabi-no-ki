import React, { act } from 'react';
import fs from 'fs';
import path from 'path';
import { createRoot } from 'react-dom/client';
import WeekCalendar, { getCalendarLayout, isValidWeekVisual } from './WeekCalendar';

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
const render = async props => act(async () => root.render(<WeekCalendar {...props} />));
const cells = () => [...host.querySelectorAll('.wc-cell')];

test('まだヒントを見ていない時は、スタートだけ光ってステップは出ない', async () => {
  await render({ visual: { kind: 'week', start: 1, offset: 3, startLabel: 'きょう' } });
  expect(cells()).toHaveLength(14);
  expect(host.querySelector('.is-start b').textContent).toBe('げつ');
  expect(host.querySelector('.wc-start').textContent).toBe('きょう');
  expect(host.querySelectorAll('.is-step')).toHaveLength(0);
  expect(host.querySelector('.is-goal')).toBeNull();
});

test('ヒントで 1・2・3 と進み、こたえた後はゴールに⭐', async () => {
  await render({ visual: { kind: 'week', start: 1, offset: 3 }, showSteps: true });
  expect([...host.querySelectorAll('.is-step b')].map(b => b.textContent)).toEqual(['か', 'すい', 'もく']);
  expect([...host.querySelectorAll('.wc-hop')].map(i => i.textContent)).toEqual(['1', '2', '3']);
  await render({ visual: { kind: 'week', start: 1, offset: 3 }, showSteps: true, showAnswer: true });
  expect(host.querySelector('.is-goal b').textContent).toBe('もく');
  expect(host.querySelector('.is-goal .wc-hop').textContent).toBe('⭐');
});

test('どようびを こえると 2しゅうめに つづき、まえに もどる問題は 1しゅうめへ', async () => {
  await render({ visual: { kind: 'week', start: 5, offset: 3 }, showSteps: true, showAnswer: true });
  expect(cells().indexOf(host.querySelector('.is-goal'))).toBe(8); // 2しゅうめの げつ
  expect(host.querySelector('.is-goal b').textContent).toBe('げつ');
  await render({ visual: { kind: 'week', start: 2, offset: -3 }, showSteps: true, showAnswer: true });
  expect(cells().indexOf(host.querySelector('.is-start'))).toBe(9); // 2しゅうめの か
  expect(host.querySelector('.is-goal b').textContent).toBe('ど');
  expect(host.querySelector('figcaption').textContent).toContain('もどって');
});

test('漢字モードでは曜日を漢字で出す', async () => {
  await render({ visual: { kind: 'week', start: 0, offset: 1 }, kanji: true });
  expect(host.querySelector('.is-start b').textContent).toBe('日');
  expect(host.querySelector('figure').getAttribute('aria-label')).toContain('日曜日');
});

test('おかしなデータでは何も出さない（画面をこわさない）', async () => {
  for (const visual of [null, { kind: 'clock' }, { kind: 'week', start: 7, offset: 1 }, { kind: 'week', start: 6, offset: 9 }, { kind: 'week', start: 0, offset: -8 }, { kind: 'week', start: '1', offset: 2 }]) {
    expect(isValidWeekVisual(visual)).toBe(false);
    await render({ visual });
    expect(host.querySelector('.week-calendar')).toBeNull();
  }
});

test('追加する曜日の問題20問は、絵のデータも答えもすべて正しい', () => {
  const sql = fs.readFileSync(path.join(__dirname, '../../docs/sql/2026-12-03_youbi_questions.sql'), 'utf8');
  const H = ['にちようび', 'げつようび', 'かようび', 'すいようび', 'もくようび', 'きんようび', 'どようび'];
  const rows = sql.split('\n').filter(l => l.startsWith("  ('youbi-"));
  expect(rows).toHaveLength(20);
  rows.forEach(row => {
    const jsons = [...row.matchAll(/'(\[[^']*\]|\{[^']*\})'::jsonb/g)].map(m => JSON.parse(m[1]));
    const [options, , visual] = jsons;
    const correct = Number(row.match(/::jsonb, (\d), '/)[1]);
    expect(isValidWeekVisual(visual)).toBe(true);
    const { to } = getCalendarLayout(visual.start, visual.offset);
    if (options[correct].endsWith('ようび')) expect(options[correct]).toBe(H[to % 7]);
    expect(new Set(options).size).toBe(4);
  });
});
