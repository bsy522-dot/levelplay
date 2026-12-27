"""영어 여행 — 첫 화면(수준 고르기·표 단추), 시장 심부름·어디에 둘까·문장 무대·소리 박자를 손가락으로 끝까지, 정답 자리 섞임, 10개 뒤 다음 수준 고르기,
손 그림 자리만 톡톡 눌러도 첫 판 배우기·네 놀이가 끝까지 가는지(두 번 틀리면 손이 정답을 가리킴), 이어 하기·깨진 저장, 단어 수첩 (폰 390).
실행: python tests/test_yeongeo.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)
미션 열두 가지·선물 셋·하던 자리 저장(새로 고침해도 그 문제부터)까지.
문장 무대의 사람 일상 문장: 모든 문장을 훑어 조각을 이으면 원문인지·맞는 차례가 하나뿐인지, 틀린 문장이 다시 나오는지, 소리 끔, 조각 크기(폰 64·태블릿 80px).
시험 자리를 오래 쥐지 않게 열 토막(a~j)으로 나눠 따로따로 돌린다. 한 토막만: python tests/test_yeongeo.py [주소] --part c"""
import functools, http.server, os, socketserver, subprocess, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = "D:/AI/03_신사업/levelplay/docs/reports/게임재제작_20261225/00_공통"
PARTS = {"a": "첫 화면 셋·심부름·도장", "b": "놓기·무대·박자", "c": "손만 따라 첫 판 배우기", "d": "손만 따라 네 놀이·다음 수준", "e": "아무 데나·수첩·이어 하기", "f": "박자 기다림·문장 낱말 소리·얼굴 비키기", "g": "미션 목록·하러 가기·실제 결과로 깨기·선물", "h": "하던 자리 저장(새로 고침·뒤로)", "i": "네 크기에서 미션 띠·목록·축하 단추", "j": "사람 문장: 전부 훑기·순서 하나뿐·한 판·다시 나옴·소리 끔·조각 크기·이어 하기"}

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass   # 창이 닫히며 끊긴 연결
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return f"http://127.0.0.1:{srv.server_address[1]}/"

