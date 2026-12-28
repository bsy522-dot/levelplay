"""우리 집 짓기 — 배움퀘스트 카드에서 열리고, 방 긋기·되돌리기·지붕·걷기·따라 짓기·한옥·이어 하기·나가기가 되는지 (폰 390).
실행: python tests/test_jip.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/jip" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판 카드", pg.evaluate("()=>GMS.filter(g=>g.u.includes('jip/')||g.u.includes('house-builder')).map(g=>gameVN(g)+'|'+g.u)") == ["우리 집 짓기|games/jip/index.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/jip.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        def enter():
            pg.evaluate("()=>oG('games/jip/index.html','우리 집 짓기')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500); return f
        f = enter(); tap = lambda q: f.locator(q).first.tap(); box = pg.locator("#gF").bounding_box()
        at = lambda x, y, z: (lambda q: (box["x"] + q[0], box["y"] + q[1]))(f.evaluate(f"(q=>[q.x,q.y])(__g.toScreen(__g.V({x},{y},{z})))"))
        def drag(a, c, n=10):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(250)
        def move(L):   # 손 그림이 보여 주는 길을 그대로 따라 움직인다(점 하나면 톡)
            P = [(box["x"] + q[0], box["y"] + q[1]) for q in L]
            if len(P) < 2 or max(abs(q[0] - P[0][0]) + abs(q[1] - P[0][1]) for q in P) < 14: pg.touchscreen.tap(*P[0]); return
            pg.mouse.move(*P[0]); pg.mouse.down()
            for a, c in zip(P, P[1:]):
                m = max(3, int((abs(c[0] - a[0]) + abs(c[1] - a[1])) / 14))
                for k in range(1, m + 1): pg.mouse.move(a[0] + (c[0] - a[0]) * k / m, a[1] + (c[1] - a[1]) * k / m); pg.wait_for_timeout(12)
            pg.mouse.up()
        def hand():
            L = f.evaluate("()=>{const L=__g.P.hand&&__g.P.hand.hint&&__g.P.hand.hint();return L&&L.length?L.map(q=>[q[0],q[1]]):null}"); L and move(L); pg.wait_for_timeout(160 if L else 400)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','우리 집')")); ok("첫 화면 고를 것 셋과 미션 띠", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 3 and "미션 0 / 11" in f.inner_text("#msn"))
        tap("[data-m=new]"); pg.wait_for_timeout(1300); drag(at(-3.5, 0, -2.5), at(1.5, 0, 1.5)); a1 = f.evaluate("__g.pl.area(0)"); ok(f"손가락으로 방 긋기 {a1}㎡", a1 >= 20); tap("#un"); ok("되돌리기", f.evaluate("__g.pl.area(0)") == 0)
        tap("#home"); pg.wait_for_timeout(500); tap("[data-m=more]"); pg.wait_for_timeout(400); tap("#modal [data-a=gal]"); pg.wait_for_timeout(1800); tap("#modal [data-a=brick]"); pg.wait_for_timeout(1500); ok("완성된 집 열기", f.evaluate("__g.pl.area(1)") > 20 and f.evaluate("__g.pl.f.some(q=>q.k=='stair')"))
        r0 = f.evaluate("__g.P.roof"); tap("#rf"); pg.wait_for_timeout(500); ok("지붕 열고 닫기 단추", f.evaluate("__g.P.roof") != r0)
        tap("#wa"); pg.wait_for_timeout(900); z0 = f.evaluate("[__g.me.x,__g.me.z]"); j = f.locator("#joy").bounding_box(); cx, cy = j["x"] + 66, j["y"] + 66; pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy + 45, steps=4); pg.wait_for_timeout(1200); pg.mouse.up(); z1 = f.evaluate("[__g.me.x,__g.me.z]"); ok("동그라미를 밀면 걸어감", abs(z1[0] - z0[0]) + abs(z1[1] - z0[1]) > .6); tap("#out"); pg.wait_for_timeout(400)
        n0 = f.evaluate("__g.pl.f.length"); tap("#home"); pg.wait_for_timeout(600); ok("나가면 이어서 짓기", f.evaluate("document.querySelector('[data-m=go]')!=null"))
        tap("[data-m=guide]"); pg.wait_for_timeout(1500); ok("따라 짓기 첫 단계", "해가 지나가는 길" in f.inner_text("#mis")); drag((box["x"] + 60, box["y"] + 560), (box["x"] + 360, box["y"] + 560), 24); drag((box["x"] + 60, box["y"] + 560), (box["x"] + 360, box["y"] + 560), 24); pg.wait_for_timeout(500); ok("화면을 밀면 단계가 끝남", f.locator("#mis .g").count() == 1 and f.locator("#mis .g").is_visible())
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "jip_test.png")); tap("#home"); pg.wait_for_timeout(500)
        tap("[data-m=more]"); pg.wait_for_timeout(400); tap("#modal [data-a=hanok]"); pg.wait_for_timeout(1300); ok("한옥 첫 단계", "기단" in f.inner_text("#mis")); tap("#home"); pg.wait_for_timeout(500)
        # 초가집: 손 그림이 보여 주는 대로 손을 움직여 일곱 단계 → 문제 세 개. 중간에 나갔다 와도 그 단계부터
        tap("[data-m=more]"); pg.wait_for_timeout(400); tap("#modal [data-a=choga]"); pg.wait_for_timeout(1300); ok("초가집 첫 단계", "땅 다지기" in f.inner_text("#mis")); seen = []
        for s in range(7):
            t0 = f.inner_text("#mis h3")
            for i in range(60):
                if f.evaluate("document.getElementById('mis').className.includes('fin')"): break
                if s in (2, 4) and i < 4: pg.touchscreen.tap(box["x"] + box["width"] * .5, box["y"] + box["height"] * .55); pg.wait_for_timeout(700); i == 3 and ok(f"{t0}: 톡톡 누르기만으로는 안 끝남", not f.evaluate("document.getElementById('mis').className.includes('fin')")); continue
                hand()
            else: break
            seen.append(t0); pg.wait_for_timeout(300); tap("#mis .n"); pg.wait_for_timeout(900)
            if s == 2: tap("#home"); pg.wait_for_timeout(700); ok("초가집을 짓다 나가면 이어서 짓기", "초가" in f.inner_text("#menu")); tap("[data-m=cc]"); pg.wait_for_timeout(1300); ok("나갔다 와도 넷째 단계부터", "흙벽" in f.inner_text("#mis"))
        ok(f"초가집 일곱 단계를 손 그림대로 움직여 끝까지 {len(seen)}", len(seen) == 7); pg.wait_for_timeout(3200); tap("#modal [data-a=q]"); pg.wait_for_timeout(500); right = ["볏짚", "처마 끝, 아래부터", "썬 짚"]; pos = []
        for i, r in enumerate(right):
            B = f.locator("#modal .qz button"); T = [B.nth(k).inner_text() for k in range(3)]; pos.append(T.index(r)); ok(f"문제 {i + 1} 단추 높이 {B.first.bounding_box()['height']:.0f}", B.first.bounding_box()["height"] >= 52)
            if i == 1: B.nth((T.index(r) + 1) % 3).tap(); pg.wait_for_timeout(300); ok("틀린 답은 흐려지고 다시 고를 수 있음", f.locator("#modal .qz .n").count() == 1 and f.locator("#modal .qz .y").count() == 0)
            B.nth(T.index(r)).tap(); pg.wait_for_timeout(300); ok("맞히면 까닭이 나옴", len(f.inner_text("#modal .qw")) > 10); tap("#modal [data-a=n]"); pg.wait_for_timeout(500)
        ok(f"문제를 다 풀면 처음 화면 (답 자리 {pos})", f.evaluate("document.querySelector('[data-m=more]')!=null&&document.querySelector('[data-m=more]').offsetParent!=null")); tap("[data-m=go]"); pg.wait_for_timeout(900); ok("다른 놀이를 하고 와도 내 집 그대로", f.evaluate("__g.pl.f.length") == n0)
        # 식구가 보이고, 보던 자리·시각이 다시 열어도 그대로
        ok("식구 넷이 화면에 있음", f.evaluate("__g.fam.L.length==4&&__g.fam.L.every(q=>q.d.G.parent&&q.d.G.position.lengthSq()>0)"))
        f.evaluate("()=>{__g.setRoof(0);__g.look(2,1,17,.8,.9,.6);__g.day.set(19.6);__g.season(3)}"); pg.wait_for_timeout(300); st = "[__g.vw.x,__g.vw.d,__g.vw.y,__g.day.h,__g.P.roof,__g.P.season].map(q=>+q.toFixed(1))"; a = f.evaluate(st)
        tap("#home"); pg.wait_for_timeout(500); tap("#home2"); pg.wait_for_timeout(1200); f = enter(); tap("[data-m=go]"); pg.wait_for_timeout(900); b2 = f.evaluate(st); ok(f"다시 열어도 보던 자리·시각 그대로 {b2}", a == b2)
        # 미션: 손 그림만 따라 첫 장 → 강아지
        cue = "()=>{const c=__g.Q.gd();return c&&c[0]?c[0]:null}"
        def follow(cond, n=20):
            for i in range(n):
                if f.evaluate(cond): return i + 1
                q = f.evaluate(cue); q and move(q); pg.wait_for_timeout(1000)
            return 0
        def go(i): f.evaluate("()=>__g.Q.open()"); pg.wait_for_timeout(300); tap(f"[data-q={i}]"); pg.wait_for_timeout(2300)
        f.evaluate("()=>__g.Q.open()"); pg.wait_for_timeout(300); ok("미션 목록 열한 개, 하러 가기는 하나", f.locator(".qx-l .r").count() == 11 and f.locator(".qx-l .r em").count() == 1); f.evaluate("()=>__g.Q.shut()")
        go("inside"); ok("손만 따라 집 안 걷기", follow("__g.Q.done('inside')")); f.evaluate("()=>{delete __g.Q.S.d.room;__g.Q.hit('base');__g.P.got.guide=1}"); pg.wait_for_timeout(3500); go("room"); ok("손만 따라 그어 방 그리기", follow("__g.Q.done('room')")); 
        f.wait_for_selector(".qx-c.on .ok", timeout=15000); pg.wait_for_timeout(1500); f.locator(".qx-c .ok").tap(force=True); pg.wait_for_timeout(1500); ok("첫 장을 다 깨면 강아지가 생김", f.evaluate("__g.Q.has(0)&&!!__g.pet&&__g.pet.q.d.G.visible")); ok("강아지를 누르면 좋아함", follow("!__g.Q.act", 8))
        go("up"); ok("손만 따라 2층 올리고 계단 오르기", follow("__g.Q.done('up')", 24)); tap("#out"); pg.wait_for_timeout(400)
        go("gma"); ok("손만 따라 할머니 집 짓기", follow("__g.Q.done('gma')", 45)); pg.wait_for_timeout(600); f.evaluate("()=>document.querySelector('#modal [data-a=x]')?.click()"); pg.wait_for_timeout(400)
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('jipHouse'):document.documentElement.innerHTML.includes(\"'jipHouse'\")"))
        tap("#home"); pg.wait_for_timeout(400); tap("#home2"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/jip/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
