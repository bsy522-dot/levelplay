"""과학 실험실 — 첫 화면·첫 판 배우기·실험 열한 가지 시작·원자 만들기·원소 찾기·주기율표·고장 난 저장·이어 하기·나가기, 미션(손 그림만 따라 첫 미션·다시 열어도 남음·목록·하러 가기·선물·화면 크기 넷)이 되는지.
실행: python tests/test_gwahak.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). 게임 주소를 바로 연다(카드 연결은 따로)."""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXS = ['cab', 'ice', 'gas', 'elec', 'float', 'pend', 'flame', 'mag', 'light', 'fall', 'chain', 'atom', 'scan']
MIS = {'juice': 'tut', 'bulb': 'elec', 'iron': 'mag', 'white': 'light', 'egg': 'float', 'fire3': 'flame', 'vac': 'fall', 'guess': 'ice', 'pickz': 'atom', 'half': 'pend', 'chain': 'chain'}
SHOT = os.environ.get('SHOTS') or os.environ.get('TEMP', '.')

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
    url = base + "games/gwahak/index.html"; fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/gwahak" in r.url else None)
        def enter(u=url):
            pg.goto(u, wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1200)
        E = pg.evaluate; tap = lambda q: pg.locator(q).first.tap()
        cue = lambda: E("(()=>{const c=__g.A.cue&&__g.A.cue(__g.A.t);return c?JSON.stringify(c):''})()")
        def drag(a, c, n=14):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(400)
        enter()
        ok("첫 화면 글꼴", E("document.fonts.check('900 20px BB','과학 실험실')")); ok("첫 화면 고를 것은 셋(배우기·실험·원소)", E("[...document.querySelectorAll('#menu [data-m]')].map(b=>b.dataset.m).join()") == "learn,pick,elem")
        ok("처음 온 사람에게 '첫 판 배우기'가 맨 위", E("document.querySelector('#menu [data-m]').dataset.m") == "learn")
        ok("실험 열한 가지 + 원소 놀이 둘", sorted(E("[...__g.EX,...__g.EXA].map(x=>x.id)")) == sorted(EXS))
        tap("[data-m=learn]"); pg.wait_for_timeout(1800); ok("첫 판 배우기 열림", E("__g.mode") == "lab")
        for i in range(3):   # 길잡이 손짓을 그대로 따라 잎 세 장 넣기
            c = json.loads(cue() or "{}")
            if c.get("hand") == "drag": drag((c.get("hx", c["x"]), c.get("hy", c["y"])), (c["tx"], c["ty"]))
        ok("손짓을 따라 끌면 잎이 비커에 들어감", E("JSON.stringify(__g.SV.sk)").count("drag") and E("__g.SV.sk.drag||0") >= 3)
        pg.wait_for_timeout(1200); c0 = json.loads(cue() or "{}")   # 끌기·꾹을 못 하는 아이: 손 그림 자리를 톡 누르기만 한다
        for _ in range(5):
            c = json.loads(cue() or "{}")
            if not c or c.get("v") != c0.get("v"): break
            pg.mouse.click(c.get("hx", c["x"]), c.get("hy", c["y"])); pg.wait_for_timeout(2500)
        pg.wait_for_timeout(1500)
        ok("손 그림 자리를 톡 누르면 손이 대신 꾹 부어 다음으로", c0.get("hand") == "hold" and json.loads(cue() or "{}").get("v") not in (None, "hold"))
        ok("다음 할 일 화살표가 늘 보임", bool(cue()))
        tap("#home"); pg.wait_for_timeout(900); ok("나가도 첫 판 배우기가 맨 위에 남음", E("__g.SV.cur&&__g.SV.cur.id") == "tut" and E("document.querySelector('#menu [data-m]').dataset.m") == "learn")
        for k in EXS:
            E(f"__g.home(); __g.go('{k}')"); pg.wait_for_timeout(1700)
            for _ in range(6):   # 맞혀 보기가 먼저 나오면 아무거나 고른다(답 순서는 섞임)
                if E("!!document.querySelector('#sheet.on .op button')"): pg.locator("#sheet.on .op button").first.click(); pg.wait_for_timeout(1100)
                else: break
            ok(f"{k} 실험 시작·길잡이 있음", E("__g.mode") == "lab" and bool(cue()))
        E("__g.home(); __g.go('atom')"); pg.wait_for_timeout(1800)
        while E("!!document.querySelector('#sheet.on .op button')"): pg.locator("#sheet.on .op button").first.click(); pg.wait_for_timeout(1100)
        c = json.loads(cue() or "{}"); pg.mouse.click(c["x"], c["y"] + 34); pg.wait_for_timeout(600)
        ok("양성자를 하나 넣으면 수소", "수소" in pg.inner_text("#read"))
        E("__g.home()"); pg.wait_for_timeout(700); tap("[data-m=elem]"); pg.wait_for_timeout(700); ok("원소 = 원자 만들기·원소 찾기·주기율표", E("[...document.querySelectorAll('#modal .gal button')].map(b=>b.dataset.a).join()") == "atom,scan,table,memo"); tap("#modal .gal button[data-a=table]"); pg.wait_for_timeout(900); ok("주기율표 118칸", E("document.querySelectorAll('#modal .pt button').length") == 118); pg.locator("#modal .pt button[data-a='8']").tap(); pg.wait_for_timeout(400); ok("칸을 누르면 원소 카드(산소)", "산소" in pg.inner_text("#ecard"))
        E("__g.ui.shut&&__g.ui.shut()"); pg.wait_for_timeout(300)
        enter(url + "?t=1"); E("localStorage.setItem('gwahakLab','{고장')"); enter()   # ?t=1 창은 나갈 때 저장하지 않으므로 넣은 값이 그대로 남는다; ok("고장 난 저장이어도 열림", E("__g.mode") == "menu")
        enter(url + "?t=1"); E("localStorage.setItem('gwahakLab',JSON.stringify({v:1,lv:1,tut:1,ex:{ice:{s:2,n:1}},el:{1:'원자 만들기'},cur:{id:'cab',ph:2}}))"); enter()
        ok("저장한 실험·원소·이어서 하기가 다시 보임(맨 위)", E("__g.SV.ex.ice.s") == 2 and E("!!__g.SV.el[1]") and E("document.querySelector('#menu [data-m]').dataset.m") == "cont")
        tap("#set2"); pg.wait_for_timeout(500); ok("수준 고르기는 설정 안에", E("document.querySelectorAll('#modal [data-a^=lv]').length") == 4 and E("!document.querySelector('#menu .lv button')")); E("__g.ui.shut()"); pg.wait_for_timeout(300)
        tap("[data-m=cont]"); pg.wait_for_timeout(2000); ok("이어 하기 = 하던 실험의 하던 걸음(2)", E("__g.mode") == "lab" and E("__g.A.ex&&__g.A.ex.id") == "cab" and E("__g.A.at") == 2)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs)
        E("__g.home()"); pg.wait_for_timeout(600); tap("#home2"); pg.wait_for_timeout(1500); ok("나가기 단추 = 배움퀘스트 첫 화면으로", "games/gwahak" not in pg.url); pg.context.close()
        # ---- 미션: 처음 온 아이가 손 그림 자리만 눌러 첫 미션을 깬다 → 나갔다 와도 남는다 ----
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter()
        ok("처음엔 미션 0 / 12 띠와 다음 미션", "미션 0 / 12" in pg.inner_text("#msn") and "보라 물 만들기" in pg.inner_text("#msn"))
        import time; t0 = time.time(); n = 0
        while time.time() - t0 < 120 and not E("__g.Q.done('juice')"):
            if E("__g.mode") == "menu": r = pg.locator("[data-m=learn]").bounding_box(); pg.mouse.click(r["x"] + r["width"] - 44, r["y"] + 22); pg.wait_for_timeout(1500); continue
            if E("!!document.querySelector('#sheet.on .nx button.g')"): r = pg.locator("#sheet.on .nx button.g").bounding_box(); pg.mouse.click(r["x"] + r["width"] * .6, r["y"] + r["height"] * .6); pg.wait_for_timeout(600); continue
            c = json.loads(cue() or "{}")
            if c and "x" in c: pg.mouse.click(c.get("hx", c["x"]), c.get("hy", c["y"])); n += 1; pg.wait_for_timeout(900)
            else: pg.wait_for_timeout(250)
        ok(f"손 그림 자리만 {n}번 눌러 첫 미션(보라 물)을 깸 {time.time() - t0:.0f}초", E("__g.Q.done('juice')"))
        pg.wait_for_timeout(2500); ph0 = E("__g.SV.cur&&__g.SV.cur.ph"); tap("#home"); pg.wait_for_timeout(900); enter()
        ok(f"다시 열어도 깬 미션과 하던 걸음({ph0})이 남음", E("__g.Q.done('juice')") and "미션 1 / 12" in pg.inner_text("#msn") and E("__g.SV.cur.id") == "tut" and E("__g.SV.cur.ph") == ph0 and "하던 곳부터" in pg.inner_text("#menu [data-m=learn]"))
        tap("[data-m=learn]"); pg.wait_for_timeout(1800); ok("첫 판 배우기를 누르면 그 걸음부터(처음 설명 없이)", E("__g.A.ex.id") == "tut" and E("__g.A.at") == ph0); tap("#home"); pg.wait_for_timeout(900)
        tap("#msn button"); pg.wait_for_timeout(500); ok("미션 목록 열두 개와 다음 미션에 '하러 가기'", E("[document.querySelectorAll('.qx-l .r').length,document.querySelectorAll('.qx-l .r.n em').length]") == [12, 1] and "하러 가기" in pg.inner_text(".qx-l .r.n") and "전구에 불 켜기" in pg.inner_text(".qx-l .r.n"))
        pg.screenshot(path=os.path.join(SHOT, "gwahak_list.png")); tap(".qx-l .r.n"); pg.wait_for_timeout(1800); ok("'하러 가기'를 누르면 전구 회로 실험의 전선 잇기로", E("__g.A.ex.id") == "elec" and E("__g.A.at") == 1 and E("__g.mode") == "lab"); E("__g.home()"); pg.wait_for_timeout(500); pg.context.close()
        # ---- 기호 외우기: 1~10번을 손으로 눌러 끝까지 외운다(보기 자리는 매번 섞임, 틀리면 다시 나옴, 나갔다 와도 남음) ----
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter()
        E("__g.runM('memo')"); pg.wait_for_timeout(500); ok("기호 외우기 = 네 묶음", E("[...document.querySelectorAll('.memo .ml button')].map(b=>b.dataset.a).join()") == "a,b,c,g")
        CUR = "(e=>({t:e.dataset.t,a:e.dataset.ans,ask:!!e.querySelector('.mo,.ms'),done:!!e.querySelector('.mf.on'),o:[...e.querySelectorAll('.mo button')].map(b=>b.dataset.a),sz:Math.min(...[...e.querySelectorAll('.mo button,.mb button')].map(b=>b.offsetHeight))}))(document.querySelector('#modal>div'))"
        def rnd(sid, wrong=0, cap=40):   # 한 판을 손으로 끝까지
            if sid: E(f"void __g.ME.play('{sid}')"); pg.wait_for_timeout(250)
            tap(".memo [data-a=go]"); pg.wait_for_timeout(250)
            for i in range(cap):
                d = E(CUR)
                if not d["ask"]: return i
                kinds.add(d["t"]); sizes.append(d["sz"])
                if d["o"]: assert d["o"].count("o" + d["a"]) == 1 and len(set(d["o"])) == 4, d; spots.add(d["o"].index("o" + d["a"]))
                k = d["a"]
                if wrong > 0: wrong -= 1; k = next(x[1:] for x in d["o"] if x[1:] != k) if d["o"] else str(int(k) % 20 + 1)
                if d["t"] == "spot": tap(f".ms [data-a=s{k}]"); tap(".memo [data-a=set]")
                else: tap(f".mo [data-a=o{k}]")
                pg.wait_for_timeout(150)
                if E("!!document.querySelector('.mf button')"): tap(".mf button")
                else:
                    for _ in range(30):
                        pg.wait_for_timeout(100)
                        if not E("!!document.querySelector('.mf.on')"): break
                pg.wait_for_timeout(80)
            return cap
        kinds, sizes, spots = set(), [], set(); n1 = rnd("a", wrong=1); ok(f"틀린 것은 그 판 끝에 다시 나옴({n1}문제)", n1 == 9)
        for _ in range(9):
            if E("__g.ME.learned()") >= 10: break
            rnd("a")
        ok(f"1~10번을 모두 외움(여덟 판 안) · 묻는 방향 {sorted(kinds)} · 정답 자리 {sorted(spots)}", E("__g.ME.learned()") >= 10 and kinds == {"sym", "name", "spot"} and spots == {0, 1, 2, 3}); ok(f"누르는 칸 높이 {min(sizes)}", min(sizes) >= 64)
        E("__g.ui.shut()"); pg.wait_for_timeout(600); ok("미션 '기호 열 개' 깸", E("__g.Q.done('memo')")); enter(); ok("다시 열어도 외운 원소가 남음", E("__g.ME.learned()") >= 10)
        kinds.clear(); rnd("g"); ok(f"무리 이름 {sorted(kinds)}", kinds == {"line", "mem"}); pg.context.close()
        # ---- 미션마다 하러 가기 · 장마다 선물 · 화면 크기 넷 (?t=1 = 저장 안 함) ----
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter(url + "?t=1")
        bad = []
        for m, x in MIS.items():
            E(f"__g.runM('{m}')"); pg.wait_for_timeout(1500)
            if E("__g.mode") != "lab" or E("__g.A.ex.id") != x: bad.append(m)
            E("__g.home()"); pg.wait_for_timeout(300)
        ok(f"미션 열한 개 모두 하러 가기로 그 실험이 열림 {bad}", not bad and not errs)
        E("__g.go('ice')"); pg.wait_for_timeout(1200); ok("실험 중에는 숨은 첫 화면 미션 띠가 손가락을 가로채지 않음", E("(r=>!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('#menu'))(document.getElementById('msn').getBoundingClientRect())")); E("__g.home()"); pg.wait_for_timeout(400)
        for i, (ids, gn) in enumerate([(["juice", "bulb", "iron"], "번개 공"), (["white", "egg", "fire3", "vac"], "무지개 프리즘"), (["guess", "pickz", "memo", "half", "chain"], "금빛 원자 트로피")]):
            E(f"__g.Q.grant({json.dumps(ids[1:])}); __g.Q.best('{ids[0]}', 9)"); pg.wait_for_timeout(5200); on = E("!!document.querySelector('.qx-c.on')"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_party{i}.png"))
            ok(f"{i + 1}장을 다 깨면 축하와 선물 '{gn}'", on and gn in pg.inner_text(".qx-c") and E(f"__g.G3.GF[{i}].visible"))
            if on: r = pg.locator(".qx-c .ok").bounding_box(); pg.mouse.click(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); pg.wait_for_timeout(1500)
            ok(f"'보러 가기' = 첫 화면 실험대 위 {gn}(으)로 다가가 보여 줌", not E("__g.Q.isOpen") and E("__g.mode") == "menu"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_gift{i}.png")); pg.wait_for_timeout(4500)
        pg.screenshot(path=os.path.join(SHOT, "gwahak_gifts.png"))
        INV = "(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})"
        for w, h in [(390, 844), (360, 640), (800, 1180), (844, 390)]:
            pg.set_viewport_size({"width": w, "height": h}); enter(url + "?t=1"); E("__g.Q.open()"); pg.wait_for_timeout(500); a = E(f"{INV}('.qx-l .x')") and E(f"{INV}('.qx-l .r.n em')"); E("__g.Q.shut()")
            E("__g.Q.party(0)"); pg.wait_for_timeout(1800); c = E(f"{INV}('.qx-c .ok')") and E(f"{INV}('.qx-c .in')"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_party_{w}x{h}.png")); E("__g.Q.shut()"); pg.wait_for_timeout(300)
            ok(f"{w}x{h} 미션 목록·축하 단추가 화면 안", a and c)
        ok("스크립트 오류 없음(미션) " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
