// 악기 교실: 햇빛 드는 연습실의 바이올린과 알토 색소폰. 첫 화면·설정·미션·저장·뒤로 가기를 잇는다
import { T, S, cam, ren, V, PI, W, H, $, clamp, QS, TEST, KEEP, onsize, U, toScreen } from './base.js';
import * as RM from './room.js'; import * as IN from './inst.js'; import * as A from './snd.js'; import * as TU from './tunes.js'; import * as UI from './ui.js'; import * as MO from './modes.js';
import { D, M, save, hud, title, place, KO, VERB, ALT, port } from './core.js';
import { Quest, autosave } from '../_common/quest.js';
const { P } = IN, svg = UI.svg; P.inst = D.inst; P.lv = D.lv; TU.NT.v = D.set.nm ?? (D.lv > 1 ? 1 : 2);
/* ---------- 미션 열한 가지 ---------- */
const I = k => UI.I[k];
const MI = { sound: I('bow'), finger: '<path d="M8 20v-8a2 2 0 0 1 4 0v-6a2 2 0 0 1 4 0v14"/><path d="M4 12h3M17 9h3"/>', lesson: I('learn'), song: I('song'), hi5: I('ear'), both: '<path d="M6 20l6-16 6 16"/><path d="M8.5 14h7"/>', octave: I('oct'), beat3: I('beat'), tune: I('fork'), trans: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', stage: '<path d="M3 4h18M4 4c0 6 2 9 5 10M20 4c0 6-2 9-5 10"/><path d="M3 20h18"/>' };
const go = f => () => { UI.sheetOff(); UI.shut0(); Q.shut(); f(); };
const useInst = inst => { if (P.inst != inst) setInst(inst, 1); };
const firstSong = () => TU.songsFor(P.inst)[0].id;
export const Q = Quest({
  game: 'akgi', name: '악기 교실', test: TEST && !KEEP, mute: () => !!D.set.mute, busy: () => M.m == 'play' || M.m == 'learn' || UI.isOpen(),   /* 노래·배우기 중과 결과 창이 떠 있을 땐 축하 화면을 미룬다(결과를 덮지 않게) */
  onGift: () => gifts(), css: { a: '#f4b942', g: '#8c3a1d', i: '#2b1d14', s: '#7a6450', p: '#fffaf1', b: 'BB' }, ch: [
    { t: '첫걸음', done: '악기에서 첫 소리를 냈어요.', gift: { t: '악기 색 고르기', s: '바이올린 니스 셋(호박·적갈·꿀빛), 색소폰 래커 셋(금·은·검정)을 설정에서 골라요', ic: I('gift'), go: () => settings('col'), b: '색 고르기' }, L: [
      { id: 'sound', t: '첫 소리 내기', s: '활이나 숨으로 소리를 2초 동안', ic: MI.sound, go: go(() => MO.learn(0)) },
      { id: 'finger', t: '손가락으로 음 바꾸기', s: '서로 다른 음 셋을 내요', n: 3, ic: MI.finger, go: go(() => MO.learn(P.inst == 'violin' ? 4 : 2)) },
      { id: 'lesson', t: '첫 소리 내기 끝까지', s: '배우기 걸음을 모두', ic: MI.lesson, go: go(() => MO.learn(Math.min(D.learn[P.inst] || 0, MO.nLearn(P.inst) - 1))) }] },
    { t: '솜씨', done: '노래를 끝까지 켜고 불 수 있어요.', gift: { t: '비올라와 테너 색소폰', s: '한층 낮고 굵은 두 악기. 설정에서 바꿔 들 수 있어요', ic: I('violin'), go: () => settings('alt'), b: '바꿔 들기' }, L: [
      { id: 'song', t: '노래 한 곡 끝까지', s: '기다려 주기로도 좋아요', ic: MI.song, go: go(() => MO.song(firstSong(), 'wait')) },
      { id: 'hi5', t: '높은 음 다섯 문제 한 번에', s: '귀 놀이 "높은 음 고르기" 다섯 개 모두', ic: MI.hi5, go: go(() => MO.ear('hi')) },
      { id: 'both', t: '두 악기 모두 소리 내기', s: '바이올린도, 색소폰도', n: 2, ic: MI.both, go: go(() => { useInst(D.used.violin ? 'sax' : 'violin'); MO.learn(0); }) },
      { id: 'octave', t: '한 옥타브의 비밀', s: '줄을 절반으로, 또는 옥타브 키로 두 배 높이', ic: MI.octave, go: go(() => MO.peek(P.inst == 'violin' ? 'len' : 'oct')) }] },
    { t: '큰 도전', done: '이제 작은 연주회를 여는 연주자예요.', gift: { t: '작은 연주회', s: '연습실에 꼬마전구와 트로피가 생기고, 잘하면 박수가 나와요', ic: MI.stage }, L: [
      { id: 'beat3', t: '박자대로 별 셋', s: '2단계 이상 노래를 박자대로, 도움 없이 별 셋', ic: MI.beat3, go: go(() => MO.song('london', 'beat')) },
      { id: 'tune', t: '5센트 안으로 맞추기', s: '소리굽쇠와 견주어 조율하기', ic: MI.tune, go: go(() => MO.ear('tune')) },
      { id: 'trans', t: '이조 읽기', s: '알토 색소폰 악보로 옮기기 다섯 문제 가운데 넷', ic: MI.trans, go: go(() => { useInst('sax'); MO.ear('trans'); }) },
      { id: 'stage', t: '무대에서 한 곡', s: '3단계 노래를 박자대로, 도움 없이 별 둘 이상', ic: MI.stage, go: go(() => MO.song('grace', 'beat')) }] }]
});
if (TEST && !KEEP) for (const k of ['d', 'p', 'g']) Q.S[k] = {};
let sndT = 0; const notes = new Set();
MO.hooks.ev = (k, d) => {
  if (k == 'lesson') Q.hit('lesson');
  if (k == 'song') { if (d.whole) { Q.hit('song'); if (d.mode == 'beat' && d.stars == 3 && d.lv >= 2 && !d.helped) Q.hit('beat3'); if (d.mode == 'beat' && d.lv >= 3 && !d.helped && d.stars >= 2) Q.hit('stage'); } if (Q.has(2) && d.stars >= 2) setTimeout(() => A.fx.clap(), 400); }
  if (k == 'ear' && d.kind == 'hi' && d.ok == d.n) Q.hit('hi5'); if (k == 'ear' && d.kind == 'trans' && d.ok >= 4) Q.hit('trans');
  if (k == 'tune') Q.hit('tune'); if (k == 'octave') Q.hit('octave');
};
/* 소리를 낸 시간·낸 음 가짓수는 어느 놀이에서든 센다 */
function watch(dt) { if (!P.on || M.m == 'menu') return; sndT += dt; if (sndT >= 2) Q.hit('sound'); if (!D.used[P.inst]) { D.used[P.inst] = 1; save(); } Q.best('both', D.used.violin + D.used.sax);
  if (P.held > .4) { const id = P.m + (P.inst == 'sax' ? 200 : 0); if (!notes.has(id)) { notes.add(id); if (!D.notes.includes(id)) { D.notes.push(id); if (D.notes.length > 40) D.notes.shift(); } Q.best('finger', Math.min(3, notes.size)); } } }
/* 예전 기록은 조용히 인정 */
{ const g = []; if (D.used.violin || D.used.sax) g.push('sound'); if (D.notes.length >= 3) g.push('finger'); if (D.learn.violin >= MO.nLearn('violin') || D.learn.sax >= MO.nLearn('sax')) g.push('lesson'); if (Object.keys(D.best).length) g.push('song'); if (D.used.violin && D.used.sax) g.push('both');
  for (const [k, v] of Object.entries(D.best)) { const [, id, mode] = k.split(':'), s = TU.SONGS.find(x => x.id == id); if (s && mode == 'beat' && v == 3 && s.lv >= 2) g.push('beat3'); } Q.grant(g); }
/* ---------- 선물: 악기 색, 비올라·테너, 작은 연주회 ---------- */
/* 작은 연주회 선물: 방의 꼬마전구 줄과 트로피 + 첫 화면 위쪽에 반짝이는 전구 줄, 제목 옆 트로피 */
function garland() { const n = Math.max(7, Math.round(W / 80)), Wd = Math.round(W), pts = Array.from({ length: n }, (_, i) => { const x = (i + .5) / n * Wd, y = 18 + Math.sin((i + .5) / n * Math.PI * 3) ** 2 * 34; return [x, y]; }), C = ['#ffd889', '#ffb86b', '#fff1c2', '#ffc27a'];
  $('lights').innerHTML = `<svg viewBox="0 0 ${Wd} 96"><defs><radialGradient id="bl"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs><path d="M-10 6 ${pts.map(([x, y]) => `Q ${x - Wd / n / 2} ${y + 14} ${x} ${y}`).join(' ')} Q ${Wd + 5} 40 ${Wd + 10} 6" fill="none" stroke="#4a3220" stroke-width="2" vector-effect="non-scaling-stroke"/>${pts.map(([x, y], i) => `<g class="b" style="animation-delay:${(i * 0.37) % 2.6}s"><ellipse cx="${x}" cy="${y + 16}" rx="22" ry="22" fill="url(#bl)"/><ellipse cx="${x}" cy="${y + 13}" rx="5.5" ry="8" fill="${C[i % 4]}"/><rect x="${x - 3}" y="${y + 1}" width="6" height="5" rx="1" fill="#6b4a2a"/></g>`).join('')}</svg>`; }
function gifts() { IN.VB.color(Q.has(0) ? D.set.col.violin : 0); IN.XB.color(Q.has(0) ? D.set.col.sax : 0); if (!Q.has(1)) D.set.alt = { violin: 0, sax: 0 }; P.alt = D.set.alt[P.inst]; RM.gifts(Q.has(2)); document.body.classList.toggle('g3', !!Q.has(2)); if (Q.has(2)) garland(); }
onsize.push(() => { if (document.body.classList.contains('g3')) garland(); });
/* ---------- 첫 화면 ---------- */
function setInst(inst, quiet) { D.inst = inst; P.inst = inst; P.alt = D.set.alt[inst]; save(); A.hushAll(); IN.reset(); if (M.m == 'menu') { IN.camFor(); drawMenu(); } else if (!quiet) menu(); }
export function menu() { MO.leave(); for (const k of Object.keys(M)) delete M[k]; M.m = 'menu'; P.view = 'menu'; P.input = 0; P.lv = D.lv; IN.camFor(); hud({}); $('menu').classList.remove('off'); UI.sheetOff(); drawMenu(); place(); IN.camFor(); }
MO.hooks.menu = menu; MO.hooks.back = () => menu();
const nextSong = () => TU.songsFor(P.inst).find(s => !(D.best[`${P.inst}:${s.id}:wait`] >= 2) && !(D.best[`${P.inst}:${s.id}:beat`] >= 2)) || TU.songsFor(P.inst)[0];
function drawMenu() { const inst = D.inst, other = inst == 'violin' ? 'sax' : 'violin', learned = (D.learn[inst] || 0) >= MO.nLearn(inst), at = D.at && D.at.inst == inst ? D.at : null;
  $('instb').innerHTML = `${svg(other, 26)}<span>${KO[other]}</span>`; $('exit').innerHTML = svg('exit'); $('set2').innerHTML = svg('set'); $('menu').querySelector('.ov').textContent = `${KO[inst]}${P.alt ? ' (' + ALT[inst] + ')' : ''} · ${['처음', '보통', '어른'][D.lv]} 단계`;
  let big; if (at) { const s = at.m == 'play' ? TU.SONGS.find(x => x.id == at.id) : null; big = { ic: 'resume', t: '이어서 하기', s: at.m == 'learn' ? `첫 소리 내기 ${at.i + 1}번째 걸음부터` : at.m == 'play' && s ? `${s.t} · ${at.i + 1}번째 음부터` : at.m == 'ear' ? '귀 놀이' : at.m == 'free' ? '혼자 연주' : '악기 속 구경', go: resume }; }
  else if (!learned) big = { ic: 'learn', t: '첫 판 배우기', s: `${KO[inst]} 첫 소리부터 한 걸음씩 · ${MO.nLearn(inst)}걸음`, go: () => MO.learn(D.learn[inst] || 0) };
  else { const s = nextSong(); big = { ic: 'song', t: `노래 ${VERB[inst]}`, s: `${s.t} · ${s.lv}단계`, go: () => askMode(s.id) }; }
  const m = $('menu').querySelector('.m'); m.innerHTML = `<button class="w" id="mbig">${svg(big.ic, 34)}<span>${big.t}<small>${big.s}</small></span></button><button id="msong">${svg('song')}노래</button><button id="mear">${svg('ear')}귀 놀이</button><button id="mpeek">${svg('peek')}악기 속</button>`;
  $('mbig').onclick = () => { A.on(); big.go(); }; $('msong').onclick = () => { A.on(); songs(); }; $('mear').onclick = () => { A.on(); ears(); }; $('mpeek').onclick = () => { A.on(); peeks(); };
  $('msn').innerHTML = ''; const st = document.createElement('div'); $('msn').append(st); Q.strip(st); }
function resume() { const a = D.at; if (!a) return; if (a.inst != P.inst) setInst(a.inst, 1); if (a.m == 'learn') MO.learn(a.i); else if (a.m == 'play') MO.song(a.id, a.mode, a.i); else if (a.m == 'ear') MO.ear(a.k || 'hi'); else if (a.m == 'free') MO.free(); else MO.peek(a.k); }
/* 노래 목록 → 방법 고르기 */
/* 배우기 걸음 고르기: 해 본 걸음은 별, 어디서든 다시 */
function steps() { const inst = P.inst, n = D.learn[inst] || 0; UI.sheet('배우기 걸음', null, '', sc => { sc.insertAdjacentHTML('beforeend', `<p class="why">하고 싶은 걸음을 골라요. 처음이면 1번부터.</p>`); MO.steps(inst).forEach((t, i) => sc.append(UI.item({ id: 's' + i, n: i + 1, t, r: i < n ? svg('check', 18) : '', go: () => { UI.sheetOff(); MO.learn(i); } }))); }); }
function songs() { const inst = P.inst; UI.sheet(`노래 ${VERB[inst]}`, [['1', '1단계'], ['2', '2단계'], ['3', '3단계'], ['4', '4단계']], String(Math.min(4, nextSong().lv)), (sc, k) => {
  sc.append(UI.item({ id: 'free', c: 'fr', n: svg('free', 24), t: '혼자 연주', s: inst == 'violin' ? '노래 없이 마음대로 · 활로 켜기·손가락 뜯기 · 메트로놈' : '노래 없이 마음대로 · 메트로놈과 빠르기', go: () => { UI.sheetOff(); MO.free(); } }), UI.item({ id: 'steps', c: 'fr', n: svg('learn', 24), t: '배우기 걸음 고르기', s: `${MO.nLearn(inst)}걸음 가운데 하나를 골라 다시 배워요`, go: () => { UI.sheetOff(); steps(); } }));
  sc.insertAdjacentHTML('beforeend', `<p class="why">모두 저작권이 끝난 노래예요. 기다려 주기는 맞는 음이 날 때까지 기다리고, 박자대로는 음표가 멈추지 않아요.</p>`);
  for (const s of TU.songsFor(inst).filter(s => s.lv == +k)) { const b = Math.max(D.best[`${inst}:${s.id}:wait`] || 0, D.best[`${inst}:${s.id}:beat`] || 0), tn = TU.tune(s.id, inst); sc.append(UI.item({ id: s.id, n: svg('song', 24), t: s.t, s: `${s.by} · ${s.why}`, r: UI.stars(b), go: () => askMode(s.id) })); } }); }
function askMode(id) { const s = TU.tune(id, P.inst); const d = UI.modal(`<h2>${s.t}</h2><p>${s.by} · ${s.why}</p><div class="bs" style="flex-direction:column"><button class="bt v" id="mw">${svg('wait', 20)}기다려 주기</button><button class="bt" id="mb">${svg('beat', 20)}박자대로 · 빠르기 ${s.bpm}</button><button class="bt" id="ml">${svg('listen', 20)}먼저 들어 보기</button></div>`);
  d.querySelector('#mw').onclick = () => { UI.shut0(); UI.sheetOff(); MO.song(id, 'wait'); }; d.querySelector('#mb').onclick = () => { UI.shut0(); UI.sheetOff(); MO.song(id, 'beat'); }; d.querySelector('#ml').onclick = () => { UI.shut0(); UI.sheetOff(); MO.song(id, 'listen'); }; }
function ears() { const inst = P.inst, L = [['hi', '높은 음 고르기', '두 소리 가운데 높은 쪽을 골라요', 'ear'], ['name', '음 이름 맞히기', '도레미로 들어 보기', 'song'], ...(inst == 'violin' ? [['str', '어느 줄일까', '네 줄 G·D·A·E 소리 구별', 'violin']] : [['fing', '운지 퀴즈', '악보를 보고 키를 잡아요 · 열 문제', 'sax'], ['trans', '이조 읽기', '피아노 소리를 알토 악보로 옮기기', 'song']]), ['tune', '소리 맞추기(조율)', '소리굽쇠와 5센트 안으로', 'fork'], ['mic', inst == 'violin' ? '마이크로 줄 맞추기' : '마이크로 음 맞추기', inst == 'violin' ? '진짜 바이올린 줄을 마이크로 듣고 맞춰요' : '진짜 색소폰 소리를 마이크로 듣고 맞춰요', 'mic']];
  UI.sheet('귀 놀이', null, '', sc => { sc.insertAdjacentHTML('beforeend', `<p class="why">${KO[inst]} 소리로 해요. 다섯 문제씩.</p>`); for (const [k, t, s, ic] of L) sc.append(UI.item({ id: k, n: svg(ic, 24), t, s, go: () => { UI.sheetOff(); MO.ear(k); } })); }); }
const PEEKS = { len: '줄을 절반으로 줄이면?', thick: '네 줄은 왜 소리가 다를까', body: '몸통이 없으면 어떤 소리?', helm: '아주 느리게 본 활과 줄', air: '키를 막으면 관이 길어진다', oct: '구멍 하나로 두 배 높이', reed: '갈대 조각이 숨을 끊는 법', cone: '색소폰과 클라리넷의 차이' };
function peeks() { UI.sheet('악기 속 구경', null, '', sc => { sc.insertAdjacentHTML('beforeend', `<p class="why">왜 소리가 날까? 만지고 들어 보며 알아봐요.</p>`); for (const [k, t, ic] of MO.peekList(P.inst)) sc.append(UI.item({ id: k, n: svg(ic, 24), t, s: PEEKS[k], go: () => { UI.sheetOff(); MO.peek(k); } })); }); }
/* ---------- 설정 ---------- */
const LVD = ['손 자리를 늘 보여 주고, 다음에 그을 줄을 넓게 잡아 줘요. 톡 누른 손가락은 그대로 남아요.', '안내는 처음 세 번까지. 맞는 음이면 통과.', '손 그림 없이 스스로 연주해요.'];
const NMD = ['도 · 레 · 미', 'C4 · D4 · E4', '도(C4)'], NMT = '솔(G3)처럼 글자 뒤 숫자는 소리 높이예요. 숫자가 하나 크면 한 옥타브 높고, 피아노 가운데 도가 C4예요.';
function settings(focus) { const seg = (id, L, v) => `<div class="seg" id="${id}">${L.map((t, i) => `<button data-v="${i}" class="${i == v ? 'on' : ''}">${t}</button>`).join('')}</div>`, lock = t => `<p style="font-size:14px;color:#7a6450;display:flex;gap:6px;align-items:center">${svg('lock', 16)}${t}</p>`;
  const d = UI.modal(`<h2>설정</h2><button class="tg" id="smute">소리<span class="sw ${D.set.mute ? '' : 'on'}"></span></button><button class="tg" id="svib">떨림(비브라토)<span class="sw ${D.set.vib ? 'on' : ''}"></span></button><button class="tg" id="sauto">활 알아서 켜기(칸만 누르면 소리)<span class="sw ${D.set.auto ? 'on' : ''}"></span></button><button class="tg" id="s3d">3D 색소폰 화면(연주판 대신 방 안의 색소폰)<span class="sw ${D.set.s3d ? 'on' : ''}"></span></button>
    <p class="lab">악기 소리</p>${seg('ssnd', ['녹음 소리', '만든 소리(합성)'], D.set.snd == 1 ? 1 : 0)}<p class="lab" style="margin-top:4px;font-size:13px">녹음 소리는 바이올린과 알토 색소폰만 있어요. 비올라·테너와 줄 뜯기는 늘 만든 소리예요.</p>
    <p class="lab">음 이름</p>${seg('snm', NMD, TU.NT.v)}<p class="lab" style="margin-top:4px;font-size:13px">${NMT}</p>
    <p class="lab">색소폰 연주 방식</p>${seg('splay', ['누르면 바로 소리', '키+불기'], (D.set.play == null ? D.lv == 0 : D.set.play == 0) ? 0 : 1)}
    <p class="lab">단계</p>${seg('slv', ['처음', '보통', '어른'], D.lv)}<p class="lab" id="slvd" style="margin-top:4px">${LVD[D.lv]}</p>
    <p class="lab">악기 색</p>${Q.has(0) ? seg('scv', ['호박빛', '적갈색', '꿀빛'], D.set.col.violin) + seg('scs', ['금색', '은색', '검정'], D.set.col.sax) : lock('첫걸음 미션 셋을 깨면 열려요')}
    <p class="lab">악기 바꿔 들기</p>${Q.has(1) ? seg('sav', ['바이올린', '비올라'], D.set.alt.violin) + seg('sas', ['알토', '테너'], D.set.alt.sax) : lock('솜씨 미션 넷을 깨면 열려요')}
    <p class="lab">만든 재료</p><div class="cred"><p><b>바이올린 녹음</b> VSCO2 Community Edition(Versilian Studios) 바이올린 낱음 11개. tonejs-instruments(Nicholaus Brosowsky)에 실린 판, CC BY 3.0.</p><p><b>색소폰 녹음</b> tonejs-instruments 색소폰 낱음 8개, CC BY 3.0.</p><p><b>바꾼 것</b> '악기 하나로'에서 끝 1초(색소폰 0.8초)를 끊김 없이 되풀이되게 잇고 MP3로 줄인 파일을 그대로 옮겼어요. 이 게임은 재생 속도로 음 높이를 옮기고, 활 빠르기·숨 세기로 크기와 밝기를 바꿔요. 라이선스 원문은 rec 폴더의 LICENSE-CC-BY-3.0.txt.</p><p><b>코드로 만든 소리</b> 합성 바이올린·비올라·색소폰·테너, 줄 뜯기, 반주, 메트로놈, 효과음.</p><p><b>노래</b> 저작권이 끝난 곡만(곡마다 출처는 노래 목록에). <b>글꼴</b> Pretendard(SIL 오픈 폰트 라이선스).</p></div>
    <div class="bs"><button class="bt" id="smsn">미션 목록</button></div>`);
  const sw = (id, f) => d.querySelector('#' + id).onclick = () => { f(); d.querySelector('#' + id + ' .sw').classList.toggle('on'); save(); };
  sw('smute', () => { D.set.mute = D.set.mute ? 0 : 1; A.setMute(D.set.mute); }); sw('svib', () => { D.set.vib = D.set.vib ? 0 : 1; P.vib = D.set.vib; }); sw('sauto', () => { D.set.auto = D.set.auto ? 0 : 1; if (P.inst == 'violin') P.touch = D.set.auto; IN.reset(); }); sw('s3d', () => { D.set.s3d = D.set.s3d ? 0 : 1; P.s3d = D.set.s3d; IN.reset(); IN.camFor(); IN.keysLayout(); place(); });
  const sg = (id, f) => { const e = d.querySelector('#' + id); if (!e) return; e.querySelectorAll('button').forEach(b => b.onclick = () => { e.querySelectorAll('button').forEach(x => x.classList.toggle('on', x == b)); f(+b.dataset.v); save(); }); };
  sg('ssnd', v => { D.set.snd = v; A.useRec(v == 0); IN.reset(); }); sg('snm', v => { D.set.nm = TU.NT.v = v; }); sg('splay', v => { D.set.play = v; if (P.inst == 'sax') P.touch = v == 0 ? 1 : 0; IN.reset(); IN.keysLayout(); place(); }); sg('slv', v => { D.lv = v; P.lv = v; d.querySelector('#slvd').textContent = LVD[v]; if (M.m == 'menu') drawMenu(); });
  sg('scv', v => { D.set.col.violin = v; gifts(); }); sg('scs', v => { D.set.col.sax = v; gifts(); }); sg('sav', v => { D.set.alt.violin = v; gifts(); IN.camFor(); if (M.m == 'menu') drawMenu(); }); sg('sas', v => { D.set.alt.sax = v; gifts(); IN.camFor(); if (M.m == 'menu') drawMenu(); });
  d.querySelector('#smsn').onclick = () => { UI.shut0(); Q.open(); };
  if (focus) { const e = d.querySelector(focus == 'col' ? '#scv' : '#sav'); e && e.scrollIntoView({ block: 'center' }); } }
/* ---------- 단추 ---------- */
$('back').innerHTML = svg('back'); $('hint').innerHTML = svg('help'); $('set').innerHTML = svg('set'); IN.keysUI();
$('back').onclick = () => back(); $('hint').onclick = () => { M.hint = performance.now() / 1000 + 5; UI.toast(M.m == 'learn' && M.stepP ? M.stepP : P.inst == 'violin' ? P.touch ? '칸을 누르고 있으면 소리가 나요. 부채꼴을 그으면 활을 직접 켤 수도 있어요.' : `왼손은 칸을 누르고, 오른손은 부채꼴에서 ${IN.VL.bd[1] ? '위아래로' : '좌우로'} 그어요. 손이 높으면 솔 줄, 낮으면 미 줄이에요.` : IN.sbOn() && P.touch ? '음 칸을 누르고 있으면 그 운지로 소리가 나요. 키를 직접 눌러도 누르는 동안 소리가 나요.' : IN.sbOn() ? '노란 테 키를 누르고(여러 손가락을 함께) 불기를 꾹. 음 칸을 누르면 잡을 키를 보여 줘요.' : '노란 키를 누르고(여러 손가락을 함께) 불기를 꾹 누르세요.', 3000); };
$('set').onclick = () => settings(); $('set2').onclick = () => settings(); $('instb').onclick = () => { A.on(); setInst(P.inst == 'violin' ? 'sax' : 'violin'); };
const exitGame = () => { try { if (parent !== window && parent.cG) { parent.cG(); return; } } catch { } location.href = '../../index.html'; }; $('exit').onclick = exitGame;
/* 뒤로: 창 → 목록 → 놀이 → 첫 화면. 첫 화면이면 false(배움퀘스트가 닫을지 묻는다) */
function back() { if (Q.isOpen) { Q.shut(); return true; } if ($('modal').classList.contains('on')) { UI.shut(); return true; } if ($('sheet').classList.contains('on')) { UI.sheetOff(); return true; } if (M.m != 'menu') { if (M.m == 'play' && M.mode != 'listen' && M.i > 0 && M.i < (M.ns || []).length) { D.at = { m: 'play', inst: P.inst, id: M.id, mode: M.mode, i: M.i }; save(); } menu(); return true; } return false; }
window.lpBack = () => back();
document.addEventListener('visibilitychange', () => MO.sleep(document.hidden));
if (parent == window) { let arm = 0; const trap = () => { try { history.pushState({ akgi: 1 }, ''); } catch { } }; trap(); addEventListener('popstate', () => { if (back()) { arm = 0; trap(); return; } if (arm) { history.back(); return; } arm = 1; trap(); UI.toast('한 번 더 누르면 나가요'); setTimeout(() => arm = 0, 2200); }); }
/* 하던 자리 저장 */
autosave(() => { if (M.m == 'play' && P.input && M.mode != 'listen' && M.ns && M.i < M.ns.length) D.at = { m: 'play', inst: P.inst, id: M.id, mode: M.mode, i: M.i }; save(); });
/* ---------- 크기·장면 ---------- */
onsize.push(() => { IN.camFor(); if (performance.now() < 1500) IN.CV.snap = 1; IN.keysLayout(); place(); });
A.setMute(D.set.mute); A.useRec(D.set.snd != 1); gifts(); IN.keysLayout(); menu(); IN.CV.snap = 1;
let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); last = n; U.t.value += dt; RM.tick(dt, U.t.value); IN.tick(dt); MO.tick(dt); watch(dt); IN.render(); }; requestAnimationFrame(loop);
ren.domElement.addEventListener('webglcontextrestored', () => { IN.camFor(); });
window.__g = { T, S, cam, V, toScreen, D, M, P, Q, IN, MO, TU, A, at: () => MO.at(), menu, back, setInst, settings, songs, gifts };
window.__ok = 1;
