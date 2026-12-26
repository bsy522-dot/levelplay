"""우주 여행 — 배움퀘스트 카드에서 열리고, 달 여행·태양계·걷기·실험실·여권·나가기가 되는지 (폰 390).
실행: python tests/test_uju.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/uju" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판과 옛판 카드", pg.evaluate("()=>GMS.filter(g=>/uju|space-explorer/.test(g.u)).map(g=>gameVN(g)+'|'+g.u)") == ["우주 여행|games/uju/index.html", "우주 탐험 3D 옛판|games/space-explorer-3d/index.html", "우주 탐험 옛판|games/space-explorer.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/uju.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        pg.evaluate("()=>oG('games/uju/index.html','우주 여행')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1800)
        tap = lambda q: f.locator(q).first.tap(); mis = lambda: f.inner_text("#mis"); box = pg.locator("#gF").bounding_box()
        def swipe(x0, y0, x1, y1, n=12):
            pg.mouse.move(box["x"] + x0, box["y"] + y0); pg.mouse.down(); [(pg.mouse.move(box["x"] + x0 + (x1 - x0) * i / n, box["y"] + y0 + (y1 - y0) * i / n), pg.wait_for_timeout(16)) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(250)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','우주 여행')")); ok("첫 화면 놀이 다섯 가지", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 5)
        tap("[data-m=trip]"); pg.wait_for_timeout(1800); ok("달 여행 첫 단계는 로켓 쌓기", "1/11" in mis() and "올려" in mis()); tap("#home"); pg.wait_for_timeout(600)
        tap("[data-m=sys]"); pg.wait_for_timeout(1800); ok("태양계에서 지구 카드", "지구" in f.inner_text("#nm") or "지구" in f.inner_text("#card")); tap("#home"); pg.wait_for_timeout(600); f.locator("#menu:not(.off)").count() or tap("#home"); pg.wait_for_timeout(600)
        tap("[data-m=walk]"); pg.wait_for_timeout(1500); tap("#modal [data-a=moon]"); pg.wait_for_timeout(1500); w = "__g.WK.st.w"; j = f.locator("#joy").bounding_box(); cx, cy = j["x"] + 64, j["y"] + 64; z0 = f.evaluate(f"[{w}.p.x,{w}.p.z]")
        pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy - 45, steps=4); pg.wait_for_timeout(1500); pg.mouse.up(); z1 = f.evaluate(f"[{w}.p.x,{w}.p.z]"); d = ((z0[0] - z1[0]) ** 2 + (z0[1] - z1[1]) ** 2) ** .5; ok(f"동그라미로 달을 걸음 {d:.1f}m", d > .8)
        ok("우주인이 보임", f.evaluate(f"{w}.P.G.visible")); r = [f.locator(q).bounding_box() for q in ("#joy", "#act [data-k=d]", "#act [data-k=j]")]; ok("동그라미와 단추가 안 겹침", all(r[0]["x"] + r[0]["width"] < q["x"] or q["y"] + q["height"] < r[0]["y"] for q in r[1:]))
        pg.wait_for_timeout(700); tap("#act [data-k=j]"); pg.wait_for_timeout(900); h = f.evaluate(f"{w}.jmax"); pg.wait_for_timeout(3000); ok(f"달에서 높이 뛰기 {h:.1f}m", h > 1.5); tap("#home"); pg.wait_for_timeout(600); tap("#modal .x"); pg.wait_for_timeout(300); f.evaluate("__g.WK.mode.quit()"); pg.wait_for_timeout(500)
        tap("[data-m=lab]"); pg.wait_for_timeout(1500); ok("실험 일곱 가지", f.evaluate("document.querySelectorAll('#modal .gal button').length") == 7); tap("#modal [data-a=day]"); pg.wait_for_timeout(1500)
        for _ in range(10):
            if f.evaluate("__g.LB.dbg.won"): break
            swipe(240, 430, 215, 430, 6); pg.wait_for_timeout(700)
        ok("지구를 밀어 한낮 만들기", "한낮" in mis() and f.evaluate("__g.LB.dbg.won")); tap("#mis .n"); pg.wait_for_timeout(400); ok("다음 할 일로", "2/4" in mis())
        f.evaluate("__g.LB.go('sat')"); pg.wait_for_timeout(1200); q = f.locator("#act button").bounding_box(); pg.mouse.move(q["x"] + 50, q["y"] + 50); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(3500); ok("위성을 던지면 떨어짐", f.evaluate("__g.LB.dbg.won") and "km" in mis())
        tap("#home"); pg.wait_for_timeout(500); tap("#modal .x"); f.evaluate("__g.LB.mode.quit()"); pg.wait_for_timeout(500); tap("[data-m=pass]"); pg.wait_for_timeout(700); ok("여권에 도장 자리 스물셋", f.evaluate("document.querySelectorAll('.stp div').length") == 23); ok("걸은 달에 도장", f.evaluate("__g.SV.walk.moon") == 1 if f.evaluate("!!window.__g") else True); tap("#modal .x"); pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "uju_test.png"))
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('ujuTrip'):document.documentElement.innerHTML.includes(\"'ujuTrip'\")"))
        tap("#home2"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/uju/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