def part(name, base):
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()   # 켜 둔 시험 창 하나를 나눠 쓴다
    fails = []; t_start = time.time()
    def ok(n, v): print("통과" if v else "FAIL", n, flush=True); v or fails.append(n)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        cx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2); pg = cx.new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:120] + " @" + ((getattr(e, "stack", "") or "").split("\n")[1:2] or [""])[0].strip()[-70:])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "yeongeo" in r.url else None)
        def open_(q=""): pg.goto(base + "games/yeongeo/index.html?" + q, wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900)
        R = lambda js: pg.evaluate("()=>(" + js + ")"); wait = pg.wait_for_timeout
        def tap(x, y): pg.touchscreen.tap(x, y); wait(150)
        def drag(a, c, n=12):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]; pg.mouse.up(); wait(250)
        xy = lambda js: R(f"(p=>[p.x,p.y])(__g.toScreen({js}))")
        hand = lambda: R("(a=>a&&[a.x,a.y])(__g.gd.G.at)")
        def follow(done_js, limit=60):
            """손 그림이 있는 자리만 누른다. done_js 가 참이 되면 걸린 초와 누른 수를 돌려준다(못 하면 None)"""
            t0 = time.time(); n = 0
            while time.time() - t0 < limit:
                if R(done_js): return round(time.time() - t0), n
                a = hand()
                if a and 0 <= a[0] < 390 and 0 <= a[1] < 844: pg.mouse.click(a[0], a[1]); n += 1; wait(420)
                else: wait(150)
            return None, n

        if name == "a":
            open_("t=1")
            ok("첫 화면 글꼴(두 글꼴 모두 내려받아 씀)", R("['BB','SB'].every(n=>[...document.fonts].some(f=>f.family.replace(/\"/g,'')==n&&f.status=='loaded'))"))
            ok("첫 화면 고를 것은 셋(첫 판 배우기·놀이 고르기·단어 수첩), 오른쪽 위 수첩 단추 없음", R("[...document.querySelectorAll('#tix .tk')].map(b=>b.dataset.p).join()") == "learn,pick,book" and not R("document.getElementById('nbk')"))
            ok("표 글자가 커짐(이름 19px 이상, 표 높이 70px 이상)", R("parseFloat(getComputedStyle(document.querySelector('#tix .tk b')).fontSize)") >= 19 and R("document.querySelector('#tix .tk').offsetHeight") >= 70)
            ok("처음 온 사람에게 '첫 판 배우기'가 맨 앞에서 반짝이고 손이 가리킴", R("document.querySelector('#tix .tk').dataset.p=='learn'&&document.querySelector('#tix .tk').classList.contains('hot')") and R("(a=>{const r=document.querySelector('#tix [data-p=learn]').getBoundingClientRect();return a&&a.x>r.left&&a.x<r.right&&a.y>r.top&&a.y<r.bottom})(__g.gd.G.at)"))
            ok("수준 1~10을 처음부터 고를 수 있음", R("document.querySelectorAll('#lvl button').length") == 10)
            pg.locator("#lvl button").nth(9).tap(); wait(300); ok("수준 10 고르기", R("__g.SV.lv") == 10 and "수준 10" in R("document.querySelector('#lvw .lb').textContent"))
            n = R("__g.LV.slice(1).map(l=>l.length)"); ok(f"수준마다 낱말 60개 이상, 모두 {sum(n)}개", min(n) >= 60 and sum(n) >= 600)
            ok("수준 10은 대학 어려운 낱말(ubiquitous)과 뜻·발음·어원", R("(w=>!!(w&&w.lv==10&&w.ko&&w.ipa&&w.et))(__g.WD.ubiquitous)"))
            pg.locator("#lvl button").nth(0).tap(); wait(300)
            pg.locator("#tix [data-p=pick]").tap(); wait(300)
            ok("놀이 고르기를 누르면 놀이 넷과 돌아가기", R("[...document.querySelectorAll('#tix .tk')].map(b=>b.dataset.p).join()") == "shop,put,sent,beat,home")
            pg.locator("#tix [data-p=home]").tap(); wait(300); ok("돌아가기로 다시 셋", R("document.querySelectorAll('#tix .tk').length") == 3)
            pg.locator("#tix [data-p=pick]").tap(); wait(300); pg.locator("#tix [data-p=shop]").tap(); wait(3200)
            def shop_round(wrong=False):
                pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
                S = R("__g.PL.shop.slots.map(s=>s.k)"); need = R("__g.PL.shop.q().need"); idx = [S.index(k) for k in need for _ in range(need[k])]
                if wrong: w = [i for i, k in enumerate(S) if k not in need][0]; tap(*xy(f"__g.PL.shop.slotTop({w})")); wait(900)
                for i in idx: tap(*xy(f"__g.PL.shop.slotTop({i})")); wait(500)
                pg.locator("#give").tap(); wait(2600); return idx
            first = [shop_round(wrong=(r == 0))[0] for r in range(3)]
            ok(f"심부름 3판을 손가락으로 끝냄 ({R('__g.HB.n')}/10)", R("__g.HB.n") == 3)
            ok(f"정답 물건 자리가 매번 섞임 {first}", len(set(first)) > 1)
            R("__g.HB.n=9"); shop_round(); wait(600)
            ok("10개를 채우면 도장과 '다음 수준으로 갈지' 고르기", R("document.getElementById('modal').classList.contains('on')") and "수준 2로 가기" in R("document.getElementById('modal').textContent"))
            pg.locator("#modal [data-a=next]").tap(); wait(1500); ok("다음 수준을 고르면 수준 2로 이어짐", R("__g.HB.lv") == 2 and R("__g.SV.lv") == 2)
            R("(__g.SV.learn=1,__g.stopPlay(),__g.menu())"); wait(400); sub = R("document.querySelector('#tix .tk').textContent")
            pg.locator("#tix .tk").first.tap(); wait(1200)
            ok(f"다 배운 뒤 첫 칸은 '이어서 하기'이고 다음 놀이를 알아서 고름 ({sub[:24]})", "이어서 하기" in sub and R("__g.M.mode") == "play" and R("__g.PL[__g.HB.id].name") in sub and R("__g.HB.lv") == 2)

        elif name == "b":
            open_("t=1&go=put&lv=2"); wait(1300)
            def put_round(wrong=False):
                pg.wait_for_function("__g.PL.put.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); W = R("__g.PL.put.want.map(w=>[w.k,__g.ST.room.zones.indexOf(w.z)])")
                for k, zi in W:
                    pi = R(f"__g.PL.put.pets.findIndex(p=>p.k=='{k}')")
                    if wrong: drag(xy(f"__g.PL.put.petTop(__g.PL.put.pets[{pi}])"), xy(f"__g.PL.put.zTop(__g.ST.room.zones[{(zi + 4) % 15}])")); wait(2200)
                    drag(xy(f"__g.PL.put.petTop(__g.PL.put.pets[{pi}])"), xy(f"__g.PL.put.zTop(__g.ST.room.zones[{zi}])")); wait(700)
                wait(2200)
            put_round(True); ok("틀린 자리에 놓으면 그 자리 영어 이름이 뜨고 다시 할 수 있음", R("__g.HB.n") == 1)
            put_round(); ok("어디에 둘까 2판(끌어서 놓기)", R("__g.HB.n") == 2)
            R("__g.go('sent',2)"); wait(900)
            def sent_round(alt=False):
                pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000); q = R("__g.PL.sent.q().tk.map(x=>x.t)"); a = R("(__g.PL.sent.q().alt||{}).t||null"); seq = a if alt and a else q
                for t in seq: i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={t!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(150)
            sent_round(alt=True); wait(1200); ok("누가·무엇을을 바꾸면 웃긴 장면이 나오고 점수는 안 오름", R("__g.HB.n") == 0 and "앗" in R("document.getElementById('line').textContent"))
            pg.wait_for_function("!__g.PL.sent.busy", timeout=20000); wait(300); sent_round(); pg.wait_for_function("__g.HB.n==1", timeout=20000); ok("바른 차례면 배우가 그대로 움직이고 1점", True)
            R("__g.go('beat',1)")
            for r in range(3):
                pg.wait_for_function("__g.PL.beat.cur&&!__g.PL.beat.cur.res", timeout=20000); A = R("__g.PL.beat.cur.q.opts.findIndex(o=>o.ok)"); left = R("__g.PL.beat.cur.ta-performance.now()/1000"); wait(max(0, int(left * 1000) - 60))
                bx = R(f"(b=>[b.left+b.width*({A}+.5)/3,b.top+b.height-120])(document.getElementById('beat').getBoundingClientRect())"); pg.mouse.click(*bx); wait(150)
            ok(f"박자에 맞춰 누르면 점수와 '딱 맞음' ({R('__g.HB.n')}점, 딱 {R('__g.gd.G.perfect')})", R("__g.HB.n") >= 3 and R("__g.gd.G.perfect") >= 1)

        elif name == "c":
            open_(""); R("localStorage.removeItem('yeongeoTrip')"); open_("")
            s, n = follow("__g.M.mode=='play'", 20); ok(f"첫 화면: 손이 가리키는 '첫 판 배우기'를 누르면 시작 ({n}번)", s is not None and R("__g.M.learn") == 1)
            for i, id in enumerate(["shop", "put", "sent", "beat"]):
                s, n = follow(f"document.getElementById('modal').classList.contains('on')", 60)
                ok(f"첫 판 배우기 {i + 1}/4 {id}: 손 자리만 {n}번 눌러 {s}초에 끝", s is not None)
                if s is None: break
                s, n = follow("!document.getElementById('modal').classList.contains('on')", 10); wait(600)
            ok("첫 판 배우기를 마치면 놀이 고르기로 돌아오고 다시 반짝이지 않음", R("__g.SV.learn") == 1 and R("__g.M.mode") == "menu" and not R("document.querySelector('#tix .hot')"))
            ok("손 그림만 따라 첫 미션 '첫 판 배우기'를 깸(미션 띠가 다음 미션으로 넘어감)", R("__g.MQ.done('trip')") and "첫 손님 맞이" in R("document.querySelector('#qs').textContent"))
            open_(""); ok("다시 열어도 깬 미션이 남아 있음", R("__g.MQ.done('trip')") and R("__g.MQ.k") == 1)
            R("localStorage.removeItem('msn_yeongeo')")
            R("localStorage.removeItem('yeongeoTrip')")

        elif name == "d":
            open_("t=1")
            for id, lv, need in [("shop", 5, 2), ("put", 6, 2), ("sent", 7, 1), ("beat", 4, 2)]:
                R(f"__g.go('{id}',{lv})"); wait(600); worst = 0; taps = 0; okk = True
                for k in range(need):
                    s, n = follow(f"__g.HB.n>={k + 1}", 60); taps += n
                    if s is None: okk = False; break
                    worst = max(worst, s)
                ok(f"{id} 수준 {lv}: 손 자리만 눌러 {need}판 (가장 긴 판 {worst}초, {taps}번)", okk)
            R("__g.go('shop',3)"); wait(400); R("__g.HB.n=9")
            s, n = follow("document.getElementById('modal').classList.contains('on')", 60)
            ok("10개째도 손만 따라 끝나고 도장 창의 손이 '다음 수준'을 가리킴", s is not None and R("(a=>{const b=document.querySelector('#modal [data-a=next]').getBoundingClientRect();return a&&a.x>b.left&&a.x<b.right&&a.y>b.top&&a.y<b.bottom})(__g.gd.G.at)"))
            s, n = follow("!document.getElementById('modal').classList.contains('on')", 10); wait(600)
            ok("손이 가리킨 단추를 누르면 수준 4로 이어짐", R("__g.HB.lv") == 4 and R("__g.M.mode") == "play")
            # 두 번 틀리기 전에는 정답을 가리키지 않음(고르기 문제)
            R("__g.go('shop',5)"); pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000)
            seen = set()
            for i in range(14):
                a = hand(); wait(250)
                if a: seen.add((round(a[0] / 20), round(a[1] / 20)))
            ok(f"틀리기 전에는 손이 물건 여러 곳을 차례로 짚음(정답만 가리키지 않음, {len(seen)}곳)", len(seen) >= 3)

        elif name == "e":
            open_("t=1"); R("__g.go('shop',5)"); wait(3500)
            for i in range(12): tap(40 + (i * 37) % 320, 150 + (i * 61) % 600)
            ok("아무 데나 눌러도 멈추지 않음", R("__g.M.mode") == "play")
            R("(__g.stopPlay(),__g.menu(),__g.book(10))"); wait(500); pg.locator("#modal [data-a=o0]").tap(); wait(300)
            ok("단어 수첩: 뜻·발음 기호·예문·어원", "/juˈbɪkwɪtəs/" in R("document.querySelector('#modal .nl li.open').textContent") and "어원" in R("document.querySelector('#modal .nl li.open').textContent"))
            open_(""); R("localStorage.removeItem('yeongeoTrip')"); open_(""); pg.locator("#tix [data-p=pick]").tap(); wait(300); pg.locator("#tix [data-p=shop]").tap(); wait(3200)
            pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
            S = R("__g.PL.shop.slots.map(s=>s.k)"); need = R("__g.PL.shop.q().need")
            for k in need:
                for _ in range(need[k]): tap(*xy(f"__g.PL.shop.slotTop({S.index(k)})")); wait(500)
            pg.locator("#give").tap(); wait(2600); pg.locator("#back").tap(); wait(600); open_("")
            pg.locator("#tix [data-p=pick]").tap(); wait(300); ok("다시 열면 놀이 고르기의 심부름에 '이어서 1/10'", "이어서 1/10" in R("document.querySelector('#tix [data-p=shop]').textContent"))
            pg.locator("#tix [data-p=shop]").tap(); wait(1000); ok("이어 하기는 맞힌 수부터", R("__g.HB.n") == 1)
            R("(__g.SV.learn=1,__g.stopPlay(),__g.M.pick=0,__g.menu())"); wait(300); t0 = R("document.querySelector('#tix .tk').textContent")
            pg.locator("#tix .tk").first.tap(); wait(1000); ok(f"'이어서 하기'는 하던 놀이를 맞힌 수부터 ({t0[:30]})", "1/10" in t0 and R("__g.HB.id") == "shop" and R("__g.HB.n") == 1)
            R("__g.go('put',4)"); wait(1200); pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); wait(900); ok("놀이 중 새로 고침해도 첫 화면으로 열림", R("__g.M.mode") == "menu")
            pg.goto(base + "games/yeongeo/gifts.js"); wait(300)   # 게임 밖으로 먼저 나가야 나가면서 하는 저장이 깨진 저장을 덮지 않는다
            R("localStorage.setItem('yeongeoTrip','{\"lv\":\"x\",\"prog\":[1,2],\"srs\":5')"); open_(""); ok("깨진 저장이어도 열림", R("__g.M.mode") == "menu" and R("__g.SV.lv") == 1)
            R("localStorage.removeItem('yeongeoTrip')")
        elif name == "f":
            open_("t=1"); R("window.__said=[]")
            bx = lambda i: R(f"(b=>[b.left+b.width*({i}+.5)/3,b.top+b.height-120])(document.getElementById('beat').getBoundingClientRect())")
            inside = lambda sel: R(f"(a=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return !!a&&a.x>r.left&&a.x<r.right&&a.y>r.top&&a.y<r.bottom}})(__g.gd.G.at)")
            R("__g.go('beat',1)"); pg.wait_for_function("__g.PL.beat.cur&&!__g.PL.beat.cur.res&&performance.now()/1000>__g.PL.beat.cur.ts+.5", timeout=20000)
            ok("소리 박자: 알려 주기 전에는 손이 틀린 칸이 아니라 '다시 듣기'를 가리킴", inside("#cag"))
            left = R("__g.PL.beat.cur.ta-performance.now()/1000"); wait(int(max(0, left) * 1000) + 1500)
            ok("처음 두 문제는 정답이 줄에 닿으면 멈춰 기다림(놓침 없음)", R("__g.PL.beat.cur.res") == 0 and R("__g.gd.G.n") == 0)
            A = R("__g.PL.beat.cur.q.opts.findIndex(o=>o.ok)"); ok("기다리면 손이 정답 칸을 가리킴", R(f"(a=>!!a&&Math.floor((a.x-document.getElementById('beat').getBoundingClientRect().left)/document.getElementById('beat').clientWidth*3)=={A})(__g.gd.G.at)"))
            pg.mouse.click(*bx((A + 1) % 3)); wait(300); ok("기다릴 때 다른 칸을 누르면 'Try again' 뒤에도 그대로 기다림", R("__g.PL.beat.cur.res") == 0 and R("__g.HB.n") == 0)
            pg.mouse.click(*bx(A)); wait(300); ok("기다리던 정답을 누르면 맞음(Perfect)", R("__g.HB.n") == 1 and R("__g.gd.G.perfect") >= 1)
            pg.wait_for_function("__g.PL.beat.cur&&!__g.PL.beat.cur.res&&performance.now()/1000>__g.PL.beat.cur.ts+.45", timeout=20000)
            A = R("__g.PL.beat.cur.q.opts.findIndex(o=>o.ok)"); left = R("__g.PL.beat.cur.ta-performance.now()/1000"); pg.mouse.click(*bx(A)); wait(300)
            ok(f"수준 1~3: 줄에 닿기 {left:.1f}초 전에 눌러도 맞는 그림이면 맞음", R("__g.HB.n") == 2 and left > .3)
            # 문장 무대 수준 1~3: 조각을 누를 때마다 그 낱말 소리, 정답 순서는 섞여 나옴, 10개면 다음 수준 묻기
            firsts = []; spoke = True
            for lv in (1, 2, 3):
                R(f"__g.go('sent',{lv})"); pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000); wait(300)
                if lv == 3: R("__g.HB.n=9")
                q = R("__g.PL.sent.q().tk.map(x=>x.t)"); firsts.append(R("__g.PL.sent.tray.findIndex(x=>x.t==__g.PL.sent.q().tk[0].t)")); R("window.__said=[]")
                for t in q:
                    i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={t!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(200)
                said = R("window.__said"); spoke = spoke and all(t in said for t in q[:-1])
                if lv < 3: pg.wait_for_function("__g.HB.n>=1", timeout=20000)
            ok(f"문장 수준 1~3: 조각을 누를 때마다 그 낱말을 소리 내어 읽음", spoke)
            ok(f"문장 정답 조각 자리가 매번 섞임 {firsts}", len(set(firsts)) > 1 or firsts[0] != 0)
            pg.wait_for_function("document.getElementById('modal').classList.contains('on')", timeout=20000)
            ok("문장 10개를 맞히면 '수준 4로 가기'를 물어봄", "수준 4로 가기" in R("document.getElementById('modal').textContent"))
            # 칭찬 글자·말풍선이 얼굴을 가리지 않음
            hit = lambda a, b: a and b and a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]
            box = lambda sel: R(f"(e=>{{if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left,r.top,r.width,r.height]:null}})(document.querySelector('{sel}'))")
            for id, tut in (("put", 1), ("shop", 1), ("put", 0)):
                R(f"__g.go('{id}',2,{{tut:{tut}}})"); wait(1500)
                for k in range(80):
                    if R("__g.HB.n>=1||document.getElementById('modal').classList.contains('on')"): break
                    a = hand()
                    if a: pg.mouse.click(a[0], a[1])
                    wait(380)
                worst = []
                for k in range(6):
                    f = R(f"(b=>[b.x,b.y,b.w,b.h])(__g.PL.{id}.face())"); p = box("#gpop b") if R("+getComputedStyle(document.getElementById('gpop')).opacity>.05") else None; bb = box("#bub.on")
                    worst += [f"{n} 얼굴{[round(v) for v in f]} 글자{[round(v) for v in r]}" for n, r in (("칭찬", p), ("말풍선", bb)) if hit(f, r)]; wait(120)
                ok(f"{'첫 판 배우기 ' if tut else ''}{id}: 맞힌 뒤 칭찬 글자·말풍선이 얼굴을 가리지 않음 {sorted(set(worst))[:2]}", not worst)
        elif name == "g":
            open_("t=1")
            def shop_round():
                pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
                q = R("__g.PL.shop.q()")
                if q.get("rel"): idx = [q["slot"]]
                else: S = R("__g.PL.shop.slots.map(s=>s.k)"); idx = [S.index(k) for k in q["need"] for _ in range(q["need"][k])]
                for i in idx: tap(*xy(f"__g.PL.shop.slotTop({i})")); wait(500)
                pg.locator("#give").tap(); wait(2600); return q
            inr = lambda sel: R("(a=>{const e=document.querySelector(%r);if(!e||!a)return false;const r=e.getBoundingClientRect();return a.x>r.left&&a.x<r.right&&a.y>r.top&&a.y<r.bottom})(__g.gd.G.at)" % sel)
            ok("첫 화면: 고를 것 셋은 그대로, 그 아래 미션 띠에 다음 미션", R("document.querySelectorAll('#tix .tk').length") == 3 and "첫 판 배우기" in R("(document.querySelector('#qs .qx-s')||{}).textContent||''"))
            pg.locator("#qs .qx-s").tap(); wait(700)
            L = R("[...document.querySelectorAll('.qx-l.on .r')].map(b=>b.querySelector('b').textContent)")
            ok(f"미션 목록: 세 장(첫걸음·솜씨·큰 도전)에 {len(L)}개, 다음 미션에 '하러 가기'", 9 <= len(L) <= 12 and R("[...document.querySelectorAll('.qx-l.on h3')].map(h=>h.firstChild.textContent).join()") == "첫걸음,솜씨,큰 도전" and "하러 가기" in R("(document.querySelector('.qx-l.on .r.n')||{}).textContent||''"))
            ok(f"미션마다 하는 일이 다름(이름 {len(set(L))}개 모두 다름, '몇 개 맞히기' 없음)", len(set(L)) == len(L) and not any("개 맞히기" in t for t in L))
            ok("장마다 선물 하나(깃발 줄·열기구·유람선)", R("[...document.querySelectorAll('.qx-l.on .g b')].map(b=>b.textContent).join()") == "항구 깃발 줄,열기구,유람선")
            wait(300); ok("목록이 열리면 손이 '하러 가기'를 가리킴", inr(".qx-l.on .r.n"))
            pg.locator(".qx-l.on .r.n").tap(); wait(1500)
            ok("'하러 가기'를 누르면 바로 그 일(첫 판 배우기)로 감", R("__g.M.learn") == 1 and R("__g.M.mode") == "play" and not R("__g.MQ.isOpen"))
            bad = []
            for i, mid in enumerate(R("__g.MQ.all.map(m=>m.id)")):
                e0 = len(errs); R(f"(__g.stopPlay(),__g.M.learn=0,__g.menu(),__g.MQ.all[{i}].go(__g.MQ.all[{i}]))"); wait(1300)
                if R("__g.M.mode") != "play" or len(errs) > e0: bad.append(mid)
            ok(f"미션 {len(L)}개의 '하러 가기'가 모두 오류 없이 그 놀이로 감 {bad}", not bad)
            R("(__g.stopPlay(),__g.menu(),__g.MQ.all.find(m=>m.id=='chg').go())"); wait(500)
            ok("'말 바꾼 손님'은 수준 6 시장으로 감", R("__g.HB.id") == "shop" and R("__g.HB.lv") == 6)
            q = shop_round()
            ok(f"'Oh, wait.' 부탁을 끝까지 듣고 한 번에 담으면 '말 바꾼 손님'을 깸 ({q['say'][:44]})", "Oh, wait" in q["say"] and R("__g.MQ.done('chg')"))
            ok("같은 한 판으로 '첫 손님 맞이'·'그림 없이 심부름'도 깸(실제 결과로 판정)", R("__g.MQ.done('hello')&&__g.MQ.done('pic0')"))
            ok("수준 5부터 한 번에 맞힌 놀이가 '도움 없는 여행 하루'에 1/4로 쌓임", R("__g.MQ.S.p.day") == 1)
            R("__g.MQ.all.find(m=>m.id=='next').go()"); wait(500); q = shop_round()
            ok(f"'옆에 있는 그것': 수준 8 'next to' 기구를 한 번에 건네면 깸 ({q['say'][:40]})", "next to" in q["say"] and R("__g.MQ.done('next')"))
            R("__g.MQ.all.find(m=>m.id=='prep').go()"); wait(400)
            pg.wait_for_function("__g.PL.put.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(1600)   # 시장에서 놀이방으로 사진기가 다 옮겨 온 뒤
            W = R("__g.PL.put.want.map(w=>[w.k,__g.ST.room.zones.indexOf(w.z),w.z.p])")
            ok(f"'숨은 자리 세 가지'는 under·behind·in front of 만 물어봄 ({W[0][2]})", all(w[2] in ("under", "behind", "in front of") for w in W))
            for k, zi, _ in W:
                pi = R(f"__g.PL.put.pets.findIndex(p=>p.k=='{k}')"); drag(xy(f"__g.PL.put.petTop(__g.PL.put.pets[{pi}])"), xy(f"__g.PL.put.zTop(__g.ST.room.zones[{zi}])")); wait(700)
            wait(800); ok(f"한 자리를 한 번에 놓으면 1/3 ({R('JSON.stringify(__g.SV.ms.prep)')})", R("__g.MQ.S.p.prep") == 1)
            R("__g.MQ.all.find(m=>m.id=='swap').go()"); wait(900)
            def sent_round(alt=False):
                pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000); q = R("__g.PL.sent.q().tk.map(x=>x.t)"); a = R("(__g.PL.sent.q().alt||{}).t||null"); seq = a if alt and a else q
                for t in seq: i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={t!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(150)
            sent_round(alt=True); wait(1200); ok("'차례 바꾸기 실험': 누가·무엇을을 바꿔 이으면 웃긴 장면과 함께 깸", R("__g.MQ.done('swap')"))
            pg.wait_for_function("!__g.PL.sent.busy", timeout=20000); wait(300); sent_round(); pg.wait_for_function("__g.MQ.done('act')", timeout=20000); ok("바른 차례로 이으면 '배우를 움직이는 말' 깸", True)
            R("__g.MQ.all.find(m=>m.id=='spell').go()"); got = False
            for r in range(5):
                pg.wait_for_function("__g.PL.beat.cur&&!__g.PL.beat.cur.res", timeout=20000); md = R("__g.PL.beat.cur.q.md"); A = R("__g.PL.beat.cur.q.opts.findIndex(o=>o.ok)"); left = R("__g.PL.beat.cur.ta-performance.now()/1000"); wait(max(0, int(left * 1000) - 60))
                bx = R(f"(b=>[b.left+b.width*({A}+.5)/3,b.top+b.height-120])(document.getElementById('beat').getBoundingClientRect())"); pg.mouse.click(*bx); wait(300)
                if md == "spell": got = True; break
            ok("'빠진 글자 찾기': 소리 박자 빠진 글자 문제를 한 번에 맞히면 깸", got and R("__g.MQ.done('spell')"))
            R("(__g.stopPlay(),__g.menu())"); wait(300)
            ok("아직 장을 다 못 깼으면 선물은 마을에 없음", not R("__g.giftOn(0)||__g.giftOn(1)||__g.giftOn(2)"))
            R("__g.MQ.grant(['trip','life'])"); wait(900)
            ok("첫걸음 네 미션을 다 하면 첫 선물(항구 깃발 줄)이 마을에 생김", R("__g.MQ.has(0)") and R("__g.giftOn(0)"))
            R("__g.MQ.grant(__g.MQ.all.map(m=>m.id))"); wait(800)
            sc = R("__g.giftPts().map(p=>(q=>[q.x,q.y])(__g.toScreen(p)))")
            ok(f"선물 셋(깃발 줄·열기구·유람선)이 다 생기고 첫 화면에 보임 {[[int(a), int(b)] for a, b in sc]}", R("__g.giftOn(0)&&__g.giftOn(1)&&__g.giftOn(2)") and all(0 <= x <= 390 and 0 <= y <= 844 for x, y in sc))
            ok("미션을 다 깨면 띠에 '모두 깼어요'", "모두 깼어요" in R("document.querySelector('#qs').textContent"))

        elif name == "h":
            open_("t=1&save=1"); R("(localStorage.removeItem('yeongeoTrip'),localStorage.removeItem('msn_yeongeo'))"); open_("t=1&save=1")
            def reopen(): pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); wait(900)
            first = lambda: R("(b=>b&&[b.dataset.p,b.textContent])(document.querySelector('#tix .tk'))")
            # 첫 판 배우기 2/4 에서 나갔다 오기
            pg.locator("#tix [data-p=learn]").tap(); s, n = follow("document.getElementById('modal').classList.contains('on')", 60); s, n = follow("!document.getElementById('modal').classList.contains('on')", 10); wait(1500)
            ok("첫 판 배우기 2/4(어디에 둘까)까지 옴", R("__g.M.li") == 1 and R("__g.HB.id") == "put")
            reopen(); f = first()
            ok(f"새로 고침하면 첫 칸이 '이어서 하기 · 첫 판 배우기 · 2/4' ({f[1][:30]})", f[0] == "cur" and "이어서 하기" in f[1] and "2/4" in f[1])
            pg.locator("#tix .tk").first.tap(); wait(1200)
            ok("누르면 2/4(어디에 둘까)부터 이어짐(1/4 다시 안 함)", R("__g.M.learn") == 1 and R("__g.M.li") == 1 and R("__g.HB.id") == "put")
            # 시장 심부름: 한 판 맞히고, 둘째 부탁에서 하나 담고 새로 고침
            R("(__g.stopPlay(),__g.M.learn=0,__g.SV.learn=1,__g.SV.lv=3,__g.go('shop',3))")
            pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
            S = R("__g.PL.shop.slots.map(s=>s.k)"); need = R("__g.PL.shop.q().need")
            for k in need:
                for _ in range(need[k]): tap(*xy(f"__g.PL.shop.slotTop({S.index(k)})")); wait(500)
            pg.locator("#give").tap(); wait(2600)
            pg.wait_for_function("__g.PL.shop.q()&&!__g.PL.shop.done&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
            q2 = R("__g.PL.shop.q().say"); S = R("__g.PL.shop.slots.map(s=>s.k)"); k0 = list(R("__g.PL.shop.q().need"))[0]
            tap(*xy(f"__g.PL.shop.slotTop({S.index(k0)})")); wait(900)
            reopen(); f = first()
            ok(f"새로 고침하면 첫 칸이 '이어서 하기 · 시장 심부름 · 수준 3 · 이어서 1/10' ({f[1][:40]})", f[0] == "cur" and "시장 심부름" in f[1] and "수준 3" in f[1] and "1/10" in f[1])
            ok("깬 미션(첫 손님 맞이)은 남고, 안 한 미션(배우를 움직이는 말)은 안 깬 그대로", R("__g.MQ.done('hello')") and not R("__g.MQ.done('act')"))
            pg.locator("#tix .tk").first.tap(); pg.wait_for_function("__g.PL.shop.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(900)
            ok(f"같은 부탁, 바구니에 담아 둔 것, 맞힌 수 그대로 ({q2[:30]})", R("__g.PL.shop.q().say") == q2 and R("__g.PL.shop.basket.map(b=>b.k)") == [k0] and R("__g.HB.n") == 1)
            # 문장 무대: 조각 하나 놓고 뒤로 → 이어서 하기
            R("__g.go('sent',2)"); pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000); wait(300)
            tk = R("__g.PL.sent.q().tk.map(x=>x.t)"); i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={tk[0]!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(700)
            pg.locator("#back").tap(); wait(600); f = first()
            ok(f"뒤로 나가도 첫 칸이 '이어서 하기 · 문장 무대' ({f[1][:30]})", f[0] == "cur" and "문장 무대" in f[1])
            pg.locator("#tix .tk").first.tap(); pg.wait_for_function("__g.PL.sent.q()", timeout=20000); wait(500)
            ok("같은 문장, 놓아 둔 조각 그대로", R("__g.PL.sent.q().tk.map(x=>x.t)") == tk and R("__g.PL.sent.put.map(x=>x.t)") == [tk[0]])
            # 어디에 둘까: 둘 놓는 부탁에서 하나 놓고 새로 고침
            for t in range(8):
                R("__g.go('put',6)"); pg.wait_for_function("__g.PL.put.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(300)
                if R("__g.PL.put.want.length") == 2: break
            W = R("__g.PL.put.want.map(w=>[w.k,__g.ST.room.zones.indexOf(w.z)])"); en = R("__g.PL.put.q().en")
            if len(W) == 2:
                k, zi = W[0]; pi = R(f"__g.PL.put.pets.findIndex(p=>p.k=='{k}')"); drag(xy(f"__g.PL.put.petTop(__g.PL.put.pets[{pi}])"), xy(f"__g.PL.put.zTop(__g.ST.room.zones[{zi}])")); wait(1400)
            reopen(); pg.locator("#tix .tk").first.tap(); pg.wait_for_function("__g.PL.put.q()&&document.getElementById('bub').classList.contains('on')", timeout=15000); wait(500)
            ok(f"어디에 둘까: 같은 부탁, 놓아 둔 친구는 그 자리에, 남은 것만 ({len(W)}→{R('__g.PL.put.want.length')})", R("__g.PL.put.q().en") == en and R("__g.PL.put.want.length") == len(W) - (1 if len(W) == 2 else 0) and (len(W) < 2 or R(f"__g.PL.put.pets.some(p=>p.k=='{W[0][0]}'&&p.at==__g.ST.room.zones[{W[0][1]}])")))
            # 10개를 채우면 하던 자리는 지워지고 도장
            R("__g.HB.n=9"); W = R("__g.PL.put.want.map(w=>[w.k,__g.ST.room.zones.indexOf(w.z)])")
            for k, zi in W:
                pi = R(f"__g.PL.put.pets.findIndex(p=>p.k=='{k}')"); drag(xy(f"__g.PL.put.petTop(__g.PL.put.pets[{pi}])"), xy(f"__g.PL.put.zTop(__g.ST.room.zones[{zi}])")); wait(700)
            pg.wait_for_function("document.getElementById('modal').classList.contains('on')", timeout=15000)
            ok("10개를 채우면 도장 창이 뜨고 하던 자리는 지워짐(다음엔 새로)", R("__g.SV.cur") is None)
            R("(localStorage.removeItem('yeongeoTrip'),localStorage.removeItem('msn_yeongeo'))")

        elif name == "i":
            open_("t=1")
            def inside(sel):
                return R("(e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})(document.querySelector(%r))" % sel)
            for w, h in [(390, 844), (360, 640), (800, 1180), (844, 390)]:
                pg.set_viewport_size({"width": w, "height": h}); R("(__g.MQ.shut(),__g.stopPlay(),__g.M.pick=0,__g.menu())"); wait(700)
                lt = R("(a=>a[a.length-1].getBoundingClientRect().bottom)([...document.querySelectorAll('#tix .tk')])"); qt = R("document.querySelector('#qs').getBoundingClientRect().top")
                ok(f"{w}x{h}: 고를 것 셋과 미션 띠가 화면 안, 겹치지 않음", inside("#tix .tk:nth-child(3)") and inside("#qs .qx-s") and qt >= lt - 1 and R("document.querySelector('#qs .qx-s').offsetHeight") >= 44)
                pg.locator("#qs .qx-s").tap(); wait(700)
                ok(f"{w}x{h}: 미션 목록의 닫기·'하러 가기'가 화면 안", inside(".qx-l.on .x") and inside(".qx-l.on .r.n em"))
                R("__g.MQ.shut()"); wait(300); R("__g.MQ.party(1)"); wait(2100)
                a = R("__g.MQ.at()")
                ok(f"{w}x{h}: 축하 창 단추가 화면 안이고 손이 그 단추를 가리킴", inside(".qx-c .ok") and a and R("(a=>{const r=document.querySelector('.qx-c .ok').getBoundingClientRect();return !!a&&a.x>r.left&&a.x<r.right&&a.y>r.top&&a.y<r.bottom})(__g.gd.G.at)"))
                pg.locator(".qx-c .ok").click(force=True); wait(600)
                ok(f"{w}x{h}: 축하 창 단추(써 보기)를 누르면 첫 화면으로 돌아와 선물을 봄", R("__g.M.mode") == "menu" and not R("__g.MQ.isOpen"))
        elif name == "j":
            import re, itertools
            open_("t=1")
            D = R("__g.PL.sent.LIFE.map(s=>({en:s.en,c:s.c,post:s.post,p:s.p,lv:s.lv,ko:s.ko,w:s.w,ex:s.ex,src:s.src,why:s.why,oks:s.oks}))")
            EXW = R("Object.fromEntries(Object.values(__g.WD).filter(w=>w.ex).map(w=>[w.ex,[w.en,w.exk,w.lv]]))"); LV = R("Object.fromEntries(Object.values(__g.WD).map(w=>[w.en.toLowerCase(),w.lv]))")
            bad = [s["en"] for s in D if (lambda j: j[0].upper() + j[1:] + s["p"])(" ".join(s["c"]) + (" " + s["post"] if s["post"] else "")) != s["en"]]
            ok(f"사람 문장 {len(D)}개: 조각을 차례대로 이으면 모두 원문 그대로 {bad[:2]}", not bad and len(D) >= 110)
            exs = [s for s in D if s["ex"]]; badx = [s["en"] for s in exs if s["src"] or s["en"] not in EXW or EXW[s["en"]][1] != s["ko"]]
            ok(f"낱말장 예문에서 온 {len(exs)}개는 예문·뜻과 글자까지 같음(새로 지은 문장 {len(D) - len(exs)}개) {badx[:2]}", not badx and len(exs) >= 35)
            GR = {1: r"^(I|We|They|She|He|Mom|My \w+) ", 2: r"\b(am|is|are|was)\b", 3: r"\bcan\b", 4: r"\b(am|is|are)\b.*\b\w+ing\b", 5: r"\bgoing to\b", 6: r"\bthan\b", 7: r"\b(should|must)\b", 8: r"\b(have|has)\b", 9: r"\bthat\b", 10: r"\b(who|that)\b"}
            cnt = {l: sum(1 for s in D if s["lv"] == l) for l in range(1, 11)}; badg = [s["en"] for s in D if not re.search(GR[s["lv"]], s["en"], re.I)]
            uni = lambda e: any(LV.get(w) == 10 or LV.get(w[:-1]) == 10 for w in re.findall(r"[a-z]+", e.lower()))
            ok(f"수준마다 문법 하나, 10개 이상씩 {cnt}, 수준 10은 대학 낱말 {badg[:2]}", min(cnt.values()) >= 10 and not badg and all(uni(s["en"]) for s in D if s["lv"] == 10))
            ok("맞힌 뒤 보여 줄 '왜 이 순서' 한 줄이 모든 문장에 있음(짧게 60자 안쪽)", all(s["why"] and len(s["why"]) <= 60 for s in D))
            # 관계절: 'He gave a reply that surprised everyone' 의 조각으로 'A reply that he gave surprised everyone' 도 맞는 영어다(같은 사실).
            # 수준 10 문장마다 이 꼴을 기계로 만들어, 정답 목록에 있거나 영어로 안 되는 이유가 적혀 있어야 한다
            NOALT = {"She has a penchant for books that make her laugh.": "a penchant 는 하나라 make 와 안 맞음", "I read an abstruse book that nobody understood.": "nobody understood 뒤에 목적어 자리가 없음"}
            gap = []
            for s in D:
                if s["lv"] != 10: continue
                c = s["c"]; o = " ".join([c[2], c[3], c[0], c[1], *c[4:]])
                if (o in s["oks"]) == (s["en"] in NOALT): gap.append(s["en"])
            badalt = [s["en"] for s in D if any(len(o.split(" ")) < len(s["c"]) or sorted(o.split(" ")) != sorted(" ".join(s["c"]).split(" ")) or "?" in o.replace(s["p"], "") for o in s["oks"])]
            n2 = sum(1 for s in D if len(s["oks"]) > 1)
            ok(f"관계절을 뒤집은 꼴('…가 ~한 X는 ~했다')도 같은 사실이면 정답: 수준 10 문장 {n2}개는 두 차례 다 정답, 나머지 {len(NOALT)}개는 영어로 안 되는 이유가 있음 {gap[:2]}{badalt[:2]}", not gap and not badalt and n2 == 10)
            ADV = {"today", "yesterday", "tomorrow", "now", "here", "there", "always", "often", "sometimes", "usually", "never", "already", "also", "too", "first", "early", "late", "together", "again", "soon", "then", "later", "quickly", "slowly", "really", "still", "just", "finally", "recently", "twice", "once"}
            PRE = ("at ", "in ", "on ", "after ", "before ", "during ", "with ", "for ", "from ", "by ", "near ", "under ", "to ")
            TIMEW = r"^(this|last|next|every) (morning|afternoon|evening|night|day|week|weekend|month|year|summer|winter|spring|fall|time)$"   # 'this puzzle' 은 목적어라 괜찮고, 'this morning' 은 옮길 수 있는 때 말
            COMP = {("looking", "for my key"), ("waiting", "for the bus"), ("listening", "to music")}   # 동사가 꼭 데려가는 말이라 앞으로 못 뺌
            amb = []
            for s in D:
                c = [x.lower() for x in s["c"]]
                if any(x in ADV for x in c): amb.append(s["en"] + " 부사")
                if (c[-1].startswith(PRE) or re.match(TIMEW, c[-1])) and (c[-2], c[-1]) not in COMP: amb.append(s["en"] + " 맨 뒤 꾸밈말")
                if any(re.match(TIMEW, x) for x in c): amb.append(s["en"] + " 때 말 조각")
                if any(x in ("and", "or") for x in c): amb.append(s["en"] + " and·or")
                if any(x in ("up", "down", "out", "off", "away", "back") for x in c): amb.append(s["en"] + " 짝 낱말")
                if len(c) < 3: amb.append(s["en"] + " 조각 둘")
            ok(f"순서를 바꿔도 맞는 자리 없음(옮길 수 있는 부사·맨 뒤 꾸밈말·and 앞뒤·짝 낱말은 조각이 아니라 고정 꼬리) {amb[:2]}", not amb)
            pm = R("""(()=>{const S=__g.PL.sent,out=[];const perm=a=>{const r=[],f=(p,rest)=>{if(!rest.length){r.push(p);return}const sn=new Set();rest.forEach((x,i)=>{if(sn.has(x))return;sn.add(x);f([...p,x],rest.filter((_,j)=>j!=i))})};f([],a);return r};let n=0;
              for(const s of S.LIFE){const q={tk:s.c.map(t=>({t})),p:s.p,oks:s.oks};let ok=0,soft=0;for(const w of perm(s.c)){n++;const j=S.judge(q,w);if(j=='ok')ok++;else if(j=='soft')soft++;}if(ok!=s.oks.length||soft>(s.p=='?'?1:0))out.push([s.en,ok,soft]);}return [n,out];})()""")
            ok(f"모든 문장의 모든 차례 {pm[0]}가지를 놀이 판정에 넣어 봄: 정답은 적어 둔 차례뿐(대부분 하나, 관계절 10개만 둘), 묻는 말만 '말로는 되는 꼴' 하나 {pm[1][:2]}", not pm[1])
            # 한 판: 수준 3(can) 사람 문장
            def life_go(lv, js="{focus:'life'}"):
                R(f"(__g.stopPlay(),__g.go('sent',{lv},{js}))"); pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000); wait(500); return R("__g.PL.sent.q()")
            def taps(seq):
                for t in seq: i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={t!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(160)
            q0 = life_go(3); tk = [x["t"] for x in q0["tk"]]; tr = R("__g.PL.sent.tray.map(x=>x.t)"); crew = R("__g.PL.sent.crew")
            ok(f"사람 문장 한 판: 수준 3 문법(can) 문장 '{q0['id']}', 주어인 사람 {crew}이 무대에 섬", q0.get("life") == 1 and "can" in q0["id"].lower() and crew and R(f"__g.PPL['{crew[0]}'].G.visible"))
            ok(f"조각 자리가 섞여 나옴 {tr}", tr != tk)
            if q0["p"] == "?":
                taps([tk[1], tk[0]] + tk[2:]); wait(500)
                ok("묻는 말을 '누가'부터 이으면 틀림으로 세지 않고 바른 꼴(Can I …)을 알려 줌", "말로는" in R("document.getElementById('toast').textContent") and R("__g.PL.sent.snap().mis") == 0); wait(700)
            taps(tk[::-1]); wait(1400)
            ok("틀린 차례면 같은 문장이 그대로 남고 다시 고르게 함", R("__g.PL.sent.q().id") == q0["id"] and R("__g.PL.sent.snap().mis") == 1 and R("__g.HB.n") == 0)
            pg.wait_for_function("!__g.PL.sent.busy", timeout=20000); R("window.__said=[]"); taps(tk); wait(300)
            said = R("window.__said"); pg.wait_for_function("__g.HB.n==1", timeout=20000); wait(1400); tt = R("document.getElementById('toast').textContent")
            ok(f"맞히면 문장을 읽어 주고 '왜 이 순서' 한 줄 ({tt[:44]})", q0["id"] in said and "왜 이 순서" in tt and q0["why"] in tt)
            ok("틀렸던 문장은 다시 볼 목록에 들어감", R(f"__g.SV.rs[{q0['id']!r}]") is not None)
            back = None; ids = []
            for r in range(5):
                pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy&&!__g.PL.sent.snap()?.put?.length", timeout=20000); wait(300)
                q = R("__g.PL.sent.q()"); ids.append(q["id"])
                if q["id"] == q0["id"]: back = (r, q.get("re"))
                n0 = R("__g.HB.n"); taps([x["t"] for x in q["tk"]]); pg.wait_for_function(f"__g.HB.n>{n0}", timeout=20000); wait(500)
                if back: break
            ok(f"틀린 문장이 두 판 뒤에 '다시 나온 문장'으로 돌아옴 {back}", back is not None and back[0] <= 2 and back[1])
            pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000)
            ok("다시 나온 문장을 틀리지 않고 맞히면 목록에서 빠짐", R(f"__g.SV.rs[{q0['id']!r}]") is None)
            ok("미션 '사람이 하는 말'(사람 문장 셋)을 실제로 깸", R("__g.MQ.done('life')"))
            # 관계절 문장을 뒤집은 차례로 놓아도 맞고, 다른 차례도 알려 줌
            for _ in range(14):
                q = life_go(10)
                if len(q.get("oks") or []) > 1: break
            seq = q["ords"][1]
            n0 = R("__g.HB.n"); taps(seq); pg.wait_for_function(f"__g.HB.n>{n0}", timeout=20000); wait(1200); tt = R("document.getElementById('toast').textContent")
            ok(f"관계절을 뒤집은 차례로 놓아도 정답 ('{q['oks'][1]}'), 맞힌 뒤 원래 차례도 '이렇게도 맞아요'로 보여 줌, 틀림으로 세지 않음", "이렇게도 맞아요" in tt and q["id"].rstrip(".")[:12] in tt and R(f"__g.SV.rs[{q['id']!r}]") is None)
            pg.wait_for_function("__g.PL.sent.q()&&!__g.PL.sent.busy", timeout=20000)
            # 동물 무대와 번갈아
            R("(__g.SV.prog.sent={lv:2,n:0},0)"); ok("미션 없이 고르면 짝수째는 동물 무대", not life_go(2, "{}").get("life"))
            R("(__g.SV.prog.sent={lv:2,n:1},0)"); ok("…다음 판은 사람 문장(수준 2: am·is·are)", life_go(2, "{}").get("life") == 1)
            # 소리 끔: 읽지 않고 글로
            pg.locator("#snd").tap(); wait(200); q = life_go(1); R("window.__said=[]"); taps([x["t"] for x in q["tk"]]); wait(250)
            ok(f"소리를 끄면 문장을 억지로 소리 내지 않고 글로 보여 줌", R("!speechSynthesis.speaking&&document.querySelectorAll('audio').length==0") and q["id"].rstrip(".?") in R("document.getElementById('toast').textContent"))
            pg.locator("#snd").tap(); pg.wait_for_function("__g.HB.n>=1", timeout=20000); wait(600)
            # 조각 크기와 손가락(지름 60px, 가운데에서 24px 빗나가도 그 조각)
            def sizes(mn):
                life_go(10); wait(700)
                hw = R("[...document.querySelectorAll('#tray .wd,.sr .bt')].map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.height),Math.round(r.width)]})")
                hitp = R("""(()=>{let n=0,k=0;for(const b of document.querySelectorAll('#tray .wd')){const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;for(let a=0;a<8;a++){const e=document.elementFromPoint(cx+Math.cos(a*Math.PI/4)*24,cy+Math.sin(a*Math.PI/4)*24);n++;if(e&&e.closest('.wd')==b)k++;}}return k/n})()""")
                return min(h for h, w in hw) >= mn and min(w for h, w in hw) >= mn, hw, hitp
            g1, hw, hp = sizes(64); ok(f"폰 390: 낱말 조각·단추가 64px 이상 (가장 작은 {min(min(x) for x in hw)}px), 24px 빗나가도 그 조각 {hp:.0%}", g1 and hp >= .95)
            pg.set_viewport_size({"width": 1180, "height": 820}); wait(600)
            g2, hw, hp = sizes(80); ok(f"태블릿 1180: 낱말 조각·단추가 80px 이상 (가장 작은 {min(min(x) for x in hw)}px), 24px 빗나가도 그 조각 {hp:.0%}", g2 and hp >= .95)
            pg.set_viewport_size({"width": 390, "height": 844}); wait(400)
            # 하던 자리: 사람 문장 하나를 놓고 새로 고침
            open_("t=1&save=1"); R("(localStorage.removeItem('yeongeoTrip'),localStorage.removeItem('msn_yeongeo'))"); open_("t=1&save=1")
            R("(__g.SV.learn=1,__g.SV.lv=4,__g.SV.prog.sent={lv:4,n:1})"); q = life_go(4, "{}"); t0 = q["tk"][0]["t"]
            i = R(f"__g.PL.sent.tray.findIndex(x=>!x.used&&x.t=={t0!r})"); pg.locator(f'#tray [data-t="{i}"]').tap(); wait(800)
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); wait(900)
            pg.locator("#tix .tk").first.tap(); pg.wait_for_function("__g.PL.sent.q()", timeout=20000); wait(600)
            ok(f"새로 고침 뒤 '이어서 하기'를 누르면 같은 사람 문장, 놓아 둔 조각 그대로 ({q['id']})", R("__g.PL.sent.q().id") == q["id"] and R("__g.PL.sent.q().life") == 1 and R("__g.PL.sent.put.map(x=>x.t)") == [t0] and len(R("__g.PL.sent.crew")) >= 1)
            R("(localStorage.removeItem('yeongeoTrip'),localStorage.removeItem('msn_yeongeo'))")
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print(f"(토막 {name} {time.time() - t_start:.0f}초)")
    return 1 if fails else 0

def main():
    av = sys.argv[1:]; pk = av[av.index("--part") + 1] if "--part" in av else None
    if pk: av = [a for i, a in enumerate(av) if a != "--part" and not (i and av[i - 1] == "--part")]
    base = av[0] if av else None
    if pk: return part(pk, base or serve())
    bad = []
    for k, v in PARTS.items():   # 토막마다 따로 돌려 시험 자리를 3분 넘게 쥐지 않는다
        print(f"== {k} {v}", flush=True)
        r = subprocess.run([sys.executable, "-u", os.path.abspath(__file__), *([base] if base else []), "--part", k], env={**os.environ, "PYTHONIOENCODING": "utf-8"})
        if r.returncode: bad.append(k)
    print("ALL PASS" if not bad else f"FAIL 토막 {bad}"); return 1 if bad else 0

if __name__ == "__main__": sys.exit(main())
