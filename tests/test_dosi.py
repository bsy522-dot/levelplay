"""우리 도시 — 배움퀘스트 카드에서 열리고, 안내·짓기·되돌리기·나가기·이어 하기가 되는지 (폰 390).
실행: python tests/test_dosi.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "dosi" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판 카드", pg.evaluate("()=>GMS.filter(g=>g.u.includes('dosi')||g.u.includes('simcity')).map(g=>gameVN(g)+'|'+g.u)") == ["우리 도시|games/dosi/index.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/dosi.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        def enter():
            pg.evaluate("()=>oG('games/dosi/index.html','우리 도시')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500); return f
        f = enter(); tap = lambda q: f.locator(q).first.tap()
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','우리 도시')")); ok("첫 화면 놀이 네 가지", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 4); ok('첫 화면 미션 띠', '첫 이웃이 이사 와요' in f.inner_text('#msn'))
        ok("예시 도시가 보임", f.evaluate("__g.G.b.length") > 500 and f.evaluate("__g.G.b.filter(b=>b.c<0).length") == 0)
        tap("[data-m=ex]"); pg.wait_for_timeout(1500); f.evaluate("__g.showB(__g.G.b.find(b=>b.k=='water'))"); tap("#card [data-a=tour]"); pg.wait_for_timeout(300); ok("정수장 속 들여다보기", "뭉치기" in f.inner_text("#card"))
        for _ in range(5): tap("#card [data-a=n]"); pg.wait_for_timeout(120)
        ok("다섯 단계 뒤 닫힘", f.evaluate("document.getElementById('card').className") == "p"); ok("미션: 정수장 끝까지", f.evaluate("__g.Q.done('inside')")); tap("#dg"); pg.wait_for_timeout(700); ok("땅속 보기", f.evaluate("__g.P.dig")); f.wait_for_function("__g.Q.done('under')", timeout=20000); ok("미션: 땅속 세 가지 줄", True); tap("#dg"); tap("#ov"); pg.wait_for_timeout(300); tap("#modal [data-a=fire]"); ok("소방차 7분 지도", f.evaluate("__g.P.view") == "fire"); tap("#home"); pg.wait_for_timeout(500)
        tap("[data-m=guide]"); pg.wait_for_timeout(1500); ok("안내 첫 단계", "길부터 내요" in f.inner_text("#mis")); tap("#bar [data-c=road]"); pg.wait_for_timeout(700)
        n0 = f.evaluate("__g.M.K.filter(k=>k==1).length"); box = pg.locator("#gF").bounding_box(); x, y = box["x"] + 195, box["y"] + 480; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 60, y, steps=4); pg.mouse.up(); n1 = f.evaluate("__g.M.K.filter(k=>k==1).length"); ok(f"길 긋기 {n0}→{n1}", n1 > n0); tap("#un"); ok("되돌리기", f.evaluate("__g.M.K.filter(k=>k==1).length") == n0)
        # 파란 칸을 톡 눌러도 그 한 칸만(저절로 이어 칠해 주지 않음), 손 그림이 긋는 대로 그으면 한 줄
        def path():   # 손 그림이 지나가는 길
            L = [q for q in (pg.wait_for_timeout(60) or f.evaluate("(e=>+e.style.opacity>0?[parseFloat(e.style.left),parseFloat(e.style.top)]:null)(document.getElementById('hand'))") for _ in range(75)) if q]; a = min(L, key=lambda q: q[0] + q[1] * .01) if L else None; return (a, max(L, key=lambda q: abs(q[0] - a[0]) + abs(q[1] - a[1]))) if a else None
        pg.wait_for_timeout(900); h = path(); ok(f"손 그림이 긋는 길을 보여 줌 {h}", h and abs(h[0][0] - h[1][0]) + abs(h[0][1] - h[1][1]) > 40); bb = pg.locator("#gF").bounding_box(); m0 = f.evaluate("__g.G.money")
        pg.touchscreen.tap(bb["x"] + (h[0][0] + h[1][0]) / 2, bb["y"] + (h[0][1] + h[1][1]) / 2); pg.wait_for_timeout(1300); n1 = f.evaluate("__g.M.K.filter(k=>k==1).length"); ok(f"톡 한 번은 한 칸만 {n1 - n0}", n1 - n0 <= 1)
        h = path(); pg.mouse.move(bb["x"] + h[0][0], bb["y"] + h[0][1]); pg.mouse.down(); pg.mouse.move(bb["x"] + h[1][0], bb["y"] + h[1][1], steps=14); pg.mouse.up(); pg.wait_for_timeout(500); n2 = f.evaluate("__g.M.K.filter(k=>k==1).length"); ok(f"손 그림대로 그으면 한 줄 {n2 - n1}칸", n2 - n1 >= 3)
        f.evaluate("()=>{for(const [i,j] of __g.HR)__g.sim.setKind(i,j,1,{});__g.sim.relink()}"); f.wait_for_function("document.getElementById('modal').classList.contains('on')", timeout=15000); ok("단계가 끝나면 옛날 이야기", "바둑판" in f.inner_text("#modal")); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "dosi_test.png")); tap("#modal [data-a=ok]"); pg.wait_for_timeout(600); ok("다음 단계", "집 지을 땅" in f.inner_text("#mis"))
        f.evaluate("()=>{const v=__g.vw;v.x=-6;v.z=9;v.d=17;__g.day.set(15)}"); tap("#home"); pg.wait_for_timeout(500); ok("중간에 나가면 첫 화면·이어 하기", f.evaluate("document.querySelector('[data-m=load]')!=null")); f = enter() if f.is_detached() else f
        tap("[data-m=load]"); pg.wait_for_timeout(900); ok("이어 하면 두 번째 단계", "집 지을 땅" in f.inner_text("#mis")); f.evaluate("__g.startRain(0)"); pg.wait_for_timeout(400); f.evaluate("__g.stopRain()")
        # 시장님 도시: 보던 자리와 시각까지 그대로, 이웃이 이사 오면 미션 하나, 첫 장을 다 깨면 대관람차
        f.evaluate("()=>{__g.P.mode='mayor';__g.G.free=1;const {sim,HH,G}=__g,p=(k,i,j)=>{const m=__g.spot(k,i,j);sim.put(k,0,Math.min(...m.map(q=>q[0])),Math.min(...m.map(q=>q[1])),0,{now:1})};for(let j=19;j<33;j++)sim.setKind(23,j,1,{});sim.relink();p('water',24,20);p('wind',31,35);for(const [i,j] of HH)sim.setKind(i,j,2,{});sim.relink();for(let i=0;i<500;i++)__g.tick(.1,0)}")
        pg.wait_for_timeout(1500); ok(f"이웃이 이사 옴 {f.evaluate('__g.G.pop')}명", f.evaluate("__g.G.pop") > 0 and f.evaluate("__g.Q.done('light')"))
        f.evaluate("()=>{const v=__g.vw;v.x=-6;v.z=9;v.d=17;__g.day.set(15)}"); pg.wait_for_timeout(300); f.evaluate("()=>{__g.P.spd=0}"); tap("#home"); pg.wait_for_timeout(500); tap("[data-m=load]"); pg.wait_for_timeout(1200)
        v = f.evaluate("[__g.vw.x,__g.vw.z,__g.vw.d,__g.day.h]"); ok(f"보던 자리와 시각 그대로 {[round(a, 1) for a in v]}", abs(v[0] + 6) < .3 and abs(v[1] - 9) < .3 and abs(v[2] - 17) < .5 and 14.8 < v[3] < 16)
        # 도시 살림: 위 정보 칸을 누르면 들어오는 돈·나가는 돈. 장부 합이 하루 +/- 와 맞는다
        tap("#pp"); pg.wait_for_timeout(400); T = f.inner_text("#modal"); g = f.evaluate("[__g.G.inc*6,__g.G.out*6]"); ok(f"도시 살림 창 (들어옴 {g[0]:.1f}억, 나감 {g[1]:.1f}억)", "도시 살림" in T and "집에서 낸 세금" in T and "하루에" in T and g[0] >= 0 and g[1] > 0); tap("#modal [data-a=_]"); pg.wait_for_timeout(200)
        # 새로 넣은 옛이야기 셋: 모형이 그려지고 글이 나온다
        for k, w in (("fact", "경공장"), ("tech", "자격루"), ("park", "탑골공원")): f.evaluate("k=>__g.story(k)", k); pg.wait_for_timeout(500); t = f.inner_text("#modal"); ok(f"옛이야기 {w}", w in t and f.locator("#modal canvas").count() == 1); tap("#modal [data-a=ok]"); pg.wait_for_timeout(250)
        x0 = pg.evaluate("U.xp+U.lv*100000"); f.evaluate("()=>{__g.Q.hit('walk')}"); pg.wait_for_timeout(400); x1 = pg.evaluate("U.xp+U.lv*100000"); ok(f"미션을 깨면 첫 화면 경험치가 오름 {x0}→{x1}", x1 > x0); f.wait_for_function("document.querySelector('.qx-c .ok')", timeout=30000); pg.wait_for_timeout(600); f.locator(".qx-c .ok").tap(force=True); pg.wait_for_timeout(900); ok("첫 장 선물 대관람차", f.evaluate("__g.P.tool&&__g.P.tool.k") == "wheel")
        for _ in range(12):
            if f.evaluate("__g.G.b.some(b=>b.k=='wheel')"): break
            q = f.evaluate("()=>{const e=document.getElementById('hand');return e.style.opacity=='1'?[parseFloat(e.style.left),parseFloat(e.style.top)]:null}")
            if q: b0 = pg.locator("#gF").bounding_box(); pg.touchscreen.tap(b0["x"] + q[0], b0["y"] + q[1])
            pg.wait_for_timeout(700)
        ok("손 그림을 따라 누르면 지어짐", f.evaluate("__g.G.b.some(b=>b.k=='wheel')")); f.evaluate("()=>{for(let i=0;i<120;i++)__g.tick(.1,0);__g.goTop(__g.G.b.find(b=>b.k=='wheel'))}"); pg.wait_for_timeout(500); ok("대관람차 타기", f.evaluate("!!__g.P.top")); tap("#card [data-a=d]"); ok("내려오기", not f.evaluate("!!__g.P.top"))
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('dosiCity'):document.documentElement.innerHTML.includes(\"'dosiCity'\")"))
        tap("#home"); pg.wait_for_timeout(400); tap("#home2"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/dosi/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
