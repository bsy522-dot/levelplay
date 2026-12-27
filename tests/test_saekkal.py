"""색깔 공방 — 색 계산(물감·물들이기·빛·색 차이), 정답 자리가 고르게 섞이는지(수백 번), 화면에 칠해진 색 = 계산한 색(픽셀),
손 그림만 따라 여덟 놀이 끝까지, 미션 '하러 가기'와 선물, 하던 자리부터 이어 하기, 망가진 저장, 다섯 화면 크기를 본다.
물감 판(접시·한지)의 번짐·마름·붓 빠르기·닿는 넓이, 손가락이 24px 비껴 눌러도 뜻대로(95% 이상), 누른 뒤 그려지기까지 걸린 시간도 잰다.
실행: python tests/test_saekkal.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e 로 나눠 돌린다(한 번에 3분 안쪽)"""
import functools, http.server, io, json, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ROOT, "games/saekkal")
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
HAND = "(()=>{const h=document.getElementById('hand');if(!h.classList.contains('on'))return null;const m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/.exec(h.style.transform);if(!m)return null;return {x:+m[1],y:+m[2],up:h.classList.contains('up')}})()"
KEY = "saekkalHouse"; S0 = {"v": 1, "learn": 1, "talk": 0, "mute": 1, "lv": 1}
SAVE = 'localStorage.getItem("%s")||localStorage.setItem("%s",JSON.stringify(%%s))' % (KEY, KEY)
MSN = 'localStorage.getItem("msn_saekkal")||localStorage.setItem("msn_saekkal",JSON.stringify({v:1,d:%s,p:{},g:%s}))'
OPEN = "document.querySelector('#modal').classList.contains('on')"
ALL = ['mix', 'dye', 'light', 'name', 'odd', 'stroop', 'illu', 'order']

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
    from PIL import Image
    part = os.environ.get("PART", "a b c d e").split()
    if "a" in part:
        src = "".join(open(os.path.join(D, f), encoding="utf-8").read() for f in os.listdir(D) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
        ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))
        ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/saekkal.jpg")).size == (640, 400))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]); errs = []
        def page(w=390, h=844, q="t=1&save=1", init=""):
            c = b.new_context(viewport={"width": w, "height": h}, has_touch=True, device_scale_factor=1, service_workers="block"); g = c.new_page()
            g.on("pageerror", lambda e: errs.append(str(e)[:200])); g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
            if init: g.add_init_script(init)
            g.goto(base + "games/saekkal/index.html?" + q); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(700); return g
        def follow(g, sec, until):   # 손 그림이 '눌러요' 하고 내려앉을 때만 그 자리를 누른다
            t0 = time.time()
            while time.time() - t0 < sec:
                if g.evaluate(until): return time.time() - t0
                q = g.evaluate(HAND)
                if q and not q["up"]: g.touchscreen.tap(q["x"], q["y"]); g.wait_for_timeout(140)
                else: g.wait_for_timeout(40)
            return None
        def px(g, x, y):
            im = Image.open(io.BytesIO(g.screenshot(clip={"x": max(0, x - 1), "y": max(0, y - 1), "width": 3, "height": 3}))).convert("RGB"); return im.getpixel((1, 1))
        def same(c, h, tol=2): r = tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); return all(abs(a - b) <= tol for a, b in zip(c, r))
        def ctr(g, sel): r = g.evaluate("(s)=>{const e=document.querySelector(s).getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]}", sel); return r
        if "a" in part:
            g = page(init=SAVE % json.dumps(S0))
            # ---------- 색 계산 ----------
            r = g.evaluate("""async()=>{const C=await import('/games/saekkal/color.js'),n=h=>C.nearName(h).t,L=d=>C.clothLab(d);
              const sh=[[[50,2.6772,-79.7751],[50,0,-82.7485],2.0425],[[50,-1,2],[50,0,0],2.3669],[[50,2.5,0],[73,25,-18],27.1492],[[60.2574,-34.0099,36.2677],[60.4626,-34.1751,39.4387],1.2644]].map(([a,b,v])=>Math.abs(C.de00(a,b)-v)<1e-4);
              return {gy:n(C.mixHex({y:1,b:1})),ry:n(C.mixHex({r:1,y:1})),rw:n(C.mixHex({r:1,w:3})),dark:C.lab(C.linOfHex(C.mixHex({y:1,b:1})))[0]<Math.min(C.lab(C.linOfHex(C.PAINT.y.hex))[0],100),
                leuco:L({leuco:.3})[2], ox:L({jjok:.3})[2], deep:[.3,.9,1.5,2.4].map(v=>L({jjok:v})[0]), hong:[.4,.8,1.6,2.4].map(v=>L({hong:v})[0]), green:n(C.clothHex({chija:.9,jjok:.3})),
                w:C.lightHex(1,1,1), y:C.lightHex(1,1,0), c:C.lightHex(0,1,1), sh}}""")
            print("  ", r)
            ok("물감: 노랑+파랑=초록, 빨강+노랑=주황, 빨강+흰색=분홍", r["gy"] == "초록" and r["ry"] == "주황" and r["rw"] == "분홍")
            ok("쪽: 물에서 막 나오면 노르스름(b*>0), 공기를 만나면 파랑(b*<0)", r["leuco"] > 0 and r["ox"] < 0)
            ok("쪽·홍화: 여러 번 담글수록 진해진다", all(a > b for a, b in zip(r["deep"], r["deep"][1:])) and all(a > b for a, b in zip(r["hong"], r["hong"][1:])))
            ok("치자 위에 쪽 = 연두·초록 쪽", r["green"] in ("연두", "초록"))
            ok("빛: 셋 다 흰빛, 빨강+초록 노랑, 초록+파랑 청록", r["w"] == "#ffffff" and r["y"] == "#ffff00" and r["c"] == "#00ffff")
            ok("색 차이 CIEDE2000: Sharma 시험 자료 네 쌍 일치", all(r["sh"]))
            # ---------- 정답 자리 섞기: 수백 번 뽑아 자리마다 고르게 ----------
            r = g.evaluate("""async()=>{const Z=await import('/games/saekkal/quiz.js'),I=await import('/games/saekkal/illu.js'),M=await import('/games/saekkal/mix.js'),g=window.__g,o={};
              const tally=(n,f,N)=>{const c=Array(n).fill(0);for(let i=0;i<N;i++){const v=f();if(v>=0&&v<n)c[v]++}return c};
              for(const lv of [1,2,3]){let q=[];o['name'+lv]=tally(6,()=>{if(!q.length)q=Z.nameTask(lv,5);const t=q.pop();return t.set.indexOf(t.ans)},1200)}
              let rep=0;for(let i=0;i<200;i++){const L=Z.nameTask(2,5);for(let j=1;j<5;j++)if(L[j].ans==L[j-1].ans)rep++}o.rep=rep;
              let q=[];o.odd=tally(9,()=>{if(!q.length)q=Z.oddTask(1,6);return q.pop().pos},1800);
              q=[];o.odd5=tally(25,()=>{if(!q.length)q=Z.oddTask(3,10);return q.pop().pos},2500);
              q=[];o.code=tally(6,()=>{if(!q.length)q=Z.codeTask(3,6);const t=q.pop();return t.ans},1800);
              q=[];o.stroop=tally(4,()=>{if(!q.length)q=Z.stroopTask(2,12);const t=q.pop();return t.opt.indexOf(t.c)},1200);
              o.illu=tally(3,()=>{const t=I.task(0);return t.opt.indexOf(t.lean)},900); o.illu2=tally(3,()=>{const t=I.task(2);return t.opt.indexOf(t.lean)},900);
              o.light=tally(3,()=>{const t=g.tasksOf('light',1)[0];return [[1,1,0],[0,1,1],[1,0,1]].findIndex(w=>w.join()==t.want.join())},900);
              o.mix=tally(3,()=>{const t=M.task(1);return t.p.indexOf(Object.keys(t.r)[0])},900);
              return o}""")
            def even(c): e = sum(c) / len(c); return all(abs(v - e) <= 4.5 * e ** .5 for v in c)
            for k in ["name1", "name2", "name3", "code", "odd", "odd5", "stroop", "illu", "illu2", "light", "mix"]: ok(f"정답 자리 고르게 섞임: {k} {r[k]}", even(r[k]))
            ok("색 이름: 같은 색을 연달아 묻지 않는다", r["rep"] == 0)
            r = g.evaluate("""async()=>{const Z=await import('/games/saekkal/quiz.js'),C=await import('/games/saekkal/color.js');let w=0,n=0;for(let i=0;i<40;i++)for(const t of Z.oddTask(3,10)){n++;if(Math.abs(C.deHex(t.base,t.odd)-t.de)>.02||t.base==t.odd)w++}return [w,n]}""")
            ok(f"숨은 색: 다른 천은 정해 둔 색 차이 그대로 ({r[1]}개 중 어긋남 {r[0]})", r[0] == 0)
            r = g.evaluate("""async()=>{const Z=await import('/games/saekkal/quiz.js'),C=await import('/games/saekkal/color.js');const P=Z.PAL.filter(p=>!p.old);let mn=99,pr='';for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=C.deHex(P[i].h,P[j].h);if(d<mn){mn=d;pr=P[i].t+'-'+P[j].t}}
              let kin=0,sh=0,n=0,nk=0;for(let i=0;i<300;i++)for(const t of Z.nameTask(2,5)){n++;const a=Z.PAL[t.ans],f=a.b||a.t;if(a.b)sh++;if(P.filter(p=>(p.b||p.t)==f).length<2)continue;nk++;if(t.set.filter(k=>(Z.PAL[k].b||Z.PAL[k].t)==f).length>=2)kin++}
              let bad=[],m=0;for(let i=0;i<150;i++)for(const t of Z.codeTask(3,6)){m++;if(t.set.length!=6||new Set(t.set).size!=6)bad.push('six');if(t.k=='hue'){const hd=h=>{const d=Math.abs(Z.hueOf(h)-t.H)%360;return Math.min(d,360-d)};if(hd(t.set[t.ans])>4||t.set.some((h,k)=>k!=t.ans&&hd(h)<18))bad.push('hue '+t.H)}else if(t.set[t.ans]!=t.v)bad.push('hex');for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)if(C.deHex(t.set[a],t.set[b])<9)bad.push('near')}
              return {n25:C.SHADES.length,mn,pr,kin,n,nk,sh,bad:bad.slice(0,4),nb:bad.length,m}}""")
            print("  ", r); ok(f"색 이름: 진한·연한 이름 {r['n25']}가지, 가장 비슷한 두 이름도 색 차이 {r['mn']:.1f}({r['pr']})", r["n25"] == 25 and r["mn"] >= 7)
            ok(f"색 이름(처음): 진한·연한 이름을 묻는 문제 {r['sh']}/{r['n']}, 집안이 있는 색(하양·검정·남색 빼고)은 같은 집안 천을 함께 건다 {r['kin']}/{r['nk']}", r["kin"] == r["nk"] and r["nk"] > r["n"] * .8 and .4 < r["sh"] / r["n"] < .7)
            ok(f"색 값 맞히기: #코드·색상 각도 문제 {r['m']}개가 다 맞고(정답 각도 ±4°, 다른 천은 18° 넘게 떨어짐) 천끼리 구별된다 {r['bad']}", r["nb"] == 0 and r["m"] >= 850)
            # ---------- 화면 색 = 계산한 색 ----------
            g.evaluate("""()=>{const g=window.__g;g.begin('mix',1,{T:[{e:'mix',r:{y:1,b:1},p:['r','y','b'],hex:g.mixHex({y:1,b:1})}]})}"""); g.wait_for_timeout(600)
            g.evaluate("()=>window.__g.camJump()"); g.locator('[data-k="y"]').tap(force=True); g.wait_for_timeout(250); g.locator('[data-k="b"]').tap(force=True); g.wait_for_timeout(1300)
            ev0 = g.evaluate("()=>window.__g.Y.pan.even()"); dc = g.evaluate("()=>{const g=window.__g,s=g.toScreen(g.Y.dish.getWorldPosition(g.V()));return [s.x,s.y]}"); g.touchscreen.tap(*dc); g.wait_for_timeout(2600)
            mx = g.evaluate("()=>[window.__g.E.snap().mx,window.__g.Y.pan.even()]")
            PEAK = "()=>{const g=window.__g,P=g.Y.pan;let bi=0,bv=-1;for(let i=0;i<P.n;i++){let t=0;for(let k=0;k<7;k++)t+=P.wet[i*7+k]+P.dry[i*7+k];if(P.m[i]&&t>bv){bv=t;bi=i}}const u=(bi%P.w+.5)/P.w,v=((bi/P.w|0)+.5)/P.h,s=g.toScreen(g.Y.dish.localToWorld(g.V((u-.5)*.41,0,-(v-.5)*.41)));return [s.x,s.y,bv]}"
            want = g.evaluate("()=>window.__g.mixHex({y:1,b:1})"); t = ctr(g, ".cmp i.sw"); m = ctr(g, "#sM"); dp = g.evaluate(PEAK)
            a, c, d = px(g, *t), px(g, *m), px(g, dp[0], dp[1]); print("  ", want, a, c, d, "섞기 전·후", round(ev0, 3), mx)
            ok(f"물감: 따로 떨어진 두 방울(고른 정도 {ev0:.2f}) → 접시를 톡 누르면 붓이 저어 다 섞임 {mx}", ev0 < .6 and mx[0] == 1 and mx[1] > .99)
            ok("물감: 보기 색 조각 = 계산한 색", same(a, want)); ok("물감: 내 색 조각 = 계산한 색", same(c, want)); ok("물감: 3D 접시에 고인 색 = 계산한 색(빛·그림자 영향 없음)", same(d, want))
            r = g.evaluate("""()=>{const g=window.__g,P=g.Y.pan,K=['w','y','r','b','k','m','c'],o=[],b=new Uint8Array(4);for(const d of [{y:1,b:1},{r:1,w:3},{m:2,c:1,k:1},{y:3,m:1},{b:1,w:2,k:1},{c:1}]){P.clear();let t=0;for(const k in d)t+=d[k];for(let i=0;i<P.n;i++)if(P.m[i])for(const k in d)P.wet[i*7+K.indexOf(k)]=d[k]/t*2;P.dirty=1;P.draw();g.ren.readRenderTargetPixels(P.rt,32,32,1,1,b);const h=g.mixHex(d),q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));o.push(Math.max(...q.map((v,i)=>Math.abs(v-b[i]))))}P.clear();return o}""")
            ok(f"물감 판: 그래픽카드가 칸마다 낸 색 = color.js 식(빛 31칸 쿠벨카-뭉크) — 여섯 가지 섞음 최대 차이 {r}", max(r) <= 1)
            g.evaluate("""()=>{const g=window.__g,L=g.ENG.light;g.begin('light',1,{T:[L.task(1,{w:[0,1,1]})]})}"""); g.wait_for_timeout(1600)
            g.locator('[data-a="t"][data-i="0"]').tap(force=True); g.wait_for_timeout(150); g.locator('[data-a="t"][data-i="1"]').tap(force=True); g.wait_for_timeout(900)
            r = g.evaluate("""()=>{const g=window.__g,Y=g.Y,o=[];const cv=Y.wall.material.map.image,x=cv.getContext('2d');for(const [u,v] of [[256,122],[160,110],[256,240],[60,40]]){const s=Y.vennAt([u,v]),d=x.getImageData(u,v,1,1).data;o.push([s.x,s.y,'#'+[d[0],d[1],d[2]].map(c=>c.toString(16).padStart(2,'0')).join('')])}return o}""")
            okw = all(same(px(g, x, y), h) for x, y, h in r); print("  ", r, [px(g, x, y) for x, y, _ in r])
            ok("빛: 벽에 비친 빛 = 계산한 빛(겹친 곳 노랑, 방의 희미한 빛까지 넣어 계산)", okw and r[0][2][:5] == "#ffff" and int(r[0][2][5:], 16) < 48); ok("빛: 지금 빛 조각 = #ffff00", same(px(g, *ctr(g, "#sM")), "#ffff00"))
            g.evaluate("""()=>{const g=window.__g,T={e:'dye',t:'x',r:{chija:3},o:['chija'],hex:g.clothHex({chija:.9})};g.SV.cur={id:'dye',lv:1,i:0,T:[T],R:[],st:{c:{chija:.6},k:{chija:2},v:1},mem:{}};g.resume()}"""); g.wait_for_function("()=>window.__g.cur&&window.__g.cur.id=='dye'&&!!document.querySelector('#area .vats #vk0')", timeout=15000); g.wait_for_timeout(600)
            ok("물들이기: 내 천 조각 = 계산한 천 색", same(px(g, *ctr(g, "#sM")), g.evaluate("()=>window.__g.clothHex({chija:.6})")))
            g.evaluate("()=>window.__g.begin('odd',3)"); g.wait_for_timeout(1400); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(400); r = g.evaluate("()=>{const g=window.__g,t=g.cur.T[0],a=g.Y.quiltAt(t.pos),b=g.Y.quiltAt((t.pos+7)%25);return [t.base,t.odd,[a.x,a.y],[b.x,b.y],g.Y.QUILT.n]}")
            ok(f"숨은 색: 조각보 5x5 조각 색 = 계산한 색(빛·그림자 영향 없음) {px(g, *r[2])} {px(g, *r[3])}", r[4] == 5 and same(px(g, *r[2]), r[1]) and same(px(g, *r[3]), r[0]))
            for k in range(3):
                g.evaluate(f"()=>{{const g=window.__g;g.begin('illu',1,{{T:[g.ENG.illu.task({k})]}})}}"); g.wait_for_timeout(900); s = g.evaluate("()=>window.__g.ENG.illu.spotsAt()"); c1, c2 = px(g, *s[0]), px(g, *s[1]); h = g.evaluate(f"()=>'{['#7f7f7f', '#9b948a', '#787878'][k]}'")
                ok(f"눈속임 {k + 1}: 두 네모는 화면에서도 똑같은 색 {c1} {c2}", same(c1, h) and same(c2, h))
            # 색 구분 도움: 무늬와 이름표
            g.evaluate("()=>{const g=window.__g;g.SV.cvd=1;g.begin('name',1)}"); g.wait_for_timeout(900); r = g.evaluate("()=>[window.__g.Y.rack.filter(m=>m.material.uniforms.pk.value>0).length,!!document.querySelector('.ask i.pt em')]")
            g.evaluate("()=>{const g=window.__g;g.begin('mix',1,{T:[{e:'mix',r:{y:1,b:1},p:['r','y','b'],hex:g.mixHex({y:1,b:1})}]})}"); g.wait_for_timeout(600); r2 = g.evaluate("()=>!!document.querySelector('.cmp i.sw em')&&getComputedStyle(document.querySelector('.cmp i.sw')).backgroundImage.includes('svg')")
            print("  ", r, r2); ok(f"색 구분 도움: 건조대 천 무늬 {r[0]}개·이름표·색 조각 무늬", r[0] >= 4 and r[1] and r2); g.evaluate("()=>{window.__g.SV.cvd=0}"); g.context.close()
        if "b" in part:
            g = page(q="t=1&who", init=""); ok("처음 열면 '누가 하나요?'(어린이·처음·어른)", g.evaluate("()=>document.querySelector('#modal').classList.contains('on')&&document.querySelector('#modal').innerText.includes('누가 하나요')&&document.querySelectorAll('#modal [data-a=w]').length==3"))
            follow(g, 8, "!!window.__g.SV.who"); ok("손 그림을 따라 누르면 어린이 수준으로", g.evaluate("()=>window.__g.SV.lv") == 1)
            ok("처음엔 '첫 판 배우기'", g.locator("#items .w b").inner_text() == "첫 판 배우기"); T = {}
            for pid in ALL:
                t = follow(g, 75, f"!!window.__g.SV.best['{pid}1']&&!window.__g.cur"); T[pid] = t and round(t, 1); ok(f"손 그림만 따라 {pid} 끝까지 ({T[pid]}초, 60초 안)", t is not None and t <= 60)
                if t is None: break
            print("  ", T, g.evaluate("()=>JSON.stringify(window.__g.SV.best)"))
            follow(g, 6, "!document.querySelector('.qx-c.on')"); g.wait_for_function(OPEN, timeout=6000); ok(f"끝나면 다음 할 일을 권하는 큰 단추({g.locator('#modal .go b').inner_text()})", "다시" in g.locator("#modal .row2").inner_text() and g.locator("#modal .go").count() == 1)
            cn = g.evaluate("()=>{const e=document.querySelector('#modal .can');return e?e.innerText:''}"); ok(f"끝나면 '이제 할 수 있어요' 한 줄({cn!r})", "이제 할 수 있어요" in cn and len(cn) > 15)
            k = g.evaluate("()=>window.__g.MQ.k"); ok(f"손 그림만으로 미션 {k}개", k >= 8); ok("첫걸음 선물: 마당에 색동 깃발", g.evaluate("()=>!!window.__g.MQ.has(0)"))
            follow(g, 6, "!document.querySelector('.qx-c.on')"); g.evaluate("()=>window.__g.home()"); g.wait_for_timeout(500); ok("색동 깃발이 마당에 걸려 있다", g.evaluate("()=>window.__g.Y.bunting.visible"))
            g.context.close()
        if "c" in part:
            d0 = {i: "2026-12-27" for i in ["mix1", "dye1", "light1", "name", "light2", "stroop", "illu", "order"]}
            g = page(init=(SAVE % json.dumps({**S0, "best": {i + "1": 2 for i in ALL}})) + ";" + MSN % (json.dumps(d0), '{"0":1}'))
            for mid in ["mix2", "odd", "hong"]:
                g.evaluate("()=>window.__g.home()"); g.wait_for_timeout(300); g.evaluate("()=>window.__g.MQ.open()"); g.wait_for_timeout(300); g.locator(f'.qx-l [data-q="{mid}"]').tap(force=True); g.wait_for_timeout(400)
                st = g.evaluate("()=>[window.__g.mode,window.__g.cur&&window.__g.cur.id,window.__g.cur&&window.__g.cur.lv]"); t = follow(g, 80, f"window.__g.MQ.done('{mid}')"); ok(f"미션 '{mid}' 하러 가기 → 손 그림만으로 깸 ({t and round(t, 1)}초) {st}", t is not None)
                if t is None: print("   ", g.evaluate("()=>JSON.stringify({m:window.__g.mode,c:window.__g.cur&&{id:window.__g.cur.id,lv:window.__g.cur.lv,i:window.__g.cur.i,T:window.__g.cur.T.map(t=>t.t||t.k),mem:window.__g.cur.mem},best:window.__g.SV.best,open:document.querySelector('#modal').innerText.slice(0,80),q:!!document.querySelector('.qx-c.on'),how:document.querySelector('#how').innerText})"))
                if mid == "odd": follow(g, 8, "!document.querySelector('.qx-c.on')"); ok("솜씨 선물: 창가 무지개", g.evaluate("()=>!!window.__g.MQ.has(1)&&window.__g.Y.prism.visible"))
            follow(g, 8, "!document.querySelector('.qx-c.on')"); g.evaluate("()=>window.__g.home()"); g.wait_for_timeout(500)
            ok("큰 도전 선물: 한복 입은 손님이 마당에", g.evaluate("()=>!!window.__g.MQ.has(2)&&window.__g.Y.guest.G.visible"))
            ok("미션 열한 개 모두", g.evaluate("()=>window.__g.MQ.k") == 11 and g.evaluate("()=>window.__g.MQ.n") == 11)
            # 색 값 맞히기(어른): 손 그림만 따라 끝까지(어른은 손 그림이 늦게 나와 기다림을 줄여 본다)
            g.evaluate("()=>window.__g.begin('code',3)"); t = follow(g, 70, "(window.__g.idle=Math.max(window.__g.idle,12),false)||!!window.__g.SV.best['code3']&&!window.__g.cur"); ok(f"색 값 맞히기(어른 놀이)를 손 그림만으로 끝까지 ({t and round(t, 1)}초)", t is not None)
            follow(g, 6, "!document.querySelector('.qx-c.on')"); g.evaluate("()=>window.__g.home()"); g.wait_for_timeout(300)
            # 보기 → 천천히 같이 → 혼자: 옅은 붓 길을 손가락으로 따라가면 표가 나아가고, 벗어나도 벌점 없이 그대로
            g.evaluate("()=>{const g=window.__g;g.SV.gs={};g.begin('mix',2,{T:[{e:'mix',r:{y:1,b:1},p:['w','y','r','b','k'],hex:g.mixHex({y:1,b:1})}]})}"); g.wait_for_timeout(800); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(300)
            g.locator('[data-k="y"]').tap(force=True); g.wait_for_timeout(250); g.locator('[data-k="b"]').tap(force=True); g.wait_for_timeout(1200)
            GP = "(k)=>{const g=window.__g,s=g.ENG.mix.guideState();if(!s)return null;const P=s.P,o=[];for(let i=0;i<=k;i++){const [u,v]=P[Math.round(i/k*(P.length-1)*.45)];const q=g.toScreen(g.Y.dish.localToWorld(g.V((u-.5)*.41,0,-(v-.5)*.41)));o.push([q.x,q.y])}return o}"
            pts = g.evaluate(GP, 40); s0 = g.evaluate("()=>window.__g.ENG.mix.guideState()&&window.__g.ENG.mix.guideState().i"); hw0 = g.evaluate("()=>document.getElementById('hw').textContent")
            sm = -1
            if pts:
                g.mouse.move(*pts[0]); g.mouse.down()
                for k, q in enumerate(pts[1:]):
                    g.mouse.move(*q, steps=3); g.wait_for_timeout(30)
                    if k == 18: sm = g.evaluate("()=>{const s=window.__g.ENG.mix.guideState();return s?s.i:-1}")
                g.mouse.up(); g.wait_for_timeout(300)
            s1 = g.evaluate("()=>{const s=window.__g.ENG.mix.guideState();return s?s.i:-1}"); mx1 = g.evaluate("()=>window.__g.E.snap().mx")
            dc = g.evaluate("()=>{const g=window.__g,s=g.toScreen(g.Y.dish.getWorldPosition(g.V()));return [s.x,s.y]}"); g.mouse.move(dc[0] - 60, dc[1] - 50); g.mouse.down(); g.mouse.move(dc[0] - 40, dc[1] - 60, steps=8); g.mouse.up(); g.wait_for_timeout(200)
            s2 = g.evaluate("()=>{const s=window.__g.ENG.mix.guideState();return s?s.i:-1}"); print("   붓 길", hw0, s0, sm, s1, s2, mx1, len(pts or []))
            ok(f"천천히 같이: 처음 수준 첫 젓기에 옅은 붓 길({hw0!r}) — 따라가면 표가 나아간다({s0} → 중간 {sm} → {s1})", bool(pts) and "옅은 길" in hw0 and sm > s0 + 20)
            ok(f"천천히 같이: 길을 벗어나도 벌점 없이 표가 그 자리({s1} → {s2})", s2 == s1 or mx1 == 1)
            for k in range(14):
                if g.evaluate("()=>window.__g.E.snap().mx"): break
                pts = g.evaluate(GP, 40)
                if not pts: break
                g.mouse.move(*pts[0]); g.mouse.down()
                for q in pts[1:]: g.mouse.move(*q, steps=2); g.wait_for_timeout(20)
                g.mouse.up(); g.wait_for_timeout(250)
            r = g.evaluate("()=>[window.__g.E.snap().mx,JSON.stringify(window.__g.SV.gs)]"); ok(f"손가락으로 길을 따라 저어 다 섞으면 '같이' 한 번으로 센다 {r}", r[0] == 1 and '"stir":1' in r[1])
            g.evaluate("()=>{const g=window.__g;g.SV.gs={stir:2,paint:2};g.begin('mix',2,{T:[{e:'mix',r:{y:1,b:1},p:['w','y','r','b','k'],hex:g.mixHex({y:1,b:1})}]})}"); g.wait_for_timeout(700)
            g.locator('[data-k="y"]').tap(force=True); g.wait_for_timeout(250); g.locator('[data-k="b"]').tap(force=True); g.wait_for_timeout(900)
            ok("혼자: 두 번 해낸 뒤에는 길 없이", g.evaluate("()=>!window.__g.ENG.mix.guideState()"))
            g.evaluate("()=>{const g=window.__g;g.begin('mix',1,{T:[{e:'mix',r:{y:1,b:1},p:['r','y','b'],hex:g.mixHex({y:1,b:1})}]})}"); g.wait_for_timeout(700); g.locator('[data-k="y"]').tap(force=True); g.wait_for_timeout(250); g.locator('[data-k="b"]').tap(force=True); g.wait_for_timeout(900)
            ok("어린이 수준은 늘 길이 보인다", g.evaluate("()=>!!window.__g.ENG.mix.guideState()"))
            # 한 줄 설명 + 물음표
            g.locator("#qm").tap(force=True); g.wait_for_timeout(400); r = g.evaluate("()=>[document.querySelector('#modal').classList.contains('on'),document.querySelector('#modal').innerText]"); ok(f"물음표를 누르면 나머지 설명({r[1][:40]!r}…)", r[0] and "옅은 길" in r[1] and "할 수 있어요" in r[1])
            g.evaluate("()=>window.__g.home()"); g.wait_for_timeout(300)
            # 주문 한복: 다 만들면 손님이 내 색 그대로 입는다
            g.evaluate("()=>window.__g.begin('order',1)"); t = follow(g, 70, "!!window.__g.SV.coat&&!window.__g.cur&&" + OPEN); c = g.evaluate("()=>window.__g.SV.coat")
            ok(f"주문 한복을 손 그림만으로 ({t and round(t, 1)}초) 손님이 {c} 를 입었다", t is not None and len(c) == 3)
            r = g.evaluate("async()=>{const d=await import('/games/munmyeong/doll.js');await d.peopleReady();const G=window.__g,P=G.Y.guest;return [P.G.visible,P.kind,P.worn().map(m=>'#'+m.material.color.getHexString())]}")
            ok(f"새 사람 한복: 손님({r[1]}) 저고리·치마·고름이 물들인 색 그대로 {r[2][:5]}", bool(c) and r[0] and all(x.lower() in r[2] for x in c))
            g.context.close()
        if "d" in part:
            g = page(init=SAVE % json.dumps(S0))
            g.evaluate("()=>window.__g.begin('mix',1)"); follow(g, 25, "window.__g.cur&&window.__g.cur.i>=1&&!window.__g.lock"); g.wait_for_timeout(300)
            q = g.evaluate("()=>{const g=window.__g,t=g.cur.T[1];g.E.want().click();return t.hex}"); g.wait_for_timeout(900); c = g.evaluate("()=>JSON.stringify(window.__g.SV.cur.st)")
            g.reload(); g.wait_for_function("window.__ok"); g.wait_for_timeout(700); t = g.locator("#items .w").inner_text().replace("\n", " "); ok(f"나갔다 와도 하던 자리부터({t!r})", "이어서 하기" in t and "2번째" in t)
            g.locator("#items .w").tap(force=True); g.wait_for_timeout(1200); r = g.evaluate("()=>[window.__g.cur.i,window.__g.cur.T[1].hex,JSON.stringify(window.__g.E.snap())]"); ok(f"같은 문제, 떨어뜨린 물감 그대로 {c}", r[0] == 1 and r[1] == q and r[2] == c)
            g.evaluate("()=>window.__g.begin('dye',1,{k:'sky'})"); g.wait_for_timeout(900); follow(g, 20, "window.__g.cur&&window.__g.cur.st&&window.__g.cur.st.k&&window.__g.cur.st.k.jjok>=1"); g.wait_for_timeout(3800); c = g.evaluate("()=>JSON.stringify(window.__g.E.snap())")
            g.reload(); g.wait_for_function("window.__ok"); g.wait_for_timeout(600); g.locator("#items .w").tap(force=True); g.wait_for_timeout(1200); ok(f"물들이던 천도 그대로 {c}", g.evaluate("()=>JSON.stringify(window.__g.E.snap())") == c); g.context.close()
            for bad in ('"x"', "[1,2]", '{"v":1,"best":[3],"cur":{"id":7},"lv":"a","coat":["#zzz"]}', '{"v":1,"cur":{"id":"mix","i":9,"T":[{"e":"zz"}]}}', '{"v":1,"cur":{"id":"dye","i":0,"T":[{"e":"dye","t":"x"}],"st":{"c":{"jjok":"a"},"k":5,"v":9}}}', '{"v":1,"cur":{"id":"name","i":0,"T":[{"e":"name","ans":99}]},"seen":7}'):
                g = page(init="localStorage.setItem('%s'," % KEY + json.dumps(bad) + ")"); g.locator("#items .w").tap(force=True); g.wait_for_timeout(1300); ok(f"망가진 저장도 열린다 {bad[:40]}", g.evaluate("()=>!!window.__ok&&['home','play'].includes(window.__g.mode)")); g.context.close()
            CHK = """()=>{const o=[];for(const e of document.querySelectorAll('button,#how,#nm,.cmp,.word,.ill canvas,.grid')){const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||s.visibility=='hidden'||e.closest('.off')||e.closest('.qx-l:not(.on)'))continue;if(s.display=='none')continue;let q=e.parentElement,sc=0;while(q){const t=getComputedStyle(q);if((t.overflowY=='auto'||t.overflowY=='scroll')&&q.scrollHeight>q.clientHeight+2){sc=1;break}q=q.parentElement}if(sc)continue;if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)o.push((e.innerText||e.id||e.className).slice(0,12)+' '+Math.round(r.left)+','+Math.round(r.bottom));if(e.tagName=='BUTTON'&&e.scrollWidth>e.clientWidth+2&&!e.closest('.qx'))o.push('넘침 '+(e.innerText||e.id).slice(0,14))}return o}"""
            VIEW = "()=>{const p=document.querySelector('#pan'),r=p.getBoundingClientRect();return Math.max(innerHeight-(r.width>=innerWidth-2?p.offsetHeight:0),0)*(r.width<innerWidth-2?innerWidth-r.width:innerWidth)/(innerWidth*innerHeight)}"
            for w, h in ((360, 640), (390, 844), (844, 390), (820, 1180), (1366, 768)):
                g = page(w, h, init=SAVE % json.dumps(S0)); bad = []; vw = []
                bad += g.evaluate(CHK)
                for pid, lv in (("mix", 3), ("dye", 2), ("light", 3), ("name", 3), ("code", 3), ("odd", 3), ("stroop", 3), ("illu", 1), ("order", 2)):
                    g.evaluate(f"()=>window.__g.begin('{pid}',{lv},{{k:'dahong'}})"); g.wait_for_timeout(1300 if pid == "light" else 700); o = g.evaluate(CHK); bad += [pid + ':' + x for x in o]; vw.append(round(g.evaluate(VIEW), 2))
                    hw = g.evaluate("()=>{const e=document.getElementById('how');return [document.getElementById('hw').textContent,e.scrollWidth>e.clientWidth+1,e.offsetHeight]}")
                    if len(hw[0]) > 22 or hw[1] or hw[2] > 44: bad.append(f"{pid} 설명이 한 줄을 넘음 {hw}")
                g.evaluate("()=>{const g=window.__g;g.begin('illu',1);for(let i=0;i<3;i++)setTimeout(()=>g.K.finish({s:3},0),300*i+50)}"); g.wait_for_timeout(1500); bad += ['결과:' + x for x in g.evaluate(CHK)]
                g.evaluate("()=>{window.__g.home();window.__g.ready('order')}"); g.wait_for_timeout(300); bad += ['준비:' + x for x in g.evaluate(CHK)]
                g.evaluate("()=>{window.__g.home();window.__g.settings()}"); g.wait_for_timeout(200); bad += ['설정:' + x for x in g.evaluate(CHK)]
                g.evaluate("()=>{window.__g.home();window.__g.list()}"); g.wait_for_timeout(200); bad += ['목록:' + x for x in g.evaluate(CHK)]
                g.evaluate("()=>{window.__g.home();window.__g.MQ.open()}"); g.wait_for_timeout(300); bad += ['미션:' + x for x in g.evaluate(CHK)]
                print("  ", w, h, vw, bad[:6]); ok(f"화면 {w}x{h} 안에 다 들어오고, 아래 판 설명은 한 줄, 3D 장면이 화면의 60% 이상", not bad and min(vw) >= .6); g.context.close()
        if "e" in part:
            g = page(init=SAVE % json.dumps(S0))
            # ---------- 물감 판이 하는 일(번짐·마름·가장자리 짙어짐·붓 빠르기·닿는 넓이·마른 붓) ----------
            r = g.evaluate("""async()=>{const M=await import('/games/saekkal/paint.js'),mk=()=>M.Surf({w:128,h:80,paper:1,seed:5}),amt=(S,x0,x1,y0,y1)=>{let a=0,c=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*S.w+x;let t=0;for(let k=0;k<7;k++)t+=S.wet[i*7+k]+S.dry[i*7+k];a+=t;n++;if(t>.15)c++}return [a,c/n]};
              const st=(S,v,r,L,c=1)=>{for(let i=0;i<60;i++)S.brush(10+i*1.6,40,11.6+i*1.6,40,r,c,v,L)};
              const A=mk(),B=mk(),C=mk(),D=mk(),E=mk();st(A,15,6,M.load({b:1}));st(B,150,6,M.load({b:1}));st(C,15,12,M.load({b:1}));st(D,15,6,M.load({b:1}),.45);
              const a=amt(A,10,110,30,51),b=amt(B,10,110,30,51),c=amt(C,10,110,26,55),d=amt(D,10,110,30,51);
              const w0=amt(A,0,128,0,80)[1];for(let i=0;i<40;i++)A.step(.05);const w1=amt(A,0,128,0,80)[1],wet1=A.wetNow();for(let i=0;i<600;i++)A.step(.05);
              let mid=0,edge=0;for(let x=30;x<90;x++){const col=[];for(let y=25;y<56;y++){const i=y*128+x;let t=0;for(let k=0;k<7;k++)t+=A.dry[i*7+k];col.push(t)}const nz=col.map((v,i)=>[v,i]).filter(q=>q[0]>.05);if(nz.length<4)continue;mid+=col[(nz[0][1]+nz[nz.length-1][1])>>1];edge+=Math.max(col[nz[0][1]],col[nz[0][1]+1],col[nz[nz.length-1][1]],col[nz[nz.length-1][1]-1])}
              E.drop('b',64,40,6,40,.9);const e0=amt(E,0,128,0,80)[1];for(let i=0;i<60;i++)E.step(.05);const e1=amt(E,0,128,0,80)[1];
              return {slow:a,fast:b,wide:c,soft:d,spread:[w0,w1,e0,e1],wet1,dryAll:!A.wetNow(),mid,edge}}""")
            print("  ", r)
            ok(f"붓: 천천히 = 물감 많이, 빠르게 = 적게({r['slow'][0]:.0f} > {r['fast'][0]:.0f})", r["slow"][0] > r["fast"][0] * 1.4)
            ok(f"붓: 빠르게 스치면 종이 결 꼭대기에만 묻어 갈라진 붓자국(덮인 몫 {r['slow'][1]:.2f} > {r['fast'][1]:.2f})", r["slow"][1] > r["fast"][1] + .1)
            ok(f"붓: 넓게 누르면 굵게({r['wide'][1] * 29:.1f}칸 > {r['slow'][1] * 21:.1f}칸 폭)", r["wide"][1] * 29 > r["slow"][1] * 21 * 1.3)
            ok(f"붓: 살짝 대면 옅게({r['soft'][0]:.0f} < {r['slow'][0]:.0f})", r["soft"][0] < r["slow"][0] * .8)
            ok(f"종이: 젖은 물감이 번져 퍼진다(덮인 몫 {r['spread'][2]:.3f} → {r['spread'][3]:.3f})", r["spread"][3] > r["spread"][2] * 1.15)
            ok("종이: 시간이 지나면 다 마른다", r["wet1"] and r["dryAll"])
            ok(f"종이: 마르며 가장자리가 짙어진다(가장자리 {r['edge']:.1f} > 가운데 {r['mid']:.1f})", r["edge"] > r["mid"] * 1.1)
            # ---------- 손가락 두께: 놀이 중 누르는 곳 크기, 24px 비껴 눌러도 뜻대로 ----------
            OFF = """(sel)=>{const B=[...document.querySelectorAll(sel)].filter(b=>b.getBoundingClientRect().width);let ok=0,n=0,mn=1e9;for(const b of B){const r=b.getBoundingClientRect();mn=Math.min(mn,r.height,r.width);for(let k=0;k<48;k++){const a=k/48*6.2832,x=r.left+r.width/2+Math.cos(a)*24,y=r.top+r.height/2+Math.sin(a)*24;n++;let e=document.elementFromPoint(x,y),q=e&&e.closest('button');if(!q&&e&&e.closest('.grid')){let bd=1e9;for(const c of e.closest('.grid').children){const s=c.getBoundingClientRect(),d=Math.hypot(x-s.left-s.width/2,y-s.top-s.height/2);if(d<bd){bd=d;q=c}}}if(q===b)ok++}}return [ok,n,Math.round(mn),B.length]}"""
            RACK = """()=>{const g=window.__g,T=g.T,ray=new T.Raycaster();let ok=0,n=0;g.Y.rack.forEach((m,i)=>{const c=g.Y.rackAt(i);for(let k=0;k<24;k++){const a=k/24*6.2832,x=c.x+Math.cos(a)*24,y=c.y+Math.sin(a)*24;ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,-y/innerHeight*2+1),g.cam);const h=ray.intersectObjects(g.Y.rack,false)[0];let j=h?h.object.userData.i:-1;if(j<0){let bd=70;g.Y.rack.forEach((q,ii)=>{const p=g.Y.rackAt(ii),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;j=ii}})}n++;if(j==i)ok++}});return [ok,n]}"""
            for w, h, need in ((390, 844, 64), (844, 390, 64), (820, 1180, 80)):
                if (w, h) != (390, 844): g.context.close(); g = page(w, h, init=SAVE % json.dumps(S0))
                res = []
                for pid, lv, sel in (("mix", 2, ".paints button"), ("dye", 2, ".vats button"), ("light", 1, ".torch button"), ("stroop", 2, ".opts button"), ("illu", 1, ".opts button")):
                    g.evaluate(f"()=>window.__g.begin('{pid}',{lv})"); g.wait_for_timeout(1300 if pid == "light" else 600); q = g.evaluate(OFF, sel); res.append((pid, q))
                g.evaluate("()=>window.__g.begin('odd',3)"); g.wait_for_timeout(900); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(300)
                res.append(("odd", g.evaluate("()=>{const Y=window.__g.Y,n=Y.QUILT.n;let ok=0,m=0;for(let i=0;i<n*n;i++){const c=Y.quiltAt(i);for(let k=0;k<24;k++){const a=k/24*6.2832;m++;if(Y.quiltPick(c.x+Math.cos(a)*24,c.y+Math.sin(a)*24)==i)ok++}}return [ok,m,Math.round(Y.quiltCell()),n*n]}")))
                g.evaluate("()=>window.__g.begin('name',1)"); g.wait_for_timeout(2200); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(200); rq = g.evaluate(RACK)
                g.evaluate("()=>window.__g.begin('mix',1)"); g.wait_for_timeout(300); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(200); dr = g.evaluate("()=>{const g=window.__g,p=g.Y.dish.getWorldPosition(g.V()),a=g.toScreen(p.clone()),b=g.toScreen(p.clone().add(g.V(.2,0,0))),c=g.toScreen(p.clone().add(g.V(0,0,.2)));return [Math.round(b.x-a.x),Math.round(c.y-a.y)]}")
                print("  ", w, h, res, "건조대", rq, "접시 반지름", dr)
                small = [(p, q[2]) for p, q in res if q[2] < need and not (p == "odd" and w > h)]
                rate = [(p, q[0] / max(1, q[1])) for p, q in res]
                ok(f"{w}x{h}: 놀이 중 누르는 곳 {need}px 이상 {small or '모두'}", not small)
                ok(f"{w}x{h}: 손가락이 24px 비껴 눌러도 뜻대로 95% 이상 {[(p, round(v, 3)) for p, v in rate]} · 건조대 천 {rq[0]}/{rq[1]}", all(v >= .95 for _, v in rate) and rq[0] / rq[1] >= .95)
                ok(f"{w}x{h}: 물감 접시가 손가락보다 넉넉({dr}px)", min(dr) >= 40)
            g.context.close(); g = page(init=SAVE % json.dumps(S0))
            # ---------- 누른 뒤 화면에 나오기까지 ----------
            g.evaluate("()=>{const g=window.__g;g.begin('mix',1,{T:[{e:'mix',r:{y:1,b:1},p:['r','y','b'],hex:g.mixHex({y:1,b:1})}]});}"); g.wait_for_timeout(600); g.evaluate("()=>window.__g.camJump()"); g.wait_for_timeout(300)
            g.evaluate("()=>{window.__g.LAG.L.length=0}")
            for k in range(4): g.locator('[data-k="y"]').tap(force=True); g.wait_for_timeout(260)
            dc = g.evaluate("()=>{const g=window.__g,s=g.toScreen(g.Y.dish.getWorldPosition(g.V()));return [s.x,s.y]}")
            for k in range(4): g.mouse.move(dc[0] - 30, dc[1]); g.mouse.down(); g.mouse.move(dc[0] + 30, dc[1], steps=6); g.mouse.up(); g.wait_for_timeout(200)
            L = sorted(g.evaluate("()=>window.__g.LAG.L.slice()")); md = L[len(L) // 2] if L else 999
            print("   누른 뒤 그려지기까지(ms)", [round(v, 1) for v in L]); ok(f"누르면 그 다음 그림에 바로 나온다(가운데 값 {md:.1f}ms, 여덟 번)", len(L) >= 6 and md < 50)
            g.context.close()
        ok("오류 0", not errs); print(errs[:5]) if errs else None
    print("\n모두 통과 (ALL PASS)" if not fails else f"\n실패 {len(fails)}: {fails}"); sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
