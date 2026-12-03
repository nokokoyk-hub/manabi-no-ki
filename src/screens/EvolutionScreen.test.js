import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import EvolutionScreen from './EvolutionScreen';

let host, root;
const click = async node => {
  await act(async () => node.click());
};
const button = text => [...host.querySelectorAll('button')].find(b => b.textContent.includes(text));
const from = { id: 'momopi', name: 'ももぴ', rarity: 'super_rare', image: '/momopi.png' };
const to = { id: 'lunapi', name: 'るなぴ', rarity: 'super_legend', image: '/lunapi.png', evolvesFrom: 'momopi' };

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = jest.fn(() => ({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }));
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

test('元のキャラをタップすると進化した姿と名前が出て、せんせいにできる', async () => {
  const onMakeTeacher = jest.fn(), onClose = jest.fn();
  await act(async () => root.render(<EvolutionScreen from={from} to={to} onClose={onClose} onCollection={jest.fn()} onMakeTeacher={onMakeTeacher} />));
  expect(host.querySelector('h2').textContent).toBe('ももぴの ようすが…？');
  await click(button('すぐに みる'));
  expect(host.querySelector('dialog').dataset.phase).toBe('done');
  expect(host.querySelector('.reveal-prize').getAttribute('alt')).toBe('るなぴ');
  expect(host.querySelector('.reveal-copy').textContent).toContain('ももぴが しんかしたよ！');
  expect(host.querySelector('.rarity-pill').textContent).toBe('スーパーレジェンド');
  await click(button('るなぴを せんせいに する'));
  expect(onMakeTeacher).toHaveBeenCalledTimes(1);
  expect(onClose).not.toHaveBeenCalled();
});

test('動きを ひかえる設定ならタップですぐ結果が出る', async () => {
  window.matchMedia = jest.fn(() => ({ matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() }));
  const onClose = jest.fn();
  await act(async () => root.render(<EvolutionScreen from={from} to={to} onClose={onClose} />));
  await click(host.querySelector('.evolve-from'));
  expect(host.querySelector('dialog').dataset.phase).toBe('done');
  await click(button('もどる'));
  expect(onClose).toHaveBeenCalledTimes(1);
});
