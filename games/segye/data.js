// 나라와 이름난 곳. 모든 숫자·사실은 출처를 확인했다(문서 14_세계/자료/facts.json). 인구는 유엔 2023년 추계(백만 명), 넓이는 전체 넓이(km²)
// lmc: 명소가 있는 고장(수도와 다를 때), ltz·ll: 명소의 시간대·자리(수도와 많이 다를 때)
// act: 그곳에서 손으로 하는 일 — hi 인사 / flag 국기 칠하기 / find 찾기 / clock 지금 시각 / mill 풍차 / lift 열기구 / cloud 식탁보 구름
export const CT = { as: '아시아', eu: '유럽', af: '아프리카', na: '북아메리카', sa: '남아메리카', oc: '오세아니아', an: '남극' };
const P = (id, nm, cap, la, lo, ct, tz, pop, area, lm, lmd, act, x = {}) => ({ id, nm, cap, la, lo, ct, tz, pop, area, lm, lmd, act, ...x });
export const L = [
  P('kr', '대한민국', '서울', 37.56, 126.99, 'as', 'Asia/Seoul', 51.7, 100432, '경복궁', '1395년에 지은 조선의 첫 궁궐이에요. 가운데 큰 전각이 근정전이에요.', 'flag', { home: 1 }),
  P('jp', '일본', '도쿄', 35.69, 139.69, 'as', 'Asia/Tokyo', 124.4, 377915, '후지산', '높이 3,776m, 일본에서 가장 높은 산이에요. 2013년에 세계유산이 되었어요.', 'hi', { lmc: '야마나시현·시즈오카현', g: { l: 'ja', ln: '일본어', hi: ['こんにちは', '곤니치와', '낮에 하는 인사'], ty: ['ありがとう', '아리가토', '고마워요'] } }),
  P('cn', '중국', '베이징', 39.91, 116.40, 'as', 'Asia/Shanghai', 1422.6, 9596960, '만리장성', '모두 이으면 21,196km예요. 지구 둘레의 절반보다 길어요.', 'find', { lmc: '베이징 등 북부', f: { k: 'panda', nm: '판다', s: '판다는 중국 산속 대나무 숲에 살아요. 먹이는 거의 다 대나무예요.' } }),
  P('in', '인도', '뉴델리', 28.61, 77.21, 'as', 'Asia/Kolkata', 1438.1, 3287263, '타지마할', '샤 자한 황제가 왕비 뭄타즈 마할을 기리며 흰 대리석으로 지은 무덤이에요(1631~1653년).', 'hi', { lmc: '아그라', g: { l: 'hi', ln: '힌디어', hi: ['नमस्ते', '나마스테', '만날 때도 헤어질 때도 하는 인사'], ty: ['धन्यवाद', '단야바드', '고마워요'] } }),
  P('th', '태국', '방콕', 13.75, 100.49, 'as', 'Asia/Bangkok', 71.7, 513120, '왓 아룬', '짜오프라야 강가의 절이에요. 탑을 알록달록한 도자기 조각으로 꾸몄어요.', 'find', { f: { k: 'elephant', nm: '코끼리', s: '태국 코끼리는 태국을 대표하는 나라 동물이에요.' } }),
  P('vn', '베트남', '하노이', 21.00, 105.85, 'as', 'Asia/Ho_Chi_Minh', 100.4, 331340, '하롱베이', '바다 위에 석회암 섬이 1,600개쯤 솟아 있어요. 1994년에 세계유산이 되었어요.', 'flag', { lmc: '꽝닌성 하롱' }),
  P('ae', '아랍에미리트', '아부다비', 24.47, 54.37, 'as', 'Asia/Dubai', 10.6, 83600, '부르즈 할리파', '2010년에 문을 연 세계에서 가장 높은 건물이에요. 높이 828m.', 'hi', { lmc: '두바이', g: { l: 'ar', ln: '아랍어', hi: ['مرحبا', '마르하반', '반가워요'], ty: ['شكرا', '슈크란', '고마워요'] } }),
  P('tr', '튀르키예', '앙카라', 39.93, 32.85, 'as', 'Europe/Istanbul', 87.3, 783562, '카파도키아', '바위가 버섯처럼 솟은 ‘요정의 굴뚝’ 골짜기예요. 1985년에 세계유산이 되었어요.', 'lift', { lmc: '괴레메' }),
  P('fr', '프랑스', '파리', 48.86, 2.35, 'eu', 'Europe/Paris', 66.4, 643801, '에펠탑', '1889년 파리 세계 박람회 때 세웠어요. 높이 330m.', 'hi', { g: { l: 'fr', ln: '프랑스어', hi: ['Bonjour', '봉주르', '안녕하세요'], ty: ['Merci', '메르시', '고마워요'] } }),
  P('gb', '영국', '런던', 51.51, -0.13, 'eu', 'Europe/London', 68.7, 244376, '빅벤', '빅벤은 탑 안 큰 종의 이름이에요. 탑은 엘리자베스 타워, 1859년에 완성됐어요.', 'clock'),
  P('it', '이탈리아', '로마', 41.89, 12.48, 'eu', 'Europe/Rome', 59.5, 302068, '콜로세움', '서기 80년에 완성된 원형 경기장이에요. 5만~8만 명이 들어갔을 거래요.', 'flag'),
  P('de', '독일', '베를린', 52.52, 13.41, 'eu', 'Europe/Berlin', 84.5, 357581, '브란덴부르크 문', '1791년에 완성된 베를린의 문이에요. 지금은 유럽의 하나 됨과 평화를 뜻해요.', 'flag'),
  P('gr', '그리스', '아테네', 37.98, 23.73, 'eu', 'Europe/Athens', 10.2, 131957, '파르테논 신전', '기원전 447년에 짓기 시작한 아테나 여신의 신전이에요. 아크로폴리스 언덕 위에 있어요.', 'hi', { g: { l: 'el', ln: '그리스어', hi: ['Γεια σας', '야 사스', '안녕하세요'], ty: ['Ευχαριστώ', '에프하리스토', '고마워요'] } }),
  P('ru', '러시아', '모스크바', 55.76, 37.62, 'eu', 'Europe/Moscow', 145.4, 17098246, '성 바실리 대성당', '1555~1561년에 붉은 광장에 지었어요. 양파 모양 지붕이 알록달록해요.', 'clock', { tzn: '러시아는 나라가 넓어서 시간대가 11개예요.' }),
  P('nl', '네덜란드', '암스테르담', 52.37, 4.89, 'eu', 'Europe/Amsterdam', 18.1, 41865, '킨더데이크 풍차', '1740년쯤 세운 풍차 19개가 낮은 땅의 물을 퍼냈어요. 1997년에 세계유산이 되었어요.', 'mill', { lmc: '남홀란트주' }),
  P('eg', '이집트', '카이로', 30.04, 31.24, 'af', 'Africa/Cairo', 114.5, 1001450, '기자의 피라미드', '4,600년쯤 전 쿠푸왕을 위해 쌓았어요. 처음 높이는 146.6m였어요.', 'find', { lmc: '기자', f: { k: 'camel', nm: '낙타', s: '낙타 혹에는 물이 아니라 지방이 들어 있어요.' } }),
  P('ke', '케냐', '나이로비', -1.29, 36.82, 'af', 'Africa/Nairobi', 55.3, 580367, '마사이마라', '7월쯤 누 떼가 몰려왔다가 10월쯤 남쪽으로 돌아가요.', 'find', { lmc: '나록 카운티', f: { k: 'giraffe', nm: '기린', s: '기린은 땅에 사는 동물 가운데 키가 가장 커요.' } }),
  P('za', '남아프리카공화국', '프리토리아', -25.75, 28.19, 'af', 'Africa/Johannesburg', 63.2, 1219090, '테이블산', '꼭대기가 탁자처럼 평평한 산이에요. 높이 약 1,085m, 구름이 덮이면 ‘식탁보’라고 불러요.', 'cloud', { lmc: '케이프타운', ll: [-33.96, 18.40], short: '남아공', capk: '행정 수도' }),
  P('us', '미국', '워싱턴 D.C.', 38.90, -77.02, 'na', 'America/New_York', 343.5, 9525067, '자유의 여신상', '1886년 프랑스 사람들이 선물했어요. 땅에서 횃불까지 93m.', 'clock', { lmc: '뉴욕' }),
  P('ca', '캐나다', '오타와', 45.42, -75.70, 'na', 'America/Toronto', 39.3, 9984670, '나이아가라 폭포', '캐나다와 미국 사이에 있어요. 말굽 폭포는 높이가 약 57m예요.', 'find', { lmc: '온타리오주', f: { k: 'beaver', nm: '비버', s: '비버는 1975년부터 캐나다를 상징하는 동물이에요.' } }),
  P('mx', '멕시코', '멕시코시티', 19.43, -99.13, 'na', 'America/Mexico_City', 129.7, 1964375, '치첸이트사', '마야의 피라미드예요. 계단이 한 면에 91개쯤, 꼭대기까지 더하면 365개라고 해요.', 'hi', { lmc: '유카탄주', ltz: 'America/Merida', ll: [20.68, -88.57], g: { l: 'es', ln: '스페인어', hi: ['¡Hola!', '올라', '안녕'], ty: ['Gracias', '그라시아스', '고마워요'] } }),
  P('br', '브라질', '브라질리아', -15.79, -47.88, 'sa', 'America/Sao_Paulo', 211.1, 8510346, '구세주 그리스도상', '1931년 코르코바도 산(700m) 위에 세운 30m 조각상이에요. 두 팔 너비 28m.', 'find', { lmc: '리우데자네이루', ll: [-22.95, -43.21], f: { k: 'toucan', nm: '큰부리새', s: '토코투칸은 몸에 비해 부리가 가장 큰 새예요. 남아메리카 숲에 살아요.' } }),
  P('pe', '페루', '리마', -12.06, -77.04, 'sa', 'America/Lima', 33.8, 1285216, '마추픽추', '1450년쯤 잉카 사람들이 해발 2,430m 산 위에 지은 도시예요.', 'find', { lmc: '쿠스코주', f: { k: 'llama', nm: '라마', s: '라마는 남아메리카 사람들이 길러 온 동물이에요. 짐을 나르기도 해요.' } }),
  P('cl', '칠레', '산티아고', -33.44, -70.65, 'sa', 'America/Santiago', 19.7, 756102, '모아이', '라파누이(이스터섬)에 돌 조각상이 900개 넘게 있어요. 칠레 본토에서 3,512km 떨어진 섬이에요.', 'flag', { lmc: '라파누이', ltz: 'Pacific/Easter', ll: [-27.12, -109.37] }),
  P('au', '호주', '캔버라', -35.29, 149.13, 'oc', 'Australia/Sydney', 26.5, 7741220, '시드니 오페라하우스', '1973년에 문을 열었어요. 덴마크 건축가 예른 웃손이 설계했고 2007년 세계유산이 되었어요.', 'find', { lmc: '시드니', f: { k: 'kangaroo', nm: '캥거루', s: '캥거루는 새끼를 배 주머니에서 키워요. 호주 나라 문장에도 있어요.' } }),
  P('aq', '남극', '', -62.22, -58.79, 'an', '', 0, 0, '세종과학기지', '1988년 2월 17일 남극 킹조지섬에 세운 우리나라 과학 기지예요.', 'find', { base: 1, f: { k: 'penguin', nm: '펭귄', s: '기지 가까운 ‘펭귄마을’에서 젠투펭귄과 턱끈펭귄이 알을 낳아요.' } }),
];
export const BY = Object.fromEntries(L.map(c => [c.id, c])); export const IDS = L.map(c => c.id);
export const nmOf = c => c.short || c.nm;
export const tzOf = c => c.ltz || c.tz; export const llOf = c => c.ll ? { la: c.ll[0], lo: c.ll[1] } : c;
/* 지도에 쓰는 이름(대륙·바다·우리 바다) */
export const LAB = [['ct', '아시아', 47, 92], ['ct', '유럽', 53, 24], ['ct', '아프리카', 6, 20], ['ct', '북아메리카', 47, -102], ['ct', '남아메리카', -12, -60], ['ct', '오세아니아', -24, 134], ['ct', '남극', -78, 20],
  ['oc', '태평양', 4, -150], ['oc', '태평양', 14, 160], ['oc', '대서양', 24, -42], ['oc', '대서양', -22, -16], ['oc', '인도양', -18, 78], ['oc', '북극해', 84, 30], ['oc', '남극해', -60, 110], ['kr', '동해', 39.6, 133.2], ['kr', '독도', 37.24, 131.87]];
