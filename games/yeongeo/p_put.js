// 어디에 둘까: 펫 호텔 놀이방. 아이가 영어로 말한 자리(in·on·under·behind…)에 동물·장난감을 끌어다 놓는다
import { $, V, PI, R, snd, shuffle, pick, toScreen, cam } from './base.js';
import { ST, PPL, place } from './town.js';
import { mk } from './models.js';
import { look, inp, nearest, onPlane } from './rig.js';
import { bubble, panel, toast, img, zone, tag, clearTags, fitPanel, headBox } from './ui.js';
import { HB, hit, later, walk, walking, fit, jo, emit } from './hub.js';
import { WD, mark } from './words.js';
import * as gd from './guide.js';
import { tween } from '../munmyeong/fx.js';
const PET = { cat: ['cat', '고양이'], dog: ['dog', '강아지'], duck: ['duck', '오리'], rabbit: ['rabbit', '토끼'], ball: ['ball', '공'], bear: ['teddy bear', '곰 인형'] };
const TG = { box: ['the box', '상자'], table: ['the table', '탁자'], chair: ['the chair', '의자'], sofa: ['the sofa', '소파'], shelf: ['the shelf', '선반'], basket: ['the basket', '바구니'], rug: ['the rug', '깔개'], lamp: ['the lamp', '전등'], 'chair|table': ['the chair and the table', '의자와 탁자'] };
const PK = { in: '안에', on: '위에', under: '아래에', behind: '뒤에', 'in front of': '앞에', 'next to': '옆에', between: '사이에' };
/* 수준 8~10은 같은 뜻의 어려운 말: beneath = under, atop = on … */
const HARD = { 8: { in: 'inside', on: 'on top of', under: 'underneath', 'next to': 'beside' }, 9: { in: 'inside', on: 'on top of', under: 'beneath', 'next to': 'beside' }, 10: { in: 'within', on: 'atop', under: 'beneath', 'next to': 'adjacent to' } };
const VB = { 7: ['Could you put', '?'], 8: ['Please place', '.'], 9: ['Carefully position', '.'], 10: ['Kindly situate', '.'] };
const allow = lv => ['in', 'on', ...lv >= 2 ? ['under'] : [], ...lv >= 3 ? ['behind', 'in front of'] : [], ...lv >= 4 ? ['next to'] : [], ...lv >= 5 ? ['between'] : []];
const em = s => `<em>${s}</em>`, word = (p, lv) => (HARD[lv] || {})[p] || p;
let RM = null, pets = [], want = [], mis = 0, hints = 0, t0 = 0, hold = null, sel = null, zs = [], done = 0, idle = 0, kid = null, hot = -1, tags = [];
const W2 = p => RM ? RM.g.localToWorld(p.clone()) : p.clone(), petTop = p => W2(p.o.position.clone().setY(p.o.position.y + .16)), zTop = z => W2(z.at.clone().setY(z.at.y + .02));
const head = () => kid.G.position.clone().add(V(0, 1.45 * kid.k, 0));
function phrase(w, lv) { const p = word(w.z.p, lv), pt = `${p} ${TG[w.z.t][0]}`; return { en: `the ${PET[w.k][0]} ${em(p)} ${TG[w.z.t][0]}`, ko: `${jo(PET[w.k][1], '을', '를')} ${TG[w.z.t][1]} ${PK[w.z.p]}`, pt }; }
function ask() { const lv = HB.tut ? 1 : HB.lv, A = allow(Math.min(lv, 6)), Z = RM.zones.filter(z => A.includes(z.p)), n = lv >= 6 && R() < .5 ? 2 : 1, ks = shuffle(Object.keys(PET)).slice(0, 4), F = Array.isArray(HB.focus) ? Z.filter(z => HB.focus.includes(z.p)) : [], zz = shuffle((F.length ? F : Z).slice());
  want = []; for (let i = 0; i < n; i++) { let z = zz.find(z => !want.some(w => w.z.t.split('|').some(t => z.t.includes(t)))) || zz[i]; zz.splice(zz.indexOf(z), 1); want.push({ k: ks[i], z }); }
  if (HB.tut) want = [{ k: 'cat', z: RM.zones.find(z => z.p == 'in' && z.t == 'box') }];
  const ph = want.map(w => phrase(w, lv)), vb = VB[lv] || ['Put', '.']; let en = `${vb[0]} ${ph.map(p => p.en).join(' and ')}${vb[1]}`; if (lv <= 6) en = en.replace(/^Put/, pick(['Put', 'Put', 'Please put'])); const ko = ph.map(p => p.ko).join(', ') + ' 놓아 주세요.';
  return { en, ko, say: en.replace(/<[^>]+>/g, ''), pets: HB.tut ? ['cat', ks.find(k => k != 'cat')] : ks.slice(0, Math.max(n + 1, lv <= 1 ? 2 : lv <= 3 ? 3 : 4)) }; }
