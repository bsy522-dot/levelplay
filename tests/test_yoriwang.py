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
        # 새 첫 화면: 체육 산 → 2층 → 요리 → 게임
        def hit(q): return pg.evaluate("(q)=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[0];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return e.contains(document.elementFromPoint(x,y))?[x,y]:null}", q)
        way = []
        for q in ('.lb >> 체육', '.fp[data-v="2"]', '.tc[data-v="yori"]', '.kd[data-v="game"]'):
            h = pg.evaluate("()=>{const r=[...document.querySelectorAll('#san .lb')].find(e=>e.textContent==='체육').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2-16]}") if ">>" in q else hit(q)
            way.append(bool(h)); h and pg.touchscreen.tap(*h); pg.wait_for_timeout(1300)
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "yoriwang_home.png")); ok(f"체육 산 → 요리 → 게임으로 요리왕이 열림 {way}", all(way) and pg.evaluate("()=>{const f=document.getElementById('gF');return !!f&&f.src.includes('games/yoriwang/')}"))
        if not pg.evaluate("()=>(document.getElementById('gF')||{src:''}).src.includes('games/yoriwang/')"): pg.evaluate("()=>oG('games/yoriwang/index.html','요리왕')")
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
        # 하던 요리를 두고 나갔다 와도 그 걸음부터, 미션은 깬 채로 (새 창에서 게임만 연다)
        g = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); g.on("pageerror", lambda e: errs.append(str(e)[:160])); U = base + "games/yoriwang/index.html"
        RUN = """async n=>{const y=__y;y.hand=1;let g=0;while(y.s=='cook'&&y.i<n&&g++<4000){y.bot();y.step(.05);if(y.wait||y.v=='plate'||y.k=='plate')await new Promise(r=>setTimeout(r,60));}y.hand=0;return y.i}"""
        SNAP = "JSON.stringify([__y.D.id,__y.i,__y.am,__y.logs,__y.L,+__y.G.sum.toFixed(3)])"
        g.goto(U); g.wait_for_function("window.__y&&__y.ready", timeout=60000); g.wait_for_timeout(700)
        ok("첫 화면에 다음 미션이 보임", "고르게 썰기" in g.inner_text("#msn") and not g.is_visible("#goon")); g.tap("#msn button"); g.wait_for_timeout(500)
        ok("미션 열한 가지와 '하러 가기'", g.locator(".qx-l .r[data-id], .qx-l .r").count() >= 11 and g.locator(".qx-l").get_by_text("하러 가기").count() == 1); g.tap(".qx-l .r.n"); g.wait_for_timeout(700)
        ok("하러 가기를 누르면 그 요리 시작", g.evaluate("__y.s+__y.D.id") == "cooklesson"); g.evaluate(RUN, 6); a = g.evaluate(SNAP); k = g.evaluate("__y.Q.k")
        ok(f"만드는 동안 미션이 깨짐 ({k}개)", k >= 1); g.goto(U); g.wait_for_function("window.__y&&__y.ready", timeout=60000); g.wait_for_timeout(700)
        ok("다시 오면 '이어서 하기'", "7 / 13" in g.inner_text("#goon")); g.tap("#goon"); g.wait_for_function("__y.s=='cook'&&__y.ffok!=null&&!document.querySelector('#load b')", timeout=40000)
        c = g.evaluate(SNAP); ok("그 걸음, 넣은 양, 점수 그대로" + ("" if a == c else f" {a} != {c}"), a == c and g.evaluate("__y.ffok")); ok("깬 미션도 그대로", g.evaluate("__y.Q.k") == k)
        g.evaluate(RUN, 99); g.wait_for_timeout(300); ok("이어서 끝까지 만들면 합격", g.evaluate("__y.s=='done'&&__y.ok")); ok("다 만들면 '이어서 하기'가 사라짐", g.evaluate("__y.rec.go") is None)
        bad = g.evaluate("""async()=>{const y=__y,o=[];for(const d of y.DISHES){y.goHome();y.rec.go={id:d.id,i:d.steps.length-1,n:d.steps.length,s:{},b:[],g:{sum:4,max:6,n:3,hit:1,combo:1,best:2}};await y.resume();if(!y.ffok||y.i!=d.steps.length-1)o.push(d.id);}return o}""")
        ok("열여섯 요리 모두 마지막 걸음까지 되짚어 감 " + str(bad), not bad)
        ok("옛판은 어디에도 안 걸려 있음", pg.evaluate("Promise.all(['index.html','sw.js','ia_hub.js'].map(u=>fetch(u,{cache:'no-store'}).then(r=>r.text()))).then(a=>a.every(t=>!t.includes('cooking-master')))"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
