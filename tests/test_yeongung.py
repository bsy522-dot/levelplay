"""한국사 영웅전 — 배움퀘스트 카드에서 열리고, 첫 이야기·마을 걷기·말 걸기·칸 싸움·이어하기가 되는지 (폰 390).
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
        f = at("at=0.1&k=2"); f.wait_for_function("__g.TW.st", timeout=30000); pg.wait_for_timeout(900)
        a = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()"); bx = f.query_selector("#joy").bounding_box()
        pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); pg.mouse.down(); pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + 6); pg.wait_for_timeout(700); pg.mouse.up(); c = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()")
        ok("조이스틱으로 걷기", ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) ** .5 > .3); ok("다음 할 일 안내", len(f.inner_text("#say").strip()) > 3)
        f = at("at=0.4&k=3")
        for _ in range(60):   # 싸움 앞 이야기 넘기기
            if f.evaluate("(()=>{const s=__g.B.state();return !!s.M&&!s.busy&&!s.over&&s.turn>0})()"): break
            tap(195, 780); pg.wait_for_timeout(350)
        st = f.evaluate("(()=>{const s=__g.B.state();return {turn:s.turn,n:s.us.length}})()"); ok("칸 싸움이 시작됨 " + str(st), bool(st) and st["turn"] >= 1 and st["n"] >= 6)
        u = f.evaluate("(()=>{const u=__g.B.units().find(u=>!u.side);const s=__g.toScreen(u.P.G.position.clone().add(__g.V(0,.4,0)),innerWidth,innerHeight);return [s.x,s.y]})()"); tap(*u)
        try: f.wait_for_function("document.querySelectorAll('#act button').length>0", timeout=6000); r = True
        except Exception: r = False
        ok("사람을 누르면 할 일이 나옴", r); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "yeongung_test.png"))
        # 하다가 끈 사람이 다시 켜도 이어지는지
        f.evaluate("v=>localStorage.setItem('yeongung',JSON.stringify(v))", {"ch": 2, "sc": 3, "top": 2}); f = at("x=1"); pg.wait_for_timeout(1200)
        ok("이어하기 단추", "이어" in f.inner_text("body")); ok("기록을 덮어쓰지 않음", f.evaluate("JSON.parse(localStorage.getItem('yeongung')).ch") == 2)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