let q = null;
function setPets() { for (const p of pets) RM.g.remove(p.o); pets = []; const ks = shuffle(q.pets.slice()); ks.forEach((k, i) => { const o = fit(mk(k), k == 'ball' ? .24 : .36); o.position.copy(RM.mat[i]); o.rotation.y = R() * .5 - .25; RM.g.add(o); pets.push({ k, o, home: i, at: null }); }); }
const ring = on => { for (const z of zs) z.off(); zs = []; if (on) zs = RM.zones.map(z => zone(() => zTop(z))); };
function back(p, d = 0) { const a = p.o.position.clone(), b = RM.mat[p.home]; p.at = null; later(() => tween(.4, e => { p.o.position.lerpVectors(a, b, e); p.o.position.y += Math.sin(e * PI) * .3; }), d); }
function drop(p, z) { const a = p.o.position.clone(); idle = 0; p.at = z; ring(0); snd.put(); tween(.28, e => { p.o.position.lerpVectors(a, z.at, e); p.o.position.y += Math.sin(e * PI) * .2; }, () => judge(p, z)); }
function judge(p, z) { if (!RM) return; const i = want.findIndex(w => w.k == p.k && w.z == z), pp = toScreen(petTop(p));
  if (i >= 0) { want.splice(i, 1); snd.ok(); emit('place', { p: z.p, mis }); const t = tag(`<b>${word(z.p, HB.lv)}</b> ${TG[z.t][0]}<small>${TG[z.t][1]} ${PK[z.p]}</small>`, () => petTop(p).add(V(0, .12, 0)), 'ok'); tags.push(t); if (!want.length) win(pp); return; }
  mis++; gd.G.combo = 0; snd.bad(); kid.mood = 'try'; const w = want.find(w => w.k == p.k), t = tag(`<b>${word(z.p, HB.lv)}</b> ${TG[z.t][0]}<small>지금은 ${TG[z.t][1]} ${PK[z.p]}</small>`, () => petTop(p).add(V(0, .12, 0)), 'no'); tags.push(t);
  toast(w ? `${em(word(w.z.p, HB.lv))} ${TG[w.z.t][0]} = ${TG[w.z.t][1]} ${em(PK[w.z.p])}. 다시 놓아 봐요.` : `이건 ${em(PET[p.k][0])}(${PET[p.k][1]})예요. 다른 친구를 옮겨요.`, 3.4); if (mis > 1 || HB.lv <= 1) bubble.ko(q.ko);
  later(() => { t.off(); tags = tags.filter(x => x != t); kid.mood = 'calm'; }, 1600); back(p, 900); }
