"""한글 마을 — 배움퀘스트에서 열리고, 붓으로 쓰기(바른 획·낙서 가려내기)·입 모양 끌기·조각 맞춰 글자 짓기·이름표 붙이기·
화면 자판·한글 이야기·답 자리 섞임·이어 하기·깨진 저장·나가기가 되는지 (폰 390).
미션: 손 그림만 따라 첫걸음 미션 깨기·축하 창·선물, 목록 개수와 '하러 가기' 자리, 미션마다 '하러 가기', 쓰던 획까지 이어 하기,
목록·축하 단추가 네 화면 크기(390·360·태블릿·가로 폰)에서 화면 안에 있는지.
실행: python tests/test_hangeul.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass   # 창이 닫히며 끊긴 연결
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    def note(name): print("건너뜀", name)
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/hangeul" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        card = pg.evaluate("()=>typeof GMS!=='undefined'?GMS.filter(g=>g.u.includes('hangeul/')).map(g=>gameVN(g)+'|'+g.u):[]")
        ok(f"카드 {card}", card and card[0].endswith("|games/hangeul/index.html")) if card else note("카드 — 아직 배움퀘스트 목록에 안 붙음(공개 때 붙임)")
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/hangeul.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        def enter():
            pg.evaluate("()=>oG('games/hangeul/index.html','한글 마을')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500); return f
        f = enter(); box = pg.locator("#gF").bounding_box(); ox, oy = box["x"], box["y"]
        tap = lambda q: (f.locator(q).first.tap(), pg.wait_for_timeout(350))
        cen = lambda q: (lambda r: (ox + r[0], oy + r[1]))(f.evaluate(f"(e=>{{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})(document.querySelector(`{q}`))"))
        def path(L, n=6):
            pg.mouse.move(*L[0]); pg.mouse.down()
            for a, c in zip(L, L[1:]):
                for i in range(1, n + 1): pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); pg.wait_for_timeout(10)
            pg.mouse.up(); pg.wait_for_timeout(200)
        drag = lambda a, c, n=10: path([a, c], n)
        def hand1(q):   # 손 그림대로: 끌 자리면 끌고 아니면 누른다
            w = f.evaluate("(()=>{const W=__g.MODES.write.g;if(__g.mode!==__g.MODES.write||W.busy||W.demo||__g.Q.isOpen)return null;const r=W.ref[W.free?W.user:W.si];return r?r.s.map(p=>W.screenOf(p[0],p[1])):null})()")
            if w: path([(ox + x, oy + y) for x, y in w])
            elif len(q) > 2: drag((ox + q[0], oy + q[1]), (ox + q[2], oy + q[3]), 8)
            else: pg.mouse.click(ox + q[0], oy + q[1])
        bub = lambda: f.evaluate("document.getElementById('bub').textContent")
        pick = lambda i: tap(f"#sheet [data-a='{i}']")
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','한글 마을')"))
        ok("첫 화면 고를 것은 셋(첫 판 배우기·놀이 고르기·한글 이야기)", f.evaluate("[...document.querySelectorAll('#menu .m [data-m]')].map(b=>b.dataset.m).join()") == "first,pick,story")
        tap("#menu [data-m=pick]"); ok("놀이 고르기를 누르면 다섯 놀이", f.evaluate("['write','sori','jitgi','mal','keys'].every(m=>document.querySelector(`#sheet [data-a=${m}]`))")); tap("#sheet [data-a=x]")
        play = lambda m: (tap("#menu [data-m=pick]"), tap(f"#sheet [data-a={m}]"))
        # 처음 온 사람: '첫 판 배우기'가 첫 자리, 화살표·손이 거기를 가리키고, 손 그림만 눌러도 끝까지 간다
        g0 = f.evaluate("(()=>{const b=document.querySelector('#menu .m [data-m]'),p=__g.gd(),r=b.getBoundingClientRect();return [b.dataset.m,!!p&&p[0]>=r.left&&p[0]<=r.right&&p[1]>=r.top&&p[1]<=r.bottom]})()")
        ok("처음이면 '첫 판 배우기'가 첫 자리이고 손·화살표가 거기를 가리킴", g0 == ['first', True])
        t0 = time.time(); n = 0
        while time.time() - t0 < 70 and not f.evaluate("__g.P.tut==1&&!__g.mode"):
            q = f.evaluate("__g.gd()")
            if q: hand1(q); n += 1; pg.wait_for_timeout(350)
            else: pg.wait_for_timeout(150)
        ok(f"첫 판 배우기를 손 그림만 {n}번 눌러 끝까지 ({time.time() - t0:.0f}초)", f.evaluate("__g.P.tut==1&&!__g.mode"))
        # 미션: 첫 판을 손 그림만 따라 하면 '첫걸음' 세 미션을 깨고 축하 창이 뜸 → 축하 창의 손도 따라 누르면 선물(색동 저고리)
        t1 = time.time()
        while time.time() - t1 < 8 and not f.evaluate("__g.Q.isOpen"): pg.wait_for_timeout(200)
        ok("첫걸음 미션 셋을 깨면 축하 창이 뜸", f.evaluate("__g.Q.isOpen&&!!__g.Q.at()"))
        t1 = time.time(); n = 0
        while time.time() - t1 < 12 and f.evaluate("__g.Q.isOpen"):
            q = f.evaluate("__g.gd()")
            if q: hand1(q); n += 1
            pg.wait_for_timeout(400)
        ok(f"축하 창도 손 그림만 {n}번 눌러 닫힘 → 첫걸음 3개 깸·누리가 색동 저고리를 입음", f.evaluate("!__g.Q.isOpen&&['brush','build','first'].every(i=>__g.Q.done(i))&&__g.Q.k==3&&__g.gift().wear=='saekdong'"))
        ok("다 배운 뒤에는 첫 자리가 '이어서 하기'", f.evaluate("document.querySelector('#menu .m [data-m]').dataset.m") == "go")
        ok("첫 화면 미션 띠에 '미션 3 / 12'", "미션 3 / 12" in f.evaluate("document.querySelector('#menu .qx-s').innerText"))
        tap("#menu .qx-s"); pg.wait_for_timeout(400)
        L = f.evaluate("(()=>{const n=document.querySelectorAll('.qx-l .r.n'),e=document.querySelector('.qx-l .r.n em'),p=__g.gd(),r=e&&e.getBoundingClientRect();return [document.querySelectorAll('.qx-l .r').length,document.querySelectorAll('.qx-l em').length,n[0]&&n[0].dataset.q,!!(e&&p&&p[0]>=r.left&&p[0]<=r.right&&p[1]>=r.top&&p[1]<=r.bottom)]})()")
        ok(f"미션 목록 12개, '하러 가기'는 다음 미션(입 모양) 하나에만, 손이 거기를 가리킴 {L}", L == [12, 1, 'mouth', True])
        tap(".qx-l .r.n em"); pg.wait_for_timeout(900)
        ok("'하러 가기' → 입 모양 판으로 바로", f.evaluate("!!__g.mode&&__g.mode.name=='소리'&&__g.P.cur.m=='sori'&&__g.P.cur.lv==0&&!__g.Q.isOpen"))
        tap("#back"); bad = []
        for mid in f.evaluate("__g.Q.all.map(m=>m.id)"):
            n0 = len(errs); f.evaluate(f"__g.Q.all.find(m=>m.id=='{mid}').go()"); pg.wait_for_timeout(900)
            if len(errs) > n0 or not f.evaluate("!!__g.mode||document.getElementById('sheet').classList.contains('on')"): bad.append(mid)
            f.evaluate("document.getElementById('sheet').classList.remove('on');__g.home()"); pg.wait_for_timeout(200)
        ok(f"미션 12개마다 '하러 가기'가 오류 없이 그 판을 엶 {bad}", not bad)
        ok("맞춤법·띄어쓰기 문제는 국립국어원으로 확인된 것만", f.evaluate("import('./data.js').then(d=>d.SPELL.length==8&&d.SPELL.every(q=>!['왠지','웬','안','않았어요','금세','어떡해','오랜만','맞혔어요','역할'].includes(q[1]))&&!d.SPACE.some(q=>q.a.includes('아버지')))"))
        # 쓰기: 손가락으로 ㄱ 바르게, ㄴ 은 낙서
        play("write"); ok("수준을 처음부터 고름", f.evaluate("document.querySelectorAll('#sheet [data-a]').length") >= 5)
        pg.wait_for_timeout(500); ok("수준 판의 '이것부터'는 줄 안 작은 표, 손이 그 표를 가리키고 화살표는 설명을 가리지 않음", f.evaluate("(()=>{const e=document.querySelector('#sheet .gob'),p=__g.gd(),r=e&&e.getBoundingClientRect();return !!(e&&p&&p[0]>=r.left&&p[0]<=r.right&&p[1]>=r.top&&p[1]<=r.bottom)&&getComputedStyle(document.getElementById('gar')).display=='none'})()"))
        pick(0); pg.wait_for_timeout(1500)
        ok("아이가 위쪽 장면 안에서 이쪽을 보고 섬(머리가 위 막대 아래)", f.evaluate("(()=>{const W=__g.W,r=W.rect,h=W.screen(W.headAt()),c=W.screen(W.headC()),tb=document.getElementById('top').getBoundingClientRect().bottom;return h.y>tb&&c.x>r.x&&c.x<r.x+r.w&&c.y<r.y+r.h})()"))
        W = "__g.MODES.write.g"
        p0 = f.evaluate(f"{W}.screenOf(.5,.5)"); pg.mouse.click(ox + p0[0], oy + p0[1]); pg.wait_for_timeout(2600); ok("판을 톡 누르면 긋는 법만 보여 주고 대신 써 주지 않음", f.evaluate(W + ".si") == 0 and f.evaluate(W + ".user") == 0 and "누른 채" in bub())
        for j in range(f.evaluate(W + ".ref.length")):
            path([(ox + x, oy + y) for x, y in f.evaluate(f"{W}.ref[{j}].s.map(p=>{W}.screenOf(p[0],p[1]))")])
        st = f.evaluate("__g.A.stars('w:ㄱ')"); ok(f"붓으로 ㄱ 쓰기 → 별 {st}", st >= 2)
        pg.wait_for_timeout(2200); s0 = f.evaluate(W + ".si"); p0 = f.evaluate(f"{W}.screenOf(.5,.5)"); c = (ox + p0[0], oy + p0[1])
        path([(c[0] - 60, c[1] - 40), (c[0] + 50, c[1] - 20), (c[0] - 50, c[1] + 10), (c[0] + 60, c[1] + 40), (c[0] - 40, c[1] + 60)], 4)
        ok(f"낙서는 안 받아 줌 ({bub()[:20]})", f.evaluate(W + ".si") == s0 == 0 and f.evaluate(f"{W}.items[{W}.idx]") == "ㄴ")
        # 하던 자리: ㄴ 을 다 쓰고 ㄷ 의 첫 획까지 → 앱에서 다시 열면 ㄷ 첫 획을 쓴 채로 이어짐(깬 미션·선물도 그대로)
        for j in range(f.evaluate(W + ".ref.length")):
            path([(ox + x, oy + y) for x, y in f.evaluate(f"{W}.ref[{j}].s.map(p=>{W}.screenOf(p[0],p[1]))")])
        pg.wait_for_timeout(2400); path([(ox + x, oy + y) for x, y in f.evaluate(f"{W}.ref[0].s.map(p=>{W}.screenOf(p[0],p[1]))")]); pg.wait_for_timeout(500)
        r0 = f.evaluate(f"[{W}.items[{W}.idx],{W}.si]")
        f = enter(); f.wait_for_function("document.querySelector('#menu .m [data-m=go]')?.innerText.trim()", timeout=20000); ok("다시 열면 첫 단추가 '이어서 하기'와 하던 자리", "ㄷ" in f.evaluate("document.querySelector('#menu .m [data-m=go]')?.innerText||''") or "3번째" in f.evaluate("document.querySelector('#menu .m [data-m=go]')?.innerText||''"))
        tap("#menu [data-m=go]"); pg.wait_for_timeout(1500)
        r1 = f.evaluate(f"[__g.mode&&__g.mode.name,{W}.items[{W}.idx],{W}.si,{W}.user]")
        ok(f"쓰던 글자·획이 다시 열어도 그대로 {r0} → {r1}", r0 == ['ㄷ', 1] and r1[:3] == ['쓰기', 'ㄷ', 1] and r1[3] >= 1)
        ok("깬 미션·선물도 다시 열어도 그대로", f.evaluate("__g.Q.k>=3&&__g.Q.done('brush')&&__g.gift().wear=='saekdong'&&/미션 [3-9] \\/ 12/.test(document.querySelector('#menu .qx-s').innerText)"))
        # 소리: ㄱ 혀 뒤쪽을 끌어 올리기
        tap("#back"); play("sori"); pick(0); pg.wait_for_timeout(900); S = "__g.MODES.sori.g"
        a, t = f.evaluate(f"(()=>{{const m={S}.MO[{S}.list[{S}.idx]],M=document.getElementById('sv').getScreenCTM(),q=(x,y)=>{{const p=new DOMPoint(x,y).matrixTransform(M);return [p.x,p.y]}};return [q(...{S}.REST[m.p]),q(...m.to)]}})()")
        drag((ox + a[0], oy + a[1]), (ox + t[0], oy + t[1]), 14); pg.wait_for_timeout(300)
        ok(f"입 모양 끌기 ({bub()[:22]})", "본떴어요" in bub())
        # 글자 이름: 글자를 두 칸에 끌기 → 이름, 그다음 이름 맞히기(보기 셋, 자리 섞임)
        tap("#back"); play("sori"); pick(5); pg.wait_for_timeout(900); L = f.evaluate(S + ".list"); nm, at = [], set()
        ok(f"글자 이름 판: 이름 짓기 일곱 + 맞히기 다섯 {L}", len(L) == 12 and [len(x) for x in L] == [1] * 7 + [2] * 5)
        for i, q in enumerate(L):
            for _ in range(40):
                if f.evaluate(f"{S}.idx") == i and not f.evaluate(f"{S}.busy"): break
                pg.wait_for_timeout(150)
            if len(q) == 1:
                if i == 1: drag(cen("#nt .tile:not(.gone)"), cen("#sw [data-z='1']"), 8)
                else: drag(cen("#nt .tile:not(.gone)"), cen("#sw [data-z='0']"), 8)
                pg.wait_for_timeout(450); drag(cen("#nt .tile:not(.gone)"), cen("#sw [data-z='0']" if i == 1 else "#sw [data-z='1']"), 8); pg.wait_for_timeout(700); nm.append(f.evaluate("document.getElementById('sw').innerText.replace(/\\s/g,'')"))
            else: o = f.evaluate("[...document.querySelectorAll('#sopt button')].map(b=>b.dataset.c)"); at.add(o.index(q[-1])); assert len(set(o)) == 3, o; tap(f"#sopt [data-c='{q[-1]}']")
        ok(f"두 칸에 넣으면 이름이 됨 {nm}", nm == ["니은", "리을", "미음", "비읍", "이응", "지읒", "치읓"]); ok(f"맞히기 정답 자리가 섞임 {sorted(at)}", len(at) > 1); pg.wait_for_timeout(2300); ok("미션 '글자 이름 일곱' 깸", f.evaluate("__g.Q.done('names')"))
        f.wait_for_selector("#sheet.on", timeout=9000); f.evaluate("__g.home()"); pg.wait_for_timeout(500)
        # 글자 짓기: 조각을 끌어 '오이' 짓기 → 평상 위에 오이
        play("jitgi"); pick(0); pg.wait_for_timeout(1000); J = "__g.MODES.jitgi.g"; w = f.evaluate(J + ".word")
        for _ in range(10):
            if f.evaluate(J + ".si") >= len(w): break
            if f.evaluate(J + ".busy"): pg.wait_for_timeout(400); continue
            P, G = f.evaluate(J + ".parts"), f.evaluate(J + ".got")
            need = ([("c", P["c"])] if not G["c"] else []) + [("v", x) for x in P["v"][len(G["v"]):]] + [("j", x) for x in P["j"][len(G["j"]):]]
            if not need: pg.wait_for_timeout(400); continue
            z, x = need[0]; drag(cen(f"#jt [data-p='{x}']:not(.gone)"), cen(f"#jbox [data-z='{z}']"), 8)
        pg.wait_for_timeout(600); ok(f"조각 끌어 '{w}' 짓기 → 평상 위에 생김", w in f.evaluate("__g.W.table.map(q=>q.w)"))
        # 낱말·문장: 이름표를 물건 위로
        tap("#back"); play("mal"); pick(0); pg.wait_for_timeout(1200)
        tw = f.evaluate("document.querySelector('#mt .tag').dataset.w"); o = f.evaluate(f"(q=>[q.x,q.y])(__g.toScreen(__g.W.table.find(q=>q.w=='{tw}').o.position))")
        drag(cen(f"#mt [data-w='{tw}']"), (ox + o[0], oy + o[1]), 8); pg.wait_for_timeout(300); ok(f"이름표 '{tw}' 붙이기", f.evaluate("__g.MODES.mal.g.labs") == 1)
        # 맞춤법: 바른 답 자리가 늘 같은 곳이 아님 (옛 게임의 '답이 다 1번' 고침)
        f.evaluate("__g.start('mal',3,0)"); pg.wait_for_timeout(800); at = []
        for k in range(8):
            q = f.evaluate("__g.MODES.mal.g.list[__g.MODES.mal.g.idx]"); at.append(f.evaluate(f"[...document.querySelectorAll('#mo [data-w]')].findIndex(e=>e.dataset.w=='{q[1]}')"))
            tap(f"#mo [data-w='{q[1]}']"); pg.wait_for_timeout(300); tap("#mo [data-n]")
        ok(f"답 자리 섞임 {at}", len(set(at)) > 1 and -1 not in at)
        ok("맞춤법 끝 판", "맞춤법" in f.evaluate("document.querySelector('#sheet.on h2')?.textContent||''")); pick("l"); pick("x")
        # 자판: 화면 자판을 눌러 첫 낱말
        play("keys"); pick(1); pg.wait_for_timeout(900); K = "__g.MODES.keys.g"; i0 = f.evaluate(K + ".idx")
        for _ in range(20):
            if f.evaluate(K + ".idx") != i0 or f.evaluate(K + ".busy"): break
            k, sh = f.evaluate(K + ".want")
            if sh: tap("#kb [data-c='Shift']")
            tap(f"#kb [data-c='{k}']")
        ok("화면 자판으로 낱말 치기", f.evaluate(K + ".busy") or f.evaluate(K + ".idx") != i0)
        # 한글 이야기: 스물여덟 자 깨우기
        tap("#back"); tap("#menu [data-m=story]"); pg.wait_for_timeout(300)
        if f.evaluate("document.getElementById('sheet').classList.contains('on')"): pick(0)
        pg.wait_for_timeout(700); tap("#ynx"); pg.wait_for_timeout(500)
        for x, y in f.evaluate("[...document.querySelectorAll('#yx [data-c]')].map(e=>(r=>[r.x+r.width/2,r.y+r.height/2])(e.getBoundingClientRect()))"): pg.mouse.click(ox + x, oy + y); pg.wait_for_timeout(40)
        ok("스물여덟 자 깨우기", "스물여덟" in f.evaluate("document.getElementById('yc').textContent"))
        # 이어 하기·다시 열기·깨진 저장
        tap("#back"); ok("나가면 이어서 단추", f.evaluate("document.querySelector('#menu [data-m=go]')!=null"))
        f = enter(); ok("다시 열어도 이어서 단추", f.evaluate("document.querySelector('#menu [data-m=go]')!=null")); tap("#menu [data-m=go]"); pg.wait_for_timeout(900)
        ok("이어서 → 하던 놀이", f.evaluate("__g.mode&&__g.mode.name") == "한글 이야기")
        ok(f"만든 물건이 남아 있음 ({w})", w in f.evaluate("__g.P.made") and w in f.evaluate("__g.W.table.map(q=>q.w)"))
        f.evaluate("localStorage.setItem('hangeulVillage','{깨진 저장')"); f = enter(); ok("깨진 저장이어도 열림", f.evaluate("!document.getElementById('menu').classList.contains('off')"))
        f.evaluate("localStorage.setItem('hangeulVillage',JSON.stringify({v:1,cur:{m:'keys',lv:9,i:3},made:5,st:'x'}))"); f = enter(); tap("#menu [data-m=go]"); pg.wait_for_timeout(700)
        ok("틀린 이어 하기 자리는 수준 고르기로", f.evaluate("document.getElementById('sheet').classList.contains('on')")); pick("x")
        bk = pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('hangeulVillage'):document.documentElement.innerHTML.includes(\"'hangeulVillage'\")")
        ok("백업에 들어감", bk) if card else note("백업 목록 — 카드와 함께 붙임")
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "hangeul_test.png"))
        tap("#exit"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/hangeul/.test(e.src)}"))
        # 목록·축하 단추가 화면 크기마다 화면 안에 있고 누를 만한 크기
        vis = "(s=>{const e=document.querySelector(s);if(!e)return 0;const r=e.getBoundingClientRect();return r.width>=44&&r.height>=40&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})"
        for w_, h_ in [(390, 844), (360, 640), (800, 1180), (844, 390)]:
            q = b.new_context(viewport={"width": w_, "height": h_}, has_touch=True).new_page(); q.on("pageerror", lambda e: errs.append(str(e)[:160]))
            q.goto(base + "games/hangeul/index.html?t=1"); q.wait_for_function("window.__ok", timeout=40000); q.wait_for_timeout(700)
            q.evaluate("()=>{__g.Q.grant(['brush','build','first','mouth','name']);__g.Q.open()}"); q.wait_for_timeout(500)
            a1 = q.evaluate(f"()=>[{vis}('.qx-l .r.n em'),{vis}('.qx-l .x')]")
            q.evaluate("()=>{__g.Q.shut();__g.Q.party(1)}"); q.wait_for_timeout(1800); a2 = q.evaluate(f"()=>{vis}('.qx-c .ok')")
            ok(f"{w_}x{h_}: 목록의 '하러 가기'·닫기 {a1}, 축하 단추 {a2} 가 화면 안", a1 == [True, True] and a2 is True); q.context.close()
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
