// 저장(한 키 segyeTrip) — 깨진 저장이어도 빈 판으로 열린다. ?t=1 이면 저장하지 않는다(?t&save 는 저장)
import { fam } from './ui.js';
const qs = new URLSearchParams(location.search); export const TEST = qs.has('t'), Qs = qs; const KEY = 'segyeTrip';
const blank = () => ({ v: 1, at: 'kr', seen: {}, hist: [], lv: {}, tut: 0, pos: null, liv: 'red', ride: 'plane', opt: { voice: 1, mute: 0 }, fam: {}, round: { sum: 0 }, hello: [], flags: {}, where: { best: 0 }, doc: { n: 0 }, km: 0, cam: null });
export const SV = blank();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v == 1) for (const k in SV) if (j[k] != null && typeof j[k] == typeof SV[k] && Array.isArray(j[k]) == Array.isArray(SV[k])) SV[k] = j[k]; } catch { }
if (TEST && !qs.has('save')) Object.assign(SV, blank());
fam.n = SV.fam; fam.save = () => { };
export const save = () => { if (TEST && !qs.has('save')) return; try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { /* 자리가 모자라면 사진을 줄인다 */ try { for (const k in SV.seen) if (SV.seen[k].ph) SV.seen[k].ph = ''; localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } } };
export const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
export const LVN = ['쉬움', '보통', '어려움'];
