"""문명진화 — 배움퀘스트 카드에서 열려 걸어가고, 손가락으로 돌을 집고, 나무를 베고, 집을 짓는지. 기록이 남는지 (폰 390).
길은 힌트만 주고 일은 손으로 한다: 단추나 톡 누르기가 대신 해 주면 실패다(회장님 2026-12-28 "버튼만 누르면 어떻게해").
실행: python tests/test_munmyeong.py [주소]   주소를 주면 공개판을 본다. PART=1·2·3 으로 나눠 나란히 돌릴 수 있다 (playwright 필요)"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ST = """()=>{const m=__g.me,c=__g.cr(),o={mode:m.mode,s:__g.sv().s},P=v=>{const q=__g.toScreen(v);return [q.x,q.y]},X=v=>P(__g.V(v.x,v.y,v.z).add(__g.stage.position)),J=__g.work.job,Y=__g.work.yard;
if(m.mode=='walk'&&J){o.job=J.k;o.done=!!J.done;o.at=P(__g.V(J.n.x,J.n.y+.1,J.n.z));const a=document.querySelector('#wk svg'),p=(document.querySelector('#wk path').getAttribute('d')||'').match(/-?[\\d.]+/g);if(a.style.opacity=='1'&&p)o.arr=[+p[0],+p[1],+p[6],+p[7]]}
else if(m.mode=='walk'&&Y&&!m.drag){const L=__g.nodes.filter(n=>n.spot&&n.on);if(L.length){o.yard=L.map(n=>P(__g.V(n.x,n.y+.06,n.z)));o.hld=L[0].hold;const r=document.getElementById('mt').getBoundingClientRect();o.tray=[r.left+r.width/2,r.top+r.height/2,r.width]}}
else if(c&&c.bot){const b=c.bot();if(b)for(const k in b)o[k]=Array.isArray(b[k])?b[k].map(X):typeof b[k]=='object'?X(b[k]):b[k]}return o}"""

class Hand:
    """진짜 손가락처럼 화면을 누르고 끈다"""
    def __init__(s, pg, f, dx=0, dy=0): s.c = pg.context.new_cdp_session(pg); s.pg, s.f, s.dx, s.dy = pg, f, dx, dy
    def ev(s, t, *q): s.c.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": q[0] + s.dx, "y": q[1] + s.dy}] if q else []})
    def path(s, P, n=8, hold=0):
        s.ev("touchStart", *P[0]); s.pg.wait_for_timeout(hold)
        for a, c in zip(P, P[1:]):
            for i in range(1, n + 1): s.ev("touchMove", a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); s.pg.wait_for_timeout(14)
        s.pg.wait_for_timeout(60); s.ev("touchEnd")
    def step(s):
        """지금 손으로 할 일 하나를 한다"""
        o = s.f.evaluate(ST); w = s.pg.wait_for_timeout
        if "job" in o:
            x, y = o["at"]
            if o["done"]: w(150)
            elif o["job"] == "pick": s.path([(x, y), (x, y - 98)]); w(300)
            elif o["job"] == "dig": s.path([(x + (34 if i % 2 else -34), y + i % 3 * 5) for i in range(16)], 3)
            elif "arr" in o: a = o["arr"]; s.path([a[:2], a[2:]], 6); w(330)
            else: w(120)
        elif "yard" in o:
            x, y = o["yard"][0]; x = min(max(x, 14), 376); t = o["tray"]
            if o["hld"] and t[2]: s.path([t[:2]] + ([[min(max(q[0], 10), 380), q[1] + 58] for q in o["yard"]] if o["hld"] in ("reed", "bough", "soil", "seed", "waterbowl") else [[x, y + 58]]), 10); w(260)
            elif o["hld"]: w(150)
            else: s.path([(x + (44 if i % 2 else -44), y + 4) for i in range(12)], 4)
        elif "btn" in o: s.f.tap("#ok"); w(200)
        elif "tap" in o: s.path([o["tap"]]); w(120)
        elif "rub" in o: a, c = o["rub"]; s.path([a, c] * 8, 5)
        elif "drag" in o: s.path(o["drag"])
        elif o.get("hold"): s.path([o["hold"]], hold=1200)
        else: w(120)
        return o
    def until(s, js, lim, arg=None):
        t = time.time()
        while time.time() - t < lim:
            if s.f.evaluate(js, arg): return True
            if s.f.evaluate("document.getElementById('card').className=='on'"): s.pg.wait_for_timeout(400); s.f.evaluate("document.querySelector('#card .p > button').click()"); s.pg.wait_for_timeout(400); continue
            s.step()
        return False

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
    fails = []; part = os.environ.get("PART", "123")
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "munmyeong" in r.url else None)
        if part != "3":
            pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
            ok("새 판 카드", pg.evaluate("()=>GMS.filter(g=>g.nm.startsWith('문명')).map(g=>g.nm+'|'+g.u)") == ["문명진화|games/munmyeong/index.html"])
            ok("카드 그림", pg.evaluate("fetch('assets/thumbs/munmyeong.jpg').then(r=>r.ok)"))
            go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
            pg.evaluate("()=>oG('games/munmyeong/index.html','문명진화')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1500)
            bx = pg.query_selector("#gF").bounding_box(); ok("첫 안내 글", "둥근 돌" in f.inner_text("#tx")); ok("글꼴", f.evaluate("document.fonts.check('20px \"Gowun Dodum\"','문명')"))
        if "1" in part:
            p0 = f.evaluate("[__g.me.p.x,__g.me.p.z]"); pg.touchscreen.tap(bx["x"] + bx["width"] * .75, bx["y"] + bx["height"] * .5); pg.wait_for_timeout(1500); p1 = f.evaluate("[__g.me.p.x,__g.me.p.z]"); d = ((p0[0] - p1[0]) ** 2 + (p0[1] - p1[1]) ** 2) ** .5; ok(f"누른 데로 걸어감 ({d:.1f}m)", d > .8)
            for k in ("cobble", "hammer"):
                f.evaluate("k=>{const n=__g.nodes.filter(n=>n.on&&n.it==k).sort((a,b)=>Math.hypot(a.x-__g.me.p.x,a.z-__g.me.p.z)-Math.hypot(b.x-__g.me.p.x,b.z-__g.me.p.z))[0];__g.use(n)}", k)
                f.wait_for_function("__g.work.job", timeout=20000); pg.wait_for_timeout(1200)
                if k == "cobble": ok("다가가기만 해서는 안 집힘", not f.evaluate("__g.sv().inv.cobble||0"))
                ok(f"손가락으로 집어 올림({k})", Hand(pg, f, bx["x"], bx["y"]).until("k=>(__g.sv().inv[k]||0)>0", 12, k))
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
        if "2" in part:
            # 숫돌은 주웠는데 단단한 돌이 어디 있는지 몰라 막히던 자리(회장님 2026-12-26): 남은 것만 말하고, 화살표가 가리킨다. 가는 것과 캐는 것은 손으로
            f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", {"s": 7, "inv": {"grind": 1}, "done": ["knap", "fire", "mak"], "wear": "hide", "t": .3, "on": {"handaxe": 1, "hammer": 1, "fire": 1}})
            pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"); pg.wait_for_timeout(700); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(3200)
            ok("남은 재료만 말함", f.inner_text("#tx") == "돌산에서 단단한 돌을 캐요."); ok("재료 이름표", "단단한 돌" in f.inner_text("#need") and "다 됐어요" in f.inner_text("#need")); ok("화살표에 이름", f.is_visible("#ar svg") and f.inner_text("#ar b") == "단단한 돌")
            p0 = f.evaluate("[__g.me.p.x,__g.me.p.z]"); [pg.touchscreen.tap(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] - 60) or pg.wait_for_timeout(500) for _ in range(4)]; p1 = f.evaluate("[__g.me.p.x,__g.me.p.z]")
            ok("아래 안내 칸을 눌러도 대신 가 주지 않음", not f.query_selector("#go") and ((p0[0] - p1[0]) ** 2 + (p0[1] - p1[1]) ** 2) ** .5 < .3 and f.evaluate("__g.sv().s") == 7)
            f.evaluate("(()=>{const n=__g.goal();__g.me.p.x=n.x+1.6;__g.me.p.z=n.z+1.2;__g.use(n)})()"); f.wait_for_function("__g.work.job", timeout=15000); pg.wait_for_timeout(700); q = f.evaluate(ST)["at"]
            for _ in range(6): pg.touchscreen.tap(bx["x"] + q[0], bx["y"] + q[1]); pg.wait_for_timeout(300)
            ok("톡톡 누르기만으로는 바위가 안 깨짐", f.evaluate("__g.sv().s") == 7); ok("위에서 내리치면 단단한 돌이 나옴", Hand(pg, f, bx["x"], bx["y"]).until("__g.sv().s>7", 25))
            # 만들기도 손동작 그대로: 문지를 데를 톡톡 누르기만 하면 그대로고, 문지르면 끝난다
            load = lambda v: (f.evaluate("v=>{__g.sv().test=1;localStorage.setItem('munmyeong',JSON.stringify(v))}", v), pg.evaluate("()=>{const e=document.querySelector('#gF');e.src=e.src}"), pg.wait_for_timeout(700))
            load({"s": 3, "inv": {}, "done": ["knap"], "wear": "hide", "t": .3, "on": {"handaxe": 1}}); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(700)
            f.evaluate("__g.begin('fire')"); pg.wait_for_timeout(1500); t0 = f.inner_text("#tx")
            for _ in range(14): pg.touchscreen.tap(bx["x"] + 195, bx["y"] + 420); pg.wait_for_timeout(250)
            ok("톡톡 누르기만으로는 불이 안 붙음", f.evaluate("__g.me.mode") == "craft" and f.inner_text("#tx") == t0); ok("비비고 불면 불이 붙음", Hand(pg, f, bx["x"], bx["y"]).until("__g.me.mode!='craft'", 45))
            # 나무 베기와 집 짓기도 손으로
            load({"s": 9, "inv": {}, "done": ["knap", "fire", "mak", "axe"], "wear": "hide", "t": .3, "on": {"handaxe": 1, "stoneaxe": 1, "fire": 1}}); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(500)
            f.evaluate("(()=>{const n=__g.goal();__g.me.p.x=n.x+1.5;__g.me.p.z=n.z+1.5;__g.use(n)})()"); ok("도끼로 그어 나무를 넘어뜨림", Hand(pg, f, bx["x"], bx["y"]).until("(__g.sv().inv.log||0)>0", 25))
            load({"s": 11, "inv": {}, "done": ["knap", "fire", "mak", "axe"], "wear": "hide", "t": .3, "on": {"handaxe": 1, "stoneaxe": 1, "fire": 1}}); f = pg.query_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=25000); pg.wait_for_timeout(500)
            f.evaluate("(()=>{const n=__g.goal();__g.me.p.x=n.x+2;__g.me.p.z=n.z+3;__g.use(n)})()"); f.wait_for_function("__g.work.yard", timeout=15000); pg.wait_for_timeout(900)
            for q in f.evaluate(ST)["yard"]: pg.touchscreen.tap(bx["x"] + q[0], bx["y"] + q[1]); pg.wait_for_timeout(200)
            ok("집터를 톡톡 누르기만으로는 안 파짐", f.evaluate("(__g.sv().b.house||[0])[0]") == 0); ok("파고 끌어다 놓아 움집을 끝까지 지음", Hand(pg, f, bx["x"], bx["y"]).until("__g.sv().s>11", 75))
        if "3" in part:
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
            g.wait_for_timeout(4000); ok("하러 가기는 길만 알려 줌(대신 걷지 않음)", g.evaluate("Math.hypot(__g.me.p.x+14,__g.me.p.z-6)") < 1.5 and not g.evaluate("__g.Q.done('deer')")); hd = Hand(g, g)
            for _ in range(45):
                if g.evaluate("__g.me.mode") != "walk": break
                d = g.evaluate("(()=>{const m=__g.me,g=__g.goal(),x=g.x-m.p.x,z=g.z-m.p.z,l=Math.hypot(x,z)||1;return [x/l,z/l]})()"); hd.ev("touchStart", 195, 480); [hd.ev("touchMove", 195 + d[0] * i * 6.5, 480 + d[1] * i * 6.5) for i in range(1, 5)]; g.wait_for_timeout(500); hd.ev("touchEnd"); g.wait_for_timeout(30)
            g.wait_for_timeout(900); r = not g.evaluate("__g.Q.done('deer')"); hd.path([(150 + 90 * (i % 2), 400 + i % 3 * 6) for i in range(26)], 5); g.wait_for_timeout(900)
            ok("살금살금 다가가 손으로 쓰다듬어야 끝남", r and g.evaluate("__g.Q.done('deer')")); k = g.evaluate("__g.Q.k"); g.goto(U); g.wait_for_function("window.__ok", timeout=60000); ok("깬 미션이 남음", g.evaluate("__g.Q.k") == k >= 3)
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
