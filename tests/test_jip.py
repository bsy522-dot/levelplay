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
        ok("새 판과 옛판 카드", pg.evaluate("()=>GMS.filter(g=>g.u.includes('jip/')||g.u.includes('house-builder')).map(g=>gameVN(g)+'|'+g.u)") == ["우리 집 짓기|games/jip/index.html", "집짓기 옛판|games/house-builder-v4.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/jip.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        def enter():
            pg.evaluate("()=>oG('games/jip/index.html','우리 집 짓기')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500); return f
        f = enter(); tap = lambda q: f.locator(q).first.tap(); box = pg.locator("#gF").bounding_box()
        at = lambda x, y, z: (lambda q: (box["x"] + q[0], box["y"] + q[1]))(f.evaluate(f"(q=>[q.x,q.y])(__g.toScreen(__g.V({x},{y},{z})))"))
        def drag(a, c, n=10):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(250)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','우리 집')")); ok("첫 화면 놀이 다섯 가지", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 5)
        tap("[data-m=new]"); pg.wait_for_timeout(1300); drag(at(-3.5, 0, -2.5), at(1.5, 0, 1.5)); a1 = f.evaluate("__g.pl.area(0)"); ok(f"손가락으로 방 긋기 {a1}㎡", a1 >= 20); tap("#un"); ok("되돌리기", f.evaluate("__g.pl.area(0)") == 0)
        tap("#home"); pg.wait_for_timeout(500); tap("[data-m=gal]"); pg.wait_for_timeout(1800); tap("#modal [data-a=brick]"); pg.wait_for_timeout(1500); ok("완성된 집 열기", f.evaluate("__g.pl.area(1)") > 20 and f.evaluate("__g.pl.f.some(q=>q.k=='stair')"))
        r0 = f.evaluate("__g.P.roof"); tap("#rf"); pg.wait_for_timeout(500); ok("지붕 열고 닫기 단추", f.evaluate("__g.P.roof") != r0)
        tap("#wa"); pg.wait_for_timeout(900); z0 = f.evaluate("[__g.me.x,__g.me.z]"); j = f.locator("#joy").bounding_box(); cx, cy = j["x"] + 66, j["y"] + 66; pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy + 45, steps=4); pg.wait_for_timeout(1200); pg.mouse.up(); z1 = f.evaluate("[__g.me.x,__g.me.z]"); ok("동그라미를 밀면 걸어감", abs(z1[0] - z0[0]) + abs(z1[1] - z0[1]) > .6); tap("#out"); pg.wait_for_timeout(400)
        n0 = f.evaluate("__g.pl.f.length"); tap("#home"); pg.wait_for_timeout(600); ok("나가면 이어서 짓기", f.evaluate("document.querySelector('[data-m=go]')!=null"))
        tap("[data-m=guide]"); pg.wait_for_timeout(1500); ok("따라 짓기 첫 단계", "해가 지나가는 길" in f.inner_text("#mis")); drag((box["x"] + 60, box["y"] + 560), (box["x"] + 360, box["y"] + 560), 24); drag((box["x"] + 60, box["y"] + 560), (box["x"] + 360, box["y"] + 560), 24); pg.wait_for_timeout(500); ok("화면을 밀면 단계가 끝남", f.locator("#mis .g").count() == 1 and f.locator("#mis .g").is_visible())
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "jip_test.png")); tap("#home"); pg.wait_for_timeout(500)
        tap("[data-m=hanok]"); pg.wait_for_timeout(1300); ok("한옥 첫 단계", "기단" in f.inner_text("#mis")); tap("#home"); pg.wait_for_timeout(500); tap("[data-m=go]"); pg.wait_for_timeout(900); ok("다른 놀이를 하고 와도 내 집 그대로", f.evaluate("__g.pl.f.length") == n0)
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('jipHouse'):document.documentElement.innerHTML.includes(\"'jipHouse'\")"))
        tap("#home"); pg.wait_for_timeout(400); tap("#home2"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/jip/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
