"""말 짓는 인쇄소 — 마흔 판의 자료를 파이썬 쪽에서 따로 셈해 맞춰 보고(틀 맞물림·활자·받침·받는 문장 수), 손이 가리키는 데로만 해서 끝까지,
손가락이 빗나가도 맞는지, 톡톡 누르기·끌기·도움 세 단계·덤 낱말·조사 튕김·거꾸로 장면, 하던 자리부터, 망가진 저장, 미션·선물·내 책, 화면 크기를 본다.
실행: python tests/test_malgeul.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g 로 나눠 돌린다"""
import functools, http.server, itertools, json, math, os, random, re, socketserver, sys, threading, time
from collections import Counter
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bat = lambda w: (ord(w[-1]) - 0xAC00) % 28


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
    fails, part = [], os.environ.get("PART") or "a b c d e f g"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def page(w=390, h=844, q="?t&m=1", raw=None, ctx=None, touch=True):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); p = c.new_page(); p.errs = []
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("console", lambda m: p.errs.append(m.text[:160]) if m.type == "warning" and "미션" in m.text else None); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None); p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None: p.add_init_script('localStorage.getItem("malgeul1")||localStorage.setItem("malgeul1",%s)' % json.dumps(raw))
            p.goto(base + "games/malgeul/index.html" + q); p.wait_for_function("()=>window.malgeul", timeout=60000); p.wait_for_timeout(300); p.cd = c.new_cdp_session(p) if touch else None; return c, p
        def drag(p, P, step=5, ms=9, hold=0):
            T = lambda t, a: p.cd.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y} for x, y in a]}); T("touchStart", [P[0]])
            for a, z in zip(P, P[1:]):
                for i in range(1, step + 1): T("touchMove", [[a[0] + (z[0] - a[0]) * i / step, a[1] + (z[1] - a[1]) * i / step]]); p.wait_for_timeout(ms)
            hold and p.wait_for_timeout(hold); T("touchEnd", [])
        def tap(p, q, ms=200, n=0):
            r = p.evaluate("([q,n])=>{const a=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length),e=a[n<0?a.length+n:n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [q, n])
            if not r: print("   없음", q); return False
            z = p.evaluate("([x,y,q])=>{const e=document.elementFromPoint(x,y);return e&&!e.closest(q)?(e.id||e.className||e.tagName)+' < '+[...(function*(){let a=e;while(a=a.parentElement)yield a.id||a.className})()].slice(0,4).join(' < '):''}", [*r, q]); z and print('   가려짐', q, z)
            p.touchscreen.tap(*r); p.wait_for_timeout(ms); return True
        def step(p, ms=240):
            for _ in range(50):
                if p.evaluate("()=>document.getElementById('res').classList.contains('on')&&document.getElementById('pr').classList.contains('on')"): return "찍힘"
                m = p.evaluate("()=>malgeul.mv()")
                if m and m["k"] != "none" and not p.evaluate("()=>document.getElementById('pr').classList.contains('on')"): break
                p.wait_for_timeout(100)
            else: return None
            p.touchscreen.tap(*m["p"][0]) if m["k"] == "tap" else drag(p, m["p"]); p.wait_for_timeout(ms); return m["k"]
        def play(p, i, cap=90):
            """손이 가리키는 데로만 끝까지. 문장이 여럿인 판은 종이를 넘기며"""
            p.evaluate("i=>{for(const l of malgeul.LV)if(l.id!==i&&!malgeul.SV.st[l.id])malgeul.SV.st[l.id]=0;const L=malgeul.LV.find(l=>l.id===i);if(L.i%8===0)for(const l of malgeul.LV)if(l.c===L.c&&l!==L)malgeul.SV.st[l.id]=malgeul.SV.st[l.id]||1;malgeul.open(i)}", i); p.wait_for_timeout(200)
            for n in range(cap):
                if p.evaluate("()=>document.getElementById('book').classList.contains('on')"): tap(p, "#book .ib", 300)  # 미션 선물(낙관·금박)이 책을 펼쳤으면 닫는다
                k = step(p)
                if k is None: return "멈춤 " + str(n)
                if k == "찍힘":
                    if p.evaluate("()=>!!malgeul.G.over"): return n
                    tap(p, "#res .bt.go", 260)
            p.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "malgeul_멈춤.png")); print("  안 끝난 자리", p.evaluate("()=>[JSON.stringify(malgeul.G.P).slice(0,400),JSON.stringify(malgeul.mv()),document.getElementById('say')?.textContent,document.getElementById('toast').textContent,document.getElementById('pr').className,document.getElementById('modal').className,(e=>e&&(e.id||e.className))(document.elementFromPoint(195,740))]")); return "안 끝남"
        if "a" in part:
            c, p = page(); D = json.loads(p.evaluate("""async()=>{const d=await import('./data.js'),x=await import('./dict.js'),g=await import('./page.js');return JSON.stringify({LV:d.LV,MEAN:d.MEAN,EX:x.EX,NO:[...x.NO],PIC:[...g.PICS]})}""")); LV, MEAN, EX = D["LV"], D["MEAN"], D["EX"]
            ok(f"마흔 판, 장마다 여덟 {len(LV)}", len(LV) == 40 and Counter(l["c"] for l in LV) == {i: 8 for i in range(1, 6)})
            for l in (l for l in LV if l["k"] == "w"):
                g, bad = {}, []
                for x in l["W"]:
                    for n, ch in enumerate(x["w"]):
                        k = (x["r"] + (n if x["d"] == "d" else 0), x["c"] + (n if x["d"] == "a" else 0)); g.setdefault(k, ch) == ch or bad.append("부딪힘 " + x["w"])
                    Counter(x["w"]) - Counter(l["T"]) and bad.append("활자 없음 " + x["w"]); x["w"] in MEAN or bad.append("뜻 없음 " + x["w"])
                runs = set()
                for dr, dc in ((0, 1), (1, 0)):
                    for (r, q) in g:
                        if (r - dr, q - dc) in g: continue
                        s = ""
                        while (r, q) in g: s += g[(r, q)]; r, q = r + dr, q + dc
                        if len(s) > 1: runs.add(s)
                runs == {x["w"] for x in l["W"]} or bad.append(f"뜻밖의 줄 {runs}"); all(n == 1 or any(x["w"].count(t) == n for x in l["W"]) for t, n in Counter(l["T"]).items()) or bad.append("쓸데없이 같은 활자 둘")
                ex = [w for w in EX if not Counter(w) - Counter(l["T"])]; ok(f"{l['i']}판 틀 {l['t']} 덤 {len(ex)}개 {bad}", not bad and len(ex) > 1)
            ok("덤 뜻이 짧고 뺀 말과 안 겹친다", all(2 < len(m) < 34 for _, m in EX.values()) and not set(D["NO"]) & set(EX))
            for l in (l for l in LV if l["k"] == "g"):
                a = [w for _, ws in l["G"] for w in ws]; ok(f"{l['i']}판 묶기 {len(a)}장", len(set(a)) == len(a) and all(len(ws) == l["sz"] for _, ws in l["G"]) and len(a) % l["col"] == 0)
            r = p.evaluate("""async()=>{const m=await import('./logic.js'),d=await import('./data.js');const f=[['사과','를',1],['사과','을',0],['책','을',1],['연필','로',1],['연필','으로',0],['칼','로',1],['집','으로',1],['집','로',0],['할머니','께서',1],['곰','이',1],['곰','가',0],['눈','과',1],['비','와',1],['비','과',0],['말','은',1]].filter(([w,j,v])=>+m.fits(w,j)!==v);let row=0,n=0;const pos={};for(const L of d.LV.filter(l=>l.k==='g'&&l.sz===4))for(let t=0;t<250;t++){const o=m.deal(L.G,L.col);for(let i=0;i<o.length;i+=4){const s=o.slice(i,i+4).map(w=>L.G.findIndex(x=>x[1].includes(w)));n++;if(s.every(x=>x===s[0]))row++}const k=o.indexOf(L.G[0][1][0]);pos[k]=(pos[k]||0)+1}return {f,row,n,pos:Object.keys(pos).length,mx:Math.max(...Object.values(pos))}}"""); ok(f"받침 셈 {r['f']}", not r["f"]); ok(f"판목이 고르게 섞이고 한 줄에 한 묶음이 없다 {r}", r["row"] == 0 and r["pos"] == 16 and r["mx"] < 120)
            # 문장: 파이썬에서 따로 센 수와 게임이 받는 수
            r = p.evaluate("""async()=>{const m=await import('./logic.js'),d=await import('./data.js'),out={};const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p])),pick=(a,n)=>n?a.flatMap(x=>pick(a,n-1).map(p=>[x,...p])):[[]];for(const L of d.LV.filter(l=>l.k==='s'))L.O.forEach((o,q)=>{if(o.join)return;const sets=o.one?o.one[0].map(x=>o.N.filter(n=>!o.one[0].includes(n)||n===x)):[o.N];const S=new Set(),bad=[];for(const N of sets)for(const n of perm(N))for(const j of pick(o.J,n.length)){if(n.some((x,i)=>!m.fits(x,j[i])))continue;for(const p of o.P){const r=m.judge(L,o,[...n.map((x,i)=>({n:x,j:j[i]})),{p}]);if(r.ok)S.add(r.text);else if(!r.msg||/undefined|null/.test(r.msg)||r.msg.length>60)bad.push(r.msg)}}out[L.i+'-'+q]=[S.size,bad.slice(0,2)]});return out}"""); want = {"3-0": 1, "3-1": 1, "6-0": 2, "6-1": 2, "11-0": 2, "11-1": 2, "14-0": 2, "14-1": 2, "15-0": 8, "15-1": 4, "18-0": 6, "18-1": 2, "30-0": 2, "30-1": 2}; ok(f"받는 문장 수가 역할표 셈과 같다 {r}", {k: v[0] for k, v in r.items()} == want and not any(v[1] for v in r.values()))
            need = set()
            for l in LV:
                for o in l.get("O", []): need.add(o["g"]); need |= {f[0] for f in (o.get("F") or {}).values()}
            pics = p.evaluate("""async L=>{const g=await import('./page.js'),bad=[];const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>{(i.naturalWidth<300||i.naturalHeight<300)&&bad.push(s+' 작음');r()};i.onerror=()=>{bad.push(s);r()};i.src=s});await Promise.all([...L.map(n=>ld('./img/'+n+'.webp?v=1')),...[...g.PICS].map(w=>ld(g.pic(w).match(/src="([^"]+)/)[1]))]);return bad}""", sorted(need)); ok(f"그림이 모두 있다 {len(need)}+{len(D['PIC'])} {pics[:6]}", not pics)
            txt = json.dumps(D, ensure_ascii=False); hits = re.findall("[\U0001F300-\U0001FAFF\u2600-\u27BF]", txt); ok(f"글에 이모지 없음 {hits[:3]}", not hits); ok("쪽 찍기는 그림이 다 있는 말만", all(w in D["PIC"] for l in LV if l["k"] == "p" for w in l["N"] + l["M"])); p.errs = [e for e in p.errs if "img/" not in e]; ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "b" in part:
            S = [int(x) for x in (os.environ.get("SET") or "1 2 3 4 5").split()]
            c, p = page(); R = {i: play(p, f"p{i}") for s in S for i in range(s * 8 - 7, s * 8 + 1)}; print("  손짓 수", R); ok(f"손이 가리키는 데로만 {len(R)}판 끝까지", all(isinstance(v, int) for v in R.values())); st = p.evaluate("()=>malgeul.SV.st"); ok("모두 별 셋", all(st.get(f"p{i}") == 3 for i in R)); r = p.evaluate("()=>Object.keys(malgeul.SV.book).length"); ok(f"내 책 {r}쪽", r == len(R)); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "c" in part:
            rnd = random.Random(7)
            for w, h, lv in ((390, 844, "p1"), (390, 844, "p31"), (360, 640, "p31"), (844, 390, "p31"), (820, 1180, "p31")):
                c, p = page(w, h); p.evaluate("i=>malgeul.open(i)", lv); p.wait_for_timeout(500); pts = []
                for _ in range(1000): a, r = rnd.random() * 6.283, 24 * math.sqrt(rnd.random()); pts.append([rnd.randrange(7), math.cos(a) * r, math.sin(a) * r])
                hit = p.evaluate("""P=>{const T=[...document.querySelectorAll('.rng .tl')],C=T.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]});return P.filter(([i,x,y])=>{i%=T.length;let b=-1,d=C[i][2]*.74;C.forEach((c,k)=>{const q=Math.hypot(C[i][0]+x-c[0],C[i][1]+y-c[1]);if(q<d){d=q;b=k}});return b===i}).length/P.length}""", pts); good = 0
                for q in range(8):  # 진짜 긋기를 24px 까지 비껴서. 느린 손(촘촘히)·빠른 손(성기게) 번갈아
                    p.evaluate("()=>{const G=malgeul.G;G.P.f=[];G.P.h={};malgeul.open(G.L.id)}"); p.wait_for_timeout(420); m = p.evaluate("()=>malgeul.mv()"); P = []
                    for x, y in m["p"]: a = rnd.random() * 6.283; r = 20 * rnd.random(); P.append([x + math.cos(a) * r, y + math.sin(a) * r])
                    drag(p, P, (4, 14, 28)[q % 3], (4, 6, 8)[q % 3]); p.wait_for_timeout(700); good += p.evaluate("()=>malgeul.G.P.f.length>0")
                ok(f"{w}×{h} {lv} 24px 빗나가도 짚기 {hit:.3f} 긋기 {good}/8", hit >= .95 and good == 8); c.close()
            c, p = page(); p.evaluate("()=>malgeul.open('p9')"); p.wait_for_timeout(300); at = lambda t: p.evaluate("t=>{const e=[...document.querySelectorAll('.rng .tl')].find(e=>e.dataset.t===t),r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", t)
            for t in "눈물": p.touchscreen.tap(*at(t)); p.wait_for_timeout(120)
            p.wait_for_timeout(700); r = p.evaluate("()=>malgeul.G.P.f.length"); ok("톡톡 눌러도 틀이 찬다", r == 1)
            for t in "물감감": p.touchscreen.tap(*at(t)); p.wait_for_timeout(120)
            p.wait_for_timeout(700); r = p.evaluate("()=>[malgeul.G.P.x,malgeul.SV.exn,document.getElementById('toast').textContent]"); ok(f"마지막을 한 번 더 누르면 덤 낱말 {r}", r[0] == ["물감"] and "덤" in r[2])
            drag(p, [at("람"), at("눈")]); p.wait_for_timeout(500); r = p.evaluate("()=>[malgeul.G.P.f.length,document.getElementById('toast').textContent]"); ok(f"없는 말은 까닭 한 줄 {r}", r[0] == 1 and "없어요" in r[1])
            for a in (("사", "람"), ("사", "물")): drag(p, [at(x) for x in a]); p.wait_for_timeout(900)
            r = p.evaluate("()=>malgeul.SV.tok"); ok("덤 셋이면 도움 하나", r == 1)
            for _ in range(2): tap(p, "#hp", 300)  # 긋기 바로 다음 누름(크롬이 click 을 삼키는 자리)
            r = p.evaluate("()=>[malgeul.G.P.hs,malgeul.SV.tok,document.querySelectorAll('.cel i.f').length]"); ok(f"도움 둘째 단계: 글자가 보이고 덤 도움이 쓰여 별이 안 준다 {r}", r == [0, 0, 1]); tap(p, "#hp", 1200); r = p.evaluate("()=>[malgeul.G.P.hs,document.getElementById('hand').classList.contains('on')]"); ok(f"셋째 단계: 손이 길을 보여 준다 {r}", r[0] == 3)
            p.evaluate("()=>malgeul.open('p6')"); p.wait_for_timeout(300); T = lambda t, n=0: p.evaluate("([t,n])=>{const e=[...document.querySelectorAll('#stage .try .tl')].filter(e=>e.dataset.t===t)[n],r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [t, n]); SL = lambda i: p.evaluate("i=>{const r=document.querySelectorAll('.bar .slt')[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", i)
            drag(p, [T("생선"), [SL(0)[0] + 20, SL(0)[1] + 40]], 8, 12); p.wait_for_timeout(300); r = p.evaluate("()=>malgeul.G.P.bar[0]&&malgeul.G.P.bar[0].n"); ok(f"활자를 끌어 놓는다(40px 빗나가도) {r}", r == "생선"); p.touchscreen.tap(*T("를")); p.wait_for_timeout(200); r = p.evaluate("()=>[malgeul.G.P.bar[0].j,document.querySelector('#say').textContent,document.querySelector('.tl.hot')&&document.querySelector('.tl.hot').dataset.t]"); ok(f"받침이 안 맞으면 튕기고 짝 조사가 빛난다 {r}", not r[0] and "받침" in r[1] and r[2] == "을")
            for t in ("이", "고양이", "를"): p.touchscreen.tap(*T(t)); p.wait_for_timeout(420)
            drag(p, p.evaluate("()=>{const r=document.querySelector('.lev').getBoundingClientRect(),x=r.x+r.width/2;return [[x,r.y+20],[x,r.y+20+Math.max(80,r.height*.5)*1.05]]}")); p.wait_for_timeout(1900); r = p.evaluate("()=>[document.querySelector('#bed b')?.textContent,document.querySelector('#res').textContent,malgeul.Q.done('flip'),Object.values(malgeul.SV.fun)]"); ok(f"거꾸로 짜면 그 장면이 찍힌다 {r}", r[0] == "생선이 고양이를 먹어요." and "그림과 달라요" in r[1] and r[2] and len(r[3]) == 1); tap(p, "#res .bt.go", 400)
            p.touchscreen.tap(*SL(0)); p.wait_for_timeout(200); r = p.evaluate("()=>malgeul.G.P.bar[0]"); ok(f"놓은 활자를 누르면 조사부터 빠진다 {r}", r["n"] == "생선" and not r["j"]); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            c, p = page(); bad, n = [], 0  # 낱말 판의 모든 말을 느린 손으로 비껴 그어도
            for lv in p.evaluate("()=>malgeul.LV.filter(l=>l.k==='w').map(l=>l.id)"):
                for i in range(p.evaluate("i=>malgeul.LV.find(l=>l.id===i).W.length", lv)):
                    p.evaluate("([l,i])=>{delete malgeul.SV.prog[l];malgeul.open(l);const G=malgeul.G,W=G.L.W;G.P.f=W.map((_,k)=>k).filter(k=>k<i);malgeul.open(l)}", [lv, i]); p.wait_for_timeout(400); m = p.evaluate("()=>malgeul.mv()"); P = []
                    if not m or m["k"] != "slide": bad.append((lv, i, "손짓 없음", m, p.evaluate("()=>[malgeul.G&&malgeul.G.P.f,malgeul.G&&malgeul.G.over,document.getElementById('modal').className,document.getElementById('pr').className]"))); n += 1; continue
                    for x, y in m["p"]: a = rnd.random() * 6.283; r = 18 * rnd.random(); P.append([x + math.cos(a) * r, y + math.sin(a) * r])
                    drag(p, P, 24, 5); p.wait_for_timeout(260); n += 1; r = p.evaluate("i=>malgeul.G.P.f.length>i", i); r or bad.append((lv, i, p.evaluate("()=>document.getElementById('toast').textContent")[:30])); p.evaluate("()=>{malgeul.goHome()}")
            ok(f"느린 손으로 비껴 그어도 {n - len(bad)}/{n} {bad[:6]}", len(bad) <= n * .04); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            # 말 묶기: 한 장 차이
            c, p = page(); p.evaluate("()=>malgeul.open('p10')"); p.wait_for_timeout(400); K = lambda t: tap(p, f'.grd [data-w="{t}"]', 60); [K(t) for t in ("마리", "그루", "켤레", "소나기")]; tap(p, ".acts .go", 500); r = p.evaluate("()=>[document.querySelector('#say').textContent,malgeul.G.P.miss]"); ok(f"한 장만 다르면 알려 준다 {r}", "한 장" in r[0] and r[1] == 1); K("소나기"); K("송이"); tap(p, ".acts .go", 900); r = p.evaluate("()=>[malgeul.G.P.d.length,document.querySelectorAll('.grd .tl').length,document.querySelector('.dn1').textContent]"); ok(f"맞으면 묶여서 위에 걸린다 {r}", r[0] == 1 and r[1] == 12 and "수를 셀 때" in r[2]); c.close()
        if "d" in part:
            c, p = page(q="?m=1"); p.evaluate("()=>malgeul.open('p17')"); p.wait_for_timeout(400); step(p, 900); s0 = p.evaluate("()=>JSON.stringify(malgeul.G.P)"); p.goto(base + "games/malgeul/index.html?go=1"); p.wait_for_function("()=>window.malgeul&&malgeul.G", timeout=60000); s1 = p.evaluate("()=>[malgeul.G.L.id,JSON.stringify(malgeul.G.P)]"); ok(f"새로 열어도(?go) 낱말 판이 그대로 {s1[1][:80]}", s1 == ["p17", s0])
            for lv, n in (("p18", 3), ("p10", 6), ("p32", 5), ("p26", 3)):
                p.evaluate("i=>malgeul.open(i)", lv); p.wait_for_timeout(300)
                for _ in range(n): step(p, 420)
                s0 = p.evaluate("()=>JSON.stringify(malgeul.G.P)"); p.reload(); p.wait_for_function("()=>window.malgeul&&malgeul.G", timeout=60000); s1 = p.evaluate("()=>[malgeul.G.L.id,JSON.stringify(malgeul.G.P)]"); ok(f"새로고침 뒤 {lv} 그대로", s1 == [lv, s0] or print("   ", s0, s1))
            tap(p, "#bk", 600); ok("첫 화면 큰 단추가 이어서 하기", "이어서" in p.inner_text("#big") and "26판" in p.inner_text("#big")); tap(p, "#big", 500); ok("누르면 바로 그 판", p.evaluate("()=>malgeul.G&&malgeul.G.L.id") == "p26"); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            for raw in ("{", "null", "[]", '{"v":1,"prog":{"p9":{"r":[1],"f":"x","x":5,"h":3},"p6":{"bar":[1,2],"tr":3},"p10":{"o":7,"d":3}},"cur":"zz","st":3}', '{"v":1,"mode":1,"cur":"p6","book":{"p1":3,"q9":{}},"prog":{"p6":{"o":9,"bar":[{"n":"없음"}],"tr":{}},"p26":7,"p32":{"bar":[{"w":"?"}]}},"st":{"p1":2}}'):
                c, p = page(q="?go=1", raw=raw); bad = p.evaluate("()=>{const o=[];for(const i of ['p9','p6','p10','p26','p32','p1'])try{malgeul.open(i);if(!malgeul.mv())o.push(i)}catch(e){o.push(i+e)}try{malgeul.goHome();malgeul.book()}catch(e){o.push('책 '+e)}return o}"); p.wait_for_timeout(200); ok(f"망가진 저장에도 열린다 {raw[:34]} {bad} {p.errs[:2]}", not p.errs and not bad); c.close()
        if "e" in part:
            c, p = page(q="?t"); tap(p, "#big", 300); t = time.time(); tap(p, "#modal .bt", 500, 0); n = 0
            while time.time() - t < 70 and not p.evaluate("()=>malgeul.G&&malgeul.G.over"):
                m = p.evaluate("()=>{const h=document.getElementById('hand');if(!h.classList.contains('on')&&document.querySelectorAll('.cel .tl').length<1)return null;return document.querySelector('.fly')?null:malgeul.mv()}")
                if m and m["k"] != "none": p.touchscreen.tap(*m["p"][0]) if m["k"] == "tap" else drag(p, m["p"], 12, 30); n += 1; p.wait_for_timeout(700)
                p.wait_for_timeout(150)
            ok(f"첫 판: 손 그림을 따라 {time.time() - t:.0f}초, {n}번", p.evaluate("()=>malgeul.G.over===1") and time.time() - t < 60); p.wait_for_timeout(1900); r = p.evaluate("()=>['word','page'].filter(i=>malgeul.Q.done(i)).length"); ok("첫 낱말·첫 쪽 미션", r == 2); tap(p, "#res .bt.go", 1200); ok("다음 판으로", p.evaluate("()=>malgeul.G.L.id") == "p2"); c.close()
            c, p = page(); D = lambda: p.evaluate("()=>['word','josa','page','extra','swap','flip','clean','root','honor','days','book'].filter(i=>malgeul.Q.done(i)).join(' ')")
            for i in ("p1", "p3"): play(p, i)
            ok(f"첫걸음 셋을 깬다: {D()}", D() == "word josa page"); ok("붉은 낙관", p.evaluate("()=>malgeul.SV.seal") == 1); play(p, "p10"); play(p, "p17"); play(p, "p15"); play(p, "p33"); ok(f"한 번에 묶기·뿌리·높임·날 말: {D()}", all(x in D() for x in ("clean", "root", "honor", "days")))
            p.evaluate("()=>{malgeul.Q.hit('extra');malgeul.Q.hit('swap');malgeul.Q.hit('flip')}"); p.wait_for_timeout(300); ok("나무 활자", p.evaluate("()=>malgeul.SV.wd===1&&malgeul.SV.set===1&&document.body.classList.contains('wd')")); p.evaluate("()=>{for(const l of malgeul.LV)if(l.id!=='p40'){malgeul.SV.st[l.id]=malgeul.SV.st[l.id]||1}}"); play(p, "p40"); ok(f"마흔 판이면 내 책 한 권: {D()}", D().count(" ") == 10 and p.evaluate("()=>malgeul.SV.gold") == 1); p.wait_for_timeout(400); r = p.inner_text("#res"); ok(f"마지막 글 {r[:40]!r}", "내 책" in r)
            p.evaluate("()=>{document.getElementById('pr').classList.remove('on');malgeul.goHome()}"); [p.wait_for_timeout(1000) for _ in range(50) if not p.evaluate("()=>malgeul.Q.isOpen")]; ok("선물 축하가 뜬다", p.evaluate("()=>malgeul.Q.isOpen")); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            c, p = page(); r = []  # 미션 '하러 가기' 열하나
            for i in ("word", "josa", "page", "extra", "swap", "flip", "clean", "root", "honor", "days", "book"): p.evaluate("()=>{malgeul.goHome();malgeul.Q.open()}"); p.wait_for_timeout(120); p.evaluate("i=>document.querySelector(`[data-q=${i}]`).click()", i); p.wait_for_timeout(250); r.append(p.evaluate("()=>malgeul.G&&malgeul.G.L.id"))
            ok(f"미션 하러 가기 {r}", all(r)); c.close()
        if "f" in part:
            JS = """()=>{const o=[],R=e=>e.getBoundingClientRect(),V=q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'),tab=Math.min(innerWidth,innerHeight)>=600,mn=tab?76:58;for(const q of ['#top button','.frm','.rng','.cds','.clu','#say','.bar','.try .tl','.bar .tl','.scn','.grd .tl','.acts button','.lev','.pull'])for(const e of V(q)){const r=R(e);if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(q+' '+(e.dataset.t||'')+' 화면 밖 '+[r.x,r.y,r.right,r.bottom].map(Math.round))}for(const [a,b] of [['.frm','.rng'],['.frm','.cds'],['.cds','#top'],['.clu','#top'],['.frm','.clu'],['.pil:not(.em)','.frm'],['.scn','#say'],['#say','.bar'],['.bar','.trs'],['.scn','#top'],['.don','#say'],['#say','.grd'],['.grd','.acts'],['.don','#top']])for(const x of V(a))for(const y of V(b)){const p=R(x),q=R(y);if(Math.min(p.right,q.right)-Math.max(p.x,q.x)>3&&Math.min(p.bottom,q.bottom)-Math.max(p.y,q.y)>3)o.push(a+' 와 '+b+' 겹침')}for(const e of V('.rng .tl,.try .tl,.grd .tl')){const r=R(e);if(Math.min(r.width,r.height)<mn-1)o.push('작은 활자 '+e.dataset.t+' '+Math.round(Math.min(r.width,r.height)))}for(const e of V('.grd .tl span')){if(e.scrollWidth>R(e.parentNode).width+2||e.offsetHeight>R(e.parentNode).height+1)o.push('판목 글 넘침 '+e.textContent)}for(const e of V('.try'))if(e.scrollWidth>e.clientWidth+1)o.push('활자 줄 넘침');const s=document.getElementById('say');if(s&&s.scrollHeight>s.clientHeight+2)o.push('말 띠 넘침');return [...new Set(o)]}"""
            for w, h in ((390, 844), (390, 780), (360, 640), (360, 586), (844, 390), (844, 336), (820, 1180), (1180, 820), (1180, 766), (1440, 860)):
                c, p = page(w, h); bad = []
                for i in (1, 5, 9, 12, 17, 27, 31, 35, 39, 4, 7, 10, 13, 20, 25, 29, 33, 37, 3, 6, 11, 14, 15, 18, 21, 30, 26, 28, 23, 32, 34, 36, 38, 8, 16, 24, 40):
                    p.evaluate("i=>{for(const l of malgeul.LV)malgeul.SV.st[l.id]=1;malgeul.open('p'+i)}", i); p.wait_for_timeout(60); bad += [f"{i} " + x for x in p.evaluate(JS)]
                    if i in (23, 32, 34, 36, 38): m = p.evaluate("()=>malgeul.mv()"); p.touchscreen.tap(*m["p"][0]); p.wait_for_timeout(60); bad += [f"{i}고름 " + x for x in p.evaluate(JS)]
                p.evaluate("()=>{for(const l of malgeul.LV){malgeul.SV.book[l.id]=l.k==='w'?{w:l.W.map(x=>x.w),ex:['사람','물감']}:l.k==='g'?{}:l.k==='p'?{a:l.N[0],b:l.M[0],x:'고양이*가* 꽃밭*에서* 놀아요'}:{o:l.O.map(o=>({g:o.g,x:(o.T||o.A||[...o.N.map(n=>n+'*가*'),o.P[0]]).join(' ')}))}}}")
                for i in range(1, 41):
                    r = p.evaluate("i=>{const L=malgeul.LV[i-1];malgeul.book(L.id);const g=document.querySelector('#bkp .pi'),h=g.firstElementChild,a=document.querySelector('#bkp .pp').getBoundingClientRect(),o=[];for(const e of g.querySelectorAll('*')){const r=e.getBoundingClientRect();if(r.width&&(r.x<a.x-1||r.right>a.right+1||r.y<a.y-1||r.bottom>a.bottom+1)){o.push(L.id+' 쪽 넘침 '+e.className+(e.textContent||'').slice(0,12));break}}const f=g.querySelector('footer').getBoundingClientRect();for(const e of g.querySelectorAll('b,h3,p,small')){if(e.getBoundingClientRect().bottom>f.top+3&&!e.closest('footer')){o.push(L.id+' 쪽 번호와 겹침');break}}if(a.bottom>innerHeight||a.y<0)o.push('책이 화면 밖');return o}", i); bad += r
                p.evaluate("()=>{document.getElementById('book').classList.remove('on');malgeul.goHome()}"); p.wait_for_timeout(300); bad += p.evaluate("()=>{const o=[],m=document.getElementById('mb').getBoundingClientRect();for(const f of document.querySelectorAll('#line button')){const r=f.getBoundingClientRect();if(r.right>innerWidth+6||r.x<-6||Math.min(r.right,m.right)-Math.max(r.x,m.x)>4&&r.bottom>m.y+4)o.push('빨래 겹침 '+Math.round(r.bottom-m.y))}if(m.bottom>innerHeight+1||m.y<0)o.push('첫 화면 단추 밖');for(const b of document.querySelectorAll('#home button:not(#line button)'))if(b.getBoundingClientRect().height<43)o.push('작은 단추 '+b.textContent);return o}")
                for f in ("map",): p.evaluate(f"()=>malgeul.{f}()"); p.wait_for_timeout(120); bad += [f + " " + x for x in p.evaluate("()=>{const d=document.querySelector('#modal>div'),r=d.getBoundingClientRect(),o=[];if(d.scrollWidth>d.clientWidth+1)o.push('옆으로 넘침');if(r.bottom>innerHeight+1||r.y<-1)o.push('화면 밖');return o}")]
                ok(f"{w}×{h} 겹침·잘림·작은 활자 없음 {len(bad)} {bad[:5]}", not bad and not p.errs); c.close()
        if "g" in part:
            c, p = page(); p.evaluate("()=>malgeul.open('p31')"); p.wait_for_timeout(500); r = p.evaluate("""async()=>{const T=[...document.querySelectorAll('.rng .tl')],C=T.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}),rng=document.querySelector('.rng'),ev=(t,x,y)=>(t==='pointerdown'?rng:window).dispatchEvent(new PointerEvent(t,{pointerId:9,clientX:x,clientY:y,bubbles:true,button:0}));const f=[];let on=1,t0=performance.now();(function g(){const t=performance.now();f.push(t-t0);t0=t;on&&requestAnimationFrame(g)})();const d=[];ev('pointerdown',...C[0]);for(let i=0;i<240;i++){const a=C[Math.floor(i/40)%C.length],b=C[(Math.floor(i/40)+1)%C.length],k=(i%40)/40,s=performance.now();ev('pointermove',a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);d.push(performance.now()-s);await new Promise(r=>requestAnimationFrame(r))}on=0;ev('pointerup',0,0);f.sort((a,b)=>a-b);d.sort((a,b)=>a-b);return {mid:f[f.length>>1],p95:f[Math.floor(f.length*.95)],h95:d[Math.floor(d.length*.95)]}}"""); ok(f"긋는 동안 부드럽다 {({k: round(v, 2) for k, v in r.items()})}", r["h95"] < 6); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        b.close()
    print("\n결과:", "모두 통과" if not fails else f"{len(fails)}개 실패: {fails}"); sys.exit(1 if fails else 0)


if __name__ == "__main__": main()
