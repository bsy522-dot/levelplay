"""우주 여행 — 배움퀘스트 카드에서 열리고, 달 여행·태양계·걷기·실험실·여권·미션·이어 하기·나가기가 되는지 (폰 390).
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
        ok("새 판 카드", pg.evaluate("()=>GMS.filter(g=>/uju|space-explorer/.test(g.u)).map(g=>gameVN(g)+'|'+g.u)") == ["우주 여행|games/uju/index.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/uju.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        pg.evaluate("()=>oG('games/uju/index.html','우주 여행')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1800)
        tap = lambda q: f.locator(q).first.tap(); mis = lambda: f.inner_text("#mis"); box = pg.locator("#gF").bounding_box()
        def swipe(x0, y0, x1, y1, n=12):
            pg.mouse.move(box["x"] + x0, box["y"] + y0); pg.mouse.down(); [(pg.mouse.move(box["x"] + x0 + (x1 - x0) * i / n, box["y"] + y0 + (y1 - y0) * i / n), pg.wait_for_timeout(16)) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(250)
        def walk(goal, done, n=90):   # 왼쪽 동그라미를 직접 밀어 걸어간다
            j = f.locator("#joy").bounding_box(); jx, jy = j["x"] + j["width"] / 2, j["y"] + j["height"] / 2; pg.mouse.move(jx, jy); pg.mouse.down()
            for _ in range(n):
                if f.evaluate(done): break
                d = f.evaluate("()=>{const w=__g.WK.st.w,g=" + goal + ";if(!g)return null;const a=Math.atan2(g.x-w.p.x,g.z-w.p.z)-w.yaw;return [Math.sin(a),Math.cos(a)]}"); d and pg.mouse.move(jx + d[0] * 46, jy + d[1] * 46); pg.wait_for_timeout(150)
            pg.mouse.up(); return f.evaluate(done)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','우주 여행')")); ok("첫 화면 놀이 다섯 가지", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 5)
        tap("[data-m=trip]"); pg.wait_for_timeout(1800); ok("달 여행 첫 단계는 로켓 쌓기", "1/11" in mis() and "올려" in mis()); tap("#home"); pg.wait_for_timeout(600)
        tap("[data-m=sys]"); pg.wait_for_timeout(1800); ok("태양계에서 지구 카드", "지구" in f.inner_text("#nm") or "지구" in f.inner_text("#card")); tap("#home"); pg.wait_for_timeout(600); f.locator("#menu:not(.off)").count() or tap("#home"); pg.wait_for_timeout(600)
        tap("[data-m=walk]"); pg.wait_for_timeout(1500); tap("#modal [data-a=moon]"); pg.wait_for_timeout(1500); w = "__g.WK.st.w"; j = f.locator("#joy").bounding_box(); cx, cy = j["x"] + 64, j["y"] + 64; z0 = f.evaluate(f"[{w}.p.x,{w}.p.z]")
        pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy - 45, steps=4); pg.wait_for_timeout(1500); pg.mouse.up(); z1 = f.evaluate(f"[{w}.p.x,{w}.p.z]"); d = ((z0[0] - z1[0]) ** 2 + (z0[1] - z1[1]) ** 2) ** .5; ok(f"동그라미로 달을 걸음 {d:.1f}m", d > .8)
        ok("우주인이 보임", f.evaluate(f"{w}.P.G.visible")); r = [f.locator(q).bounding_box() for q in ("#joy", "#act [data-k=d]", "#act [data-k=j]")]; ok("동그라미와 단추가 안 겹침", all(r[0]["x"] + r[0]["width"] < q["x"] or q["y"] + q["height"] < r[0]["y"] for q in r[1:]))
        pg.wait_for_timeout(700); tap("#act [data-k=j]"); pg.wait_for_timeout(900); h = f.evaluate(f"{w}.jmax"); pg.wait_for_timeout(3000); ok(f"달에서 높이 뛰기 {h:.1f}m", h > 1.5); tap("#home"); pg.wait_for_timeout(600); tap("#modal .x"); pg.wait_for_timeout(300); f.evaluate("__g.WK.mode.quit()"); pg.wait_for_timeout(500)
        # 행성마다 문제 셋: 답 자리는 섞이고, 틀리면 다시, 다 풀면 도장
        QZ = f.evaluate("import('./quiz.js').then(m=>m.QZ)"); FACT = f.evaluate("Object.fromEntries(Object.keys(__g.ALL).map(k=>[k,1]))"); ok("해·달과 여덟 행성에 문제 셋씩, 답 하나에 다른 답 셋", len(QZ) == 10 and all(k in FACT and len(v) == 3 and all(len(set([q[1]] + q[2])) == 4 and len(q[3]) > 8 for q in v) for k, v in QZ.items()))
        tap("[data-m=sys]"); pg.wait_for_timeout(1500); f.evaluate("document.querySelector('#strip [data-k=mars]').click()"); pg.wait_for_timeout(2400); D = {q[0]: q[1] for q in QZ["mars"]}; pos = []
        for r in range(4):
            tap("#card [data-a=qz]"); pg.wait_for_timeout(350)
            for i in range(3):
                B = f.locator("#modal .qa button"); T = [B.nth(j).inner_text() for j in range(4)]; k = T.index(D[f.inner_text("#modal h2")]); pos.append(k)
                if r == 0 and i == 0: B.nth((k + 1) % 4).tap(); pg.wait_for_timeout(150); ok("틀리면 다음으로 안 넘어가고 다시 고름", f.locator("#modal [data-a=n]").is_disabled() and f.locator("#modal .qa .n").count() == 1); hs = [B.nth(j).bounding_box()["height"] for j in range(4)]; ok(f"답 단추 높이 {min(hs):.0f}", min(hs) >= 52)
                B.nth(k).tap(); pg.wait_for_timeout(120); tap("#modal [data-a=n]"); pg.wait_for_timeout(200)
            pg.wait_for_timeout(200)
        ok(f"답 자리가 섞임 {pos}", len(set(pos)) >= 3); ok("화성 박사 도장", f.evaluate("__g.SV.qz.mars>0") and "다시" in f.inner_text("#card [data-a=qz]")); tap("#home"); pg.wait_for_timeout(600)
        tap("[data-m=lab]"); pg.wait_for_timeout(1500); ok("실험 일곱 가지", f.evaluate("document.querySelectorAll('#modal .gal button').length") == 7); tap("#modal [data-a=day]"); pg.wait_for_timeout(1500)
        for _ in range(10):
            if f.evaluate("__g.LB.dbg.won"): break
            swipe(240, 430, 215, 430, 6); pg.wait_for_timeout(700)
        ok("지구를 밀어 한낮 만들기", "한낮" in mis() and f.evaluate("__g.LB.dbg.won")); tap("#mis .n"); pg.wait_for_timeout(400); ok("다음 할 일로", "2/4" in mis())
        f.evaluate("__g.LB.go('sat')"); pg.wait_for_timeout(1200); q = f.locator("#act button").bounding_box(); pg.mouse.move(q["x"] + 50, q["y"] + 50); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(3500); ok("위성을 던지면 떨어짐", f.evaluate("__g.LB.dbg.won") and "km" in mis())
        tap("#home"); pg.wait_for_timeout(500); tap("#modal .x"); f.evaluate("__g.LB.mode.quit()"); pg.wait_for_timeout(500); tap("[data-m=pass]"); pg.wait_for_timeout(700); ok("여권에 도장 자리 서른셋(박사 도장 열 개 포함)", f.evaluate("document.querySelectorAll('.stp div').length") == 33); ok("걸은 달에 도장", f.evaluate("__g.SV.walk.moon") == 1 if f.evaluate("!!window.__g") else True); tap("#modal .x"); pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "uju_test.png"))
        # 미션 열한 가지, 선물, 하던 자리
        go = lambda js: f.evaluate("()=>{const g=__g;" + js + "}")
        ok("미션 열한 가지", f.evaluate("__g.MQ.Q.n") == 11); f.locator("#qs .qx-s").tap(); pg.wait_for_timeout(500); ok("미션 목록이 열림", f.locator(".qx-l.on .r").count() == 11); f.locator(".qx-l .x").tap(); pg.wait_for_timeout(300)
        go("g.enter(g.WK.mode,{f:()=>g.WK.leap()})"); pg.wait_for_timeout(1200); tap("#act [data-k=r]"); f.wait_for_function("__g.WK.st.q&&__g.WK.st.q.pos()>-6.4", timeout=20000); f.locator("#act [data-k=j]").tap(force=True); f.wait_for_function("__g.MQ.Q.done('leap')", timeout=20000); ok("달 구덩이를 뛰어넘음", True)
        go("g.enter(g.WK.mode,{f:()=>g.WK.rescue()})"); pg.wait_for_timeout(2500); ok("걸어가기 단추가 대신 걸어 주지 않음", f.locator("#act [data-k=w]").count() == 0 and f.evaluate("__g.WK.st.q.ph") == 0); ok("동그라미를 밀어 로봇 뒤로 걸어감", walk("w.goal", "!!(__g.WK.st.q&&__g.WK.st.q.ph==1)")); q = f.locator("#act [data-k=p]").bounding_box(); pg.mouse.move(q["x"] + 40, q["y"] + 40); pg.mouse.down(); f.wait_for_function("__g.MQ.Q.done('rescue')", timeout=30000); pg.mouse.up(); ok("화성 로봇을 밀어 구함", True)
        go("g.MQ.riddle()"); pg.wait_for_timeout(900)
        for _ in range(3): k = f.evaluate("__g.MQ.ask.L[__g.MQ.ask.i][0]"); f.locator(f"#strip [data-k={k}]").tap(); pg.wait_for_timeout(900); tap("#mis .n"); pg.wait_for_timeout(500)
        ok("행성 수수께끼 셋", f.evaluate("__g.MQ.Q.done('riddle')")); go("g.WK.st.gift.suit=g.WK.st.gift.car=g.WK.st.gift.base=true;g.enter(g.WK.mode,{id:'moon'})"); pg.wait_for_timeout(1200); tap("#act [data-k=c]"); ok("월면차까지 걸어가 탐", walk("w.goal", "!!__g.WK.st.car.on")); pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx + 8, cy - 50, steps=4); pg.wait_for_timeout(2500); pg.mouse.up(); d = f.evaluate("__g.WK.st.car.d"); ok(f"월면차를 타고 {d:.0f}m 달림", d > 5); tap("#act [data-k=c]"); pg.wait_for_timeout(600); tap("#act [data-k=s]"); pg.wait_for_timeout(700); ok("우주복 다섯 벌", f.locator("#modal .suits canvas").count() == 5); tap("#modal [data-a=o]"); pg.wait_for_timeout(400)
        go("g.enter(g.WK.mode,{id:'mars'});g.WK.st.w.at(3,7,1);g.keep()"); at = f.evaluate("localStorage.getItem('ujuTrip')"); ok("하던 자리와 옷이 저장됨", '"id":"mars"' in at and '"suit":"o"' in at); tap("#home"); pg.wait_for_timeout(500); f.locator("#modal.on .x").count() and tap("#modal .x"); go("g.WK.mode.quit()"); pg.wait_for_timeout(500); ok("첫 화면에 이어서 하기", "화성 걷기" in f.inner_text("#menu .w")); tap("#menu .w"); pg.wait_for_timeout(1000); ok("서 있던 곳에서 이어짐", f.evaluate("Math.hypot(__g.WK.st.w.p.x-3,__g.WK.st.w.p.z-7)") < 1); tap("#home"); pg.wait_for_timeout(400); f.locator("#modal.on .x").count() and tap("#modal .x"); go("g.WK.mode.quit()"); pg.wait_for_timeout(500)
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('ujuTrip'):document.documentElement.innerHTML.includes(\"'ujuTrip'\")"))
        tap("#home2"); pg.wait_for_timeout(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/uju/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
