"""요리왕 — 배움퀘스트 카드에서 열려 대파가 썰리는지, 손님 주문을 받는지, 옛판이 남아 있지 않은지 (폰 390).
실행: python tests/test_yoriwang.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "yoriwang" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        cards = pg.evaluate("()=>GMS.filter(g=>g.nm.startsWith('요리왕')).map(g=>[g.nm,g.u])"); print(cards)
        ok("카드 한 장", [c[1] for c in cards] == ["games/yoriwang/index.html"])
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(800)
        pg.get_by_text("마음·건강", exact=True).first.tap(); pg.wait_for_timeout(1000); pg.get_by_text("게임", exact=True).locator("visible=true").first.tap(); pg.wait_for_timeout(1000); T = os.environ.get("TEMP", "."); pg.screenshot(path=os.path.join(T, "yoriwang_list.png"))
        hit = pg.evaluate("""()=>{const e=[...document.querySelectorAll('[onclick*="games/yoriwang/index.html"],button,a,[role=button],[onclick]')].filter(e=>e.offsetParent&&/^\\s*요리왕(?!\\s*옛판)/.test(e.innerText||'')).filter(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return q&&(e.contains(q)||q.contains(e))})[0];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.innerText.slice(0,40)]}"""); print("카드", hit)
        ok("마음·건강 안에서 요리왕 카드가 보임", bool(hit))
        if hit: pg.touchscreen.tap(hit[0], hit[1])
        else: pg.evaluate("()=>oG('games/yoriwang/index.html','요리왕')")
        f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__y&&__y.ready", timeout=30000); pg.wait_for_timeout(1200)
        bx = pg.query_selector("#gF").bounding_box(); x, y = bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] * .6
        pg.touchscreen.tap(x, y); pg.wait_for_timeout(1500); ok("요리 카드를 누르면 도마로", f.evaluate("__y.s+__y.v") == "cookcut")
        ok("첫 카드는 '첫 요리 배우기'이고 칼 옆에 화살표가 뜸", f.evaluate("__y.D.id") == "lesson" and f.locator("#ar").is_visible())
        for _ in range(6): f.wait_for_function("!__y.cue||__y.cue.now", timeout=5000); pg.touchscreen.tap(x, y); pg.wait_for_timeout(200)
        n = f.evaluate("__y.cuts.length"); ok(f"고리에 맞춰 누르면 썰림 ({n}번)", n >= 4); ok("딱 맞춘 손길과 연속이 올라감", f.evaluate("__y.G.hit>=3&&__y.G.best>=2"))
        ok("요리마다 난이도가 있고 쉬운 것부터", f.evaluate("__y.DISHES.every((d,i,a)=>d.lv>=0&&(!i||a[i-1].lv<=d.lv))")); ok("요리 열여섯 가지와 완성 사진", f.evaluate("Promise.all(__y.DISHES.map(d=>fetch('./t/d_'+d.id+'.jpg').then(r=>r.ok))).then(a=>a.length>=16&&a.every(Boolean))"))
        f.locator("#tab").tap(); ok("조리법 종이", "대파" in f.locator("#sheet").inner_text()); f.locator("#qt").tap(); pg.wait_for_timeout(600); ok("다른 요리 고르기로 돌아옴", f.evaluate("__y.s") == "home")
        ok("글꼴", f.evaluate("document.fonts.check('700 40px \"Gowun Batang\"','요리왕')")); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "yoriwang_hub.png"))
        f.locator("#open").tap(); pg.wait_for_timeout(400); t = f.locator("#sheet").inner_text(); ok("손님 받기를 누르면 주문표", "손님 부탁" in t and "첫 번째 손님" in t); f.locator("#go").tap(); pg.wait_for_timeout(1200); ok("주문받은 요리 시작", f.evaluate("__y.s") == "cook")
        ok("옛판은 어디에도 안 걸려 있음", pg.evaluate("Promise.all(['index.html','sw.js','ia_hub.js'].map(u=>fetch(u,{cache:'no-store'}).then(r=>r.text()))).then(a=>a.every(t=>!t.includes('cooking-master')))"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
