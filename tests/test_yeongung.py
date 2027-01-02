"""한국사 영웅전 — 배움퀘스트 카드에서 열리고, 첫 이야기·마을 걷기·말 걸기·칸 싸움·이어하기가 되는지 (폰 390).
처음 하는 사람: '쉬움'이 기본이고, 화살표·손가락만 따라 눌러 첫 마을과 첫 싸움을 끝까지 해내는지. 져도 그 자리에서 이어지는지.
실행: python tests/test_yeongung.py [주소] [갈래 1~9]   주소를 주면 공개판을 본다 (playwright 필요)"""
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
    base = next((a for a in sys.argv[1:] if a.startswith("http")), None); part = next((a for a in sys.argv[1:] if a.isdigit()), "")   # 갈래 1~9. 안 적으면 모두
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and ("yeongung" in r.url or "munmyeong" in r.url) else None)
        if part in ("", "1", "2", "3"):
            pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
            ok("새 판 카드", pg.evaluate("()=>GMS.filter(g=>gameVN(g).startsWith('한국사 영웅전')).map(g=>gameVN(g)+'|'+g.u)") == ["한국사 영웅전|games/yeongung/index.html"])
            ok("카드 그림", pg.evaluate("fetch('assets/thumbs/yeongung.jpg').then(r=>r.ok)"))
            go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
            pg.evaluate("()=>oG('games/yeongung/index.html','한국사 영웅전')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=40000); pg.wait_for_timeout(1200)
            ok("첫 화면 글꼴", f.evaluate("document.fonts.check('20px \"Gowun Dodum\"','영웅')"))
        def at(q, sec=60):   # 장면 하나를 바로 연다(저장 안 됨)
            pg.evaluate("q=>{const e=document.querySelector('#gF');e.src='games/yeongung/index.html?'+q}", q); pg.wait_for_timeout(700); g = pg.query_selector("#gF").content_frame(); g.wait_for_function("window.__ok", timeout=sec * 1000); return g
        def tap(x, y): bx = pg.query_selector("#gF").bounding_box(); pg.touchscreen.tap(bx["x"] + x, bx["y"] + y)
        press = lambda sel: tap(*f.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", sel))
        seen = lambda i: f.evaluate("i=>+getComputedStyle(document.getElementById(i)).opacity>.5", i)
        if part in ("", "1"):
            # ---- 쉬움: 표시만 따라 한다
            ok("쉬움이 기본", f.evaluate("__g.EZ.on===1&&__g.sv.opt.easy===1")); press("#page .lv"); pg.wait_for_timeout(200)
            ok("첫 화면에서 보통으로 바꾸고 기억함", f.evaluate("__g.EZ.on===0&&JSON.parse(localStorage.getItem('yeongung')).opt.easy===0&&document.querySelector('#page .lv').textContent.includes('보통')"))
            press("#page .lv"); pg.wait_for_timeout(200); ok("다시 쉬움으로", f.evaluate("__g.EZ.on===1"))
            f = at("at=0.1&k=2"); f.wait_for_function("__g.TW.st", timeout=30000); pg.wait_for_timeout(1500)
            ok("마을: 화살표·손가락·큰 단추 하나", seen("ar") and seen("h") and f.evaluate("document.querySelectorAll('#act button').length") == 1)
            ok("마을: 조이스틱 없이", f.evaluate("getComputedStyle(document.getElementById('joy')).display") == "none")
            press("#act .big")
            try: f.wait_for_function("__g.TW.st.talking&&document.getElementById('dlg').className=='on'", timeout=12000); r = True
            except Exception: r = False
            ok("단추 한 번에 걸어가서 말까지 걺", r)
            f = at("at=0.2&k=2"); used, most, blind, slow, res = [], 0, 0, None, ""
            for _ in range(400):   # 첫 싸움: 가리키는 곳만 누른다
                if f.evaluate("!!document.getElementById('card').className"): res = f.inner_text("#card h2"); break
                if f.evaluate("!!document.getElementById('dlg').className"): tap(195, 770); pg.wait_for_timeout(120); continue
                if not f.evaluate("!!__g.B.now()"): pg.wait_for_timeout(120); continue
                pg.wait_for_timeout(700); n = f.evaluate("__g.B.now()")
                if not n: continue
                if slow is None: pg.wait_for_timeout(4600); slow = f.evaluate("document.body.classList.contains('slow')&&+document.getElementById('h').style.opacity>.8"); n = f.evaluate("__g.B.now()")
                used.append(n["d"]); most = max(most, f.evaluate("document.querySelectorAll('#act button').length")); blind += not (seen("ar") or seen("h"))
                press("#act .big") if n["d"] == "skill" else tap(*n["at"]); pg.wait_for_timeout(150)
            ok(f"첫 싸움을 표시만 따라 이김 {res} {used}", "끝" in res); ok("차례: 걷기 → 치기 → 번개", used[:3] == ["move", "fight", "skill"]); ok("첫 싸움 단추는 하나까지", most == 1)
            ok("늘 화살표나 손가락이 보임", blind == 0); ok("4초 멈추면 표시가 커지고 손가락이 나옴", slow is True)
        if part in ("", "2"):
            # ---- 보통
            f = at("at=0.1&k=2&easy=0"); f.wait_for_function("__g.TW.st", timeout=30000); pg.wait_for_timeout(900)
            a = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()"); bx = f.query_selector("#joy").bounding_box()
            pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); pg.mouse.down(); pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + 6); pg.wait_for_timeout(700); pg.mouse.up(); c = f.evaluate("(()=>{const p=__g.TW.st.P.G.position;return [p.x,p.z]})()")
            ok("조이스틱으로 걷기", ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) ** .5 > .3); ok("다음 할 일 안내", len(f.inner_text("#say").strip()) > 3)
            f = at("at=0.4&k=3&easy=0")
            for _ in range(60):   # 싸움 앞 이야기 넘기기
                if f.evaluate("(()=>{const s=__g.B.state();return !!s.M&&!s.busy&&!s.over&&s.turn>0})()"): break
                tap(195, 780); pg.wait_for_timeout(350)
            st = f.evaluate("(()=>{const s=__g.B.state();return {turn:s.turn,n:s.us.length}})()"); ok("칸 싸움이 시작됨 " + str(st), bool(st) and st["turn"] >= 1 and st["n"] >= 6)
            u = f.evaluate("(()=>{const u=__g.B.units().find(u=>!u.side);const s=__g.toScreen(u.P.G.position.clone().add(__g.V(0,.4,0)),innerWidth,innerHeight);return [s.x,s.y]})()"); tap(*u)
            try: f.wait_for_function("document.querySelectorAll('#act button').length>0", timeout=6000); r = True
            except Exception: r = False
            ok("사람을 누르면 할 일이 나옴", r); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "yeongung_test.png"))
            # 보통에서 모두 물러나도 그 자리에서 이어서
            f.evaluate("(()=>{for(const u of __g.B.units())if(u.side){u.atk=400;u.ai='go';u.mov=20}else u.hp=1})()"); r = False
            for _ in range(300):
                if f.evaluate("!!document.getElementById('card').className"): r = "이어서" in f.inner_text("#card h2"); break
                if f.evaluate("!!document.getElementById('end')&&!__g.B.state().busy&&!!__g.B.state().sel"): press("#end")
                pg.wait_for_timeout(300)
            n0 = f.evaluate("__g.B.units().filter(u=>u.side&&u.hp>0).length"); ok("지면 '이어서 싸우기'가 나옴", r)
            if r:
                press("#card .f button:nth-child(2)"); f.wait_for_function("__g.B.now()", timeout=40000)
                ok("쉬움으로 바꿔 그 자리에서 이어짐", f.evaluate("__g.EZ.on===1&&__g.B.units().filter(u=>!u.side&&u.hp>0).length===4") and f.evaluate("__g.B.units().filter(u=>u.side&&u.hp>0).length") == n0)
            # 하다가 끈 사람이 다시 켜도 이어지는지
            f.evaluate("v=>{window.__hold=1;localStorage.setItem('yeongung',JSON.stringify(v))}", {"ch": 2, "sc": 3, "top": 2, "jade": 77, "opt": {"squad": 0}}); f = at("x=1"); pg.wait_for_timeout(1200)
            ok("옛 기록은 그대로, 난이도만 쉬움으로", f.evaluate("__g.sv.jade===77&&__g.sv.opt.squad===0&&__g.sv.opt.easy===1"))
            ok("이어하기 단추", "이어" in f.inner_text("body")); ok("기록을 덮어쓰지 않음", f.evaluate("JSON.parse(localStorage.getItem('yeongung')).ch") == 2)
        # 싸우다·걷다·굴에서 나가도 그 자리부터, 미션은 깬 채로 (회장님 2026-12-26 "중간 저장도 되고 미션을 깨는것도")
        g = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page(); g.on("pageerror", lambda e: errs.append(str(e)[:160])); U = base + "games/yeongung/index.html"
        def go(v=None):
            if v and g.url == 'about:blank': g.goto(U)
            if v: g.evaluate("v=>{window.__hold=1;localStorage.removeItem('msn_yeongung');localStorage.setItem('yeongung',JSON.stringify(v))}", {"me": "me_g", **v})
            g.goto(U); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(500)
        def start(js, n=240):
            g.tap("#page .go", force=True); g.evaluate("__g.clock.base=4;__g.clock.set()"); return till(js, n)
        def till(js, n=240):
            for _ in range(n):
                if g.evaluate(js): return True
                if g.evaluate("!!document.getElementById('dlg').className"): g.touchscreen.tap(195, 770)
                g.wait_for_timeout(200)
            return False
        ST = "JSON.stringify((s=>[s.turn,s.us.filter(u=>u.hp>0).map(u=>[u.k,u.c.i,u.c.j,u.hp,u.mp,u.done|0,u.moved|0])])(__g.B.state()))"
        def swipe(g, q):   # 자리에서 하는 일: 진짜로 끌고 문지른다
            x, y, L = q["x"], q["y"], q["L"] + 12; m = g.mouse; dy = {"down": 1, "up": -1}.get(q["k"], 0); dx = 1 if q["k"] == "side" else 0; m.move(x - dx * L / 2, y - dy * L / 2); m.down()
            if q["k"] == "rub":
                for i in range(1, 13): m.move(x + (30 if i % 2 else -30), y); g.wait_for_timeout(12)
            elif q["k"] == "hold": g.wait_for_timeout(int(q["L"] * 1.4) + 200)
            elif q["k"] != "tap":
                for i in range(1, 9): m.move(x + dx * L * (i / 8 - .5), y + dy * L * (i / 8 - .5)); g.wait_for_timeout(12)
            m.up()
        def auto(stop, n=700):   # 큰 단추·대화 창·카드만 누른다. 마을의 하루는 앞에 보이는 할 일을 차례로
            for _ in range(n):
                if g.evaluate(stop): return True
                g.evaluate("""()=>{const e=document.querySelector('#card.on .op button')||document.querySelector('#card.on .g button:not([disabled]):not(.no)')||document.querySelector('#card.on .go')||(__g.TW.pick&&document.querySelector('#act button'));if(e)return e.click();if(document.getElementById('dlg').className)return document.getElementById('dlg').click();const t=__g.TW.st;if(t&&!t.path&&!t.talking){if(t.ges)return;const b=document.querySelector('#act .dy')||document.querySelector('#act .big');b&&b.click()}}""")
                q = g.evaluate("(t=>t&&t.ges&&!t.talking?{k:t.ges.k,...t.ges.box}:0)(__g.TW.st)")
                if q: swipe(g, q)
                if g.evaluate("!!document.getElementById('dlg').className"): g.touchscreen.tap(195, 770)
                g.wait_for_timeout(90)
            return False
        if part in ("", "3"):
            go(); ok("첫 화면에 다음 미션", "환인의 시험" in g.inner_text("#page .b .qx"))
            go({"v": 2, "ch": 1, "sc": 4, "top": 1}); start("!!__g.B.now()")
            for _ in range(5): till("!!__g.B.now()"); g.evaluate("void __g.inp.key()"); g.wait_for_timeout(300)
            till("!!__g.B.now()"); g.wait_for_timeout(300); a = g.evaluate(ST); go(); start("!!__g.B.now()"); c = g.evaluate(ST); ok("싸우다 나가도 그 차례·그 자리·그 힘", a == c and len(a) > 60)
            go({"ch": 0, "sc": 8, "top": 0, "now": {"id": "0.8", "cv": 2}}); start("!!document.querySelector('#act button')"); ok("굴에서도 하던 날부터", "10일째" in g.inner_text("#say"))
            go({"ch": 0, "sc": 5, "top": 0}); ok("이미 해낸 미션 인정", g.evaluate("__g.Q.done('trial')&&__g.Q.k===1")); g.tap("#page .b .qx button", force=True); g.wait_for_timeout(500); ok("미션 열한 가지", g.locator(".qx-l .r").count() == 11); g.tap(".qx-l .r.n")
            till("!!__g.TW.st"); g.evaluate("__g.clock.base=4;__g.clock.set()"); g.wait_for_timeout(800); g.evaluate("__g.TW.st.head()"); till("__g.TW.st&&__g.TW.st.step==1&&!__g.TW.st.talking"); go(); start("!!__g.TW.st"); ok("마을 나들이도 이어짐", g.evaluate("__g.TW.st.step") == 1)
            for _ in range(9):
                if g.evaluate("__g.Q.done('greet')"): break
                till("__g.TW.st&&!__g.TW.st.talking&&!__g.TW.st.path"); g.evaluate("__g.TW.st&&__g.TW.st.head()"); g.wait_for_timeout(700)
            ok("모두와 인사하면 미션 성공", g.evaluate("__g.Q.done('greet')")); till("!__g.TW.st||!__g.TW.st.talking"); g.evaluate("__g.TW.st&&__g.TW.st.head()"); ok("나들이가 끝나면 첫 화면, 이야기 자리는 그대로", till("document.getElementById('page').className=='on'") and g.evaluate("__g.sv.sc===5&&__g.sv.side===null")); go(); ok("깬 미션이 남음", g.evaluate("__g.Q.k") == 2)
        # 싸움 사이 마을 열세 곳과 오가는 이야기 (회장님 2026-12-27 "마을로 가는것이나 왔다갔다 얘기 하는거 없이 그냥 전투야?")
        g.evaluate("window.__hold=1"); TOWN = ((1, 3), (1, 5), (2, 1), (2, 3), (2, 5), (2, 7), (3, 1), (3, 6), (4, 1), (4, 4), (4, 7), (4, 10), (4, 12))
        if part in ("", "4", "5"):
            bad = []
            for c, i in TOWN[(part == "5") * 7:(part != "4") * 6 + 7]:
                g.goto(f"{U}?at={c}.{i}&k=4&easy=1"); g.wait_for_function("window.__ok&&__g.TW.st", timeout=60000); nm = g.evaluate("__g.TW.st.steps.length")
                if not auto(f"__g.sv.ch!={c}||__g.sv.sc!={i}") or nm < 4: bad.append(f"{c}.{i}")
            ok("마을 열세 곳(나눠서) 큰 단추만 눌러 끝까지", not bad); bad and print("   ", bad)
            ok("장마다 싸움 앞뒤로 마을이 있음", g.evaluate("__g.CH.every(c=>c.sc.filter(s=>s.town).length>=3)"))
        if part in ("", "6"):
            # 마을이 생기기 전의 저장: 하던 싸움은 그 싸움 그 자리로
            go({"v": 2, "ch": 4, "sc": 11, "top": 4}); start("!!__g.B.now()")
            for _ in range(3): till("!!__g.B.now()"); g.evaluate("void __g.inp.key()"); g.wait_for_timeout(300)
            till("!!__g.B.now()"); g.wait_for_timeout(300); a = g.evaluate(ST); old = g.evaluate("JSON.parse(localStorage.yeongung)"); old.pop("v"); old["sc"] = 7; old["now"]["id"] = "4.7"
            go(old); ok("새 마을 알림은 '이어서 하기'가 큰 단추", g.evaluate("document.getElementById('card').className=='on'&&document.querySelector('#card .go').textContent.trim()") == "이어서 하기")
            ok("옛 저장의 자리가 새 번호로", g.evaluate("[__g.sv.v,__g.sv.sc,__g.sv.now.id]") == [2, 11, "4.11"]); g.tap("#card .go", force=True); till("!!__g.B.now()"); g.wait_for_timeout(300); c = g.evaluate(ST); ok("옛 저장도 싸우던 그 차례·자리·힘 그대로", a == c and len(a) > 60)
            # 첫 화면의 '이어서 하기'로 들어오면(?go=1) 한 번에 싸움으로
            g.goto(U + "?go=1"); g.wait_for_function("window.__ok", timeout=60000); ok("첫 화면에서 한 번에 하던 싸움으로", till("!!__g.B.now()", 150) and g.evaluate("document.getElementById('page').className") == "")
            # 심부름 물건을 든 채 나가도 이어짐
            go({"v": 2, "ch": 2, "sc": 5, "top": 2}); start("__g.TW.st&&!__g.TW.st.talking"); auto("__g.TW.st&&__g.TW.st.item&&!__g.TW.st.talking"); k = g.evaluate("[__g.TW.st.step,__g.TW.st.item]"); go(); start("__g.TW.st&&!__g.TW.st.talking"); ok("심부름 물건을 든 채 나가도 이어짐", g.evaluate("[__g.TW.st.step,__g.TW.st.item]") == k and k[1])
            # 지나온 마을 골라 가 보기: 끝나면 첫 화면, 하던 이야기 자리는 그대로
            go({"v": 2, "ch": 4, "sc": 11, "top": 4}); g.tap("#page button[data-a=ch]", force=True); g.wait_for_timeout(500); g.evaluate("document.querySelectorAll('#card .g button')[2].click()"); g.wait_for_timeout(500)
            n = g.evaluate("[...document.querySelectorAll('#card button')].map(b=>b.textContent.trim())"); k = [x for x in n if "골라" in x]; ok("'마을·싸움 골라 가기'가 있음", len(k) == 1)
            g.evaluate("[...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('골라')).click()"); g.wait_for_timeout(500); ok("지나온 곳이 다 나옴", all(w in g.inner_text("#card") for w in ("왕검성", "남쪽 바닷가 한 땅", "패수")))
            g.evaluate("[...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('남쪽 바닷가')).click()"); g.evaluate("__g.clock.base=4;__g.clock.set()"); ok("골라 간 마을에 들어감", till("!!__g.TW.st")); auto("document.getElementById('page').className=='on'&&!__g.TW.st"); ok("다녀와도 하던 이야기 자리는 그대로", g.evaluate("[__g.sv.ch,__g.sv.sc,__g.sv.side]") == [4, 11, None])
        if part in ("", "7"):
            # 주인공·마을의 하루·거울·역사 지도 (회장님 2026-12-28 "주인공을 만들까 … 영웅을 한 명씩 사귀어서 … 전투가 끝나면 마을에서 재정비하거나 정치하는 시간")
            g.goto(U); g.evaluate("window.__hold=1;localStorage.removeItem('yeongung')"); go(); g.tap("#page .go", force=True); g.wait_for_selector(".me2 button", timeout=20000); g.wait_for_timeout(400)
            ok("남·여 주인공 고르기", g.locator(".me2 button").count() == 2); g.tap(".me2 [data-v=me_b]"); g.wait_for_timeout(500); g.evaluate("__g.clock.base=4;__g.clock.set()"); r = False
            for _ in range(120):
                if g.evaluate("!!__g.TW.st"): r = True; break
                g.touchscreen.tap(195, 770); g.wait_for_timeout(150)
            ok("고른 주인공이 첫 마을을 걸음", r and g.evaluate("__g.sv.me==='me_b'&&__g.TW.st.P.lead==='hwanung'"))
            go({"v": 2, "ch": 0, "sc": 5, "top": 0}); start("__g.TW.st&&__g.TW.st.day&&!__g.TW.st.talking"); a = g.evaluate("[document.querySelectorAll('#act .dy').length,Math.min(...[...document.querySelectorAll('#act .dy')].map(b=>b.getBoundingClientRect().height))]"); ok(f"하루에 할 일 네 가지, 손가락 크기 {a}", a[0] == 4 and a[1] >= 60)
            auto("__g.TW.st&&__g.TW.st.day&&__g.TW.st.day.n==1&&!__g.TW.st.talking&&document.querySelectorAll('#act .dy').length==3"); k = g.evaluate("JSON.stringify([__g.sv.bond,__g.sv.land,__g.sv.mir])"); go(); start("__g.TW.st&&__g.TW.st.day&&!__g.TW.st.talking"); ok("낮에 나가도 낮부터", g.evaluate("__g.TW.st.day.n") == 1 and g.evaluate("JSON.stringify([__g.sv.bond,__g.sv.land,__g.sv.mir])") == k)
            ok("세 번 하고 나면 본래 이야기로", auto("__g.TW.st&&!__g.TW.st.day&&!__g.TW.st.talking&&__g.TW.st.step==0")); ok("벗·저울·거울·단계 가운데 셋이 자람", g.evaluate("(__g.sv.bond.hwanung>0)+(JSON.stringify(__g.sv.land)!='{\"g\":5,\"m\":5,\"s\":5}')+(__g.sv.mir>0)+Object.values(__g.sv.hero).some(h=>h.lv>1||h.xp>0)") >= 3)
            go({"v": 2, "ch": 1, "sc": 4, "top": 1, "bond": {"hwanung": 3, "tigerK": 4}}); start("!!__g.B.now()"); g.evaluate("for(const u of __g.B.units())if(!u.side)u.hp=5;for(let i=0;i<3;i++)__g.Me.charge()"); g.wait_for_timeout(300); ok("거울이 차면 단추가 커짐", g.evaluate("document.getElementById('mir').className") == "on" and g.evaluate("document.getElementById('mir').getBoundingClientRect().width") >= 70)
            g.evaluate("document.getElementById('mir').click()"); g.wait_for_selector("#card.on .pal button", timeout=8000); ok("사귄 벗을 고를 수 있음", all(w in g.inner_text("#card") for w in ("환웅", "거울 빛"))); g.evaluate("document.querySelector('#card .pal [data-v=me]').click()"); ok("거울 빛으로 모두 힘이 참", till("__g.B.units().filter(u=>!u.side&&u.hp>5).length>=2"))
            till("!!__g.B.now()"); g.evaluate("for(let i=0;i<3;i++)__g.Me.charge();window.__h=__g.B.units().filter(u=>u.side).reduce((s,u)=>s+u.hp,0);document.getElementById('mir').click()"); g.wait_for_selector("#card.on .pal button", timeout=8000); g.evaluate("document.querySelector('#card .pal [data-v=hwanung]').click()"); ok("벗이 와서 돕고 감", till("!!__g.B.now()&&__g.Me.chg()===0") )
            go({"v": 2, "ch": 2, "sc": 5, "top": 2}); g.tap("#page [data-a=map]", force=True); g.wait_for_selector("#atlas"); g.wait_for_timeout(300); a = g.evaluate("(()=>{const L=[...document.querySelectorAll('#atlas .era')];return [L.length,document.querySelector('#atlas p').textContent,document.documentElement.scrollWidth<=innerWidth]})()"); ok("역사 지도 " + str(a), a[0] >= 20 and a[2]); g.evaluate("document.querySelector('#atlas [data-t=\"1\"]').click()"); ok("궁금한 길", g.locator("#atlas .way").count() >= 5)
            g.evaluate("document.querySelector('#atlas [data-t=\"0\"]').click();document.querySelector('#atlas .op')||document.querySelector('#atlas .era').click()"); g.evaluate("(()=>{const e=document.querySelectorAll('#atlas .era')[0];if(!e.parentNode.classList.contains('op'))e.click()})()"); g.wait_for_timeout(200); g.evaluate("document.querySelector('#atlas .ev[data-g]').click()"); g.evaluate("__g.clock.base=4;__g.clock.set()"); ok("지도에서 사건을 눌러 바로 가기", till("!!__g.TW.st||!!__g.B.now()", 150) and g.evaluate("[__g.sv.ch,__g.sv.sc]") == [2, 5])
        if part in ("", "8"):
            # 곁이야기: 지도에서 들어가는 고조선 네 사건 (회장님 2026-12-28 "내가 모든 역사를 배우게 하기 위해 얼마나 세분화하려고 했는지 생각해야")
            EV = "(n=>{const E=[...document.querySelectorAll('#atlas .ev')].find(b=>b.textContent.includes(n));return E?[E.dataset.g||'',E.querySelector('b').textContent]:0})"
            def book(v):   # 역사 지도의 고조선 칸을 편다
                go(v); g.tap("#page [data-a=map]", force=True); g.wait_for_selector("#atlas"); g.evaluate("document.querySelector('#atlas [data-t=\"0\"]').click()")
                for k in range(3):
                    if g.evaluate(EV + "('고인돌을 옮겨라')"): return
                    g.evaluate("k=>document.querySelectorAll('#atlas .era')[k].click()", k); g.wait_for_timeout(150)
            book({"v": 2, "ch": 1, "sc": 3, "top": 1}); ok("나라를 세우기 전에는 곁이야기가 '다음에'", g.evaluate(EV + "('고인돌을 옮겨라')") == ["", "다음에"])
            go({"v": 2, "ch": 2, "sc": 5, "top": 2, "jade": 7}); ok("첫 화면에 새 이야기 일곱", "새 이야기 7" in g.inner_text("#page [data-a=map]")); book({"v": 2, "ch": 2, "sc": 5, "top": 2, "jade": 7}); ok("지도에서 갈 수 있음", g.evaluate(EV + "('고인돌을 옮겨라')") == ["x1,0", "가기"])
            g.evaluate("[...document.querySelectorAll('#atlas .ev')].find(b=>b.dataset.g==='x1,0').click()"); g.evaluate("__g.clock.base=4;__g.clock.set()"); till("__g.TW.st&&!__g.TW.st.talking"); ok("돌을 끄는 데까지", auto("__g.TW.st&&__g.TW.st.step==2&&__g.TW.st.ges&&!__g.TW.st.talking")); q = g.evaluate("__g.TW.st.ges.box"); ok(f"손 자리가 화면 안에, 넉넉히 {q}", q["r"] >= 60 and q["x"] - q["r"] >= 0 and q["x"] + q["r"] <= 390)
            go(); start("__g.TW.st&&!__g.TW.st.talking"); ok("나갔다 와도 하던 곁이야기 그 단계", g.evaluate("[__g.sv.side&&__g.sv.side.ch,__g.TW.st.step]") == ["x1", 2]); ok("고인돌을 끝까지", auto("document.getElementById('page').className=='on'&&!__g.TW.st"))
            ok("본 이야기 자리는 그대로, 상과 다녀온 표시", g.evaluate("[__g.sv.ch,__g.sv.sc,__g.sv.side,__g.sv.jade>=17,__g.sv.x['x1.0']]") == [2, 5, None, True, 1]); go(); ok("새 이야기가 여섯으로", "새 이야기 6" in g.inner_text("#page [data-a=map]"))
            g.tap("#page [data-a=map]", force=True); g.wait_for_selector("#atlas")
            for k in range(3):
                if g.evaluate(EV + "('고인돌을 옮겨라')"): break
                g.evaluate("k=>document.querySelectorAll('#atlas .era')[k].click()", k); g.wait_for_timeout(150)
            ok("지도에 '다녀옴'", g.evaluate(EV + "('고인돌을 옮겨라')")[1] == "다녀옴"); g.evaluate("document.querySelector('#atlas [data-t=\"2\"]').click()"); a = g.evaluate("[document.querySelectorAll('#atlas .gj>div').length,[...document.querySelectorAll('#atlas .gj>div')].every(e=>e.querySelector('p').textContent&&e.querySelector('small').textContent&&e.querySelector('em').textContent),document.documentElement.scrollWidth<=innerWidth]"); ok("고증 노트: 모든 줄에 본 곳과 갈래 " + str(a), a[0] >= 40 and a[1] and a[2])
            ok("부여와 이웃 나라들은 영고 잔치를 마쳐야 열림", g.evaluate("__g.xopen('x2')") == 0)
        if part in ("", "8", "9"):
            bad = []; g.evaluate("window.__hold=1")
            for i in ("1.1", "1.2", "1.3", "1.4", "1.5", "1.6") * (part != "9") + ("2.0", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "3.0", "3.1", "3.2", "3.3") * (part != "8"):
                g.goto(f"{U}?at=x{i}&k=4&easy=1"); g.wait_for_function("window.__ok&&__g.TW.st", timeout=60000)
                if not auto(f"!!(__g.sv.x||{{}})['x{i}']"): bad.append(i)
            ok("곁이야기 열여덟(나눠서) 손으로 끝까지", not bad); bad and print("   ", bad)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
