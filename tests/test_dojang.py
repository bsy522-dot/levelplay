"""격투 도장 — 자료(기술 이름·때·안전 글), 첫 수업을 손 그림만 따라 끝까지, 한 번에·언제 쓸까(정답 자리가 고르게 섞임), 겨루기(맞는 때 메치기·틀린 때 버팀·버티기),
몸으로 따라 하기, 주짓수(자리 지도·배우기·굴리기), 굳히기(꾹 누르기·두드리면 놓기·빠져나가기), 미션·선물, 하던 자리부터, 망가진 저장, 다섯 화면 크기(손가락 크기·겹침)를 본다.
실행: python tests/test_dojang.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g 로 나눠 돌린다"""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAVE = 'localStorage.getItem("dojangGym")||localStorage.setItem("dojangGym",JSON.stringify(%s))'

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails, part = [], os.environ.get("PART") or "a b c d e f g h"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        def page(w=390, h=844, sv=None, q="?t=1", raw=None):
            c = b.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True); p = c.new_page(); p.errs = []
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("requestfailed", lambda r: p.errs.append("못 받음 " + r.url[-60:]) if "favicon" not in r.url else None)
            p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None: p.add_init_script('localStorage.getItem("dojangGym")||localStorage.setItem("dojangGym",%s)' % json.dumps(raw))
            elif sv: p.add_init_script(SAVE % json.dumps({"v": 1, "mute": True, "talk": False, **sv}))
            p.goto(base + "games/dojang/index.html" + q); p.wait_for_function("window.__D&&__D.ok", timeout=90000); p.wait_for_timeout(500)
            p.evaluate("import(new URL('view.js',location.href).href).then(m=>{window.__SA=m.strokeAt;return 1})"); return p
        T = lambda p, s: p.evaluate("s=>document.querySelector(s)?.innerText||''", s)
        def stroke(p, down=True, up=True, ms=22):
            p.wait_for_function("__D.st.on&&__D.st.p<.4", timeout=40000); p.wait_for_timeout(120); q = p.evaluate("(()=>{const o=[];for(let i=0;i<=16;i++)o.push(__SA(i/16));return o})()"); p.mouse.move(q[0]["x"], q[0]["y"])
            if down: p.mouse.down()
            for a in q: p.mouse.move(a["x"], a["y"]); p.wait_for_timeout(ms)
            if up: p.mouse.up()
        def once(p):   # 멈추지 않고 한 번에
            for i in range(3): stroke(p, i == 0, i == 2, 12)
        def grips(p):
            for _ in range(2):
                p.wait_for_function("document.querySelector('.mk').classList.contains('on')", timeout=30000); p.wait_for_timeout(250)
                p.wait_for_function("(e=>e&&e.getAttribute('transform'))(document.querySelector('.mk'))", timeout=30000); x, y = p.evaluate("document.querySelector('.mk').getAttribute('transform').match(/[-\\d.]+/g).slice(0,2).map(Number)"); p.touchscreen.tap(x, y); p.wait_for_timeout(500)
        def when(p):
            p.wait_for_selector("#acts .bt", timeout=40000); good = p.evaluate("__D.ans"); p.locator("#acts .bt").nth(good if good is not None else 0).click()
        for t in part.split():
            print("==", t, flush=True)
            if t == "a":
                p = page(); L = p.evaluate("__D.TECH().map(x=>({n:x.n,w:x.w,b:x.b,s:x.s,h:!!x.hold,ph:__D.clip(x.k).ph,len:__D.clip(x.k).len}))"); ok(f"기술 {len(L)}가지가 모두 열림", len(L) >= 4)
                ok("기술마다 이름·한 줄·때", all(x["n"] and x["s"] and (x["h"] or x["w"] in ("push", "pull", "side", "step")) for x in L)); ok("마디가 차례대로", all(all(a < b_ for a, b_ in zip(x["ph"], x["ph"][1:])) and x["ph"][-1] <= x["len"] + .01 for x in L))
                bad = p.evaluate("""(()=>{const o=new Set();__D.quit();for(const x of [...__D.TECH(),...__D.JIU(),...__D.HON()]){const m=__D.clip(x.k);__D.set(m,0);for(let i=0;i<=20;i++){__D.pose(m.len*i/20);__D.S.updateMatrixWorld();__D.S.traverse(q=>{if(q.isBone||q.isMesh)for(const e of q.matrixWorld.elements)if(!isFinite(e))o.add(x.n)})}}return [...o]})()"""); ok("모든 자세의 자리가 숫자", not bad)
                p.wait_for_selector("#qs button", timeout=20000); ok("첫 화면 할 일 셋과 미션", "첫 수업" in T(p, "#gm") and p.locator("#it button").count() == 3 and "미션 0 / 20" in T(p, "#qs")); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(raw="{망가진 저장"); ok("망가진 저장이어도 열림", "첫 수업" in T(p, "#gm")); p.context.close()
            if t == "b":
                p = page(); p.locator("#gm").click(); p.wait_for_selector("#acts .bt", timeout=30000); ok("보기부터 시작", "손으로 해 보기" in T(p, "#acts")); p.wait_for_timeout(700); p.locator("#acts .bt").first.click(); grips(p); ok("잡기 두 번", True)
                for _ in range(3): stroke(p); p.wait_for_timeout(300)
                for _ in range(3): once(p); p.wait_for_timeout(1500)
                when(p); p.wait_for_selector(".btns", timeout=40000); s = p.evaluate("__D.SV"); ok("첫 기술을 끝까지 배움 " + json.dumps(s["star"], ensure_ascii=False), len(s["done"]) == 1 and 1 <= list(s["star"].values())[0] <= 3)
                ok("안전 글", "매트" in T(p, "#modal")); ok("미션 하나 깸", p.evaluate("__D.Q.k") == 1); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"now": {"id": "밭다리후리기", "s": 2}}); ok("하던 자리부터", "이어서" in T(p, "#gm")); p.locator("#gm").click(); p.wait_for_function("__D.st.on", timeout=30000); ok("한 번에 하던 데서 이어짐", "한 번에" in T(p, "#cap")); p.context.close()
                p = page(sv={"now": {"id": "밭다리후리기", "s": 3}}); pos = []
                for _ in range(8): p.evaluate("(()=>{__D.quit();const X=__D.TECH().find(x=>x.n=='밭다리후리기');__D.SV.now={id:X.n,s:3};__D.run(__D.goTech(X))})()"); p.wait_for_selector("#acts .bt", timeout=30000); pos.append(p.evaluate("__D.ans"))
                ok(f"정답 자리가 섞임 {pos}", len(set(pos)) > 1); p.context.close()
            if t == "c":
                p = page(sv={"done": {"밭다리후리기": 1, "업어치기": 1}, "star": {"밭다리후리기": 2, "업어치기": 2}}); p.evaluate("()=>{__D.goBout()}"); won = held = 0
                for k in range(14):
                    p.wait_for_function("document.querySelector('.btns')||document.querySelector('#gd').classList.contains('on')||document.querySelector('#acts .tq')", timeout=60000)
                    if p.locator(".btns").count(): break
                    if p.evaluate("document.querySelector('#gd').classList.contains('on')"): p.locator("#gd").dispatch_event("pointerdown"); held += 1; p.wait_for_timeout(1200); continue
                    p.wait_for_timeout(200); i = p.evaluate("__D.ans"); i = (i + 1) % p.locator("#acts .tq").count() if k == 0 else i; k or p.evaluate("()=>{window.__say='';new MutationObserver(()=>{const s=document.querySelector('#cap').innerText;if(/이럴 땐|늦/.test(s))window.__say=s}).observe(document.querySelector('#cap'),{childList:true,subtree:true,characterData:true})}"); p.locator("#acts .tq").nth(i).click()
                    try: once(p)
                    except Exception as e: print("  긋기", str(e)[:80])
                    p.mouse.up(); p.wait_for_timeout(500)
                    if k == 0: p.wait_for_timeout(1500); s = p.evaluate("window.__say"); ok("때가 틀리면 버티고 까닭을 말함: " + s.replace("\n", " / "), bool(s))
                p.wait_for_selector(".btns", timeout=90000); ok("맞는 때에 걸어 이김: " + T(p, "#modal h2"), "이겼" in T(p, "#modal h2")); ok("상대 띠가 올라감", "노란 띠" in T(p, "#modal")); p.locator(".btns button").nth(1).click(); p.wait_for_timeout(900); ok("첫 화면으로", not p.evaluate("document.querySelector('#menu').classList.contains('off')")); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
            if t == "d":
                p = page(); n = p.evaluate("__D.HON().length"); ok(f"혼자 하는 동작 {n}가지", n >= 6)
                p.locator("#it button").nth(2).click(); p.wait_for_selector("#modal [data-a=h]"); p.locator("#modal [data-a=h]").first.click(); p.wait_for_selector(".btns", timeout=30000); ok("준비와 안전부터", "매트" in T(p, "#modal")); p.locator(".btns button").first.click(); p.wait_for_function("Object.values(__D.SV.sol)[0]>=2", timeout=90000); ok("소리에 맞춰 세어짐", True); p.wait_for_selector("#acts .bt"); p.locator("#acts .bt").nth(1).click(); p.wait_for_selector(".btns", timeout=30000); ok("몇 번 했는지", "번 했어요" in T(p, "#modal")); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(); p.evaluate("(()=>{for(const k of ['bat','eop','hold','y','pull','push','push','push','pull','pull','ip'])__D.Q.hit(k);for(let i=0;i<5;i++)__D.Q.hit('blk')})()"); p.wait_for_timeout(1500); ok("선물 둘이 열림", p.evaluate("__D.Q.has(0)&&__D.Q.has(1)")); p.evaluate("__D.gift('eve')"); p.wait_for_timeout(600); ok("저녁 도장", p.evaluate("__D.SV.eve") == 1); p.context.close()
            if t == "f":
                p = page(sv={"lvl": 1}); p.locator("#art button").nth(1).click(); p.wait_for_function("document.querySelector('#it').innerText.includes('자리 지도')", timeout=20000); L = p.evaluate("__D.JIU().map(x=>[x.n,x.from,x.to,x.pt,!!x.adult])"); ok(f"주짓수 기술 {len(L)}가지", len(L) == 10)
                ok("점수가 규칙대로", {x[0]: x[3] for x in L}["토레안도 패스"] == 3 and {x[0]: x[3] for x in L}["가위 스윕"] == 2 and {x[0]: x[3] for x in L}["등으로 돌아가기"] == 4)
                p.locator("[data-g=map]").click(); p.wait_for_selector(".ps img", timeout=30000); ok("자리 지도: 자리 일곱, 그림 일곱, 기술 열", p.locator(".ps").count() == 7 and p.evaluate("[...document.querySelectorAll('.ps img')].every(i=>i.src.length>3000)") and p.locator(".ps button").count() == 10); p.locator(".ps button").filter(has_text="가위 스윕").click()
                p.wait_for_selector("#acts .bt", timeout=30000); ok("지도에서 바로 배우기로", "가위 스윕" in T(p, "#nm")); p.wait_for_timeout(800); p.locator("#acts .bt").first.click()
                for _ in range(3): stroke(p); p.wait_for_timeout(300)
                for _ in range(3): once(p); p.wait_for_timeout(1500)
                p.wait_for_function("document.querySelector('#cap').innerText.includes('어느 자리')", timeout=40000); ok("어느 자리에서 쓰나 묻기", True); when(p); p.wait_for_selector(".btns", timeout=40000); ok("끝까지 배움", p.evaluate("__D.SV.done['가위 스윕']") == 1); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"art": 1, "lvl": 1}); p.evaluate("()=>{__D.goRoll()}"); path, w = [], ""
                for k in range(16):
                    p.wait_for_function("document.querySelector('.btns')||document.querySelector('#acts .tq')", timeout=60000)
                    if p.locator(".btns").count(): break
                    p.wait_for_timeout(250); i, n = p.evaluate("__D.ans"), p.locator("#acts .tq").count(); path.append(p.evaluate("__D.at")); 
                    if k == 1: p.locator("#acts .tq").nth((i + 1) % n).click(); p.wait_for_timeout(700); w = T(p, "#cap"); p.wait_for_timeout(2500); continue
                    p.locator("#acts .tq").nth(i).click()
                    try: once(p)
                    except Exception as e: print("  긋기", str(e)[:80])
                    p.mouse.up(); p.wait_for_timeout(500)
                p.wait_for_selector(".btns", timeout=150000); ok("틀리면 까닭을 말함: " + w.replace("\n", " / "), "자리의 기술" in w or "때예요" in w); ok(f"자리를 이어 감 {path}", len(set(path)) >= 2); ok("굴리기 끝: " + T(p, "#modal h2"), "이겼" in T(p, "#modal h2") or "항복을 받" in T(p, "#modal h2")); ok("지나온 자리", "가드" in T(p, ".way")); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"art": 1, "lvl": 0}); ok("어린이는 꺾기·조르기가 잠김", p.evaluate("(()=>{__D.map();return 1})()") == 1 and p.wait_for_selector(".ps .lk", timeout=20000) is not None and p.locator(".ps .lk").count() == 3); p.context.close()
            if t == "g":
                def hold(p, tap=False):   # 동그라미를 따라 누르고 있다가, 두드리면 놓는다
                    p.wait_for_function("document.querySelector('#ring').classList.contains('on')", timeout=40000); down = False
                    for _ in range(1500):
                        r = p.evaluate("(()=>{const e=document.getElementById('ring');if(!e.classList.contains('on'))return null;const m=e.style.transform.match(/-?[\\d.]+/g).map(Number);return [m[0],m[1],e.innerText]})()")
                        if r is None: break
                        p.mouse.move(r[0], r[1])
                        if "놓아요" in r[2]: p.mouse.up(); down = False; p.wait_for_timeout(1300); continue
                        if not down: p.mouse.down(); down = True
                        p.wait_for_timeout(30)
                    p.mouse.up()
                p = page(sv={"lvl": 1}); p.evaluate("(()=>{const X=__D.TECH().find(x=>x.n=='곁누르기');__D.SV.now={id:X.n,s:1};__D.run(__D.goTech(X))})()")
                for _ in range(3): stroke(p); p.wait_for_timeout(300)
                hold(p); p.wait_for_timeout(600); hold(p); p.wait_for_function("document.querySelector('#cap').innerText.includes('눌렸다면')", timeout=30000); ok("20초 누른 뒤 빠져나가기로", True); stroke(p); p.wait_for_selector(".btns", timeout=40000); ok("곁누르기 별 " + str(p.evaluate("__D.SV.star['곁누르기']")), p.evaluate("__D.SV.done['곁누르기']") == 1); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"art": 1, "lvl": 1}); p.evaluate("(()=>{const X=__D.JIU().find(x=>x.k=='rnc');__D.SV.now={id:X.n,s:1};__D.run(__D.goTech(X))})()")
                for _ in range(3): stroke(p); p.wait_for_timeout(300)
                hold(p); p.wait_for_timeout(600); hold(p); when(p); p.wait_for_selector(".btns", timeout=40000); ok("조르기: 두드리면 바로 놓기", p.evaluate("__D.SV.done['뒤 목조르기']") == 1); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
            if t == "h":   # 종합격투기: 배우기 → 단서 고르기 → 라운드 끝까지
                p = page(sv={"art": 2, "lvl": 1}); L = p.evaluate("__D.MMA().map(x=>({k:x.k,n:x.n,w:x.w,ph:__D.clip(x.k).ph,len:__D.clip(x.k).len,fist:!!__D.clip(x.k).fist}))"); ok(f"종합격투기 기술 {len(L)}가지", len(L) == 15)
                ok("기술마다 순서와 길이가 맞음", all(x["ph"] and all(0 < a <= x["len"] + .01 for a in x["ph"]) and x["fist"] for x in L)); ok("때마다 맞는 기술이 있음", p.evaluate("Object.keys(__D.CUE).every(w=>__D.MMA().some(x=>x.w==w)&&__D.clip(w).loop)"))
                ok("장갑을 낌", p.evaluate("__D.F.every(f=>!!f.P.parts.mitt)")); p.locator("[data-g=mlist]").click(); p.wait_for_selector("#modal .tl", timeout=20000); ok("기술 목록 열다섯", p.locator("#modal .tl button").count() == 15); p.locator("#modal .tl button").filter(has_text="앞차기 밀어내기").click()
                p.wait_for_selector("#acts .bt", timeout=40000); p.wait_for_timeout(800); p.locator("#acts .bt").first.click(); n = len(next(x for x in L if x["k"] == "teep")["ph"])
                for _ in range(n): stroke(p); p.wait_for_timeout(300)
                p.wait_for_function("document.querySelector('#cap').innerText.includes('상대가 지금')||__D.st.on", timeout=40000)
                for _ in range(6):
                    p.wait_for_function("document.querySelector('#cap').innerText.includes('상대가 지금')||(__D.st.on&&__D.st.p<.4)", timeout=60000)
                    if "상대가 지금" in T(p, "#cap"): break
                    for i in range(n): stroke(p, i == 0, i == n - 1, 12)
                    p.wait_for_timeout(2600)
                p.wait_for_function("document.querySelector('#cap').innerText.includes('상대가 지금')", timeout=40000); ok("상대 움직임 보고 고르기", True); when(p); p.wait_for_selector(".btns", timeout=60000); ok("끝까지 배움", p.evaluate("__D.SV.done['앞차기 밀어내기']") == 1); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"art": 2, "lvl": 1, "seen": {"mma": 1}}); p.evaluate("()=>{__D.goRound()}"); seen, wrong = [], ""
                for k in range(60):
                    p.wait_for_function("document.querySelector('.btns')||document.querySelector('#acts .tq')||(__D.st.on&&__D.st.p<.1)", timeout=90000)
                    if p.locator(".btns").count(): break
                    if not p.locator("#acts .tq").count():
                        try: stroke(p, True, True, 10)
                        except Exception: p.mouse.up()
                        p.wait_for_timeout(300); continue
                    i, n = p.evaluate("__D.ans"), p.locator("#acts .tq").count(); seen.append(p.evaluate("[...document.querySelectorAll('#acts .tq')].map(b=>b.innerText.trim()).join('|')"))
                    try:
                        if len(seen) == 2: p.locator("#acts .tq").nth((i + 1) % n).click(timeout=1500); p.wait_for_timeout(600); wrong = T(p, "#cap"); continue
                        p.locator("#acts .tq").nth(i).click(timeout=1500); once(p)
                    except Exception as e: print("  늦음", str(e)[:60])
                    p.mouse.up(); p.wait_for_timeout(300)
                p.wait_for_selector(".btns", timeout=120000); print("  고른 것", len(seen), seen[:3], T(p, "#modal").replace("\n", " ")[:160]); ok("틀리면 까닭을 말함: " + wrong.replace("\n", " / "), "이럴 땐" in wrong); ok("보기 셋이 서로 다름", all(len(set(s.split("|"))) == 3 for s in seen)); ok("판정까지 감: " + T(p, "#modal h2"), "판정" in T(p, "#modal h2") or "비겼" in T(p, "#modal h2")); ok("10점제 표", p.locator(".jd tr").count() == 4); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
                p = page(sv={"art": 2, "lvl": 0}); p.locator("[data-g=mlist]").click(); p.wait_for_selector("#modal .lk", timeout=20000); ok("어린이는 무릎 치기가 잠김", p.locator("#modal .lk").count() == 1); p.context.close()
                p = page(sv={"art": 2}); p.locator("#art button").nth(0).click(); p.wait_for_function("__D.SV.art==0&&!document.getElementById('fade').classList.contains('on')", timeout=60000); ok("유도로 바꾸면 도복으로", p.evaluate("!__D.F[0].P.parts.mitt||!__D.F[0].P.parts.mitt.visible")); p.locator("#art button").nth(2).click(); p.wait_for_function("__D.SV.art==2&&!document.getElementById('fade').classList.contains('on')", timeout=60000); ok("다시 경기복으로", p.evaluate("!!__D.F[0].P.parts.mitt")); ok("오류 없음 " + str(p.errs[:2]), not p.errs); p.context.close()
            if t == "e":
                for w, h in ((390, 844), (360, 640), (844, 390), (820, 1180), (1180, 820)):
                    p = page(w, h); r = p.evaluate("""(()=>[...document.querySelectorAll('#menu button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left,r.top,r.right,r.bottom,Math.min(r.width,r.height)]))()"""); ok(f"{w}x{h} 단추가 화면 안·손가락 크기 {min(x[4] for x in r):.0f}px", all(x[0] >= -1 and x[1] >= -1 and x[2] <= w + 1 and x[3] <= h + 1 and x[4] >= 48 for x in r))
                    p.locator("#gm").click(); p.wait_for_selector("#acts .bt", timeout=30000); p.wait_for_timeout(600); p.locator("#acts .bt").first.click(); grips(p); p.wait_for_function("__D.st.on", timeout=30000); p.wait_for_timeout(900)
                    q = p.evaluate("[0,.5,1].map(k=>__SA(k)).map(a=>[a.x,a.y])"); ok(f"{w}x{h} 긋는 길이 화면 안", all(20 < x < w - 20 and 40 < y < h - 20 for x, y in q)); hit = p.evaluate("""(()=>{const o=[...document.querySelectorAll('#hud button,#chips i,#nm')].filter(b=>b.offsetWidth).map(b=>[b.id||b.className||b.innerText,b.getBoundingClientRect()]);const z=[];for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const a=o[i][1],b=o[j][1];if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)z.push(o[i][0]+'+'+o[j][0])}return z})()"""); ok(f"{w}x{h} 겹치는 것 없음 {hit}", not hit)
                    ok(f"{w}x{h} 오류 없음 {p.errs[:2]}", not p.errs); p.context.close()
        b.close()
    print("모두 통과" if not fails else f"실패 {len(fails)}: {fails}"); sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
