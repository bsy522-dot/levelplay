"""피아노 — 게임 주소를 바로 열어, 손가락(터치)으로 건반을 눌러 노래·배우기·악보 놀이·마음대로 치기·들여다보기·이어 하기·망가진 저장·미션·하던 자리 저장·우리 노래·옛판 기록 이어받기·소리 기억 놀이가 되는지 (폰 390, 가로 844 외).
실행: python tests/test_piano.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, io, json, math, os, random, re, socketserver, statistics, sys, threading, time
from types import SimpleNamespace
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"   # 시험 브라우저를 둘까지만 여는 자리표(있을 때만)

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    # 파일만 보고 하는 검사: 바깥 주소·이모지 없음, 카드 그림 크기
    src = "".join(open(os.path.join(ROOT, "games/piano", f), encoding="utf-8").read() for f in os.listdir(os.path.join(ROOT, "games/piano")) if f.endswith((".js", ".html")))
    ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
    ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))   # 악보 기호 ♭♮♯(2669~266F)는 글자라 뺀다
    try:
        from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/piano.jpg")).size == (640, 400))
    except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/piano.jpg")))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate   # 켜 둔 시험 창 하나를 나눠 쓴다(chromium.launch 가 거기에 붙음)
    part = os.environ.get("PART", "a b1 b2 c d1 d2 d3 e f z")   # f: 우리 노래(건반·글로 넣기·고치기·저장·치기·파일)·옛판 기록 이어받기·소리 기억 놀이, a: 놀이마다 기능 시험, b: 손 그림 자리만 톡톡 눌러 끝까지, c: 미션과 하던 자리 저장, d: 손맛(손가락 원·건반 폭·미끄러지기·열 손가락·밝기), e: 합격한 새 배치(치수·칸 수·녹음·맞힌 순간·악보 구간) (각각 3분 안쪽)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
        errs = []
        def page(w, h, q="t=1", init=None):
            c = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "404" not in m.text else None)
            if init: pg.add_init_script(init)
            pg.goto(base + "games/piano/index.html?" + q); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700)
            cdp = c.new_cdp_session(pg); act = {}; down = [0]
            def touch():   # 지금 닿아 있는 손가락 전부를 보낸다. 다 뗀 뒤에는 또 떼지 않는다
                if not act and not down[0]: return
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart" if act else "touchEnd", "touchPoints": [{"x": x, "y": y, "id": i, "radiusX": 30, "radiusY": 30} for i, (x, y) in act.items()]}); down[0] = bool(act)
            def tapxy(x, y): act[99] = (x, y); touch(); pg.wait_for_timeout(60); act.pop(99); touch(); pg.wait_for_timeout(120)
            def tap(sel): r = pg.locator(sel).first.bounding_box(); tapxy(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
            def see(m):   # 화면 밖 건반이면 위 작은 건반 지도를 눌러 그쪽으로 옮긴다(사람이 하는 대로)
                if not pg.evaluate(f"__g.keyOn({m})"): q = pg.evaluate(f"__g.mm({m})"); tapxy(q["x"], q["y"]); pg.wait_for_timeout(250)
            def key(m, hold=90): see(m); q = pg.evaluate(f"__g.keyPt({m})"); act[7] = (q["x"], q["y"]); touch(); pg.wait_for_timeout(hold); act.pop(7); touch(); pg.wait_for_timeout(40)
            def play(limit=120):   # 음표가 금빛 줄에 닿을 때 그 건반을 손가락으로 누른다(화음이면 손가락 여러 개)
                t0 = time.time(); held = {}; done = set(); n = 0
                while time.time() - t0 < limit and pg.evaluate("__g.PL.on && !__g.PL.done"):
                    now = time.time()
                    for i, tu in list(held.items()):
                        if now >= tu: held.pop(i); act.pop(i, None); touch()
                    g = [d for d in pg.evaluate("__g.due(40).filter(n=>__g.keyOn(n.m))") if d["ms"] <= 6 and d["i"] not in done]   # 화면에 보이는 건반만(나머지는 건반이 옮겨 온 뒤에)
                    for d in g: done.add(d["i"]); n += 1; act[n] = (d["x"], d["y"]); held[n] = now + .09
                    if g: touch()
                for i in held: act.pop(i, None)
                touch(); pg.wait_for_timeout(1000)
            return pg, SimpleNamespace(tap=tap, tapxy=tapxy, key=key, see=see, play=play, act=act, touch=touch, cdp=cdp)
        if "a" in part.split():   # 놀이마다 기능 시험
            pg, T = page(390, 844)
            ok("첫 화면 글꼴", pg.evaluate("document.fonts.check('900 20px BB','피아노')"))
            mb = pg.evaluate("[...document.querySelectorAll('#menu .m button')].map(b=>{const r=b.getBoundingClientRect();return [b.innerText.split('\\n')[0],Math.round(r.left),Math.round(r.width)]})")
            ok(f"첫 화면 고를 것 셋, 한 줄에 하나 {mb}", len(mb) == 3 and len({x[1] for x in mb}) == 1 and all(x[2] > 300 for x in mb))
            ok("나가기 단추", pg.locator("#exit").is_visible())
            bad = pg.evaluate("import('./songs.js').then(m=>m.SONGS.map(s=>[s.id,m.check(s)]).filter(x=>x[1].length))")
            ok(f"노래 20곡 마디마다 박자 수가 맞음 {bad[:2]}", pg.evaluate("__g.SONGS.length") == 20 and not bad)
            # 노래 치기: 기다려 주기 — 누르기 전엔 음표가 줄에서 멈춘다
            T.tap('#menu .m button:has-text("노래 치기")'); pg.wait_for_timeout(400); T.tap('#list .sc button[data-id="star"]'); pg.wait_for_timeout(400)
            T.tap('#sh button[data-k="R"]'); T.tap('#sm button[data-k="wait"]'); T.tap("#go"); pg.wait_for_timeout(3500)
            s = pg.evaluate("__g.state()"); ok(f"기다려 주기: 안 누르면 첫 음에서 멈춤 (blocked {s['blocked']})", s["blocked"] == 1 and abs(s["pos"] - s["gate"]) < .05)
            gap = pg.evaluate("(()=>{const P=__g.PL,ppb=__g.LN.ppb,last={};let mn=1e9;for(const n of P.ns){if(!n.my)continue;const p=last[n.m];if(p){const gh=Math.min(26,Math.max(Math.min(6,ppb*p.d*.6),ppb*Math.min(p.d,1)*.7));mn=Math.min(mn,(n.t-p.t)*ppb-gh)}last[n.m]=n}return mn})()")
            ok(f"같은 음이 이어져도 음표 사이가 {gap:.0f}px 떨어짐", gap >= 8)
            T.play(); st = pg.evaluate("__g.PL.st"); fin = pg.evaluate("__g.PL.fin")
            ok(f"작은 별 끝까지 {st['hit']}/{st['total']} 별 {fin and fin['stars']}", st["hit"] == st["total"] == 42 and fin and fin["stars"] == 3)
            ok("기록 저장 안 함(시험 모드)", pg.evaluate("localStorage.getItem('pianoHouse')") is None)
            T.tap("#r1"); pg.wait_for_timeout(400)
            # 노래 빠르기와 음표 떨어지는 빠르기는 따로
            T.tap('#list .sc button[data-id="london"]'); pg.wait_for_timeout(400); T.tap('#sm button[data-k="real"]'); T.tap("#go"); pg.wait_for_timeout(600)
            r0, p0 = pg.evaluate("[__g.PL.rate, __g.LN.ppb]"); pg.evaluate("__g.A.D.opt.fall = 5"); pg.wait_for_timeout(300); r1, p1 = pg.evaluate("[__g.PL.rate, __g.LN.ppb]")
            ok(f"음표 빠르기만 바뀌고 노래 빠르기는 그대로 (rate {r0:.2f}->{r1:.2f}, 칸 {p0:.0f}->{p1:.0f})", abs(r0 - r1) < 1e-6 and p1 < p0 * .75)
            pg.evaluate("__g.A.D.opt.fall = 3"); T.play(); st = pg.evaluate("__g.PL.st"); o = st["offs"]
            ok(f"제 빠르기 런던 다리 {st['hit']}/{st['total']}, 평균 {statistics.mean(o)*1000:.0f}ms 최대 {max(abs(x) for x in o)*1000:.0f}ms", st["hit"] == st["total"] and abs(statistics.mean(o)) < .08 and max(abs(x) for x in o) < .15)
            T.tap("#r1"); pg.wait_for_timeout(300); T.tap("#lb"); pg.wait_for_timeout(400)
            # 처음 배우기 1과: 손가락 번호
            T.tap('#menu .m button:has-text("처음 배우기")'); pg.wait_for_timeout(400); T.tap("#list .sc button"); pg.wait_for_timeout(500)
            for _ in range(10):   # 컴퓨터가 바쁠 때도: 건반 누르기 단계가 될 때까지 '다음'
                s = pg.evaluate("__g.state().sub")
                if s and s.get("need"): break
                if pg.evaluate("!!document.getElementById('nx')"): T.tap("#nx")
                pg.wait_for_timeout(500)
            T.key(62)
            try: pg.wait_for_function("document.getElementById('toast').innerText.includes('왼쪽')", timeout=2500); tw = True
            except Exception: tw = False
            ok("틀리면 방향을 알려 줌", tw)
            for _ in range(8):
                s = pg.evaluate("__g.state().sub")
                if pg.evaluate("document.getElementById('modal').classList.contains('on')"): break
                if s["need"] and s["got"] < len(s["need"]): T.key(s["need"][s["got"]]); pg.wait_for_timeout(900)
            ok("손가락 번호 배우기 끝", pg.evaluate("!!__g.A.D.learn.fing"))
            T.tap("#l1"); pg.wait_for_timeout(300); T.tap("#lb"); pg.wait_for_timeout(300)
            # 귀·악보 놀이: 악보 읽기 한 문제
            T.tap('#menu .m button:has-text("더 해 보기")'); pg.wait_for_timeout(400); T.tap('#list .sc button[data-k="quiz"]'); pg.wait_for_timeout(400); T.tap("#list .sc button"); pg.wait_for_timeout(600)
            a = pg.evaluate("__g.state().sub.ans"); T.key(a); pg.wait_for_timeout(1300); ok("악보 보고 건반 찾기 맞힘", pg.evaluate("__g.state().sub.q") == 1)
            T.tap("#home"); pg.wait_for_timeout(300); T.tap("#lb"); pg.wait_for_timeout(300); ok("놀이에서 뒤로 두 번 = 더 해 보기 목록", pg.evaluate("__g.state().mode") == "more")
            # 마음대로 치기: 손가락 셋으로 화음
            T.tap('#list .sc button[data-k="free"]'); pg.wait_for_timeout(1800)   # 건반이 제자리로 움직이는 동안 기다림
            for i, m in enumerate((60, 64, 67)): q = pg.evaluate(f"__g.keyPt({m})"); T.act[30 + i] = (q["x"], q["y"])
            T.touch(); pg.wait_for_timeout(300); cn = pg.inner_text("#chord b").strip(); ok(f"세 손가락 화음 이름 C ({cn}, 눌린 건반 {pg.evaluate('[...__g.A.held.keys()]')})", cn == "C")
            for i in range(3): T.act.pop(30 + i)
            T.touch(); pg.wait_for_timeout(200)
            for ch in ((65, 69, 72), (67, 71, 74)):   # F·G 화음도 짚으면 '화음 세 가지' 미션
                if not all(pg.evaluate(f"__g.keyOn({m})") for m in ch): q = pg.evaluate(f"__g.mm({ch[1]})"); T.tapxy(q["x"], q["y"]); pg.wait_for_timeout(250)   # 건반이 커서 화음이 다 안 보이면 지도를 눌러 가운데로
                for i, m in enumerate(ch): q = pg.evaluate(f"__g.keyPt({m})"); T.act[30 + i] = (q["x"], q["y"])
                T.touch(); pg.wait_for_timeout(300)
                for i in range(3): T.act.pop(30 + i)
                T.touch(); pg.wait_for_timeout(200)
            ok(f"화음 C·F·G 를 짚으면 미션 '화음 세 가지 짚기' 깸 ({pg.evaluate('__g.A.D.chd')})", pg.evaluate("__g.Q.done('chord')"))
            T.tap("#home"); pg.wait_for_timeout(300); ok("마음대로 치기에서 뒤로 = 더 해 보기 목록", pg.evaluate("__g.state().mode") == "more")
            # 피아노 속 들여다보기
            T.tap('#list .sc button[data-k="inside"]'); pg.wait_for_timeout(1500); T.tap("#in"); pg.wait_for_timeout(500); ok("들여다보기 다음 장", pg.evaluate("__g.state().sub.card") == 1)
            pg.context.close()
            # 망가진 저장이어도 열리고, 이어 하기가 남는다
            pg, T = page(844, 390, "t=1&keep=1", "localStorage.getItem('pianoX')||(localStorage.setItem('pianoX','1'),localStorage.setItem('pianoHouse','{망가진'))")
            ok("망가진 저장이어도 열림", pg.evaluate("__g.A.D.v") == 1)
            # 노래 중 언제든 뒤로 = 노래 목록의 보던 칸·보던 자리 (치는 중, 먼저 듣기 중)
            T.tap('#menu .m button:has-text("노래 치기")'); pg.wait_for_timeout(400); T.tap('#list .tabs button[data-l="3"]'); pg.wait_for_timeout(300)
            pg.evaluate("(()=>{const s=document.querySelector('#list .sc');s.scrollTop=s.scrollHeight})()"); pg.wait_for_timeout(300)
            sid = pg.evaluate("[...document.querySelectorAll('#list .sc button[data-id]')].pop().dataset.id"); y0 = pg.evaluate("document.querySelector('#list .sc').scrollTop")
            BK = f"[__g.state().mode, document.querySelector('#list .tabs button.on').dataset.l, Math.round(document.querySelector('#list .sc button[data-id=\\'{sid}\\']').getBoundingClientRect().top)]"
            a0 = pg.evaluate(BK)
            for how in ("go", "ls"):
                T.tap(f'#list .sc button[data-id="{sid}"]'); pg.wait_for_timeout(400); T.tap("#" + how); pg.wait_for_timeout(2500); T.tap("#home"); pg.wait_for_timeout(500)
                b3 = pg.evaluate(BK); ok(f"노래 {'치는' if how == 'go' else '먼저 듣는'} 중 뒤로 = 노래 목록 그 자리 {b3} (전 {a0})", b3[0] == "songs" and b3[1] == "3" and abs(b3[2] - a0[2]) < 3 and y0 > 20)
            T.tap("#lb"); pg.wait_for_timeout(300)
            pg.evaluate("__g.go('play',{id:'minuet',hands:'B',mode:'wait'})"); pg.wait_for_timeout(1500); T.tap("#home"); pg.wait_for_timeout(500); T.tap("#lb"); pg.wait_for_timeout(500)   # 뒤로 = 노래 목록, 한 번 더 = 첫 화면
            ok("가로 화면 이어 하기 단추", pg.evaluate("__g.state().mode") == "menu" and "미뉴에트" in pg.inner_text("#menu .m"))
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(500)
            ok("다시 열어도 이어 하기", "미뉴에트" in pg.inner_text("#menu .m"))
            c = pg.evaluate("__g.count()"); ok(f"물체 수 정상 {c['scene']}", c["scene"] < 1500)
            e0 = pg.evaluate("__g.envId()"); pg.evaluate("__g.lose()"); pg.wait_for_timeout(1800)
            f0 = pg.evaluate("__g.count().fr"); pg.wait_for_timeout(500)
            ok("화면이 꺼졌다 되살아나면 주변 빛을 다시 굽고 계속 그림", pg.evaluate("__g.envId()") != e0 and not pg.evaluate("__g.lost()") and pg.evaluate("__g.count().fr") != f0)
            pg.context.close()
        if "c" in part.split():   # 미션과 하던 자리 저장: 손 그림만 따라 첫 미션, 노래·배우기·놀이 중간에 나갔다 다시 열면 그 자리부터
            pg, T = page(390, 844, "t=1&keep=1")
            HAND = "(()=>{const f=document.getElementById('finger');return f.classList.contains('on')?[parseFloat(f.style.left),parseFloat(f.style.top)]:null})()"
            t0 = time.time(); n = 0
            while time.time() - t0 < 60 and not pg.evaluate("__g.Q.done('fing')"):
                h = pg.evaluate(HAND)
                if h: T.tapxy(*h); n += 1
                pg.wait_for_timeout(120)
            ok(f"손 그림만 {n}번 따라 눌러 첫 미션 '손가락에 번호 붙이기'를 깸 ({time.time() - t0:.0f}초)", pg.evaluate("__g.Q.done('fing')"))
            if pg.evaluate("!!document.querySelector('#modal.on #l1')"): T.tap("#l1"); pg.wait_for_timeout(300)
            # 노래 중간에 나가기: 런던 다리 두 손으로 몇 마디
            pg.evaluate("__g.go('play',{id:'london',hands:'B',mode:'wait'})"); pg.wait_for_timeout(800); T.play(limit=7)
            sv = pg.evaluate("__g.A.D.last"); T.tap("#home"); pg.wait_for_timeout(400); T.tap("#lb"); pg.wait_for_timeout(400)
            ok(f"노래 중간: 마디마다 저장 (마디 {sv['bar'] + 1}, 맞힌 음 {sv['st'] and sv['st']['hit']})", sv["bar"] >= 2 and sv["st"]["hit"] > 0)
            # 배우기 중간에 나가기: 도 찾기 두 걸음
            pg.evaluate("__g.go('learn',1)"); pg.wait_for_timeout(600)
            for _ in range(30):
                if pg.evaluate("__g.state().sub.step") >= 2: break
                h = pg.evaluate(HAND); h and T.tapxy(*h); pg.wait_for_timeout(250)
            ls = pg.evaluate("__g.A.D.lstep"); T.tap("#home"); pg.wait_for_timeout(300); T.tap("#lb"); pg.wait_for_timeout(300)
            ok(f"배우기 중간: 걸음마다 저장 {ls}", ls and ls["i"] == 1 and ls["si"] == 2)
            # 놀이 중간에 나가기: 악보 읽기 두 문제
            pg.evaluate("__g.go('quiz','r1')"); pg.wait_for_timeout(600)
            for _ in range(2): T.key(pg.evaluate("__g.state().sub.ans")); pg.wait_for_timeout(1300)
            qz = pg.evaluate("__g.A.D.qz"); pg.evaluate("__g.go('menu')"); pg.wait_for_timeout(300)
            ok(f"놀이 중간: 문제마다 저장 {qz}", qz and qz["id"] == "r1" and qz["qi"] == 2 and qz["ok"] == 2)
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700)
            m3 = pg.evaluate("[...document.querySelectorAll('#menu .m button')].map(b=>b.innerText.replace(/\\s+/g,' '))"); sp = pg.inner_text("#msn")
            ok(f"다시 열어도 미션이 남음 ({sp.split(chr(10))[0]})", pg.evaluate("__g.Q.done('fing')") and "1 / 11" in sp)
            ok(f"다시 열면 첫 화면 단추가 '이어서 하기: 어디' {m3}", "걸음부터" in m3[0] and "마디부터" in m3[1] and "문제부터" in m3[2] and pg.evaluate("document.querySelector('#menu .m button.g')") == pg.evaluate("__g.A.mb.more"))
            T.tap('#menu .m button:nth-child(1)'); pg.wait_for_timeout(400); ok("이어서 할까요? 물어봄", "이어서 할까요" in pg.inner_text("#modal"))
            T.tap("#o2"); pg.wait_for_timeout(900); s2 = pg.evaluate("__g.state().sub")
            ok(f"배우기는 그 걸음부터 (소개 다시 안 함) {s2['lesson']} {s2['step'] + 1}걸음", s2["lesson"] == "do" and s2["step"] == 2)
            pg.evaluate("__g.go('menu')"); pg.wait_for_timeout(300); T.tap('#menu .m button:nth-child(3)'); pg.wait_for_timeout(400); T.tap("#o2"); pg.wait_for_timeout(900); s2 = pg.evaluate("__g.state().sub")
            ok(f"놀이는 그 문제부터 {s2['game']} {s2['q'] + 1}번, 맞힘 {s2['ok']}", s2["game"] == "r1" and s2["q"] == 2 and s2["ok"] == 2)
            for _ in range(8): T.key(pg.evaluate("__g.state().sub.ans")); pg.wait_for_timeout(1250)
            ok(f"이어서 푼 놀이도 열 문제 끝, 미션 '악보 보고 맞히기' 깸 (맞힘 {pg.evaluate('__g.A.D.quiz.r1')})", pg.evaluate("__g.Q.done('read') && !__g.A.D.qz"))
            if pg.evaluate("!!document.querySelector('#modal.on #q1')"): T.tap("#q1"); pg.wait_for_timeout(300)
            pg.evaluate("__g.go('menu')"); pg.wait_for_timeout(300); T.tap('#menu .m button:nth-child(2)'); pg.wait_for_timeout(400); T.tap("#o2"); pg.wait_for_timeout(600)
            r0 = pg.evaluate("[__g.PL.s.id, __g.PL.from, __g.PL.st.hit, __g.PL.mine.filter(n=>n.st).length]")
            ok(f"노래는 그 마디부터, 맞힌 수도 그대로 {r0}", r0[0] == "london" and r0[1] == sv["bar"] and r0[2] == sv["st"]["hit"])
            T.play(limit=60); st = pg.evaluate("__g.PL.st"); fin = pg.evaluate("__g.PL.fin")
            ok(f"이어서 끝까지: {st['hit']}/{st['total']} 별 {fin and fin['stars']}, 두 손 미션 깸, 저장 자리 지움", fin and st["hit"] == st["total"] and pg.evaluate("__g.Q.done('two') && __g.A.D.last.bar == 0"))
            pg.context.close()
            # 미션마다 '하러 가기'가 그 자리로 바로 감
            pg, T = page(390, 844)
            want = {"fing": "learn:fing", "doc": "learn:do", "rh5": "learn:rh5", "two": "play:star:B", "read": "quiz:r1", "ear": "quiz:e1", "chord": "free", "fam": "songs", "real": "play:london:real", "lh": "play:brahms:L", "concert": "play:mountain:B"}
            got = {}
            for m in pg.evaluate("__g.Q.all.map(m=>m.id)"):
                pg.evaluate("__g.go('menu'), __g.Q.open()"); pg.wait_for_timeout(200)
                pg.evaluate(f"document.querySelector('.qx-l [data-q=\"{m}\"]').click()"); pg.wait_for_timeout(700)
                got[m] = pg.evaluate("(()=>{const s=__g.state(),u=s.sub||{};return s.mode=='learn'?'learn:'+u.lesson:s.mode=='quiz'?'quiz:'+u.game:s.mode=='play'?['play',__g.PL.s.id,__g.PL.mode=='real'?'real':__g.PL.hands].join(':'):s.mode})()")
            bad = {k: v for k, v in got.items() if want.get(k) != v}
            ok(f"미션 {len(got)}개 모두 '하러 가기'가 그 자리로 감 {bad}", len(got) == 11 and not bad)
            pg.context.close()
            # 네 화면 크기: 미션 띠·목록('하러 가기')·축하 단추가 화면 안
            IN = "(s)=>{const e=document.querySelector(s);if(!e)return 0;const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}"
            for (w, h) in ((390, 844), (360, 640), (800, 1180), (844, 390)):
                pg, T = page(w, h)
                a = [pg.evaluate(IN, "#msn .qx-s")] + [pg.evaluate(IN, f"#menu .m button:nth-child({i})") for i in (1, 2, 3)]
                pg.evaluate("__g.Q.open()"); pg.wait_for_timeout(400); hd = pg.inner_text(".qx-l h2"); a.append(pg.evaluate(IN, ".qx-l .r.n em")); em = pg.inner_text(".qx-l .r.n em")
                pg.evaluate("__g.Q.shut(), __g.Q.party(0)"); pg.wait_for_timeout(2000); a.append(pg.evaluate(IN, ".qx-c .ok"))
                hn = pg.evaluate("(()=>{const b=document.querySelector('.qx-c .ok').getBoundingClientRect(),f=document.getElementById('finger'),x=parseFloat(f.style.left),y=parseFloat(f.style.top);return f.classList.contains('on')&&b.left<=x&&x<=b.right&&b.top<=y&&y<=b.bottom})()")
                ok(f"{w}x{h} 미션 띠·첫 화면 단추·목록 '{em}'·축하 단추가 화면 안 {a}, 목록 '{hd}', 축하 단추에 손 그림 {hn}", all(a) and hd == "미션 0 / 11" and em == "하러 가기" and hn)
                if (w, h) == (390, 844):
                    pg.evaluate("document.querySelector('.qx-c .ok').click(), __g.Q.grant(__g.Q.all.map(m=>m.id)), __g.gifts()"); pg.wait_for_timeout(300); gs = pg.evaluate("__g.giftState()")
                    ok(f"선물 셋이 무대에 생김 {gs}", gs["white"] > "e" and gs["box"] and gs["stage"])
                pg.context.close()
        for bp in [x for x in ("b1", "b2") if x in part.split()]:   # 글을 못 읽는 아이처럼 손 그림 자리만 톡톡: b1 = 첫 화면에서 1~5과, b2 = 6~10과와 첫 노래 '작은 별'
            if bp == "b1": pg, T = page(390, 844)
            else: pg, T = page(390, 844, "t=1&keep=1", "localStorage.setItem('pianoHouse',JSON.stringify({v:1,learn:{fing:1,do:1,rh5:1,lh5:1,hilo:1}}))")
            HAND = "(()=>{const f=document.getElementById('finger');return f.classList.contains('on')?[parseFloat(f.style.left),parseFloat(f.style.top)]:null})()"
            a0 = pg.evaluate("(()=>{const r=__g.A.mb.learn.getBoundingClientRect(),f=document.getElementById('finger'),x=parseFloat(f.style.left),y=parseFloat(f.style.top);return [document.querySelector('#aim b').textContent,document.getElementById('aim').className,r.left<=x&&x<=r.right&&r.top<=y&&y<=r.bottom]})()")
            ok(f"{bp} 첫 화면 화살표가 '처음 배우기'를 가리킴 ({a0[0]})", a0[2] and "on" in a0[1])
            ST = "(()=>{const f=document.getElementById('finger');return [__g.state().mode, Object.keys(__g.A.D.learn).length, __g.PL.s && __g.PL.s.id, __g.PL.done, f.classList.contains('on')?[parseFloat(f.style.left),parseFloat(f.style.top)]:null]})()"
            t0 = time.time(); lt = t0; n = 0; learned = 0 if bp == "b1" else 5; took = []; end = None; cover = set(); party = 0
            OV = "(()=>{const a=document.getElementById('aim');if(!a.classList.contains('on'))return 0;const R=[a.querySelector('b').getBoundingClientRect()],sv=a.querySelector('svg');if(getComputedStyle(sv).display!='none')R.push(sv.getBoundingClientRect());const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),rg=document.createRange();for(let n;n=w.nextNode();){const p=n.parentElement;if(!n.data.trim()||!p||p.closest('#aim,#finger,script,style'))continue;rg.selectNodeContents(n);for(const r of rg.getClientRects()){if(r.width<1)continue;const t=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(!t||!(t==p||p.contains(t)||t.contains(p)))continue;for(const q of R)if(q.left<r.right-1&&q.right>r.left+1&&q.top<r.bottom-1&&q.bottom>r.top+1)return n.data.trim().slice(0,16)}}return 0})()"
            while time.time() - t0 < 170:
                st = pg.evaluate(ST)
                if os.environ.get("SEE") and int(time.time() - t0) % 5 == 0: print(round(time.time() - t0, 1), st, pg.evaluate("[__g.PL.pos, __g.PL.gate, __g.PL.blocked, document.querySelector('#aim b').textContent]"), flush=True)
                if st[1] != learned: learned = st[1]; took.append(round(time.time() - lt)); lt = time.time()
                if bp == "b1" and learned >= 5: end = 1; break
                if st[0] == "play" and st[2] == "star" and st[3]: end = 1; took.append(round(time.time() - lt)); break
                if n % 5 == 0:
                    v = pg.evaluate(OV)
                    if v: cover.add(v)
                if pg.evaluate("!!document.querySelector('.qx-c.on')"): party += 1   # 미션 축하 화면이 떠 있는 동안
                if st[4]: T.tapxy(*st[4]); n += 1; pg.wait_for_timeout(60)
                else: pg.wait_for_timeout(60)
            pg.wait_for_timeout(1500); fin = pg.evaluate("__g.PL.fin")
            ok(f"{bp} 손 그림 자리만 {n}번 톡: 처음 배우기 {learned}/10과" + ("" if bp == "b1" else f", 첫 노래 작은 별 끝(별 {fin and fin['stars']})") + f" {time.time() - t0:.0f}초, 과마다 {took}초", end and (bp == "b1" or fin))
            ok(f"{bp} 한 과가 60초를 넘지 않음", all(x <= 60 for x in took))
            ok(f"{bp} 이름표·화살표가 글을 가리지 않음 {sorted(cover)[:4]}", not cover)
            if bp == "b1":
                q = pg.evaluate("[__g.Q.done('fing'),__g.Q.done('doc'),__g.Q.done('rh5'),__g.Q.has(0),__g.giftState().white,!!document.querySelector('.qx-c.on')]")
                ok(f"b1 손 그림만 따라 첫걸음 미션 셋을 깨고, 축하 화면의 단추도 손 그림을 따라 눌러 닫음, 하얀 피아노 선물 {q} (축하 화면을 본 횟수 {party})", q[:4] == [True] * 4 and q[4] > "e" and not q[5] and party > 0)
            if bp == "b2":
                r = pg.evaluate("(()=>{const b=document.querySelector('#modal .bt.g'),f=document.getElementById('finger');if(!b)return 'no button';const r=b.getBoundingClientRect(),x=parseFloat(f.style.left),y=parseFloat(f.style.top);return f.classList.contains('on')&&r.left<=x&&x<=r.right&&r.top<=y&&y<=r.bottom||[b.textContent,x,y,r.left,r.right,r.top,r.bottom,f.className]})()")
                ok(f"노래가 끝나면 다음 단추를 가리킴 {r}", r is True)
            pg.context.close()
        # ---------- 손맛: 손가락은 지름 60px 원이고 건반 가운데에서 최대 24px 빗나간다 ----------
        RNG = random.Random(27)
        class Acc:   # n: 누른 수, ok: 뜻대로 울린 수, raw: 원 없이 닿은 점 하나로만 골랐다면 맞았을 수
            def __init__(s): s.n = s.ok = s.raw = 0
            def pct(s): return 100 * s.ok / max(1, s.n)
            def rpct(s): return 100 * s.raw / max(1, s.n)
        def fpress(pg, T, ms, acc, hold=90):   # 음마다 손가락 하나씩 동시에(화음이면 여러 개)
            W, H = pg.evaluate("[innerWidth, innerHeight]"); pts = []
            for m in ms:
                q = pg.evaluate(f"__g.keyPt({m})"); a = RNG.random() * 2 * math.pi; r = 24 * math.sqrt(RNG.random())
                pts.append((min(W - 1, max(1, q["x"] + r * math.cos(a))), min(H - 1, max(1, q["y"] + r * math.sin(a)))))
            raw = pg.evaluate(f"{json.dumps(pts)}.map(([x,y])=>{{const k=__g.pick(x,y);return k?k.m:null}})"); n0 = pg.evaluate("(__g.A.log||[]).length")
            for i, xy in enumerate(pts): T.act[60 + i] = xy
            T.touch(); pg.wait_for_timeout(hold); got = [e[0] for e in pg.evaluate(f"(__g.A.log||[]).slice({n0})")]
            for i in range(len(pts)): T.act.pop(60 + i, None)
            T.touch(); pg.wait_for_timeout(25)
            acc.n += len(ms); acc.ok += sum(1 for m in ms if m in got); acc.raw += sum(1 for m, k in zip(ms, raw) if m == k)
        def fstep(pg, T, acc, tried):   # 노래 한 번 살피기: 금빛 줄에 닿은, 화면에 보이는 음을 누른다(안 받아졌으면 0.6초 뒤 다시)
            now = time.time(); d = [x for x in pg.evaluate("__g.due(40).filter(n=>n.ms<=6&&__g.keyOn(n.m))") if now - tried.get(x["i"], 0) > .6]
            for x in d: tried[x["i"]] = now
            if d: fpress(pg, T, [x["m"] for x in d], acc)
            else: pg.wait_for_timeout(12)
        def fsong(pg, T, acc, limit=100):
            t0 = time.time(); tried = {}
            while time.time() - t0 < limit and pg.evaluate("__g.PL.on && !__g.PL.done"): fstep(pg, T, acc, tried)
            return pg.evaluate("[__g.PL.st.hit, __g.PL.st.total, __g.PL.st.wrong, __g.PL.fin && __g.PL.fin.stars]")
        if "d1" in part.split():   # 처음 배우기 열 과를 전부, 지름 60px 손가락이 24px 안쪽으로 빗나가게 눌러 끝까지
            pg, T = page(390, 844); acc = Acc(); res = []; t00 = time.time()
            for i in range(10):
                pg.evaluate(f"__g.go('learn',{{i:{i},si:0}})"); pg.wait_for_timeout(600); lid = pg.evaluate("__g.state().sub.lesson"); t0 = time.time(); tried = {}; okl = False
                while time.time() - t0 < 50:
                    if pg.evaluate(f"!!__g.A.D.learn['{lid}']"): okl = True; break
                    s = pg.evaluate("__g.state().sub")
                    if s["song"]:
                        if pg.evaluate("__g.PL.on && !__g.PL.done"): fstep(pg, T, acc, tried)
                        else: pg.wait_for_timeout(100)
                    elif s["pick"]: T.tap('#card .ch button[data-ok="1"]'); pg.wait_for_timeout(1700)
                    elif s["need"]:
                        if s["got"] < len(s["need"]): m = s["need"][s["got"]]; T.see(m); fpress(pg, T, [m], acc); pg.wait_for_timeout(750)
                        else: pg.wait_for_timeout(100)
                    elif s["cand"] is not None:
                        if s["cand"]: fpress(pg, T, [s["cand"][0]], acc); pg.wait_for_timeout(350)
                        else: pg.wait_for_timeout(200)   # 보이는 도가 없으면 건반이 다음 도 쪽으로 옮겨 온다
                    elif pg.evaluate("!!document.getElementById('nx')"): T.tap("#nx"); pg.wait_for_timeout(600)
                    else: pg.wait_for_timeout(100)
                res.append((lid, okl, round(time.time() - t0)))
            lat = pg.evaluate("(L=>[L.n, L.sum / Math.max(1, L.n), L.max, __g.snd.lat() * 1000, __g.IN.snaps, L.work / Math.max(1, L.n), L.wmax, L.vn || 0, (L.vsum || 0) / Math.max(1, L.vn || 0), L.vmax || 0])(__g.IN.lat)")
            ok(f"처음 배우기 10과를 손가락 원으로 끝까지 {[(a, c) for a, b, c in res if not b] or '모두'} {time.time() - t00:.0f}초", all(b for a, b, c in res))
            ok(f"배우기 맞는 음 {acc.ok}/{acc.n} = {acc.pct():.1f}% (원 없이 점 하나로 골랐다면 {acc.rpct():.1f}%, 붙잡아 준 수 {lat[4]})", acc.pct() >= 95)
            ok(f"누른 순간부터 소리를 건 때까지 평균 {lat[1]:.1f}ms 최대 {lat[2]:.1f}ms ({lat[0]}번, 그중 게임이 음을 고르고 소리를 거는 데 평균 {lat[5]:.2f}ms 최대 {lat[6]:.2f}ms), 소리 장치 늦음 {lat[3]:.1f}ms (시험 브라우저는 가짜 터치를 보내는 길이 길어 실제 기기보다 크게 나온다)", lat[0] > 20 and lat[5] < 4 and lat[1] < 60)
            ok(f"누른 순간부터 눌린 건반이 화면에 그려진 때까지 평균 {lat[8]:.1f}ms 최대 {lat[9]:.1f}ms ({lat[7]}번, 기준 60ms)", lat[7] > 20 and lat[8] < 60 and lat[9] < 100)
            pg.context.close()
        if "d2" in part.split():   # 노래 세 곡(기다려 주기): 폰 세로 작은 별·환희의 송가, 폰 가로 런던 다리 두 손
            acc = Acc(); out = []; t00 = time.time()
            for (w, h, sid, hd) in ((390, 844, "star", "R"), (390, 844, "joy", "R"), (844, 390, "london", "B")):
                pg, T = page(w, h); pg.evaluate(f"__g.go('play',{{id:'{sid}',hands:'{hd}',mode:'wait'}})"); pg.wait_for_timeout(900)
                r = fsong(pg, T, acc); out.append((sid, hd, r)); pg.context.close()
            ok(f"노래 세 곡 끝까지 {out} {time.time() - t00:.0f}초", all(r[0] == r[1] for a, b, r in out))
            ok(f"노래(쉬움) 맞는 음 {acc.ok}/{acc.n} = {acc.pct():.1f}% (원 없이 점 하나로 골랐다면 {acc.rpct():.1f}%)", acc.pct() >= 95)
        if "d3" in part.split():   # 건반 폭 네 화면, 검은 건반 닿는 폭, 미끄러지며 치기, 열 손가락, 진동, 세로 안내 한 번, 밝기
            NEED = {(390, 844): 64, (844, 390): 72, (820, 1180): 80, (1180, 820): 80}
            for (w, h), need in NEED.items():
                pg, T = page(w, h); got = []; ex = pg.evaluate("(()=>{const r=document.getElementById('exit').getBoundingClientRect(),t=document.querySelector('#menu h1').getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(t.left),Math.round(t.top),Math.round(t.bottom)]})()")
                ok(f"{w}x{h} 나가기 단추는 왼쪽 위, 제목과 겹치지 않음 {ex}", ex[0] < 30 and ex[1] < 60 and (ex[2] <= ex[3] or ex[1] + 44 <= ex[4]))
                for how in ("__g.go('free')", "__g.go('learn',{i:0,si:1})", "__g.go('learn',{i:1,si:1})", "__g.go('play',{id:'joy',hands:'R',mode:'wait'})", "__g.go('quiz','r1')"):
                    pg.evaluate(how); pg.wait_for_timeout(1300); got.append(round(pg.evaluate("__g.kv().s")))
                blk = pg.evaluate("(()=>{const q=__g.keyPt(61);let n=0;for(let x=q.x-60;x<=q.x+60;x++){const k=__g.pick(x,q.y);if(k&&k.m==61)n++}return n})()")
                top = pg.evaluate("(()=>{const y=__g.hitY()-12,b=__g.keyPt(61).x,w=__g.keyPt(60).x-8;const a=__g.pick(b,y),c=__g.pick(w,y);return [a&&a.m,c&&c.m]})()")
                ok(f"{w}x{h} 흰 건반 폭(마음대로·배우기 둘·노래·악보 놀이) {got}px >= {need}, 검은 건반 닿는 폭 {blk}px >= 44, 건반 위 12px 도 그 건반 {top}", min(got) >= need and blk >= 44 and top == [61, 60])
                pg.context.close()
            pg, T = page(390, 844, init="navigator.vibrate=()=>{window.__vb=(window.__vb||0)+1;return true}")
            pg.evaluate("__g.go('free')"); pg.wait_for_timeout(1300); rf = pg.evaluate("(()=>{const e=document.getElementById('rot'),r=e.getBoundingClientRect();return [e.classList.contains('on'), Math.round(r.bottom), Math.round(__g.hitY()), Math.round(r.width)]})()")
            a = pg.evaluate("__g.keyPt(60)"); g7 = pg.evaluate("__g.keyPt(67)"); n0 = pg.evaluate("(__g.A.log||[]).length")
            T.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": a["x"], "y": a["y"], "id": 5, "radiusX": 30, "radiusY": 30}]})
            for k in range(1, 31): T.cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": a["x"] + (g7["x"] - a["x"]) * k / 30, "y": a["y"] + math.sin(k) * 3, "id": 5, "radiusX": 30, "radiusY": 30}]}); pg.wait_for_timeout(16)
            T.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(200)
            gl = [e[0] for e in pg.evaluate(f"(__g.A.log||[]).slice({n0})")]
            hl = pg.evaluate("[...__g.A.held.entries()]"); ok(f"미끄러지며 이어 치기 도→솔 {gl} (손끝 떨림으로 되짚지 않음), 뗀 뒤 눌린 건반 {hl}", gl == [60, 62, 64, 65, 67] and not hl)
            ok(f"누를 때 짧은 떨림 {pg.evaluate('window.__vb')}번(건반 다섯 개)", pg.evaluate("window.__vb") == 5)
            pg.evaluate("__g.A.D.opt.vib = 0"); T.key(64); ok("떨림을 끄면 떨지 않음", pg.evaluate("window.__vb") == 5)
            pg.evaluate("__g.go('menu')"); pg.wait_for_timeout(300); pg.evaluate("__g.go('learn',{i:0,si:1})"); pg.wait_for_timeout(500)
            r0 = pg.evaluate("[document.getElementById('rot').classList.contains('on'), __g.A.D.opt.rot]")
            pg.wait_for_timeout(4600); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(500); r1 = pg.evaluate("document.getElementById('rot').classList.contains('on')")
            ok(f"폰 세로: '눕히면 건반이 커져요'를 처음 한 번만 작게(건반 위, 폭 {rf[3]}px) {rf} 다시 들어가면 {r0} {r1}", rf[0] and rf[1] < rf[2] and rf[3] < 220 and r0[1] == 1 and not r1)
            pg.evaluate("__g.go('learn',{i:0,si:1})"); pg.wait_for_timeout(1500)
            ab = pg.evaluate("(()=>{const a=document.getElementById('aim'),r=a.querySelector('b').getBoundingClientRect();return [a.className, Math.round(r.bottom), Math.round(__g.hitY())]})()")
            ok(f"다음 음 이름표는 건반 위(손가락 바깥) {ab}", "on" in ab[0] and ab[1] <= ab[2])
            pg.evaluate("__g.go('quiz','r1')"); pg.wait_for_timeout(800); q1 = pg.evaluate("__g.IN.aim && __g.IN.aim()")
            pg.evaluate("__g.go('play',{id:'london',hands:'R',mode:'real'})"); pg.wait_for_timeout(800); q2 = pg.evaluate("__g.IN.aim()")
            pg.evaluate("__g.go('play',{id:'london',hands:'R',mode:'wait'})"); pg.wait_for_timeout(800); q3 = pg.evaluate("__g.IN.aim()")
            ok(f"악보 놀이·제 빠르기는 붙잡아 주지 않고(정확히) 쉬움은 30px {q1} {q2} {q3 and q3['r']}", q1 is None and q2 is None and q3 and q3["r"] == 30)
            pg.context.close()
            pg, T = page(1180, 820); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(1300)
            ws = pg.evaluate("Array.from({length:88},(_,i)=>i+21).filter(m=>![1,3,6,8,10].includes(m%12)&&__g.keyOn(m)).slice(0,10)")
            for i, m in enumerate(ws): q = pg.evaluate(f"__g.keyPt({m})"); T.act[40 + i] = (q["x"], q["y"])
            T.touch(); pg.wait_for_timeout(250); hn = pg.evaluate("__g.A.held.size")
            for i in range(len(ws)): T.act.pop(40 + i)
            T.touch(); pg.wait_for_timeout(200)
            ok(f"열 손가락 함께 누르기 {hn}/10, 다 떼면 0 ({pg.evaluate('__g.A.held.size')})", len(ws) == 10 and hn == 10 and pg.evaluate("__g.A.held.size") == 0)
            pg.context.close()
            from PIL import Image, ImageStat
            for (w, h) in ((390, 844), (844, 390)):   # 첫 화면은 밝은 연주실, 노래 화면은 어두운 음표 칸 + 밝은 상아색 건반(합격한 새 배치)
                pg, T = page(w, h); pg.wait_for_timeout(1500); m0 = ImageStat.Stat(Image.open(io.BytesIO(pg.screenshot())).convert("L")).mean[0]
                pg.evaluate("__g.go('play',{id:'star',hands:'R',mode:'wait'})"); pg.wait_for_timeout(2500); L = pg.evaluate("__g.lay()"); im = Image.open(io.BytesIO(pg.screenshot())).convert("L")
                kb = ImageStat.Stat(im.crop((0, int(L["kbTop"] + L["bl"] + 14), w, h - 4))).mean[0]; ln = ImageStat.Stat(im.crop((0, int(L["top"]) + 4, w, int(L["kbTop"]) - 6))).mean[0]
                ok(f"{w}x{h} 첫 화면 밝기 {m0:.0f} (기준 140), 노래 화면 건반 {kb:.0f} (기준 190)·음표 칸 {ln:.0f} (어두운 무대 25~90)", m0 >= 140 and kb >= 190 and 25 <= ln <= 90)
                pg.context.close()
        if "e" in part.split():   # 합격한 새 배치 치수·건반 윗부분 누름·칸 수·맞힌 순간·악보 구간·위 띠 단추
            SPEC = {(844, 390): {"play": dict(l="L", bar=44, top=44, kbTop=190, Hk=200, n=10, strip=None), "free": dict(kbTop=90, Hk=300, n=10, top=84)},
                    (390, 844): {"play": dict(l="P", bar=52, top=196, kbTop=560, Hk=284, n=5, strip=[96, 100]), "free": dict(kbTop=560, n=5, top=96)},
                    (1180, 820): {"play": dict(l="T", bar=56, top=176, kbTop=480, Hk=340, n=14, strip=[56, 120]), "free": dict(kbTop=480, n=14, top=100)}}
            for (w, h), sp in SPEC.items():
                pg, T = page(w, h)
                for md, want in sp.items():
                    pg.evaluate("__g.go('play',{id:'star',hands:'R',mode:'wait'})" if md == "play" else "__g.go('free')"); pg.wait_for_timeout(900); L = pg.evaluate("__g.lay()")
                    got = {k: (round(L[k]) if isinstance(L[k], (int, float)) else L[k]) for k in want}
                    ok(f"{w}x{h} {md} 합격 치수 {got}", got == want)
                    bad = pg.evaluate("(()=>{const k=__g.kv(),y=k.hit+k.bl*.5,o=[];for(let x=2;x<k.W-2;x+=3){const p=__g.pick(x,y);if(!p||Math.abs(__g.keyPt(p.m).x-x)>k.s)o.push([x,p&&p.m])}return o.slice(0,4)})()")
                    ok(f"{w}x{h} {md} 건반 윗부분 어디를 눌러도 손가락 밑 건반 {bad or '모두'}", not bad)
                    vis = pg.evaluate("['home','ttl','mmc','zo','zi','hd','pz','set','rec','pb','met','ped'].filter(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>0&&r.right<=innerWidth+1&&r.bottom<=innerHeight})")
                    need = ["home", *(["ttl"] if (w, md) != (390, "free") else []), "mmc", "zo", "zi", "set"] + (["hd", "pz"] if md == "play" else ["rec", "pb", "met", "ped"])
                    ok(f"{w}x{h} {md} 위 띠 단추 {vis}", set(need) <= set(vis) and (md == "play") != ("rec" in vis))
                pg.context.close()
            pg, T = page(844, 390); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(800)
            T.tap("#zo"); pg.wait_for_timeout(900); n1 = pg.evaluate("[Math.round(__g.KV.n), __g.A.D.opt.cnt.L]"); T.tap("#zi"); T.tap("#zi"); pg.wait_for_timeout(900); n2 = pg.evaluate("[Math.round(__g.KV.n), __g.A.D.opt.cnt.L, document.getElementById('cn').textContent]")
            ok(f"돋보기 : 10 → 작게 {n1} → 두 번 크게 {n2} (화면마다 따로 저장)", n1 == [12, 12] and n2 == [8, 8, "8"])
            T.tap("#rec"); [T.key(m) for m in (60, 64, 67)]; T.tap("#rec"); st = pg.evaluate("__g.A.sub.state()"); ok(f"녹음 → 멈춤 = 녹음 하나 담김 {st}", st["saved"] == 1 and not st["rec"])
            T.tap("#met"); bp = pg.evaluate("[document.getElementById('met').classList.contains('on'), document.getElementById('bpm').classList.contains('on')]"); T.tap("#met")
            T.tap("#ped"); pd = pg.evaluate("[__g.A.ped, document.getElementById('ped').classList.contains('on')]"); T.tap("#ped")
            ok(f"똑딱이 켜면 빠르기 단추가 나옴 {bp}, 페달 {pd}", bp == [True, True] and pd[0] and pd[1])
            pg.evaluate("__g.go('play',{id:'star',hands:'R',mode:'wait'})"); pg.wait_for_timeout(1200); n0 = 0; t0 = time.time()
            while n0 < 3 and time.time() - t0 < 20:
                d = [x for x in pg.evaluate("__g.due(40)") if x["ms"] <= 6]
                if d: T.key(d[0]["m"]); n0 += 1; pg.wait_for_timeout(120)
                else: pg.wait_for_timeout(40)
            m = d[0]["m"]; fx = pg.evaluate(f"[performance.now() - __g.KS[{m}].hit, __g.LN.combo, __g.LN.fx.length, document.querySelectorAll('.star,.burst,.pop').length]")
            ok(f"맞힌 순간 = 건반 윗변 금빛(지난 지 {fx[0]:.0f}ms), 이어 맞힌 수 {fx[1]}, 폭죽 조각 {fx[2]}·별 그림 {fx[3]}", fx[0] < 600 and fx[1] >= 2 and fx[2] == 0 and fx[3] == 0)
            pg.context.close()
            pg, T = page(390, 844); pg.evaluate("__g.go('play',{id:'star',hands:'R',mode:'wait'})"); pg.wait_for_timeout(1200); r = pg.locator("#scc").bounding_box()
            T.act[3] = (r["x"] + 60, r["y"] + r["height"] / 2); T.touch()
            for k in range(1, 11): T.act[3] = (r["x"] + 60 + 25 * k, r["y"] + r["height"] / 2); T.touch(); pg.wait_for_timeout(16)
            T.act.pop(3); T.touch(); pg.wait_for_timeout(900); lp = pg.evaluate("[__g.PL.loop, __g.state().sub && 1, document.querySelector('#ttl small').textContent]")
            T.tapxy(r["x"] + 200, r["y"] + r["height"] / 2); pg.wait_for_timeout(900); lp2 = pg.evaluate("__g.PL.loop")
            ok(f"악보 한 줄을 끌면 구간 되풀이 {lp[0]} '{lp[2]}', 톡 누르면 풀림 {lp2}", lp[0] and "구간" in lp[2] and lp2 is None)
            pg.evaluate("__g.SC.set(2,3)"); pg.wait_for_timeout(2500); g3 = pg.evaluate("[__g.PL.loop, __g.PL.gate, +__g.PL.pos.toFixed(2), __g.LN.count]")
            ok(f"가운데 마디(3~4)를 구간으로 잡으면 그 마디 첫 음에서 기다림 {g3}", g3[0] == [8, 16] and g3[1] == 8 and g3[2] == 8 and g3[3] == "")
            pg.context.close()
        if "z" in part.split():   # 건반 확대·축소(돋보기·두 손가락)와 이름표, 배움퀘스트 안에서 가로로·세로로
            for (w, h), top in {(340, 693): 24, (776, 254): 52, (820, 1180): 52}.items():
                pg, T = page(w, h); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(700); ns = [round(pg.evaluate("__g.KV.n"))]; bad = []
                for _ in range(16):
                    if ns[-1] >= top: break
                    T.tap("#zo"); pg.wait_for_timeout(900); ns.append(round(pg.evaluate("__g.KV.n")))
                    bad += pg.evaluate("(()=>{const o=[];for(let m=21;m<=108;m++){if(!__g.keyOn(m))continue;const q=__g.keyPt(m),p=__g.pick(q.x,q.y);if(!p||p.m!=m)o.push([Math.round(__g.KV.n),m,p&&p.m])}return o})()")
                ok(f"{w}x{h} 돋보기로 줄이기 {ns}, 크기마다 보이는 건반을 가운데 누르면 모두 그 음 {bad[:4] or '맞음'}", ns[-1] == top and ns == sorted(ns) and not bad)
                while True:
                    T.tap("#zi"); pg.wait_for_timeout(300); pg.wait_for_function("__g.KV.tn==null||Math.abs(__g.KV.n-__g.KV.tn)<.05", timeout=8000); pg.wait_for_timeout(200); n = round(pg.evaluate("__g.KV.n"))
                    if n >= ns[-1] or n == 4: break
                    ns.append(n)
                ok(f"{w}x{h} 돋보기로 키우기 → 흰 건반 {n}개", n == 4); pg.context.close()
            pg, T = page(776, 254); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(700); n0 = pg.evaluate("__g.KV.n"); y = pg.evaluate("__g.hitY()+__g.KV.Hk*.8")
            def mv(k): T.touch() if not k else T.cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": yy, "id": i, "radiusX": 30, "radiusY": 30} for i, (x, yy) in T.act.items()]})
            def pinch(a0, b0, a1, b1, y=y):
                for k in range(0, 21): T.act[1] = (a0 + (a1 - a0) * k / 20, y); T.act[2] = (b0 + (b1 - b0) * k / 20, y); mv(k); pg.wait_for_timeout(16)
                T.act.clear(); T.touch(); pg.wait_for_timeout(500); return pg.evaluate("__g.KV.n"), pg.evaluate("__g.A.held.size")
            pa = pinch(180, 600, 330, 450); pb = pinch(330, 450, 180, 600); pg.wait_for_timeout(1500)
            ok(f"건반 위에서 두 손가락 오므리기 {n0:.0f} → {pa[0]:.0f}개, 벌리기 → {pb[0]:.0f}개, 남은 소리 {pa[1]}·{pb[1]}", pa[0] >= n0 * 2 and pb[0] <= pa[0] / 2 and not pa[1] and not pb[1])
            n1 = pg.evaluate("__g.KV.n"); L0 = pg.evaluate("(__g.A.log||[]).length"); ks = [pg.evaluate(f"__g.keyPt({m})") for m in (60, 64)]
            for i, q in enumerate(ks): T.act[1 + i] = (q["x"], q["y"])
            T.touch(); pg.wait_for_timeout(150); hd = pg.evaluate("[...__g.A.held.keys()]")
            for k in range(6): T.act[1] = (ks[0]["x"] + k % 3, ks[0]["y"]); T.act[2] = (ks[1]["x"] - k % 3, ks[1]["y"]); mv(1); pg.wait_for_timeout(16)
            hd2 = pg.evaluate("[...__g.A.held.keys()]"); T.act.clear(); T.touch(); pg.wait_for_timeout(150)
            ok(f"두 음을 함께 누르면 그대로 화음(확대되지 않음) {hd} {hd2}", hd == [60, 64] and hd2 == [60, 64] and abs(pg.evaluate("__g.KV.n") - n1) < .1)
            x0, x1 = ks[0]["x"], pg.evaluate("__g.keyPt(67).x")
            for k in range(21): T.act[1] = (x0 + (x1 - x0) * k / 20, y); T.act[2] = (x0 + 160 + (x1 - x0) * k / 20, y); mv(k); pg.wait_for_timeout(16)
            T.act.clear(); T.touch(); pg.wait_for_timeout(200); ok("두 손가락이 같은 쪽으로 미끄러지면 확대되지 않고 이어 치기", abs(pg.evaluate("__g.KV.n") - n1) < .1 and not pg.evaluate("__g.A.held.size"))
            pg.evaluate("window.__tx=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){window.__tx.push(t);return f.call(this,t,...a)};0")
            T.tap("#set"); pg.wait_for_timeout(300)
            for k, want, no in (("1", "도", "C4"), ("2", "C4", "도"), ("3", "C4", None), ("0", None, "C4")):
                pg.locator(f"#sn button[data-k='{k}']").scroll_into_view_if_needed(); T.tap(f"#sn button[data-k='{k}']"); pg.evaluate("window.__tx=[]"); pg.wait_for_timeout(200); tx = set(pg.evaluate("window.__tx"))
                ok(f"건반 이름 {k}: {sorted(tx)[:8]}", (not want or want in tx) and (not no or no not in tx) and (k != "3" or "도" in tx))
            pg.context.close()
            pg, T = page(340, 746, "blank=1"); pg.goto(pg.url.split("/games/")[0] + "/index.html"); pg.wait_for_timeout(2500)
            for g, go in (("piano", "__g.go('free')"), ("akgi", None)):
                pg.evaluate(f"oG('games/{g}/index.html?t=1','{g}')"); pg.wait_for_timeout(5000)
                fr = next(x for x in pg.frames if f"/games/{g}/" in x.url)
                if go: fr.evaluate(go)
                else: fr.evaluate("(__g.setInst('violin'),__g.MO.free())")
                pg.wait_for_timeout(900); r = []
                for want in ("세로로", "가로로"):
                    bb = fr.evaluate("(()=>{const e=document.getElementById('rotb'),r=e.getBoundingClientRect();return [e.textContent.trim()||e.getAttribute('aria-label'),r.width,r.height]})()")
                    fr.locator("#rotb").tap(); pg.wait_for_timeout(1400); r.append([bb, fr.evaluate("[innerWidth,innerHeight]"), fr.evaluate("document.getElementById('rotb').getAttribute('aria-label')")])
                ok(f"{g} 배움퀘스트 안 가로로 → 세로로 단추 {r}", r[0][1][0] > r[0][1][1] and r[1][1][0] < r[1][1][1] and r[0][0][1] >= 40 and r[0][0][2] >= 40 and "세로" in r[0][2] and "가로" in r[1][2])
                pg.evaluate("cG()"); pg.wait_for_timeout(800)
            pg.context.close()
        if "f" in part.split():   # 우리 노래·옛판 기록 이어받기·소리 기억 놀이
            t00 = time.time()
            OLD = ("localStorage.setItem('piano-v3-family',JSON.stringify([{key:'fam_a',name:'우리 아기 노래',bpm:100,text:'도도솔솔 라라솔-',auto:true,notes:[{note:'C4',time:0,duration:1},{note:'C4',time:1,duration:1},{note:'G4',time:2,duration:1},{note:'G4',time:3,duration:1},{note:'A4',time:4,duration:1},{note:'A4',time:5,duration:1},{note:'G4',time:6,duration:2}]},"
                   "{name:5,notes:'x'},null,{name:'두손',bpm:90,notes:[{note:'E4',time:0,duration:1,hand:'R'},{note:'C3',time:0,duration:2,hand:'L'},{note:'Db4',time:1,duration:1.5,hand:'R'},{note:'zz',time:2,duration:1}]}]));"
                   "localStorage.setItem('piano-v3-recordings',JSON.stringify([{name:'녹음 1 (오후 3:00:00)',events:[{midi:60,time:0,type:'on'},{midi:60,time:400,type:'off'},{midi:64,time:500,type:'on'}]},{name:'깨짐',events:'x'},7]))")
            pg, T = page(844, 390, "t=1&keep=1", OLD)
            def tapv(sel): pg.locator(sel).first.scroll_into_view_if_needed(); pg.wait_for_timeout(150); T.tap(sel)
            FAM = "__g.A.D.fam.map(f=>[f.t,f.q,f.src])"; REC = "__g.A.D.rec.map(r=>[r.t,r.ev])"
            fam, rec = pg.evaluate(FAM), pg.evaluate(REC)
            ok(f"옛판 우리집 노래 둘을 옮김(깨진 것 둘은 건너뜀, 왼손은 빼고 가락만) {fam}", fam == [["우리 아기 노래", [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2]], "old"], ["두손", [[64, 1], [61, 1.5]], "old"]])
            ok(f"옛판 녹음 하나를 옮김(이름 그대로, 뗀 때가 없으면 0.3초, 깨진 것은 건너뜀) {rec}", rec == [["녹음 1 (오후 3:00:00)", [[0, 60, 70, 400], [500, 64, 70, 300]]]])
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(500)
            ok(f"옛 열쇠는 그대로 두고, 다시 열어도 두 번 옮기지 않음 {len(pg.evaluate(FAM))}곡·녹음 {len(pg.evaluate(REC))}", pg.evaluate("!!localStorage.getItem('piano-v3-family') && !!localStorage.getItem('piano-v3-recordings') && __g.A.D.mig == 1") and len(pg.evaluate(FAM)) == 2 and len(pg.evaluate(REC)) == 1)
            pg.evaluate("__g.go('free')"); pg.wait_for_timeout(500); T.tap("#pb"); pg.wait_for_timeout(300); rl = pg.inner_text("#rl"); ok(f"옮겨 온 녹음이 자유 연주 녹음 목록에 '{rl.splitlines()[0] if rl else ''}'", "녹음 1 (오후 3:00:00)" in rl and "예전 피아노" in rl)
            pg.evaluate("document.querySelector('#modal .x').click()"); pg.wait_for_timeout(200)
            # 건반으로 한 음씩: 노래책 '우리 노래' 칸 → 새 노래 만들기
            pg.evaluate("__g.go('songs',1)"); pg.wait_for_timeout(400); T.tap('#list .tabs button[data-l="5"]'); pg.wait_for_timeout(400)
            ids = pg.evaluate("[...document.querySelectorAll('#list .sc button[data-id]')].map(b=>b.querySelector('b').textContent)"); ok(f"'우리 노래' 칸에 옮겨 온 노래 {ids}", ids == ["우리 아기 노래", "두손"])
            T.tap("#fnew"); pg.wait_for_timeout(700); ST = "__g.A.sub.state()"
            ok(f"새 노래 만들기 화면 {pg.evaluate('__g.state().mode')}", pg.evaluate("__g.state().mode") == "make")
            for m in (60, 60, 67, 67, 69, 69): T.key(m)
            T.tap('[data-d="2"]'); T.key(67); st = pg.evaluate(ST)
            ok(f"건반 일곱 번 = 일곱 음, '두 박'을 고른 뒤 누른 음은 두 박 {st['q']}", st["q"] == [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2]])
            T.tap('#mq .nt[data-i="2"]'); T.tap('[data-d=".5"]'); T.tap("#mdl"); T.key(65); T.tap("#mq .nt.nx"); T.tap("#mrs"); T.tap('[data-d="1"]'); st = pg.evaluate(ST)
            ok(f"고치기: 세 번째 칸을 눌러 고르고 반 박 → 지우기 → 파, 끝에 반 박 쉼 {st['q']}", st["q"] == [[60, 1], [60, 1], [65, .5], [67, 1], [69, 1], [69, 1], [67, 2], [0, .5]] and st["ed"] == 0)
            sz = pg.evaluate("Math.min(...[...document.querySelectorAll('#mk button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))}))"); ok(f"만들기 화면 누르는 것 가장 작은 변 {sz}px (폰 64 이상)", sz >= 64)
            L = pg.evaluate("__g.lay()"); mk = pg.evaluate("(()=>{const r=document.getElementById('mk').getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]})()")
            ok(f"건반·위 띠는 합격 배치 그대로(건반 {L['kbTop']}~, {L['n']}개), 판은 그 사이 {mk}", L["kbTop"] == 190 and L["n"] == 10 and mk == [44, 190])
            # 글로 적기: 넣은 음이 계이름 글이 되고, 글을 고치면 음이 바뀜
            T.tap("#mtg"); pg.wait_for_timeout(300); tx = pg.evaluate("document.getElementById('mt').value"); back = pg.evaluate(f"__g.solf.parse({json.dumps(tx)},0).q")
            ok(f"글로 적기 = 넣은 음 그대로 '{tx}'", back == st["q"])
            pg.fill("#mt", "도도솔솔 라라솔- (도레)미/"); pg.wait_for_timeout(300); st = pg.evaluate(ST)
            ok(f"글을 고치면 음이 바뀜(괄호는 반 박씩, /는 쉼) {st['q']}", st["q"] == [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2], [60, .5], [62, .5], [64, 1], [0, 1]])
            P1 = pg.evaluate("[__g.solf.parse('도레미파솔라시도',1).q.map(x=>x[0]), __g.solf.parse('높은도 낮은솔 파# 시b',1).q.map(x=>x[0]), __g.solf.parse('도레 미-',1).q.map(x=>x[1])]")
            ok(f"옛판 글 읽기 규칙 그대로(표시 없으면 높이를 알아서, 높은·낮은·#·b, -는 한 박 더) {P1}", P1 == [[60, 62, 64, 65, 67, 69, 71, 72], [72, 55, 66, 70], [1, 1, 2]])
            T.tap("#mtg"); pg.wait_for_timeout(200); T.tap("#mpl"); pg.wait_for_timeout(900); pv = pg.evaluate("[__g.A.sub.state().pv, document.querySelectorAll('#mq .nt.pl').length, Object.values(__g.KS).some(k=>k.down)]"); T.tap("#mpl"); pg.wait_for_timeout(200)
            ok(f"들어보기: 넣은 음을 소리·칸·건반 불빛으로 {pv}, 다시 누르면 그만 {pg.evaluate(ST)['pv']}", pv == [True, 1, True] and not pg.evaluate(ST)["pv"])
            # 나갔다 다시 열어도 만들던 자리부터
            T.tap("#home"); pg.wait_for_timeout(400); fc = pg.evaluate("[__g.state().mode, !!document.getElementById('fcont')]")
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(600); mt = pg.inner_text("#menu .m")
            T.tap('#menu .m button:has-text("노래")'); pg.wait_for_timeout(300); T.tap("#o2"); pg.wait_for_timeout(700); st2 = pg.evaluate(ST)
            ok(f"나가면 노래 목록에 '이어 만들기' {fc}, 다시 열면 첫 화면에 '{[x for x in mt.splitlines() if '만들기' in x]}' → 그 자리부터 {len(st2['q'])}음", fc == ["songs", True] and "만들기" in mt and st2["q"] == st["q"])
            # 저장 → '우리 노래' 칸 맨 위 → 기다려 주기로 끝까지 → 미션
            T.tap("#msv"); pg.wait_for_timeout(400); bsz = pg.evaluate("Math.min(...[...document.querySelectorAll('#modal .bx, #modal .seg.bx button, #fnm')].map(b=>Math.round(b.getBoundingClientRect().height)))")
            pg.fill("#fnm", "우리 별"); T.tap('#fbp button[data-k="70"]'); T.tap("#fsv"); pg.wait_for_timeout(600)
            f0 = pg.evaluate("[__g.state().mode, __g.A.D.fam[0].t, __g.A.D.fam[0].bpm, __g.A.D.famDraft, document.querySelector('#list .sc button[data-id] b').textContent, document.querySelector('#list .sc button[data-id]').classList.contains('on')]")
            ok(f"저장 창 단추 {bsz}px, 저장하면 '우리 노래' 칸 맨 위에 표시 {f0}", bsz >= 64 and f0 == ["songs", "우리 별", 70, None, "우리 별", True])
            sid = pg.evaluate("document.querySelector('#list .sc button[data-id]').dataset.id"); T.tap(f'#list .sc button[data-id="{sid}"]'); pg.wait_for_timeout(400)
            su = pg.evaluate("[!!document.getElementById('sh'), !!document.getElementById('fed'), !!document.getElementById('fdl'), [...document.querySelectorAll('#sm button')].map(b=>b.textContent)]")
            ok(f"우리 노래 고른 창: 손 고르기 없음(오른손), 고치기·지우기, 빠르기 셋 {su}", su == [False, True, True, ["기다려 주기", "천천히", "제 빠르기"]])
            T.tap("#go"); pg.wait_for_timeout(900); T.play(limit=45); st = pg.evaluate("__g.PL.st"); fin = pg.evaluate("__g.PL.fin")
            ok(f"우리 노래를 기다려 주기로 끝까지 {st['hit']}/{st['total']} 별 {fin and fin['stars']}, 미션 '우리 노래 치기' 깸", fin and st["hit"] == st["total"] == 10 and pg.evaluate("__g.Q.done('fam')"))
            pg.evaluate("__g.go('play',{id:'%s',hands:'R',mode:'real'})" % sid); pg.wait_for_timeout(600); rr = pg.evaluate("[__g.PL.mode, __g.PL.rate.toFixed(3), __g.PL.ns.length]"); pg.evaluate("__g.go('songs',5)"); pg.wait_for_timeout(400)
            ok(f"제 빠르기도 그 노래 빠르기(70)로 {rr}", rr == ["real", f"{70 / 60:.3f}", 10])
            # 고치기 → 같은 노래가 바뀜
            T.tap(f'#list .sc button[data-id="{sid}"]'); pg.wait_for_timeout(400); T.tap("#fed"); pg.wait_for_timeout(700); e1 = pg.evaluate(ST)
            T.key(72); T.tap("#msv"); pg.wait_for_timeout(300); T.tap("#fsv"); pg.wait_for_timeout(600)
            e2 = pg.evaluate("[__g.A.D.fam.length, 'u_'+__g.A.D.fam[0].id, __g.A.D.fam[0].t, __g.A.D.fam[0].q.slice(-1)[0]]")
            ok(f"고치기: 그 노래를 불러와 높은 도를 더하고 저장 = 같은 노래가 바뀜(새로 생기지 않음) {e2}", e1["id"] and e1["tab"] == "text" and e2 == [3, sid, "우리 별", [72, 1]])
            # 파일로 내보내기·넣기
            with pg.expect_download() as dl: tapv("#fexp")
            fp = os.path.join(__import__("tempfile").mkdtemp(), "fam.json"); dl.value.save_as(fp); js = json.load(open(fp, encoding="utf-8")); nn = [x["name"] for x in js["songs"]]
            ok(f"파일로 내보내기 = 옛판 곡 파일 모양 {dl.value.suggested_filename} {nn}", nn == ["우리 별", "우리 아기 노래", "두손"] and js["songs"][0]["notes"][0] == {"note": "C4", "time": 0, "duration": 1, "hand": "R"})
            NEW = json.dumps([{"name": "가져온 노래", "bpm": 90, "notes": [{"note": "C4", "time": 0, "duration": 1}, {"note": "E4", "time": 1, "duration": 1}, {"note": "G4", "time": 2, "duration": 2}]}]).encode()
            pg.set_input_files("#ffile", files=[{"name": "a.json", "mimeType": "application/json", "buffer": NEW}]); pg.wait_for_timeout(700)
            i1 = pg.evaluate("[__g.A.D.fam.length, __g.A.D.fam[0].t, __g.A.D.fam[0].q, document.querySelector('#list .sc button[data-id]').classList.contains('on')]")
            pg.set_input_files("#ffile", files=[{"name": "a.json", "mimeType": "application/json", "buffer": NEW}]); pg.wait_for_timeout(600); t1 = pg.inner_text("#fwarn")
            pg.set_input_files("#ffile", files=[{"name": "b.json", "mimeType": "application/json", "buffer": "{망가진".encode()}]); pg.wait_for_timeout(600); t2 = pg.inner_text("#fwarn")
            ok(f"곡 파일 넣기 {i1[:3]}, 같은 파일은 다시 안 넣음 '{t1}', 깨진 파일은 이유를 알림 '{t2[:12]}' (곡 수 {pg.evaluate('__g.A.D.fam.length')})", i1 == [4, "가져온 노래", [[60, 1], [64, 1], [67, 2]], True] and "이미" in t1 and "곡 파일이 아니" in t2 and pg.evaluate("__g.A.D.fam.length") == 4)
            fid = pg.evaluate("'u_'+__g.A.D.fam[0].id"); T.tap(f'#list .sc button[data-id="{fid}"]'); pg.wait_for_timeout(400); T.tap("#fdl"); pg.wait_for_timeout(200); a1 = pg.evaluate("__g.A.D.fam.length"); T.tap("#fdl"); pg.wait_for_timeout(500)
            ok(f"지우기는 두 번 눌러야 {a1} → {pg.evaluate('__g.A.D.fam.length')}", a1 == 4 and pg.evaluate("__g.A.D.fam.length") == 3)
            pg.context.close()
            pg, T = page(844, 390, "t=1&keep=1", "localStorage.setItem('piano-v3-family','{망가진');localStorage.setItem('piano-v3-recordings','[{\"events\":[{\"midi\":\"x\"},null]},{\"events\":[]}]')")
            ok(f"옛 기록이 깨져 있어도 열리고 멈추지 않음 {pg.evaluate('[__g.A.D.mig, __g.A.D.fam.length, __g.A.D.rec.length]')}", pg.evaluate("__g.A.D.mig == 1 && __g.A.D.fam.length == 0 && __g.A.D.rec.length == 0"))
            pg.context.close()
            # 화면 크기마다 누르는 것: 폰 세로 64·태블릿 80 이상
            for (w, h, need) in ((390, 844, 64), (1180, 820, 80)):
                pg, T = page(w, h); pg.evaluate("__g.go('make',{new:1})"); pg.wait_for_timeout(600)
                for m in (60, 62, 64): pg.evaluate(f"__g.down({m}),__g.up({m})")
                pg.wait_for_timeout(200); a = pg.evaluate("Math.min(...[...document.querySelectorAll('#mk button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))}))")
                T.tap("#mtg"); pg.wait_for_timeout(200); b2 = pg.evaluate("Math.min(...[...document.querySelectorAll('#mk button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))}))")
                pg.evaluate("__g.A.D.fam=[{id:'z1',t:'가',bpm:100,q:[[60,1],[62,1]],x:'',auto:0,src:'key',at:0}];__g.go('songs',5)"); pg.wait_for_timeout(500)
                c2 = pg.evaluate("Math.min(...[...document.querySelectorAll('#list .it.f, #list .fb .bt')].map(b=>Math.round(b.getBoundingClientRect().height)))")
                L = pg.evaluate("(__g.go('make'),__g.lay())"); pg.wait_for_timeout(300)
                ok(f"{w}x{h} 만들기 단추·칸 {a}px, 글로 적기 {b2}px, 우리 노래 목록 {c2}px (기준 {need}), 건반 자리 그대로 {L['kbTop']}", min(a, b2, c2) >= need and L["kbTop"] == (560 if w == 390 else 480))
                pg.context.close()
            # 소리 기억 놀이: 들려준 차례대로 누르면 한 음씩 늘어남, 틀리면 다시 들려줌
            pg, T = page(390, 844); pg.evaluate("__g.go('quiz','e6')"); pg.wait_for_timeout(300); MS = "__g.state().sub.mem"; got = []
            for rnd in range(3):
                t0 = time.time()
                while pg.evaluate(MS)["ph"] != "in" and time.time() - t0 < 12: pg.wait_for_timeout(100)
                sq = pg.evaluate(MS)["seq"]; got.append(len(sq))
                for m in sq: T.key(m, 120); pg.wait_for_timeout(80)
                pg.wait_for_timeout(300)
            t0 = time.time()
            while pg.evaluate(MS)["ph"] != "in" and time.time() - t0 < 12: pg.wait_for_timeout(100)
            sq = pg.evaluate(MS)["seq"]; wrong = next(m for m in (60, 62, 64, 65, 67) if m % 12 != sq[0] % 12); T.key(wrong); pg.wait_for_timeout(300)
            m2 = pg.evaluate(MS); msg = pg.inner_text("#mmg"); qa = pg.evaluate("Math.round(document.getElementById('qa').getBoundingClientRect().height)")
            ok(f"소리 기억 놀이: 맞힐 때마다 한 음씩 {got}, 틀리면 '{msg}' 같은 길이로 다시 {len(m2['seq'])}, 가장 길게 {m2['best']}음, 다시 듣기 {qa}px", got == [2, 3, 4] and len(m2["seq"]) == 5 and m2["ph"] == "wait" and "다시" in msg and m2["best"] == 4 and qa >= 64)
            pg.evaluate("__g.go('quiz')"); pg.wait_for_timeout(300); T.tap('#list .tabs button[data-t="ear"]'); pg.wait_for_timeout(300); li = pg.inner_text("#list .sc")
            ok(f"듣고 맞히기 목록에 '소리 기억 놀이'와 가장 긴 줄", "소리 기억 놀이" in li and "4음" in li)
            pg.context.close(); print(f"f {time.time() - t00:.0f}초")
        ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
