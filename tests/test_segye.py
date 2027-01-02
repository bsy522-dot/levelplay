"""세계 여행 — 게임 주소를 바로 열어, 손 그림 자리만 눌러서 첫 여행(배우기)·여행지 놀이 일곱 가지·어디로 날아갈까·국기 만들기·세계 박사가
끝까지 되는지, 미션 '하러 가기'가 실제로 깨지는지, 선물 셋이 보이는지, 새로 고침 뒤 같은 자리에서 이어지는지,
망가진 저장·뒤로 단추(한 화면씩)·다섯 화면 크기(겹침·잘림)·오래 돌려도 메모리가 안 쌓이는지 본다.
실행: python tests/test_segye.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART="a b c d e h f g i j" 로 나눠 돌릴 수 있다(각각 3분 안팎). i·j = 손·이름표가 글자 칸과 겹치지 않음"""
import functools, http.server, json, os, re, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"   # 시험 브라우저 자리표(있을 때만)
FACTS = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\14_세계\자료\facts.json"
G = "games/segye"
OVER = """(()=>{const sel=['#top','#tip','#card','#pan','#bar','#zoom','#menu .tp','#menu .hd','#menu .bt'];const R=[];
for(const s of sel)for(const e of document.querySelectorAll(s)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;let p=e,hid=0;while(p&&p!=document.body){const q=getComputedStyle(p);if(q.display=='none'||q.visibility=='hidden'||+q.opacity<.05||p.classList.contains('off')){hid=1;break}p=p.parentElement}if(!hid)R.push([s,r])}
const out=[];for(const[s,r]of R)if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push('잘림 '+s);
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const[a,x]=R[i],[b,y]=R[j];if(x.left<y.right-2&&y.left<x.right-2&&x.top<y.bottom-2&&y.top<x.bottom-2)out.push('겹침 '+a+'/'+b)}return out})()"""

