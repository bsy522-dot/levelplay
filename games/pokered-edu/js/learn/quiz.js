/* 문제 창. 기술을 쓸 때마다 뜬다. 틀리면 오박사가 '어디서 헷갈렸는지' 그림과 함께 설명하고 비슷한 문제로 재도전.
 * 배틀 학습 묶음(lesson)이 있으면 그 포켓몬과 싸우는 동안 같은 주제로 원리 → 계산 → 응용.
 * 📺 강의 보기: 최소 2분 강의(마지막 장에 이 문제의 정답)를 끝까지 보면 맞힌 것으로 친다 → 명중. */
import { el, sleep } from '../util.js';
import { Input } from '../input.js';
import { root, portraitUrl, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { picture, fitQuestion, pager, watch } from './fit.js';
import { nextQuestion, record, expMult, skillTitle, skillNote, isNewSkill, MATH_ALL_BY, lessonResult, questionFor } from './tutor.js';
import { openLecture } from './lecture.js';
import { hasBatchim } from './math.js';
import { G } from '../state.js';
import { DB } from '../data.js';
import { quizEn, readyEn, enView, enTitle, enWhy, tr } from '../i18n.js';

const MATH_BY = MATH_ALL_BY;
/* 인문(역사·지리·음악·미술·철학)까지 태그가 떠야 한다 (요구사항 17번). */
const SUBJ = {
  math: ['수학', '#3b6cd4', 'Math'],
  sci: ['과학', '#3fb950', 'Science'],
  hum: ['인문', '#b5651d'],
  art: ['예체능', '#d81b60'],
  job: ['직업', '#6d4c41'],
};
const subjTag = (s) => SUBJ[s] || SUBJ.math;
/** 이걸 왜 배우지? 문제의 need → 주제 메모 → 강의의 why(옛날 사람들이 겪은 골칫거리와 그래서 만든 것) */
/** 영어로 공부하기(i18n.js): 글은 [한국어, 영어] 짝으로 두고 그 문제를 보여 주는 말로 고른다 */
const P = (en, t) => (Array.isArray(t) ? t[en ? 1 : 0] : t);
const whyLearn = (it, skill, en) => en ? it.need || (MATH_BY[skill] ? tr(skillNote(skill).need) : '') || enWhy(skill) : it.need || (skill && skillNote(skill).need) || (skill && (DB.lectures || {})[skill]?.why) || '';
const KIND = { principle: ['🧠 원리', '#7c4dff', '🧠 Idea'], calc: ['✏️ 계산', '#0288d1', '✏️ Compute'], apply: ['🌍 상황', '#00897b', '🌍 Story'], think: ['🧩 사고력', '#d2691e', '🧩 Puzzle'] };

/** 🔤 영어 문제의 낱말 뜻 (눌러야 나온다) */
function vocCard(voc) {
  if (document.querySelector('.voc-full')) return;
  const box = el('div', { class: 'voc-full', onclick: () => shut() }, el('div', { class: 'win voc' }, el('b', {}, '🔤 낱말 뜻'),
    ...voc.map(([w, k]) => el('div', { class: 'vw' }, el('b', {}, w), el('span', {}, k))), el('div', { class: 'jua' }, '누르면 닫혀요')));
  const pop = Input.push(() => shut());
  const shut = () => { pop(); box.remove(); };
  root().append(box);
}

/** 한 문제를 보여주고 답을 받는다. 반환 {ok, pick, box, result} 또는 {lecture:true}
 *  opts.en: 이 문제를 영어로(없으면 설정대로) · opts.picked: 이미 고른 답 (답한 뒤 말을 바꿔 다시 그릴 때) */
function showQuestion(q, opts) {
  return new Promise((resolve) => {
    const can = quizEn(q.subj) ? enView(q.item) : null; // 영어로 못 바꾸는 문제는 한국어 그대로
    const en = !!can && (opts.en ?? true), it = en ? can : q.item;
    window.__peQ = { c: it.c, a: it.a, q: it.q, skill: q.skill, kind: q.kind, subj: q.subj, three: !!it.three, en }; // 자동 점검용
    let done = !!opts.answered;
    const [sko, scol, sen] = subjTag(q.subj), sname = P(en, [sko, sen]);
    const kind = KIND[q.kind];
    const box = el('div', { class: 'win quiz' });
    const top = el('div', { class: 'top' },
      el('span', { class: 'tag', style: { background: scol } }, sname),
      kind ? el('span', { class: 'tag', style: { background: kind[1] } }, P(en, [kind[0], kind[2]])) : null,
      el('span', { class: 'skill' }, en ? it.title || enTitle(q.skill, q.title || skillTitle(q.skill)) : q.title || skillTitle(q.skill)),
      opts.retry ? el('span', { class: 'tag', style: { background: '#f0a500' } }, P(en, ['다시 도전', 'Try again'])) : null,
      it.three ? el('span', { class: 'tag', style: { background: '#8d6e63' } }, P(en, ['쉬운 문제', 'Easier'])) : null,
      opts.head ? el('span', { class: 'streak' }, P(en, opts.head)) : null,
      en && it.voc && it.voc.length ? el('button', { class: 'qt voc-btn', type: 'button', onclick: () => vocCard(it.voc) }, '🔤 뜻') : null,
      can ? el('button', { class: 'qt lang-btn', type: 'button', 'aria-label': '한국어 영어 바꾸기', onclick: () => swap() }, en ? '한국어' : 'English') : null);
    const lead = opts.lead ? el('div', { class: 'jua', style: { color: '#b33', marginBottom: '.3em' } }, P(en, opts.lead)) : null;
    const qq = el('div', { class: 'q' }, it.q);
    // 📖 낱말 풀이: 문제 속 처음 보는 말을 그 자리에서 풀어 준다 (병석님 10-23: "질문도 이해를 못하겠어")
    const help = it.help ? el('div', { class: 'help' }, el('b', {}, '📖 '), it.help) : null;
    const pic = picture(it.pic);
    const btns = it.a.map((a, i) => el('button', { onclick: () => choose(i) }, el('span', { class: 'k' }, String(i + 1)), el('span', {}, a)));
    const ans = el('div', { class: 'ans' + (it.a.length === 3 ? ' three' : '') }, ...btns);
    const result = el('div', { class: 'result' });
    const lec = opts.noLecture ? null
      : el('button', { class: 'lec-btn' + (opts.pulse ? ' pulse' : ''), onclick: () => toLecture() }, P(en, ['📺 모르겠으면 강의 보기 (2분)', '📺 Watch a lesson (2 min, in Korean)']));
    const left = el('div', { class: 'ql' }, lead, qq, help, pic ? el('div', { class: 'pic' }, pic) : null);
    // 💡 힌트: 답 대신 '어떻게 생각할까'를 알려 준다 (사고력 문제). 눌러도 깎이는 것은 없다
    const hint = it.hint ? el('button', { class: 'hint-btn', type: 'button', onclick: () => { if (done || document.querySelector('.voc-full, .vz-full')) return; qq.after(el('div', { class: 'help' }, el('b', {}, '💡 '), it.hint)); hint.remove(); sfx('select'); fit(); } }, P(en, ['💡 힌트 보기', '💡 Show a hint'])) : null;
    const right = el('div', { class: 'qr' }, ans, hint && lec ? el('div', { class: 'two-btn' }, hint, lec) : hint || lec);
    const holder = el('div', { class: 'explain' });
    const body = el('div', { class: 'qbody' }, left, right, holder);
    const out = { box, result, body, holder, pic, en, it, redraw: (i) => showQuestion(q, { ...opts, en: !en, picked: i }) };
    const swap = () => { // 한국어 ↔ 영어: 같은 문제·같은 보기 순서로 다시 그린다. 답한 뒤에는 설명까지
      if (document.querySelector('.voc-full, .vz-full')) return;
      if (!done) { stop(); close(box); resolve(showQuestion(q, { ...opts, en: !en })); } else if (box.__end) box.__end('lang');
    };
    box.append(top, body);
    root().append(box);
    document.body.classList.add('in-quiz');
    const fit = () => watch(box, () => { box.__level = fitQuestion(box, { body, left, item: it }); });
    fit();
    if (opts.picked != null) { // 답한 뒤 말만 바꿔 다시 그린 것
      done = true;
      btns.forEach((b, i) => { b.disabled = true; b.classList.toggle('no', i === opts.picked && i !== it.c); b.classList.toggle('ok', i === it.c); });
      if (lec) lec.remove();
      if (opts.answered) box.classList.add('keep-lead');
      resolve({ ok: opts.picked === it.c, pick: opts.picked, ...out });
      return;
    }
    if (opts.answered) {
      // 강의를 끝까지 본 뒤: 같은 문제를 정답 표시한 채로 보여 주고 맞힌 것으로 끝낸다
      btns.forEach((b) => { b.disabled = true; });
      btns[it.c].classList.add('ok');
      sfx('ok');
      box.classList.add('keep-lead');
      resolve({ ok: true, pick: it.c, ...out });
      return;
    }
    let sel = -1;
    const n = it.a.length;
    const paint = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
    const onNum = (e) => {
      if (done || document.querySelector('.voc-full')) return;
      const k = Number(e.key);
      if (k >= 1 && k <= n) choose(k - 1);
      else if ((e.key === 'l' || e.key === 'L') && lec) toLecture();
    };
    window.addEventListener('keydown', onNum);
    const pop = Input.push((k) => {
      if (done) return;
      if (sel < 0 && ['up', 'down', 'left', 'right'].includes(k)) { sel = 0; paint(); return; }
      if (k === 'left') sel = Math.max(0, sel - 1);
      else if (k === 'right') sel = Math.min(n - 1, sel + 1);
      else if (k === 'up' || k === 'down') { const c = box.classList.contains('cols2') ? 2 : 1, t = sel + (k === 'up' ? -c : c); if (t >= 0 && t < n) sel = t; }
      else if (k === 'a' && sel >= 0) { choose(sel); return; }
      else return;
      sfx('select'); paint();
    });
    function stop() { done = true; pop(); window.removeEventListener('keydown', onNum); }
    function toLecture() {
      if (done) return;
      stop(); close(box);
      resolve({ lecture: true });
    }
    function choose(i) {
      if (done) return;
      stop();
      const ok = i === it.c;
      btns[i].classList.add(ok ? 'ok' : 'no');
      if (!ok) btns[it.c].classList.add('ok');
      btns.forEach((b) => { b.disabled = true; });
      if (lec) lec.remove();
      sfx(ok ? 'ok' : 'no');
      resolve({ ok, pick: i, ...out });
    }
  });
}

/** 문제를 내고, 강의 보기를 누르면 강의(2분, 마지막 장에 이 문제의 정답) → 맞힌 것으로 친다.
 *  병석님: "강의 들으면 그냥 맞춘 걸로. 답을 알려 주면서 2분이나 기다린 대가는 받아야지".
 *  (공부 기록에는 반만 — 강의만 보고 단계가 올라가지는 않게. tutor.js record 의 lectured) */
async function ask(q, opts) {
  const r = await showQuestion(q, opts);
  if (!r.lecture) return { r, q, lectured: false };
  await openLecture(q.subj, q.skill, { answer: q.item });
  const r2 = await showQuestion(q, { ...opts, answered: true, noLecture: true, lead: ['📺 강의를 끝까지 봤구나! 정답으로 쳐 줄게 👍', '📺 You watched the whole lesson! That counts as correct 👍'] });
  return { r: r2, q, lectured: true };
}

/** 답한 뒤 화면: 문제는 짧게, 보기는 고른 것 ✗ 과 정답 ✓ 만 남기고, 설명을 쪽으로 나눠 보여 준다 */
async function after(r, make, label) {
  for (;;) {
    r.box.classList.add('done');
    const v = await pager(r.box, { body: r.body, holder: r.holder, blocks: [r.result, ...make(r)], label: P(r.en, label), more: P(r.en, ['다음', 'Next']) });
    close(r.box);
    if (v !== 'lang') return;
    r = await r.redraw(r.pick);
  }
}
const needBlock = (it, skill, head, en) => { if (it.think) return it.idea ? el('div', { class: 'need' }, el('b', {}, P(en, ['🔑 생각하는 법: ', '🔑 How to think: '])), it.idea) : null; const t = whyLearn(it, skill, en); return t ? el('div', { class: 'need' }, el('b', {}, P(en, head)), t) : null; };
/** 풀이 순서는 한 덩어리로 — 쪽 사이에서 1번만 따로 떨어지지 않게 */
const stepBlock = (steps, en) => (steps && steps.length ? el('div', { class: 'steps' }, el('div', { class: 'lbl' }, P(en, ['📝 풀이 순서', '📝 Steps'])), ...steps.map((t, i) => el('div', { class: 'st' }, el('b', {}, String(i + 1)), el('span', {}, t)))) : null);
/** 맞혔을 때: 결과 + 어디에 쓰일까 (문제 그림은 자리가 있으면). text·label 은 [한국어, 영어] 또는 글, why 면 까닭을 이어 붙인다 */
function showRight(r, q, text, label, why) {
  return after(r, (v) => {
    v.result.className = 'result ok'; v.result.textContent = P(v.en, text) + (why ? v.it.why || '' : '');
    if (v.pic) v.pic.dataset.opt = '';
    return [v.pic, needBlock(v.it, q.skill, ['💡 어디에 쓰일까? ', '💡 Where is it used? '], v.en)];
  }, label);
}
/** 틀렸을 때: 왜 헷갈렸나 → 정답 → 풀이 순서 → 그림 → 왜 배울까 */
function showWrong(r, q, text, title, label) {
  return after(r, (v) => {
    v.result.className = 'result no'; v.result.textContent = P(v.en, text);
    return explainBlocks(v.it, v.pick, P(v.en, title), q.skill, v.en);
  }, label);
}

function explainBlocks(it, pick, title, skill, en) {
  const face = portraitUrl('oak');
  const first = el('div', { class: 'say' }, face ? el('div', { class: 'face', style: { backgroundImage: `url(${face})` } }) : null, el('div', { class: 'lbl' }, title));
  if (pick != null && it.wrong[pick]) {
    const txt = String(it.a[pick]); const frac = txt.match(/(\d+)\/\d+[^\d]*$/);
    const last = frac ? frac[1].slice(-1) : txt.replace(/[^가-힣0-9A-Za-z²³]+$/, '').slice(-1);
    first.append(el('div', {}, en ? `You picked "${it.a[pick]}". ` : `"${it.a[pick]}"${hasBatchim(last) ? '을' : '를'} 골랐구나. `, it.wrong[pick]));
  }
  return [first,
    el('div', { class: 'why' }, el('b', {}, P(en, ['정답은 ', 'The answer is '])), el('b', { style: { color: '#2fae5b' } }, it.a[it.c]), ' — ', it.why),
    stepBlock(it.steps, en), picture(it.viz || it.pic), needBlock(it, skill, ['💡 이걸 왜 배울까? ', '💡 Why learn this? '], en)];
}

function notifyFocus(f) {
  if (!f) return;
  if (f.on) toast(`🎯 '${f.t}' 집중 모드! 이 가족 문제를 차근차근 더 풀어 볼게`, 2600);
  if (f.off) { toast(`🎉 '${f.t}' 집중 모드 끝! 이제 잘 알게 됐구나`, 2600); sfx('levelup'); }
}

/** 전투에서 기술을 쓸 때: 문제 → 결과. 반환 {hit, mastered, stepDown}
 *  lesson: 배틀 학습 묶음 (battle.js 가 상대 포켓몬마다 하나 만든다) */
export async function moveQuiz({ monName, moveName, moveType, story, lesson, think }) {
  await readyEn();
  const q0 = nextQuestion({ moveType, story, lesson, think });
  if (q0.subj === 'math' && q0.kind !== 'think' && isNewSkill(q0.skill)) await lessonCard(q0, false);
  const mult = expMult();
  const x = mult.toFixed(2).replace(/\.?0+$/, ''), n = G.s.learn.streak;
  const head = n > 0 ? [`🔥 ${n}연속 · 경험치 ×${x}`, `🔥 ${n} in a row · EXP ×${x}`] : '';
  const lead = [`${monName}의 ${moveName}! 맞히면 명중!`, 'Answer right and your move hits!'];
  const { r, q, lectured } = await ask(q0, { head, lead, pulse: !!(lesson && lesson.wrongs >= 2) || !!G.s.learn.focus });
  const rec = record(q, r.ok, true, { lectured });
  lessonResult(lesson, r.ok);
  notifyFocus(rec.focus);
  if (r.ok) {
    if (rec.mastered) { toast(rec.leap ? `🦘 도약! '${q.title}' 통과, '${rec.leap}'도 건너뛰기 — 나중에 확인 문제가 나와!` : rec.fast ? `🚀 5연속 이상! '${q.title}' 통과 — 바로 다음 단계로!` : `⭐ '${q.title}' 익힘! 다음 단계로!`, 2400); sfx('levelup'); }
    if (!lectured) await sleep(350); // 정답 칸이 초록으로 바뀌는 것을 잠깐 보여 준다
    await showRight(r, q, lectured ? ['명중! 강의에서 본 그대로야. ', 'Hit! Just like the lesson. '] : ['정답! ', 'Correct! '], ['공격! ▶', 'Attack! ▶'], true);
    return { hit: true, mastered: rec.mastered };
  }
  await sleep(150);
  await showWrong(r, q, ['앗, 빗나갔어!', 'Oh no, it missed!'], ['오박사의 설명', 'Professor Oak explains'], ['비슷한 문제로 다시 해 볼래! ▶', 'Try a similar one! ▶']);
  // 재도전: 묶음이 있으면 같은 가족의 더 쉬운 문제(보기 3개), 없으면 같은 주제 쉬운 문제
  const q2 = lesson ? nextQuestion({ lesson }) : questionFor(q.subj, q.skill, { three: true });
  const { r: r2, q: q2b, lectured: lec2 } = await ask(q2, { retry: true, lead: ['이번엔 할 수 있어!', 'You can do it this time!'], pulse: true });
  record(q2b, r2.ok, false, { lectured: lec2 });
  lessonResult(lesson, r2.ok, true);
  if (!lec2) await sleep(150);
  if (r2.ok) {
    // 다시 도전에서 강의를 끝까지 봤으면 2분 기다린 대가로 명중
    await showRight(r2, q2b, lec2 ? ['명중! 강의 끝까지 본 보람이 있지? ', 'Hit! Watching the lesson paid off! '] : ['이해했구나! 👍 ', 'You got it! 👍 '], lec2 ? ['공격! ▶', 'Attack! ▶'] : ['계속 ▶', 'Go on ▶'], true);
    if (lec2) return { hit: true, mastered: false };
  } else await showWrong(r2, q2b, ['괜찮아, 다음에 또 나올 거야. 모르겠으면 다음엔 📺 강의를 봐 봐!', "It's okay, you'll see it again. If you're stuck, try the 📺 lesson next time!"], ["다시 한 번 볼까?", "Let's look again"], ['계속 ▶', 'Go on ▶']);
  return { hit: false, stepDown: rec.stepDown };
}

/** 오박사의 1분 강의: 처음 보는 주제의 핵심 한 줄 + 왜 필요한지 + 예시 풀이(그림) */
async function lessonCard(q, again) {
  const nk = skillNote(q.skill), exk = (MATH_BY[q.skill] || {}).gen?.(false) || null, can = quizEn(q.subj);
  for (let en = can; ; en = !en) {
    const n = en ? { t: enTitle(q.skill, nk.t), idea: tr(nk.idea), need: tr(nk.need) } : nk;
    const lecWhy = en ? enWhy(q.skill) : (DB.lectures || {})[q.skill]?.why || '';
    const ex = exk && en ? enView(exk) : exk;
    const box = el('div', { class: 'win quiz lesson done' });
    const face = portraitUrl('oak');
    const holder = el('div', { class: 'explain' });
    const body = el('div', { class: 'qbody' }, el('div', { class: 'ql' }, el('div', { class: 'q' }, n.t)), holder);
    box.append(el('div', { class: 'top' }, face ? el('div', { class: 'face', style: { backgroundImage: `url(${face})` } }) : null,
      el('span', { class: 'tag', style: { background: '#f0a500' } }, P(en, again ? ['다시 차근차근', 'Step by step'] : ['새 주제!', 'New topic!'])), el('span', { class: 'skill' }, P(en, ['오박사의 1분 강의', "Professor Oak's 1-minute lesson"])),
      can ? el('button', { class: 'qt lang-btn', type: 'button', onclick: () => box.__end('lang') }, en ? '한국어' : 'English') : null), body);
    root().append(box);
    document.body.classList.add('in-quiz');
    const v = await pager(box, { body, holder, more: P(en, ['다음', 'Next']), label: P(en, again ? ['알겠어요! 다음엔 맞힐게요 ▶', "Got it! I'll get it next time ▶"] : ['알겠어요! 문제 풀기 ▶', 'Got it! Start ▶']), blocks: [
      lecWhy ? el('div', { class: 'why2' }, el('b', {}, P(en, ['📜 왜 생겼을까? ', '📜 How did it start? '])), lecWhy) : null,
      n.idea ? el('div', {}, el('b', {}, P(en, ['🔑 핵심: ', '🔑 Key idea: '])), n.idea) : null,
      n.need ? el('div', { class: 'need' }, el('b', {}, P(en, ['💡 왜 필요할까? ', '💡 Why do we need it? '])), n.need) : null,
      ex ? el('div', {}, el('b', {}, P(en, ['📌 예시: ', '📌 Example: '])), ex.q, el('br'), el('b', { style: { color: '#2fae5b' } }, '→ ' + ex.a[ex.c]), ' — ', ex.why) : null,
      ex ? stepBlock(ex.steps, en) : null, ex ? picture(ex.viz) : null] });
    close(box);
    if (v !== 'lang') return;
  }
}

/** 배치 고사 한 문제 (재도전 없이, 정답/설명만 짧게) */
export async function placementQuiz(q, idx, total) {
  await readyEn();
  const r = await showQuestion(q, { head: [`자격 시험 ${idx}/${total}`, `Test ${idx}/${total}`], lead: ['오박사: 편하게 풀어 보렴!', 'Professor Oak: Relax and try it!'], noLecture: true });
  const mark = (v) => { v.result.className = v.ok ? 'result ok' : 'result no'; v.result.textContent = P(v.en, v.ok ? ['정답!', 'Correct!'] : ['괜찮아! 모르는 건 모험하면서 배우면 돼.', "That's okay! You'll learn it on your adventure."]); return []; };
  mark(r);
  await sleep(250);
  await after(r, mark, ['다음 ▶', 'Next ▶']);
  return r.ok;
}

function close(box) {
  box.remove();
  if (!document.querySelector('.quiz') && !document.querySelector('.lecture')) document.body.classList.remove('in-quiz');
}

/* 화면 시험용 (_tools/lecshots.mjs): 원하는 문제를 띄우고 틀렸을 때 설명 카드를 본다 */
export const __quizTest = { showQuestion, showWrong, showRight, lessonCard };
