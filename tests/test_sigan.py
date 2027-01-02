"""시간 여행 — 게임 주소를 바로 열어, 손 그림대로 끌고 당기고 눌러서 첫 여행(배우기)·11 순간·놀이 셋(줄 세우기·이웃 나라·엉뚱한 물건)이 끝까지 되는지,
미션 '하러 가기'가 실제로 깨지는지, 선물 셋이 보이는지, 새로 고침 뒤 같은 자리에서 이어지는지,
망가진 저장·뒤로 단추(한 화면씩)·여섯 화면 크기(겹침·잘림·누르는 크기)를 본다. 줄 세우기에 섞인 역사 큰 사건은 출처 연도·차례·이어 하기까지 본다.
실행: python tests/test_sigan.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART="a b c d e f" 로 나눠 돌릴 수 있다(각각 3분 안쪽)"""
import functools, http.server, json, os, re, socketserver, sys, threading, time, random, math
FT = [0, 0]   # 빗나간 톡: 누른 수, 뜻대로 된 수
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"   # 시험 브라우저 자리표(있을 때만)
FACTS = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\15_시간여행\자료\facts.json"
G = "games/sigan"
IDS = ["pyramid", "cheom", "bell", "sundial", "rain", "turtle", "hwaseong", "daedong", "wright", "penicillin", "moontv"]   # 12/27 그림이 덜 된 첫 전화·X선·DNA·갈릴레오·서울 올림픽은 뺌
OVER = """(()=>{const sel=['#top','#line','#board','#picks','#bar','#pad','#dial','#ttl','#lvc','#mb','#done>div','#play .rail','#play .osay','#play .tray','#play .why','#play .tw'];const R=[];
for(const s of sel)for(const e of document.querySelectorAll(s)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;let p=e,hid=0;while(p&&p!=document.body){const q=getComputedStyle(p);if(q.display=='none'||q.visibility=='hidden'||+q.opacity<.05||p.classList.contains('off')){hid=1;break}p=p.parentElement}if(!hid)R.push([s,r])}
const out=[];for(const[s,r]of R)if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push('잘림 '+s);
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const[a,x]=R[i],[b,y]=R[j];if(x.left<y.right-2&&y.left<x.right-2&&x.top<y.bottom-2&&y.top<x.bottom-2)out.push('겹침 '+a+'/'+b)}return out})()"""
STEP = """(s=>{if(__g.scr!='mo'||!s||s.ok)return null;const q=f=>{const p=f&&f();return !p?null:p.isVector3?(r=>({x:r.x,y:r.y}))(__g.toScreen(p)):{x:p.x,y:p.y}};return {k:s.k,a:q(s.k=='drag'?s.from:s.at),b:q(s.to),lo:s.lo,hi:s.hi,v:s.v,sens:s.sens||260,ang:s.ang||0}})(__g.K.st)"""   # 지금 걸음에서 손이 할 일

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
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    part = os.environ.get("PART", "a b c d e f").split()
    if "a" in part:   # 파일만 보고 하는 검사
        d = os.path.join(ROOT, G); src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
        ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u27BF]", src))
        ok("소리·그림 파일 없이 코드로 만듦", not re.search(r"\.(mp3|wav|ogg|m4a|png|gif|glb|gltf)\b", src))
        ok("옛 게임 화면·코드를 가져오지 않음", "timeline-game" not in src)
        try:
            from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/sigan.jpg")).size == (640, 400))
        except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/sigan.jpg")))
        if os.path.exists(FACTS):
            F = json.load(open(FACTS, encoding="utf-8")); data = open(os.path.join(d, "data.js"), encoding="utf-8").read()
            AL = {"cheomseongdae": "cheom", "raingauge": "rain", "turtleship": "turtle", "telephone": "phone", "bicycle": "bike", "sweetpotato": "sweet", "ballpen": "pen", "telescope": "scope"}   # 자료 쪽 이름 → 게임 쪽 이름
            has = lambda k: {(AL.get(x["id"], x["id"]) if k != "items" or x["id"] != "phone" else "phone") for x in F[k] if any(c.get("src") for c in x["claims"])}
            ok(f"{len(IDS)} 순간마다 출처 (빠진 것 {set(IDS) - has('moments')})", set(IDS) <= has("moments"))
            ev = set(re.findall(r"\{ id: '(\w+)', y: -?\d+[^}]*?ic:", data)); it = set(re.findall(r"\{ id: '(\w+)', y: \d+, t:", data))
            ok(f"이웃 나라 일마다 출처 (빠진 것 {ev - has('pairs')})", ev and ev <= has("pairs"))
            ok(f"엉뚱한 물건마다 출처 (빠진 것 {it - has('items')})", it and it <= has("items"))
            bev = {i: (int(y), int(e)) for i, y, e in re.findall(r"\{ id: '(\w+)', big: 1, y: (-?\d+), k: [01], e: ([0-3])", data)}; FE = {x["id"]: x for x in F.get("events", [])}
            src_ok = {i for i in bev if i in FE and any(c.get("src") and c.get("status") == "ok" for c in FE[i]["claims"])}
            ok(f"역사 큰 사건 {len(bev)}개마다 출처 (빠진 것 {set(bev) - src_ok})", len(bev) >= 20 and src_ok == set(bev))
            badY = [i for i, (y, e) in bev.items() if i in FE and not any(c.get("y") == y for c in FE[i]["claims"])]
            ok(f"큰 사건 연도 = 출처에서 확인한 연도 (다른 것 {badY})", not badY)
            era = lambda y: 0 if y < 1000 else 1 if y < 1870 else 2 if y < 1950 else 3
            badE = [i for i, (y, e) in bev.items() if e != era(y)]
            ok(f"큰 사건 시대 칸 = 순간과 같은 기준 (다른 것 {badE})", not badE and all(era(int(y)) == int(e) for y, e in re.findall(r"\{ id: '\w+', y: (-?\d+), r: \[[^]]*\],(?: c: 1,)? k: [01], e: ([0-3])", data)))
            ok("옛판의 틀린 연도(고대 올림픽 776년)를 옮기지 않음", bev.get("olympia", (0,))[0] == -776)
    if not set(part) & set("bcdef"): return done(fails)
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); errs = []
        def page(w=390, h=844, q="", ctx=None):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "404" not in m.text else None)
            pg.goto(base + G + "/index.html?t=1" + (("&" + q) if q else ""), wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900); return pg
        def kit(pg):
            R = lambda js: pg.evaluate("()=>(" + js + ")"); E = lambda js: pg.evaluate("()=>{" + js + "}")
            vw = pg.viewport_size
            def drag(x, y, x2, y2, n=12, ms=16):
                pg.mouse.move(x, y); pg.mouse.down()
                for i in range(1, n + 1): pg.mouse.move(x + (x2 - x) * i / n, y + (y2 - y) * i / n); pg.wait_for_timeout(ms)
                pg.wait_for_timeout(60); pg.mouse.up()
            clampx = lambda x, y: (min(vw["width"] - 3, max(3, x)), min(vw["height"] - 3, max(3, y)))
            def act():   # 손가락으로 진짜 하기(대신 해 주기가 없어졌으므로): 끌기·당기기·밀기·돌리기·꾹 누르기·기울이기. 한 일이 있으면 1
                S = R(STEP)
                if not S or S["k"] not in ("drag", "pull", "slide", "turn", "hold", "tilt"): return 0
                k, a, c = S["k"], S["a"], S["b"]; off = lambda v: v + random.uniform(-16, 16)
                if k in ("drag", "pull") and a and c:
                    if k == "pull": d = max(1, math.hypot(c["x"] - a["x"], c["y"] - a["y"])); m = max(d, 80) * 1.15 / d; c = {"x": a["x"] + (c["x"] - a["x"]) * m, "y": a["y"] + (c["y"] - a["y"]) * m}; 
                    x, y = clampx(off(a["x"]), off(a["y"])); drag(x, y, *clampx(x + c["x"] - a["x"], y + c["y"] - a["y"]))
                elif k == "slide": x, y = vw["width"] / 2, vw["height"] * .5; drag(x, y, x + ((S["lo"] + S["hi"]) / 2 - S["v"]) * S["sens"], y)
                elif k == "turn":
                    pg.mouse.move(a["x"], a["y"] - 60); pg.mouse.down()
                    for i in range(1, 61): t = i / 24 * 6.283; pg.mouse.move(a["x"] + 60 * math.sin(t), a["y"] - 60 * math.cos(t)); pg.wait_for_timeout(12)
                    pg.mouse.up()
                elif k == "hold":
                    r = R("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('#pad').firstChild.getBoundingClientRect())"); pg.mouse.move(*r); pg.mouse.down()
                    try: pg.wait_for_function(f"!__g.K.st||__g.K.st.v>={(S['lo'] + min(1, S['hi'])) / 2 - .03}", timeout=9000)
                    finally: pg.mouse.up()
                elif k == "tilt" and abs(S["ang"]) > .05:
                    r = R(f"(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('#pad').children[{0 if S['ang'] > 0 else 1}].getBoundingClientRect())"); pg.mouse.move(*r); pg.mouse.down(); pg.wait_for_timeout(160); pg.mouse.up(); return 2
                return 1
            def follow(cond, n=140, dt=420):   # 손 그림 자리를 톡톡, 손으로 하는 걸음은 진짜 손동작으로
                for i in range(n):
                    if R(cond): return i + 1
                    A = act()
                    if A == 2: continue
                    c = None if A else R("__g.hint()")
                    if c and c.get("hand") == "lr" and R("__g.scr=='dial'"): x = vw["width"] / 2 + 50; drag(x, c["y"], x - 48, c["y"], 8, 12); pg.wait_for_timeout(260); continue   # 다이얼을 한 칸씩 직접 돌린다
                    if c:   # 손가락은 가운데에서 24px 쯤 빗나간다
                        a = random.random() * 6.283; k0 = R("[__g.K.tn||0,__g.K.tok||0]")
                        pg.touchscreen.tap(min(vw["width"] - 2, max(1, c["x"] + math.cos(a) * 24)), min(vw["height"] - 2, max(1, c["y"] + math.sin(a) * 24)))
                        pg.wait_for_timeout(60); k1 = R("[__g.K.tn||0,__g.K.tok||0]")
                        if k1[0] > k0[0]:
                            FT[0] += 1; FT[1] += k1[1] > k0[1]
                            if k1[1] == k0[1]: print("   빗나간 톡이 안 먹힘", R("JSON.stringify([__g.MO_id||'',__g.K.i,__g.K.st&&__g.K.st.k])"), "손", int(c["x"]), int(c["y"]))
                    pg.wait_for_timeout(dt)
                print("   멈춘 곳", R("__g.scr"), R("JSON.stringify(__g.step())")); return 0
            return R, E, follow
        if "b" in part:   # 첫 화면·첫 여행(배우기)
            pg = page(); R, E, follow = kit(pg)
            ok("첫 화면: 큰 단추 하나 + 놀이 셋 + 미션 띠", R("document.querySelectorAll('#mb .big').length==1&&document.querySelectorAll('#mb [data-m]').length==3&&!!document.querySelector('#qs .qx-s,#qs button')"))
            ok("첫 화면 글꼴", R("document.fonts.check('900 20px BB','시간 여행')"))
            ok("처음엔 '첫 여행 배우기'에 손 그림", "첫 여행" in R("document.querySelector('#go').innerText") and R("!!__g.hint()"))
            ok("손만 따라 다이얼 → 출발", follow("__g.scr=='trip'") > 0)
            ok("1441년 측우기에 내림", follow("__g.scr=='mo'&&__g.G.mo=='rain'&&!!__g.K.st") > 0)
            ok("측우기 끝까지", follow("__g.scr=='done'") > 0); ok("도장 카드에 '다음 시대로'", "다음 시대로" in R("document.querySelector('#done').innerText"))
            ok("라이트 형제로 이어짐", follow("__g.scr=='mo'&&__g.G.mo=='wright'&&!!__g.K.st") > 0)
            ok("비행기 12초 버티기(손 그림만)", follow("__g.scr=='done'", 220) > 0)
            ok("첫 여행 끝 → 정거장", follow("__g.scr=='menu'") > 0 and R("__g.SV.tut==1"))
            ok("미션: 측우기·비행기", R("!!__g.Q.S.d.rain&&!!__g.Q.S.d.fly"))
            pg.context.close()
        for k, L, lv in (("c", IDS[:6], 2), ("d", IDS[6:], 0)):
            if k not in part: continue
            pg = page(q=f"lv={lv}"); R, E, follow = kit(pg)
            for id in L:
                E(f"__g.arrive('{id}',0)"); pg.wait_for_timeout(500); n = follow("__g.scr=='done'", 160)
                ok(f"{id} (수준 {lv}) 손 그림만으로 끝 · 별 {R(f'__g.SV.st[{json.dumps(id)}]')}", n > 0)
            pg.context.close()
        if FT[0]: ok(f"가운데에서 24px 빗나간 톡도 뜻대로 ({FT[1]}/{FT[0]})", FT[1] >= .95 * FT[0])
        if "e" in part:   # 놀이 셋 + 미션 '하러 가기'
            pg = page(); R, E, follow = kit(pg)
            for m, lv in (("order", 0), ("pair", 0), ("odd", 0), ("order", 2), ("pair", 2), ("odd", 2)):
                E(f"__g.startMode('{m}',{lv})"); pg.wait_for_timeout(800); n = follow("__g.PL.result!=null", 60)
                ok(f"놀이 {m} (수준 {lv}) 손 그림만으로 끝 {R('JSON.stringify(__g.PL.result)')}", n > 0)
            ok("놀이 끝 단추에도 손 그림", R("!!__g.hint()"))
            # 줄 세우기에 순간 + 역사 큰 사건이 섞여, 어떤 판이든 연도 차례가 맞는지(수준마다 300판을 뽑아 봄)
            chk = R("""(async()=>{const M=await import(new URL('modes.js',location.href).href);const out=[],seen={};for(const lv of [0,1,2])for(let i=0;i<300;i++){const n=[3,4,6][lv],L=M.orderPick(lv,n);if(L.length!=n)out.push('개수 '+lv);const S=[...L].sort((a,b)=>a.y-b.y);for(let j=1;j<S.length;j++){const d=S[j].y-S[j-1].y;if(d<=(lv==0?100:lv==1||S[j].c||S[j-1].c?25:8))out.push('간격 '+lv+' '+S[j-1].o+'/'+S[j].o)}if(!L.some(q=>q.v))out.push('사건 없음 '+lv);if(!L.some(q=>q.mo))out.push('순간 없음 '+lv);if(L.some(q=>q.m>lv))out.push('수준 '+lv+' '+L.filter(q=>q.m>lv).map(q=>q.o));if(lv==0&&new Set(L.map(q=>Math.min(q.e,2))).size!=3)out.push('시대 '+lv);for(const q of L)if(q.big)seen[q.o.slice(2)]=q.y}return{out:out.slice(0,6),seen}})()""")
            ok(f"줄 세우기 900판: 개수·해 간격·수준·시대가 맞고 순간과 큰 사건이 섞임 {chk['out']}", not chk["out"])
            if os.path.exists(FACTS):
                FE = {x["id"]: x for x in json.load(open(FACTS, encoding="utf-8")).get("events", [])}
                badY = [i for i, y in chk["seen"].items() if not any(c.get("y") == y for c in FE.get(i, {"claims": []})["claims"])]
                ok(f"판에 나온 큰 사건 {len(chk['seen'])}개의 연도 = 출처 연도 (다른 것 {badY})", len(chk["seen"]) >= 20 and not badY)
            E("__g.startMode('order',2)"); pg.wait_for_timeout(900)
            S0 = R("__g.PL.S.map(q=>q.o).join()"); T0 = R("[...document.querySelectorAll('#play .tray .card')].map(e=>e.dataset.o).join()")
            ok("보기 자리는 줄 선 차례와 다르게 섞임", T0 != S0 and sorted(T0.split(",")) == sorted(S0.split(",")))
            cs = R("[...document.querySelectorAll('#play .tray .card')].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)|0})")
            ok(f"폰 390x844 카드 누르는 크기 64px 이상 ({min(cs)}px)", min(cs) >= 64)
            follow("document.querySelectorAll('#play .rail .slot .card').length>=1", 20)
            ok("맞히면 한 줄 설명이 뜸", R("(e=>!!e&&e.classList.contains('on')&&e.innerText.length>8)(document.querySelector('#play .osay'))"))
            n = follow("__g.PL.result!=null", 60); RL = R("[...document.querySelectorAll('#play .rail .slot .card')].map(e=>e.dataset.o).join()")
            ok(f"다 놓은 줄 = 연도 차례 ({RL})", n > 0 and RL == S0 and R("__g.PL.S.every((q,i,a)=>!i||a[i-1].y<q.y)"))
            for id in ("bell", "row", "year"):
                E("__g.menu()"); pg.wait_for_timeout(300); E("__g.Q.open()"); pg.wait_for_timeout(400)
                pg.locator(f'[data-q="{id}"]').first.click(); pg.wait_for_timeout(1000)
                ok(f"미션 '{id}' 하러 가기 → 손 그림만 따라 깸", follow(f"!!__g.Q.S.d['{id}']", 200) > 0)
            ok("놀이 미션 셋(줄·짝·엉뚱)", R("['order','pair','odd','order6'].every(k=>__g.Q.S.d[k])"))
            pg.context.close()
        if "f" in part:   # 저장·이어 하기·뒤로·선물·화면 크기
            ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            pg = page(q="save", ctx=ctx); R, E, follow = kit(pg)
            E("__g.SV.tut=1;__g.save()"); E("__g.arrive('bell',0)"); follow("__g.K.st&&__g.K.i>=1")
            pg.reload(wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900)
            ok("새로 고침 뒤 큰 단추 '이어서 하기'", "이어서" in R("document.querySelector('#go').innerText"))
            pg.locator("#go").click(); pg.wait_for_timeout(1500); ok("같은 순간·같은 단계에서 이어짐", R("__g.G.mo=='bell'&&__g.K.i==1"))
            # 줄 세우기 하던 자리부터 + 큰 사건 미션(여덟 개째를 놓으면 깸)
            E("__g.menu();__g.SV.big=['gojoseon','goryeo','joseon','hunmin','march1','liberation','seoulol'];__g.SV.at={k:'order',lv:1,L:['moontv','e-ww2','e-columbus','turtle'],n:1,miss:0};__g.save()")
            pg.reload(wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900)
            tx = R("document.querySelector('#go').innerText"); ok(f"줄 세우기 중 새로 고침 → 큰 단추 '이어서 하기 · 시간 줄 세우기' ({tx.split(chr(10))[0]})", "이어서" in tx and "줄 세우기" in tx)
            pg.locator("#go").click(); pg.wait_for_timeout(1200)
            ok("놓았던 카드는 그 자리에 그대로", R("__g.PL.k=='order'&&[...document.querySelectorAll('#play .rail .slot .card')].map(e=>e.dataset.o).join()=='e-columbus'&&document.querySelectorAll('#play .tray .card:not(.gone)').length==3"))
            follow("__g.SV.at&&__g.SV.at.n>=3", 30)
            pg.reload(wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900); pg.locator("#go").click(); pg.wait_for_timeout(1200)
            ok("두 번째 새로 고침 뒤에도 세 장 놓인 자리부터", R("[...document.querySelectorAll('#play .rail .slot .card')].map(e=>e.dataset.o).join()=='e-columbus,turtle,e-ww2'"))
            follow("__g.PL.result!=null", 30)
            ok("다 놓으면 '이어서'를 지우고, 큰 사건 여덟 개 미션을 깸", R("!__g.SV.at&&__g.SV.big.length==8&&!!__g.Q.S.d.big"))
            E("__g.SV.st={};" + "".join(f"__g.SV.st['{i}']=2;" for i in IDS[:-1]) + "__g.save()"); E(f"__g.arrive('{IDS[-1]}',0)"); follow("__g.scr=='done'")
            ok(f"도장 {len(IDS)}개 미션", R("!!__g.Q.S.d.ticket"))
            pg.evaluate("()=>localStorage.setItem('siganTrip','{망가진')"); pg.reload(wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000)
            ok("망가진 저장이어도 첫 화면이 뜸", R("__g.scr=='menu'"))
            # 뒤로: 한 화면씩
            E("__g.openDial({})"); pg.wait_for_timeout(500); E("__g.arrive('sundial',0)"); pg.wait_for_timeout(600)
            pg.locator("#set").click(); pg.wait_for_timeout(300); pg.go_back(); pg.wait_for_timeout(500)
            ok("뒤로: 설정 창만 닫힘", R("__g.scr=='mo'&&!document.querySelector('#modal.on')"))
            pg.go_back(); pg.wait_for_timeout(600); ok("뒤로: 순간 → 정거장(앱은 그대로)", R("__g.scr=='menu'") and "games/sigan" in pg.url)
            # 선물 셋
            E("__g.Q.grant(__g.Q.all.map(m=>m.id));__g.menu()"); pg.wait_for_timeout(500)
            ok("선물 셋: 기관사 모자·전망 객차·금빛 열차", R("__g.Q.has(0)&&__g.tram.c2.visible&&__g.tram.gold==1"))
            pg.evaluate("()=>{localStorage.removeItem('siganTrip');localStorage.removeItem('msn_sigan')}"); ctx.close()
            for w, h in ((390, 844), (360, 640), (844, 390), (820, 1180), (1180, 820), (1366, 768)):
                pg = page(w, h, "lv=1"); R, E, follow = kit(pg); bad = []; tap = 80 if min(w, h) >= 700 else 64; small = []
                for js, wt in (("0", 300), ("__g.openDial({target:'bell'})", 1300), ("__g.arrive('sundial',0)", 3600), ("__g.arrive('sundial',2)", 1500), ("__g.K.run.done(3)", 1000), ("__g.startMode('order',2)", 1500), ("document.querySelector('#play .tray [data-o=\"'+__g.PL.S[0].o+'\"]').click()", 700), ("__g.startMode('order',0)", 1200), ("document.querySelector('#play .tray [data-o=\"'+__g.PL.S[0].o+'\"]').click()", 700), ("__g.startMode('pair',1)", 1500)):
                    E(js); pg.wait_for_timeout(wt); bad += [x for x in R(OVER) if "#ttl/#lvc" not in x]
                    if "order" in js: small += [v for v in R("[...document.querySelectorAll('#play .tray .card')].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)|0})") if v < tap]
                ok(f"{w}x{h} 겹침·잘림 없음 {bad[:4]}", not bad); ok(f"{w}x{h} 줄 세우기 카드 {tap}px 이상 {small[:3]}", not small); pg.context.close()
        b.close()
    ok(f"오류 0 {errs[:3]}", not errs)
    return done(fails)

def done(fails):
    print("ALL PASS" if not fails else f"FAIL {len(fails)}: {fails}"); return 0 if not fails else 1

if __name__ == "__main__":
    sys.exit(main())
