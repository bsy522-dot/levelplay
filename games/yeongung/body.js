// 진짜 3D 사람: 그림에서 떠서 뼈를 심은 인물(saram/). 등록만 해 두고, 쓰는 사람만 받는다
import { addWhole } from '../munmyeong/saram.js'; import { RIGS } from './saram/rigs.js'; export { RIGS }; import { ALLME, whoOf } from './jikeop.js';
const at = new URL('./saram/', import.meta.url).href; for (const k in RIGS) addWhole('y:' + k, RIGS[k], at + k);
/* 제 몸이 없는 사람은 비슷한 사람의 몸을 빌린다. 병사는 무기만 다르다 */
const SAME = { ung2: 'ungnyeo', iron: 'smith', iron2: 'smith', cheon: 'cheongun', buf: 'farmer', thief: 'bandit', okg: 'girl', wae: 'sea', gking: 'jun', ye: 'seonggi', jin: 'jinsang', hans: 'nang' }; /* 아직 뜨지 못한 주인공의 몸은 학생의 몸을 빌린다 */ for (const k of ALLME) if (!RIGS[k]) SAME[k] = 'gw'.includes(whoOf(k)) ? 'me_g' : 'me_b';
export const base = k => RIGS[k] ? k : SAME[k] || k.replace(/_[spba]$/, '');
const b_ = k => RIGS[base(k)] ? base(k) : 'dangun'; export const body = k => 'y:' + b_(k), lite = k => RIGS[b_(k)].s ? at + b_(k) + '.s.bin' : '';
/* 미리 받아 둘 파일 */ export const files = k => [at + b_(k) + '.bin', at + b_(k) + '.webp', ...(lite(k) ? [lite(k)] : [])];
