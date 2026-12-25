"""복싱 — 배움퀘스트 카드에서 열리고, 목록·콤비네이션·중간에 나가기·시합·기록이 되는지 (폰 390).
실행: python tests/test_boxing.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "boxing" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판과 옛판 카드", pg.evaluate("()=>GMS.filter(g=>gameVN(g).startsWith('복싱')).map(g=>gameVN(g)+'|'+g.u)") == ["복싱|games/boxing/index.html", "복싱 옛판|games/boxing-trainer-v5.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/boxing.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        pg.evaluate("()=>oG('games/boxing/index.html','복싱')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','복싱')")); ok("첫 화면 놀이 네 가지", f.evaluate("document.querySelectorAll('#menu.on .m>button').length") == 4)
        tap = lambda q: f.locator(q).first.tap()
        tap("#set"); pg.wait_for_timeout(500); ok("첫 화면에서 설정이 눌림", "설정" in f.inner_text("#card")); tap("#card .bt.go"); pg.wait_for_timeout(400)
        tap("#menu [data-m=combo]"); pg.wait_for_timeout(600); n = f.locator("#card .it").count(); ok(f"콤비네이션 목록 {n}가지", n == 22); tap('#card [data-v="0-0"]')
        # 빛나는 단추를 따라 누르면 끝까지 간다
        t0 = time.time(); done = False
        while time.time() - t0 < 90:
            s = f.evaluate("""()=>{if(document.getElementById('card').classList.contains('on'))return 'card';if(document.getElementById('ctl').classList.contains('off'))return '';
                const w=document.querySelector('#ctl .want'),c=document.querySelector('#chips:not(.off) .ch.on');return w?w.dataset.m:c?(c.textContent.includes('투')?'cross':'jab'):''}""")
            if s == "card": done = True; break
            if s: tap(f"#ctl [data-m={s}]") if s not in ("jab", "cross") else f.locator(f"#p{'l' if s == 'jab' else 'r'}").tap()
            pg.wait_for_timeout(140)
        ok(f"원투를 끝까지 따라 하기 ({time.time() - t0:.0f}초)", done); pg.wait_for_timeout(500); ok("별과 빠르기", "초" in f.inner_text("#card") and "★" in f.inner_text("#card"))
        ok("기록이 남음", (f.evaluate("JSON.parse(localStorage.getItem('boxingGym')||'{}').star||{}")).get("0-0", 0) >= 1)
        f.locator("#card .bt", has_text="그만하기").tap(); pg.wait_for_timeout(900); ok("그만하면 첫 화면", f.evaluate("document.getElementById('menu').className") == "on")
        tap("#menu [data-m=fight]"); pg.wait_for_timeout(500); tap('#card [data-v="0"]'); f.wait_for_function("__g.op&&document.getElementById('ct')&&document.getElementById('ct').textContent<'0:45'", timeout=20000)
        h0 = f.evaluate("parseFloat(document.getElementById('ho').style.width)")
        for m in ("hookL", "bodyL", "jab", "hookL", "bodyR", "cross") * 2: f.evaluate("m=>__g.fire(m)", m); pg.wait_for_timeout(330)
        ok("시합에서 주먹이 들어감", f.evaluate("parseFloat(document.getElementById('ho').style.width)") < h0)
        d = f.evaluate("(()=>{const a=__g.me.P,b=__g.op.P,x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);return [(Math.sin(a.ry)*x+Math.cos(a.ry)*z)/l,-(Math.sin(b.ry)*x+Math.cos(b.ry)*z)/l]})()")
        ok(f"두 선수가 서로 마주 봄 {d[0]:.2f} {d[1]:.2f}", min(d) > .9); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "boxing_test.png"))
        tap("#home"); pg.wait_for_timeout(1300); ok("시합 중에 나가면 첫 화면", f.evaluate("document.getElementById('menu').className") == "on")
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
