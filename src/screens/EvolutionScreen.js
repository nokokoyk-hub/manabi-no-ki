// ============================================
// 🌟 EvolutionScreen.js - がんばり進化の演出（2026-12）
// 進化の記録・保存は App.js / fruitCollection.js が済ませてから表示する。
// この画面は結果を見せるだけ（ここで閉じても進化は消えない）。
// 見た目と動きは HarvestScreen（収穫）の仕組みを流用：ready → shake → glow → done
// ============================================
import React, { useEffect, useRef, useState } from 'react';
import { RARITY_INFO } from '../lib/gachaData';

export default function EvolutionScreen({
  from,
  to,
  onClose,
  onCollection,
  onMakeTeacher
}) {
  const [phase, setPhase] = useState('ready');
  const [quiet, setQuiet] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dialog = useRef(null),
    title = useRef(null),
    opening = useRef(false),
    closed = useRef(false),
    timers = useRef([]);
  const done = phase === 'done';
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => {
    const previous = document.activeElement,
      node = dialog.current;
    node.showModal();
    return () => {
      clearTimers();
      node.close();
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setQuiet(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (done) title.current?.focus();
  }, [done]);
  useEffect(() => {
    if (quiet && opening.current) {
      clearTimers();
      setPhase('done');
    }
  }, [quiet]);
  const reveal = () => {
    opening.current = true;
    clearTimers();
    setPhase('done');
  };
  const start = () => {
    if (opening.current) return;
    opening.current = true;
    if (quiet) {
      reveal();
      return;
    }
    setPhase('shake');
    timers.current = [setTimeout(() => setPhase('glow'), 1300), setTimeout(reveal, 2700)];
  };
  const close = (next) => {
    if (closed.current) return;
    closed.current = true;
    clearTimers();
    if (next === 'collection' && onCollection) onCollection();
    else if (next === 'teacher' && onMakeTeacher) onMakeTeacher();
    else onClose();
  };
  return <dialog ref={dialog} className={'harvest-dialog evolution-dialog ' + to.rarity + (quiet ? ' motion-quiet' : '')} data-phase={phase} aria-labelledby="evolution-title" onCancel={e => {
    e.preventDefault();
    close();
  }}>
    <div className="reveal-top"><span>がんばりの ひかり</span><button className="reward-back" aria-label="とじる" onClick={() => close()}>×</button></div>
    <h2 id="evolution-title" ref={title} tabIndex={-1}>{done ? 'しんか した！' : from.name + 'の ようすが…？'}</h2>
    <div className="reveal-stage"><div className="forest-floor" aria-hidden="true" /><div className="reveal-halo" aria-hidden="true" /><div className="reveal-ring" aria-hidden="true" />
      <div className="reveal-particles" aria-hidden="true">{Array.from({
          length: 18
        }, (_, i) => <span key={i} style={{
          '--dx': Math.round(Math.cos(i * Math.PI / 9) * 115) + 'px',
          '--dy': Math.round(Math.sin(i * Math.PI / 9) * 100) + 'px',
          '--delay': i % 6 * .12 + 's'
        }}>{['✦', '✧', '★'][i % 3]}</span>)}</div>
      {done ? <img className="reveal-prize" src={to.image} alt={to.name} /> : <button className="mystery-fruit evolve-from" disabled={phase !== 'ready'} onClick={start} aria-label={from.name + 'を タップして しんかさせる'} autoFocus><img src={from.image} alt="" /></button>}
    </div>
    <div className="reveal-copy" role="status">{done ? <><span className="new-label">{from.name}が しんかしたよ！</span><h3>{to.name}</h3><span className="rarity-pill">{RARITY_INFO[to.rarity].label}</span></> : <p>{phase === 'ready' ? 'いっしょに がんばった ひかりが あつまってる！ タップしてね' : phase === 'shake' ? 'ぷるぷる… なにかが おきそう！' : 'まぶしい ひかりに つつまれた！'}</p>}</div>
    <div className="reveal-actions">{done ? <><button className="reward-primary" onClick={() => close('teacher')}>{to.name}を せんせいに する</button><button className="reward-secondary" onClick={() => close('collection')}>ずかんで みる</button><button className="reward-secondary" onClick={() => close()}>もどる</button></> : <button className="reward-secondary" onClick={reveal}>すぐに みる</button>}</div>
    {!done && <label className="mn-motion"><input type="checkbox" checked={quiet} onChange={e => setQuiet(e.target.checked)} />動きを ひかえる</label>}
  </dialog>;
}
