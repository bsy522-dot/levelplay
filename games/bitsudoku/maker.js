// 연습 판 만들기: 화면이 멈추지 않게 따로 돈다
import { make, shape, str } from './logic.js';
const B = ['full', 'hbox'], C = [...B, 'hline'], D = [...C, 'naked'], E = [...D, 'point', 'claim'], F = [...E, 'pair', 'hpair', 'triple'], G = [...F, 'xwing', 'xywing'];
export const KIND = { four: [4, { T: B, floor: 5 }], six: [6, { T: C, need: ['hline'] }], see: [9, { T: C, floor: 32, min: 4 }], one: [9, { T: D, need: ['naked'], floor: 28 }], ray: [9, { T: E, ok: q => q.used.point || q.used.claim }], two: [9, { T: F, ok: q => q.used.pair || q.used.hpair || q.used.triple }], fly: [9, { T: G, ok: q => q.used.xwing || q.used.xywing }] };
export const build = (k, r = Math.random) => { const [n, o] = KIND[k]; for (let i = 0; i < 40; i++) { const q = make(shape(n), { ...o, tries: 300, r }); if (q) return { g: str(q.g), n }; } return null; };
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => postMessage({ k: e.data, q: build(e.data) });
