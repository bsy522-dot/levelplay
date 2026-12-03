/* LevelPlay v15.0 — 퀴즈 한 문제씩 + 진행률 + 결과 요약 (2026-12-03)
 * ------------------------------------------------------------------
 * deep-audit-2 P2: "5문제가 한 화면에 세로로" 나오고 문제마다 토스트만 뜨며
 * 진행 표시(1/5)·완료 요약·점수가 없었다.
 *
 * 원칙
 *  - 새 채점기를 만들지 않는다. 기존 renderQuiz 가 만든 .qz 카드를 그대로 쓰고
 *    (chkA·오답노트·XP·능력치 로직 그대로), 화면에 하나씩만 보여 준다.
 *  - 카드를 DOM 에서 지우지 않고 hidden 만 준다 — 다른 코드가
 *    querySelectorAll('.qz') 로 개수를 세도 예전과 같이 나온다.
 *  - 단원 평가(type='summative')는 타이머·자동 채점이 걸려 있으므로 손대지 않는다.
 *  - renderQuiz 를 못 잡는 시점(바벨이 늦게 정의)에도 이미 그려진 퀴즈를
 *    한 번 훑어(sweep) 같은 화면으로 바꾼다.
 */
(function () {
  'use strict';
  if (window.__lpQuizStep) return;
  window.__lpQuizStep = 1;

  var PREFIX = 'qzstep';
  var SEQ = 0;

  /* ── 모양 ─────────────────────────────────────────────────────── */
  function css() {
    if (document.getElementById('v15QzCss')) return;
    var st = document.createElement('style');
    st.id = 'v15QzCss';
    st.textContent = [
      '.qzstep{display:flex;flex-direction:column;gap:10px}',
      '.qzstep-bar{position:sticky;top:-1px;z-index:3;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 12px;border-radius:12px;background:var(--c1);border:1px solid var(--c2,rgba(139,92,246,.15));color:var(--tx);font-size:13px}',
      '.qzstep-n{font-weight:800;white-space:nowrap}',
      '.qzstep-p{flex:1;min-width:64px;height:8px;border-radius:99px;background:var(--c2,rgba(139,92,246,.15));overflow:hidden}',
      '.qzstep-p i{display:block;height:100%;width:0;background:var(--p);transition:width .25s}',
      '.qzstep-ok{color:var(--t2);white-space:nowrap}',
      '.qzstep-stage .qz{margin-bottom:0}',
      '.qzstep-nav{display:flex;gap:8px;align-items:center;justify-content:space-between}',
      '.qzstep-btn{min-height:48px;padding:0 18px;border:0;border-radius:12px;background:var(--p);color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer}',
      '.qzstep-btn[disabled]{opacity:.4;cursor:default}',
      '.qzstep-btn.ghost{background:var(--c1);color:var(--tx);border:1px solid var(--c2,rgba(139,92,246,.15))}',
      '.qzstep-sum{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:14px;background:color-mix(in srgb,var(--p) 10%,var(--c1));border:1px solid var(--c2,rgba(139,92,246,.15))}',
      '.qzstep-score{font-size:20px;font-weight:900;color:var(--tx);line-height:1.3}',
      '.qzstep-score span{font-size:13px;font-weight:700;color:var(--t2)}',
      '.qzstep-sub{font-size:13px;color:var(--t2)}',
      '.qzstep-wrong{display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.5;color:var(--tx)}',
      '.qzstep-wrong>div{background:var(--c1);border-radius:8px;padding:8px 10px}',
      '.qzstep-wrong b{color:var(--gn)}',
      '.qzstep-acts{display:flex;gap:8px;flex-wrap:wrap}',
      '.qzstep-hide{display:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 카드 상태 ─────────────────────────────────────────────────── */
  function ansOf(card) {
    var box = card.querySelector('.qz-a');
    if (!box) return { done: false, ok: false };
    var wrong = box.querySelector('button.wrong');
    var right = box.querySelector('button.correct');
    return { done: !!(wrong || right), ok: !!(right && !wrong) };
  }
  function qText(card) {
    var q = card.querySelector('.qz-q');
    return q ? q.textContent.trim() : '';
  }
  function rightText(card) {
    var b = card.querySelector('.qz-a button[data-correct="true"]');
    return b ? b.textContent.trim() : '';
  }

  /* ── 한 문제씩 보여 주기 ───────────────────────────────────────── */
  function page(box, cards) {
    var n = cards.length;
    var cur = 0;
    var uid = ++SEQ;

    /* 홈 트리(섞어서)는 tree_home.js 가 자기 진행 막대(#lpTreeQp)를 이미 얹는다.
       같은 자리에 두 개가 겹치지 않게 그쪽은 숨기고, 진행·요약은 이 화면이 맡는다. */
    var dup = document.getElementById('lpTreeQp');
    if (dup) { dup.style.display = 'none'; }

    var wrap = document.createElement('div');
    wrap.className = PREFIX;
    wrap.setAttribute('data-qzstep', String(uid));

    var bar = document.createElement('div');
    bar.className = PREFIX + '-bar';
    bar.setAttribute('aria-live', 'polite');
    bar.innerHTML = '<span class="' + PREFIX + '-n" id="qzsN' + uid + '">문제 1 / ' + n + '</span>' +
      '<span class="' + PREFIX + '-p"><i id="qzsP' + uid + '"></i></span>' +
      '<span class="' + PREFIX + '-ok" id="qzsO' + uid + '">정답 0</span>';

    var stage = document.createElement('div');
    stage.className = PREFIX + '-stage';

    var nav = document.createElement('div');
    nav.className = PREFIX + '-nav';
    var prev = document.createElement('button');
    prev.type = 'button'; prev.className = PREFIX + '-btn ghost'; prev.textContent = '← 이전';
    var next = document.createElement('button');
    next.type = 'button'; next.className = PREFIX + '-btn';
    nav.appendChild(prev); nav.appendChild(next);

    var sum = document.createElement('div');
    sum.className = PREFIX + '-sum';
    sum.hidden = true;

    /* 카드를 옮긴다(지우지 않는다) */
    cards.forEach(function (c, i) {
      c.setAttribute('data-qzcard', String(i));
      if (i !== 0) c.hidden = true;
      stage.appendChild(c);
    });

    wrap.appendChild(bar); wrap.appendChild(stage); wrap.appendChild(nav); wrap.appendChild(sum);
    box.appendChild(wrap);

    function answeredCount() {
      var k = 0;
      for (var i = 0; i < n; i++) if (ansOf(cards[i]).done) k++;
      return k;
    }
    function rightCount() {
      var k = 0;
      for (var i = 0; i < n; i++) if (ansOf(cards[i]).ok) k++;
      return k;
    }

    function paint() {
      var done = answeredCount(), ok = rightCount();
      var nx = document.getElementById('qzsN' + uid);
      var pp = document.getElementById('qzsP' + uid);
      var oo = document.getElementById('qzsO' + uid);
      if (nx) nx.textContent = '문제 ' + (cur + 1) + ' / ' + n;
      if (pp) pp.style.width = Math.round((cur + 1) / n * 100) + '%';
      if (oo) oo.textContent = '정답 ' + ok + ' · 푼 문제 ' + done;
      prev.disabled = cur === 0;
      var here = ansOf(cards[cur]).done;
      var all = done === n;
      next.hidden = !(here || (all && cur === n - 1));
      next.textContent = (cur === n - 1 || all) ? '결과 보기' : '다음 문제 →';
    }

    function show(i) {
      if (i < 0 || i >= n) return;
      cur = i;
      for (var k = 0; k < n; k++) cards[k].hidden = k !== cur;
      sum.hidden = true; stage.hidden = false; nav.hidden = false;
      paint();
    }

    function summary() {
      var ok = rightCount(), bad = n - ok;
      var list = '';
      for (var i = 0; i < n; i++) {
        var a = ansOf(cards[i]);
        if (a.ok) continue;
        var t = qText(cards[i]).replace(/^[^|]*\|\s*/, '');
        list += '<div>' + (i + 1) + '. ' + esc(t) + '<br><b>정답: ' + esc(rightText(cards[i])) + '</b></div>';
      }
      sum.innerHTML = '<div class="' + PREFIX + '-score">' + n + '문제 중 ' + ok + '개 정답' +
        (ok === n ? ' 🎉' : '') + ' <span>' + Math.round(ok / n * 100) + '점</span></div>' +
        '<div class="' + PREFIX + '-sub">' + (bad ? '틀린 ' + bad + '문제는 오답노트에 담았어요.' : '모두 맞혔어요!') + '</div>' +
        (list ? '<div class="' + PREFIX + '-wrong">' + list + '</div>' : '') +
        '<div class="' + PREFIX + '-acts">' +
        '<button type="button" class="' + PREFIX + '-btn" data-act="again">한 판 더</button>' +
        (bad ? '<button type="button" class="' + PREFIX + '-btn ghost" data-act="note">오답노트 보기</button>' : '') +
        '</div>';
      sum.hidden = false;
      stage.hidden = true;
      nav.hidden = true;
      var nx = document.getElementById('qzsN' + uid);
      var pp = document.getElementById('qzsP' + uid);
      if (nx) nx.textContent = '한 판 끝';
      if (pp) pp.style.width = '100%';
    }

    prev.onclick = function () { show(cur - 1); };
    next.onclick = function () { if (cur === n - 1) summary(); else show(cur + 1); };
    sum.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      if (b.getAttribute('data-act') === 'again') {
        var bag = box.__qzArgs || {};
        if (typeof window.renderQuiz === 'function') {
          try { window.renderQuiz(box, bag.items || null, bag.type); } catch (e2) {}
          setTimeout(sweep, 60);   /* 후킹이 안 걸린 경우에도 다시 한 문제씩 */
        }
      } else {
        try { if (typeof cMo === 'function') cMo(); } catch (e) {}
        try { if (typeof go === 'function') go(4); } catch (e) {}
        setTimeout(function () {
          var a = document.getElementById('wrongNotesArea');
          if (a && a.scrollIntoView) { try { a.scrollIntoView({ block: 'start' }); } catch (e) {} }
        }, 120);
      }
    });

    /* 정답을 고르면(chkA 가 class 를 붙인다) 진행률·다음 단추를 갱신 */
    var obs = new MutationObserver(function () { paint(); });
    obs.observe(stage, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });

    paint();
    return { show: show, summary: summary };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 컨테이너 안의 '맨 바깥 .qz' 카드들. 이미 한 문제씩으로 바뀐 것은 건드리지 않는다. */
  function groupsIn(root) {
    var out = [];
    var all = root.querySelectorAll ? root.querySelectorAll('.qz') : [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (c.parentElement && c.parentElement.classList && c.parentElement.classList.contains(PREFIX + '-stage')) continue;
      var host = c.parentElement;
      if (!host) continue;
      /* 같은 자리에 다시 그린 경우(다시 풀기) — 옛 표시는 지우고 새 카드를 묶는다 */
      if (host.__qzpaged && !host.querySelector('.qzstep')) host.__qzpaged = false;
      if (host.__qzpaged) continue;
      var sib = [];
      for (var j = 0; j < host.children.length; j++) {
        var ch = host.children[j];
        if (ch.classList && ch.classList.contains('qz')) sib.push(ch);
      }
      if (sib.length < 2) continue;
      /* 단원평가(타이머·자동채점)는 손대지 않는다 */
      var summ = false, form = false;
      sib.forEach(function (x) {
        if (x.classList.contains('qz-summative')) summ = true;
        if (x.classList.contains('qz-formative')) form = true;
        if (x.classList.contains('quiz-locked')) form = true;   /* 잠긴 심화 문제는 그대로 */
      });
      if (summ || form) continue;
      host.__qzpaged = true;
      out.push({ host: host, cards: sib });
    }
    return out;
  }

  function take(box) {
    css();
    var gs = groupsIn(box);
    gs.forEach(function (g) {
      try { page(g.host, g.cards); } catch (e) {
        g.host.__qzpaged = false;
        if (window.console) console.warn('[v15] 퀴즈 한 문제씩', e);
      }
    });
    return gs.length;
  }

  /* ── renderQuiz 후킹 ────────────────────────────────────────────── */
  var tries = 0;
  function hook() {
    var orig = window.renderQuiz;
    if (typeof orig !== 'function') {
      if (tries++ < 300) { setTimeout(hook, 20); return; }
      /* 끝내 못 잡아도 이미 그려진 퀴즈는 아래 훑기로 바꾼다 */
      sweep();
      return;
    }
    if (orig.__step) return;
    var wrapped = function (el, items, type) {
      var r = orig.apply(this, arguments);
      try {
        if (el && type !== 'summative') {
          el.__qzArgs = { items: items, type: type };
          take(el);
        }
      } catch (e) { if (window.console) console.warn('[v15] 퀴즈 한 문제씩', e); }
      return r;
    };
    wrapped.__step = 1;
    window.renderQuiz = wrapped;
    /* 이미 화면에 있던 퀴즈(후킹 전에 그려진 것)도 같은 모양으로 */
    sweep();
  }

  function sweep() {
    try {
      css();
      var all = document.querySelectorAll('.qz');
      var hosts = [];
      for (var i = 0; i < all.length; i++) {
        var h = all[i].parentElement;
        if (h && hosts.indexOf(h) < 0) hosts.push(h);
      }
      hosts.forEach(function (h) { take(h); });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(hook, 0); });
  } else {
    setTimeout(hook, 0);
  }
})();
