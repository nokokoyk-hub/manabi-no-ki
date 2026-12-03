// ============================================
// 🍒 TenFrame.js - 10の わく（2026-12-03）
// 手足の ゆびで かぞえなくても「10の かたまり」が 目で わかる補助。さいごは 頭の中で できるように、
// 補助を すこしずつ へらせる しくみ（show: 'hint'）つき。
//
// questions.visual の形:
//   たしざん  { kind: 'tenframe', a: 8, b: 5 }              … 8 + 5（a+b は 11〜18、a は 1〜9、b は 1〜9）
//   10づくり  { kind: 'tenframe', mode: 'make10', a: 8 }     … 8 は あと いくつで 10？
//   共通オプション show: 'hint' … ヒントを ひらくまで わくを 出さない（頭で かんがえる れんしゅう）
//
// - showSteps  … ヒント／こたえた あと：① あと いくつで 10 → ② b を わける（さくらんぼ） → ③ 10 と のこり
// - showAnswer … こたえた あと：さいごの こたえまで 出す（それまでは「いくつ？」）
// - 「動きを へらす」設定では うごきを とめる（CSS 側）
// ============================================
import React from 'react';

export const isValidTenFrame = (v) => {
  if (!v || v.kind !== 'tenframe') return false;
  const ok = n => Number.isInteger(n) && n >= 1 && n <= 9;
  if (v.mode === 'make10') return ok(v.a);
  return ok(v.a) && ok(v.b) && v.a + v.b >= 11;
};

// たしざんを「10を つくる」形に わける：8 + 5 → { need: 2, rest: 3, sum: 13 }
export const splitForTen = (a, b) => ({ need: 10 - a, rest: b - (10 - a), sum: a + b });

const Frame = ({ filled, moved = 0, glowEmpty = false, ghost = 0, color, label }) => <div className="tf-frame" aria-hidden="true" data-label={label}>
  {Array.from({ length: 10 }, (_, i) => {
    const kind = i < filled ? 'dot' : i < filled + moved ? 'moved' : i < filled + moved + ghost ? 'ghost' : 'empty';
    return <span key={i} className={'tf-cell is-' + kind + (kind === 'empty' && glowEmpty ? ' is-glow' : '')} style={kind === 'moved' ? { '--i': i - filled } : undefined}>
      {kind !== 'empty' && <i className={'tf-dot ' + (kind === 'dot' ? color : 'b')} />}
    </span>;
  })}
</div>;

export default function TenFrame({
  visual,
  kanji = false,
  showSteps = false,
  showAnswer = false
}) {
  if (!isValidTenFrame(visual)) return null;
  if (visual.show === 'hint' && !showSteps && !showAnswer) return null;
  const { a } = visual;
  const split = kanji ? '分ける' : 'わける';

  if (visual.mode === 'make10') {
    const need = 10 - a;
    return <figure className="ten-frame" role="img" aria-label={a + 'と あと いくつで 10に なるかを みる 10の わく'}>
      <div className="tf-frames"><Frame filled={a} color="a" glowEmpty={showSteps} /></div>
      {showSteps && <figcaption><ol className="tf-steps"><li>あいている ところを かぞえよう</li><li>{a}と <b>{showAnswer ? need : '？'}</b>で 10</li></ol></figcaption>}
    </figure>;
  }

  const { b } = visual;
  const { need, rest, sum } = splitForTen(a, b);
  return <figure className="ten-frame" role="img" aria-label={a + 'と ' + b + 'を 10の わくで あらわした え'}>
    <div className="tf-frames">
      <Frame filled={a} color="a" moved={showSteps ? need : 0} glowEmpty={false} />
      <span className="tf-plus" aria-hidden="true">＋</span>
      <Frame filled={showSteps ? rest : b} color="b" ghost={showSteps ? need : 0} />
    </div>
    {showSteps && <figcaption>
      <div className="tf-cherry" aria-hidden="true"><span className="tf-cherry-top">{b}</span><span className="tf-cherry-stem" /><span className="tf-cherry-l">{need}</span><span className="tf-cherry-r">{rest}</span></div>
      <ol className="tf-steps">
        <li>{a}は あと <b>{need}</b>で 10</li>
        <li>{b}を <b>{need}</b>と <b>{rest}</b>に {split}</li>
        <li>10と <b>{rest}</b>で <b>{showAnswer ? sum : '？'}</b></li>
      </ol>
    </figcaption>}
  </figure>;
}
