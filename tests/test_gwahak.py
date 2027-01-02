"""과학 실험실 — 첫 화면(이어서·물리·전기·화학), 과학 지도(칸·쪽지·이어 하기·뒤로), 첫 판을 진짜 손짓으로 끝까지, 톡 누르기만 하면 대신 해 주지 않음, 실험마다 시작·길잡이,
원자 만들기·주기율표·기호 외우기, 고장 난 저장·예전 저장 옮기기, 과목별 미션(목록·하러 가기·선물), 화면 크기 다섯이 되는지. 화면은 회장님 폰 크기(340x693)로 본다.
실행: python tests/test_gwahak.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). 게임 주소를 바로 연다(카드 연결은 따로). 실험 모두를 손짓으로 끝까지: python tests/gwahak_hand.py all"""
import functools, http.server, json, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gwahak_hand import Hand

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXS = ['cab', 'ice', 'gas', 'elec', 'float', 'pend', 'flame', 'mag', 'light', 'fall', 'chain', 'atom', 'scan', 'move', 'newton', 'work', 'crash', 'spin', 'lever', 'stat', 'emag', 'induc', 'wave', 'emw', 'pvt', 'kin', 'heat', 'steam', 'em', 'nuc', 'decay', 'photo', 'slit', 'fiss', 'semi', 'rela', 'vec', 'graph']
MIS = {'juice': 'tut', 'bulb': 'elec', 'para': 'elec', 'iron': 'mag', 'poles': 'mag', 'white': 'light', 'egg': 'float', 'fire3': 'flame', 'vac': 'fall', 'guess': 'ice', 'pickz': 'atom', 'half': 'pend', 'chain': 'chain', 'lift': 'lever', 'loop': 'work', 'crane': 'emag', 'gen': 'induc', 'flags': 'vec', 'wheel': 'steam', 'helium': 'nuc', 'react': 'fiss', 'diode': 'semi'}
PH = {'width': 340, 'height': 693}   # 회장님 폰에서 게임 창이 보이는 크기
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
        pg = b.new_context(viewport=PH, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/gwahak" in r.url else None)
        def enter(u=url):
            for t in range(6):
                try: pg.goto(u, wait_until="load"); break
                except Exception as e:   # 이 PC 의 소켓이 모자랄 때(ERR_NO_BUFFER_SPACE)
                    if t == 5 or "NO_BUFFER" not in str(e): raise
                    pg.wait_for_timeout(5000)
            pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1200)
        E = pg.evaluate; tap = lambda q: pg.locator(q).first.tap()
        cue = lambda: E("(()=>{const c=__g.A.cue&&__g.A.cue(__g.A.t);return c?JSON.stringify(c):''})()")
        def drag(a, c, n=14):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]; pg.mouse.up(); pg.wait_for_timeout(400)
        enter()
        ok("첫 화면 글꼴", E("document.fonts.check('900 20px BB','과학 실험실')")); ok("첫 화면 = 첫 판 배우기 + 과목 셋(물리·전기·화학)", E("[...document.querySelectorAll('#menu [data-m]')].map(b=>b.dataset.m).join()") == "learn,phys,elec,chem")
        ok(f"실험 {len(EXS) - 2}가지 + 원소 놀이 둘", sorted(E("[...__g.EX,...__g.EXA].map(x=>x.id)")) == sorted(EXS))
        ND = E("Object.keys(__g.ND.ND)"); TR = E("__g.ND.TREE.flatMap(s=>s.B.flatMap(b=>b.L))"); ok(f"지도 칸 {len(ND)}개가 갈래에 빠짐없이 한 번씩, 만든 실험은 모두 지도에", sorted(ND) == sorted(TR) and not set(EXS) - set(ND))
        # ---- 처음 온 사람: 톡 누르기만 하면 대신 해 주지 않고, 진짜 손짓으로 하면 끝까지 간다 ----
        tap("[data-m=learn]"); pg.wait_for_timeout(1800); ok("첫 판 배우기 열림", E("__g.mode") == "lab"); c0 = json.loads(cue() or "{}")
        for _ in range(4):
            c = json.loads(cue() or "{}")
            if "x" in c: pg.touchscreen.tap(c.get("hx", c["x"]), c.get("hy", c["y"])); pg.wait_for_timeout(700)
        ok("톡톡 누르기만 하면 대신 해 주지 않음(잎은 끌어야 들어감)", c0.get("hand") == "drag" and not E("__g.SV.sk.drag||0") and json.loads(cue() or "{}").get("v") == c0.get("v"))
        H = Hand(pg, pg.context.new_cdp_session(pg)); t0 = time.time(); done = H.play("tut", 1, 0, 200); ok(f"길잡이 손짓 그대로 첫 판을 끝까지 {time.time() - t0:.0f}초 " + ("" if done else str(H.log[-2:])), done and E("__g.SV.tut") == 1); ok("미션 '보라 물 만들기' 깸", E("__g.Q.done('juice')"))
        ok("끝난 뒤 단추 = 한 번 더·지도" , E("[...document.querySelectorAll('#res~* button,#sheet.on .nx button')].map(b=>b.textContent).join()").startswith("한 번 더,지도"))
        # ---- 과학 지도: 과목 단추 → 지도 → 칸 → 쪽지(걸음 이름) → 시작 → 뒤로 = 그 칸 → 뒤로 = 첫 화면 ----
        E("__g.home()"); pg.wait_for_timeout(700); ok("첫 판을 마치면 '이어서 하기'가 맨 위", E("document.querySelector('#menu [data-m]').dataset.m") == "cont")
        SEE = "(q=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!t&&e.contains(t)||t===e})"
        for k, first in [("phys", "fall"), ("elec", "stat"), ("chem", "cab")]:
            tap(f"#menu [data-m={k}]"); pg.wait_for_timeout(900); ok(f"'{k}' 단추 = 지도가 그 과목 자리로(첫 칸이 화면 안)", E("__g.mode") == "map" and E(f"{SEE}('[data-n={first}]')") and E("__g.SV.sub") == k); pg.screenshot(path=os.path.join(SHOT, f"gwahak_map_{k}.png")); tap("#map .mh>button"); pg.wait_for_timeout(500)
        ok("지도에서 뒤로 = 첫 화면", E("__g.mode") == "menu"); tap("#menu [data-m=phys]"); pg.wait_for_timeout(900); tap("[data-n=fall]"); pg.wait_for_timeout(500)
        L = E("[...document.querySelectorAll('#note li')].map(e=>e.textContent)"); ok(f"칸을 누르면 걸음 이름이 차례로 {len(L)}개", len(L) >= 5 and "맞혀 보기" in L[0] and "왜 그럴까" in L[-1]); pg.screenshot(path=os.path.join(SHOT, "gwahak_note.png"))
        tap("#note .g"); pg.wait_for_timeout(1700); ok("시작하기 = 그 실험의 첫 걸음, 이름 아래 걸음 이름", E("__g.A.ex.id") == "fall" and "맞혀 보기" in pg.inner_text("#nm")); pg.locator("#sheet.on .op button").first.tap(); pg.wait_for_timeout(2600); st = E("__g.A.at")
        tap("#home"); pg.wait_for_timeout(900); ok("실험에서 뒤로 = 지도의 그 칸(하던 곳 표시)", E("__g.mode") == "map" and E(f"{SEE}('[data-n=fall]')") and "하던 곳" in pg.inner_text("[data-n=fall]")); tap("[data-n=fall]"); pg.wait_for_timeout(500)
        ok("쪽지에 이어서 하기와 처음부터", "이어서 하기" in pg.inner_text("#note .nx") and "처음부터" in pg.inner_text("#note .nx")); tap("#note .g"); pg.wait_for_timeout(1500); ok(f"이어서 하기 = 하던 걸음({st})", st >= 1 and E("__g.A.at") == st)
        ok("폰의 뒤로 = 실험 → 지도 → 첫 화면 → 게임 밖", E("lpBack()") is True and E("__g.mode") == "map" and E("lpBack()") is True and E("__g.mode") == "menu" and E("lpBack()") is False)
        E("__g.map(null,'move')"); pg.wait_for_timeout(700); mk = E("[...document.querySelectorAll('#map .nd.mk')].map(b=>b.dataset.n)")
        if mk: E(f"__g.MP.note('{mk[0]}')"); pg.wait_for_timeout(300); ok(f"아직 못 만든 칸 {len(mk)}개는 '만들고 있어요'라고 밝힘", "만들고 있어요" in pg.inner_text("#note") and not E("document.querySelector('#note .g')")); E("__g.MP.shutNote()")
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
        E("__g.map(null,'table')"); pg.wait_for_timeout(700); tap("[data-n=table]"); pg.wait_for_timeout(500); E("document.querySelector('#note.on .g')&&document.querySelector('#note .g').click()"); pg.wait_for_timeout(900); ok("주기율표 118칸", E("document.querySelectorAll('#modal .pt button').length") == 118); pg.locator("#modal .pt button[data-a='8']").tap(); pg.wait_for_timeout(400); ok("칸을 누르면 원소 카드(산소)", "산소" in pg.inner_text("#ecard"))
        E("__g.ui.shut&&__g.ui.shut()"); pg.wait_for_timeout(300)
        enter(url + "?t=1"); E("localStorage.setItem('gwahakLab','{고장')"); enter()   # ?t=1 창은 나갈 때 저장하지 않으므로 넣은 값이 그대로 남는다; ok("고장 난 저장이어도 열림", E("__g.mode") == "menu")
        enter(url + "?t=1"); E("localStorage.setItem('gwahakLab',JSON.stringify({v:1,lv:1,tut:1,ex:{ice:{s:2,n:1}},el:{1:'원자 만들기'},cur:{id:'cab',ph:2}}))"); enter()
        ok("저장한 실험·원소·이어서 하기가 다시 보임(맨 위)", E("__g.SV.ex.ice.s") == 2 and E("!!__g.SV.el[1]") and E("document.querySelector('#menu [data-m]').dataset.m") == "cont"); ok("예전 저장의 하던 걸음도 지도 칸에 옮겨짐", E("__g.SV.pr.cab&&__g.SV.pr.cab.ph") == 2)
        tap("#set2"); pg.wait_for_timeout(500); ok("수준 고르기는 설정 안에", E("document.querySelectorAll('#modal [data-a^=lv]').length") == 4 and E("!document.querySelector('#menu .lv button')")); E("__g.ui.shut()"); pg.wait_for_timeout(300)
        tap("[data-m=cont]"); pg.wait_for_timeout(2000); ok("이어 하기 = 하던 실험의 하던 걸음(2)", E("__g.mode") == "lab" and E("__g.A.ex&&__g.A.ex.id") == "cab" and E("__g.A.at") == 2)
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs)
        E("__g.home()"); pg.wait_for_timeout(600); tap("#home2"); pg.wait_for_timeout(1500); ok("나가기 단추 = 배움퀘스트 첫 화면으로", "games/gwahak" not in pg.url); pg.context.close()
        # ---- 미션: 과목별 목록 · 나갔다 와도 남음 · 예전에 받은 선물 옮기기 ----
        pg = b.new_context(viewport=PH, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter()
        ok("처음엔 미션 0 / 23 띠", "미션 0 / 23" in pg.inner_text("#msn")); E("__g.Q.hit('bulb')"); pg.wait_for_timeout(1200); enter(); ok("다시 열어도 깬 미션이 남음", E("__g.Q.done('bulb')") and "미션 1 / 23" in pg.inner_text("#msn"))
        tap("#msn button"); pg.wait_for_timeout(500); T = E("[...document.querySelectorAll('.qx-l .tb button')].map(b=>b.textContent.replace(/\\s+/g,' '))"); ok(f"미션 목록 위에 과목 셋 {T}", len(T) == 3 and [t[:2] for t in T] == ["물리", "전기", "화학"])
        for i, (n, w) in enumerate([(12, "달걀"), (7, "쇳가루"), (4, "보라 물")]): tap(f".qx-l .tb [data-t='{i}']"); pg.wait_for_timeout(250); ok(f"과목 {i} = 미션 {n}개, 다음 것에 '하러 가기'", E("[document.querySelectorAll('.qx-l .r').length,document.querySelectorAll('.qx-l .r.n em').length].join()") == f"{n},1" and w in pg.inner_text(".qx-l .r.n")); pg.screenshot(path=os.path.join(SHOT, f"gwahak_list{i}.png"))
        tap(".qx-l .tb [data-t='1']"); pg.wait_for_timeout(250); tap(".qx-l .r.n"); pg.wait_for_timeout(1800); ok("'하러 가기'를 누르면 자석 실험의 자석 놓기로", E("__g.A.ex.id") == "mag" and E("__g.A.at") == 1 and E("__g.mode") == "lab"); E("__g.home()"); pg.wait_for_timeout(500)
        enter(url + "?t=1"); E("localStorage.setItem('msn_gwahak',JSON.stringify({v:1,d:{juice:1,bulb:1,iron:1},p:{},g:{0:1},n:12}));localStorage.removeItem('msn_gwahak_r')"); enter()   # 예전 장(첫걸음)에서 번개 공을 받은 사람
        ok("예전에 깬 미션과 받은 번개 공이 새 과목(전기)으로 그대로 옮겨짐", E("__g.Q.done('juice')&&__g.Q.done('iron')") and E("[0,1,2].map(i=>__g.G3.gift(i).visible).join()") == "false,true,false"); enter(); ok("두 번 옮기지 않음", E("[0,1,2].map(i=>__g.G3.gift(i).visible).join()") == "false,true,false"); pg.context.close()
        # ---- 기호 외우기: 1~10번을 손으로 눌러 끝까지 외운다(보기 자리는 매번 섞임, 틀리면 다시 나옴, 나갔다 와도 남음) ----
        pg = b.new_context(viewport=PH, is_mobile=True, has_touch=True, device_scale_factor=1).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter()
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
        pg = b.new_context(viewport=PH, is_mobile=True, has_touch=True, device_scale_factor=1).new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); E = pg.evaluate; enter(url + "?t=1")
        bad = []
        for m, x in MIS.items():
            E(f"__g.runM('{m}')"); pg.wait_for_timeout(1500)
            if E("__g.mode") != "lab" or E("__g.A.ex.id") != x: bad.append(m)
            E("__g.home()"); pg.wait_for_timeout(300)
        ok(f"미션 {len(MIS)}개 모두 하러 가기로 그 실험이 열림 {bad}", not bad and not errs)
        E("__g.go('ice')"); pg.wait_for_timeout(1200); ok("실험 중에는 숨은 첫 화면 미션 띠가 손가락을 가로채지 않음", E("(r=>!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('#menu'))(document.getElementById('msn').getBoundingClientRect())")); E("__g.home()"); pg.wait_for_timeout(400)
        for i, (ids, gn) in enumerate([(["egg", "vac", "white", "half", "guess", "chain", "lift", "loop", "flags", "wheel", "helium", "react"], "무지개 프리즘"), (["bulb", "iron", "para", "poles", "crane", "gen", "diode"], "번개 공"), (["juice", "fire3", "pickz", "memo"], "금빛 원자 트로피")]):
            E(f"__g.Q.grant({json.dumps(ids[1:])}); __g.Q.best('{ids[0]}', 9)"); pg.wait_for_timeout(5200); on = E("!!document.querySelector('.qx-c.on')"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_party{i}.png"))
            ok(f"{['물리', '전기', '화학'][i]} 미션을 다 깨면 축하와 선물 '{gn}'", on and gn in pg.inner_text(".qx-c") and E(f"__g.G3.gift({i}).visible"))
            if on: r = pg.locator(".qx-c .ok").bounding_box(); pg.mouse.click(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); pg.wait_for_timeout(1500)
            ok(f"'보러 가기' = 첫 화면 실험대 위 {gn}(으)로 다가가 보여 줌", not E("__g.Q.isOpen") and E("__g.mode") == "menu"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_gift{i}.png")); pg.wait_for_timeout(4500)
        pg.screenshot(path=os.path.join(SHOT, "gwahak_gifts.png"))
        INV = "(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})"
        for w, h in [(340, 693), (360, 640), (412, 846), (820, 1180), (776, 254)]:
            pg.set_viewport_size({"width": w, "height": h}); enter(url + "?t=1"); E("__g.Q.open()"); pg.wait_for_timeout(500); a = E(f"{INV}('.qx-l .x')") and E(f"{INV}('.qx-l .r.n em')"); E("__g.Q.shut()")
            E("__g.Q.party(0)"); pg.wait_for_timeout(1800); c = E(f"{INV}('.qx-c .ok')") and E(f"{INV}('.qx-c .in')"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_party_{w}x{h}.png")); E("__g.Q.shut()"); pg.wait_for_timeout(300)
            ok(f"{w}x{h} 미션 목록·축하 단추가 화면 안", a and c); m = E(f"['#menu h1','#menu .w','#menu [data-m=chem]','#msn button','#set2'].filter(q=>!{INV}(q))"); E("__g.map(null,'pend')"); pg.wait_for_timeout(700); v = E(f"{INV}('[data-n=pend]')"); cl = E("[...document.querySelectorAll('#map .nd b,#map .nd small')].filter(e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect().right>e.parentNode.getBoundingClientRect().right-3}).map(e=>e.textContent)"); E("__g.MP.note('pend')"); pg.wait_for_timeout(500); n = E(f"{INV}('#note .g')&&{INV}('#note .x')"); pg.screenshot(path=os.path.join(SHOT, f"gwahak_map_{w}x{h}.png")); E("__g.home()")
            ok(f"{w}x{h} 첫 화면 단추·지도 칸·쪽지 단추가 화면 안, 넘친 글 없음 {m}{cl}", not m and v and n and not cl)
        ok("스크립트 오류 없음(미션) " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
