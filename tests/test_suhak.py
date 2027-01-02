"""손으로 푸는 수학 마을 — (옛판에서 옮긴 구구단·크다작다같다·숫자 쓰기 포함) 첫 화면(처음 온 사람은 '첫 판 배우기'+화살표)·나이 고르기·마을·장소 9곳의 모든 단계가 열리고, 로봇이 진짜 마우스로 문제를 풀고, 손 그림 자리만 톡톡 눌러도 1단계가 끝나고, 틀리면 까닭이 나오고, 이어 하기·깨진 저장·시험 모드·나가기·다섯 화면 크기가 되는지.
실행: python tests/test_suhak.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, os, random, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = "D:/AI/03_신사업/levelplay/docs/reports/게임재제작_20261225/00_공통"
PLACES = {'shop': 8, 'bake': 7, 'tile': 8, 'clock': 7, 'scale': 8, 'wood': 7, 'shadow': 6, 'park': 9, 'sudo': 7}   # 과일 가게·타일 공방·저울 집의 8번째(안쪽 번호 7) = 옛판에서 옮긴 숫자 쓰기·구구단·크다작다같다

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
    url = base + "games/suhak/index.html"
    fails = []; errs = []; miss = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate._f or gate.take()   # gt.py 로 이미 잡았으면 또 잡지 않음. 켜 둔 시험 창 하나를 나눠 쓴다(chromium.launch 가 거기에 붙음)
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        def page(w=390, h=844, q="", ctx=None):
            c = ctx or b.new_context(viewport={"width": w, "height": h}); pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/suhak" in r.url else None)
            pg.goto(url + q, wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800); return pg
        R = lambda pg, js: pg.evaluate("()=>(" + js + ")")
        def act(pg, a):   # 게임이 알려 주는 다음 손짓(화면 자리)을 진짜 마우스로
            if 'wait' in a: pg.wait_for_timeout(400); return
            if 'btn' in a: pg.click(a['btn'], timeout=4000); pg.wait_for_timeout(150); return
            if 'tap' in a: pg.mouse.move(*a['tap']); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(40); return
            pts = a.get('path') or a['drag']   # 게임이 화면 자리로 알려 준다
            pg.mouse.move(*pts[0]); pg.mouse.down()
            for s, e in zip(pts, pts[1:]):
                for i in range(1, 9): pg.mouse.move(s[0] + (e[0] - s[0]) * i / 8, s[1] + (e[1] - s[1]) * i / 8); pg.wait_for_timeout(14)
            pg.mouse.up(); pg.wait_for_timeout(150)
        def solve(pg, stop=('#nextq', '#nextlv', '#totown'), lim=300):
            for _ in range(lim):
                a = R(pg, "__g.next()")
                if not a: pg.wait_for_timeout(300); a = R(pg, "__g.next()")
                if not a: return False
                if a.get('btn') in stop: return True
                act(pg, a); pg.wait_for_timeout(25)
            return False

        # 1. 첫 화면 → 나이 → 마을 → 장소 → 단계 (저장 남는 보통 모드)
        ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = page(ctx=ctx)
        ok("첫 화면 글꼴", R(pg, "document.fonts.check('900 20px BB','수학 마을')"))
        ok("첫 화면 단추(놀러 가기·나이 고르기)", R(pg, "!!document.querySelector('#play') && !!document.querySelector('#band0')"))
        ok("처음 온 사람: 맨 위가 '첫 판 배우기'이고 큰 화살표가 가리킴", R(pg, "document.querySelector('#go button').id=='learn' && !!document.querySelector('#learn .poke')"))
        e = R(pg, "(r=>[r.left,r.top,r.width,r.height])(document.querySelector('#exit').getBoundingClientRect())"); ok(f"왼쪽 위 나가기 단추 {e}", e[0] < 60 and e[1] < 60 and e[2] >= 44 and e[3] >= 44)
        pg.click("#play"); pg.wait_for_timeout(600); ok("처음엔 나이 고르기", R(pg, "document.querySelectorAll('#sheet [data-b]').length") == 6)
        pg.click("#sheet [data-b='1']"); pg.wait_for_timeout(1200); ok("마을에 장소 9곳", R(pg, "__g.mode") == 'town' and R(pg, "document.querySelectorAll('#tags [data-p]').length") == 9)
        pg.click("#tags [data-p='shop']"); pg.wait_for_timeout(900); ok("장소를 누르면 단계 8개(2번째가 숫자 쓰기)를 고를 수 있음", R(pg, "[...document.querySelectorAll('#sheet [data-l]')].map(b=>b.dataset.l).join()") == '0,7,1,2,3,4,5,6')
        pg.click("#sheet [data-l='0']"); pg.wait_for_timeout(1500); ok("1단계 시작", R(pg, "__g.mode") == 'play' and R(pg, "__g.cur.id") == 'shop')
        q0 = R(pg, "JSON.stringify(__g.cur.q)")
        # 2. 일부러 틀리기: 아무것도 안 하고 '다 했어요'
        pg.click("#done"); pg.wait_for_timeout(500); t = R(pg, "document.getElementById('toast').textContent")
        ok(f"틀리면 까닭을 알려 줌 '{t}'", R(pg, "__g.cur.miss") == 1 and len(t) > 3 and R(pg, "__g.mode") == 'play')
        # 3. 로봇이 1단계 끝까지 (3문제)
        n = 0
        while n < 4 and solve(pg):
            a = R(pg, "__g.next()")['btn']; pg.click(a); pg.wait_for_timeout(1000); n += 1
            if a != '#nextq': break
        ok(f"로봇이 마우스로 1단계 끝냄 ({n}번 이김)", R(pg, "__g.SV().st['shop.0']") >= 1)
        ok("다음 문제 숫자가 바뀜", R(pg, "JSON.stringify(__g.cur.q)") != q0)
        # 4. 마구 누르기
        random.seed(5); W, H = 390, 844
        for i in range(60):
            x, y = random.randint(5, W - 5), random.randint(120, H - 90)
            if i % 3: pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.up()
            else: pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + random.randint(-120, 120), y + random.randint(-120, 120), steps=5); pg.mouse.up()
        pg.wait_for_timeout(600); ok("마구 눌러도 놀이가 그대로", R(pg, "__g.mode") == 'play' and not errs)
        # 5. 나갔다 이어서 하기: 하던 문제를 같은 숫자로
        r1 = R(pg, "__g.SV().run"); q1 = R(pg, "JSON.stringify(__g.SV().run && __g.SV().run.q)")   # 마구 누르다 맞혀 버렸으면(won) 다음 문제부터
        pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800)
        t = R(pg, "document.querySelector('#go button')?.id=='cont' && document.querySelector('#cont').textContent") or ""
        ok(f"새로고침하면 맨 위 큰 단추가 '{t}'", t.startswith("이어서 하기") and "과일 가게 2단계" in t)
        pg.click("#cont"); pg.wait_for_timeout(1500); same = R(pg, "__g.cur.id") == 'shop' and R(pg, "__g.cur.lv") == 7
        if r1 and r1.get('won'): ok(f"이어서 하기 = 과일 가게 2단계(숫자 쓰기), 맞혀 둔 문제 다음 걸음({r1['i'] + 2}번째)", same and R(pg, "__g.cur.i") == r1['i'] + 1)
        else: ok("이어서 하기 = 과일 가게 2단계(숫자 쓰기), 하던 문제 숫자 그대로", same and R(pg, "JSON.stringify(__g.cur.q)") == q1)
        ok("저장 열쇠 suhakTown 하나", R(pg, "Object.keys(localStorage).filter(k=>k.startsWith('suhak'))") == ['suhakTown'])
        # 6. 깨진 저장 (게임은 나갈 때 저장하므로, 게임 밖 같은 주소의 다른 쪽에서 저장을 망가뜨린 뒤 연다)
        def fresh(js): pg.goto(base + "games/suhak/levels.js"); R(pg, js); pg.goto(url); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700)
        fresh("localStorage.setItem('suhakTown','{깨진')")
        pg.click("#play"); pg.wait_for_timeout(500); ok("깨진 저장이어도 열림", R(pg, "document.querySelectorAll('#sheet [data-b]').length") == 6)
        fresh("localStorage.setItem('suhakTown',JSON.stringify({band:9,lv:{shop:99,bake:'x'},st:5,last:{p:'zz',l:-3},run:{p:'wood',l:2,i:1,q:{zz:1},gv:1}}))")
        pg.click("#cont"); pg.wait_for_timeout(1000)
        ok("이상한 값·모양이 다른 하던 문제가 든 저장도 열림(같은 걸음에서 새 문제로)", R(pg, "__g.mode") == 'play' and R(pg, "__g.cur.id") == 'wood' and R(pg, "__g.cur.i") == 1 and '판자를' in (R(pg, "__g.cur.q.say") or '') and not errs)
        # 7. 나가기 (배움퀘스트 밖에서 열면 첫 화면으로)
        pg.evaluate("()=>__g.title()"); pg.wait_for_timeout(300); pg.click("#exit"); pg.wait_for_timeout(1500); ok("나가기 단추 → 배움퀘스트 첫 화면", pg.url.rstrip('/').endswith('index.html') and '/games/' not in pg.url)
        ctx.close()

        # 8. 시험 모드(?t=1)는 저장 안 남김 + 9곳 모든 단계가 열리고 풀 수 있음 + 단계마다 로봇이 첫 문제를 풂
        ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = page(q="?t=1&at=town", ctx=ctx)
        bad = []; slow = []
        for pid, nl in PLACES.items():
            for lv in range(nl):
                R(pg, f"__g.start('{pid}',{lv})"); pg.wait_for_timeout(50)
                if R(pg, "__g.judge().ok") or not R(pg, "__g.next()"): bad.append(f"{pid}{lv}")
            t0 = time.time(); R(pg, f"__g.start('{pid}',__g.SEQ['{pid}'].at(-1))"); pg.wait_for_timeout(700)
            if not solve(pg): slow.append(pid)
            print(f"   {pid} 마지막 단계 첫 문제 {time.time() - t0:.0f}초")
        ok(f"9곳 {sum(PLACES.values())}단계 모두 열리고 처음엔 안 풀린 상태 {bad}", not bad)
        ok(f"로봇이 9곳 마지막 단계 첫 문제를 마우스로 풂 {slow}", not slow)
        ok("시험 모드는 저장 안 남김", R(pg, "localStorage.getItem('suhakTown')") is None)
        # 8-2. 어려운 단계는 전구를 누르면 손이 나오고, 손 자리를 톡 눌러도 대신 해 주지 않고 방법만 알려 줌
        R(pg, "__g.start('park',5)"); pg.wait_for_timeout(1500); s0 = R(pg, "JSON.stringify(__g.state())")
        h0 = R(pg, "document.getElementById('hand').classList.contains('on')"); pg.click("#help"); pg.wait_for_timeout(700)
        a = R(pg, "__g.aim()"); ok(f"어려운 단계: 처음엔 손 없음 → 전구 누르면 손 {a}", not h0 and a is not None)
        if a: pg.mouse.click(*a); pg.wait_for_timeout(700)
        ok("손 자리를 톡 눌러도 대신 해 주지 않고 '끌어·밀어' 를 알려 줌", R(pg, "JSON.stringify(__g.state())") == s0 and R(pg, "document.getElementById('htag').textContent").startswith('누른 채'))
        # 9. 오래 켜도 그대로: 같은 단계 15번 다시 열기
        R(pg, "__g.start('scale',3)"); pg.wait_for_timeout(600); g0 = R(pg, "__g.info().geo")
        for i in range(15): R(pg, "__g.start('scale',3)"); pg.wait_for_timeout(120)
        pg.wait_for_timeout(500); g1 = R(pg, "__g.info().geo"); ok(f"15번 다시 열어도 모양 수 그대로 {g0}→{g1}", g1 <= g0 + 2)
        ctx.close()

        # 10. 다섯 화면 크기: 위 카드·아래 단추가 화면 안, 단추 44px 이상
        for w, h in [(390, 844), (360, 640), (844, 390), (820, 1180), (1180, 820), (1366, 768)]:
            ctx = b.new_context(viewport={"width": w, "height": h}); pg = page(w, h, "?t=1&at=park.5", ctx)
            r = R(pg, "[...document.querySelectorAll('#card,#bar button,#tools button,#exit')].filter(e=>e.getClientRects().length&&!e.closest('.hid')).map(e=>{const r=e.getBoundingClientRect();return [e.id||e.className,r.left,r.top,r.right,r.bottom,r.width,r.height]})")
            out = [x[0] for x in r if x[1] < -1 or x[2] < -1 or x[3] > w + 1 or x[4] > h + 1]; small = [x[0] for x in r if x[0] != 'card' and min(x[5], x[6]) < 44]
            cb = [x for x in r if x[0] == 'card'][0]; bb = min(x[2] for x in r if x[0] != 'card' and x[0] != 'exit')
            ok(f"{w}x{h} 화면 밖 {out} · 작은 단추 {small} · 카드와 단추 겹침 없음", not out and not small and cb[4] <= bb)
            big = 80 if w >= 700 and h >= 561 else 64; got = []   # 옛판에서 옮긴 구구단 답·크다작다 기호 단추: 폰 64px, 태블릿 80px 이상
            for at in ("'tile',7", "'scale',7"):
                R(pg, f"__g.start({at})"); pg.wait_for_timeout(300)
                for _ in range(30):
                    if R(pg, "document.querySelectorAll('#tools .ans').length"): break
                    pg.wait_for_timeout(150)
                got += R(pg, "[...document.querySelectorAll('#tools .ans')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(Math.min(r.width,r.height)),r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1]})")
            ok(f"{w}x{h} 구구단 답·기호 단추 7개가 {big}px 이상이고 화면 안 {[x[0] for x in got]}", len(got) == 7 and all(x[0] >= big and x[1] for x in got))
            BX = "(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,r.width,r.height]})"
            inn = lambda x: x and x[0] >= -1 and x[1] >= -1 and x[2] <= w + 1 and x[3] <= h + 1
            R(pg, "__g.M.Q.open()"); pg.wait_for_timeout(300); lb, lx = R(pg, BX + "('.qx-l>div')"), R(pg, BX + "('.qx-l .x')"); R(pg, "__g.M.Q.shut(), __g.M.Q.party(2), document.querySelectorAll('.qx-c *').forEach(e=>e.style.animation='none')"); pg.wait_for_timeout(100); cb2, co = R(pg, BX + "('.qx-c .in')"), R(pg, BX + "('.qx-c .ok')")
            ok(f"{w}x{h} 미션 목록·닫기, 축하 창·써 보기 단추가 화면 안이고 44px 이상", inn(lb) and inn(lx) and min(lx[4], lx[5]) >= 44 and inn(cb2) and inn(co) and co[5] >= 44)
            ctx.close()
        # 11. 미션과 하던 자리(저장까지 켠 시험 ?t=1&save=1): 처음 온 아이가 손 그림만 따라 첫 미션을 깨고, 나갔다 와도 미션·하던 문제가 그대로
        ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = page(q="?t=1&save=1", ctx=ctx)
        AIM = "(()=>{const a=__g.aim();return a&&document.getElementById('hand').classList.contains('on')?a:null})()"
        def follow(until, lim):
            t0 = time.time(); n = 0
            while time.time() - t0 < lim:
                if R(pg, until): return n, time.time() - t0
                if R(pg, "__g.busy"): pg.wait_for_timeout(120); continue
                a = R(pg, AIM)
                P = a and R(pg, "__g.aimPts()")
                if P and len(P) > 1:   # 끌거나 미는 자리는 진짜로 끈다
                    pg.mouse.move(*P[0]); pg.mouse.down()
                    for u, v in zip(P, P[1:]):
                        m = 10 if len(P) == 2 else 3
                        for i in range(1, m + 1): pg.mouse.move(u[0] + (v[0] - u[0]) * i / m, u[1] + (v[1] - u[1]) * i / m); pg.wait_for_timeout(12)
                    pg.mouse.up(); n += 1; pg.wait_for_timeout(260)
                elif a: pg.mouse.click(*a); n += 1; pg.wait_for_timeout(260)
                else: pg.wait_for_timeout(150)
            return -1, time.time() - t0
        ok("첫 화면 아래 미션 띠 '미션 0 / 14 · 다음 첫 판 배우기'", "미션 0 / 14" in (R(pg, "document.querySelector('#msn')?.textContent") or ""))
        pg.click("#learn"); n, t = follow("__g.M.Q.done('learn')", 60)
        ok(f"손 그림대로 직접 → 첫 미션 '첫 판 배우기' 깸 ({t:.0f}초 톡 {n}번)", n >= 0 and "첫 판 배우기" in (R(pg, "document.querySelector('.qx-mini.on')?.textContent") or ""))
        n, t = follow("!!document.querySelector('#sheet.on [data-b]')", 15); pg.click("#sheet [data-b='0']"); pg.wait_for_timeout(900)
        n, t = follow("__g.M.Q.isOpen", 10)
        ok("마을: 손이 미션 띠를 가리키고 누르면 목록", n == 1 and R(pg, "document.querySelectorAll('.qx-l .r').length") == 14)
        ok("목록: 미션 14개, '하러 가기'는 다음 미션 하나에만", R(pg, "[...document.querySelectorAll('.qx-l .r em')].map(e=>e.closest('.r').querySelector('b').textContent)") == ['저울 수평 맞추기'])
        n, t = follow("__g.mode=='play' && __g.cur.id=='scale'", 8); solve(pg); pg.wait_for_timeout(400)
        ok("하러 가기 → 저울에서 한 문제 → 미션 깸", R(pg, "__g.M.Q.done('scale0')"))
        pg.click("#nextq"); pg.wait_for_timeout(700); q1 = R(pg, "JSON.stringify(__g.cur.q)")
        pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800)
        t = R(pg, "document.querySelector('#cont')?.textContent") or ""; ok(f"둘째 문제에서 나갔다 오면 '{t}'", "저울 집 1단계 · 문제 2/3" in t)
        pg.click("#cont"); pg.wait_for_timeout(1200)
        ok("이어서 하기 = 같은 곳·같은 단계·같은 문제 숫자", R(pg, "__g.cur.id") == 'scale' and R(pg, "__g.cur.lv") == 0 and R(pg, "__g.cur.i") == 1 and R(pg, "JSON.stringify(__g.cur.q)") == q1)
        ok("깬 미션도 그대로 2 / 14", R(pg, "__g.M.Q.k") == 2 and R(pg, "__g.M.Q.done('learn') && __g.M.Q.done('scale0')"))
        bad = []
        for k in range(14):
            R(pg, f"__g.M.Q.all[{k}].go(__g.M.Q.all[{k}])"); pg.wait_for_timeout(200)
            if R(pg, f"__g.M.Q.all[{k}].id") == 'gugu':   # 구구단은 먼저 몇 단을 고르는 쪽지
                if R(pg, "document.querySelectorAll('#sheet.on [data-d]').length") != 8: bad.append('gugu')
            elif R(pg, "__g.mode") != 'play' or not R(pg, "!!__g.next()"): bad.append(R(pg, f"__g.M.Q.all[{k}].id"))
        ok(f"미션 14개 '하러 가기'가 모두 그 놀이를 엶 {bad}", not bad)
        R(pg, "__g.town(), __g.M.Q.hit('cmp'), __g.M.Q.hit('num'), __g.M.Q.hit('tile0')"); pg.wait_for_function("!!document.querySelector('.qx-c.on')", timeout=15000); pg.wait_for_timeout(1500)
        a = R(pg, "__g.aim()"); ok(f"첫걸음 다 깨면 축하 창, 손이 '써 보기'를 가리킴 {a}", a is not None)
        if a: pg.mouse.click(*a); pg.wait_for_timeout(1500)
        ok("써 보기 → 마을에 열기구가 떠 있음", R(pg, "__g.mode") == 'town' and R(pg, "__g.M.gift(0)") and not R(pg, "__g.M.gift(1)"))
        R(pg, "localStorage.setItem('msn_suhak', JSON.stringify({v:1,d:Object.fromEntries(__g.M.Q.all.map(m=>[m.id,'12월 26일'])),p:{},g:{0:1,1:1,2:1},n:14,k:14}))"); pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800)
        ok("세 장 다 깬 저장: 첫 화면 뒤 마을에 열기구·무지개·트로피와 불꽃, 띠는 '모두 깼어요'", R(pg, "__g.M.gift(0) && __g.M.gift(1) && __g.M.gift(2)") and "모두 깼어요" in (R(pg, "document.querySelector('#msn')?.textContent") or ""))
        R(pg, "localStorage.setItem('msn_suhak','{깨진')"); pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(500)
        ok("미션 저장이 깨져도 열림", R(pg, "__g.M.Q.k") == 0 and not errs)
        ctx.close()
        # 12. 옛판에서 옮긴 셋(저장까지 켠 시험): 구구단 · 크다·작다·같다 · 숫자 따라 쓰기
        ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = page(q="?t=1&save=1&at=town", ctx=ctx)
        TOAST = "document.getElementById('toast').textContent"
        def ask(lim=80):
            for _ in range(lim):
                s = R(pg, "__g.state()")
                if s.get('ask'): return s
                pg.wait_for_timeout(120)
            return {}
        def answer(s, right=True):
            v = s['ans'] if right else [x for x in s['opts'] if x != s['ans']][0]; pg.click(f"#t_a{s['opts'].index(v)}"); pg.wait_for_timeout(150); return s['opts'].index(s['ans'])
        pg.click("#tags [data-p='tile']"); pg.wait_for_timeout(900)
        ok("타일 공방: 3번째 단계가 구구단", R(pg, "[...document.querySelectorAll('#sheet [data-l]')].map(b=>b.dataset.l).join()") == '0,1,7,2,3,4,5,6')
        pg.click("#sheet [data-l='7']"); pg.wait_for_timeout(700)
        d = R(pg, "[...document.querySelectorAll('#sheet [data-d]')].map(e=>{const r=e.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))})")
        ok(f"구구단 쪽지: 2~9단 단추 8개(64px 이상) · 9×9 표 72칸 · 처음 권하는 단 2단 {d}", len(d) == 8 and min(d) >= 64 and R(pg, "document.querySelectorAll('#sheet .ggt i').length") == 72 and R(pg, "document.querySelector('#sheet [data-d].glow')?.dataset.d") == '2')
        pg.click("#sheet [data-d='3']"); pg.wait_for_timeout(900)
        ok("3단 → 보며 익히기로 시작, 카드에 '구구단 3단', '다 했어요' 단추는 숨김", R(pg, "__g.cur.id=='tile' && __g.cur.lv==7 && __g.cur.q.d==3 && __g.cur.i==0") and '구구단 3단' in R(pg, "document.querySelector('#clv').textContent") and R(pg, "document.querySelector('#done').classList.contains('hid')"))
        s = ask(); pos = [answer(s, False)]; pg.wait_for_timeout(200); t = R(pg, TOAST); k = R(pg, "__g.cur.q.k")
        ok(f"틀리면 까닭('{t}')을 말하고 그 문제는 조금 뒤에 다시 나옴(떨어뜨리지 않음)", '아니에요' in t and k[0] == 2 and k.count(1) == 1 and R(pg, "__g.mode") == 'play' and not R(pg, "__g.SV().gg['3.1']"))
        s = ask(); pos.append(answer(s)); pg.wait_for_timeout(300)
        ok("맞히면 표에 그 칸이 채워짐(보며 익히기는 옅은 색 1)", R(pg, "__g.SV().gg['3.2']") == 1 and R(pg, "__g.cur.q.k").count(2) == 0)
        s = ask(); h0 = R(pg, "document.getElementById('hand').classList.contains('on')"); pg.wait_for_timeout(6500)
        a = R(pg, "__g.next()"); h1 = R(pg, "document.getElementById('hand').classList.contains('on')")
        ok(f"생각할 틈(6초) 뒤에야 손이 정답 단추를 가리킴 {h0}→{h1} {a}", not h0 and h1 and a and a.get('btn') == f"#t_a{s['opts'].index(s['ans'])}")
        pos.append(answer(s)); pg.wait_for_timeout(200)
        ok("느리게 맞힌 문제는 '조금 뒤에 한 번 더 나와요' 하고 뒤에 한 번 더 나옴(재촉하지 않음)", R(pg, "__g.cur.q.k").count(3) == 1 and R(pg, "__g.cur.q.sl") == [3] and R(pg, "__g.SV().gg['3.3']") == 1)
        R(pg, "__g.newQ(2)"); pg.wait_for_timeout(600); n2 = len(R(pg, "__g.cur.q.k"))
        ok(f"외워서 풀기: 덜 익힌 칸부터 {n2}문제, 답을 먼저 고름", R(pg, "__g.cur.i") == 2 and n2 >= 5 and R(pg, "__g.state().ask"))
        for _ in range(2): s = ask(); pos.append(answer(s)); pg.wait_for_timeout(250)
        k1 = R(pg, "JSON.stringify(__g.cur.q.k)"); gg1 = R(pg, "__g.SV().gg")
        ok(f"외워서 빨리 맞히면 가장 진한 칸(3) {gg1}", list(gg1.values()).count(3) == 2)
        pg.goto(url + "?t=1&save=1"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800)   # 마을로 바로 가는 at= 없이 다시 연다
        t = R(pg, "document.querySelector('#cont')?.textContent") or ""; pg.click("#cont"); pg.wait_for_timeout(1200)
        ok(f"나갔다 오면 '{t}' → 남은 문제 그대로 이어짐", '구구단 3단 · 외워서 풀기' in t and R(pg, "__g.cur.lv") == 7 and R(pg, "__g.cur.q.d") == 3 and R(pg, "JSON.stringify(__g.cur.q.k)") == k1 and R(pg, "__g.SV().gg['3.2']") >= 1)
        for _ in range(20):
            s = ask(40)
            if not s: break
            pos.append(answer(s)); pg.wait_for_timeout(200)
        ok(f"정답 자리가 문제마다 섞임 {pos}", len(set(pos)) >= 3)
        solve(pg); pg.click("#nextq"); pg.wait_for_timeout(900); w = R(pg, "document.querySelector('#winb h2').textContent")
        ok(f"한 단 끝 '{w}': 9×9 표에 3단 아홉 칸이 진하게, 다음 단(2단) 단추 · 미션 '구구단 한 단' 깸", w == '3단 끝!' and R(pg, "document.querySelectorAll('#win .ggt i.hi.v3').length") == 9 and '2단 하기' in R(pg, "document.querySelector('#nextlv').textContent") and R(pg, "__g.M.Q.done('gugu')"))
        pg.click("#nextlv"); pg.wait_for_timeout(900); ok("다음 단 → 2단 보며 익히기", R(pg, "__g.cur.q.d==2 && __g.cur.i==0 && __g.cur.lv==7"))
        # 크다·작다·같다
        orders = set()
        for _ in range(5): R(pg, "__g.start('scale',7)"); pg.wait_for_timeout(250); orders.add(R(pg, "[...document.querySelectorAll('#tools .ans')].map(e=>e.id).join()"))
        q = R(pg, "__g.cur.q"); right = {'>': '#t_cg', '<': '#t_cl', '=': '#t_ce'}[q['s']]; wrong = [x for x in ('#t_cg', '#t_cl', '#t_ce') if x != right][0]
        ok(f"크다·작다·같다: 판마다 기호 단추 자리가 섞임({len(orders)}가지), '다 했어요' 숨김", len(orders) >= 2 and R(pg, "document.querySelector('#done').classList.contains('hid')"))
        pg.click(wrong); pg.wait_for_timeout(1200); t = R(pg, TOAST)
        ok(f"{q['a']} ? {q['b']}: 틀리면 까닭 '{t}' + 팻말에 맞는 기호와 벌어진 쪽 보여 줌", len(t) > 5 and R(pg, "__g.P.scale.S.show") == 1 and R(pg, "__g.mode") == 'play')
        pg.wait_for_timeout(2600); a = R(pg, "__g.next()"); ok(f"다시 고를 차례, 손이 맞는 기호를 가리킴 {a}", a and a.get('btn') == right)
        pg.click(right); pg.wait_for_timeout(1200)
        ok("맞는 기호 → 맞아요 창 · 미션 '크다 작다 기호 고르기' 깸", R(pg, "__g.won") and R(pg, "__g.M.Q.done('cmp')"))
        # 숫자 따라 쓰기: 4 = 두 획
        R(pg, "__g.start('shop',7), __g.newQ(0, {n:4, say:'사과 4개. 숫자 4를 따라 써요.'})"); pg.wait_for_timeout(2500)   # 카메라가 다 움직인 뒤 획 자리를 잰다
        p1 = R(pg, "__g.next()")['path']; R(pg, "__g.P.shop.S.done=1"); p2 = R(pg, "__g.next()")['path']; R(pg, "__g.P.shop.S.done=0")
        act(pg, {'path': p2}); t1 = R(pg, TOAST); s1 = R(pg, "__g.state()")
        act(pg, {'path': p1[::-1]}); t2 = R(pg, TOAST); s2 = R(pg, "__g.state()")
        ok(f"숫자 4: 둘째 획부터 쓰면 '{t1}', 거꾸로 쓰면 '{t2}' — 넘어가지 않음", s1['at'] == 0 and s2['at'] == 0 and '순서' in t1 and len(t2) > 5 and t1 != t2)
        n = 0
        while n < 6:
            a = R(pg, "__g.next()")
            if not a or 'path' not in a: break
            act(pg, a); n += 1
        pg.wait_for_timeout(600)
        ok(f"초록 점부터 획 순서대로 따라 쓰면({n}획) 맞아요 · 미션 '숫자 따라 쓰기' 깸", n == 2 and R(pg, "__g.won") and R(pg, "__g.M.Q.done('num')"))
        ctx.close()
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