function win(pp) { done = 1; gd.aim(null); const el = (performance.now() - t0) / 1000, v = mis || hints ? 1 : el < 7 + q.say.length * .06 ? 2 : 1; kid.mood = 'happy'; gd.grade(v, pp.x, pp.y - 40, { ...(mis ? { en: 'Good!', ko: '고쳐서 해냈어요' } : {}), avoid: () => headBox(head) }); if (mis) gd.G.combo = 0; emit('win', { mis, hints });
  for (const w of [...q.w0]) { mark(PET[w.k][0] == 'teddy bear' ? 'bear' : w.k, !mis); const pw = word(w.z.p, HB.lv); if (WD[pw]) mark(pw, !mis); }
  later(() => bubble.show(pick(['Thank you!', 'Great job!', 'Perfect!']), q.ko, head, { delay: 0 }), 300); gd.SK.did('put'); const last = hit(); later(() => { for (const t of tags) t.off(); tags = []; bubble.off(); if (!last && RM) round(); }, 2300); }
const zi = z => RM.zones.indexOf(z), zw = ([k, i]) => ({ k, z: RM.zones[i] });
function round(sn) { done = 0; mis = 0; hints = 0; idle = 0; sel = null; q = ask(); q.w0 = want.slice();
  /* 이어 하기: 나갔던 그 부탁, 이미 바르게 놓은 친구는 그 자리에 */ if (sn && sn.q && sn.want) { q = { ...sn.q, w0: sn.w0.map(zw) }; want = sn.want.map(zw); mis = sn.mis || 0; hints = sn.hints || 0; }
  for (const t of tags) t.off(); tags = []; setPets(); if (sn && sn.at) for (const [k, i] of sn.at) { const p = pets.find(p => p.k == k), z = RM.zones[i]; if (!p || !z) continue; p.at = z; p.o.position.copy(z.at); tags.push(tag(`<b>${word(z.p, HB.lv)}</b> ${TG[z.t][0]}<small>${TG[z.t][1]} ${PK[z.p]}</small>`, () => petTop(p).add(V(0, .12, 0)), 'ok')); } kid.mood = 'calm'; const pics = HB.lv <= 1 || HB.tut ? `<span class="ip">${q.w0.map(w => img(w.k) + img(w.z.t.split('|')[0])).join('')}</span> ` : ''; later(() => { if (!RM) return; bubble.show(q.en, pics ? pics + q.ko : '', head, { listen: HB.lv >= 3 }); t0 = performance.now(); }, 450); }
