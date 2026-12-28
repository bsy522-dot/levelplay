/* 하던 데서 이어지게 — 원허브 창에 남은 기록을 배움퀘스트 앱으로 옮긴다(회장님 12/28 "이어하기가 또 없어").
   원허브 앱의 창과 배움퀘스트 앱(크롬)은 같은 주소라도 저장 자리가 서로 다르다. 그래서
   ① 원허브 창에서 열리면: 그 자리의 기록을 글자로 싸서 주소의 # 뒤에 실어 배움퀘스트 앱을 연다(# 뒤는 서버로 가지 않는다).
      원허브 껍데기는 '내려받기'를 폰의 기본 앱으로 넘겨 주므로 <a download> 를 누르는 것으로 넘어간다.
   ② 배움퀘스트 앱에서는: 여기 없는 것만 말없이 채운다. 겹치면 그쪽이 더 앞선 놀이만 모아 한 번 묻는다. 바꾸기 전 사본은 lpWrite 가 남긴다. */
(function () {
  'use strict';
  var IAB = !!window.cordova_iab && window.top === window.self, HOME = location.origin + location.pathname.replace(/[^/]*$/, ''), MAX = 350000;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function parse(s) { try { return JSON.parse(s || 'null'); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(dir) { return (window.lpSaveKey || {})[dir] || ''; }
  function dirOf(key) { var m = window.lpSaveKey || {}; for (var d in m) if (m[d] === key) return d; return ''; }
  function safe(u) { var m = /^games\/([a-z]+)\/index\.html(?:\?i=[a-z]+)?$/.exec(u || ''); return m && keyOf(m[1]) || u === 'games/golf-tracker-v3.html' ? u : ''; }   /* 우리 놀이 주소만 연다 */
  function nameOf(u) { var g = GMS.filter(function (x) { return x.u === u.split('?')[0]; })[0]; return g ? g.nm : '게임'; }

  /* ---------- 화면: 한가운데 글 몇 줄과 큰 단추 ---------- */
  var CSS = '#ieo{position:fixed;inset:0;z-index:9500;display:flex;overflow:auto;background:var(--page,#f6f8fb);color:var(--ink,#1b2438);font-family:San,sans-serif;word-break:keep-all;padding:24px 20px}#ieo>div{width:min(420px,100%);margin:auto}#ieo h2{font-size:24px;font-weight:900;line-height:1.35;margin:0 0 8px}#ieo p{font-size:16px;line-height:1.55;color:var(--sub,#55607a);margin:0 0 20px}#ieo table{width:100%;border-collapse:collapse;margin:0 0 22px;font-size:16px}#ieo th{font-size:14px;font-weight:600;color:var(--sub,#55607a);text-align:right;padding:0 0 8px 12px;white-space:nowrap}#ieo td{padding:13px 0 13px 12px;border-top:1px solid var(--line,#e3e8f1);text-align:right;white-space:nowrap;color:var(--sub,#55607a)}#ieo td:first-child,#ieo th:first-child{text-align:left;padding-left:0;white-space:normal;color:inherit;font-weight:700}#ieo td:last-child{color:var(--ink,#1b2438);font-weight:900}#ieo button{display:block;width:100%;min-height:58px;border:0;border-radius:16px;font:inherit;font-size:18px;font-weight:700;margin:0 0 10px;padding:8px 14px;background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px var(--line,#d5dce8);cursor:pointer}#ieo button.a{background:var(--sun,#ffc72e);color:#1b2438;box-shadow:0 4px 0 var(--sun2,#eba800)}#ieo button.t{box-shadow:none;min-height:48px;font-size:15px;font-weight:600;color:var(--sub,#55607a);text-decoration:underline;text-underline-offset:4px}';
  function sheet(html, acts) {
    var b = document.getElementById('ieo'); if (!b) { var st = document.createElement('style'); st.textContent = CSS; b = document.createElement('div'); b.id = 'ieo'; b.setAttribute('role', 'dialog'); document.body.append(st, b); }
    b.innerHTML = '<div>' + html + acts.map(function (a, i) { return '<button class="' + (a[2] || '') + '" data-i="' + i + '">' + a[0] + '</button>'; }).join('') + '</div>';
    b.onclick = function (e) { var x = e.target.closest('button'); if (x) acts[+x.dataset.i][1](); };
  }
  function shut() { var b = document.getElementById('ieo'); if (b) b.remove(); }

  /* ---------- ① 원허브 창 → 배움퀘스트 앱 ---------- */
  async function pack(to) {
    var o = JSON.parse(lpBackupText()), t; o.last = parse(get('lp_last')) || [];
    t = await lpEncode(JSON.stringify(o));
    if (t.length > MAX) { for (var k in o.games) if (!dirOf(k) && !/^msn_/.test(k)) delete o.games[k]; t = await lpEncode(JSON.stringify(o)); }   /* 너무 길면 지금 판 놀이만 */
    return HOME + '?ieo=1#to=' + to + (t.length > MAX ? '' : '&lps=' + t);
  }
  async function send(to) {
    var n = 0, link, words = function (h, p, acts) { sheet('<h2>' + h + '</h2><p>' + p + '</p>', acts.concat([['기록이 안 이어졌으면 글자로 옮기기', function () { shut(); exportData(); }, 't']])); };
    var fire = function () { n = 0; at = Date.now(); var a = document.createElement('a'); a.href = link; a.download = ''; document.body.append(a); a.click(); a.remove(); };
    var again = ['배움퀘스트 앱 다시 열기', fire, 'a'];
    var stuck = function () { words('배움퀘스트 앱이 안 열렸어요', '한 번 더 눌러 보세요. 그래도 안 되면 여기서 그냥 할 수 있어요.', [again, ['여기서 그냥 하기', function () { shut(); openTo(to); }]]); };
    sheet('<h2>배움퀘스트 앱에서 이어서 열어요</h2><p>하시던 기록도 같이 가져가요.</p>', []);
    /* 원허브 창은 뒤로 가도 '숨었다'는 신호가 오지 않고 시계만 멈춘다 → 시계가 건너뛰었으면 앱이 열렸던 것, 7초를 다 세도록 그대로면 안 열린 것 */
    var at = Date.now(), away = function () { n = -1; words('배움퀘스트 앱에서 열었어요', '이 창은 닫으셔도 돼요. 위의 ‘← 원허브’를 누르면 돌아가요.', [again]); };
    setInterval(function () { var t = Date.now(), gap = t - at; at = t; if (n < 0 || !link) return; if (gap > 1500 || document.hidden) away(); else if (++n > 17) { n = -1; stuck(); } }, 400);
    document.addEventListener('visibilitychange', function () { if (document.hidden && link) away(); });
    try { link = await pack(to); fire(); } catch (e) { link = HOME + '#to=' + to; stuck(); }
  }

  /* ---------- ② 배움퀘스트 앱: 받기 ---------- */
  function openTo(to) {
    if (!to) return;
    if (document.getElementById('gO').classList.contains('sh')) cG();
    ['nkM', 'onboardOverlay'].forEach(function (i) { var e = document.getElementById(i); if (e) e.style.display = 'none'; });   /* 처음 온 사람의 별명 묻기는 놀이를 가리지 않게 다음에 */
    oG(to, nameOf(to));
  }
  function medals(raw) { var o = parse(raw); return o && o.d ? Object.keys(o.d).length : 0; }
  /* 깬 미션은 양쪽을 합친다 — 합치면 늘기만 한다 */
  function join(a, b) {
    var x = parse(a), y = parse(b), k; if (!y || y.v !== 1) return a; if (!x || x.v !== 1) return b;
    x.d = x.d || {}; x.p = x.p || {}; x.g = x.g || {}; for (k in y.d) if (!(k in x.d)) x.d[k] = y.d[k];
    for (k in y.p) if (!(k in x.d) && !(x.p[k] >= y.p[k])) x.p[k] = y.p[k]; for (k in x.d) delete x.p[k]; for (k in y.g) x.g[k] = x.g[k] || y.g[k];
    x.k = Object.keys(x.d).length; return JSON.stringify(x);
  }
  /* 어디까지 했나. 이야기 놀이는 장·걸음으로, 나머지는 깬 미션 → 쌓인 양으로 견준다 */
  function far(k, of) {
    var raw = of(k) || '', o = parse(raw) || {}, c = Math.max(o.top || 0, o.ch || 0);
    if (k === 'yeongung') return { n: c * 100 + (c === o.ch ? o.sc || 0 : 0), t: c + 1 + '장' };
    if (k === 'munmyeong') return { n: o.s || 0, t: (o.s || 0) + 1 + '번째 일' };
    return { m: medals(of('msn_' + dirOf(k))), len: raw.length };
  }
  function row(k, a, b) {   /* 그쪽이 더 앞섰을 때만 [이름, 여기, 원허브] */
    if (b.t) return b.n > a.n && [lpGameName(k), a.t, b.t];
    if (b.m > a.m) return [lpGameName(k), '미션 ' + a.m + '개', '미션 ' + b.m + '개'];
    return b.m === a.m && b.len > a.len * 1.15 + 20 && [lpGameName(k), '조금', '더 많이'];
  }

  async function take(h) {
    var p = new URLSearchParams(h), to = safe(p.get('to')), t = p.get('lps'), d;
    if (!t) return h === 'none' || p.has('ieo') ? lost(to) : openTo(to);
    try { d = JSON.parse(await lpDecode(t)); } catch (e) {}
    if (!d || d.app !== 'baeumquest' || !lpIsStudy(d.u)) return lost(to);
    sv(); delete d.u.notifications;
    var G = {}, mark = parse(get('lp_ieo')) || {}, put = {}, ask = [], got = [], k; for (k in d.games || {}) if (LP_SAVE_RE.test(k) && typeof d.games[k] === 'string') G[k] = d.games[k];
    var inc = function (k) { return k in G ? G[k] : null; }, sum = {}; for (k in G) sum[k] = lpCrc(G[k]); sum.lp6 = d.u.lv + '.' + d.u.xp;
    for (k in G) {
      if (/^lp_(user|v3_data|ui)$/.test(k) || mark[k] === sum[k]) continue;   /* 한 번 받았거나 두기로 한 것은 다시 묻지 않는다 */
      var now = get(k), v = G[k], u;
      if (/^msn_/.test(k)) { u = now === null ? v : join(now, v); if (u !== now) put[k] = u; continue; }
      if (now === null) { put[k] = v; if (dirOf(k)) got.push(lpGameName(k)); continue; }
      if (now === v || !dirOf(k)) continue;
      var w = row(k, far(k, get), far(k, inc)); if (w) { u = {}; u[k] = v; ask.push(w.concat([u])); }
    }
    /* 공부 기록(레벨) */
    var fresh = function (o) { return !(o.lv > 1 || o.xp > 0 || o.nk); }, st = { lp6: JSON.stringify(Object.assign({}, U, d.u)) }; ['lp_user', 'lp_v3_data'].forEach(function (k) { if (k in G) st[k] = G[k]; });
    if (!fresh(d.u) && mark.lp6 !== sum.lp6 && (d.u.lv > U.lv || d.u.lv === U.lv && d.u.xp > U.xp)) { if (fresh(U)) Object.assign(put, st); else ask.push(['공부 기록', '레벨 ' + U.lv, '레벨 ' + d.u.lv, st]); }
    var end = async function (yes) {
      if (yes) ask.forEach(function (x) { Object.assign(put, x[3]); got.push(x[0]); });
      var keys = Object.keys(put), mine = parse(get('lp_last')) || [], his = (Array.isArray(d.last) ? d.last : []).filter(function (x) { return x && safe(x.u); }).map(function (x) { return { u: x.u, n: nameOf(x.u) }; });
      var done = function () {
        for (var k in sum) mark[k] = sum[k]; set('lp_ieo', JSON.stringify(mark));
        var l = got.length ? his.concat(mine) : mine.concat(his), seen = {}; set('lp_last', JSON.stringify(l.filter(function (x) { return x && !seen[x.u] && (seen[x.u] = 1); }).slice(0, 6)));
      };
      shut(); if (!keys.length) { done(); return openTo(to); }
      try { sessionStorage.setItem('ieo_to', JSON.stringify({ to: to, got: got })); } catch (e) {}
      await lpWrite('restore', put);   /* 사본을 남기고, 다 쓰면 화면을 새로 연다 */
      if (keys.every(function (k) { return get(k) === put[k]; })) done(); else try { sessionStorage.removeItem('ieo_to'); } catch (e) {}
    };
    if (!ask.length) return end(0);
    sheet('<h2>원허브에서 더 많이 하셨어요</h2><p>더 많이 하신 쪽으로 이어서 할까요? 지금 기록도 따로 남겨 둬요.</p><table><tr><th></th><th>여기</th><th>원허브</th></tr>' + ask.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>'; }).join('') + '</table>',
      [['원허브에서 하던 데서 이어서 하기', function () { end(1); }, 'a'], ['여기 기록 그대로 하기', function () { end(0); }]]);
  }
  function lost(to) { sheet('<h2>기록이 같이 오지 못했어요</h2><p>원허브 창에서 ‘글자로 옮기기’를 누르고, 여기 [나] 화면의 ‘되살리기’에 붙여 넣으면 이어져요.</p>', [['알겠어요', function () { shut(); openTo(to); }, 'a']]); }

  function start() {
    var h = window._ieo || '', back = null; window._ieo = '';
    try { back = parse(sessionStorage.getItem('ieo_to')); sessionStorage.removeItem('ieo_to'); } catch (e) {}
    if (IAB && navigator.onLine !== false) return send(safe(new URLSearchParams(h).get('to')));
    if (back) { setTimeout(function () { openTo(safe(back.to)); if (back.got && back.got.length) toast('원허브에서 하던 기록을 가져왔어요: ' + back.got.join(', ')); }, 1000); return; }
    if (h) setTimeout(function () { take(h); }, 1000);   /* 첫 화면이 자리를 잡은 뒤 */
  }
  /* 이미 열려 있는 앱에 새 주소가 들어오면 새로고침 없이 이리로 온다 */
  addEventListener('hashchange', function () { if (window.ieoCut && ieoCut()) { var h = window._ieo; window._ieo = ''; take(h); } });
  window.lpIeo = { pack: pack, take: take, join: join };
  if (IAB) start(); else if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
