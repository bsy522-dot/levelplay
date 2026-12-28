"""햇살 농장 — 게임 주소를 바로 열어, 첫 화면(고를 것 셋·수준은 설정 안)·밭 갈기(톡 열 번 안쪽)·심기·물 주기·빨리 감기·거두기·팔기·달걀 줍기·젖 짜기·값 내림·저장 이어 하기(심다가·팔다가 나가도 그 자리)·미션(첫걸음 축하·꽃길·목록 열 개·하러 가기·손 그림만으로 첫 미션·네 화면 크기)·망가진 저장·나가기가 되는지 (폰 390).
실행: python tests/test_nongjang.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, math, os, socketserver, sys, threading, time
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
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []; part = os.environ.get("PART", "12")   # PART=1·2 로 나눠 나란히 돌릴 수 있다
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/nongjang" in r.url else None)
        url = base + "games/nongjang/index.html"
        def load(q=""):
            pg.goto(url + q, wait_until="load"); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1200)
        R = lambda js: pg.evaluate("()=>(" + js + ")")
        tap = lambda q: (pg.locator(q).first.click(), pg.wait_for_timeout(350))
        def at(x, y, z): q = R(f"(p=>[p.x,p.y])(__g.toScreen(__g.V({x},{y},{z})))"); return q
        def drag(a, c, n=12, hold=0):
            pg.mouse.move(*a); pg.mouse.down(); [pg.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for i in range(1, n + 1)]
            if hold: pg.wait_for_timeout(hold)
            pg.mouse.up(); pg.wait_for_timeout(200)
        def work(tell=0):   # 화면에 보이는 자리를 진짜 손짓으로 한다(문지르기·하나씩 누르기·당기기·꾹 누르기) — 손짓 몇 번 만에 끝나는지 센다
            pg.wait_for_function("!!__g.X.Work.J", timeout=15000); pg.wait_for_timeout(600)
            pg.wait_for_function("Math.abs(__g.X.CV.d-__g.X.CV.td)<.05&&Math.abs(__g.X.CV.x-__g.X.CV.tx)<.05", timeout=10000)   # 카메라가 다 움직인 뒤에 누른다
            n = 0
            for _ in range(60):
                J = R("""(()=>{const J=__g.X.Work.J;if(!J)return null;const t=document.getElementById('top').getBoundingClientRect().bottom+6,b=document.getElementById('work').getBoundingClientRect().top-12;
                  const L=J.spots.filter(s=>!s.done&&!s.q).map(s=>{const p=__g.toScreen(s.p);return [p.x,p.y,s.gi]}).filter(q=>q[1]>t&&q[1]<b&&q[0]>16&&q[0]<innerWidth-16);return {g:J.g,L,far:L.length?L.filter(q=>q[2]==L[0][2]).reduce((m,q)=>Math.hypot(q[0]-L[0][0],q[1]-L[0][1])>Math.hypot(m[0]-L[0][0],m[1]-L[0][1])?q:m,L[0]):null}})()""")
                if not J: break
                if not J["L"]: pg.wait_for_timeout(400); continue
                a = J["L"][0]; g = J["g"]
                if n == 0 and tell:   # 한 번 톡 누른 것으로 일이 다 되면 안 된다
                    pg.mouse.click(a[0], a[1]); pg.wait_for_timeout(1200); q = R("(J=>J?J.spots.filter(s=>s.done).length:99)(__g.X.Work.J)"); ok(f"{tell}: 톡 한 번으로는 {q}자리만, '나머지 다 하기' 단추 없음", q <= 3 and not R("!!document.querySelector('#work [data-auto]')")); n += 1; continue
                if g == "sweep": drag(a[:2], J["far"][:2] if J["far"][:2] != a[:2] else [a[0] + 20, a[1]], 14)
                elif g == "pull": drag(a[:2], [a[0], a[1] - 60])
                elif g == "hold": pg.mouse.move(*a[:2]); pg.mouse.down(); pg.wait_for_function("(J=>!J||!J.hold||J.gv(J.hold.t)>=(J.zone[0]+J.zone[1])/2)(__g.X.Work.J)", timeout=9000); pg.mouse.up(); pg.wait_for_timeout(900)
                else: pg.mouse.click(a[0], a[1]); pg.wait_for_timeout(120)
                n += 1
            pg.wait_for_function("!__g.X.Work.J", timeout=15000); pg.wait_for_timeout(500); return n
        def lvq():   # 처음 한 번만 묻는 수준 고르기
            if R("!!document.querySelector('#modal.on [data-l]')"): tap('#modal [data-l="1"]'); pg.wait_for_timeout(900)
        def bed(i):   # 두둑을 손가락으로 누른다
            pg.mouse.click(*R(f"(p=>[p.x,p.y])(__g.toScreen(__g.bedP({i})))")); pg.wait_for_timeout(500)
        # 첫 화면
        load()
        ok("첫 화면 글꼴", R("document.fonts.check('900 20px BB','햇살 농장')")); ok("첫 화면 고를 것 셋", R("document.querySelectorAll('#modes [data-m]').length") == 3); ok("첫 단추를 손이 가리킴", R("document.getElementById('hand').classList.contains('on')"))
        tap("#tset"); ok("수준 넷은 설정 안에", R("document.querySelectorAll('#modal.on [data-l]').length") == 4); tap("#modal .x")
        tap('[data-m="more"]'); ok("더 해 보기 안에 셋", R("[...document.querySelectorAll('#more [data-m]')].map(b=>b.dataset.m).join()") == "rice,eco,pets"); tap("#modal .x")
        ok("나가기 단추", R("!!document.getElementById('tx')"))
        if "1" in part:   # 처음 해 보기부터 미션 목록까지
            # 처음 해 보기: 갈기 → 심기 → 물 → 빨리 → 거두기 → 팔기 (손가락 안내를 따라 실제로 누른다)
            tap('[data-m="tut"]'); ok("처음 시작할 때 수준을 한 번 물음", R("document.querySelectorAll('#modal.on [data-l]').length") == 4 and R("document.getElementById('hand').classList.contains('on')")); lvq(); pg.wait_for_timeout(600)
            ok("처음 해 보기 동안 아래 단추는 지금 쓸 것만(밭 갈기 땐 없음)", R("['b1','b2','b3','b4','b5'].every(i=>getComputedStyle(document.getElementById(i)).display=='none')")); ok("할 일 판: 밭 갈기", "밭 갈기" in pg.inner_text("#mis")); ok("손가락 안내가 보임", R("document.getElementById('hand').classList.contains('on')"))
            bed(4); ok("두둑 카드에 '밭 갈기'", R("!!document.querySelector('#card.on [data-a=till]')")); tap("#card [data-a=till]"); n = work("밭 갈기"); ok(f"밭 갈기는 문질러 {n}번", n <= 9)
            ok("흙이 갈렸어요", R("__g.S.beds[4].st") == "soil")
            bed(4); tap("#card [data-a=pick]"); ok("심을 것 고르기에 상추", R("!!document.querySelector('#card [data-k=lettuce]')")); tap("#card [data-k=lettuce]"); pg.wait_for_function("!!__g.X.Work.J&&!__g.X.walk.on", timeout=15000); pg.wait_for_timeout(1500)
            ok("일하는 동안 위 할 일 판은 숨고 아래 판 하나만", R("getComputedStyle(document.getElementById('mis')).display")=="none")
            ok("'그만'이 설명 글을 가리지 않음", R("(a=>!(a.q.right>a.p.left&&a.q.left<a.p.right&&a.q.bottom>a.p.top&&a.q.top<a.p.bottom))({q:document.querySelector('#work .q').getBoundingClientRect(),p:document.querySelector('#work p').getBoundingClientRect()})"))
            hd = R("(()=>{const h=__g.toScreen(__g.me.head.getWorldPosition(__g.V())),b=__g.toScreen(__g.me.G.position);let d=1e9;for(const s of __g.X.Work.J.spots){const q=__g.toScreen(s.p);for(let k=0;k<=4;k++){const x=b.x+(h.x-b.x)*k/4,y=b.y+(h.y-b.y)*k/4;d=Math.min(d,Math.hypot(q.x-x,q.y-y))}}return Math.round(d)})()")
            ok(f"아이 몸·머리가 심을 자리를 가리지 않음(가장 가까운 자리까지 {hd}px)", hd >= 24)
            n = work(); ok(f"상추 {R('__g.S.beds[4].c&&__g.S.beds[4].c.n.filter(v=>v).length')}포기를 손짓 {n}번에 심음", n <= 30); ok("상추를 심었어요", R("__g.S.beds[4].c&&__g.S.beds[4].c.k") == "lettuce")
            bed(4); tap("#card [data-a=water]"); n = work("물 주기"); ok(f"물 주기 문질러 {n}번", n <= 12); ok("물을 줬어요", R("__g.S.beds[4].wet") > .7)
            tap("#bfast"); pg.wait_for_function("__g.FM.ready(__g.S,__g.S.beds[4])", timeout=60000); pg.wait_for_timeout(600); ok("빨리 감기로 상추가 다 자람", R("!__g.X.fast"))
            bed(4); tap("#card [data-a=harvest]"); n = work(); ok(f"거두기 손짓 {n}번", n <= 30); ok("상추를 거뒀어요", R("__g.S.inv.lettuce&&__g.S.inv.lettuce.length>0"))
            ok("팔 때는 장터 단추만 보임", R("['b1','b2','b4','b5'].every(i=>getComputedStyle(document.getElementById(i)).display=='none')&&getComputedStyle(document.getElementById('b3')).display!='none'")); m0 = R("__g.S.book.cash"); tap("#b3"); tap("#modal [data-s]"); pg.wait_for_timeout(600); ok(f"장터에서 팔아 돈이 늘었어요 {m0}→{R('__g.S.book.cash')}", R("__g.S.book.cash") > m0)
            pg.wait_for_selector("#modal.on [data-f]", timeout=15000); ok("한 바퀴 끝 창", True); tap("#modal [data-f]"); ok("내 농장으로 이어짐", R("__g.X.mode") == "free"); ok("다 한 뒤엔 아래 단추 다섯이 다 보임", R("['b1','b2','b3','b4','b5'].every(i=>getComputedStyle(document.getElementById(i)).display!='none')"))
            # 미션: 첫걸음 셋(심기·거두기·팔기)을 다 깨면 축하 창 → 손가락이 '써 보기'를 가리킴 → 꽃길이 생김
            pg.wait_for_selector(".qx-c.on .ok", timeout=10000); pg.wait_for_timeout(1900)
            ok("첫걸음 미션 셋을 다 깨면 축하 창", R("__g.X.Q.k") == 3 and "첫걸음" in pg.inner_text(".qx-c"))
            ok("손가락이 축하 창 단추를 가리킴", R("""(q=>{const h=document.getElementById('hand'),m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px\\)/.exec(h.style.transform),r=document.querySelector(q).getBoundingClientRect();return !!(h.classList.contains('on')&&m&&+m[1]>=r.left&&+m[1]<=r.right&&+m[2]>=r.top&&+m[2]<=r.bottom)})('.qx-c .ok')"""))
            pg.mouse.click(*R("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('.qx-c .ok').getBoundingClientRect())")); pg.wait_for_timeout(600)
            ok("선물 꽃길이 농장에 생김", R("__g.X.giftsOn()[0]") and not R("__g.X.Q.isOpen"))
            ok("장부가 맞음(돈이 저절로 생기거나 사라지지 않음)", R("(b=>Math.abs(b.cash+b.dep-b.loan-(b.start+b.ext))<1e-6)(__g.S.book)"))
            # 수요와 공급: 같은 날 많이 팔수록 한 포기 값이 내려간다
            R("(()=>{const S=__g.S;(S.inv.cabbage||=[]).push([40,S.d,2]);return 1})()")
            tap("#b3"); tap('#modal [data-g="cabbage"]'); tap('#modal [data-q="10"]'); c0 = R("__g.S.book.cash"); tap("#modal [data-s=mid]"); c1 = R("__g.S.book.cash"); tap('#modal [data-q="10"]'); tap("#modal [data-s=mid]"); c2 = R("__g.S.book.cash")
            ok(f"두 번째 10포기는 덜 받음 {c1-c0}원 → {c2-c1}원", 0 < c2 - c1 < c1 - c0); tap("#modal .x")
            # 엉뚱하게 마구 누르기
            for i in range(40): pg.mouse.click(20 + (i * 97) % 350, 120 + (i * 61) % 600); pg.wait_for_timeout(40)
            R("(()=>{document.querySelector('#modal.on .x')?.click();return 1})()"); pg.wait_for_timeout(400); ok("마구 눌러도 멈추지 않음", R("!!window.__g&&!document.getElementById('title').classList.contains('on')"))
            R("(()=>{const X=__g.X;if(X.Work.J)X.Work.quit();if(X.Kit.on)X.Kit.close();return 1})()"); pg.wait_for_timeout(500)   # 마구 누르다 시작된 일은 그만두고 다음 시험으로
            # 동물: 닭장 달걀 줍기, 외양간 젖 짜기(그림판에서 번갈아 누르기)
            R("(()=>{__g.S.hens.eggs=6;__g.S.cows.push({milk:12,t:30});__g.redraw(1);return 1})()")
            pg.evaluate("()=>__g.sel({k:'coop',id:0})"); pg.wait_for_timeout(300); tap("#card [data-a=eggs]"); n = work(); ok(f"달걀 줍기 하나씩 {n}번", n <= 30); ok("달걀을 주웠어요", R("(__g.S.inv.egg||[]).reduce((s,b)=>s+b[0],0)") >= 6)
            # 이어지는 이야기: 닭장에서 열어 그림을 차례대로 누른다(두 번 틀리면 다음 그림이 빛남), 네 가지 모두
            pg.evaluate("()=>__g.sel({k:'coop',id:0})"); pg.wait_for_timeout(300); tap("#card [data-a=jn]")
            for k in ("egg", "milk", "water", "food"):
                if k != "egg": pg.evaluate("k=>__g.X.journey(k)", k); pg.wait_for_timeout(200)
                tap('.jc [data-c="3"]'); tap('.jc [data-c="2"]'); hint = R("document.querySelector('.jc .hint')?.dataset.c"); order = R("[...document.querySelectorAll('.jc [data-c]')].map(e=>+e.dataset.c)")
                for i in range(5): tap(f'.jc [data-c="{i}"]')
                ok(f"이야기 {k}: 섞인 그림 {order}, 두 번 틀리면 첫 그림 빛남, 차례대로 누르면 끝 글", order != [0, 1, 2, 3, 4] and hint == "0" and R("document.querySelectorAll('.jr .ok').length") == 5 and R("!!document.querySelector('.je')"))
            ok("이야기 네 가지가 저장됨", R("Object.keys(__g.S.jn||{}).length") == 4); tap("#modal .x")
            pg.evaluate("()=>__g.sel({k:'shed',id:0})"); pg.wait_for_timeout(300); tap("#card [data-a=milk]"); pg.wait_for_function("__g.X.Kit.on", timeout=15000); pg.wait_for_timeout(500)
            k = 0
            while R("__g.X.Kit.on") and k < 30: pg.mouse.click(130 if k % 2 else 260, 420); pg.wait_for_timeout(120); k += 1
            pg.wait_for_timeout(700); ok(f"젖 짜기 톡 {k}번", k <= 10); ok("젖을 짰어요", R("(__g.S.inv.milk||[]).reduce((s,b)=>s+b[0],0)") >= 10); R("(()=>{document.querySelector('#modal.on .x')?.click();return 1})()")
            # 저장 → 다시 열면 이어 하기
            d = R("__g.S.d"); R("(__g.X.save(),1)"); load(); ok("다시 열면 이어 하기", R("!!document.querySelector('[data-m=cont]')")); tap("[data-m=cont]"); pg.wait_for_timeout(1200); ok("날짜가 그대로", R("__g.S.d") == d); ok(f"다시 열어도 깬 미션이 남음({R('__g.X.Q.k')}개)", R("__g.X.Q.k") >= 4 and R("__g.X.Q.has(0)&&__g.X.giftsOn()[0]"))
            # 하던 자리: 모종을 심다가 나가도(새로고침) 그 자리부터, 장터 창도 다시 열림
            R("(()=>{const S=__g.S,i=S.beds.findIndex(b=>b.own&&!b.c&&!b.h);__g.FM.till(S,i);S.beds[i].st='soil';__g.redraw(1);__g.X.Work.start('plant',i,{k:'lettuce'});return 1})()"); pg.wait_for_function("!!__g.X.Work.J", timeout=9000); pg.wait_for_timeout(2500)
            for _ in range(2): pg.mouse.click(*R("(()=>{const J=__g.X.Work.J,s=J.spots.find(s=>!s.done&&!s.q);const p=__g.toScreen(s.p);return [p.x,p.y]})()")); pg.wait_for_timeout(1300)
            dn = R("__g.X.Work.J.spots.filter(s=>s.done).length"); load(); ok("심다가 나가면 첫 화면이 '이어서 하기 · 모종 심기'", "모종 심기" in pg.inner_text("#modes .big"))
            tap("#modes .big"); pg.wait_for_timeout(2200); ok(f"이어서 들어가면 심던 자리 그대로({dn}포기)", R("(J=>J&&J.kind=='plant'&&J.spots.filter(s=>s.done).length)(__g.X.Work.J)") == dn and dn > 0)
            R("(__g.X.Work.quit(1),1)"); R("(()=>{__g.S.inv.egg=[[6,__g.S.d,3]];__g.X.Mkt.market();return 1})()"); pg.wait_for_timeout(500); load(); tap("#modes .big"); pg.wait_for_timeout(1500); ok("팔다가 나가도 장터 창이 다시 열림", R("!!document.querySelector('#modal.on #mkB')")); R("(document.querySelector('#modal.on [data-x]').click(),1)")
            # 미션 목록: 열 개, 다음 미션에 '하러 가기', 미션마다 그 놀이로 간다
            R("(__g.title(),1)"); pg.wait_for_timeout(500); tap("#qstrip .qx-s"); ok(f"미션 목록 {R('document.querySelectorAll(`.qx-l [data-q]`).length')}개·하러 가기 하나", R("document.querySelectorAll('.qx-l [data-q]').length") == 10 and R("document.querySelectorAll('.qx-l .r.n em').length") == 1); R("(document.querySelector('.qx-l .x').click(),1)")
            WANT = {"egg": "pets", "cheese": "pets", "trans": "rice", "quiz": "eco", "ssal": "rice", "four": "free", "ribbon": "free", "sow": "tut"}; got = {}
            for k, m in WANT.items(): R(f"(__g.X.Q.all.find(q=>q.id=='{k}').go(),1)"); lvq(); pg.wait_for_timeout(900); got[k] = R("__g.X.mode")
            ok("미션마다 '하러 가기'가 그 놀이로 " + str(got), got == WANT)
        if "2" in part:   # 망가진 저장·다른 놀이·오래 두기·손 그림만 따라 하기
            # 망가진 저장도 열린다
            R("(localStorage.setItem('nongjangLife','{망가짐'),1)"); load(); ok("망가진 저장이어도 첫 화면", R("document.querySelectorAll('#modes [data-m]').length") == 3)
            R("(localStorage.setItem('nongjangLife',JSON.stringify({v:1,run:{mode:'free',S:{d:'x'}}})),1)"); load(); ok("이상한 저장이면 이어 하기를 안 보임", not R("!!document.querySelector('[data-m=cont]')"))
            # 다른 놀이 셋이 시작됨
            for m, w in (("rice", "볍씨"), ("pets", "달걀"), ("eco", "배추")): load("?t=1"); tap('[data-m="more"]'); tap(f'#more [data-m="{m}"]'); lvq(); pg.wait_for_timeout(1200); ok(f"{m} 첫 할 일 '{w}'", w in pg.inner_text("#mis"))
            # 오래 두어도 물체 수가 늘지 않음
            load("?t=1"); tap('[data-m="free"]'); lvq(); pg.wait_for_timeout(1500); o0 = R("__g.objs()"); g0 = R("__g.geo()"); dd = R("__g.S.d"); R("(__g.X.setFast(1),1)"); pg.wait_for_timeout(10000); R("(__g.X.setFast(0),1)"); pg.wait_for_timeout(800); dd = R("__g.S.d") - dd
            o1 = R("__g.objs()"); g1 = R("__g.geo()"); ok(f"{dd}일 지나도 물체 수 그대로 {o0}→{o1}, 모양 {g0}→{g1}", dd >= 10 and o1 <= o0 + 30 and g1 <= g0 + 60)
            R("(__g.title(),1)"); pg.wait_for_timeout(400); tap("#tx"); pg.wait_for_timeout(1200); ok("나가기를 누르면 배움퀘스트로", pg.url.rstrip("/").endswith("index.html") and "nongjang" not in pg.url)
            # 손 그림만 따라 눌러 첫 미션(모종 심기)을 깬다 — 처음 온 기기처럼 빈 저장에서
            c2 = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2); p2 = c2.new_page(); p2.on("pageerror", lambda e: errs.append(str(e)[:160]))
            p2.goto(url, wait_until="load"); p2.wait_for_function("window.__ok", timeout=60000); p2.wait_for_timeout(1200)
            HS = "(()=>{const h=document.getElementById('hand'),m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px\\)/.exec(h.style.transform),K=__g.X.Kit.K;return K&&K.hx!=null?[K.hx,K.hy]:h.classList.contains('on')&&m?[+m[1],+m[2]]:null})()"
            n = 0; t0 = time.time()
            while time.time() - t0 < 60 and not p2.evaluate("()=>__g.X.Q.done('sow')"):
                q = p2.evaluate("()=>" + HS)
                if q: p2.mouse.click(*q); n += 1; p2.wait_for_timeout(450)
                else: p2.wait_for_timeout(300)
            ok(f"손 그림만 따라 톡 {n}번에 첫 미션 '모종 심기'를 깸", p2.evaluate("()=>__g.X.Q.done('sow')")); c2.close()
        # 미션 목록·축하 창 단추가 폰 둘·태블릿·가로 화면에서 화면 안
        IN = "(q=>{const e=document.querySelector(q),r=e&&e.getBoundingClientRect();return !!r&&r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})"; sz = []
        for w, h in ((390, 844), (360, 640), (800, 1180), (844, 390)):
            c3 = b.new_context(viewport={"width": w, "height": h}); p3 = c3.new_page(); p3.on("pageerror", lambda e: errs.append(str(e)[:160])); p3.goto(url + "?t=1", wait_until="load"); p3.wait_for_function("window.__ok", timeout=60000); p3.wait_for_timeout(800)
            p3.evaluate("()=>__g.X.Q.open()"); p3.wait_for_timeout(400); a1 = p3.evaluate("()=>" + IN + "('.qx-l .x')&&" + IN + "('.qx-l .r.n em')")
            p3.evaluate("()=>{__g.X.Q.shut();__g.X.Q.party(1)}"); p3.wait_for_timeout(1900); a2 = p3.evaluate("()=>" + IN + "('.qx-c .ok')"); sz.append((w, h, a1, a2)); c3.close()
        ok("목록·축하 창 단추가 네 화면 크기에서 다 화면 안 " + str(sz), all(a and c for _, _, a, c in sz))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
