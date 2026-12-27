// 이어지는 이야기: 그림을 일어나는 차례대로 눌러 한 줄로 잇는다(달걀·우유·물·먹이사슬). 다 이으면 농장 책에 남는다
import { sfx } from './base.js';
import { X } from './ctx.js';
import { modal, gimg } from './ui.js';
const s = (d, bg = '#e6f2dc') => `<svg viewBox="0 0 64 64" fill="none" stroke="#3b3221" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect width="64" height="64" rx="13" fill="${bg}" stroke="none"/>${d}</svg>`;
const cloud = (y = 0, c = '#fff') => `<path d="M19 ${34 + y}a8 8 0 0 1 0-16 11.5 11.5 0 0 1 21.5-3.5A9 9 0 0 1 44 ${34 + y}z" fill="${c}"/>`, SKY = '#d3eaf6', hill = c => `<path d="M0 50q32-9 64 0v1a13 13 0 0 1-13 13H13A13 13 0 0 1 0 51z" fill="${c}" stroke="none"/>`;
const cow = '<path d="M15 27c0-5 4-7 9-7h17c7 0 10 4 10 10v8c0 3-2 4-4 4H20c-4 0-5-2-5-5z" fill="#fff"/><path d="M27 20c-1 6 4 9 9 7 3-1 3-5 2-7zM44 33c-3 0-4 4-2 6 2 2 5 2 9 1v-7z" fill="#4a4038" stroke="none"/><path d="M20 42v9h5v-9M41 42v9h5v-9" fill="#fff"/><path d="M30 42c0 4 7 4 7 0z" fill="#f3b3ab"/><path d="M8 22c0-3 2-5 6-5s7 2 7 6l-1 6c0 3-3 4-6 4s-5-1-5-4z" fill="#fff"/><path d="M8 29c1-2 10-2 12 0 0 3-3 4-6 4s-6-1-6-4z" fill="#f3b3ab"/><circle cx="12" cy="23" r="1.300" fill="#3b3221"/><path d="M10 17l-2-4M18 17l2-4"/>';
const hen = '<path d="M17 28c-2-7 2-12 7-12s6 4 7 9c3 3 9 3 14-3 3 7 1 20-12 22-10 1-15-6-16-16z" fill="#fff"/><path d="M19 16c-1-4 2-5 3-3 1-3 4-3 4 0 2-1 3 1 2 4" fill="#ef5b3f"/><path d="M17 24l-6 2 6 3" fill="#ffc93c"/><circle cx="22" cy="22" r="1.500" fill="#3b3221"/><path d="M27 32c3 5 9 5 12 1M27 44v7M34 44v7M24 51h6M31 51h6"/>';
const truck = (c, ice) => `<path d="M8 20h30v25H8z" fill="${c}"/><path d="M38 28h10l7 8v9H38z" fill="#5bb3e6"/><path d="M43 32h4l4 5h-8z" fill="#fff"/><circle cx="19" cy="46" r="5" fill="#4a4038"/><circle cx="46" cy="46" r="5" fill="#4a4038"/>` + (ice ? '<path d="M23 25v14M17 28.500l12 7M29 28.500l-12 7" stroke="#3a8fd0"/>' : '');
const shop = in1 => `<path d="M11 27h42v27H11z" fill="#fff6e3"/><path d="M8 27l5-13h38l5 13z" fill="#ef5b3f"/><path d="M22 14l-3 13M32 14v13M42 14l3 13" stroke="#fff"/><path d="M8 27h48"/>${in1}`;
const egg = (x, y, k = 1, c = '#f0c79a') => `<ellipse cx="${x}" cy="${y}" rx="${6 * k}" ry="${7.6 * k}" fill="${c}"/>`;
export const J = {
  egg: { n: '달걀의 여행', q: '닭장에서 밥상까지, 차례대로 눌러요.', at: '닭장', st: [
    ['닭이 알을 낳아요', s(hill('#b9d989') + hen + egg(48, 47, .8))],
    ['깨끗이 씻어요', s(egg(32, 36, 1.7) + '<path d="M14 12v5M23 9v6M32 8v6M41 9v6M50 12v5" stroke="#3a8fd0"/><circle cx="17" cy="42" r="4" fill="#fff"/><circle cx="48" cy="46" r="5" fill="#fff"/><circle cx="46" cy="33" r="3" fill="#fff"/>', SKY)],
    ['무게와 품질을 살펴요', s('<path d="M12 50h40l-4-10H16z" fill="#c9d3d8"/><path d="M14 38h36" stroke-width="4"/><circle cx="32" cy="45" r="3" fill="#ef5b3f"/>' + egg(32, 27, 1.300), '#fff0c2')],
    ['상자에 담아요', s(egg(17, 29) + egg(32, 29) + egg(47, 29) + '<path d="M8 32h48v15c0 3-2 4-4 4H12c-3 0-4-2-4-4z" fill="#b8b09c"/><path d="M24 34v15M40 34v15"/>', '#f6e6c6')],
    ['가게에서 만나요', s(shop(egg(23, 43) + egg(36, 43) + '<path d="M15 51h34"/>'))]],
    end: '달걀 껍데기에는 열 자리 글자가 찍혀 있어요. 앞의 네 자리는 닭이 알을 낳은 날이에요. 집에서 찾아봐요.' },
  milk: { n: '우유의 여행', q: '풀밭에서 우리 집까지, 차례대로 눌러요.', at: '외양간', st: [
    ['젖소가 풀을 먹어요', s(hill('#8fc65f') + cow + '<path d="M6 52c0-5-2-8-3-10M8 52c0-6 1-9 3-12M12 52c0-4 2-7 4-8" stroke="#2f7d3d"/>')],
    ['젖을 짜요', s('<path d="M20 8c0 8 4 12 12 12s12-4 12-12" fill="#f3b3ab"/><path d="M26 19v7M38 19v7" stroke="#f3b3ab" stroke-width="6"/><path d="M26 30v7M38 30v7" stroke="#fff" stroke-width="3"/><path d="M15 36h34l-4 20H19z" fill="#c9d3d8"/><path d="M17 41h30l-1 4H18z" fill="#fff"/>', '#fff0c2')],
    ['차갑게 식혀 실어 가요', s(hill('#b9d989') + truck('#fff', 1), SKY)],
    ['뜨겁게 데워 세균을 없애요', s('<path d="M15 24h34v22c0 4-3 6-6 6H21c-3 0-6-2-6-6z" fill="#c9d3d8"/><path d="M15 30h34" /><ellipse cx="32" cy="24" rx="17" ry="4" fill="#fff"/><path d="M24 15c-2-3 2-4 0-7M32 15c-2-3 2-4 0-7M40 15c-2-3 2-4 0-7"/><path d="M22 59c-3-4 2-5 2-8 4 3 3 6 1 8M39 59c-3-4 2-5 2-8 4 3 3 6 1 8" fill="#ff9a3c"/>', '#fde2da')],
    ['갑에 담아 가게로 가요', s('<path d="M20 25l12-11 12 11v30H20z" fill="#fff"/><path d="M20 25h24M32 14v-4h-8l-4 15M32 10h8l4 15" fill="#5bb3e6"/><path d="M20 38h24v10H20z" fill="#5bb3e6"/>')]],
    end: '젖소에게서 갓 짠 젖은 상하기 쉬워요. 그래서 바로 차게 식히고, 공장에서 데워 세균을 없앤 뒤 다시 차게 둬요. 이렇게 데우는 일을 살균이라고 해요.' },
  water: { n: '물의 여행', q: '연못에서 시작해요. 차례대로 눌러요.', at: '연못', st: [
    ['해가 연못을 데워요', s('<circle cx="45" cy="17" r="8" fill="#ffc93c"/><path d="M45 4v2M58 17h2M54 8l2-2M54 26l2 2M36 8l-2-2"/><path d="M6 44c8-7 44-7 52 0-4 10-48 10-52 0z" fill="#5bb3e6"/><path d="M20 45h9M35 48h10" stroke="#fff"/>')],
    ['물이 수증기가 되어 올라가요', s('<path d="M6 50c8-7 44-7 52 0-4 9-48 9-52 0z" fill="#5bb3e6"/><path d="M20 39c-4-6 4-8 0-14M32 37c-4-7 4-10 0-17M44 39c-4-6 4-8 0-14" stroke="#7fa6bd" stroke-dasharray="1 5" stroke-width="3.500"/><path d="M28 17l4-5 4 5" stroke="#7fa6bd"/>')],
    ['식어서 구름이 돼요', s(cloud(8), SKY)],
    ['비가 되어 내려요', s(cloud(-2, '#c2cfd8') + '<path d="M20 40l-2 6M31 40l-2 6M42 40l-2 6M25 50l-2 6M36 50l-2 6" stroke="#3a8fd0"/>', '#dfe7ea')],
    ['논밭을 적시고 다시 모여요', s('<path d="M0 34q32-8 64 0v17a13 13 0 0 1-13 13H13A13 13 0 0 1 0 51z" fill="#c2a06f" stroke="none"/><path d="M8 40c16 0 14 12 30 12 8 0 12 3 18 3" stroke="#5bb3e6" stroke-width="7"/><path d="M16 32c0-7-3-10-6-11M16 32c0-8 2-11 6-13M34 30c0-7-3-10-6-11M34 30c0-8 2-11 6-13M50 32c0-7-3-10-6-11M50 32c0-8 2-11 6-13" stroke="#2f7d3d"/>', SKY)]],
    end: '물은 없어지지 않고 모습을 바꾸며 돌고 돌아요. 이것을 물의 순환이라고 해요. 오늘 논에 댄 물도 언젠가 구름이었어요.' },
  food: { n: '누가 누구를 먹을까', q: '먹히는 쪽부터 먹는 쪽으로 눌러요.', at: '우리 논', st: [
    ['벼', s(hill('#c2a06f') + '<path d="M30 54c0-20 2-32 12-40M30 54c-2-14-6-20-14-24M31 52c4-12 8-16 16-18" stroke="#5a9a3c" stroke-width="3"/><path d="M42 14c5 2 8 7 8 13M38 18c4 3 6 7 6 11M34 24c3 2 5 6 5 9" stroke="#e0a51a" stroke-width="5" stroke-dasharray=".1 5.500"/>')],
    ['메뚜기', s('<path d="M10 36c4-7 14-9 26-7l16 9c-8 5-32 7-42-2z" fill="#8fc65f"/><path d="M24 30l26 7-22 2z" fill="#6aa544"/><path d="M34 38l8-17 9 27M20 41l-3 9M27 42l-1 8"/><circle cx="15" cy="34" r="2" fill="#3b3221"/><path d="M12 31c-3-6-1-11 3-15M15 30c0-5 3-9 8-11"/>')],
    ['개구리', s('<path d="M14 45c0-12 8-20 18-20s18 8 18 20c0 5-36 5-36 0z" fill="#6fbf5a"/><path d="M20 47c0-7 5-11 12-11s12 4 12 11c-4 2-20 2-24 0z" fill="#eaf5cf"/><circle cx="22" cy="23" r="6" fill="#6fbf5a"/><circle cx="42" cy="23" r="6" fill="#6fbf5a"/><circle cx="22" cy="23" r="2.400" fill="#3b3221"/><circle cx="42" cy="23" r="2.400" fill="#3b3221"/><path d="M25 32c4 3 10 3 14 0M14 46c-5 1-7 4-6 6h12M50 46c5 1 7 4 6 6H44"/>', SKY)],
    ['뱀', s('<path d="M12 50c10 5 38 5 40-4 1-8-26-4-26-12 0-6 14-4 17-9 2-4-1-7-5-7" stroke="#3b3221" stroke-width="10"/><path d="M12 50c10 5 38 5 40-4 1-8-26-4-26-12 0-6 14-4 17-9 2-4-1-7-5-7" stroke="#b58a4a" stroke-width="5.500"/><path d="M41 13c-5-3-14-2-15 3s7 8 13 7z" fill="#b58a4a"/><circle cx="33" cy="16" r="1.500" fill="#3b3221"/><path d="M26 17l-7 1M19 18l-3-2M19 18l-2 3" stroke="#ef5b3f" stroke-width="2"/>')],
    ['매', s('<path d="M32 30C24 14 12 12 4 16c4 2 5 4 5 6 3 0 4 1 5 3 3 0 4 1 5 4 3 0 6 3 8 6zM32 30c8-16 20-18 28-14-4 2-5 4-5 6-3 0-4 1-5 3-3 0-4 1-5 4-3 0-6 3-8 6z" fill="#8a6a48"/><path d="M27 32c0-8 10-8 10 0l-1 13c-1 4-7 4-8 0z" fill="#f0dfc0"/><path d="M28 45l-3 9h14l-3-9z" fill="#8a6a48"/><path d="M27 27c0-7 10-7 10 0 0 4-10 4-10 0z" fill="#8a6a48"/><path d="M31 28l1 4 1-4z" fill="#ffc93c"/><path d="M30.500 33v2M33.500 33v2M30.500 39v2M33.500 39v2"/>', SKY)]],
    end: '먹고 먹히는 사이가 사슬처럼 이어져 있어서 먹이사슬이라고 해요. 하나가 사라지면 나머지도 살기 어려워져요. 맨 처음인 벼는 햇빛으로 스스로 양분을 만들어요.' }
};
export const jn = () => X.S.jn ||= {};
export const jBtn = k => X.bt('jn', J[k].st[0][1].replace('<svg', '<svg class="jm"'), J[k].n, jn()[k] ? '' : 'y').replace('data-a="jn"', `data-a="jn" data-j="${k}"`);
export function journey(k) { const Q = J[k], n = Q.st.length; let i = 0, bad = 0; const o = [...Q.st.keys()];
  do { for (let a = n - 1; a > 0; a--) { const b = Math.floor(Math.random() * (a + 1)); [o[a], o[b]] = [o[b], o[a]]; } } while (o.every((v, a) => v == a));
  const m = modal(`<h2>${Q.n}</h2><p class="jq">${Q.q}</p><div class="jr">${Q.st.map((_, a) => `<i data-s="${a}">${a + 1}</i>`).join('')}</div><div class="jc">${o.map(a => `<button data-c="${a}">${Q.st[a][1]}<b>${Q.st[a][0]}</b></button>`).join('')}</div>`, 1);
  const q = m.querySelector('.jq'), slot = a => m.querySelector(`[data-s="${a}"]`); slot(0).classList.add('on');
  m.querySelectorAll('[data-c]').forEach(e => e.onclick = () => { const a = +e.dataset.c; if (a < i) return;
    if (a != i) { bad++; sfx.tick(); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); q.textContent = bad % 2 ? '아직 차례가 아니에요. 그보다 먼저 있는 일을 찾아봐요.' : `힌트! 다음은 '${Q.st[i][0]}'예요.`.replace(/([가-힣])'예요/, (z, c) => (c.charCodeAt(0) - 44032) % 28 ? `${c}'이에요` : z);
      if (bad % 2 == 0) m.querySelector(`[data-c="${i}"]`).classList.add('hint'); return; }
    sfx.pop(); const t = slot(a); t.innerHTML = Q.st[a][1]; t.classList.remove('on'); t.classList.add('ok'); e.classList.remove('hint'); e.classList.add('used'); i++; q.textContent = Q.st[a][0] + '.'; if (i < n) return slot(i).classList.add('on');
    const first = !jn()[k]; jn()[k] = 1; X.save && X.save(); X.emit('journey', { k }); sfx.great(); const d = Object.keys(jn()).length;
    m.querySelector('.jc').outerHTML = `<div class="je"><p>${Q.end}</p><p><b>${d >= 4 ? '이어지는 이야기 네 가지를 모두 맞췄어요!' : first ? `이야기 네 가지 중 ${d}가지를 맞췄어요.` : '또 맞췄어요!'}</b></p><div class="bs">${Object.keys(J).filter(z => !jn()[z]).slice(0, 1).map(z => `<button class="bt g" data-nx="${z}">다음 이야기: ${J[z].n}</button>`).join('')}<button class="bt" data-again>다시 하기</button></div></div>`;
    q.textContent = '차례대로 이었어요!'; const nx = m.querySelector('[data-nx]'); if (nx) nx.onclick = () => journey(nx.dataset.nx); m.querySelector('[data-again]').onclick = () => journey(k); }); return m; }
X.journey = journey;
