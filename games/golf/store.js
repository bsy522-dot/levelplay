// 저장: 이 기기 안에만
const Q = new URLSearchParams(location.search); export const TEST = Q.has('t'), KEY = 'golfIsle';
export const SV = { v: 1, me: 'pat', lv: 0, n: 0, les: {}, seen: {}, best: {}, rounds: [], far: {}, pstr: 0, go: null, real: [], rule: {}, set: {}, who: ['pat'], cnt: 3 }; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v == 1) for (const k in SV) if (j[k] != null && (SV[k] == null || typeof j[k] == typeof SV[k])) SV[k] = j[k]; } catch { } export const save = () => { if (!TEST || Q.has('save')) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
