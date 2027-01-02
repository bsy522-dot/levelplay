// 속도 지킴이: 그림 그리는 힘이 약한 폰이면 선명도와 그림자를 스스로 낮추고, 넉넉하면 되돌린다. 글자와 단추는 늘 또렷하다
import { ren } from '../munmyeong/core.js';
const PX = Math.min(devicePixelRatio, 2), LV = [1, .84, .7, .58, .48], KEY = 'yeongung_sok', rd = () => { try { return Math.min(4, Math.max(0, +localStorage.getItem(KEY) || 0)); } catch { return 0; } }, now = () => performance.now() / 1000;
export const SOK = { lv: rd(), log: [] }; let buf = [], late = 0, wait = 0, up = 30, base = 0, bad = -1, k = 0, tried = 0;
const set = (v, m) => { SOK.lv = v; ren.setPixelRatio(Math.max(Math.min(PX, .8), PX * LV[v])); ren.shadowMap.autoUpdate = v < 2; ren.shadowMap.needsUpdate = true; SOK.log.push([v, Math.round(m)]); if (SOK.log.length > 40) SOK.log.shift(); try { localStorage.setItem(KEY, v); } catch { } }; if (SOK.lv) set(SOK.lv, 0);
/* 새 장면을 받아 펴는 동안에는 재지 않는다 */
export const calm = (s = 4) => { buf = []; wait = Math.max(wait, now() + s); };
/* d = 지난 장면에서 지금까지 걸린 밀리초. 막힘없이 이어진 90장면에서 튀는 것 여덟을 뺀 평균으로 판단한다 */
export const pace = (d, t = now()) => { if (SOK.lv > 1 && ++k % 2) ren.shadowMap.needsUpdate = true; if (d > 140) { buf = []; if (d < 900 && t > wait && ++late > 12) { late = 0; if (SOK.lv < 4) { bad = 3; set(4, d); } } return; } late = 0; buf.push(d); if (buf.length < 90) return; const m = buf.sort((a, b) => a - b).slice(0, 82).reduce((a, b) => a + b) / 82; buf = []; if (t < wait) return;
  if (tried) { tried = 0; if (m > 19 && SOK.lv < 4) { /* 한 칸 올려 보니 버거우면 바로 되돌린다 */ bad = Math.max(bad, SOK.lv); set(SOK.lv + 1, m); return; } }
  if (m > 22) { if (SOK.lv < 4) { base ||= m; bad = Math.max(bad, SOK.lv); up = t + 30; set(Math.min(4, SOK.lv + 2), m); } else if (base && m > base * .9) { /* 다 낮춰도 그대로면 그림 탓이 아니다(절전으로 묶인 폰) → 다시 선명하게 */ set(0, m); base = 0; bad = -1; wait = t + 1800; } }
  else if (SOK.lv && SOK.lv - 1 > bad && m < 17.8 && t > up) { set(SOK.lv - 1, m); up = t + 25; tried = 1; } };
