/* 첫 화면 맨 위 '이어서 하기' — 마지막에 하던 놀이로 한 번에 돌아간다(회장님 12/27 "이어서하기 있었어야하는데 어딨어?").
   요즘 연 놀이를 lp_last 에 적고, 어디까지 했는지는 그 놀이가 적어 둔 저장에서 읽는다. 저장이 없으면 띄우지 않는다. */
(function () {
  'use strict';
  var KEY = 'lp_last', S = { hangeul: 'hangeulVillage', yeongeo: 'yeongeoTrip', saekkal: 'saekkalHouse', segye: 'segyeTrip', sigan: 'siganTrip', suhak: 'suhakTown', gwahak: 'gwahakLab', giok: 'giokMarket', piano: 'pianoHouse', akgi: 'akgiRoom', gita: 'gitaRoom', drum: 'drumRoom', norae: 'noraeHall', rideum: 'rideumYard', koding: 'koding1', taja: 'taja1', bitsudoku: 'bitsdk1', mohum: 'mohum1', tamsa: 'tamsa1', malgeul: 'malgeul1', dojang: 'dojangGym', boxing: 'boxingGym', golf: 'golfIsle', yeongung: 'yeongung', dosi: 'dosiCity', jip: 'jipHouse', munmyeong: 'munmyeong', uju: 'ujuTrip', yoriwang: 'yoriwang', nongjang: 'nongjangLife' };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function obj(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }
  function dir(u) { var m = /games\/([a-z]+)\/index\.html/.exec(u || ''); return m && S[m[1]] ? m[1] : ''; }
  function where(d) { if (d !== 'yeongung') return ''; var o = obj('yeongung'); return o ? ((o.side ? o.side.ch : o.ch) || 0) + 1 + '장' + (o.at ? ' · ' + o.at : '') : ''; }
  function rec() { var l = obj(KEY); return Array.isArray(l) ? l : []; }   /* 요즘 연 놀이 여섯 개, 새것부터 */
  /* 마지막에 하던 놀이(열어만 보고 나온 것은 저장이 없으니 건너뛴다). 아직 적어 둔 것이 없으면(이 단추가 생기기 전에 하던 분) 하던 한국사 영웅전을 찾아 준다 */
  function last() {
    var o = (rec().filter(function (x) { return x && get(S[dir(x.u)]); }))[0], d = o && dir(o.u);
    if (!d) { var y = obj('yeongung'); if (!y || !(y.ch || y.sc || y.now || y.side)) return null; d = 'yeongung'; o = { u: 'games/yeongung/index.html', n: '한국사 영웅전' }; }
    return { u: o.u, n: o.n, img: 'assets/thumbs/' + d + '.jpg', at: where(d) };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() { var l = last(); if (l) window.oG(l.u + (l.u.indexOf('?') < 0 ? '?' : '&') + 'go=1', l.n); }
  var CSS = '#lpIosu{display:flex;align-items:center;gap:14px;width:100%;min-height:88px;padding:10px 16px 10px 10px;margin:0 0 14px;border:0;border-radius:18px;background:#26302b;color:#fff;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}#lpIosu:active{transform:scale(.985)}#lpIosu img{flex:none;width:92px;height:68px;border-radius:11px;object-fit:cover}#lpIosu span{flex:1;min-width:0}#lpIosu b{display:block;font-size:19px;font-weight:700;line-height:1.3}#lpIosu small{display:block;margin-top:3px;font-size:13.5px;line-height:1.35;color:#d3dad5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lpIosu svg{flex:none;width:24px;height:24px}';
  function show() {
    var g = document.querySelector('#lpTreeBody .lt-g0'), b = document.getElementById('lpIosu'), l = g && last();
    if (!l) { if (b) b.remove(); return; }
    var h = '<img alt="" src="' + esc(l.img) + '"><span><b>이어서 하기</b><small>' + esc(l.n + (l.at ? ' ' + l.at : '')) + '</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    if (b && b.nextElementSibling === g && b._h === h) return;
    if (b) b.remove();
    b = document.createElement('button'); b.id = 'lpIosu'; b.type = 'button'; b.innerHTML = h; b._h = h; b.onclick = open; g.parentNode.insertBefore(b, g);
  }
  function wrap(n, f) { var o = window[n]; if (typeof o !== 'function' || o._iosu) return; var w = function () { return f.call(this, o, arguments); }; for (var k in o) w[k] = o[k]; w._iosu = 1; window[n] = w; }
  function start() {
    wrap('oG', function (o, a) { var u = String(a[0] || '').replace(/[?&]go=1$/, ''); if (dir(u)) try { localStorage.setItem(KEY, JSON.stringify([{ u: u, n: a[1] }].concat(rec().filter(function (x) { return x && x.u !== u; })).slice(0, 6))); } catch (e) {} return o.apply(this, a); });
    wrap('cG', function (o, a) { var r = o.apply(this, a); setTimeout(show, 60); return r; });
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var t = document.getElementById('lpTree'); if (t) new MutationObserver(show).observe(t, { childList: true, subtree: true }); show();
  }
  window.lpLast = last; window.lpResume = open; window.lpSaveKey = S;   /* 놀이 폴더 → 저장 열쇠(ieo.js 도 쓴다) */
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