/* 거리·방향 */
const R0 = 6371, rad = Math.PI / 180;
export const km = (a, b) => { const p1 = a.la * rad, p2 = b.la * rad, d1 = (b.la - a.la) * rad, d2 = (b.lo - a.lo) * rad, h = Math.sin(d1 / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(d2 / 2) ** 2; return 2 * R0 * Math.asin(Math.min(1, Math.sqrt(h))); };
export const bearing = (a, b) => { const p1 = a.la * rad, p2 = b.la * rad, dl = (b.lo - a.lo) * rad; return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / rad + 360) % 360; };
export const dirKo = b => ['북쪽', '북동쪽', '동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽', '북서쪽'][Math.round(b / 45) % 8];
export const fmt = n => Math.round(n).toLocaleString('ko-KR');
export const hours = k => { const h = k / 850 + .5, H = Math.floor(h), m = Math.round((h - H) * 6) * 10; return m == 60 ? `${H + 1}시간` : `${H}시간${m ? ` ${m}분` : ''}`; }; // 여객기 순항 속도로 어림
export const popTxt = p => p >= 100 ? `${fmt(p / 100)}억 ${p % 100 >= 1 ? fmt(Math.round(p % 100 * 100) / 100 * 100) + '만' : ''}`.trim() + ' 명' : `${fmt(p * 100)}만 명`;
/* 지금 그곳 시각: 기기 시계와 Intl 시간대 */
export const timeAt = (tz, d = new Date()) => { try { const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d), g = k => +f.find(p => p.type == k).value; return { y: g('year'), mo: g('month'), d: g('day'), h: g('hour') % 24, m: g('minute') }; } catch { return null; } };
export const hm = t => `${t.h < 12 ? '오전' : '오후'} ${t.h % 12 || 12}시${t.m ? ` ${t.m}분` : ''}`;
export const dayDiff = (a, b) => Math.round((Date.UTC(b.y, b.mo - 1, b.d) - Date.UTC(a.y, a.mo - 1, a.d)) / 864e5);
export const offMin = (tz, d = new Date()) => { const a = timeAt(tz, d), u = timeAt('UTC', d); return a && u ? dayDiff(u, a) * 1440 + (a.h * 60 + a.m) - (u.h * 60 + u.m) : 0; };
/* 해의 자리(바로 머리 위에 해가 있는 곳): 미국 해양대기청 계산식 */
export const sunLL = (d = new Date()) => { const y0 = Date.UTC(d.getUTCFullYear(), 0, 1), n = (d - y0) / 864e5, g = 2 * Math.PI / 365 * n; const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g); const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), um = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60; let lo = (720 - um - eq) / 4; lo = ((lo + 540) % 360) - 180; return { la: dec / rad, lo }; };
export const sunAlt = (la, lo, d) => { const s = sunLL(d), p = la * rad, q = s.la * rad, h = (lo - s.lo) * rad; return Math.asin(Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(h)) / rad; };
