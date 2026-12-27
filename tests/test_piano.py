"""피아노 — 게임 주소를 바로 열어, 손가락(터치)으로 건반을 눌러 노래·배우기·악보 놀이·마음대로 치기·들여다보기·이어 하기·망가진 저장·미션·하던 자리 저장이 되는지 (폰 390, 가로 844 외).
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
    part = os.environ.get("PART", "a b1 b2 c d1 d2 d3 e")   # a: 놀이마다 기능 시험, b: 손 그림 자리만 톡톡 눌러 끝까지, c: 미션과 하던 자리 저장, d: 손맛(손가락 원·건반 폭·미끄러지기·열 손가락·밝기), e: 합격한 새 배치(치수·칸 수·녹음·맞힌 순간·악보 구간) (각각 3분 안쪽)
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
            ok(f"다시 열어도 미션이 남음 ({sp.split(chr(10))[0]})", pg.evaluate("__g.Q.done('fing')") and "1 / 10" in sp)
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
            want = {"fing": "learn:fing", "doc": "learn:do", "rh5": "learn:rh5", "two": "play:star:B", "read": "quiz:r1", "ear": "quiz:e1", "chord": "free", "real": "play:london:real", "lh": "play:brahms:L", "concert": "play:mountain:B"}
            got = {}
            for m in pg.evaluate("__g.Q.all.map(m=>m.id)"):
                pg.evaluate("__g.go('menu'), __g.Q.open()"); pg.wait_for_timeout(200)
                pg.evaluate(f"document.querySelector('.qx-l [data-q=\"{m}\"]').click()"); pg.wait_for_timeout(700)
                got[m] = pg.evaluate("(()=>{const s=__g.state(),u=s.sub||{};return s.mode=='learn'?'learn:'+u.lesson:s.mode=='quiz'?'quiz:'+u.game:s.mode=='play'?['play',__g.PL.s.id,__g.PL.mode=='real'?'real':__g.PL.hands].join(':'):s.mode})()")
            bad = {k: v for k, v in got.items() if want.get(k) != v}
            ok(f"미션 {len(got)}개 모두 '하러 가기'가 그 자리로 감 {bad}", len(got) == 10 and not bad)
            pg.context.close()
            # 네 화면 크기: 미션 띠·목록('하러 가기')·축하 단추가 화면 안
            IN = "(s)=>{const e=document.querySelector(s);if(!e)return 0;const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}"
            for (w, h) in ((390, 844), (360, 640), (800, 1180), (844, 390)):
                pg, T = page(w, h)
                a = [pg.evaluate(IN, "#msn .qx-s")] + [pg.evaluate(IN, f"#menu .m button:nth-child({i})") for i in (1, 2, 3)]
                pg.evaluate("__g.Q.open()"); pg.wait_for_timeout(400); hd = pg.inner_text(".qx-l h2"); a.append(pg.evaluate(IN, ".qx-l .r.n em")); em = pg.inner_text(".qx-l .r.n em")
                pg.evaluate("__g.Q.shut(), __g.Q.party(0)"); pg.wait_for_timeout(2000); a.append(pg.evaluate(IN, ".qx-c .ok"))
                hn = pg.evaluate("(()=>{const b=document.querySelector('.qx-c .ok').getBoundingClientRect(),f=document.getElementById('finger'),x=parseFloat(f.style.left),y=parseFloat(f.style.top);return f.classList.contains('on')&&b.left<=x&&x<=b.right&&b.top<=y&&y<=b.bottom})()")
                ok(f"{w}x{h} 미션 띠·첫 화면 단추·목록 '{em}'·축하 단추가 화면 안 {a}, 목록 '{hd}', 축하 단추에 손 그림 {hn}", all(a) and hd == "미션 0 / 10" and em == "하러 가기" and hn)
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
                    need = ["home", "ttl", "mmc", "zo", "zi", "set"] + (["hd", "pz"] if md == "play" else ["rec", "pb", "met", "ped"])
                    ok(f"{w}x{h} {md} 위 띠 단추 {vis}", set(need) <= set(vis) and (md == "play") != ("rec" in vis))
                pg.context.close()
            pg, T = page(844, 390); pg.evaluate("__g.go('free')"); pg.wait_for_timeout(800)
            T.tap("#zi"); pg.wait_for_timeout(900); n1 = pg.evaluate("[Math.round(__g.KV.n), __g.A.D.opt.cnt.L]"); T.tap("#zo"); T.tap("#zo"); pg.wait_for_timeout(900); n2 = pg.evaluate("[Math.round(__g.KV.n), __g.A.D.opt.cnt.L, document.getElementById('cn').textContent]")
            ok(f"칸 수 +/- : 10 → {n1} → {n2} (가로 7·10·13, 화면마다 따로 저장)", n1 == [13, 13] and n2 == [7, 7, "7"])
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
        ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
