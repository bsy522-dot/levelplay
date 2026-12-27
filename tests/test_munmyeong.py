"""문명진화 — 배움퀘스트 카드에서 열려 걸어가고, 돌을 줍고, 돌을 떼는지. 기록이 남는지 (폰 390).
실행: python tests/test_munmyeong.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "munmyeong" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판과 옛판 카드", pg.evaluate("()=>GMS.filter(g=>g.nm.startsWith('문명')).map(g=>g.nm+'|'+g.u)") == ["문명진화|games/munmyeong/index.html", "문명진화 옛판|games/civilization-evolution/index.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/munmyeong.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        pg.evaluate("()=>oG('games/munmyeong/index.html','문명진화')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500)
        bx = pg.query_selector("#gF").bounding_box(); ok("첫 안내 글", "둥근 돌" in f.inner_text("#tx")); ok("글꼴", f.evaluate("document.fonts.check('20px \"Gowun Dodum\"','문명')"))
        p0 = f.evaluate("[__g.me.p.x,__g.me.p.z]"); pg.touchscreen.tap(bx["x"] + bx["width"] * .75, bx["y"] + bx["height"] * .5); pg.wait_for_timeout(1500); p1 = f.evaluate("[__g.me.p.x,__g.me.p.z]"); d = ((p0[0] - p1[0]) ** 2 + (p0[1] - p1[1]) ** 2) ** .5; ok(f"누른 데로 걸어감 ({d:.1f}m)", d > .8)
        for k in ("cobble", "hammer"):
            f.evaluate("k=>{const n=__g.nodes.filter(n=>n.on&&n.it==k).sort((a,b)=>Math.hypot(a.x-__g.me.p.x,a.z-__g.me.p.z)-Math.hypot(b.x-__g.me.p.x,b.z-__g.me.p.z))[0];__g.use(n)}", k)
            f.wait_for_function("k=>(__g.sv().inv[k]||0)>0", arg=k, timeout=20000)
        f.wait_for_function("__g.sv().s==1", timeout=5000); ok("돌 둘을 주우면 다음 이야기", True); f.evaluate("__g.use(__g.goal())"); f.wait_for_function("__g.me.mode=='craft'", timeout=25000); pg.wait_for_timeout(1500)
        for _ in range(4):
            q = f.evaluate("()=>{const b=__g.cr()&&__g.cr().bot();if(!b||!b.tap)return null;const s=__g.toScreen(__g.V(b.tap.x,b.tap.y,b.tap.z).add(__g.stage.position));return [s.x,s.y]}"); q and pg.touchscreen.tap(bx["x"] + q[0], bx["y"] + q[1]); pg.wait_for_timeout(700)
        ok("돌을 치면 조각이 떨어짐", f.evaluate("__g.stage.children.length") >= 4); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "munmyeong_test.png"))
        ok("기록이 남음", f.evaluate("JSON.parse(localStorage.getItem('munmyeong')||'{}').s") == 1)
        # 하다가 끈 사람이 다시 켜도 열리는지 (토기를 만든 뒤 켜면 첫 화면이 안 뜨던 사고 2026-12-26)
        for st, wear in ((14, "hide"), (27, "bronze"), (41, "hanbok"), (57, "now")):
            f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", {"s": st, "inv": {"sat": 1}, "done": ["knap", "fire", "mak", "axe", "house", "pot"], "wear": wear, "t": .3, "on": {"handaxe": 1, "stoneaxe": 1}})
            pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"); pg.wait_for_timeout(700); f = pg.query_selector("#gF").content_frame()
            try: f.wait_for_function("window.__ok", timeout=25000); r = f.evaluate("__g.sv().s") >= st
            except Exception: r = False
            ok(f"{st}번째 이야기까지 한 사람이 다시 켜기", r)
        # 앞 단계에서 재료를 미리 다 주워 둔 사람도 다음 이야기로 넘어가는지 (삼 3개에서 멈추던 사고 2026-12-26)
        st = 14
        f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", {"s": st, "inv": {"hemp": 9, "sat": 1}, "done": ["knap", "fire", "mak", "axe", "house", "pot"], "wear": "hide", "t": .3, "on": {"handaxe": 1, "stoneaxe": 1}})
        pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"); pg.wait_for_timeout(700); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000)
        try: f.wait_for_function("n=>__g.sv().s>n", arg=st, timeout=8000); r = True
        except Exception: r = False
        ok("미리 주운 재료로도 다음 이야기로 넘어감", r)
        # 숫돌은 주웠는데 단단한 돌이 어디 있는지 몰라 막히던 자리(회장님 2026-12-26): 남은 것만 말하고, 화살표가 가리키고, 단추 한 번으로 캔다
        f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", {"s": 7, "inv": {"grind": 1}, "done": ["knap", "fire", "mak"], "wear": "hide", "t": .3, "on": {"handaxe": 1, "hammer": 1, "fire": 1}})
        pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"); pg.wait_for_timeout(700); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(3200)
        ok("남은 재료만 말함", f.inner_text("#tx") == "돌산에서 단단한 돌을 캐요."); ok("재료 이름표", "단단한 돌" in f.inner_text("#need") and "다 됐어요" in f.inner_text("#need")); ok("화살표에 이름", f.is_visible("#ar svg") and f.inner_text("#ar b") == "단단한 돌")
        q = f.evaluate("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('#go').getBoundingClientRect())"); pg.touchscreen.tap(bx["x"] + q[0], bx["y"] + q[1])
        try: f.wait_for_function("__g.sv().s>7", timeout=60000); r = True
        except Exception: r = False
        ok("단추 한 번으로 가서 캐 옴", r)
        # 만들기는 손 그림이 있는 데를 톡톡 누르기만 해도 끝난다(문지르기·끌기를 못 해도)
        for mk, lim in (("fire", 45), ("grain", 60)):
            f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", {"s": 3 if mk == "fire" else 19, "inv": {}, "done": ["knap"], "wear": "hide", "t": .3, "on": {"handaxe": 1}})
            pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"); pg.wait_for_timeout(700); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(700)
            f.evaluate("m=>__g.begin(m)", mk); n = 0; t0 = time.time()
            while time.time() - t0 < lim and f.evaluate("__g.me.mode") == "craft":
                h = f.evaluate("(()=>{const h=document.getElementById('h'),m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/.exec(h.style.transform);return h.style.opacity=='1'&&m?[+m[1],+m[2]]:null})()")
                if h: pg.touchscreen.tap(bx["x"] + h[0], bx["y"] + h[1]); n += 1; pg.wait_for_timeout(600)
                else: pg.wait_for_timeout(120)
            ok(f"톡톡 누르기만으로 만들기({mk}, {n}번)", f.evaluate("__g.me.mode") != "craft")
        # 만들던 것도 하던 단계부터, 미션은 깬 채로 (회장님 2026-12-26 "중간 저장도 되고 미션을 깨는것도")
        g = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); g.on("pageerror", lambda e: errs.append(str(e)[:160])); U = base + "games/munmyeong/index.html"
        g.goto(U); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(600); ok("위쪽에 다음 미션", "첫 도구 만들기" in g.inner_text("#msn")); g.tap("#msn button"); g.wait_for_timeout(400)
        ok("미션 열한 가지와 '하러 가기'", g.locator(".qx-l .r").count() == 11 and g.locator(".qx-l").get_by_text("하러 가기").count() == 1); g.tap(".qx-l .x")
        for mk, ph in (("fire", 2), ("pot", 5), ("type", 5), ("nuri", 3)):
            g.evaluate("([k,p])=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify({s:__g.STEPS.findIndex(q=>q.make==k),inv:{},done:['knap'],wear:'hide',t:.3,on:{handaxe:1},p:[3,5],c:{id:k,p,d:2}}))}", [mk, ph]); g.goto(U)
            try: g.wait_for_function("window.__ff", timeout=60000); r = g.evaluate("[__ff.ok,__g.STEPS[__g.sv().s].make,__g.cr()&&__g.cr().ph()]")
            except Exception as e: r = [0, str(e)[:80], 0]
            ok(f"만들다 나가도 그 단계부터 ({mk} {r})", r[0] == 1 and r[1] == mk and r[2] == ph)
        g.evaluate("()=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify({s:4,inv:{},done:['knap','fire'],wear:'hide',t:.3,on:{handaxe:1,fire:1},p:[-14,6]}))}"); g.goto(U); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(500)
        ok("서 있던 자리에서 시작", g.evaluate("Math.hypot(__g.me.p.x+14,__g.me.p.z-6)") < 1.5); ok("예전에 해 둔 미션 인정", g.evaluate("__g.Q.done('tool')&&__g.Q.done('fire')")); g.tap("#msn button"); g.wait_for_timeout(400); ok("다음 미션은 사슴", "사슴" in g.locator(".qx-l .r.n").inner_text()); g.tap(".qx-l .r.n")
        try: g.wait_for_function("__g.Q.done('deer')", timeout=60000); r = True
        except Exception: r = False
        ok("하러 가기를 누르면 사슴에게 다가가 쓰다듬음", r); k = g.evaluate("__g.Q.k"); g.goto(U); g.wait_for_function("window.__ok", timeout=60000); ok("깬 미션이 남음", g.evaluate("__g.Q.k") == k >= 3)
        # 만든 것 책: 이어지는 것을 만들었으면 옷감·강철·유리·플라스틱이 들어와 있고, 소리 끄기가 저장됨
        h = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); h.on("pageerror", lambda e: errs.append(str(e)[:160]))
        h.add_init_script("if(!localStorage.getItem('munmyeong'))localStorage.setItem('munmyeong',JSON.stringify({s:60,inv:{},done:['knap','steam','rail','tower'],wear:'hide',t:.3,on:{}}))"); h.goto(U); h.wait_for_function("window.__ok", timeout=60000); h.wait_for_timeout(1500)
        h.evaluate("()=>{document.querySelector('#card.on button')?.click();document.getElementById('book').click()}"); h.wait_for_timeout(500); ks = h.evaluate("[...document.querySelectorAll('#card [data-k]')].map(e=>e.dataset.k)")
        ok(f"책에 재료 이야기 셋(칩을 안 만들었으니 플라스틱은 없음) {ks}", all(k in ks for k in ("loom", "steel", "glass")) and "plastic" not in ks)
        h.locator('#card [data-k=glass]').tap(); h.wait_for_timeout(400); ok("유리 카드", "모래" in h.inner_text("#card")); h.locator("#card button", has_text="좋아요").tap(); h.wait_for_timeout(300)
        h.locator("#card .mu").tap(); h.wait_for_timeout(300); ok("소리 끄기가 저장됨", h.inner_text("#card .mu") == "소리 켜기" and h.evaluate("JSON.parse(localStorage.munmyeong).mute") == 1)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
