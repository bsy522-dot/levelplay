// 완성된 집 예시: 글자 그림 = 1m 칸. 대문자 하나가 방 하나
import { Plan, GW, GD, ROOM } from './plan.js';
export const mk = (n, rows, o = {}) => { const P = new Plan(); P.n = n; const id = {}; let nid = 1; rows.forEach((R, f) => { const L = R.trim().split('\n').map(s => s.trim()); const oz = o.oz ?? Math.floor((GD - L.length) / 2), ox = o.ox ?? Math.floor((GW - L[0].length) / 2); L.forEach((s, z) => [...s].forEach((c, x) => { if (c == '.') return; const k = f + c; if (!id[k]) { id[k] = nid; const t = (o.t || {})[c] || { L: 'liv', K: 'kit', B: 'bed', D: 'bed', C: 'kid', I: 'kid', T: 'bath', U: 'bath', E: 'ent', S: 'stu', H: 'hall', O: 'sto' }[c]; P.r[nid] = { t, f, w: ROOM[t].w, fl: ROOM[t].f, ...(o.paint || {})[c] }; nid++; } P.c[f][(z + oz) * GW + x + ox] = id[k]; })); P.ox = ox; P.oz = oz; }); if (o.roof) Object.assign(P.roof, o.roof); if (o.out) P.out = o.out; for (const [f, k, t] of o.open || []) P.open(f, k, t); if (o.auto !== 0) [0, 1].forEach(f => P.area(f) && P.auto(f)); return P; };
export const T1 = () => mk('햇살 집', [`
BBBBTTKKKK
BBBBTTKKKK
BBBBHHKKKK
BBBBHHLLLL
CCCCHHLLLL
CCCCHHLLLL
CCCCEELLLL
....EE....`], { roof: { t: 'gable', m: 'rfO' }, out: 'stW' });
export const T2 = () => mk('두 층 집', [`
KKKKTTOO..
KKKKTTOO..
KKKKHHHBBB
LLLLHHHBBB
LLLLHHHBBB
LLLLLEEBBB
LLLLLEE...`, `
BBBBTTT...
BBBBTTT...
BBBBHHH...
CCCCHHH...
CCCCHHH...
CCCCSSS...
CCCCSSS...`], { roof: { t: 'hip', m: 'rfG' }, out: 'brR' });
export const T3 = () => mk('ㄱ자 기와집', [`
KKKBBBBLLLLBBB
KKKBBBBLLLLBBB
KKKBBBBLLLLBBB
DDD...........
DDD...........
DDD...........
TTT...........`], { roof: { t: 'hip', m: 'rfK', s: .62 }, out: 'hoe' });
export const T4 = () => mk('숲속 작은 집', [`
BBBTTKKK
BBBTTKKK
BBBLLLLL
BBBLLLLL
..EELLLL
..EELLLL`], { roof: { t: 'gable', m: 'rfG', s: .72 }, out: 'wdL', paint: { L: { w: 'panel', fl: 'walnut' }, B: { w: 'cream', fl: 'walnut' } } });
export const T5 = () => mk('하늘 테라스 집', [`
KKKKTTBBBB
KKKKTTBBBB
KKKKHHBBBB
LLLLHHSSS.
LLLLHHSSS.
LLLLHHSSS.
LLLLEE....`, `
....TTCCCC
....TTCCCC
....HHCCCC
....HHDDD.
....HHDDD.
....HHDDD.
..........`], { roof: { t: 'flat', m: 'rfG', sun: 1 }, out: 'stC', paint: { L: { w: 'white', fl: 'marb' }, B: { w: 'navy' }, D: { w: 'strip' }, C: { w: 'cloud' } } });
export const T6 = () => mk('온 식구 큰 집', [`
BBBBTTKKKKDDDD
BBBBTTKKKKDDDD
BBBBHHHHHHDDDD
CCCCHHHHHHUUSS
CCCCLLLLLLUUSS
CCCCLLLLLL..SS
IIIILLLLLL....
IIII..EE......`], { roof: { t: 'hip', m: 'rfB', s: .5 }, out: 'brW', paint: { D: { w: 'flow' }, I: { w: 'cloud' }, L: { w: 'sage' } } });
export const ALL = { sun: { n: '햇살 집', d: '방 둘 · 한 층', mk: T1 }, brick: { n: '두 층 벽돌집', d: '계단 · 옥상 마루', mk: T2 }, giwa: { n: 'ㄱ자 기와집', d: '한옥처럼 꺾인 집', mk: T3 }, wood: { n: '숲속 작은 집', d: '나무 판자 · 작고 아늑', mk: T4 }, sky: { n: '하늘 테라스 집', d: '평평 지붕 · 햇빛판', mk: T5 }, big: { n: '온 식구 큰 집', d: '방 넷 · 욕실 둘', mk: T6 } };
