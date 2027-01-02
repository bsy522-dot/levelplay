/* ================================================================
   san.js — 첫 화면 '이어진 산' (2026-12-27, 회장님이 고르신 '가')
   모든 과목이 다리로 이어진 산. 산 → 높이(층) → 주제 → 만화·영상·게임·읽기·문제 → 깃발.
   자료는 새로 만들지 않고 앱 안의 수업·만화·영상·게임·문제를 주제로 다시 엮는다(san_data.js).
   화면은 겹겹이 쌓아서, 뒤로 가면 방금 보던 자리 그대로다.
   ================================================================ */
(function () {
  'use strict';
  var D = window.SAN_DATA; if (!D) return;
  try { if (localStorage.getItem('lp_ui') === 'old') return; } catch (e) {}
  var M = D.m, T = D.t, G = D.g, GEO = D.geo, IMG = 'assets/san/', KEYS = Object.keys(M), IDS = Object.keys(T);
  var root, ST = [], CMD = null, busy = 0;
  var LV = { 5: ['처음', '초등', '고학년·중등', '고등', '대학·어른'], 3: ['처음', '배우기', '깊이'] };
  var KN = { comic: ['만화', '만화 보기'], video: ['영상', '영상 보기'], game: ['게임', '게임 하기'], sim: ['실험', '실험 하기'], lesson: ['읽기', '읽어 보기'], quiz: ['문제', '문제 풀기'] };
  var IC = {
    find: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', back: '<path d="M15 5 8 12l7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ck: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    say: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/>', list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    book: '<path d="M12 6.5C10 5 7 4.6 4 5v13.5c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5V20"/>', pen: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/><path d="m13.8 6.7 3.5 3.5"/>', play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>', flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5 19a1.3 1.3 0 0 0 1.2 1.9h11.6A1.3 1.3 0 0 0 19 19l-5.5-9.5v-6M7.6 15h8.8"/>',
    down: '<path d="m6 9 6 6 6-6"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function $(q, p) { return (p || root).querySelector(q); }
  function all(q, p) { return Array.prototype.slice.call((p || root).querySelectorAll(q)); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function tick() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }
  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); }

  /* 다리마다 한 가지: 두 과목이 왜 이어져 있는지 */
  var LINK = {
    'lang-math': ['한글에도 규칙이 있을까?', 'ㄱ에 줄 하나를 더하면 ㅋ이 돼요. 규칙을 찾는 눈은 글자와 수에서 똑같이 쓰여요.'],
    'lang-music': ['노래로 배우면 왜 잘 외워질까?', '가락과 박자가 말에 손잡이를 달아 줘요. 그래서 알파벳도 노래로 외워요.'],
    'math-music': ['박자는 왜 분수일까?', '4분음표는 온음표를 넷으로 나눈 하나예요. 음악은 귀로 듣는 나눗셈이에요.'],
    'music-sci': ['소리는 무엇일까?', '공기가 떨리는 것이에요. 빨리 떨리면 높은 소리, 크게 떨리면 큰 소리가 나요.'],
    'music-soc': ['노래에도 역사가 있을까?', '음악에는 그때 사람들이 살던 모습이 담겨요. 나라마다 가락과 악기도 달라요.'],
    'sci-soc': ['과학은 세상을 어떻게 바꿨을까?', '증기 기관이 공장을 낳았고, 날씨는 나라마다 사는 모습을 바꿔 놓았어요.'],
    'art-lang': ['글과 그림은 서로 어떻게 도울까?', '글을 읽으면 머릿속에 그림이 떠오르고, 그림을 보면 이야기가 떠올라요.'],
    'art-sci': ['색은 어디서 올까?', '물건이 튕겨 낸 빛이 눈에 들어온 거예요. 그래서 캄캄하면 색도 안 보여요.'],
    'math-pe': ['요리와 놀이에도 수가 있을까?', '반 컵, 세 숟가락. 재야 맛이 나요. 약이 잘 듣는지도 수로 알아내요.'],
    'pe-soc': ['몸과 마음은 이어져 있을까?', '몸을 움직이면 기분도 나아져요. 함께 지키는 약속이 우리를 안전하게 해요.'],
    'code-lang': ['컴퓨터에게도 말이 있을까?', '있어요. 낱말과 순서가 있는 것이 우리말과 닮았어요. 인공지능은 우리말도 배워요.'],
    'code-math': ['컴퓨터는 무엇으로 생각할까?', '글도 그림도 모두 수로 바꿔 계산해요. 그래서 규칙을 잘 찾으면 코드도 쉬워져요.'],
    'math-sci': ['공이 어디에 떨어질지 미리 알 수 있을까?', '식 하나로 알아낼 수 있어요. 과학이 묻고 수학이 답해요.'],
    'art-math': ['예쁜 무늬에는 무엇이 숨어 있을까?', '돌리고 뒤집고 되풀이하는 규칙이 있어요. 모양을 알면 그리기도 쉬워요.'],
    'code-sci': ['전기가 어떻게 계산을 할까?', '켜짐과 꺼짐, 둘만으로 모든 수를 나타내요. 뇌를 본떠 인공지능도 만들었어요.'],
    'code-soc': ['인터넷은 세상을 어떻게 이었을까?', '바다 밑 긴 줄이 나라와 나라를 이어요. 그래서 함께 지킬 법도 생겼어요.']
  };
  function lk(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  function pairs(a, b) {
    var o = [], h = {}; IDS.forEach(function (t) { T[t].to.forEach(function (u) { var x = T[t].m === a ? t : u, y = x === t ? u : t; if (T[x].m !== a || T[y].m !== b || h[x + y]) return; h[x + y] = 1; o.push([x, y]); }); });
    return o.sort(function (p, q) { return T[p[0]].f + T[p[1]].f - T[q[0]].f - T[q[1]].f; });
  }

  /* ---- 기억: U.san = {s 본 것, d 끝낸 주제(날짜), b 문제 최고점, k 맞힌 문제, w 틀린 문제, p 만화 자리, at 마지막 주제, g 목표, n 손 그림 봤음} ---- */
  function me() { var s = U.san = U.san || {}; ['s', 'd', 'b', 'k', 'p', 'w'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; }); return s; }
  function save() { try { if (!U.onboarded && (Object.keys(me().s).length || Object.keys(me().d).length)) U.onboarded = true; sv(); } catch (e) {} }
  function seen(id) { return !!me().s[hash(id)]; }
  function mark(it, name) {
    var s = me(), h = hash(it.id); if (s.s[h]) return; s.s[h] = 1;
    try {
      var cat = { video: 'video', game: 'game', sim: 'game' }[it.k] || 'quiz';
      if (it.k === 'video' && it.v) { U.seen = U.seen || {}; if (!U.seen[it.v]) U.seen[it.v] = 1; }
      if (it.k !== 'game') xp(10, (KN[it.k] || ['배움'])[0] + ': ' + (name || it.t));
      if (it.k === 'video') trackMission(cat);
    } catch (e) {}
    save();
  }
  function done(t) { return !!me().d[t]; }
  function floors(m) { var n = M[m].f.length, o = []; for (var i = 1; i <= n; i++) { var l = topics(m, i); o.push(l.filter(done).length / l.length); } return o; }
  function flags(m) { return IDS.filter(function (t) { return T[t].m === m && done(t); }).length; }
  function topFloor(m) { var f = floors(m), r = -1; f.forEach(function (v, i) { if (v > 0) r = i; }); return r; }
  function topics(m, f) { return IDS.filter(function (t) { return T[t].m === m && (!f || T[t].f === f); }); }
  function pic(t) { return IMG + 't/' + t + '.webp'; }
  function where(t) { return M[T[t].m].n + ' ' + T[t].f + '층'; }

  /* ---- 주제 안의 자료 풀기 ---- */
  function cm() { return CMD ? Promise.resolve(CMD) : loadCurriculumMaster().then(function (c) { CMD = c || { kids: {}, adult: {} }; return CMD; }); }
  var CUR = null;
  function lessonBy(t) {
    if (!CUR) { CUR = {}; Object.keys(CURRICULUM).forEach(function (ck) { CURRICULUM[ck].units.forEach(function (u) { u.lessons.forEach(function (l) { var o = CUR[l.t]; if (!o || String(l.content || '').length > String(o.content || '').length) CUR[l.t] = l; }); }); }); }
    return CUR[t];
  }
  function clean(s) { return String(s).replace(/[\u{1F000}-\u{1FFFF}☀-➿️⚡]/gu, '').replace(/\s{2,}/g, ' ').trim(); }
  function split(s) { return s.split(/,(?=\S)/); }
  function gameOf(u) { try { var a = lpIndex().items; for (var i = 0; i < a.length; i++) if (a[i].kind === 'game' && a[i].g && a[i].g.u === u) return a[i].g; } catch (e) {} return null; }
  /* 악기 교실은 악기마다, 과학 실험실은 과목마다 제 이름으로(회장님 12/29 "기타나 다른 악기는 어딨어?" · "물리 전기 화학 이런식으로 나눠야좋지 않아?"). 주제에는 그 과목만 걸 수 있다: 'G주소?i=chem' */
  var PART = { 'games/akgi/index.html': [['바이올린', 'violin', 'akgi'], ['색소폰', 'sax', 'akgi_sax']], 'games/gita/index.html': [['기타', 'gita', 'gita'], ['우쿨렐레', 'uke', 'gita_uke']], 'games/gwahak/index.html': [['물리 실험', 'phys', 'gwahak_phys'], ['전기 실험', 'elec', 'gwahak_elec'], ['화학 실험', 'chem', 'gwahak_chem']] };
  /* 수학 모험은 산에는 하나로 두고, 주제에서는 그 주제로 바로 연다(회장님 12/29 "골라서 배우고 싶을때가 있어야") */
  var PICK = { 'games/mohum/index.html': { sum: '덧셈 · 뺄셈', mul: '곱셈 · 나눗셈', pz: '도형 맞추기', area: '넓이와 각', comp: '자와 컴퍼스', eq: '문자와 식', sq: '피타고라스', calc: '미분 · 적분' } };
  function partsOf(u) {
    var w = (u.split('?i=')[1] || ''), g, p; u = u.split('?')[0]; g = gameOf(u); p = PART[u]; if (!g) return [];
    var c = PICK[u] && PICK[u][w]; if (!p) return [{ k: 'game', t: c || gameVN(g), id: 'G' + u + (w === 'sq' ? '#sq' : ''), u: c ? u + '?i=' + w : g.u, g: g, pic: g.th ? 'assets/thumbs/' + g.th + '.jpg' : '' }];
    return p.map(function (x, i) { return { k: 'game', t: x[0], id: 'G' + u + (i ? '#' + x[1] : ''), u: u + '?i=' + x[1], g: g, pic: 'assets/thumbs/' + x[2] + '.jpg', p: x[1] }; }).filter(function (x) { return !w || x.p === w; });
  }
  /* 한 과목의 게임 전부 — 주제마다 1개·2개로 흩어져 보이던 것을 산에 들어가면 한곳에, 늘 같은 수·같은 차례로(회장님 12/29) */
  var FIRST = { music: ['piano', 'gita', 'drum', 'akgi'] };
  function gamesOf(m) {
    var o = [], h = {}; function put(u) { u = u.split('?')[0]; if (h[u]) return; h[u] = 1; o = o.concat(partsOf(u)); }
    (FIRST[m] || []).forEach(function (d) { put('games/' + d + '/index.html'); });
    topics(m).forEach(function (t) { T[t].r.forEach(function (r) { if (r[0] === 'G') put(r.slice(1)); }); }); return o;
  }
  function gRow(m) {
    var l = gamesOf(m); if (!l.length) return '';
    return '<div class="mg" data-n="' + l.length + '" style="--n:' + (l.length < 6 ? l.length : l.length === 6 ? 3 : l.length < 9 ? 4 : 5) + '">' + l.map(function (i, n) { return '<button data-a="game" data-v="' + n + '"><img alt="" src="' + esc(i.pic) + '"><b>' + esc(i.t) + '</b></button>'; }).join('') + '</div>';
  }
  function play(i) { mark(i); try { oG(i.u, i.g.nm); document.getElementById('gT').textContent = i.t; } catch (e) {} }
  function simOf(n) { try { var a = lpIndex().items; for (var i = 0; i < a.length; i++) if (a[i].kind === 'sim' && a[i].t === n) return a[i].sim; } catch (e) {} return null; }
  function comicPic(l) { var m = /assets\/comics\/([^"'\\]+?)\/p1\.jpg/.exec(l.content || ''); if (!m) return ''; return /^math_history/.test(m[1]) ? 'assets/comics_pages/' + m[1] + '/p1_c1.jpg' : 'assets/comics/' + m[1] + '/p1.jpg'; }
  var MEMO = {};
  function items(id) {
    if (MEMO[id]) return Promise.resolve(MEMO[id]);
    return cm().then(function () {
      var out = [], qs = [], had = {};
      function addQ(a) { (a || []).forEach(function (q) { if (!q || !q.q || !q.a || had[q.q]) return; had[q.q] = 1; qs.push(q); }); }
      T[id].r.forEach(function (r) {
        var k = r[0], v = r.slice(1);
        if (k === 'K' || k === 'A') {
          var c = v.indexOf(':'), uk = c < 0 ? v : v.slice(0, c), only = c < 0 ? null : split(v.slice(c + 1)), sl = uk.indexOf('/'), s = uk.slice(0, sl), un = uk.slice(sl + 1);
          var sub = (CMD[k === 'K' ? 'kids' : 'adult'] || {})[s], u = sub && sub.units.filter(function (x) { return x.name === un; })[0]; if (!u) return;
          u.topics.forEach(function (x) { if (only && only.indexOf(x.name) < 0) return; addQ(x.quiz); out.push({ k: 'lesson', t: x.name, id: k + s + '/' + un + '/' + x.name, L: x }); });
        } else if (k === 'C') {
          var l = lessonBy(v); if (!l) return; addQ(l.quiz); var p = comicPic(l);
          out.push({ k: p ? 'comic' : 'lesson', t: clean(l.t), id: 'C' + v, L: l, pic: p });
        } else if (k === 'V') { var a = v.indexOf('~'), vid = v.slice(0, a), vt = v.slice(a + 1); out.push({ k: 'video', t: clean(vt), id: 'V' + vid, v: vid, en: !/[가-힣]/.test(vt.split(/[|(]/)[0]) && !/핑크퐁|한국어/.test(vt), pic: 'https://img.youtube.com/vi/' + vid + '/mqdefault.jpg' }); }
        else if (k === 'G') out = out.concat(partsOf(v));
        else if (k === 'S') { var sm = simOf(v); if (sm) out.push({ k: 'sim', t: v, id: 'S' + v, u: sm.u.replace('_all.html', '_ko.html') }); }
        else if (k === 'T') { var b = v.indexOf('~'), ep = v.slice(0, b); out.push({ k: 'comic', t: v.slice(b + 1), id: 'T' + ep, ep: ep, pic: 'games/history-comics/img/' + ep + '/01.webp' }); }
        else if (k === 'Q') { var cs = v.split(','); try { getQuiz().forEach(function (q) { if (cs.indexOf(q.cat) >= 0) addQ([q]); }); } catch (e) {} }
      });
      (T[id].x || []).forEach(function (x) { addQ([{ q: x[0], a: x.slice(1, 5), c: 0, explanation: x[5] }]); });
      out.sort(function (a, b) { return (a.en ? 1 : 0) - (b.en ? 1 : 0); });   /* 영어 영상은 뒤로(순서는 그대로) */
      return (MEMO[id] = { list: out, quiz: qs });
    });
  }
  /* 다음 할 일 하나: 앞의 셋 → 문제 → 이어지는 주제 */
  function nextOf(id, d) {
    var core = d.list.filter(function (x) { return !x.en; }).slice(0, 3); if (!core.length) core = d.list.slice(0, 3);
    for (var i = 0; i < core.length; i++) if (!seen(core[i].id)) return { k: core[i].k, it: core[i], n: KN[core[i].k][1] };
    if (!done(id) && d.quiz.length) return { k: 'quiz', n: '문제 풀고 깃발 꽂기' };
    var t = nextTopic(id); return t ? { k: 'topic', t: t, n: '다음: ' + T[t].n } : { k: 'quiz', n: '문제 한 번 더' };
  }
  function nextTopic(id) {
    var g = goal(); if (g) { for (var i = 0; i < g.s.length; i++) if (!done(g.s[i][0]) && g.s[i][0] !== id) return g.s[i][0]; }
    var a = topics(T[id].m), n = a.indexOf(id); for (var j = n + 1; j < a.length; j++) if (!done(a[j])) return a[j];
    return T[id].to.filter(function (t) { return !done(t); })[0] || null;
  }
  function goal() { var g = me().g; return g ? G.filter(function (x) { return x.i === g; })[0] : null; }

  /* ---- 읽어 주기 ---- */
  var talk = null;
  function hush() { try { speechSynthesis.cancel(); } catch (e) {} talk = null; all('.rb.on').forEach(function (b) { b.classList.remove('on'); }); }
  function speak(txt, b) {
    if (talk) { hush(); return; }
    if (!('speechSynthesis' in window)) { try { toast('이 기기에는 읽어 주는 목소리가 없어요'); } catch (e) {} return; }
    var parts = String(txt).replace(/\s+/g, ' ').match(/[^.!?。]+[.!?。]*/g) || []; talk = parts; if (b) b.classList.add('on');
    var ko = null; try { ko = speechSynthesis.getVoices().filter(function (v) { return /^ko/i.test(v.lang); })[0]; } catch (e) {}
    (function go(i) {
      if (talk !== parts) return; if (i >= parts.length) { hush(); return; }
      var u = new SpeechSynthesisUtterance(parts[i].trim()); u.lang = 'ko-KR'; u.rate = .95; if (ko) u.voice = ko; u.onend = function () { go(i + 1); }; u.onerror = function () { if (talk === parts) hush(); }; speechSynthesis.speak(u);
    })(0);
  }
  /* 딩동·땡 — 문제에서만. 앱의 소리 끄기를 따른다 */
  var AC = null;
  function bell(ok) {
    if (me().mute) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime;
      (ok ? [784, 1175] : [262]).forEach(function (f, i) { var o = AC.createOscillator(), g = AC.createGain(); o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .11); g.gain.linearRampToValueAtTime(.12, t + i * .11 + .012); g.gain.exponentialRampToValueAtTime(.0008, t + i * .11 + .45); o.connect(g).connect(AC.destination); o.start(t + i * .11); o.stop(t + i * .11 + .5); });
    } catch (e) {}
  }

  /* ---- 화면 쌓기 ---- */
  var FULL = { read: 1, comic: 1, video: 1, quiz: 1 };
  function low() { return innerHeight < 500 && innerWidth > innerHeight; }   /* 눕힌 폰 */
  function chrome() { var w = ST[ST.length - 1].w; document.documentElement.classList.toggle('san-full', !!FULL[w] || low() && w !== 'home'); root.classList.toggle('low', low()); if (ST[0].live) ST[0].live(ST.length === 1); }
  function push(w, e, o) { hush(); o = o || {}; o.w = w; o.el = e; e.classList.add('sLay'); if (w !== 'mt' && w !== 'home') e.classList.add('in'); root.appendChild(e); ST.push(o); chrome(); return o; }
  function back(n) {
    if (ST.length < 2) return false; hush();
    var o = ST[ST.length - 1]; if (!n && o.onBack && o.onBack()) return true;
    ST.pop(); if (o.end) o.end(); chrome(); var u = ST[ST.length - 1];
    if (o.w === 'mt' && u.w === 'home') { o.el.remove(); if (u.zoomOut) u.zoomOut(); }
    else { o.el.classList.remove('in'); o.el.classList.add('out'); setTimeout(function () { o.el.remove(); }, 190); }
    if (u.wake) u.wake(); return true;
  }
  function home() { while (ST.length > 1) { var o = ST.pop(); if (o.end) o.end(); o.el.remove(); } chrome(); if (ST[0]) { if (ST[0].zoomOut) ST[0].zoomOut(1); ST[0].wake(); } }
  function backBtn() { return '<button class="rb" data-a="back" aria-label="뒤로">' + ic('back') + '</button>'; }
  function sayBtn() { return '<button class="rb" data-a="say" aria-label="읽어 주기">' + ic('say') + '</button>'; }
  function on(e, f) { e.addEventListener('click', function (ev) { var b = ev.target.closest('[data-a]'); if (!b || !e.contains(b)) return; var a = b.getAttribute('data-a'), v = b.getAttribute('data-v'); tick(); if (a === 'back') return back(); f(a, v, b, ev); }); }
  var WK = [[1, 0], [5, 2], [8, 1]];   /* 아이들이 걷는 다리 번호: [세로, 가로] */
  function wide() { return root.clientWidth / root.clientHeight > 1.15; }

  /* ================= 첫 화면 ================= */
  function sky() { return '<div class="sky"></div><img class="cl" alt="" src="' + IMG + 'cloud1.webp" style="width:min(46vw,320px);top:9%;animation-duration:95s;animation-delay:-52s"><img class="cl" alt="" src="' + IMG + 'cloud3.webp" style="width:min(38vw,270px);top:44%;animation-duration:120s;animation-delay:-18s"><img class="cl" alt="" src="' + IMG + 'cloud2.webp" style="width:min(56vw,400px);top:80%;animation-duration:140s;animation-delay:-96s">'; }
  function openHome() {
    var e = el('<div class="hm">' + sky() + '<div class="top ui"><button class="ask" data-a="find">' + ic('find') + '무엇이 궁금해요?</button></div><div class="map"></div><div class="sBot ui"></div></div>');
    var o = push('home', e), map = $('.map', e), geo, box = {};
    function at(m, f, k) { return geo.m[m].f[f][k]; }
    function put(x, w, h) { x.style.left = (w[0] * box.w) + 'px'; x.style.top = (w[1] * box.h) + 'px'; }
    function draw() {
      var W = root.clientWidth, H = root.clientHeight; if (!W || !H) return;
      var rz = window.lpLast && lpLast();   /* 하던 놀이로 한 번에 */
      var wd = wide(), lw = low(), top = lw ? 64 : 78, bot = lw ? 6 : rz ? 104 : 88, ah = H - top - bot; geo = GEO[wd ? 'wide' : 'tall']; var a = geo.w / geo.h, w = Math.min(W * (wd ? 1.0 : 1.07), ah * a * (wd ? 1.04 : 1.03)), h = w / a;
      box = { x: (W - w) / 2, y: top + (ah - h) / 2 - (wd ? 0 : 2), w: w, h: h };
      map.style.left = box.x + 'px'; map.style.top = box.y + 'px'; map.style.width = w + 'px'; map.style.height = h + 'px';
      var s = me(), g = goal(), H1 = '<div class="bob"><img class="m" alt="배움의 산 여덟" src="' + IMG + (wd ? 'wide' : 'tall') + '.webp">';
      KEYS.slice().sort(function (p, q) { return geo.m[p].base[1] - geo.m[q].base[1]; }).forEach(function (m) {
        var b = geo.m[m].box; H1 += '<button class="hit" data-a="mt" data-v="' + m + '" aria-label="' + M[m].n + ' 산" style="left:' + b[0] * 100 + '%;top:' + b[1] * 100 + '%;width:' + (b[2] - b[0]) * 100 + '%;height:' + (geo.m[m].base[1] - b[1] + .03) * 100 + '%"></button>';
      });
      KEYS.forEach(function (m) {
        var c = geo.m[m].f[0].c; H1 += '<span class="lb ui' + (M[m].f.length < 5 ? ' s' : '') + '" style="left:' + c[0] * 100 + '%;top:' + (c[1] + (M[m].f.length < 5 ? .012 : .004)) * 100 + '%">' + M[m].n + '</span>';
        var t = topFloor(m); if (t >= 0) { var f = geo.m[m].f[t], x = f.me[0] + (f.r[0] - f.me[0]) * .34; H1 += '<img class="fl" alt="" src="' + IMG + 'flag.webp" style="left:' + x * 100 + '%;top:' + (f.me[1] - .006) * 100 + '%;width:' + w * (wd ? .026 : .058) + 'px">'; }
      });
      geo.br.forEach(function (b, i) { var p = b[2][5]; H1 += '<button class="brg" data-a="link" data-v="' + b[0] + ',' + b[1] + '" aria-label="' + M[b[0]].n + '과 ' + M[b[1]].n + ' 사이 다리" style="left:' + p[0] * 100 + '%;top:' + p[1] * 100 + '%"></button>'; });
      WK.forEach(function (k, i) { if (geo.br[k[wd ? 1 : 0]]) H1 += '<span class="wk ui" data-w="' + k[wd ? 1 : 0] + '" style="width:' + w * (wd ? .0145 : .04) + 'px"><img alt="" src="' + IMG + 'kid' + (i + 1) + '.webp"></span>'; });
      var fz = w * (wd ? .008 : .02), sb = geo.m.sci.box, mb = geo.m.music.box; H1 += '<span class="fz" style="left:' + (sb[0] + sb[2]) * 50 + '%;top:' + (sb[1] + .012) * 100 + '%;width:' + fz + 'px;height:' + fz + 'px"><i></i><i></i><i></i></span>' +
        '<span class="nt" style="left:' + ((mb[0] + mb[2]) / 2 + (wd ? .016 : .05)) * 100 + '%;top:' + (mb[1] + .02) * 100 + '%;width:' + fz * 1.9 + 'px"><svg viewBox="0 0 20 24"><path d="M7 19V5l10-2.5v13" fill="none" stroke="#6b45e0" stroke-width="2.6"/><ellipse cx="4.5" cy="19.5" rx="3.5" ry="2.8" fill="#6b45e0"/><ellipse cx="14.5" cy="16" rx="3.5" ry="2.8" fill="#6b45e0"/></svg><svg viewBox="0 0 20 24"><path d="M9 19V3c1 4 6 4 5 9" fill="none" stroke="#6b45e0" stroke-width="2.6"/><ellipse cx="6" cy="19.5" rx="3.7" ry="2.9" fill="#6b45e0"/></svg></span>';
      if (g) H1 += roadHtml(g, geo, w, h);
      var gn = g && g.s.filter(function (x) { return !done(x[0]); })[0];
      var last = s.at && T[s.at] ? s.at : null, dw = w * (wd ? .034 : .088);
      if (last && !g) {
        var L = T[last], p = at(L.m, L.f - 1, 'me'), px = p[0] * w, half = Math.min(120, 26 + L.n.length * 9), cx = Math.max(-box.x + 10 + half, Math.min(w + box.x - 10 - half, px));
        H1 += '<button class="doll ui" data-a="topic" data-v="' + last + '" aria-label="이어서 ' + esc(L.n) + '" style="left:' + p[0] * 100 + '%;top:' + p[1] * 100 + '%;width:' + dw + 'px"><img alt="" src="' + IMG + 'me.webp" style="width:100%"></button>' +
          '<button class="say ui" data-a="topic" data-v="' + last + '" style="left:' + cx + 'px;top:' + (p[1] * h - dw * 1.3) + 'px;--tail:' + (50 + (px - cx) / (half * 2) * 100) + '%"><small>이어서</small>' + esc(L.n) + '</button>';
      } else if (gn) {
        var gp = at(T[gn[0]].m, T[gn[0]].f - 1, 'me'); H1 += '<button class="doll ui" data-a="topic" data-v="' + gn[0] + '" aria-label="' + esc(T[gn[0]].n) + '" style="left:' + (gp[0] - (wd ? .028 : .075)) * 100 + '%;top:' + (gp[1] + .006) * 100 + '%;width:' + dw + 'px"><img alt="" src="' + IMG + 'me.webp" style="width:100%"></button>';
      } else if (!g) {
        var q = at('lang', 0, 'me'); H1 += '<img class="doll ui" alt="" src="' + IMG + 'me.webp" style="left:' + (q[0] - .02) * 100 + '%;top:' + (q[1] + .004) * 100 + '%;width:' + dw + 'px">';
      }
      if (!s.n && !last && !g) { var hp = at('math', 1, 'me'); H1 += '<span class="ring ui" style="left:' + hp[0] * 100 + '%;top:' + hp[1] * 100 + '%;width:90px;height:90px"></span><span class="hand ui" style="left:' + hp[0] * 100 + '%;top:' + hp[1] * 100 + '%"><svg viewBox="0 0 48 48"><path d="M17 6c2.2 0 3.8 1.7 3.8 3.9V21l1.4-.2c.9-1.7 5-1.5 5.8.6 1.6-1 4.9-.5 5.4 1.5 2-.8 5.1.2 5.1 3.2V34c0 6-4 10-10.200 10h-4.300c-3.600 0-6.100-1.400-8.200-4.300L7.500 29.500c-2.300-3.200 1.700-6.200 4.200-3.7l1.500 1.500V9.900C13.200 7.700 14.800 6 17 6z" fill="#fff" stroke="#1b2438" stroke-width="2.400" stroke-linejoin="round"/></svg></span>'; }
      map.innerHTML = H1 + '</div>'; walk(w, h);
      var n = g ? g.s.filter(function (x) { return done(x[0]); }).length : 0;
      $('.sBot', e).innerHTML = (rz ? '<button class="rz" data-a="resume"><img alt="" src="' + esc(rz.img) + '"><span><b>이어서 하기</b><small>' + esc(rz.n + (rz.at ? ' ' + rz.at : '')).replace(/ · .*/, '<i>$&</i>') + '</small></span></button>' : '') + '<button class="sun" data-a="' + (g ? 'road' : 'goals') + '" data-v="' + (g ? g.i : '') + '">' + (g ? esc(g.n) + ' 길 ' + n + ' / ' + g.s.length : '되고 싶은 것으로 찾기') + '</button>';
    }
    /* 다리 위를 오가는 아이들. 화면이 가려지면 멈춘다 */
    function walk(w, h) {
      if (!Element.prototype.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) { all('.wk', map).forEach(function (x) { x.remove(); }); return; }
      all('.wk', map).forEach(function (x, i) {
        var p = geo.br[+x.getAttribute('data-w')][2].slice(1, 10), k = []; if (i % 2) p = p.slice().reverse();
        p.forEach(function (q) { k.push({ transform: 'translate(' + (q[0] * w).toFixed(1) + 'px,' + (q[1] * h).toFixed(1) + 'px)' }); }); k.unshift(k[0]); k.push(k[k.length - 1]);
        x.animate(k, { duration: 15000 + i * 3500, iterations: Infinity, direction: 'alternate', delay: -4000 * (i + 1) });
      });
      if (ST.length > 1) o.live(false);
    }
    o.live = function (go) { try { e.getAnimations({ subtree: true }).forEach(function (a) { if (a.effect.getTiming().iterations === Infinity) { if (go) a.play(); else a.pause(); } }); } catch (x) {} };
    o.zoomTo = function (m, cb) {
      /* 누른 산이 그대로 커지며 산 화면 자리로 간다 */
      var S = stage(m), a = geo.m[m].box, W1 = (a[2] - a[0]) * box.w, b = GEO.m[m].m[m].box, W2 = (b[2] - b[0]) * S.w, k = W2 / W1;
      var cx = box.x + (a[0] + a[2]) / 2 * box.w, cy = box.y + a[1] * box.h, tx = S.x + (b[0] + b[2]) / 2 * S.w, ty = S.y + b[1] * S.h;
      map.style.transformOrigin = (cx - box.x) + 'px ' + (cy - box.y) + 'px'; e.classList.add('sGo'); map.classList.add('mv'); map.style.transform = 'translate(' + (tx - cx) + 'px,' + (ty - cy) + 'px) scale(' + k + ')';
      busy = 1; setTimeout(function () { busy = 0; cb(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 20 : 570);
    };
    o.zoomOut = function (now) { if (now) { map.classList.remove('mv'); } map.style.transform = 'none'; e.classList.remove('sGo'); setTimeout(function () { map.classList.remove('mv'); }, 600); };
    o.wake = draw; o.size = draw;
    /* 네모 칸끼리는 겹치므로, 누른 점이 어느 산의 몸(위는 좁고 아래는 넓음)에 가장 가까운지로 고른다 */
    var bu = 9, bn = 99;
    function which(ev, v) {
      bu = 9; if (!ev.clientX && !ev.clientY) return v; var R = $('.bob', e).getBoundingClientRect(), x = (ev.clientX - R.left) / R.width, y = (ev.clientY - R.top) / R.height, best = v;
      KEYS.forEach(function (m) { var b = geo.m[m].box, y1 = geo.m[m].base[1] + .03, t = (y - b[1]) / (y1 - b[1]); if (t < -.06 || t > 1.05) return; t = Math.max(0, Math.min(1, t)); var u = Math.abs(x - (b[0] + b[2]) / 2) / ((b[2] - b[0]) / 2 * (.36 + .64 * t)); if (u < bu) { bu = u; best = m; } }); return best;
    }
    /* 다리 줄에서 손가락 한 마디 안이면 다리, 산의 몸을 눌렀으면 산 */
    function bridgeAt(ev) {
      if (!ev.clientX && !ev.clientY) return null; var R = $('.bob', e).getBoundingClientRect(), x = ev.clientX - R.left, y = ev.clientY - R.top, best = null, bd = 17; bn = 99;
      geo.br.forEach(function (b) { for (var i = 2; i < 8; i++) { var p = b[2][i], q = b[2][i + 1], ax = p[0] * R.width, ay = p[1] * R.height, dx = q[0] * R.width - ax, dy = q[1] * R.height - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < bd) { bd = d; best = b; } } }); bn = bd; return best;
    }
    on(e, function (a, v, el, ev) {
      if (busy) return; var s = me();
      if (a === 'mt' || a === 'link') { var B = bridgeAt(ev), n = which(ev, a === 'mt' ? v : ''); if (B && (bn < 9 || bu >= .62) || a === 'link' && !ev.clientX && !ev.clientY) { var c = B || v.split(','); return openLink(c[0], c[1]); } if (!n) return; a = 'mt'; v = n; }
      if (!s.n && a === 'mt') { s.n = 1; save(); }
      if (a === 'mt') o.zoomTo(v, function () { openMt(v); }); else if (a === 'topic') openTopic(v); else if (a === 'find') openFind(); else if (a === 'goals') openGoals(); else if (a === 'resume') lpResume(); else if (a === 'road') openRoad(v);
    });
    draw();
  }

  /* ================= 다리 하나: 두 과목이 무엇으로 이어지나 ================= */
  function openLink(a, b) {
    var L = LINK[lk(a, b)], P = pairs(a, b), e = el('<div class="sLink page"><div class="fb">' + backBtn() + sayBtn() + '</div><div class="two"><div><img class="A" alt="' + M[a].n + ' 산" src="' + IMG + 'm_' + a + '.webp"><img class="B" alt="' + M[b].n + ' 산" src="' + IMG + 'm_' + b + '.webp"><img class="R" alt="" src="' + IMG + 'bridge.webp"></div></div>' +
      '<div class="tx"><div class="wh">' + M[a].n + ' · ' + M[b].n + '</div><h1>' + esc(L[0]) + '</h1><p class="an">' + esc(L[1]) + '</p></div><div class="prs">' + P.map(function (p) { return '<div class="pr">' + p.map(function (t) { return '<button data-a="topic" data-v="' + t + '"><img loading="lazy" alt="" src="' + pic(t) + '"><b>' + esc(T[t].n) + '</b><span>' + where(t) + '</span></button>'; }).join('<i aria-hidden="true"></i>') + '</div>'; }).join('') + '</div></div>');
    push('link', e); on(e, function (k, v, el) { if (k === 'topic') openTopic(v); else if (k === 'say') speak(L.join(' '), el); });
  }

  /* 목표 길: 산을 잇는 줄과 번호 */
  function roadHtml(g, geo, w, h) {
    var P = [], use = {}; g.s.forEach(function (x, i) { var t = T[x[0]], p = geo.m[t.m].f[t.f - 1].me, k = t.m + t.f, n = use[k] = (use[k] || 0) + 1; var x0 = (p[0] + (n - 1) * .055) * w, y0 = (p[1] - .004) * h; Object.keys(geo.m).forEach(function (m) { var c = geo.m[m].f[0].c, dy = y0 - (c[1] + .004) * h; if (Math.abs(x0 - c[0] * w) < 58 && Math.abs(dy) < 40) y0 += (m !== t.m && dy > 0 ? 40 : -40) - dy; }); /* 산 이름표를 가리지 않게 */ P.push([x0, y0]); });
    var cur = 0; while (cur < P.length && done(g.s[cur][0])) cur++;
    function seg(i) { var p = P[i], q = P[i - 1], dx = p[0] - q[0], mx = (p[0] + q[0]) / 2, my = Math.min(p[1], q[1]) - Math.abs(dx) * .16 - 12; return 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    var h1 = '', h2 = ''; for (var i = 1; i < P.length; i++) { var x = seg(i); h1 += '<path d="' + x + '"/>'; if (i <= cur || i === 1 && !cur) h2 += '<path d="' + x + '"/>'; }
    return '<svg class="road ui" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3.4" stroke-dasharray=".1 8" opacity=".95">' + h1 + '</g><g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round">' + h2 + '</g><g fill="none" stroke="#ffb700" stroke-width="4.5" stroke-linecap="round">' + h2 + '</g></svg>' +
      P.map(function (p, i) { return '<span class="no ui' + (done(g.s[i][0]) ? ' dn' : i === cur ? ' cu' : '') + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px">' + (done(g.s[i][0]) ? ic('ck') : i + 1) + '</span>'; }).join('');
  }

  /* ================= 산 하나 ================= */
  function stage(m, mg) {
    var W = root.clientWidth, H = root.clientHeight - (mg && !(root.clientWidth >= 700 && root.clientWidth > root.clientHeight) ? mg.offsetHeight : 0), g = GEO.m[m], a = g.w / g.h, ls = W >= 700 && W > root.clientHeight, aw = ls ? W * .56 : W, top = low() ? 2 : 92, ah = H - top - (ls ? 10 : 20), w = Math.min(aw * 1.04, ah * a * (ls ? 1.06 : 1.04)), h = w / a;
    return { x: (aw - w) / 2, y: top + Math.max(0, (ah - h) * .42), w: w, h: h, ls: ls };
  }
  function openMt(m, f0) {
    var n = M[m].f.length, e = el('<div class="mt">' + sky() + '<div class="bar">' + backBtn() + '<h2>' + M[m].n + '</h2><button class="rb" data-a="all" aria-label="모두 보기">' + ic('list') + '</button>' + sayBtn() + '</div><div class="tip">아무 높이나 골라 시작하세요</div><div class="sStage"></div>' + gRow(m) + '<div class="sheet" role="dialog" aria-label="주제 고르기"></div></div>');
    var o = push('mt', e), st = $('.sStage', e), sh = $('.sheet', e), mg = $('.mg', e), cur = 0, S;
    function draw() {
      S = stage(m, mg); var g = GEO.m[m].m[m], fl = floors(m), top = topFloor(m), h = '<img class="m" alt="' + M[m].n + ' 산" src="' + IMG + 'm_' + m + '.webp">';
      st.style.width = S.w + 'px'; st.style.height = S.h + 'px';
      $('.tip', e).style.cssText = 'top:' + (S.ls ? 74 : 66) + 'px;' + (S.ls ? 'right:44%' : '') + (low() ? ';display:none' : '');
      if (top >= 0) { var tf = g.f[top]; h += '<img class="fl" alt="" src="' + IMG + 'flag.webp" style="left:' + (tf.me[0] + (tf.r[0] - tf.me[0]) * .42) * 100 + '%;top:' + tf.me[1] * 100 + '%;width:' + S.w * .1 + 'px">'; }
      for (var i = 0; i < n; i++) { var c = g.f[i].c; h += '<button class="fp' + (fl[i] >= 1 ? ' dn' : '') + (cur === i + 1 ? ' on' : '') + '" data-a="fl" data-v="' + (i + 1) + '" style="left:50%;top:' + c[1] * 100 + '%;animation-delay:' + (.05 + i * .06) + 's"><i>' + (fl[i] >= 1 ? ic('ck') : i + 1) + '</i>' + esc(M[m].f[i]) + '</button>'; }
      st.innerHTML = h; place();
    }
    /* 층 이름표는 위 단추 줄과 아래 판(게임 줄) 사이에 다 들어오게 산을 옮기고 줄인다. 그래도 넘치는 것은 숨긴다 */
    function place() {
      var F = GEO.m[m].m[m].f, H = root.clientHeight, up = !!cur && !S.ls, y = S.y, k = 1, hh = ($('.fp', e) || { offsetHeight: 46 }).offsetHeight / 2, lo = up ? H - sh.offsetHeight : mg && !S.ls ? H - mg.offsetHeight : H, hi = S.ls ? 0 : 60, L = 1;
      if (up) {
        L = .87; hh = hh * L + 4; var c1 = F[0].c[1] * S.h, cn = F[n - 1].c[1] * S.h, band = lo - hi - 2 * hh; k = Math.max(.6, Math.min(.8, band / (c1 - cn))); /* 이웃 이름표끼리 겹치지 않을 만큼은 벌린다 */ var gp = 1e9; for (var q = 1; q < n; q++) gp = Math.min(gp, (F[q - 1].c[1] - F[q].c[1]) * S.h); k = Math.min(.96, Math.max(k, (2 * hh - 8 + 2) / gp));
        var A = hi + hh - cn * k, B = lo - hh - c1 * k, mid = (hi + lo) / 2 - F[cur - 1].c[1] * S.h * k; y = A <= B ? Math.max(A, Math.min(B, (A + B) / 2)) : Math.max(B, Math.min(A, mid));
      }
      st.style.translate = (S.x + (k < 1 ? S.w * (1 - k) / 2 : 0)) + 'px ' + y + 'px'; st.style.transformOrigin = '0 0'; st.style.scale = k; $('.tip', e).style.opacity = up ? 0 : 1; e.classList.toggle('up', up); st.style.setProperty('--fs', (L / k).toFixed(3));
      all('.fp', e).forEach(function (b, i) { var c = y + F[i].c[1] * S.h * k; b.classList.toggle('hid', c - hh < hi || c + hh > lo); });
    }
    function pick(f) {
      cur = f; all('.fp', e).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === f); }); if (!f) { sh.classList.remove('sUp'); place(); return; }
      sh.innerHTML = '<div class="sHead"><div><b>' + f + '층 ' + esc(M[m].f[f - 1]) + '</b><span>' + LV[n][f - 1] + '</span></div>' + (S.ls ? '' : '<button class="rb" data-a="close" aria-label="닫기">' + ic('down') + '</button>') + '</div><div class="sBody">' + (S.ls ? gRow(m) : '') + topics(m, f).map(card).join('') + '</div>';
      sh.classList.add('sUp'); place();
    }
    o.onBack = function () { if (cur && !S.ls) { pick(0); return true; } return false; };
    o.wake = function () { var c = cur; draw(); if (c) { var y = $('.sBody', sh) ? $('.sBody', sh).scrollTop : 0; pick(c); if ($('.sBody', sh)) $('.sBody', sh).scrollTop = y; } }; o.size = o.wake;
    on(e, function (a, v, b) { if (a === 'game') play(gamesOf(m)[+v]); else if (a === 'fl') pick(+v === cur && !S.ls ? 0 : +v); else if (a === 'close') pick(0); else if (a === 'topic') openTopic(v); else if (a === 'all') openAll(m); else if (a === 'say') speak(M[m].n + ' 산이에요. ' + M[m].f.map(function (x, i) { return (i + 1) + '층은 ' + x.replace(/·/g, ', ') + '.'; }).join(' ') + ' 아무 높이나 골라 시작하세요.', b); });
    e.addEventListener('pointerdown', function (ev) { if (cur && !S.ls && !ev.target.closest('.sheet,.fp,.bar .rb')) pick(0); });
    draw(); var at = me().at; if (f0) pick(f0); else if (S.ls) setTimeout(function () { if (!cur) pick(at && T[at] && T[at].m === m ? T[at].f : 1); }, 260);
    return o;
  }
  function card(t) { var x = T[t]; return '<button class="tc" data-a="topic" data-v="' + t + '"><img loading="lazy" alt="" src="' + pic(t) + '">' + (done(t) ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '<b>' + esc(x.n) + '</b><span>' + esc(x.q) + '</span></button>'; }

  /* ================= 주제 ================= */
  function openTopic(t) {
    var x = T[t], e = el('<div class="tp page"><div class="fb">' + backBtn() + sayBtn() + '</div><div class="pic"><img alt="" src="' + pic(t) + '"></div><div class="rt"><div class="tx"><div class="wh">' + where(t) + ' · ' + esc(x.n) + '</div><h1>' + esc(x.q) + '</h1><p class="an">' + esc(x.a) + '</p></div><div class="ft"></div><div class="kds"></div><div class="lk"><h3>여기서 이어지는 것</h3><div class="rw">' +
      x.to.map(function (o) { return '<button data-a="topic" data-v="' + o + '"><img loading="lazy" alt="" src="' + pic(o) + '"><b>' + esc(T[o].n) + '</b><span>' + where(o) + '</span></button>'; }).join('') + '</div></div></div></div>');
    var o = push('topic', e, { t: t }), d = null; me().at = t; save();
    function draw() {
      if (!d) return; var by = {}, ord = ['comic', 'video', 'game', 'sim', 'lesson'];
      d.list.forEach(function (i) { (by[i.k] = by[i.k] || []).push(i); });
      var h = ord.filter(function (k) { return by[k]; }).map(function (k) {
        if (k === 'game') return by[k].map(function (i, n) { return '<button class="kd" data-a="game" data-v="' + n + '"><span class="th"><img loading="lazy" alt="" src="' + esc(i.pic) + '" onerror="this.remove()"></span>' + (seen(i.id) ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '<b>' + esc(i.t) + '</b><span>게임</span></button>'; }).join('');
        var l = by[k], p = l[0].pic, sn = l.filter(function (i) { return seen(i.id); }).length;
        return '<button class="kd" data-a="kind" data-v="' + k + '"><span class="th">' + (p ? '<img loading="lazy" alt="" src="' + esc(p) + '" onerror="this.remove()">' : ic(k === 'sim' ? 'flask' : k === 'video' ? 'play' : 'book')) + '</span>' + (sn === l.length ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '<b>' + KN[k][0] + '</b><span>' + (l.length > 1 ? (sn ? sn + ' / ' + l.length : l.length + '개') : '1개') + '</span></button>';
      }).join('');
      if (d.quiz.length) h += '<button class="kd" data-a="quiz"><span class="th">' + ic('pen') + '</span>' + (done(t) ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '<b>문제</b><span>' + (me().b[t] ? '최고 ' + me().b[t] + '점' : d.quiz.length + '개') + '</span></button>';
      $('.kds', e).innerHTML = h; $('.kds', e).setAttribute('data-n', $('.kds', e).children.length); var nx = nextOf(t, d); $('.ft', e).innerHTML = '<button class="sun" data-a="next">' + esc(nx.n) + '</button>';
    }
    items(t).then(function (r) { d = r; draw(); }); o.wake = function () { me().at = t; draw(); };
    on(e, function (a, v, b) {
      if (a === 'say') return speak(x.q + ' ' + x.a, b); if (a === 'topic') return openTopic(v); if (!d) return;
      if (a === 'game') return play(d.list.filter(function (i) { return i.k === 'game'; })[+v]);
      if (a === 'kind') { var l = d.list.filter(function (i) { return i.k === v; }); if (l.length === 1) open(t, l[0]); else openList(t, v, l); }
      else if (a === 'quiz') openQuiz(t); else if (a === 'next') { var n = nextOf(t, d); if (n.k === 'topic') { back(1); openTopic(n.t); } else if (n.k === 'quiz') openQuiz(t); else open(t, n.it); }
    });
  }
  function row(i, n, sub) { return '<button class="it" data-a="it" data-v="' + n + '"><span class="th">' + (i.pic ? '<img loading="lazy" alt="" src="' + esc(i.pic) + '" onerror="this.remove()">' : i.k === 'lesson' ? ic('book') : i.k === 'sim' ? ic('flask') : ic('play')) + '</span><div class="sNm">' + esc(i.t) + (sub || i.en ? '<small>' + esc(sub || '영어 영상') + '</small>' : '') + '</div>' + (seen(i.id) ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '</button>'; }
  function openList(t, k, l) {
    var e = el('<div class="page"><div class="bar">' + backBtn() + '<h2>' + esc(T[t].n) + ' ' + KN[k][0] + '</h2></div><div class="wrap"></div></div>'), o = push('list', e);
    o.wake = function () { $('.wrap', e).innerHTML = l.map(function (i, n) { return row(i, n); }).join(''); }; o.wake();
    on(e, function (a, v) { if (a === 'it') open(t, l[+v]); });
  }
  function openAll(m) {
    var e = el('<div class="page"><div class="bar">' + backBtn() + '<h2>' + M[m].n + ' 모두 보기</h2></div><div class="wrap"><div class="mut">게임</div>' + gRow(m) + M[m].f.map(function (f, i) { return '<div class="mut">' + (i + 1) + '층 ' + esc(f) + '</div><div class="gg">' + topics(m, i + 1).map(card).join('') + '</div>'; }).join('') + '</div></div>');
    push('all', e); on(e, function (a, v) { if (a === 'topic') openTopic(v); else if (a === 'game') play(gamesOf(m)[+v]); });
  }

  /* ---- 자료 하나 열기 ---- */
  function open(t, i) {
    if (i.k === 'game') return play(i);
    if (i.k === 'video') return openVideo(t, i, 'https://www.youtube-nocookie.com/embed/' + i.v + '?autoplay=1&rel=0&playsinline=1');
    if (i.k === 'sim') return openVideo(t, i, i.u, 1);
    if (i.ep) return openVideo(t, i, 'games/history-comics/index.html#' + i.ep, 1);
    if (i.k === 'comic') return openComic(t, i);
    openRead(t, i);
  }
  /* 다 본 뒤 갈 곳: 같은 주제의 다음 것 → 문제 */
  function after(t, i) { var l = MEMO[t].list.filter(function (x) { return !x.en || i.en; }), n = l.indexOf(i), k; for (k = n + 1; k < l.length; k++) if (l[k].k === i.k && !seen(l[k].id)) return l[k]; return null; }
  function goAfter(t, i, a) { back(1); if (a === 'quiz') openQuiz(t); else if (a === 'nx') { var n = after(t, i); if (n) open(t, n); } }
  function endBar(t, i) { var n = after(t, i); return '<div class="ft">' + (n && MEMO[t].quiz.length ? '<button class="ln" data-a="quiz">문제 풀기</button>' : '') + (n ? '<button class="sun" data-a="nx">다음: ' + esc(n.t.length > 15 ? n.t.slice(0, 14) + '…' : n.t) + '</button>' : MEMO[t].quiz.length ? '<button class="sun" data-a="quiz">문제 풀기</button>' : '<button class="sun" data-a="back">다 봤어요</button>') + '</div>'; }
  function openRead(t, i) {
    var html = String(i.L.content || '').replace(/<h3>/, '<h3 class="f">'), e = el('<div class="rd page"><div class="bar">' + backBtn() + '<h2></h2>' + sayBtn() + '</div><div class="tx"><h1>' + esc(i.t) + '</h1>' + html + '</div>' + endBar(t, i) + '</div>');
    push('read', e, { end: hush }); all('iframe', e).forEach(function (f) { f.setAttribute('allowfullscreen', ''); });
    on(e, function (a, v, b) { if (a === 'say') return speak($('.tx', e).innerText, b); mark(i); goAfter(t, i, a); });
    e.addEventListener('scroll', function () { if (e.scrollTop + e.clientHeight > e.scrollHeight - 60) mark(i); }, { passive: true }); setTimeout(function () { if (e.isConnected && e.scrollHeight - e.clientHeight < 80) mark(i); }, 6000);
  }
  function openVideo(t, i, u, full) {
    var e = el('<div class="vd' + (full ? ' full' : '') + '"><div class="bar"><button class="rb" data-a="back" aria-label="닫기">' + ic(full ? 'back' : 'x') + '</button><h2>' + esc(i.t) + '</h2></div><div class="sBox"><iframe allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen src="' + esc(u) + '"></iframe></div></div>');
    push('video', e); on(e, function () {});
    if (i.ep) $('iframe', e).addEventListener('load', function () { try { if (this.contentWindow.location.pathname.indexOf('/history-comics/') < 0) back(1); } catch (x) {} });   /* 만화 안의 '← 배움퀘스트' 는 이 창을 닫는 것 */ setTimeout(function () { if (e.isConnected) mark(i); }, 5000);
  }
  /* 만화: 컷을 위에서 아래로 이어 본다. 보던 자리 기억 */
  function openComic(t, i) {
    var e = el('<div class="cm page"><div class="bar">' + backBtn() + '<h2>' + esc(i.t) + '</h2><i class="pgb"></i></div><div class="pn"></div><div class="nt"></div>' + endBar(t, i) + '</div>'), h = hash(i.id), raw = i.L.content, ready = 0;
    push('comic', e, { end: function () { var m = e.scrollHeight - e.clientHeight; me().p[h] = m > 0 ? +(e.scrollTop / m).toFixed(3) : 0; if (me().p[h] > .93) delete me().p[h]; save(); } });
    function fill(html) {
      if (ready) return; ready = 1; var doc = new DOMParser().parseFromString(html, 'text/html'), old = new DOMParser().parseFromString(raw, 'text/html'), pn = $('.pn', e), got = {};
      Array.prototype.forEach.call(doc.querySelectorAll('img'), function (g, n) { var s = g.getAttribute('src'); if (!s || got[s]) return; got[s] = 1; var m = document.createElement('img'); m.loading = n < 3 ? 'eager' : 'lazy'; m.decoding = 'async'; m.alt = g.getAttribute('alt') || ''; m.style.setProperty('--r', /comics_pages/.test(s) ? 1 : .1); m.onload = function () { m.style.setProperty('--r', m.naturalWidth / m.naturalHeight); }; m.src = s; pn.appendChild(m); });
      Array.prototype.forEach.call(old.querySelectorAll('img,h3'), function (x) { x.remove(); }); Array.prototype.forEach.call(old.body.querySelectorAll('[style],[class]'), function (x) { x.removeAttribute('style'); x.removeAttribute('class'); });
      $('.nt', e).innerHTML = old.body.innerHTML.replace(/<div[^>]*>[^<]*만화로 보기[^<]*<\/div>/, '').replace(/[\u{1F300}-\u{1FAFF}\u2705\u2B50\u26A0]\uFE0F?\s?/gu, '');
      var p = me().p[h]; if (p) setTimeout(function () { e.scrollTop = p * (e.scrollHeight - e.clientHeight); }, 160);
    }
    if (typeof window.lpExpandComic === 'function' && /math_history/.test(raw)) { try { window.lpExpandComic(raw, fill); } catch (x) {} setTimeout(function () { fill(raw); }, 3500); } else fill(raw);
    e.addEventListener('scroll', function () { var m = e.scrollHeight - e.clientHeight, r = m > 0 ? e.scrollTop / m : 0; $('.pgb', e).style.width = r * 100 + '%'; if (r > .8 && ready) mark(i); }, { passive: true });
    on(e, function (a) { mark(i); goAfter(t, i, a); });
  }

  /* ================= 문제: 한 화면에 하나 ================= */
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function wrongs() { var w = me().w, ts = {}; Object.keys(w).forEach(function (h) { if (T[w[h]]) ts[w[h]] = 1; }); return Promise.all(Object.keys(ts).map(function (t) { return items(t).then(function (d) { return d.quiz.filter(function (q) { return w[hash(q.q)] === t; }).map(function (q) { return { q: q, t: t }; }); }); })).then(function (a) { return [].concat.apply([], a); }); }
  function openWrong() { wrongs().then(function (l) { if (l.length) run(null, mix(l).slice(0, 5)); }); }
  function openQuiz(t) {
    items(t).then(function (d) {
      var K = me().k[t] || [], fresh = mix(d.quiz.filter(function (q) { return K.indexOf(hash(q.q)) < 0; })), old = mix(d.quiz.filter(function (q) { return K.indexOf(hash(q.q)) >= 0; })), Q = fresh.concat(old).slice(0, 5); if (Q.length) run(t, Q.map(function (q) { return { q: q, t: t }; }));
    });
  }
  function run(t, L) {
      var s = me(), Q = L.map(function (x) { return x.q; }), n = 0, ok = 0, res = [];
      var e = el('<div class="sQuiz"><div class="bar"><button class="rb" data-a="back" aria-label="그만두기">' + ic('x') + '</button><div class="dt">' + Q.map(function () { return '<i></i>'; }).join('') + '</div>' + sayBtn() + '</div><div class="sBox" aria-live="polite"></div></div>'), bx = $('.sBox', e), cur; push('quiz', e);
      function show() {
        cur = Q[n]; all('.dt i', e).forEach(function (x, i) { x.className = i < n ? (res[i] ? 'y' : 'n') : i === n ? 'c' : ''; });
        bx.innerHTML = '<div class="qq"></div><div class="op"></div><div class="ex"></div>'; $('.qq', bx).textContent = clean(cur.q);
        mix(cur.a.map(function (a, i) { return { a: a, ok: i === cur.c }; })).forEach(function (o) { var b = document.createElement('button'); b.setAttribute('data-a', 'op'); b.textContent = o.a; if (o.ok) b.setAttribute('data-ok', '1'); $('.op', bx).appendChild(b); }); bx.scrollTop = 0;
      }
      function pick(b) {
        var op = $('.op', bx); if (op.classList.contains('dn')) return; var y = b.hasAttribute('data-ok'); op.classList.add('dn'); b.classList.add(y ? 'y' : 'n'); $('[data-ok]', op).classList.add('y'); res[n] = y; if (y) ok++; all('.dt i', e)[n].className = y ? 'y' : 'n'; bell(y);
        var h = hash(cur.q), qt = L[n].t, K = s.k[qt] = s.k[qt] || []; if (y) { if (K.indexOf(h) < 0) K.push(h); delete s.w[h]; } else s.w[h] = qt;
        if (!y) try { U.wrongNotes = U.wrongNotes || []; U.wrongNotes.push({ q: cur.q, userAnswer: b.textContent, correctAnswer: cur.a[cur.c], cat: cur.cat || T[qt].n, quizIdx: -1, date: lpDay() }); if (U.wrongNotes.length > 100) U.wrongNotes = U.wrongNotes.slice(-100); } catch (x) {}
        var ex = cur.explanation || cur.e || ''; $('.ex', bx).innerHTML = (y ? '<b>맞았어요.</b> ' : '<b>답은 ' + esc(cur.a[cur.c]) + '</b><br>') + esc(ex);
        var g = document.createElement('div'); g.className = 'ft'; g.style.padding = '0'; g.innerHTML = '<button class="sun" data-a="go">' + (n + 1 < Q.length ? '다음 문제' : '다 풀었어요') + '</button>'; bx.appendChild(g); g.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      function fin() {
        if (!t) { try { xp(ok * 3, '틀린 문제 다시'); } catch (x) {} save(); wrongs().then(function (l) { bx.innerHTML = '<div class="end"><h1>' + (ok === Q.length ? '이제 다 알아요' : ok + '개를 새로 알게 됐어요') + '</h1><p>' + (l.length ? '틀린 문제가 ' + l.length + '개 남았어요.' : '틀린 문제를 모두 풀었어요.') + '</p></div><div class="ft" style="padding:0">' + '<button class="sun" data-a="' + (l.length ? 'again' : 'back') + '">' + (l.length ? '더 풀기' : '돌아가기') + '</button></div>'; }); return; }
        var sc = Math.round(ok / Q.length * 100), pass = sc >= 60, first = pass && !s.d[t]; s.b[t] = Math.max(s.b[t] || 0, sc); if (pass) s.d[t] = lpDay();
        try { xp(first ? 30 : 5, '문제: ' + T[t].n); trackMission('quiz'); } catch (x) {} save();
        all('.dt i', e).forEach(function (x, i) { x.className = res[i] ? 'y' : 'n'; }); $('[data-a=say]', e).style.visibility = 'hidden';
        var x = T[t], g = GEO.m[x.m], f = g.m[x.m].f[x.f - 1], nx = nextTopic(t), z = 2.1;
        var img = '<div class="sc"><img class="m" alt="" src="' + IMG + 'm_' + x.m + '.webp" style="width:' + z * 100 + '%;left:' + (50 - f.me[0] * z * 100) + '%;top:' + (62 - f.me[1] * z * 100 * (g.h / g.w) * .98) + '%">' + (pass ? '<img class="fl" alt="" src="' + IMG + 'flag.webp" style="left:56%;top:64%;width:26%">' : '') + '<img class="doll" alt="" src="' + IMG + 'me.webp" style="left:40%;top:66%;width:24%"></div>';
        bx.innerHTML = '<div class="end">' + img + '<h1>' + (pass ? (first ? where(t) + '에 깃발을 꽂았어요' : '이번에도 통과했어요') : '조금만 더 하면 돼요') + '</h1><p>' + Q.length + '문제 중 ' + ok + '개 맞았어요.' + (pass ? '' : '<br>3개를 맞히면 깃발을 꽂아요.') + '</p></div><div class="ft" style="padding:0">' + (pass ? '<button class="ln" data-a="again">한 번 더</button>' : '') + '<button class="sun" data-a="' + (pass && nx ? 'nt' : pass ? 'back' : 'again') + '">' + (pass && nx ? '다음: ' + esc(T[nx].n) : pass ? '돌아가기' : '다시 풀기') + '</button></div>';
        if (pass) try { navigator.vibrate && navigator.vibrate([20, 60, 40]); } catch (x2) {} e._nx = nx;
      }
      on(e, function (a, v, b) {
        if (a === 'op') pick(b); else if (a === 'go') { n++; if (n < Q.length) show(); else fin(); } else if (a === 'again') { back(1); if (t) openQuiz(t); else openWrong(); }
        else if (a === 'nt') { var nt = e._nx; back(1); if (ST[ST.length - 1].w === 'topic') back(1); openTopic(nt); }
        else if (a === 'say') speak(clean(cur.q) + '. ' + all('.op button', bx).map(function (x, i) { return (i + 1) + '번, ' + x.textContent + '.'; }).join(' '), b);
      });
      show();
  }

  /* ================= 찾기 ================= */
  var FIDX = null;
  function norm(s) { return String(s).toLowerCase().replace(/[\s·,.'"?!()]/g, ''); }
  function findIdx() {
    if (FIDX) return Promise.resolve(FIDX);
    return Promise.all(IDS.map(items)).then(function (r) { FIDX = []; IDS.forEach(function (t, n) { r[n].list.forEach(function (i) { FIDX.push({ t: t, i: i, n: norm(i.t), b: i.L ? norm(String(i.L.content || i.L.desc || '').replace(/<[^>]+>/g, '')) : '' }); }); }); return FIDX; });
  }
  function openFind() {
    var e = el('<div class="page"><div class="bar">' + backBtn() + '<input class="qin" type="search" enterkeyhint="search" autocomplete="off" placeholder="무엇이 궁금해요?" aria-label="찾기"></div><div class="wrap"></div></div>'), w = $('.wrap', e), q = $('.qin', e), R = []; push('find', e);
    var ASK = mix(['uju', 'dongmul', 'segi', 'hangeul', 'bakja', 'saek', 'yori', 'nwe', 'ai', 'simri', 'godae', 'don', 'myeonyeok', 'mozart']).slice(0, 4);
    function draw() {
      var v = norm(q.value); if (!v) { w.innerHTML = '<div class="mut">이렇게 물어봐도 돼요</div>' + ASK.map(function (t) { return '<button class="it" data-a="topic" data-v="' + t + '"><span class="th"><img alt="" src="' + pic(t) + '"></span><div class="sNm">' + esc(T[t].q) + '<small>' + where(t) + ' · ' + esc(T[t].n) + '</small></div></button>'; }).join(''); return; }
      var tp = IDS.map(function (t) { var x = T[t], n = norm(x.n), s = n === v ? 9 : n.indexOf(v) === 0 ? 7 : n.indexOf(v) >= 0 ? 6 : norm(x.q).indexOf(v) >= 0 ? 4 : norm(x.a).indexOf(v) >= 0 ? 3 : norm(M[x.m].n) === v ? 2 : 0; return [s, t]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8);
      var gl = G.filter(function (g) { return norm(g.n).indexOf(v) >= 0 || g.k.some(function (k) { return norm(k) === v; }); }).slice(0, 2);
      findIdx().then(function (F) {
        if (norm(q.value) !== v) return; var a = F.filter(function (x) { return x.n.indexOf(v) >= 0; }), b = v.length > 1 ? F.filter(function (x) { return x.n.indexOf(v) < 0 && x.b.indexOf(v) >= 0; }) : [], had = {}; R = a.concat(b).filter(function (x) { if (had[x.i.id]) return false; return (had[x.i.id] = 1); }).slice(0, 30);
        w.innerHTML = (gl.length ? gl.map(function (g) { return '<button class="it" data-a="road" data-v="' + g.i + '"><span class="th"><img alt="" src="' + pic('g_' + g.i) + '"></span><div class="sNm">' + esc(josa(g.n, '이', '가')) + ' 되는 길<small>' + g.s.length + '단계</small></div></button>'; }).join('') : '') +
          tp.map(function (x) { var t = x[1]; return '<button class="it" data-a="topic" data-v="' + t + '"><span class="th"><img alt="" src="' + pic(t) + '"></span><div class="sNm">' + esc(T[t].n) + '<small>' + where(t) + '</small></div>' + (done(t) ? '<i class="sOk">' + ic('ck') + '</i>' : '') + '</button>'; }).join('') +
          (R.length ? '<div class="mut">바로 보기</div>' + R.map(function (x, n) { return row(x.i, n, KN[x.i.k][0] + ' · ' + T[x.t].n); }).join('') : '') || '<div class="mut">아직 없는 이야기예요. 다른 말로 찾아보세요.</div>';
      });
    }
    var tm; q.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(draw, 160); }); on(e, function (a, v) { q.blur(); if (a === 'topic') openTopic(v); else if (a === 'road') openRoad(v); else if (a === 'it') open(R[+v].t, R[+v].i); });
    draw(); setTimeout(function () { q.focus(); }, 280); findIdx();
  }

  /* ================= 되고 싶은 것 → 길 ================= */
  function openGoals() {
    var e = el('<div class="page"><div class="bar">' + backBtn() + '<h2>무엇이 되고 싶어요?</h2></div><div class="wrap"><div class="gg">' + G.map(function (g) { return '<button class="tc" data-a="road" data-v="' + g.i + '"><img loading="lazy" alt="" src="' + pic('g_' + g.i) + '"><b style="padding-bottom:12px">' + esc(g.n) + '</b></button>'; }).join('') + '</div></div></div>');
    push('goals', e); on(e, function (a, v) { if (a === 'road') openRoad(v); });
  }
  function openRoad(gi) {
    var g = G.filter(function (x) { return x.i === gi; })[0]; if (!g) return;
    var e = el('<div class="page"><div class="bar">' + backBtn() + '<h2>' + esc(g.n) + '</h2></div><div class="rdm"></div><div class="wrap"></div><div class="ft"></div></div>'), o = push('road', e);
    function nx() { for (var i = 0; i < g.s.length; i++) if (!done(g.s[i][0])) return i; return -1; }
    o.wake = function () {
      var W = root.clientWidth, geo = GEO.wide, w = Math.min(W, 1100), h = w * geo.h / geo.w; if (W < 700) { geo = GEO.tall; w = W * .92; h = w * geo.h / geo.w; }
      $('.rdm', e).innerHTML = '<div style="position:relative;margin:' + (W < 700 ? '6px auto 14px' : '10px auto 20px') + ';width:' + w + 'px;height:' + h + 'px"><img alt="" src="' + IMG + (W < 700 ? 'tall' : 'wide') + '.webp" style="width:100%;height:100%;opacity:.96">' + roadHtml(g, geo, w, h) + '</div>';
      $('.wrap', e).innerHTML = '<div class="mut">' + esc(g.d) + '</div>' + g.s.map(function (x, i) { var t = x[0]; return '<button class="it stp' + (done(t) ? ' dn' : '') + '" data-a="topic" data-v="' + t + '"><span class="th">' + (done(t) ? ic('ck') : i + 1) + '</span><div class="sNm">' + esc(T[t].n) + '<small>' + esc(x[1]) + '</small></div></button>'; }).join('') + (me().g === gi ? '<button class="ln" data-a="off" style="width:100%">이 길 그만두기</button>' : '');
      var i = nx(); $('.ft', e).innerHTML = '<button class="sun" data-a="' + (i < 0 ? 'back' : 'go') + '">' + (i < 0 ? '끝까지 올랐어요' : (i ? '이어서 ' : '') + (i + 1) + '번 ' + esc(T[g.s[i][0]].n)) + '</button>';
    }; o.size = o.wake; o.wake();
    on(e, function (a, v) { if (a === 'topic') openTopic(v); else if (a === 'go') { me().g = gi; save(); openTopic(g.s[nx()][0]); } else if (a === 'off') { delete me().g; save(); o.wake(); } });
  }

  /* ================= '나' 화면: 여기까지 올랐어요 ================= */
  function sw(a, n, v) { return '<button class="rw" data-t="' + a + '" role="switch" aria-checked="' + !!v + '"><b>' + n + '</b><i class="tg"></i></button>'; }
  function seg3(a, n, l, v) { return '<div class="rw"><b>' + n + '</b><div class="sg" role="group" aria-label="' + n + '">' + l.map(function (x) { return '<button data-t="' + a + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; }
  function mountMe() {
    var p = document.getElementById('p4'); if (!p) return; var b = document.getElementById('sanMe');
    if (!b) { b = document.createElement('div'); b.id = 'sanMe'; b.className = 'sme'; b.innerHTML = '<div class="v"></div><div class="cd sv"><h3>기록 옮기기</h3><p>배운 기록은 이 기기 안에만 있어요. 폰을 바꿀 때 담아서 옮기세요.</p><div class="two"></div></div><div class="u"></div>'; p.insertBefore(b, p.firstChild); b.addEventListener('click', tapMe); ['exportBtn', 'importBtn'].forEach(function (i, n) { var x = document.getElementById(i); if (!x) return; x.className = 'mb'; x.removeAttribute('style'); x.textContent = n ? '되살리기' : '기록 담기'; b.querySelector('.two').appendChild(x); }); }
    var s = me(), day = '일월화수목금토', X = U.dailyXP || {}, wk = '', nd = 0; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var o = X[lpDay(d)] > 0; if (o) nd++; wk += '<span class="' + (o ? 'on' : '') + (i ? '' : ' td') + '"><i>' + (o ? ic('ck') : '') + '</i>' + (i ? day[d.getDay()] : '오늘') + '</span>'; }
    var fl = Object.keys(s.d).filter(function (t) { return T[t]; }).length, w = Object.keys(s.w).length, g = goal(), md = []; try { md = GMS.map(function (x) { return { g: x, m: lpMsnOf(lpMsnKey(x.u)) }; }).filter(function (x) { return x.m && x.m.k; }); } catch (e) {}
    var st = U.lastVisit === lpDay() || U.lastVisit === lpYesterday() ? U.streak || 0 : 0;
    b.querySelector('.v').innerHTML = '<div class="cd"><h3>여기까지 올랐어요</h3><div class="gr">' + KEYS.map(function (m) { var f = topFloor(m); return '<button data-m="' + m + '"><img loading="lazy" alt="" src="' + IMG + 's_' + m + '.webp"><b>' + M[m].n + '</b><span>' + (f < 0 ? '아직' : (f + 1) + '층 · ' + flags(m) + '개') + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="cd"><h3>' + (st > 1 ? st + '일째 이어서 배우고 있어요' : nd ? '이번 주에 ' + nd + '일 배웠어요' : '오늘 하나만 배워 볼까요?') + '</h3><div class="wk">' + wk + '</div><p>꽂은 깃발 ' + fl + '개, 모두 ' + IDS.length + '개</p></div>' +
      (g ? '<button class="cd ln2" data-t="road"><img alt="" src="' + pic('g_' + g.i) + '"><span><b>' + esc(g.n) + ' 길</b>' + g.s.filter(function (x) { return done(x[0]); }).length + ' / ' + g.s.length + '</span></button>' : '') +
      (w ? '<button class="cd ln2" data-t="wrong"><i class="ci">' + ic('pen') + '</i><span><b>틀린 문제 다시 풀기</b>' + w + '개</span></button>' : '') +
      (md.length ? '<div class="cd"><h3>게임 메달</h3><div class="md">' + md.map(function (x) { return '<button data-g="' + esc(x.g.u) + '">' + (x.g.th ? '<img loading="lazy" alt="" src="assets/thumbs/' + x.g.th + '.jpg">' : '') + '<b>' + esc(gameVN(x.g)) + '</b><span>' + x.m.k + ' / ' + x.m.n + '</span></button>'; }).join('') + '</div></div>' : '') +
      '<div class="cd st2"><h3>설정</h3>' + seg3('age', '나이', [['toddler', '유아'], ['elementary', '초등'], ['teen', '중고등'], ['adult', '어른']], U.ageTier) + seg3('fs', '글자 크기', [['small', '작게'], ['normal', '보통'], ['large', '크게']], U.fontSize || 'normal') + sw('dark', '어두운 화면', U.theme === 'dark') + sw('snd', '소리', !s.mute) + '</div>';
    b.querySelector('.u').innerHTML = '<div class="cd st2"><button class="rw" data-t="tree"><b>모든 자료 목록</b></button><button class="rw" data-t="old"><b>' + (document.documentElement.classList.contains('san-old') ? '옛 기록 접기' : '옛 기록·배지 보기') + '</b></button><a class="rw" href="privacy.html" target="_blank" rel="noopener"><b>개인정보처리방침</b></a></div>';
  }
  function tapMe(ev) {
    var x = ev.target.closest('[data-m],[data-t],[data-g]'); if (!x) return; var m = x.getAttribute('data-m'), t = x.getAttribute('data-t'), v = x.getAttribute('data-v'), s = me(); tick();
    if (m) { go(0); home(); return openMt(m); } if (x.hasAttribute('data-g')) { var g = gameOf(x.getAttribute('data-g')); if (g) oG(g.u, g.nm); return; }
    if (t === 'tree') return showTree(); if (t === 'road') { go(0); home(); return openRoad(s.g); } if (t === 'wrong') { go(0); home(); return openWrong(); }
    try { if (t === 'age') lpSetAgeTier(v, { silent: true }); else if (t === 'fs') applyFontSize(v); else if (t === 'dark') toggleTheme(); else if (t === 'snd') { s.mute = !s.mute; var d = JSON.parse(localStorage.getItem('lp_v3_data') || '{}'); d.soundOn = !s.mute; localStorage.setItem('lp_v3_data', JSON.stringify(d)); save(); } else if (t === 'old') document.documentElement.classList.toggle('san-old'); } catch (e) {}
    mountMe();
  }
  /* 옛 과목 목록(모든 자료) — 뒤로 가면 산으로 */
  var TREE = 0;
  function showTree() { hush(); try { window.lpTree.to(0); go(0); } catch (e) {} TREE = 1; document.documentElement.classList.remove('san-on', 'san-full'); }
  function showSan() { TREE = 0; document.documentElement.classList.add('san-on'); if (ST[0]) ST[0].wake(); }
  function panel() { var o = document.querySelector('.pg.on'); return o ? o.id : 'p0'; }
  function over() { var a = ['gO', 'mo']; for (var i = 0; i < 2; i++) { var x = document.getElementById(a[i]); if (x && x.classList.contains('sh')) return true; } x = document.getElementById('battleOverlay'); return !!(x && x.style.display === 'flex'); }

  function mount() {
    var p0 = document.getElementById('p0'); if (!p0 || document.getElementById('san')) return;
    /* 처음 온 사람에게 별명·나이부터 묻지 않는다(바꾸는 곳은 '나'). 나이 값이 비면 기본값만 채운다 */
    window.ckNk = function () { try { if (LP_TIERS.indexOf(U.ageTier) < 0) U.ageTier = 'elementary'; } catch (e) {} };
    root = document.createElement('div'); root.id = 'san'; p0.insertBefore(root, p0.firstChild); document.documentElement.classList.add('san-on'); root.addEventListener('error', function (ev) { if (ev.target.tagName === 'IMG') ev.target.style.visibility = 'hidden'; }, true); openHome(); mountMe();
    var pb = window.lpHandleBack; window.lpHandleBack = function () {
      if (!over() && panel() === 'p0') { if (document.documentElement.classList.contains('san-on')) { if (ST.length > 1) return back(); } else if (!window.lpTree || window.lpTree.level() === 0) { showSan(); return true; } }
      return pb ? pb() : false;
    };
    var pg = window.lpOnGo, last = 0; window.lpOnGo = function (i) {
      if (pg) { try { pg(i); } catch (e) {} }
      if (i === 0 && TREE && last === 0) showSan(); else if (i === 0 && last === 0) home(); else if (i === 0 && ST.length) ST[ST.length - 1].wake && ST[ST.length - 1].wake();
      if (i !== 0) { hush(); TREE = 0; document.documentElement.classList.add('san-on'); document.documentElement.classList.remove('san-full'); if (i === 4) mountMe(); } else if (ST.length) chrome(); last = i;
    };
    var cg = window.cG; if (typeof cg === 'function') window.cG = function () { var r = cg.apply(this, arguments); var o = ST[ST.length - 1]; if (o && o.wake) try { o.wake(); } catch (e) {} return r; };
    var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { chrome(); ST.forEach(function (o) { if (o.size) try { o.size(); } catch (e) {} }); }, 140); });
    if (window.ResizeObserver) { var w0 = 0; new ResizeObserver(function () { var w = root.clientWidth + 'x' + root.clientHeight; if (w0 && w !== w0) { clearTimeout(tm); tm = setTimeout(function () { chrome(); ST.forEach(function (o) { if (o.size) try { o.size(); } catch (e) {} }); }, 140); } w0 = w; }).observe(root); }
    addEventListener('visibilitychange', function () { if (document.hidden) hush(); });
    setTimeout(function () { KEYS.forEach(function (m) { new Image().src = IMG + 'm_' + m + '.webp'; }); cm(); }, 1800);
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !over() && panel() === 'p0' && ST.length > 1 && document.documentElement.classList.contains('san-on')) { ev.stopPropagation(); back(); } }, true);
    window.san = { link: openLink, topic: openTopic, mt: openMt, quiz: openQuiz, back: back, home: home, close: back, tree: showTree, items: items, st: ST, find: openFind, goals: openGoals, road: openRoad, open: open };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