export default {
  id: 'put', name: '어디에 둘까', face: () => headBox(head),
  snap() { if (!q || !RM) return undefined; if (done) return null; return { q: { en: q.en, ko: q.ko, say: q.say, pets: q.pets }, want: want.map(w => [w.k, zi(w.z)]), w0: q.w0.map(w => [w.k, zi(w.z)]), at: pets.filter(p => p.at && !want.some(w => w.k == p.k) && q.w0.some(w => w.k == p.k && w.z == p.at)).map(p => [p.k, zi(p.at)]), mis, hints }; },
  start(lv, sn) { RM = ST.room; look(RM.cam, RM.g); for (const k in PPL) PPL[k].G.visible = false; kid = PPL.boy; const st = W2(RM.kid), face = RM.g.rotation.y + .25; place(kid, st.x, st.z, face, .12); kid.look = cam.position;
    panel(`<div class="row"><button class="bt" id="pic"><span>그림 힌트</span></button><button class="bt g" id="again2">다시 듣기</button></div>`); $('pic').style.display = HB.lv <= 1 ? 'none' : ''; $('pic').onclick = () => { if (!q || done) return; hints++; snd.pop(); bubble.ko(`<span class="ip">${q.w0.map(w => img(w.k) + img(w.z.t.split('|')[0])).join('')}</span> ${q.ko}`); bubble.reveal(); }; $('again2').onclick = () => { snd.on(); bubble.on && $('ag').click(); }; fitPanel();
    inp.h = { down(x, y) { if (done || !RM) return; if (sel) { const z = nearest(RM.zones, x, y, zTop, 60); if (z) { const p = sel; sel = null; drop(p, z); return; } } const p = nearest(pets.filter(p => !p.at || !want.length), x, y, petTop, 66); if (!p) { if (sel) { const s = sel; sel = null; ring(0); back(s); } return; } if (p.at && want.every(w => w.k != p.k)) return; hold = { p, x, y, mv: 0 }; },
      move(x, y) { if (!hold) return; if (!hold.mv && Math.hypot(x - hold.x, y - hold.y) > 12) { hold.mv = 1; if (sel && sel != hold.p) back(sel); sel = null; ring(1); snd.pick(); } if (!hold.mv) return; const f = onPlane(x, y, RM.g.position.y + .12); if (f) { const l = RM.g.worldToLocal(f); hold.p.o.position.set(l.x, .42, l.z); } let b = null, bd = 70; zs.forEach((z, i) => { const s = toScreen(zTop(RM.zones[i])), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; b = i; } }); hot = b ?? -1; zs.forEach((z, i) => z.e.classList.toggle('on', i == hot)); },
      up(x, y) { if (!hold) return; const h = hold; hold = null; if (!h.mv) { if (sel == h.p) { sel = null; ring(0); back(h.p); return; } if (sel) back(sel); sel = h.p; sel.o.position.y = RM.mat[0].y + .2; ring(1); snd.pick(); return; } if (hot >= 0) { const z = RM.zones[hot]; hot = -1; drop(h.p, z); } else { ring(0); back(h.p); } }, cancel() { if (hold && hold.mv) back(hold.p); hold = null; ring(0); } };
    later(() => RM && round(sn), 500); },
  stop() { if (!RM) return; ring(0); for (const t of tags) t.off(); tags = []; for (const p of pets) RM.g.remove(p.o); pets = []; bubble.off(); for (const k in PPL) PPL[k].G.visible = false; RM = null; q = null; },
  tick(dt, t) { if (!RM || !q) return; idle += dt; if (sel) sel.o.position.y = RM.mat[0].y + .2 + Math.abs(Math.sin(t * 5)) * .06; if (done || walking(kid) || !bubble.on || hold && hold.mv || !want.length) { gd.aim(null); return; }
    const show = HB.tut || mis >= 2, w = (sel && want.find(w => w.k == sel.k)) || want[0];
    /* 친구를 골라 두었으면: 놓을 자리(두 번 틀리면 정답 자리, 아니면 그 물건 둘레 자리들을 차례로) */
    if (sel) { const ob = w.z.t.split('|'), A = allow(Math.min(HB.tut ? 1 : HB.lv, 6)), Z = show ? [w.z] : RM.zones.filter(z => A.includes(z.p) && z.t.split('|').some(x => ob.includes(x))), z = gd.sweep(Z.length ? Z : [w.z], t, 1.1), b = toScreen(zTop(z)); gd.aim({ x: b.x, y: b.y, hand: 'tap', lab: show ? (HB.tut ? '여기에 톡' : '여기예요') : '', noArrow: !show }, t); return; }
    /* 아직 안 골랐으면: 두 번 틀리면 정답 친구에서 자리로 끄는 손, 아니면 친구들을 차례로 */
    const free = pets.filter(p => !p.at); if (!show) { const p = gd.sweep(free, t); if (!p) { gd.aim(null); return; } const a = toScreen(petTop(p)); gd.aim({ x: a.x, y: a.y, hand: 'tap', noArrow: 1 }, t); return; }
    const p = free.find(p => p.k == w.k); if (!p) { gd.aim(null); return; } const a = toScreen(petTop(p)), b = toScreen(zTop(w.z)); gd.aim({ x: a.x, y: a.y, hand: 'drag', to: b, lab: HB.tut ? '톡 누르거나 끌어서' : '이 친구예요' }, t); },
  get pets() { return pets; }, get want() { return want; }, drop, petTop, zTop, q: () => q };
