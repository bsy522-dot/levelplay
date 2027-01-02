/* 화면 맞춤 — 회장님: "제발 문제가 화면좀 안넘어가게 해줘" (2026-12-29)
 *  · 문제: 글자·그림 크기와 배치(보기 1열/2열, 가로 화면은 그림 옆에 보기)를 실제로 재 보고, 들어가는 것 중 가장 큰 것을 쓴다.
 *  · 설명: 글자를 너무 줄이지 않고 쪽으로 나눠 넘긴다. 아래 단추는 늘 보인다.
 *  · 그림을 누르면 화면 가득 크게 본다.
 * 세이브에는 아무것도 쓰지 않는다. */
import { el } from '../util.js';
import { Input } from '../input.js';
import { root } from '../ui.js';
import { sfx } from '../audio.js';
import { drawViz } from './viz.js';

/* [글자 배율, 그림 높이(화면 높이의 몫)] — 앞에서부터 해 보고 들어가면 멈춘다 */
const LEVELS = [[1, 0.34], [0.95, 0.3], [0.9, 0.27], [0.86, 0.24], [0.82, 0.22], [0.78, 0.2], [0.74, 0.18], [0.7, 0.16]];
const READ = 4; // 설명은 여기까지만 줄이고(0.86배), 그래도 길면 쪽을 늘린다
const over = (b) => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1;
const landscape = () => innerWidth >= 640 && innerWidth > innerHeight * 1.05;

/* 지금 떠 있는 창 하나만, 화면을 돌리거나 글꼴이 늦게 오면 다시 잰다 */
let current = null, queued = false;
const again = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (current && current.box.isConnected) current.run(); else current = null; }); };
window.addEventListener('resize', again);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
export function watch(box, run) { current = { box, run }; run(); }

/** 그림 한 장 (누르면 크게) */
export function picture(spec) {
  const v = spec ? drawViz(spec) : null;
  if (!v) return null;
  const open = (e) => { if (e.target.closest('.viz-replay')) return; e.stopPropagation(); zoom(spec); };
  return el('div', { class: 'vz', onclick: open }, v, el('button', { class: 'vz-zoom', type: 'button', 'aria-label': '그림 크게 보기' }, '🔍'));
}
function zoom(spec) {
  const v = drawViz(spec, { res: 3 });
  if (!v || document.querySelector('.vz-full')) return;
  const box = el('div', { class: 'vz-full' }, v, el('div', { class: 'jua' }, spec._en ? 'Tap to close' : '누르면 닫혀요'));
  const pop = Input.push((k) => { if (k === 'a' || k === 'b' || k === 'menu') shut(); });
  const shut = () => { pop(); box.remove(); };
  box.addEventListener('click', (e) => { if (!e.target.closest('.viz-replay')) shut(); });
  root().append(box);
  sizePics(box, innerWidth - 24, innerHeight - 110, 9);
}
/** 그림 크기: 칸 너비와 정한 높이 안에서, 원래 크기의 1.45배까지 */
function sizePics(scope, maxW, maxH, grow = 1.45) {
  for (const cv of scope.querySelectorAll('canvas')) {
    if (!cv.dataset.w) cv.dataset.w = cv.style.maxWidth ? parseFloat(cv.style.maxWidth) / 1.45 : parseFloat(cv.style.width) || 300;
    const w = Math.floor(Math.min(maxW, maxH * cv.width / cv.height, cv.dataset.w * grow));
    cv.style.maxWidth = 'none'; cv.style.width = w + 'px';
  }
}
const inner = (e) => { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); };
const scale = (box, f) => box.style.setProperty('--qf', f);

/** 문제 화면을 한 화면에 맞춘다 */
export function fitQuestion(box, { body, left, item }) {
  const land = landscape(), rich = !!(item.pic || item.help);
  const short = item.a.every((a) => String(a).length <= 7);
  const modes = land ? (rich ? ['wide', 'wide cols2', 'cols2'] : ['cols2', 'wide', 'wide cols2']) : short ? ['cols2', ''] : ['', 'cols2'];
  const set = (mode, i, p) => {
    box.classList.toggle('wide', mode.includes('wide')); box.classList.toggle('cols2', mode.includes('cols2'));
    box.classList.toggle('tight', i >= 3);
    scale(box, LEVELS[i][0]);
    sizePics(left, inner(left), innerHeight * p);
  };
  for (let i = 0; i < LEVELS.length; i++) {
    for (const m of modes) {
      set(m, i, LEVELS[i][1]);
      if (over(body)) continue;
      if (item.pic) for (const p of [0.55, 0.48, 0.41]) { set(m, i, p); if (!over(body)) return i; }
      set(m, i, LEVELS[i][1]);
      return i;
    }
  }
  return LEVELS.length; // 자동 검사가 잡는다 (그래도 본문은 밀어서 볼 수 있다)
}

/** 설명 덩어리들을 쪽으로 나눠 보여 주고, 마지막 쪽의 단추를 누르면 끝난다.
 *  blocks: 차례대로 놓을 요소들. class 'vz' 는 그림, data-opt 는 쪽이 늘어나면 빼도 되는 것 */
