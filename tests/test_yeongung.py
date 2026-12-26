"""한국사 영웅전 — 배움퀘스트 카드에서 열리고, 첫 이야기·마을 걷기·말 걸기·칸 싸움·이어하기가 되는지 (폰 390).
처음 하는 사람: '쉬움'이 기본이고, 화살표·손가락만 따라 눌러 첫 마을과 첫 싸움을 끝까지 해내는지. 져도 그 자리에서 이어지는지.
실행: python tests/test_yeongung.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, os, socketserver, sys, threading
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
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and ("yeongung" in r.url or "munmyeong" in r.url) else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판과 옛판 카드", pg.evaluate("()=>GMS.filter(g=>gameVN(g).startsWith('한국사 영웅전')).map(g=>gameVN(g)+'|'+g.u)") == ["한국사 영웅전|games/yeongung/index.html", "한국사 영웅전 옛판|games/korean-rpg-v8b/index.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/yeongung.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        pg.evaluate("()=>oG('games/yeongung/index.html','한국사 영웅전')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1200)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('20px \"Gowun Dodum\"','영웅')"))
        def at(q, sec=60):   # 장면 하나를 바로 연다(저장 안 됨)
            pg.evaluate("q=>{const e=document.querySelector('#gF');e.src='games/yeongung/index.html?'+q}", q); pg.wait_for_timeout(700); g = pg.query_selector("#gF").content_frame(); g.wait_for_function("window.__ok", timeout=sec * 1000); return g
        def tap(x, y): bx = pg.query_selector("#gF").bounding_box(); pg.touchscreen.tap(bx["x"] + x, bx["y"] + y)
        press = lambda sel: tap(*f.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", sel))
        seen = lambda i: f.evaluate("i=>+getComputedStyle(document.getElementById(i)).opacity>.5", i)
        # ---- 쉬움: 표시만 따라 한다
        ok("쉬움이 기본", f.evaluate("__g.EZ.on===1&&__g.sv.opt.easy===1")); press("#page .lv"); pg.wait_for_timeout(200)
        ok("첫 화면에서 보통으로 바꾸고 기억함", f.evaluate("__g.EZ.on===0&&JSON.parse(localStorage.getItem('yeongung')).opt.easy===0&&document.querySelector('#page .lv').textContent.includes('보통')"))
        press("#page .lv"); pg.wait_for_timeout(200); ok("다시 쉬움으로", f.evaluate("__g.EZ.on===1"))
        f = at("at=0.1&k=2"); f.wait_for_function("__g.TW.st", timeout=30000); pg.wait_for_timeout(1500)
        ok("마을: 화살표·손가락·큰 단추 하나", seen("ar") and seen("h") and f.evaluate("document.querySelectorAll('#act button').length") == 1)
        ok("마을: 조이스틱 없이", f.evaluate("getComputedStyle(document.getElementById('joy')).display") == "none")
        press("#act .big")
        try: f.wait_for_function("__g.TW.st.talking&&document.getElementById('dlg').className=='on'", timeout=12000); r = True
        except Exception: r = False
        ok("단추 한 번에 걸어가서 말까지 걺", r)
        f = at("at=0.2&k=2"); used, most, blind, slow, res = [], 0, 0, None, ""
        for _ in range(400):   # 첫 싸움: 가리키는 곳만 누른다
            if f.evaluate("!!document.getElementById('card').className"): res = f.inner_text("#card h2"); break
            if f.evaluate("!!document.getElementById('dlg').className"): tap(195, 770); pg.wait_for_timeout(120); continue
            if not f.evaluate("!!__g.B.now()"): pg.wait_for_timeout(120); continue
            pg.wait_for_timeout(700); n = f.evaluate("__g.B.now()")
            if not n: continue
            if slow is None: pg.wait_for_timeout(4600); slow = f.evaluate("document.body.classList.contains('slow')&&+document.getElementById('h').style.opacity>.8"); n = f.evaluate("__g.B.now()")
            used.append(n["d"]); most = max(most, f.evaluate("document.querySelectorAll('#act button').length")); blind += not (seen("ar") or seen("h"))
            press("#act .big") if n["d"] == "skill" else tap(*n["at"]); pg.wait_for_timeout(150)
        ok(f"첫 싸움을 표시만 따라 이김 {res} {used}", "끝" in res); ok("차례: 걷기 → 치기 → 번개", used[:3] == ["move", "fight", "skill"]); ok("첫 싸움 단추는 하나까지", most == 1)
        ok("늘 화살표나 손가락이 보임", blind == 0); ok("4초 멈추면 표시가 커지고 손가락이 나옴", slow is True)
        # ---- 보통
        f = at("at=0.1&k=2&easy=0"); f.wait_for_function("__g.TW.st", timeout=30000); pg.wait_for_timeout(900)
        a = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()"); bx = f.query_selector("#joy").bounding_box()
        pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); pg.mouse.down(); pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + 6); pg.wait_for_timeout(700); pg.mouse.up(); c = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()")
        ok("조이스틱으로 걷기", ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) ** .5 > .3); ok("다음 할 일 안내", len(f.inner_text("#say").strip()) > 3)
        f = at("at=0.4&k=3&easy=0")
        for _ in range(60):   # 싸움 앞 이야기 넘기기
            if f.evaluate("(()=>{const s=__g.B.state();return !!s.M&&!s.busy&&!s.over&&s.turn>0})()"): break
            tap(195, 780); pg.wait_for_timeout(350)
        st = f.evaluate("(()=>{const s=__g.B.state();return {turn:s.turn,n:s.us.length}})()"); ok("칸 싸움이 시작됨 " + str(st), bool(st) and st["turn"] >= 1 and st["n"] >= 6)
        u = f.evaluate("(()=>{const u=__g.B.units().find(u=>!u.side);const s=__g.toScreen(u.P.G.position.clone().add(__g.V(0,.4,0)),innerWidth,innerHeight);return [s.x,s.y]})()"); tap(*u)
        try: f.wait_for_function("document.querySelectorAll('#act button').length>0", timeout=6000); r = True
        except Exception: r = False
        ok("사람을 누르면 할 일이 나옴", r); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "yeongung_test.png"))
        # 보통에서 모두 물러나도 그 자리에서 이어서
        f.evaluate("(()=>{for(const u of __g.B.units())if(u.side){u.atk=400;u.ai='go';u.mov=20}else u.hp=1})()"); r = False
        for _ in range(300):
            if f.evaluate("!!document.getElementById('card').className"): r = "이어서" in f.inner_text("#card h2"); break
            if f.evaluate("!!document.getElementById('end')&&!__g.B.state().busy&&!!__g.B.state().sel"): press("#end")
            pg.wait_for_timeout(300)
        n0 = f.evaluate("__g.B.units().filter(u=>u.side&&u.hp>0).length"); ok("지면 '이어서 싸우기'가 나옴", r)
        if r:
            press("#card .f button:nth-child(2)"); f.wait_for_function("__g.B.now()", timeout=40000)
            ok("쉬움으로 바꿔 그 자리에서 이어짐", f.evaluate("__g.EZ.on===1&&__g.B.units().filter(u=>!u.side&&u.hp>0).length===4") and f.evaluate("__g.B.units().filter(u=>u.side&&u.hp>0).length") == n0)
        # 하다가 끈 사람이 다시 켜도 이어지는지
        f.evaluate("v=>{window.__hold=1;localStorage.setItem('yeongung',JSON.stringify(v))}", {"ch": 2, "sc": 3, "top": 2, "jade": 77, "opt": {"squad": 0}}); f = at("x=1"); pg.wait_for_timeout(1200)
        ok("옛 기록은 그대로, 난이도만 쉬움으로", f.evaluate("__g.sv.jade===77&&__g.sv.opt.squad===0&&__g.sv.opt.easy===1&&__g.sv.sc===3"))
        ok("이어하기 단추", "이어" in f.inner_text("body")); ok("기록을 덮어쓰지 않음", f.evaluate("JSON.parse(localStorage.getItem('yeongung')).ch") == 2)
        # 싸우다·걷다·굴에서 나가도 그 자리부터, 미션은 깬 채로 (회장님 2026-12-26 "중간 저장도 되고 미션을 깨는것도")
        g = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); g.on("pageerror", lambda e: errs.append(str(e)[:160])); U = base + "games/yeongung/index.html"
        def go(v=None):
            if v: g.evaluate("v=>{window.__hold=1;localStorage.removeItem('msn_yeongung');localStorage.setItem('yeongung',JSON.stringify(v))}", v)
            g.goto(U); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(500)
        def start(js, n=240):
            g.tap("#page .go", force=True); g.evaluate("__g.clock.base=4;__g.clock.set()"); return till(js, n)
        def till(js, n=240):
            for _ in range(n):
                if g.evaluate(js): return True
                if g.evaluate("!!document.getElementById('dlg').className"): g.touchscreen.tap(195, 770)
                g.wait_for_timeout(200)
            return False
        ST = "JSON.stringify((s=>[s.turn,s.us.filter(u=>u.hp>0).map(u=>[u.k,u.c.i,u.c.j,u.hp,u.mp,u.done|0,u.moved|0])])(__g.B.state()))"
        go(); ok("첫 화면에 다음 미션", "환인의 시험" in g.inner_text("#page .b .qx"))
        go({"ch": 1, "sc": 3, "top": 1}); start("!!__g.B.now()")
        for _ in range(5): till("!!__g.B.now()"); g.evaluate("void __g.inp.key()"); g.wait_for_timeout(300)
        till("!!__g.B.now()"); g.wait_for_timeout(300); a = g.evaluate(ST); go(); start("!!__g.B.now()"); c = g.evaluate(ST); ok("싸우다 나가도 그 차례·그 자리·그 힘", a == c and len(a) > 60)
        go({"ch": 0, "sc": 8, "top": 0, "now": {"id": "0.8", "cv": 2}}); start("!!document.querySelector('#act button')"); ok("굴에서도 하던 날부터", "10일째" in g.inner_text("#say"))
        go({"ch": 0, "sc": 5, "top": 0}); ok("이미 해낸 미션 인정", g.evaluate("__g.Q.done('trial')&&__g.Q.k===1")); g.tap("#page .b .qx button", force=True); g.wait_for_timeout(500); ok("미션 열한 가지", g.locator(".qx-l .r").count() == 11); g.tap(".qx-l .r.n")
        till("!!__g.TW.st"); g.evaluate("__g.clock.base=4;__g.clock.set()"); g.wait_for_timeout(800); g.evaluate("__g.TW.st.head()"); till("__g.TW.st&&__g.TW.st.step==1&&!__g.TW.st.talking"); go(); start("!!__g.TW.st"); ok("마을 나들이도 이어짐", g.evaluate("__g.TW.st.step") == 1)
        for _ in range(9):
            if g.evaluate("__g.Q.done('greet')"): break
            till("__g.TW.st&&!__g.TW.st.talking&&!__g.TW.st.path"); g.evaluate("__g.TW.st&&__g.TW.st.head()"); g.wait_for_timeout(700)
        ok("모두와 인사하면 미션 성공", g.evaluate("__g.Q.done('greet')")); till("!__g.TW.st||!__g.TW.st.talking"); g.evaluate("__g.TW.st&&__g.TW.st.head()"); ok("나들이가 끝나면 첫 화면, 이야기 자리는 그대로", till("document.getElementById('page').className=='on'") and g.evaluate("__g.sv.sc===5&&__g.sv.side===null")); go(); ok("깬 미션이 남음", g.evaluate("__g.Q.k") == 2)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
