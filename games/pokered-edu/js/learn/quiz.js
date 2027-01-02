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

const MATH_BY = MATH_ALL_BY;
/* 인문(역사·지리·음악·미술·철학)까지 태그가 떠야 한다 (요구사항 17번). */
const SUBJ = {
  math: ['수학', '#3b6cd4'],
  sci: ['과학', '#3fb950'],
  hum: ['인문', '#b5651d'],
  art: ['예체능', '#d81b60'],
  job: ['직업', '#6d4c41'],
};
const subjTag = (s) => SUBJ[s] || SUBJ.math;
/** 이걸 왜 배우지? 문제의 need → 주제 메모 → 강의의 why(옛날 사람들이 겪은 골칫거리와 그래서 만든 것) */
const whyLearn = (it, skill) => it.need || (skill && skillNote(skill).need) || (skill && (DB.lectures || {})[skill]?.why) || '';
const KIND = { principle: ['🧠 원리', '#7c4dff'], calc: ['✏️ 계산', '#0288d1'], apply: ['🌍 상황', '#00897b'] };

/** 한 문제를 보여주고 답을 받는다. 반환 {ok, pick, box, result} 또는 {lecture:true} */
function showQuestion(q, opts) {
  return new Promise((resolve) => {
    const it = q.item;
    window.__peQ = { c: it.c, a: it.a, q: it.q, skill: q.skill, kind: q.kind, subj: q.subj, three: !!it.three }; // 자동 점검용
    const [sname, scol] = subjTag(q.subj);
    const kind = KIND[q.kind];
    const box = el('div', { class: 'win quiz' });
    const top = el('div', { class: 'top' },
      el('span', { class: 'tag', style: { background: scol } }, sname),
      kind ? el('span', { class: 'tag', style: { background: kind[1] } }, kind[0]) : null,
      el('span', { class: 'skill' }, q.title || skillTitle(q.skill)),
      opts.retry ? el('span', { class: 'tag', style: { background: '#f0a500' } }, '다시 도전') : null,
      it.three ? el('span', { class: 'tag', style: { background: '#8d6e63' } }, '쉬운 문제') : null,
      opts.head ? el('span', { class: 'streak' }, opts.head) : null);
    const lead = opts.lead ? el('div', { class: 'jua', style: { color: '#b33', marginBottom: '.3em' } }, opts.lead) : null;
    const qq = el('div', { class: 'q' }, it.q);
    // 📖 낱말 풀이: 문제 속 처음 보는 말을 그 자리에서 풀어 준다 (병석님 10-23: "질문도 이해를 못하겠어")
    const help = it.help ? el('div', { class: 'help' }, el('b', {}, '📖 '), it.help) : null;
    const pic = picture(it.pic);
    const btns = it.a.map((a, i) => el('button', { onclick: () => choose(i) }, el('span', { class: 'k' }, String(i + 1)), el('span', {}, a)));
    const ans = el('div', { class: 'ans' + (it.a.length === 3 ? ' three' : '') }, ...btns);
    const result = el('div', { class: 'result' });
    const lec = opts.noLecture ? null
      : el('button', { class: 'lec-btn' + (opts.pulse ? ' pulse' : ''), onclick: () => toLecture() }, '📺 모르겠으면 강의 보기 (2분)');
    const left = el('div', { class: 'ql' }, lead, qq, help, pic ? el('div', { class: 'pic' }, pic) : null);
    const right = el('div', { class: 'qr' }, ans, lec);
    const holder = el('div', { class: 'explain' });
    const body = el('div', { class: 'qbody' }, left, right, holder);
    const out = { box, result, body, holder, pic };
    box.append(top, body);
    root().append(box);
    document.body.classList.add('in-quiz');
    watch(box, () => { box.__level = fitQuestion(box, { body, left, item: it }); });
    if (opts.answered) {
      // 강의를 끝까지 본 뒤: 같은 문제를 정답 표시한 채로 보여 주고 맞힌 것으로 끝낸다
      btns.forEach((b) => { b.disabled = true; });
      btns[it.c].classList.add('ok');
      sfx('ok');
      box.classList.add('keep-lead');
      resolve({ ok: true, pick: it.c, ...out });
      return;
    }
    let sel = -1, done = false;
    const n = it.a.length;
    const paint = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
    const onNum = (e) => {
      if (done) return;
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
  const r2 = await showQuestion(q, { ...opts, answered: true, noLecture: true, lead: '📺 강의를 끝까지 봤구나! 정답으로 쳐 줄게 👍' });
  return { r: r2, q, lectured: true };
}

/** 답한 뒤 화면: 문제는 짧게, 보기는 고른 것 ✗ 과 정답 ✓ 만 남기고, 설명을 쪽으로 나눠 보여 준다 */
async function after(r, blocks, label) {
  r.box.classList.add('done');
  await pager(r.box, { body: r.body, holder: r.holder, blocks: [r.result, ...blocks], label });
  close(r.box);
}
const needBlock = (it, skill, head) => { const t = whyLearn(it, skill); return t ? el('div', { class: 'need' }, el('b', {}, head), t) : null; };
/** 풀이 순서는 한 덩어리로 — 쪽 사이에서 1번만 따로 떨어지지 않게 */
const stepBlock = (steps) => (steps && steps.length ? el('div', { class: 'steps' }, el('div', { class: 'lbl' }, '📝 풀이 순서'), ...steps.map((t, i) => el('div', { class: 'st' }, el('b', {}, String(i + 1)), el('span', {}, t)))) : null);
/** 맞혔을 때: 결과 + 어디에 쓰일까 (문제 그림은 자리가 있으면) */
function showRight(r, q, text, label) {
  r.result.className = 'result ok'; r.result.textContent = text;
  if (r.pic) r.pic.dataset.opt = '';
  return after(r, [r.pic, needBlock(q.item, q.skill, '💡 어디에 쓰일까? ')], label);
}
/** 틀렸을 때: 왜 헷갈렸나 → 정답 → 풀이 순서 → 그림 → 왜 배울까 */
function showWrong(r, q, text, title, label) {
  r.result.className = 'result no'; r.result.textContent = text;
  return after(r, explainBlocks(q.item, r.pick, title, q.skill), label);
}

function explainBlocks(it, pick, title, skill) {
  const face = portraitUrl('oak');
  const first = el('div', { class: 'say' }, face ? el('div', { class: 'face', style: { backgroundImage: `url(${face})` } }) : null, el('div', { class: 'lbl' }, title));
  if (pick != null && it.wrong[pick]) {
    const txt = String(it.a[pick]); const frac = txt.match(/(\d+)\/\d+[^\d]*$/);
    const last = frac ? frac[1].slice(-1) : txt.replace(/[^가-힣0-9A-Za-z²³]+$/, '').slice(-1);
    first.append(el('div', {}, `"${it.a[pick]}"${hasBatchim(last) ? '을' : '를'} 골랐구나. `, it.wrong[pick]));
  }
  return [first,
    el('div', { class: 'why' }, el('b', {}, '정답은 '), el('b', { style: { color: '#2fae5b' } }, it.a[it.c]), ' — ', it.why),
    stepBlock(it.steps), picture(it.viz || it.pic), needBlock(it, skill, '💡 이걸 왜 배울까? ')];
}

function notifyFocus(f) {
  if (!f) return;
  if (f.on) toast(`🎯 '${f.t}' 집중 모드! 이 가족 문제를 차근차근 더 풀어 볼게`, 2600);
  if (f.off) { toast(`🎉 '${f.t}' 집중 모드 끝! 이제 잘 알게 됐구나`, 2600); sfx('levelup'); }
}

/** 전투에서 기술을 쓸 때: 문제 → 결과. 반환 {hit, mastered, stepDown}
 *  lesson: 배틀 학습 묶음 (battle.js 가 상대 포켓몬마다 하나 만든다) */
export async function moveQuiz({ monName, moveName, moveType, story, lesson }) {
  const q0 = nextQuestion({ moveType, story, lesson });
  if (q0.subj === 'math' && isNewSkill(q0.skill)) await lessonCard(q0, false);
  const mult = expMult();
  const head = G.s.learn.streak > 0 ? `🔥 ${G.s.learn.streak}연속 · 경험치 ×${mult.toFixed(2).replace(/\.?0+$/, '')}` : '';
  const lead = `${monName}의 ${moveName}! 맞히면 명중!`;
  const { r, q, lectured } = await ask(q0, { head, lead, pulse: !!(lesson && lesson.wrongs >= 2) || !!G.s.learn.focus });
  const rec = record(q, r.ok, true, { lectured });
  lessonResult(lesson, r.ok);
  notifyFocus(rec.focus);
  if (r.ok) {
    r.result.className = 'result ok';
    r.result.textContent = (lectured ? '명중! 강의에서 본 그대로야. ' : '정답! ') + (q.item.why || '');
    if (rec.mastered) { toast(rec.leap ? `🦘 도약! '${q.title}' 통과, '${rec.leap}'도 건너뛰기 — 나중에 확인 문제가 나와!` : rec.fast ? `🚀 5연속 이상! '${q.title}' 통과 — 바로 다음 단계로!` : `⭐ '${q.title}' 익힘! 다음 단계로!`, 2400); sfx('levelup'); }
    if (!lectured) await sleep(350); // 정답 칸이 초록으로 바뀌는 것을 잠깐 보여 준다
    await showRight(r, q, r.result.textContent, '공격! ▶');
    return { hit: true, mastered: rec.mastered };
  }
  await sleep(150);
  await showWrong(r, q, '앗, 빗나갔어!', '오박사의 설명', '비슷한 문제로 다시 해 볼래! ▶');
  // 재도전: 묶음이 있으면 같은 가족의 더 쉬운 문제(보기 3개), 없으면 같은 주제 쉬운 문제
  const q2 = lesson ? nextQuestion({ lesson }) : questionFor(q.subj, q.skill, { three: true });
  const { r: r2, q: q2b, lectured: lec2 } = await ask(q2, { retry: true, lead: '이번엔 할 수 있어!', pulse: true });
  record(q2b, r2.ok, false, { lectured: lec2 });
  lessonResult(lesson, r2.ok, true);
  if (!lec2) await sleep(150);
  if (r2.ok) {
    // 다시 도전에서 강의를 끝까지 봤으면 2분 기다린 대가로 명중
    await showRight(r2, q2b, (lec2 ? '명중! 강의 끝까지 본 보람이 있지? ' : '이해했구나! 👍 ') + (q2b.item.why || ''), lec2 ? '공격! ▶' : '계속 ▶');
    if (lec2) return { hit: true, mastered: false };
  } else await showWrong(r2, q2b, '괜찮아, 다음에 또 나올 거야. 모르겠으면 다음엔 📺 강의를 봐 봐!', '다시 한 번 볼까?', '계속 ▶');
  return { hit: false, stepDown: rec.stepDown };
}

/** 오박사의 1분 강의: 처음 보는 주제의 핵심 한 줄 + 왜 필요한지 + 예시 풀이(그림) */
async function lessonCard(q, again) {
  const n = skillNote(q.skill);
  const lecWhy = (DB.lectures || {})[q.skill]?.why || '';
  const ex = (MATH_BY[q.skill] || {}).gen?.(false);
  const box = el('div', { class: 'win quiz lesson done' });
  const face = portraitUrl('oak');
  const holder = el('div', { class: 'explain' });
  const body = el('div', { class: 'qbody' }, el('div', { class: 'ql' }, el('div', { class: 'q' }, n.t)), holder);
  box.append(el('div', { class: 'top' }, face ? el('div', { class: 'face', style: { backgroundImage: `url(${face})` } }) : null, el('span', { class: 'tag', style: { background: '#f0a500' } }, again ? '다시 차근차근' : '새 주제!'), el('span', { class: 'skill' }, '오박사의 1분 강의')), body);
  root().append(box);
  document.body.classList.add('in-quiz');
  await pager(box, { body, holder, label: again ? '알겠어요! 다음엔 맞힐게요 ▶' : '알겠어요! 문제 풀기 ▶', blocks: [
    lecWhy ? el('div', { class: 'why2' }, el('b', {}, '📜 왜 생겼을까? '), lecWhy) : null,
    n.idea ? el('div', {}, el('b', {}, '🔑 핵심: '), n.idea) : null,
    n.need ? el('div', { class: 'need' }, el('b', {}, '💡 왜 필요할까? '), n.need) : null,
    ex ? el('div', {}, el('b', {}, '📌 예시: '), ex.q, el('br'), el('b', { style: { color: '#2fae5b' } }, '→ ' + ex.a[ex.c]), ' — ', ex.why) : null,
    ex ? stepBlock(ex.steps) : null, ex ? picture(ex.viz) : null] });
  close(box);
}

/** 배치 고사 한 문제 (재도전 없이, 정답/설명만 짧게) */
export async function placementQuiz(q, idx, total) {
  const r = await showQuestion(q, { head: `자격 시험 ${idx}/${total}`, lead: '오박사: 편하게 풀어 보렴!', noLecture: true });
  r.result.className = r.ok ? 'result ok' : 'result no';
  r.result.textContent = r.ok ? '정답!' : '괜찮아! 모르는 건 모험하면서 배우면 돼.';
  await sleep(250);
  await after(r, [], '다음 ▶');
  return r.ok;
}

function close(box) {
  box.remove();
  if (!document.querySelector('.quiz') && !document.querySelector('.lecture')) document.body.classList.remove('in-quiz');
}

/* 화면 시험용 (_tools/lecshots.mjs): 원하는 문제를 띄우고 틀렸을 때 설명 카드를 본다 */
export const __quizTest = { showQuestion, showWrong, showRight, lessonCard };
