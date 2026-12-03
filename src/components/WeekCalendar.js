// ============================================
// 📅 WeekCalendar.js - ようび カレンダー（2026-12-03）
// 「○ようびの N にち あと／まえ」を、2しゅうかんの カレンダーで ぴょんぴょん たどって たしかめる補助。
// - questions.visual = { kind: 'week', start: 0〜6（0=にちようび）, offset: ±N（-6〜13）, startLabel?: 'きょう' }
// - showSteps … ヒントを ひらいた／こたえた あとに、1・2・3… と すすむ ばんごうを だす
// - showAnswer … こたえた あとに、ゴールの ひを ⭐ で しめす
// - 「動きを へらす」設定では ぴょん の動きを とめて、ばんごうだけ だす（CSS 側）
// ============================================
import React from 'react';

const NAMES = ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'];
const KANJI = ['日', '月', '火', '水', '木', '金', '土'];

// 2しゅうかん（14マス）の どこに スタートを おくか。まえに すすむ もんだいは 1しゅうめ、うしろに もどる もんだいは 2しゅうめ
export const getCalendarLayout = (start, offset) => {
  const from = offset < 0 ? start + 7 : start;
  const to = from + offset;
  return { from, to };
};

export const isValidWeekVisual = (visual) => {
  if (!visual || visual.kind !== 'week') return false;
  const { start, offset } = visual;
  if (!Number.isInteger(start) || start < 0 || start > 6 || !Number.isInteger(offset)) return false;
  const { to } = getCalendarLayout(start, offset);
  return to >= 0 && to <= 13;
};

export default function WeekCalendar({
  visual,
  kanji = false,
  showSteps = false,
  showAnswer = false
}) {
  if (!isValidWeekVisual(visual)) return null;
  const { start, offset } = visual;
  const { from, to } = getCalendarLayout(start, offset);
  const direction = offset < 0 ? -1 : 1;
  const names = kanji ? KANJI : NAMES;
  const startLabel = visual.startLabel || 'ここから';
  const stepOf = cell => {
    if (!showSteps || offset === 0) return null;
    const n = (cell - from) * direction;
    return n >= 1 && n <= Math.abs(offset) ? n : null;
  };
  const label = (kanji ? KANJI[start] + '曜日' : NAMES[start] + 'ようび') + 'から ' + Math.abs(offset) + (direction > 0 ? 'にち あとへ' : 'にち まえへ') + ' すすむ カレンダー';
  return <figure className="week-calendar" role="img" aria-label={label} data-direction={direction > 0 ? 'after' : 'before'}>
    {[0, 1].map(row => <div className="week-calendar-row" key={row} aria-hidden="true">
      {names.map((n, col) => {
        const cell = row * 7 + col;
        const step = stepOf(cell);
        const isStart = cell === from;
        const isGoal = showAnswer && cell === to;
        return <span key={cell} className={'wc-cell wd-' + col + (isStart ? ' is-start' : '') + (step ? ' is-step' : '') + (isGoal ? ' is-goal' : '')} style={step ? { '--hop': step } : undefined}>
          <b>{n}</b>
          {isStart && <small className="wc-start">{startLabel}</small>}
          {step && <i className="wc-hop">{isGoal ? '⭐' : step}</i>}
        </span>;
      })}
    </div>)}
    {showSteps && offset !== 0 && <figcaption>{direction > 0 ? 'ぴょん' : 'もどって ぴょん'} × {Math.abs(offset)}かい{showAnswer ? '' : '。どこに ついたかな？'}</figcaption>}
  </figure>;
}