export function pager(box, { body, holder, blocks, label, more = '다음' }) {
  blocks = blocks.filter(Boolean);
  return new Promise((resolve) => {
    const prev = el('button', { class: 'go-prev', type: 'button', onclick: () => move(-1) }, '◀');
    const next = el('button', { class: 'go sel', type: 'button', onclick: () => (page < pages.length - 1 ? move(1) : fin()) }, label);
    const bar = el('div', { class: 'gobar' }, prev, next);
    box.append(bar);
    let pages = [], page = 0, gone = false;
    const show = (i) => {
      pages.forEach((p, k) => { p.hidden = k !== i; });
      box.classList.toggle('pg2', i > 0);
      prev.hidden = i === 0;
      const last = i >= pages.length - 1;
      next.textContent = last ? label : `${more} ▶ (${i + 1}/${pages.length})`;
      next.toggleAttribute('data-more', !last);
    };
    const mk = () => {
      const p = el('div', { class: 'pg' }, el('div', { class: 'pt' }), el('div', { class: 'pv' }));
      holder.append(p); pages.push(p); show(pages.length - 1); return p;
    };
    const two = (p) => p.classList.toggle('two', landscape() && !!p.children[0].children.length && !!p.children[1].children.length); // 가로 화면: 글 옆에 그림
    const put = (p, b) => { p.children[b.classList.contains('vz') ? 1 : 0].append(b); two(p); };
    const pics = (p, h) => sizePics(p, p.classList.contains('two') ? p.clientWidth * 0.46 : p.clientWidth, innerHeight * h);
    const lay = (i, list) => {
      const [f, h] = LEVELS[i];
      scale(box, f); pages.forEach((p) => p.remove()); pages = [];
      let p = mk(), n = 0, bad = 0;
      for (const b of list) {
        put(p, b); pics(p, h);
        if (over(body) && n) { b.remove(); two(p); pics(p, h); p = mk(); n = 0; put(p, b); pics(p, h); }
        n++;
        if (over(body)) bad++;
      }
      return pages.length + (1 - f) * 4 + bad * 10;
    };
    const run = () => {
      const keep = page;
      box.classList.remove('wide', 'cols2', 'tight');
      const need = blocks.filter((b) => !('opt' in b.dataset));
      let best = null;
      const tryAll = (from, to) => { for (let i = from; i < to; i++) for (const list of (need.length < blocks.length ? [blocks, need] : [blocks])) {
        const cost = lay(i, list) + (list === blocks ? 0 : 0.3); if (!best || cost < best.cost - 1e-6) best = { cost, i, list };
      } };
      tryAll(0, READ);
      if (best.cost >= 10) tryAll(READ, LEVELS.length);
      lay(best.i, best.list);
      // 남는 자리만큼 그림을 키운다
      pages.forEach((p, k) => { if (!p.querySelector('canvas')) return; show(k); const h0 = LEVELS[best.i][1]; for (const h of [0.6, 0.52, 0.45, 0.39, h0]) { pics(p, h); if (!over(body)) break; } });
      page = Math.min(keep, pages.length - 1); show(page);
      box.__fit = { pages: pages.length, level: best.i, bad: best.cost >= 10 };
    };
    const move = (d) => {
      const n = Math.max(0, Math.min(pages.length - 1, page + d)); if (n === page) return;
      page = n; show(page); sfx('select');
      pages[page].querySelectorAll('.viz-replay').forEach((b) => b.click()); // 움직이는 그림은 그 쪽을 펼칠 때 처음부터
    };
    const fin = (v) => { if (gone) return; gone = true; pop(); resolve(v); };
    const pop = Input.push((k) => {
      if (k === 'a' || k === 'b') { if (page < pages.length - 1) move(1); else fin(); }
      else if (k === 'right' || k === 'down') move(1);
      else if (k === 'left' || k === 'up') move(-1);
    });
    watch(box, run);
    box.__show = show; // 자동 검사용
    box.__end = fin; // 말 바꾸기(한국어 ↔ 영어): 이 화면을 접고 다른 말로 다시 그린다
  });
}

/** 강의 한 장: 칸에 들어가도록 글자·그림을 줄인다. 가로 화면은 글 옆에 그림.
 *  그래도 안 되면 겹치는 것(.opt: 풀이 그림이 따로 있을 때의 문제 그림, 낱말 풀이)을 뺀다 */
export function fitSlide(stage) {
  const card = stage.querySelector('.lec-slide'); if (!card) return;
  const video = card.querySelector('.lec-video'), has = !!card.querySelector('canvas');
  const big = () => card.offsetHeight > stage.clientHeight + 1 || stage.scrollWidth > stage.clientWidth + 1;
  const set = (i, h) => { card.classList.toggle('dense', i >= 4); stage.style.setProperty('--qf', LEVELS[i][0]); sizePics(card, inner(card) * (card.classList.contains('two') ? 0.48 : 1), innerHeight * h); };
  card.classList.remove('lean');
  card.classList.toggle('two', landscape() && has);
  if (video) { video.style.width = '100%'; set(0, 0.3); if (big()) video.style.width = Math.max(200, Math.floor((stage.clientHeight - card.offsetHeight + video.offsetHeight) * 16 / 9) - 2) + 'px'; return; }
  for (const lean of card.querySelector('.opt') ? [false, true] : [false]) {
    card.classList.toggle('lean', lean);
    for (let i = 0; i < LEVELS.length; i++) {
      set(i, LEVELS[i][1]);
      if (big() && i === LEVELS.length - 1) set(i, 0.12);
      if (big()) continue;
      if (has) for (const g of [0.62, 0.55, 0.47, 0.4]) { set(i, g); if (!big()) return; }
      set(i, LEVELS[i][1]);
      if (big()) set(i, 0.12);
      return;
    }
  }
}