HANDTXT = """(()=>{const hd=document.getElementById('hnd'),ar=document.getElementById('arw');if(!hd.classList.contains('on'))return null;
const vis=e=>{for(let p=e;p&&p!=document.body;p=p.parentElement){const q=getComputedStyle(p);if(q.display=='none'||q.visibility=='hidden'||+q.opacity<.05)return 0}return 1};
const top=[...document.querySelectorAll('.qx-c,.qx-l,#modal.on')].filter(e=>vis(e)&&e.getClientRects().length).sort((a,b)=>(+getComputedStyle(b).zIndex||0)-(+getComputedStyle(a).zIndex||0))[0];
const B=[['손',hd.querySelector('path').getBoundingClientRect()]];if(ar.classList.contains('on'))B.push(['이름표 '+ar.firstChild.textContent,ar.firstChild.getBoundingClientRect()]);
const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while((n=w.nextNode())){const el=n.parentElement;if(!n.nodeValue.trim()||!el||el.closest('#hint,#tags,script,style')||(top&&!top.contains(el))||!vis(el))continue;const g=document.createRange();g.selectNodeContents(n);
 for(const r of g.getClientRects()){if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)continue;for(const[k,b]of B){const ox=Math.min(b.right,r.right)-Math.max(b.left,r.left),oy=Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top);if(ox>3&&oy>3)out.push(k+' / '+n.nodeValue.trim().slice(0,14))}}}
return [...new Set(out)]})()"""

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
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    part = os.environ.get("PART", "a b c d e h f g i j k").split()
    if "a" in part:   # 파일만 보고 하는 검사
        d = os.path.join(ROOT, G); src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
        ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2638\u2640-\u27BF]", src))
        ok("소리·그림 파일 없이 코드로 만듦(지구 사진은 우주 폴더 것을 주소로)", not re.search(r"\.(mp3|wav|ogg|m4a|png|gif|glb|gltf)\b", src) and "../uju/tex/earth.jpg" in src)
        ok("옛 게임 화면·코드를 가져오지 않음", "world-map-quiz" not in src)
        ok("우리 바다 이름 동해·독도", "'동해'" in src and "'독도'" in src and "일본해" not in src and "Sea of Japan" not in src)
        try:
            from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/segye.jpg")).size == (640, 400))
        except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/segye.jpg")))
        if os.path.exists(FACTS):
            F = json.load(open(FACTS, encoding="utf-8")); data = open(os.path.join(d, "data.js"), encoding="utf-8").read()
            ok("스물여섯 곳 모두 출처", len(F["나라"]) == 26 and all(x["출처"] for x in F["나라"]))
            bad = [x["id"] for x in F["나라"] if x["넓이_km2"] and f"{x['넓이_km2']}, '" not in data]
            ok(f"넓이 숫자가 자료와 같음 {bad}", not bad)
            bad = [x["id"] for x in F["나라"] if not (x.get("고장") and x.get("고장_출처") and x.get("시간대_확인")) or (x["id"] != "aq" and f"'{x['고장_화면']}'" not in data)]
            ok(f"스물여섯 곳 모두 명소가 있는 고장·시간대와 출처 {bad}", not bad)
            ok("수도가 아닌 고장: 후지산·하롱베이·마추픽추·치첸이트사·마사이마라·나이아가라", all(f"lmc: '{v}'" in data for v in ("야마나시현·시즈오카현", "꽝닌성 하롱", "쿠스코주", "유카탄주", "나록 카운티", "온타리오주")) and "ltz: 'Pacific/Easter'" in data)
            fl = re.findall(r"^  (\w\w): \{ w:", open(os.path.join(d, "flags.js"), encoding="utf-8").read(), re.M)
            ok(f"칠하는 국기 {len(fl)}개 모두 출처", fl and all(k in F["국기"] for k in fl))
    if not set(part) & set("bcdefghijk"): return done(fails)
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); errs = []; miss = []
        def page(w=390, h=844, q="", ctx=None):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "404" not in m.text else None)
            pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/segye" in r.url else None)
            pg.goto(base + G + "/index.html?t=1" + (("&" + q) if q else ""), wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900); return pg
        def kit(pg):
            R = lambda js: pg.evaluate("()=>(" + js + ")"); E = lambda js: pg.evaluate("()=>{" + js + "}")
            vw = pg.viewport_size
            def follow(cond, n=160, dt=450):   # 손 그림 자리만 톡톡(미는 그림이면 그대로 민다)
                for i in range(n):
                    if R(cond): return i + 1
                    c = R("__g.hint()")
                    if c:
                        x, y = min(vw["width"] - 2, max(1, c["x"])), min(vw["height"] - 2, max(1, c["y"]))
                        if c.get("drag"):
                            dx, dy = c["drag"]; pg.mouse.move(x, y); pg.mouse.down()
                            for k in range(1, 15): pg.mouse.move(x + dx * k / 14, y + dy * k / 14); pg.wait_for_timeout(16)
                            pg.mouse.up()
                        elif R("(e=>!!e&&(r=>r.width>0&&%f>r.left&&%f<r.right&&%f>r.top&&%f<r.bottom)(e.getBoundingClientRect()))(document.querySelector('#pan .hold'))" % (x, x, y, y)): pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(1500); pg.mouse.up()   # 꾹 누르기
                        else: pg.mouse.click(x, y)
                    pg.wait_for_timeout(dt)
                print("   멈춘 곳", R("__g.mode()"), R("__g.view()"), R("JSON.stringify(__g.SV.pos)"), R("document.getElementById('tip').innerText.slice(0,40)")); return 0
            def watch(cond, n=120, dt=150):   # 손이 보일 때마다 글자 칸과 겹치는지 보고, 손 자리를 누른다
                seen = bad = 0; hits = []
                for i in range(n):
                    if R(cond): return seen, hits
                    t0 = 0
                    while t0 < 2600 and R("!document.getElementById('hnd').classList.contains('on')"): pg.wait_for_timeout(dt); t0 += dt
                    o = R(HANDTXT)
                    if o is not None: seen += 1; hits += [x for x in o if x not in hits]
                    c = R("__g.hint()")
                    if c:
                        x, y = min(vw["width"] - 2, max(1, c["x"])), min(vw["height"] - 2, max(1, c["y"]))
                        if c.get("drag"):
                            dx, dy = c["drag"]; pg.mouse.move(x, y); pg.mouse.down()
                            for k in range(1, 15): pg.mouse.move(x + dx * k / 14, y + dy * k / 14); pg.wait_for_timeout(16)
                            pg.mouse.up()
                        elif R("(e=>!!e&&(r=>r.width>0&&%f>r.left&&%f<r.right&&%f>r.top&&%f<r.bottom)(e.getBoundingClientRect()))(document.querySelector('#pan .hold'))" % (x, x, y, y)): pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(1500); pg.mouse.up()   # 꾹 누르기
                        else: pg.mouse.click(x, y)
                    pg.wait_for_timeout(350)
                return -seen, hits
            follow.watch = watch
            return R, E, follow
        if "b" in part:   # 첫 화면 · 첫 여행(배우기) · 첫 장 선물
            pg = page(); R, E, follow = kit(pg)
            ok("첫 화면: 큰 단추 하나 + 놀이 셋", R("document.querySelectorAll('#menu #go').length==1&&document.querySelectorAll('#menu .m3 button').length==3"))
            ok("첫 화면 글꼴", R("document.fonts.check('700 20px SR','세계 여행')"))
            ok("처음엔 '첫 여행'에 손 그림", "첫 여행" in R("document.querySelector('#go').innerText") and R("__g.hint()&&__g.hint().k=='menu'"))
            ok("손만 따라 우리나라 찾기", follow("!!__g.Q.S.d.home") > 0)
            ok("손만 따라 지구 돌리기·가까이 보기·프랑스로 날기", follow("__g.view()=='place'") > 0 and R("!!__g.Q.S.d.fly"))
            ok("인사·사진·도장까지 끝 → 첫 여행 끝", follow("__g.SV.tut==1", 200) > 0 and R("!!__g.Q.S.d.stamp&&__g.SV.seen.fr&&!!__g.SV.seen.fr.s&&!!__g.SV.seen.fr.ph"))
            ok("첫 장 축하 → 손만 따라 비행기 색 고르기", follow("__g.Q.has(0)&&!__g.Q.isOpen&&!document.querySelector('#modal.on')&&__g.SV.liv!='red'", 60) > 0)
            ok("고른 색이 첫 화면 비행기에", R("__g.G.vehicle()==__g.G.vehicle()&&__g.G.vehicle().G.visible") and R("__g.SV.liv"))
            pg.context.close()
        if "c" in part:   # 여행지 놀이 일곱 가지(손 그림만)
            pg = page(); R, E, follow = kit(pg); E("__g.SV.tut=1;__g.SV.lv.tour=1;__g.Q.grant(['home','fly','stamp'])")
            for id, k in (("jp", "인사"), ("gb", "시계 맞추기"), ("nl", "풍차 돌리기"), ("tr", "열기구 띄우기"), ("za", "식탁보 구름"), ("it", "국기 칠하기"), ("cn", "판다 찾기")):
                E(f"__g.SV.pos={{m:'trip'}};__g.setMode('trip');__g.MO.trip.select(__g.BY['{id}'])"); pg.wait_for_timeout(500)
                ok(f"{k}({id}) 손 그림만으로 도장까지", follow(f"!!(__g.SV.seen['{id}']&&__g.SV.seen['{id}'].s)", 140) > 0)
            ok("미션: 그곳 시각 맞추기", R("!!__g.Q.S.d.clock"))
            pg.context.close()
        if "d" in part:   # 놀이 셋(어디로 날아갈까 · 국기 만들기 · 세계 박사)
            pg = page(); R, E, follow = kit(pg); E("__g.SV.tut=1;__g.Q.grant(['home','fly','stamp'])")
            E("__g.SV.lv.where=0;__g.menu()"); pg.locator('#menu [data-m="where"]').click(); pg.wait_for_timeout(800)
            ok("어디로 날아갈까(쉬움) 다섯 곳 손 그림만", follow("__g.SV.pos&&__g.SV.pos.m=='where'&&!__g.SV.pos.r", 200) > 0 and R("!!__g.Q.S.d.where"))
            ok("끝 카드에 별", R("!!document.querySelector('#card .stars')"))
            E("__g.SV.lv.flags=2;__g.menu()"); pg.locator('#menu [data-m="flags"]').click(); pg.wait_for_timeout(800)
            ok("국기 만들기(어려움): 태극기 괘 자리까지 손 그림만", follow("!!__g.SV.flags.kr", 80) > 0)
            E("__g.SV.lv.doc=2;__g.menu();__g.start('doc',{only:'time'})"); pg.wait_for_timeout(800)
            ok("세계 박사(어른): 시차 계산 세 문제", follow("!!__g.Q.S.d.time", 120) > 0)
            E("__g.menu();__g.start('doc',{only:'circle'})"); pg.wait_for_timeout(800)
            ok("세계 박사(어른): 가장 짧은 하늘길", follow("!!__g.Q.S.d.circle", 120) > 0)
            pg.context.close()
        for pk, ids in (("e", ("home", "fly", "stamp", "hello", "flag", "where", "clock")), ("h", ("seven", "time", "circle", "round"))):   # 미션 '하러 가기'(둘로 나눔)
            if pk not in part: continue
            pg = page(); R, E, follow = kit(pg)
            E("__g.Q.open()"); pg.wait_for_timeout(400)
            if pk == "e": ok("미션 열한 개, 하러 가기는 하나", R("document.querySelectorAll('.qx-l .r').length==11&&document.querySelectorAll('.qx-l .r em').length==1"))
            E("__g.Q.shut()")
            PRE = {"hello": "__g.SV.hello=['fr','jp'];__g.Q.S.p.hello=2", "flag": "__g.SV.flags={kr:1,jp:1};__g.Q.S.p.flag=2", "where": "__g.Q.S.p.where=4", "time": "__g.Q.S.p.time=2",
                   "seven": "for(const id of ['kr','fr','eg','us','br','au'])__g.SV.seen[id]={s:'2026.12.27'};__g.Q.S.p.seven=6", "round": "__g.SV.km=38800;__g.Q.S.p.round=3.88"}
            GO = {"home": "tour", "fly": "trip", "stamp": "trip", "hello": "trip", "flag": "flags", "where": "where", "clock": "trip", "seven": "trip", "time": "doc", "circle": "doc", "round": "trip"}
            for id in ids:
                m = GO[id]
                if id != "home": E("__g.SV.tut=1;__g.Q.grant(['home','fly','stamp'])")
                E(PRE.get(id, "0") + ";__g.menu()"); pg.wait_for_timeout(300); E("__g.Q.open()"); pg.wait_for_timeout(400)
                pg.locator(f'.qx-l [data-q="{id}"]').first.click(); pg.wait_for_timeout(1200); got = R("__g.mode()")
                n = follow(f"!!__g.Q.S.d['{id}']", 160) if id not in ("fly", "stamp") else 1
                ok(f"미션 '{id}' 하러 가기 → {got} · 손 그림만 따라 깸", got == m and n > 0)
            pg.context.close()
        if "f" in part:   # 저장 · 이어 하기 · 뒤로 · 선물
            ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            pg = page(q="save", ctx=ctx); R, E, follow = kit(pg)
            def reload(): pg.reload(wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(900)
            follow("__g.SV.pos&&__g.SV.pos.m=='tour'&&__g.SV.pos.s>=2"); reload()
            ok("첫 여행 중간 → 새로 고침 → '이어서 하기: 첫 여행'", "이어서" in R("document.querySelector('#go').innerText")); pg.locator("#go").click(); pg.wait_for_timeout(1200)
            ok("같은 단계(가까이 보기)에서 이어짐", R("__g.mode()=='tour'&&__g.SV.pos.s==2"))
            follow("__g.SV.pos&&__g.SV.pos.step=='act'"); pg.wait_for_timeout(1200); reload(); pg.locator("#go").click(); pg.wait_for_timeout(2500)
            ok("여행지 놀이 중간에서 이어짐(프랑스 인사)", R("__g.view()=='place'&&__g.SV.pos.id=='fr'&&__g.SV.pos.step=='act'") and "인사" in R("document.getElementById('tip').innerText"))
            E("__g.SV.tut=1;__g.SV.lv.where=1;__g.menu();__g.start('where')"); pg.wait_for_timeout(800); follow("__g.SV.pos&&__g.SV.pos.r&&__g.SV.pos.r.i>=2", 200)
            a = R("JSON.stringify(__g.SV.pos.r)"); reload(); pg.locator("#go").click(); pg.wait_for_timeout(1200)
            ok("어디로 날아갈까 3번째 문제에서 이어짐", R("JSON.stringify(__g.SV.pos.r)") == a and "3 / 5" in R("document.getElementById('tip').innerText"))
            E("__g.menu();__g.start('flags')"); pg.wait_for_timeout(800); follow("__g.SV.pos&&__g.SV.pos.p&&Object.keys(__g.SV.pos.p).length>=1"); a = R("JSON.stringify(__g.SV.pos)")
            reload(); pg.locator("#go").click(); pg.wait_for_timeout(1200); ok("국기 칠하던 칸 그대로", R("JSON.stringify(__g.SV.pos)") == a and R("!!document.querySelector('#pan .fp')"))
            # 뒤로: 한 화면씩
            E("__g.SV.pos={m:'trip'};__g.setMode('trip');__g.visit(__g.BY.it,{quick:1})"); pg.wait_for_timeout(1500); E("__g.passport()"); pg.wait_for_timeout(400)
            pg.go_back(); pg.wait_for_timeout(500); ok("뒤로: 여권 창만 닫힘", R("__g.view()=='place'&&!document.querySelector('#modal.on')"))
            pg.go_back(); pg.wait_for_timeout(700); ok("뒤로: 여행지 → 지구본", R("__g.mode()=='trip'&&__g.view()=='globe'"))
            pg.go_back(); pg.wait_for_timeout(700); ok("뒤로: 지구본 → 첫 화면(앱은 그대로)", R("__g.mode()==null") and "games/segye" in pg.url)
            # 선물 셋
            E("__g.SV.hist=[['kr','fr'],['fr','eg'],['eg','au']];__g.Q.grant(__g.Q.all.map(m=>m.id));__g.SV.liv='gold';__g.SV.ride='balloon';__g.menu()"); reload()
            ok("선물 셋: 비행기 색·열기구·금빛 여권과 금빛 하늘길", R("__g.Q.has(0)&&__g.Q.has(1)&&__g.Q.has(2)") and R("!!__g.G.vehicle().fire&&__g.G.vehicle().G.visible") and R("document.getElementById('pass').classList.contains('gold')&&__g.G.trailOn()"))
            pg.evaluate("()=>{for(const k of Object.keys(localStorage))if(/segye/i.test(k))localStorage.setItem(k,'{망가진')}"); pg.goto(base + G + "/index.html?t=1&save", wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000)
            ok("망가진 저장이어도 첫 화면이 뜸", R("__g.mode()==null&&!!document.querySelector('#go')"))
            pg.evaluate("()=>{for(const k of Object.keys(localStorage))if(/segye/i.test(k))localStorage.removeItem(k)}"); ctx.close()
        for pk, sizes in (("i", ((390, 844),)), ("j", ((360, 640), (844, 390)))):   # 손·이름표가 글자 칸과 겹치지 않음
            if pk not in part: continue
            for w, h in sizes:
                pg = page(w, h); R, E, follow = kit(pg); W = follow.watch; seen = 0; hits = []
                def go(cond, n=120):
                    nonlocal seen, hits
                    s, hh = W(cond, n); seen += abs(s); hits += [x for x in hh if x not in hits]; return s > 0
                a = go("__g.SV.tut==1", 160) and go("__g.Q.has(0)&&!__g.Q.isOpen&&!document.querySelector('#modal.on')&&__g.SV.liv!='red'", 60)
                if pk == "i":
                    for id in ("gb", "it"):
                        E(f"__g.SV.pos={{m:'trip'}};__g.setMode('trip');__g.MO.trip.select(__g.BY['{id}'])"); pg.wait_for_timeout(500); a = go(f"!!(__g.SV.seen['{id}']&&__g.SV.seen['{id}'].s)", 140) and a
                    E("__g.menu()"); pg.locator('#menu [data-m="where"]').click(); pg.wait_for_timeout(800); a = go("!!__g.Q.S.d.where", 120) and a
                E("__g.menu()"); pg.wait_for_timeout(400); pg.locator('#menu [data-m="flags"]').click(); pg.wait_for_timeout(800); a = go("!!__g.SV.flags.kr", 80) and a
                ok(f"{w}x{h} 손·이름표가 글자 칸과 겹치지 않음(손 {seen}번 봄) {hits[:5]}", a and seen >= 8 and not hits); pg.context.close()
        if "k" in part:   # 손맛: 놀이 단추 64px · 24px 빗나가도 뜻대로 · 누르는 순간 움직임까지 걸린 때
            import math, random
            for w, h in ((390, 844), (844, 390)):
                pg = page(w, h); R, E, follow = kit(pg); E("__g.SV.tut=1;__g.Q.grant(['home','fly','stamp'])")
                E("__g.SV.lv.flags=1;__g.menu();__g.start('flags',{id:'cn'})"); pg.wait_for_timeout(900)
                PB = "[...document.querySelectorAll('.chs button,.pal button,.gw button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>Math.round(Math.min(b.getBoundingClientRect().width,b.getBoundingClientRect().height)))"
                sz = R(PB)
                E("__g.SV.lv.doc=1;__g.menu();__g.start('doc')"); pg.wait_for_timeout(900); sz += R(PB)
                ok(f"{w}x{h} 놀이에서 누르는 단추 모두 64px 이상(가장 작은 {min(sz) if sz else '-'}px, {len(sz)}개)", sz and min(sz) >= 64)
                pg.context.close()
            pg = page(390, 844); R, E, follow = kit(pg); E("__g.SV.tut=1;__g.Q.grant(['home','fly','stamp'])"); rnd = random.Random(5); tries = good = 0
            for fid in ("cn", "kr", "cl", "vn", "jp", "in", "gr"):
                E(f"__g.SV.lv.flags=0;__g.menu();__g.start('flags',{{id:'{fid}'}})"); pg.wait_for_timeout(900)
                for i in range(90):
                    if R(f"!!__g.SV.flags['{fid}']"): break
                    c = R("__g.hint()")
                    if not c: pg.wait_for_timeout(300); continue
                    if c["k"] == "paint" and not R("!!document.querySelector('.gw button')"):
                        n0 = R("Object.keys((__g.SV.pos&&__g.SV.pos.p)||{}).length"); a = rnd.random() * math.tau
                        pg.mouse.click(c["x"] + 24 * math.cos(a), c["y"] + 24 * math.sin(a)); pg.wait_for_timeout(350); tries += 1
                        hit = R(f"!!__g.SV.flags['{fid}']||Object.keys((__g.SV.pos&&__g.SV.pos.p)||{{}}).length>{n0}||!!document.querySelector('.gw button')"); good += 1 if hit else 0
                        if not hit: print("   빗나감", fid, round(c["x"]), round(c["y"]), "→", round(c["x"] + 24 * math.cos(a)), round(c["y"] + 24 * math.sin(a)), R(f"(()=>{{const e=document.elementFromPoint({c['x'] + 24 * math.cos(a)},{c['y'] + 24 * math.sin(a)});const f=document.querySelector('.fp').getBoundingClientRect();return (e&&(e.dataset.k||e.id||e.className.baseVal||e.className))+' fp '+[f.left,f.top,f.right,f.bottom].map(Math.round)+' toast '+(document.getElementById('toast')||{{}}).innerText}})()"))
                    else: pg.mouse.click(c["x"], c["y"]); pg.wait_for_timeout(350)
            ok(f"국기 칠하기: 칸 한가운데서 24px 빗나가게 눌러도 칠해짐 {good}/{tries}(작은 별·괘 포함)", tries >= 12 and good >= tries * .95)
            E("__g.SV.lv.doc=1;__g.menu();__g.start('doc')"); pg.wait_for_timeout(900)
            E("window.__lat=[];const B=document.querySelector('.chs button');B.addEventListener('pointerdown',()=>{const t0=performance.now(),s0=getComputedStyle(B).transform;const f=()=>{if(getComputedStyle(B).transform!==s0){__lat.push(performance.now()-t0)}else if(performance.now()-t0<500)requestAnimationFrame(f)};requestAnimationFrame(f)})")
            bc = R("(()=>{const r=document.querySelector('.chs button').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            pg.mouse.move(bc[0], bc[1]); pg.mouse.down(); pg.wait_for_timeout(250); lat = R("__lat"); pg.mouse.up()
            ok(f"답 단추를 누르는 순간 눌리는 움직임까지 {round(lat[0]) if lat else '-'}ms(0.1초 안)", bool(lat) and lat[0] < 100)
            pg.context.close()
        if "g" in part:   # 다섯 화면 크기 · 오래 돌리기
            for w, h in ((390, 844), (360, 640), (844, 390), (820, 1180), (1366, 768)):
                pg = page(w, h); R, E, follow = kit(pg); bad = []
                for js, wt in (("0", 300), ("__g.setMode('tour')", 1300), ("__g.SV.tut=1;__g.SV.lv.tour=1;__g.SV.pos={m:'trip'};__g.setMode('trip');__g.MO.trip.select(__g.BY.br)", 1500),
                               ("__g.SV.pos={m:'trip'};__g.setMode('trip');__g.visit(__g.BY.fr,{quick:1})", 2600), ("__g.SV.pos={m:'trip'};__g.setMode('trip');__g.visit(__g.BY.it,{quick:1,step:'act'})", 2600),
                               ("__g.SV.lv.doc=1;__g.menu();__g.start('doc')", 1500), ("__g.SV.lv.where=1;__g.menu();__g.start('where')", 1500)):
                    E(js); pg.wait_for_timeout(wt); bad += [x for x in R(OVER) if x not in ("겹침 #top/#tip",)]
                E("__g.SV.pos={m:'trip'};__g.setMode('trip');__g.visit(__g.BY.fr,{quick:1})"); pg.wait_for_timeout(2600)
                pl = R("Promise.all([import('./place.js'),import('./base.js')]).then(([m,B])=>{const P=[];for(const x of [2.8,4.6])for(const y of [.2,1.1])for(const z of [6,7.8]){const q=m.scrOf(B.V(x,y,z));P.push([q.x,q.y])}const z=document.getElementById('zoom'),r=z.getBoundingClientRect(),v=getComputedStyle(z).visibility!='hidden'&&r.width>0;const a=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];return v&&a[0]<r.right&&r.left<a[2]&&a[1]<r.bottom&&r.top<a[3]})")
                if pl: bad.append("확대 단추/비행기")
                small = R("[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&(r.width<40||r.height<40)}).length")
                ok(f"{w}x{h} 겹침·잘림 없음(확대 단추가 비행기를 안 덮음 포함) {bad[:4]} · 작은 단추 {small}", not bad and not small); pg.context.close()
            pg = page(); R, E, follow = kit(pg); E("__g.SV.tut=1;__g.SV.lv.tour=1")
            mem = "[__g.ren.info.memory.geometries,__g.ren.info.memory.textures]"; ids = R("__g.L.map(c=>c.id)")
            for id in ids: E(f"__g.SV.pos={{m:'trip'}};__g.setMode('trip');__g.visit(__g.BY['{id}'],{{quick:1}})"); pg.wait_for_timeout(300)
            E("__g.menu()"); pg.wait_for_timeout(600); m0 = R(mem)
            for k in range(2):
                for id in ids: E(f"__g.SV.pos={{m:'trip'}};__g.setMode('trip');__g.visit(__g.BY['{id}'],{{quick:1}})"); pg.wait_for_timeout(300)
            E("__g.menu()"); pg.wait_for_timeout(600); m1 = R(mem)
            ok(f"52곳 더 다녀와도 모양·그림이 안 쌓임 {m0} → {m1}", m1[0] - m0[0] <= 6 and m1[1] - m0[1] <= 2)
            pg.context.close()
        b.close()
    ok(f"빠진 파일 없음 {miss[:3]}", not miss); ok(f"오류 0 {errs[:3]}", not errs)
    return done(fails)

def done(fails):
    print("ALL PASS" if not fails else f"FAIL {len(fails)}: {fails}"); return 0 if not fails else 1

if __name__ == "__main__":
    sys.exit(main())
