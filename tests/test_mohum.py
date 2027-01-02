"""수학 모험 — 배울 것 여덟 가지 116판. 손이 가리키는 데로만 해서 닮은 판까지 끝까지, 가장 짧은 수·다른 길, 손가락이 빗나가도 맞는지,
도움 세 단계, 하던 자리부터, 망가진 저장, 미션·선물, 화면 크기, 부드러움을 본다.
실행: python tests/test_mohum.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g, SET=장 번호(1~12)로 나눠 돌린다"""
import functools, http.server, json, math, os, random, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        socketserver.ThreadingTCPServer.request_queue_size = 128; srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails, part = [], os.environ.get("PART") or "a b c d e f g"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel=os.environ.get("CHAN") or None)  # CHAN=chrome 이면 진짜 크롬(가벼운 시험용 브라우저는 오래 끌면 저 혼자 멈출 때가 있다)
        def page(w=390, h=844, q="?t&m=2", raw=None, ctx=None, touch=True):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); p = c.new_page(); p.errs = []
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("console", lambda m: p.errs.append(m.text[:160]) if m.type == "warning" and "미션" in m.text else None); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None); p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None: p.add_init_script('localStorage.getItem("mohum1")||localStorage.setItem("mohum1",%s)' % json.dumps(raw))
            p.goto(base + "games/mohum/index.html" + q); p.wait_for_function("()=>window.mohum", timeout=60000); p.wait_for_timeout(250); p.cd = c.new_cdp_session(p) if touch else None; return c, p
        OPEN = "()=>{for(const l of mohum.LV)mohum.SV.st[l.id]=mohum.SV.st[l.id]||1;for(const k of ['dm','ds','dr','da','gx','gv','gc','gf','jc','jl','e+','e-','tz','xh','xy','xb'])mohum.SV.seen[k]=1}"
        def drag(p, P, n=6, ms=9):
            T = lambda t, a: p.cd.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y} for x, y in a]}); T("touchStart", [P[0]])
            for a, z in zip(P, P[1:]):
                for i in range(1, n + 1): T("touchMove", [[a[0] + (z[0] - a[0]) * i / n, a[1] + (z[1] - a[1]) * i / n]]); p.wait_for_timeout(ms)
            T("touchEnd", [])
        def tap(p, q, ms=200, n=0):
            r = p.evaluate("([q,n])=>{const a=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length),e=a[n<0?a.length+n:n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [q, n])
            if not r: print("   없음", q); return False
            p.touchscreen.tap(*r); p.wait_for_timeout(ms); return True
        def nxt(p):
            for _ in range(60):
                m = p.evaluate("()=>mohum.G&&mohum.G.over?{k:'끝'}:mohum.mv()")
                if m and m["k"] != "none": return m
                p.wait_for_timeout(60)
            return None
        def act(p, m, j=0, rnd=None):
            P = m["p"]; j = min(j, 12) if m["k"] == "cut" else j
            if j: a, d = rnd.random() * 6.283, rnd.random() * 6.283; P = [[x + math.cos(a if not i else d) * j, y + math.sin(a if not i else d) * j] for i, (x, y) in enumerate(P)]
            p.touchscreen.tap(*P[0]) if m["k"] == "tap" or len(P) < 2 else drag(p, P)
        def play(p, i, tw=0, cap=40):
            """손이 가리키는 데로만 끝까지"""
            p.evaluate("([i,t])=>{delete mohum.SV.prog[i];delete mohum.SV.prog[i+'t'];mohum.open(i,t)}", [i, tw]); p.wait_for_timeout(160)
            for n in range(cap):
                m = nxt(p)
                if not m: return f"멈춤 {n}"
                if m["k"] == "끝": return p.evaluate("()=>[mohum.G.P.h.length,mohum.G.L.min,mohum.G.P.nm.join(' ')]")
                act(p, m); p.wait_for_timeout(120)
            return "안 끝남 " + str(p.evaluate("()=>mohum.G.P.nm.join(' ')"))
        if "a" in part:
            c, p = page(); D = json.loads(p.evaluate("async()=>{const d=await import('./data.js');return JSON.stringify({LV:d.LV,TP:d.TP})}")); LV = D["LV"]
            ok(f"배울 것 여덟, {len(LV)}판", len(LV) == 116 and [sum(l["c"] == i for l in LV) for i in range(1, 13)] == [7, 5, 6, 8, 6, 7, 7, 6, 48, 8, 3, 5]); ids = [i for t in D["TP"] for x in t["st"] for i in x[2]]; ok("모든 판이 고를 곳에 꼭 한 번씩", len(D["TP"]) == 8 and sorted(ids) == sorted(l["id"] for l in LV))
            ok("판마다 할 일·깬 뒤 한 줄·까닭", all(5 < len(l["q"]) < 44 and 5 < len(l["w"]) < 60 and len(l["W"]) == 2 and l["min"] > 0 for l in LV)); ok("판 이름이 안 겹친다", len({l["nm"] for l in LV}) == 116)
            txt = json.dumps(D, ensure_ascii=False); ok("글에 이모지 없음", not re.findall("[\U0001F300-\U0001FAFF\u2600-\u27BF]", txt))
            r = p.evaluate("""async()=>{const F=['BB','MJ'],o=[];const d=await import('./data.js');for(const l of d.LV){for(const s of [l.nm,l.q,l.w,...l.W])for(const c of s)if(c.charCodeAt(0)>126&&!document.fonts.check('20px BB',c))o.push(c)}return [...new Set(o)].join('')}"""); ok(f"글꼴 {r!r}", not r)
            for u in ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "paper", "st", "box", "comp", "lamp", "man", "brass", "bp", "bl", "mp", "ml"] + [f"c{i}" for i in range(1, 10)]:
                p.request.get(base + f"games/mohum/img/{u}.webp").ok or ok("그림 " + u, False)
            ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "b" in part:
            S = [int(x) for x in (os.environ.get("SET") or "1 2 3 4 5 6 7 8 9 10 11 12").split()]
            for s in S:
                c, p = page(); p.evaluate(OPEN); L = [l for l in json.loads(p.evaluate("()=>JSON.stringify(mohum.LV.map(l=>({id:l.id,c:l.c,min:l.min,tw:!!l.tw,ways:l.ways||[]})))")) if l["c"] == s]; R = {}
                for l in L:
                    R[l["id"]] = play(p, l["id"])
                    if l["tw"]: R[l["id"] + "t"] = play(p, l["id"], 1)
                bad = {k: v for k, v in R.items() if not isinstance(v, list) or v[0] != v[1]}; ok(f"{s}장 {len(R)}판 손이 가리키는 데로만, 가장 짧은 수로 {bad}", not bad)
                r = p.evaluate("c=>mohum.LV.filter(l=>l.c===c&&mohum.SV.st[l.id]!==7).map(l=>l.id+':'+mohum.SV.st[l.id])", s); ok(f"모두 별 셋 {r}", not r); w = p.evaluate("c=>mohum.LV.filter(l=>l.c===c&&(l.ways||[]).length&&!(mohum.SV.ways[l.id]||[]).length).map(l=>l.id+' '+JSON.stringify(mohum.G.P.nm))", s); ok(f"길이 여럿인 판은 지나온 길이 적힌다 {w}", not w); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "c" in part:
            rnd = random.Random(5)  # 손가락이 빗나가도: 끌기 24px, 자르기 14px
            z = os.environ.get("SIZE"); C4 = ((390, 844), (360, 640), (844, 390), (820, 1180))  # SIZE=0~3 이면 크기 하나씩
            for w, h in C4[int(z):int(z) + 1] if z else C4:
                c, p = page(w, h); p.evaluate(OPEN); bad, n = [], 0
                for i, j in (("1-2", 24), ("1-6", 20), ("2-3", 20), ("2-1", 13), ("3-1", 24), ("4-1", 12), ("4-5", 12), ("5-2", 22), ("5-5", 14), ("6-1", 22), ("6-4", 22), ("6-6", 18), ("7-3", 22), ("7-5", 22), ("7-6", 13), ("8-1", 11), ("8-6", 20), ("9-4", 20), ("9-9", 16), ("9-23", 14), ("9-32", 12), ("10-1", 18), ("10-4", 6), ("12-5", 12)):
                    if min(w, h) < 380 and i in ("4-1", "4-5", "2-1", "8-1", "7-6"): j *= .8
                    for _ in range(3):
                        p.evaluate("i=>{delete mohum.SV.prog[i];mohum.open(i)}", i); p.wait_for_timeout(120); r = None
                        for _ in range(80):
                            m = nxt(p)
                            if not m or m["k"] == "끝": r = p.evaluate("()=>[mohum.G.P.h.length,mohum.G.L.min]"); break
                            act(p, m, j, rnd); p.wait_for_timeout(130)
                        n += 1; r and r[0] <= r[1] + (1 if i in ("5-5", "4-5", "8-1") else 0) or bad.append((i, r))
                ok(f"{w}×{h} 빗나가도 뜻대로 {n - len(bad)}/{n} {bad[:6]}", len(bad) <= n * .06); c.close()
            if z and z != "0": b.close(); print("\n결과:", "모두 통과" if not fails else f"{len(fails)}개 실패: {fails}"); sys.exit(1 if fails else 0)
            c, p = page(); p.evaluate(OPEN); TS = lambda: p.evaluate("()=>document.getElementById('toast').textContent"); OP = lambda i, w=500: (p.evaluate("i=>{delete mohum.SV.prog[i];mohum.open(i)}", i), p.wait_for_timeout(w)); EL = lambda q: p.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", q); N = lambda: p.evaluate("()=>mohum.G.P.h.length")
            OP("6-1"); drag(p, [EL('[data-d="0"]'), EL('[data-d="1"]')]); p.wait_for_timeout(400); ok(f"다른 것끼리는 안 모이고 까닭이 나온다 {TS()!r}", N() == 0 and "x끼리" in TS())
            OP("6-3"); p.touchscreen.tap(*EL('[data-d="0"]')); p.wait_for_timeout(400); ok(f"못 나누는 수 {TS()!r}", N() == 0 and "9는 2로" in TS()); OP("6-2"); drag(p, [EL('[data-d="m"]'), EL('[data-t="0"]')]); p.wait_for_timeout(400); ok(f"하나만 닿으면 되돌아온다 {TS()!r}", N() == 0 and "모두에" in TS())
            OP("6-4"); p.touchscreen.tap(*EL('[data-d="1"]')); p.wait_for_timeout(1100); r = p.evaluate("()=>document.querySelector('.ln').textContent.replace(/\\s/g,'')"); ok(f"길을 돌아가도 셈은 맞다(분수) {r}", N() == 1 and "x" in r and "19" in r and "3" in r); tap(p, "#un", 500); ok("되돌리기", N() == 0 and "3x+4" in p.evaluate("()=>document.querySelector('.ln').textContent"))
            OP("7-7"); p.touchscreen.tap(*EL('[data-d="5"]')); p.wait_for_timeout(300); ok(f"차례가 아니면 할 일을 알려 준다 {TS()!r}", N() == 0 and "a를" in TS()); OP("7-6"); m = p.evaluate("()=>mohum.mv()"); u = p.evaluate("()=>mohum.G.L.b"); drag(p, [[x - 34, y] for x, y in m["p"]]); p.wait_for_timeout(300); ok(f"반이 아니게 가르면 {TS()!r}", N() == 0 and "반으로" in TS())
            OP("7-3"); [act(p, nxt(p)) or p.wait_for_timeout(350) for _ in range(1)]; m = nxt(p); p.evaluate("()=>0")
            OP("4-1"); r = p.evaluate("()=>{const c=document.getElementById('cv').getBoundingClientRect();return [c.x,c.y,c.width,c.height]}"); drag(p, [[r[0] + 12, r[1] + r[3] * .5 - 80], [r[0] + r[2] * .9, r[1] + r[3] * .5 - 90]]); p.wait_for_timeout(300); ok(f"조각 밖을 그으면 안 잘린다 {TS()!r}", N() == 0)
            OP("1-4"); p.evaluate("()=>mohum.help()"); p.wait_for_timeout(100); r1 = p.evaluate("()=>[mohum.G.P.hs,document.getElementById('hand').classList.contains('on')]"); p.evaluate("()=>mohum.help()"); p.wait_for_timeout(500); r2 = p.evaluate("()=>[mohum.G.P.hs,document.getElementById('hand').classList.contains('on')]"); p.evaluate("()=>mohum.help()"); p.wait_for_timeout(700); r3 = p.evaluate("()=>[mohum.G.P.hs,document.getElementById('hand').classList.contains('on')]"); ok(f"도움 세 단계 {r1} {r2} {r3}", r1[0] == 1 and r2 == [2, True] and r3 == [3, True])
            for _ in range(6):
                m = nxt(p)
                if m["k"] == "끝": break
                act(p, m); p.wait_for_timeout(300)
            p.wait_for_timeout(1500); r = p.inner_text("#fin"); ok(f"같이 풀면 별 둘, 닮은 판을 권한다", "닮은 판" in r and p.evaluate("()=>document.querySelectorAll('#fin .no').length") == 1 and p.evaluate("()=>mohum.SV.stuck['1-4']") == 1); tap(p, "#fin .go", 600); ok("닮은 판이 열린다", p.evaluate("()=>mohum.G.L.twin") == 1); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "d" in part:
            c, p = page(q="?m=2"); p.evaluate(OPEN)
            for lv, n in (("1-7", 2), ("2-5", 2), ("3-6", 2), ("4-5", 2), ("5-5", 2), ("6-6", 2), ("6-4", 1), ("7-3", 2), ("7-6", 1), ("7-7", 3), ("8-4", 3), ("9-22", 3), ("9-32", 3), ("10-1", 2), ("10-4", 3)):
                p.evaluate("i=>{delete mohum.SV.prog[i];mohum.open(i)}", lv); p.wait_for_timeout(200)
                for _ in range(30):
                    if p.evaluate("()=>mohum.G.P.h.length") >= n: break
                    m = nxt(p); act(p, m); p.wait_for_timeout(260)
                s0 = p.evaluate("()=>JSON.stringify(mohum.G.P)"); p.goto(base + "games/mohum/index.html?go=1"); p.wait_for_function("()=>window.mohum&&(mohum.G||mohum.home)", timeout=60000); p.wait_for_timeout(200); s1 = p.evaluate("()=>mohum.G?[mohum.G.L.id,JSON.stringify(mohum.G.P)]:['첫 화면']"); same = s1 == [lv, s0]
                for _ in range(70):
                    m = nxt(p)
                    if not m or m["k"] == "끝": break
                    act(p, m); p.wait_for_timeout(200)
                r = p.evaluate("()=>[mohum.G.over,mohum.G.P.h.length,mohum.G.L.min]"); ok(f"{lv} 나갔다 와도 그대로, 이어서 끝까지 {r}", same and r[0] == 1 and r[1] == r[2])
            p.evaluate("()=>{delete mohum.SV.st['4-2'];mohum.open('4-2')}"); p.wait_for_timeout(200); tap(p, "#bk", 500); r = p.inner_text("#big"); ok(f"첫 화면 큰 단추 {r!r}", "이어서" in r and "넓이와 각" in r); tap(p, "#big", 500); ok("누르면 바로 그 판", p.evaluate("()=>mohum.G&&mohum.G.L.id") == "4-2"); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            for raw in ("{", "null", "[]", '{"v":1,"mode":2,"cur":"zz","st":3,"prog":7}', '{"v":1,"mode":2,"cur":"4-1","st":{"4-1":7},"ways":{"4-5":3,"zz":["a"]},"stuck":{"zz":1},"prog":{"4-1":{"h":[{"S":[{"p":"x"}]}],"nm":["x"]},"1-1":{"h":[1],"nm":["m"]},"5-2":{"h":[{"o":[["c",0,99]]}],"nm":["c"]},"6-5":{"h":[{"R":3}],"nm":["+"]},"7-3":{"h":["z"],"nm":["z"]},"8-6":{"h":[{}],"nm":["n"]}}}'):
                c, p = page(q="?go=1", raw=raw); bad = p.evaluate("""()=>{const o=[];for(const l of mohum.LV)mohum.SV.st[l.id]=mohum.SV.st[l.id]||1;for(const i of ['4-1','1-1','5-2','6-5','7-3','8-6','3-3'])try{mohum.open(i);if(!mohum.G||mohum.G.L.id!==i)o.push(i)}catch(e){o.push(i+e)}try{mohum.goHome();mohum.book();mohum.map()}catch(e){o.push('책 '+e)}return o}"""); p.wait_for_timeout(200); ok(f"망가진 저장에도 열린다 {raw[:34]} {bad} {p.errs[:2]}", not p.errs and not bad); c.close()
        if "e" in part:
            for k, sec, want in (("sum", 2, "2-2"), ("mul", 0, "3-1"), ("pz", 0, "9-1"), ("calc", 1, "10-3"), ("area", 0, "4-2")):
                c, p = page(q="?t"); t = time.time(); tap(p, f"#tp [data-k={k}]", 450); q = f"#modal section:nth-of-type({sec + 1}) .gr button"; p.evaluate("q=>document.querySelector(q).scrollIntoView({block:'center'})", q); p.wait_for_timeout(120); tap(p, q, 600); r = p.evaluate("()=>mohum.G&&mohum.G.L.id"); n = 0
                while time.time() - t < 45 and not p.evaluate("()=>mohum.G.over"):
                    m = nxt(p)
                    if m and m["k"] != "끝": act(p, m); n += 1; p.wait_for_timeout(450)
                ok(f"{k}: 처음 온 사람도 고른 판으로 바로 {r}, {n}번에 끝", r == want and p.evaluate("()=>mohum.G.over")); p.wait_for_timeout(1500); tap(p, "#fin .go", 700); ok("다음 판은 같은 주제", p.evaluate("k=>mohum.G&&!mohum.G.over&&mohum.G.L.id!=='"+want+"'&&mohum.G.L.tp===k", k)); tap(p, "#nm", 400); ok("판 이름을 누르면 그 주제 걸음", p.evaluate("()=>document.querySelectorAll('#modal .mp section').length") > 1); c.close()
            c, p = page(q="?i=pz"); ok("?i=pz 로 바로 열림", "도형 맞추기" in p.inner_text("#modal")); tap(p, "#modal .fre", 500)
            for i, (x, y) in enumerate(((.3, .3), (.6, .45), (.4, .6))):
                r = p.evaluate("i=>{const c=document.getElementById('cv').getBoundingClientRect();const W=c.width,H=c.height;return [c.x,c.y,W,H]}", i); m = [r[0] + r[2] * (i + .5) / 3, r[1] + r[3] - 120]; drag(p, [m, [r[0] + r[2] * x, r[1] + r[3] * y]]); p.wait_for_timeout(400)
            r = p.evaluate("()=>mohum.G.e.st.pl.length"); ok(f"마음대로 만들기: 놓은 조각 {r}", r == 3); p.goto(base + "games/mohum/index.html?go=1"); p.wait_for_function("()=>window.mohum&&mohum.G", timeout=60000); ok("마음대로 만든 것도 그대로 남는다", p.evaluate("()=>mohum.G.L.id+mohum.G.e.st.pl.length") == "free3"); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            # 모양이 다른 구멍 · 돌려야 맞는 조각 · 칠교를 손으로
            c, p = page(); p.evaluate("()=>mohum.open('9-2')"); p.wait_for_timeout(400); m = nxt(p); o = p.evaluate("()=>{const L=mohum.G.L,e=mohum.G.e,a=e.mv();const s=e.st;return L.S.length}"); g = p.evaluate("()=>{const c=document.getElementById('cv').getBoundingClientRect();return [c.x,c.y,c.width,c.height]}"); q = [m["p"][0], [2 * (g[0] + g[2] / 2) - m["p"][1][0], m["p"][1][1]]]; drag(p, q); p.wait_for_timeout(500); ok(f"다른 구멍에는 안 들어간다 {p.evaluate('()=>document.getElementById(`toast`).textContent')!r}", p.evaluate("()=>mohum.G.e.st.pl.length") == 0); c.close()
            IDS = "first give order three prime any two pyth square stair root pic hex3 tang slope big".split(); c, p = page(); D = lambda: p.evaluate("L=>L.filter(i=>mohum.Q.done(i)).join(' ')", IDS)
            for i in ("1-1", "1-4", "1-2"): play(p, i)
            p.evaluate("()=>{mohum.SV.ways['1-2']=['m2+3'];mohum.SV.ways['1-6']=mohum.LV.find(l=>l.id==='1-6').ways.slice(0,2).map(w=>w[0]);mohum.SV.ways['4-4']=[mohum.LV.find(l=>l.id==='4-4').ways[1][0]];mohum.SV.ways['8-1']=[mohum.LV.find(l=>l.id==='8-1').ways[1][0]];mohum.SV.ways['9-26']=mohum.LV.find(l=>l.id==='9-26').ways.slice(-2).map(w=>w[0])}")
            for i in ("1-2", "1-6", "3-5", "4-4", "6-5", "7-5", "7-6", "8-1", "7-7", "9-7", "9-8", "9-9", "9-26", "9-32", "10-4", "10-5"): play(p, i)
            r = D(); ok(f"미션 열여섯 {len(r.split())}: {r} / 길 {p.evaluate('()=>JSON.stringify(mohum.SV.ways)')[:300]}", len(r.split()) == 16); ok("선물 넷", p.evaluate("()=>[mohum.SV.bench,mohum.SV.lamp,mohum.SV.dome,mohum.SV.gold].join()") == "1,1,1,1"); p.evaluate("()=>mohum.goHome()"); [p.wait_for_timeout(1000) for _ in range(50) if not p.evaluate("()=>mohum.Q.isOpen")]; ok("선물 축하가 뜬다", p.evaluate("()=>mohum.Q.isOpen")); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            c, p = page(); r = []
            for i in IDS: p.evaluate("()=>{mohum.goHome();mohum.Q.open()}"); p.wait_for_timeout(120); p.evaluate("i=>{const e=document.querySelector(`[data-q=${i}]`);e&&e.click()}", i); p.wait_for_timeout(250); r.append(p.evaluate("()=>mohum.G&&mohum.G.L.id||(document.getElementById('modal').classList.contains('on')&&'지도')"))
            ok(f"미션 하러 가기 {r}", all(r)); c.close()
        if "f" in part:
            JS = """()=>{const o=[],R=e=>e.getBoundingClientRect(),V=q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'),lim=(q,m)=>{for(const e of V(q)){const r=R(e);if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(q+' 화면 밖 '+[r.x,r.y,r.right,r.bottom].map(Math.round));if(m&&Math.min(r.width,r.height)<m)o.push(q+' 작음 '+[r.width,r.height].map(Math.round)+(e.textContent||'').slice(0,8))}};lim('#top button',42);lim('#hp',50);lim('#tl button',58);lim('.cb',50);lim('#gl');lim('.eq .c');lim('.k',48);lim('.rw',38);lim('.fd');lim('.sq');for(const [a,b] of [['#gl','#bd'],['#bd','#tl'],['#tl','#lo'],['.ln','.cd'],['.ln','.fd'],['.fd','#tl'],['.rs','.cd'],['.cd','#lo'],['.ln','#gl'],['.rs','#gl'],['.hs','#gl'],['.sq','.cd'],['.sq','.ln'],['.rowz','#lo'],['.ln','.rowz']])for(const x of V(a))for(const y of V(b)){const p=R(x),q=R(y);if(Math.min(p.right,q.right)-Math.max(p.x,q.x)>3&&Math.min(p.bottom,q.bottom)-Math.max(p.y,q.y)>3)o.push(a+' 와 '+b+' 겹침 '+Math.round(Math.min(p.bottom,q.bottom)-Math.max(p.y,q.y)))}for(const e of V('#q,#nm b,#wy,#tl button span')){if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push('글 넘침 '+e.textContent.slice(0,14))}const g=R(document.getElementById('gl')),q=R(document.getElementById('gt'));if(q.bottom>g.bottom+1)o.push('목표 글 넘침');const b=R(document.getElementById('bd'));if(b.height<(innerHeight<300?180:200))o.push('판이 좁음 '+Math.round(b.height));return o}"""
            SZ = ((340, 693), (390, 844), (390, 780), (360, 640), (360, 586), (776, 254), (844, 390), (844, 336), (820, 1180), (1180, 820), (1180, 766), (1440, 860)); z = os.environ.get("SIZE")  # SIZE=0~3 이면 크기 셋씩 나눠
            for w, h in SZ[int(z) * 3:int(z) * 3 + 3] if z else SZ:
                c, p = page(w, h); p.evaluate(OPEN); bad = []
                for i in p.evaluate("()=>mohum.LV.map(l=>l.id)"):
                    p.evaluate("i=>{delete mohum.SV.prog[i];mohum.open(i)}", i); p.wait_for_timeout(50); bad += [f"{i} " + x for x in p.evaluate(JS)]
                    if i in ("6-6", "6-4", "7-7", "6-1"):
                        for _ in range(8):
                            m = nxt(p)
                            if m["k"] == "끝" or p.evaluate("()=>mohum.G.P.h.length>=mohum.G.L.min-1"): break
                            act(p, m); p.wait_for_timeout(120)
                        bad += [f"{i} 중간 " + x for x in p.evaluate(JS)]
                for i in ("1-1", "4-4", "6-3"):
                    play(p, i); p.wait_for_timeout(1100); bad += [f"{i} 끝 " + x for x in p.evaluate("()=>{const f=document.getElementById('fin'),r=f.getBoundingClientRect(),o=[];if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.x<-1)o.push('끝 창 화면 밖');if(f.scrollHeight>f.clientHeight+2)o.push('끝 창 넘침 '+(f.scrollHeight-f.clientHeight));for(const b of f.querySelectorAll('button')){const q=b.getBoundingClientRect();if(q.height<50||b.scrollWidth>b.clientWidth+1)o.push('끝 단추 '+b.textContent+q.height)}return o}")]
                for f in ("topic('pz')", "topic('sum')", "topic('calc')", "book()", "settings()"): p.evaluate(f"()=>mohum.{f}"); p.wait_for_timeout(100); bad += [f + " " + x for x in p.evaluate("()=>{const d=document.querySelector('#modal>div'),r=d.getBoundingClientRect(),o=[];if(d.scrollWidth>d.clientWidth+1)o.push('옆으로 넘침');if(r.bottom>innerHeight+1||r.y<-1)o.push('화면 밖');for(const b of d.querySelectorAll('button'))if(b.getBoundingClientRect().height<43)o.push('작은 단추 '+b.textContent.slice(0,9));return o}")]
                p.evaluate("()=>{document.getElementById('modal').classList.remove('on');mohum.goHome()}"); p.wait_for_timeout(300); bad += p.evaluate("()=>{const o=[],m=document.getElementById('mb').getBoundingClientRect(),h=document.getElementById('ht').getBoundingClientRect();if(m.bottom>innerHeight+1||m.y<h.bottom&&m.x<h.right)o.push('첫 화면 겹침');for(const b of document.querySelectorAll('#home button'))if(b.getBoundingClientRect().height<43)o.push('작은 단추 '+b.textContent);for(const b of document.querySelectorAll('#tp b,#tp small')){const r=b.getBoundingClientRect(),q=b.parentNode.getBoundingClientRect();if(r.right>q.right-3)o.push('글 넘침 '+b.textContent)}return o}")
                ok(f"{w}×{h} 겹침·잘림·작은 단추 없음 {len(bad)} {bad[:6]}", not bad and not p.errs); c.close()
        if "g" in part:
            c, p = page(); p.evaluate(OPEN)
            for i in ("2-5", "4-4", "8-2", "7-5", "5-5", "7-3", "9-32", "9-24", "10-3", "10-8"):
                p.evaluate("i=>{delete mohum.SV.prog[i];mohum.open(i)}", i); p.wait_for_timeout(500)
                for _ in range(8):
                    m = nxt(p)
                    if m["k"] == "drag": break
                    act(p, m); p.wait_for_timeout(300)
                r = p.evaluate("""async P=>{const c=document.getElementById('cv'),ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:9,clientX:x,clientY:y,bubbles:true,button:0}));const f=[],d=[];let on=1,t0=performance.now();(function g(){const t=performance.now();f.push(t-t0);t0=t;on&&requestAnimationFrame(g)})();ev('pointerdown',...P[0]);for(let i=0;i<120;i++){const k=Math.sin(i/120*Math.PI)*.8,s=performance.now();ev('pointermove',P[0][0]+(P[1][0]-P[0][0])*k+i%7,P[0][1]+(P[1][1]-P[0][1])*k);d.push(performance.now()-s);await new Promise(r=>requestAnimationFrame(r))}on=0;ev('pointercancel',0,0);f.sort((a,b)=>a-b);d.sort((a,b)=>a-b);return {mid:f[f.length>>1],p95:f[Math.floor(f.length*.95)],h95:d[Math.floor(d.length*.95)]}}""", m["p"][:2]); ok(f"{i} 끄는 동안 부드럽다 {({k: round(v, 1) for k, v in r.items()})}", r["h95"] < 9)
            ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        b.close()
    print("\n결과:", "모두 통과" if not fails else f"{len(fails)}개 실패: {fails}"); sys.exit(1 if fails else 0)


if __name__ == "__main__": main()
