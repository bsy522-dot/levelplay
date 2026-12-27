"""코딩 섬 — 예순 판. 앞 네 섬 서른한 판의 답을 PC 의 진짜 파이썬으로도 돌려 걸음마다 견주기, 손 그림이 가리키는 데만 눌러 끝까지, 손가락이 빗나가도 맞는지,
끌어 놓기·빼기·되돌리기, 일부러 틀린 명령(까닭·되감기·명령이 남아 있는지), 도움 셋, 하던 자리부터, 망가진 저장, 미션·선물, 다섯 화면 크기를 본다.
실행: python tests/test_koding.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a~f 앞 네 섬, g|h|i|j 뒤 네 섬(자료 판 셈·손만 따라 하기·틀렸을 때와 장면·화면 크기)으로 나눠 돌린다"""
import functools, http.server, json, math, os, random, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DX, DY = (0, 1, 0, -1), (-1, 0, 1, 0)


class Isl:
    """견줄 세계: 자바스크립트 것을 보지 않고 규칙대로 따로 쓴 것"""
    def __init__(s, L, v):
        m = {**L, **((L.get("v") or [{}])[v])}; s.m = m["map"]; at = list(m["at"]) + [1]; s.x, s.y, s.d = at[:3]; s.it = [dict(x=a[0], y=a[1], k=a[2], v=a[3] if len(a) > 3 else 0, done=False) for a in m.get("it", [])]; s.ev = []; s.n = 0
    def h(s, x, y): return int(s.m[y][x]) if 0 <= y < len(s.m) and 0 <= x < len(s.m[y]) and s.m[y][x].isdigit() else None
    def free(s, d): a, b = s.h(s.x, s.y), s.h(s.x + DX[d], s.y + DY[d]); return b is not None and abs(a - b) <= 1
    def tick(s):
        s.n += 1
        if s.n > 3000: raise RuntimeError("끝나지 않음")
    def log(s, k): s.ev.append([k, s.x, s.y, s.d])
    def go(s, d=None):
        s.tick(); d = s.d if d is None else d
        if not s.free(d): raise RuntimeError("길 없음")
        s.d = d; s.x += DX[d]; s.y += DY[d]; s.log("go")
    def turn(s, q): s.tick(); s.d = (s.d + q) % 4; s.log("turn")
    def on(s, *k): return next((o for o in s.it if o["x"] == s.x and o["y"] == s.y and o["k"] in k and not o["done"]), None)
    def act(s, name, *k):
        s.tick(); o = s.on(*k)
        if not o or o["v"]: raise RuntimeError(name + " 못 함")
        o["done"] = True; s.log(name)
    def here(s, k): s.tick(); return any(o["x"] == s.x and o["y"] == s.y and o["k"] == k and not (o["done"] and k in ("shell", "mush")) for o in s.it)
    def names(s):
        q = {"위로": lambda: s.go(0), "오른쪽": lambda: s.go(1), "아래로": lambda: s.go(2), "왼쪽": lambda: s.go(3), "앞으로": s.go, "왼쪽돌기": lambda: s.turn(-1), "오른쪽돌기": lambda: s.turn(1), "줍기": lambda: s.act("pick", "shell", "mush"), "물주기": lambda: s.act("water", "flower"), "심기": lambda: s.act("plant", "spot"),
             "앞이비었나": lambda: (s.tick(), s.free(s.d))[1], "말랐나": lambda: (s.tick(), any(o["x"] == s.x and o["y"] == s.y and (o["k"] == "cactus" or o["k"] == "flower" and not o["done"] and not o["v"]) for o in s.it))[1], **{n: (lambda k=k: s.here(k)) for n, k in dict(꽃인가="flower", 버섯인가="mush", 조개인가="shell", 빨강인가="red", 파랑인가="blue", 깃발인가="flag").items()}}
        for a, b in dict(위로="up", 오른쪽="right", 아래로="down", 왼쪽="left", 앞으로="forward", 왼쪽돌기="turn_left", 오른쪽돌기="turn_right", 줍기="pick", 물주기="water", 심기="plant", 앞이비었나="is_clear", 말랐나="is_dry", 꽃인가="is_flower", 버섯인가="is_mushroom", 조개인가="is_shell", 빨강인가="is_red", 파랑인가="is_blue", 깃발인가="is_flag").items(): q[b] = q[a]
        return q
    def won(s): f = next((o for o in s.it if o["k"] == "flag"), None); return (not f or (f["x"], f["y"]) == (s.x, s.y)) and not any(o["k"] in ("shell", "mush", "flower", "spot") and not o["done"] and not o["v"] for o in s.it)



class Dat:
    """뒤 네 섬의 세계도 규칙대로 따로 쓴 것(빛 배우기는 각도를 다 돌려 가장 넉넉한 줄을 찾는다)"""
    WH = "가나다라마바사아자차카타파하"
    def __init__(s, L, v, words): m = {**L, **((L.get("v") or [{}])[v])}; s.m, s.words, s.ev, s.n, s.box, s.books = m, words, [], 0, list(m.get("box", [])), list(m.get("books", [])); s.ship, s.cart, s.open, s.sent, s.said, s.took, s.lit, s.q = [], [], [], [], None, -1, {}, (0, 0, 0)
    def log(s, k, x=None):
        s.n += 1; s.ev.append([k, x])
        if s.n > 4000: raise RuntimeError("끝나지 않음")
    def put(s, to, k, x):
        i = next((i for i, b in enumerate(s.box) if b == x and i not in s.ship and i not in s.cart), None)
        if i is None: raise RuntimeError("없는 짐")
        to.append(i); s.log(k, x)
    def look(s, i): s.open.append(i); s.log("open", s.m["chest"][i]); return s.m["chest"][i]
    def take(s, i): assert i in s.open; s.took = i; s.log("take", s.m["chest"][i])
    def swap(s, i): s.books[i], s.books[i + 1] = s.books[i + 1], s.books[i]; s.log("swap", i)
    def send(s, x): assert isinstance(x, int); s.sent.append(x); s.log("send", x)
    def tell(s, x): s.said = x; s.log("tell", x)
    def shift(s, t, k): t = "".join(s.WH[(s.WH.index(c) + k) % 14] if c in s.WH else c for c in t); s.log("spin", t); return t
    def yes(s, p): return s.q[0] * p[0] + s.q[1] * p[1] + s.q[2] > 0
    def wrong(s, i): return s.yes(s.m["sea"][i]) != bool(s.m["sea"][i][2])
    def nudge(s, i): p = s.m["sea"][i]; d = p[2] - s.yes(p); s.q = (s.q[0] + d * p[0], s.q[1] + d * p[1], s.q[2] + d); s.log("nudge", i)
    def learn(s, _=None):
        best = -9
        for a in range(720):
            c, z = math.cos(a * math.pi / 360), math.sin(a * math.pi / 360); lo, hi = min(p[0] * c + p[1] * z for p in s.m["ex"] if p[2]), max(p[0] * c + p[1] * z for p in s.m["ex"] if not p[2])
            if lo - hi > best: best = lo - hi; s.q = (c, z, -(lo + hi) / 2)
        s.log("learn"); return 1
    def names(s):
        m, o = s.m, {}
        for ko, en, f in (("싣기", "load", lambda x: s.put(s.ship, "load", x)), ("수레", "cart", lambda x: s.put(s.cart, "cart", x)), ("알리기", "tell", s.tell), ("열기", "look", s.look), ("들기", "take", s.take), ("바꾸기", "swap", s.swap), ("보내기", "send", s.send), ("돌리기", "shift", s.shift), ("아는말", "is_word", lambda t: t in s.words), ("틀린것있나", "any_wrong", lambda: any(s.wrong(i) for i in range(len(m["sea"])))), ("틀렸나", "is_wrong", s.wrong), ("밀기", "nudge", s.nudge), ("배우기", "learn", s.learn), ("배인가", "is_ship", lambda i, *_: s.yes(m["sea"][i])), ("길비추기", "guide", lambda i: (s.lit.__setitem__(i, "guide"), s.log("guide", i))), ("종치기", "ring", lambda i: (s.lit.__setitem__(i, "ring"), s.log("ring", i)))): o[ko] = o[en] = f
        for ko, en, k in (("상자들", "boxes", s.box if "box" in m else None), ("찾는책", "target", m.get("t") if "chest" in m else None), ("책", "book", 0 if "chest" in m else None), ("책들", "books", s.books if "books" in m else None), ("낱말", "word", m.get("word")), ("암호", "code", m.get("code")), ("편지", "letter", m.get("letter")), ("바다", "sea", list(range(len(m["sea"]))) if "sea" in m else None), ("보기들", "examples", 1)):
            if k is not None: o[ko] = o[en] = k
        return o
    def won(s, g):
        m, B = s.m["goal"], lambda a: [s.box[i] for i in a]
        return all((("ship" not in m) or (sorted(B(s.ship)) == sorted(m["ship"]) if m.get("any") else B(s.ship) == m["ship"]), "cart" not in m or sorted(B(s.cart)) == sorted(m["cart"]), "say" not in m or s.said == m["say"], all(g.get(k) == v for k, v in m.get("v", {}).items()), "take" not in m or s.took == m["take"], not m.get("once") or len(s.open) <= m["once"], not m.get("sort") or s.books == sorted(s.books), "sent" not in m or s.sent == m["sent"], not m.get("line") or not any(s.wrong(i) for i in range(len(s.m["sea"]))), not m.get("lit") or all(s.lit.get(i) == ("guide" if p[2] else "ring") for i, p in enumerate(s.m["sea"]))))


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
    fails, part = [], os.environ.get("PART") or "a b c d e f g h i j"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def page(w=390, h=844, sv=None, q="?t", raw=None, ctx=None):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True); p = c.new_page(); p.errs = []
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("requestfailed", lambda r: p.errs.append("못 받음 " + r.url[-60:]) if "favicon" not in r.url else None); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None)
            p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None or sv: p.add_init_script('localStorage.getItem("koding1")||localStorage.setItem("koding1",%s)' % json.dumps(raw if raw is not None else json.dumps({"v": 1, "mute": True, "talk": False, "mode": 1, **sv})))
            p.goto(base + "games/koding/index.html" + q); p.wait_for_function("()=>window.K", timeout=60000); p.wait_for_timeout(500); return c, p
        def box(p, q, n=0): return p.evaluate("([q,n])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}", [q, n])
        def tap(p, q, ms=120, n=0):
            r = box(p, q, n)
            if not r: print("   없음", q); return False
            p.touchscreen.tap(r[0], r[1]); p.wait_for_timeout(ms); return True
        def idle(p): p.wait_for_function("()=>K.G.st!=='run'", timeout=90000)
        fast = "()=>{K.V.rate=14}"
        # ── a: 셈 ──
        if "a" in part:
            c, p = page(); D = p.evaluate("()=>K.LV.filter(l=>l.ch<4).map(l=>({id:l.id,map:l.map,at:l.at,it:l.it,v:l.v,src:K.toPy(l.sol,l.fns).src,en:K.toPy(l.sol,l.fns,1).src,best:l.best,slot:l.slot,ev:K.play(l,K.toPy(l.sol,l.fns).src,{ev:1}),pre:K.play(l,K.toPy(l.pre,l.start).src).ok,bug:l.bug||0,ch:l.ch,pal:l.pal}))"); bad = []
            for L in D:
                for src in (L["src"], L["en"]):
                    ev = []
                    for v in range(len(L["v"] or [1])):
                        W = Isl(L, v)
                        try: exec(compile(src, L["id"], "exec"), {**W.names(), "__builtins__": __builtins__})
                        except Exception as e: bad.append((L["id"], v, str(e)))
                        if not W.won(): bad.append((L["id"], v, "못 깸"))
                        ev += W.ev
                    if [[e["k"], e["x"], e["y"], e["d"]] for e in L["ev"]["ev"]] != ev: bad.append((L["id"], "걸음이 다름"))
                    if not L["ev"]["ok"]: bad.append((L["id"], "게임에서 못 깸"))
            ok("서른한 판의 답을 진짜 파이썬으로 돌려도 걸음이 똑같다(한글·영어 이름 모두)", len(D) == 31 and not bad); bad and print("   ", bad[:6])
            ok("고장 난 판은 처음에 안 되고, 다른 판도 미리 놓인 조각만으로는 안 됨(보기 판 2-1 빼고)", all(not L["pre"] or L["id"] == "2-1" for L in D))
            ok("답 조각이 빈칸 안에 다 들어감", all(not L["slot"] or L["best"] <= L["slot"] for L in D)); steps = [L["best"] for L in D]; ok("첫 장 조각 수는 앞 판보다 하나까지만 는다", all(b - a <= 1 for a, b in zip(steps[:8], steps[1:8]))); ok("한 판에 고를 조각은 다섯까지", all(len(L["pal"]) <= 5 for L in D)); c.close()
        # ── b: 손 그림만 ──
        if "b" in part:
            c, p = page(q="?t&m=0"); p.evaluate(fast); n = 0; seen = []; r = p.wait_for_function("()=>document.getElementById('hand').classList.contains('on')", timeout=5000)
            def hand(): return p.evaluate("()=>{const h=document.getElementById('hand');if(!h.classList.contains('on'))return null;const m=/translate\\(([\\d.]+)px, ?([\\d.]+)px/.exec(h.style.transform);return [+m[1],+m[2]]}")
            for _ in range(200):
                p.wait_for_function("()=>K.G.st!=='run'&&document.getElementById('hand').classList.contains('on')||document.getElementById('modal').classList.contains('on')||document.querySelector('.qx-c.on')", timeout=60000)
                if tap(p, '.qx-c.on .ok', 400) if p.evaluate("()=>!!document.querySelector('.qx-c.on')") else False: continue
                if p.evaluate("()=>document.getElementById('modal').classList.contains('on')"): break
                p.wait_for_timeout(260); h = hand()
                if not h: continue
                lv = p.evaluate("()=>K.G.L&&K.G.L.id"); lv in seen or seen.append(lv); p.touchscreen.tap(*h); n += 1; p.wait_for_timeout(170)
            d = p.evaluate("()=>Object.keys(K.SV.d)"); ok(f"손 그림이 가리키는 데만 {n}번 눌러 첫 섬 여덟 판을 끝까지", len(d) == 8); print("   ", d, p.errs[:3]); ok("첫 섬을 다 하면 축하 창", p.evaluate("()=>document.getElementById('modal').classList.contains('on')")); c.close()
            # 나머지 판: 손이 가리킬 곳(다음에 할 일)만 눌러 깬다
            c, p = page(q="?t&m=1"); p.evaluate(fast); bad = []
            for i in p.evaluate("()=>K.LV.filter(l=>l.ch>0&&l.ch<4).map(l=>l.id)"):
                p.evaluate("i=>K.open(i)", i); p.wait_for_timeout(150)
                for _ in range(60):
                    s = p.evaluate("()=>{const e=K.spot();if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return [x,y,!!t&&(e===t||e.contains(t)),e.id,t&&(t.id||t.outerHTML.slice(0,120))]}")
                    if not s or not s[2]: bad.append((i, s)); break
                    p.touchscreen.tap(s[0], s[1]); p.wait_for_timeout(240)   # 조각이 날아가 놓일 때까지
                    if s[3] == "go": break
                idle(p); p.wait_for_timeout(60)
                if p.evaluate("()=>K.G.st") != "res": bad.append((i, p.evaluate("()=>document.getElementById('why').textContent")))
            ok("둘째 섬부터 스물세 판도 가리키는 데만 눌러 모두 깸", not bad); bad and print("   ", bad[:5]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
        # ── c: 손맛 ──
        if "c" in part:
            R = random.Random(3)
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390)):
                hit = tot = 0; small = []; c, p = page(w, h, q="?t&m=1&lv=1-8"); [tap(p, f'#tray [data-p="{x}"]') for x in ">>>"]
                for lv, seq in (("1-8", None), ("2-7", "R>"), ("3-3", "R>E"), ("4-4", "ff")):
                    if seq: p.evaluate("i=>K.open(i)", lv); p.wait_for_timeout(300); [tap(p, f'#tray [data-p="{x}"]') for x in seq]
                    for x, y, W, H, k in p.evaluate("()=>[...document.querySelectorAll('#tray button,#btns button')].filter(e=>e.getClientRects().length).map((e,i)=>{e.dataset.q=i;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height,i]})"):
                        W < 56 or H < 56 and small.append((lv, round(W), round(H)))
                        for _ in range(30): a, m = R.uniform(0, 6.283), 24 * math.sqrt(R.random()); tot += 1; hit += p.evaluate("([x,y,k])=>{const e=document.elementFromPoint(x,y),b=e&&e.closest('[data-q]');return !!b&&b.dataset.q==k}", [x + m * math.cos(a), y + m * math.sin(a), k])
                ok(f"{w}×{h} 손가락이 24px 빗나가도 {hit / tot * 100:.1f}% 뜻대로", hit / tot >= .95 and not small); small and print("   ", small[:4]); c.close()
            c, p = page(q="?t&m=1&lv=2-7")
            def drag(a, b_):
                cd = c.new_cdp_session(p); T = lambda t, q: cd.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": q[0], "y": q[1]}] if q else []}); T("touchStart", a); [(T("touchMove", (a[0] + (b_[0] - a[0]) * k / 8, a[1] + (b_[1] - a[1]) * k / 8)), p.wait_for_timeout(16)) for k in range(1, 9)]; T("touchEnd", None); p.wait_for_timeout(280)
            m = lambda: p.evaluate("()=>K.G.P.m.map(b=>b.k+(b.d??''))"); t = box(p, '#tray [data-p=">"]'); g = box(p, "#st .gh"); drag(t[:2], (g[0], g[1] + 46)); ok("통에서 끌어 빈칸에 놓기", m() == ["mv1"])
            t = box(p, '#tray [data-p="^"]'); f = box(p, "#st .pc"); drag(t[:2], (f[0] - f[2] / 2, f[1] + 46)); ok("끌어서 조각 앞에 끼우기", m() == ["mv0", "mv1"]); f = box(p, "#st .pc", 0); g = box(p, "#st .gh"); drag(f[:2], (g[0], g[1] + 46)); ok("놓은 조각을 끌어 자리 바꾸기", m() == ["mv1", "mv0"])
            f = box(p, "#st .pc", 0); t = box(p, "#tray"); drag(f[:2], (200, t[1])); ok("통으로 끌면 빠짐", m() == ["mv0"]); drag(box(p, '#tray [data-p="R"]')[:2], (200, 200)); ok("엉뚱한 데 놓으면 아무 일도 없음", m() == ["mv0"]); tap(p, "#undo"); ok("되돌리기로 살아남", m() == ["mv1", "mv0"])
            tap(p, '#st [data-u]'); tap(p, '#tray [data-a="into"]'); tap(p, '#tray [data-p="R"]'); tap(p, '#tray [data-p=">"]'); ok("앞에 넣기 → 끈 → 끈 안에 저절로", p.evaluate("()=>K.G.P.m[0].k==='rep'&&K.G.P.m[0].b.length===1&&K.G.P.m.length===3")); tap(p, "#st .hd"); tap(p, '#tray [data-a="inc"]'); tap(p, '#tray [data-a="inc"]'); ok("끈 숫자 올리기", p.evaluate("()=>K.G.P.m[0].n") == 4)
            r = box(p, "#undo"); cd = c.new_cdp_session(p); cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": r[0], "y": r[1]}]}); p.wait_for_timeout(900); cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); p.wait_for_timeout(200); ok("길게 누르면 모두 비움, 되돌리면 살아남", m() == [] and tap(p, "#undo", 200) and len(m()) == 3); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
        # ── d: 틀렸을 때와 도움 ──
        if "d" in part:
            c, p = page(q="?t&m=1"); p.evaluate(fast); bad = []; put = "([i,s])=>{K.open(i);const t=K.T(s);K.G.P.m=K.tag(t);K.render();K.run()}"
            W = [("1-1", ">>", "길이 없어요"), ("1-4", "^", "길이 없어요"), ("1-4", ">>", "칸 남았어요"), ("1-5", "p", "주울 것이 없어요"), ("1-5", "v>>", "조개가 1개"), ("1-5", "v>pp", "주울 것이 없어요"), ("1-6", ">^^", "길이 없어요"), ("1-8", ">>>^", "길이 없어요"), ("2-2", "3[^]", "1칸 남았어요"), ("2-3", "2[>p]", "조개가 1개"), ("2-4", "4[^>]", "길이 없어요"), ("2-4", "4[>^]>", "길이 없어요"), ("2-7", "4[>]2[^]", "1칸 남았어요"), ("3-2", "5[>w]", "꽃이 없어요"), ("3-2", "5[>]", "목마른 꽃이"), ("3-3", "4[>?flower[p:w]]", "없어요"), ("3-6", "3[>]", "2번 자리"), ("3-6", "~flag[]", "끝나지 않고"), ("3-8", "~flag[>?dry[w]]", "선인장"), ("3-8", "~flag[>?flower[w]]", "이미 활짝"), ("4-1", "fff", "길이 없어요"), ("4-4", "o", "심는 자리가 아니에요")]
            p.evaluate("async()=>{K.T=(await import('./levels.js')).T;const e=await import('./edit.js');K.tag=e.tag;K.render=e.render}")
            for i, s, t in W:
                p.evaluate(put, [i, s]); p.wait_for_timeout(40); idle(p); r = p.evaluate("()=>[K.G.st,document.getElementById('why').textContent,document.getElementById('why').classList.contains('on'),K.G.P.m.length]")
                if r[0] != "edit" or t not in r[1] or not r[2] or not r[3]: bad.append((i, s, r))
            ok(f"일부러 틀린 명령 {len(W)}가지: 까닭을 말하고, 명령은 그대로 남음", not bad); bad and print("   ", bad[:6])
            p.evaluate(put, ["1-6", ">^>^"]); idle(p); p.wait_for_timeout(100); ok("부딪힌 조각이 표시되고 되감기가 나옴", p.evaluate("()=>!!document.querySelector('#st .bad')&&document.getElementById('tl').classList.contains('on')")); p.evaluate("()=>{const t=document.getElementById('tr');t.value=1;t.dispatchEvent(new Event('input'))}"); p.wait_for_timeout(200); ok("되감으면 로봇이 첫 걸음 자리로", p.evaluate("()=>[K.V.R.x,K.V.R.y]") == [1, 2]); tap(p, "#st .pc", 150, 3); ok("조각을 만지면 바꿀 것이 나옴", p.evaluate("()=>!!document.querySelector('#tray [data-a^=\"swap\"]')"))
            tap(p, '#tray [data-a^="swap"]'); ok("고치면 로봇이 처음 자리로", p.evaluate("()=>[K.V.R.x,K.V.R.y,K.G.W.steps]") == [0, 2, 0])
            p.evaluate("()=>K.open('2-7')"); p.wait_for_timeout(200); tap(p, "#help", 200); a = p.evaluate("()=>K.V.hint.length"); tap(p, "#help", 200); n = p.evaluate("()=>K.G.P.m.length"); tap(p, "#help", 200); e = p.evaluate("()=>K.todo().a"); ok("도움 셋: 발자국 절반 → 앞 조각 → 다 놓아 줌", 2 <= a < 7 and n == 1 and e == "go"); tap(p, "#go"); idle(p); ok("도움으로 놓은 것도 그대로 돌아감", p.evaluate("()=>K.G.st") == "res")
            p.evaluate("()=>{K.SV.w={};K.open('1-6')}"); p.wait_for_timeout(150); p.evaluate("()=>{K.V.rate=1}"); [tap(p, f'#tray [data-p="{x}"]', 60) for x in ">^>"]; tap(p, "#one", 1200); x = p.evaluate("()=>[K.G.st,K.G.W.x,K.G.W.y,!!K.G.wait]"); ok("한 걸음만 가고 기다림", x[0] == "run" and x[3] and x[1:3] in ([1, 2], [1, 1])); tap(p, "#one", 1200); tap(p, "#undo", 200); ok("멈추면 처음 자리, 명령은 그대로", p.evaluate("()=>[K.G.st,K.G.P.m.length,K.G.W.x]") == ["edit", 3, 0]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
        # ── e: 저장·미션 ──
        if "e" in part:
            c, p = page(sv={"lv": "1-6", "d": {k: {"n": 9, "s": 9, "h": 0, "f": 0} for k in ("1-1", "1-2", "1-3", "1-4", "1-5")}}, q=""); t = p.evaluate("()=>document.getElementById('big').textContent"); ok("첫 화면 단추가 하던 판을 말함", "이어서" in t and "두 번 꺾기" in t); tap(p, "#big", 900); [tap(p, f'#tray [data-p="{x}"]') for x in ">^>"]; p.reload(); p.wait_for_function("()=>window.K"); p.wait_for_timeout(500); tap(p, "#big", 900); ok("새로고침해도 놓은 조각 그대로", p.evaluate("()=>[K.G.L.id,K.G.P.m.length]") == ["1-6", 3])
            tap(p, "#back", 300); ok("뒤로 = 첫 화면", p.evaluate("()=>K.G.st") == "home"); tap(p, "#isl .i1", 300); ok("안 간 섬은 '이미 알아요'가 있음", "이미 알아요" in p.evaluate("()=>document.getElementById('modal').textContent") and p.evaluate("()=>document.querySelectorAll('#modal .gr button:not([disabled])').length") == 0); tap(p, '#modal [data-a="k"]', 700); ok("누르면 그 섬이 통째로 열림", p.evaluate("()=>K.G.L.ch") == 1); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
            for raw in ("{", '{"v":1,"d":5,"w":"x","lv":77,"mode":"a"}', '{"v":1,"mode":1,"lv":"9-9","w":{"1-1":{"m":3}},"d":{}}', '{"v":1,"mode":1,"lv":"1-1","w":{"1-1":{"m":[{"k":"없는것"}],"f":null}},"d":{}}'): c, p = page(raw=raw, q=""); tap(p, "#big", 500); p.evaluate("()=>document.querySelector('#modal.on [data-a=\"m:1\"]')?.click()"); p.wait_for_timeout(500); g = p.evaluate("()=>K.G.st"); tap(p, '#tray [data-p]'); ok("망가진 저장도 열림 " + raw[:26], g == "edit" and not p.errs); p.errs and print("   ", p.errs[:2]); c.close()
            c, p = page(q="?t&m=1"); p.evaluate(fast); ok("미션 스무 가지", p.evaluate("()=>K.Q.n") == 20)
            def win(i, extra=""): p.evaluate("([i,x])=>{K.open(i);const G=K.G;G.P={m:K.tag(JSON.parse(JSON.stringify(G.L.sol))),f:Object.fromEntries(G.L.fns.filter(f=>!f.fix).map(f=>[f.i,K.tag(JSON.parse(JSON.stringify(f.b)))]))};if(x==='f')G.fails=1;K.render();K.run()}", [i, extra]); p.wait_for_timeout(60); idle(p); p.wait_for_timeout(60)
            p.evaluate("async()=>{const e=await import('./edit.js');K.tag=e.tag;K.render=e.render}"); [win(i) for i in ("1-1", "1-5", "1-7")]; p.wait_for_function("()=>/robot2/.test(K.V.rb.src)", timeout=20000); ok("첫 장 셋을 깨면 로봇 새 옷", p.evaluate("()=>K.Q.has(0)&&K.SV.skin===1&&/robot2/.test(K.V.rb.src)")); win("2-4"); p.evaluate("()=>K.Q.rew()"); win("2-5", "f"); p.evaluate("()=>{K.SV.code=1}"); win("2-7"); win("2-8"); ok("둘째 장을 깨면 꽃 발자국", p.evaluate("()=>K.Q.has(1)&&K.V.flowers===1")); [win(i) for i in ("3-2", "3-6", "4-4", "4-7")]; p.wait_for_function("()=>/robot3/.test(K.V.rb.src)", timeout=20000); ok("열한 가지를 다 깨면 금빛 로봇", p.evaluate("()=>K.Q.k===11&&/robot3/.test(K.V.rb.src)")); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
        # ── f: 화면 크기 ──
        if "f" in part:
            J = "()=>{const o=[],V=[...document.querySelectorAll('button,#goal span,#why.on span,h1,h2')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&r.height&&s.visibility!=='hidden'&&!e.closest('.off')&&!e.closest('#hand')&&!e.closest('.qx-l:not(.on)')&&!e.closest('.qx-c:not(.on)')});for(const e of V){const r=e.getBoundingClientRect();if(e.closest('#st,#code,.pyb,#modal'))continue;if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)o.push('밖 '+(e.id||e.textContent.slice(0,12)))}for(const e of document.querySelectorAll('#pan small,#pan b,#pan em,#pan span,#menu small,#menu b,#top b,#top small,#modal *')){if(!e.getClientRects().length||e.children.length||!e.textContent.trim())continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<13.9)o.push('작은 글씨 '+f+' '+e.textContent.slice(0,10));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.closest('#nm,.qx-s'))o.push('글이 넘침 '+e.textContent.slice(0,12))}for(const t of document.querySelectorAll('#tray small')){const a=t.getBoundingClientRect(),b=t.closest('button,.nv').getBoundingClientRect();if(a.width&&(a.left<b.left-1||a.right>b.right+1))o.push('이름이 단추 밖 '+t.textContent)}if(document.documentElement.scrollWidth>innerWidth+1)o.push('옆으로 밀림');return o}"
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390)):
                c, p = page(w, h, q="?t&m=1"); o = p.evaluate(J); tap(p, "#isl .i0", 300); o += p.evaluate(J); p.evaluate("()=>document.getElementById('modal').classList.remove('on')"); p.evaluate(fast)
                for i in p.evaluate("()=>K.LV.filter(l=>l.ch<4).map(l=>l.id)"):
                    p.evaluate("i=>K.open(i)", i); p.wait_for_timeout(90); o += [i + " " + x for x in p.evaluate(J)]; r = p.evaluate("()=>{const W=K.G.W,V=K.V,c=V.aim();let bad=0;for(let y=0;y<W.hh;y++)for(let x=0;x<W.w;x++){const h=W.h(x,y);if(h<0)continue;const q=V.pr(x,y,h),X=c.x+q[0]*c.s,Y=c.y+q[1]*c.s,b=V.box;if(X-c.s*.4<b.x||X+c.s*.4>b.x+b.w||Y<b.y||Y+c.s*.3>b.y+b.h+2)bad++}return [bad,Math.round(c.s)]}")
                    if r[0]: o.append(f"{i} 길 {r[0]}칸이 가려짐")
                    if r[1] < (34 if h <= 640 else 38): o.append(f"{i} 칸이 작음 {r[1]}")
                p.evaluate("()=>{K.open('3-8');K.G.help=2;document.getElementById('help').click()}"); p.wait_for_timeout(200); tap(p, "#st .k-if .hd"); o += ["고르기 " + x for x in p.evaluate(J)]; tap(p, "#st .k-if .hd"); tap(p, "#go"); idle(p); p.wait_for_timeout(100); o += ["깸 " + x for x in p.evaluate(J)]; ok(f"{w}×{h} 서른한 판 모두 화면 안, 글씨 14 이상, 길이 안 가려짐", not o and not p.errs); (o or p.errs) and print("   ", sorted(set(o))[:10], p.errs[:3]); c.close()
        spot = "()=>{const s=K.G.st==='hand'?K.H&&K.H.spot():K.G.st==='edit'?K.spot():null;if(!s)return null;if(Array.isArray(s))return [s[0],s[1],1,'cv'];s.scrollIntoView({block:'nearest'});const r=s.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return [x,y,!!t&&(s===t||s.contains(t)),s.id,t&&t.outerHTML.slice(0,90)]}"
        def follow(p, i, mx=160):   # 손이 가리키는 데만 눌러 한 판
            p.evaluate("i=>K.open(i)", i); p.wait_for_timeout(500); none = n = 0
            while n < mx and none < 90:
                if p.evaluate("()=>K.G.st") == "res": return n
                s = p.evaluate(spot) if p.evaluate("()=>K.G.st") in ("edit", "hand") else None
                if not s: none += 1; p.wait_for_timeout(90); continue
                if not s[2]: return ["가려짐", s]
                none = 0; n += 1; p.touchscreen.tap(s[0], s[1]); p.wait_for_timeout(240 if p.evaluate("()=>K.G.st") == "edit" else 80)
                if s[3] == "go": idle(p); p.wait_for_timeout(80); return n if p.evaluate("()=>K.G.st") == "res" else ["못 깸", p.evaluate("()=>document.getElementById('why').textContent")]
            return ["멈춤", p.evaluate("()=>K.G.st"), n]
        SET = "async()=>{const e=await import('./edit.js');K.tag=e.tag;K.render=e.render;K.ST=(await import('./data.js'))}"
        put2 = "([i,a])=>{K.open(i);const g=q=>q.map(x=>typeof x==='string'?{k:'st',s:x}:{k:'bx',s:x[0],b:g(x.slice(1))});K.G.P.m=K.tag(g(a));K.render();K.run()}"
        # ── g: 자료 판의 셈 ──
        if "g" in part:
            c, p = page(); D = p.evaluate("async()=>{const w=(await import('./data.js')).WORDS;return {w,L:K.LV.filter(l=>l.ch>3&&l.k!=='hand'&&!l.h&&l.sol).map(l=>({id:l.id,L:JSON.parse(JSON.stringify(l)),src:K.toPy(l.sol,l.fns||[]).src,en:K.toPy(l.sol,l.fns||[],1).src,ev:K.play(l,K.toPy(l.sol,l.fns||[]).src,{ev:1}),en_:K.play(l,K.toPy(l.sol,l.fns||[],1).src).ok,pre:K.play(l,K.toPy(l.pre||[],l.start||[]).src).ok}))}}"); bad = []; tot = 0
            for q in D["L"]:
                L, js = q["L"], q["ev"]["ev"]
                for src in (q["src"], q["en"]):
                    ev = []
                    for v in range(len(L.get("v") or [1])):
                        W = Dat(L, v, D["w"]); g = {**W.names(), "__builtins__": __builtins__}; tot += 1
                        try: exec(compile(src, L["id"], "exec"), g)
                        except Exception as e: bad.append((L["id"], v, repr(e)))
                        if src is q["src"] and not W.won(g): bad.append((L["id"], v, "못 깸"))
                        ev += W.ev
                    if [[e["k"], e.get("i") if e["k"] in ("swap", "nudge", "guide", "ring") else e.get("u")] for e in js] != ev: bad.append((L["id"], "걸음이 다름", len(js), len(ev)))
                if not q["ev"]["ok"] or not q["en_"]: bad.append((L["id"], "게임에서 못 깸"))
                if q["pre"]: bad.append((L["id"], "아무것도 안 해도 깸"))
            ok(f"뒤 네 섬 조각 판 {len(D['L'])}개의 답을 진짜 파이썬으로 {tot}번 돌려도 걸음이 똑같다(한글·영어 이름)", len(D["L"]) == 16 and not bad); bad and print("   ", bad[:6])
            N = p.evaluate("()=>K.LV.map(l=>l.id)"); ok("모두 예순 판, 뒤 네 섬은 스물아홉 판", len(N) == 60 and len([x for x in N if x[0] > "4"]) == 29 and len(set(N)) == 60)
            t = p.evaluate("async()=>{const D=await import('./data.js'),L=K.get?K.get('8-4'):K.LV.find(l=>l.id==='8-4'),W=(P,e)=>{const q=D.fit(e.map(i=>P[i]));return q?P.filter((x,i)=>!e.includes(i)&&D.side(q,x)!==x[2]).length:-1},T=K.LV.find(l=>l.id==='8-2');return [W(L.pts,L.pre0),W(L.pts,[...L.pre0,...L.good]),T.good.length,W(T.pts,T.good)]}"); ok("치우친 보기만으로는 틀리고, 골고루 두 개를 더하면 다 맞힘", t[0] > 0 and t[1] == 0 and t[2:] == [4, 0]); print("   ", t); ok("오류 없음", not p.errs); c.close()
        # ── h: 손이 가리키는 데만 ──
        if "h" in part:
            for mode in (0, 1):
                c, p = page(q=f"?t&m={mode}"); p.evaluate(fast); p.evaluate("()=>{K.SV.fast=1;K.SV.d={'1-1':{n:1,s:1,h:0,f:0}}}"); bad = []; tot = 0
                for i in p.evaluate("()=>K.LV.filter(l=>l.ch>3).map(l=>l.id)"):
                    r_ = follow(p, i); bad.append((i, r_)) if not isinstance(r_, int) else None; tot += r_ if isinstance(r_, int) else 0; f = p.evaluate("()=>K.G.fails")
                    if f and i not in ("8-4",): bad.append((i, "손대로 했는데 틀림", f))
                ok(f"{('어린이', '보통')[mode]}: 뒤 네 섬 스물아홉 판을 가리키는 데만 {tot}번 눌러 모두 깸", not bad); bad and print("   ", bad[:6]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
        # ── i: 틀렸을 때·되감기·장면·저장 ──
        if "i" in part:
            c, p = page(q="?t&m=1"); p.evaluate(fast); p.evaluate(SET); bad = []
            for i, a, t in (("5-1", ["c3", "loadc"], "실림"), ("5-5", ["s0", ["each"], "tells"], "답은 12"), ("5-3", ["n0", "telln"], "답은 3"), ("5-5", [["each", "sb"], "tells"], ""), ("5-6", ["m0", "loadm"], "실려야"), ("6-3", ["lr", ["until", "mid", "openm"], "takem"], "끝나지 않고"), ("6-5", [["pairs", "swap"]], ""), ("7-2", [["chars", "sendc"]], "전선은 글자를 몰라요"), ("7-5", [["turns", "turnk", "tellt"]], "답은"), ("7-6", ["lock3", "sendp", "open7"], "")):
                p.evaluate(put2, [i, a]); p.wait_for_timeout(60); idle(p); q = p.evaluate("()=>[K.G.st,document.getElementById('why').textContent,document.getElementById('why').classList.contains('on'),K.G.P.m.length]"); print("   ", i, q[1])
                if q[0] != "edit" or t not in q[1] or not q[1].strip() or not q[2] or not q[3]: bad.append((i, q))
            ok("일부러 틀린 자료 명령 열 가지: 까닭을 말하고 명령은 그대로", not bad); bad and print("   ", bad)
            p.evaluate(put2, ["6-5", [["pairs", "swap"]]]); idle(p); p.wait_for_timeout(200); b9 = p.evaluate("()=>K.G.W.books.slice()"); p.evaluate("()=>{const t=document.getElementById('tr');t.value=0;t.dispatchEvent(new Event('input'))}"); p.wait_for_timeout(250); b0 = p.evaluate("()=>K.G.W.books.slice()"); ok("되감으면 책도 처음 차례로", b9 != b0 and b0 == p.evaluate("()=>{const l=K.LV.find(l=>l.id==='6-5');return (l.v?l.v[0].books:l.books)}"))
            p.evaluate("()=>{K.SV.fast=1;K.open('8-4')}"); p.wait_for_timeout(700); tap(p, "#hp .bt.go", 200); p.wait_for_function("()=>/작은 배/.test(document.getElementById('hp').textContent)&&document.querySelector('#hp .bt')", timeout=20000); ok("8-4 그대로 시험 보면 작은 배를 틀렸다고 말해 줌", p.evaluate("()=>K.G.st") == "hand"); p.evaluate("()=>K.home()"); p.wait_for_timeout(300); ok("손판에서 뒤로 가도 첫 화면", p.evaluate("()=>K.G.st") == "home")
            vis = "()=>[...document.querySelectorAll('#isl .is')].filter(e=>e.getClientRects().length).map(e=>e.textContent.replace(/[·0-9/ ]/g,'').slice(0,3))"; p.evaluate("()=>K.home()"); tap(p, "#pg button", 350, 0); a = p.evaluate(vis); tap(p, "#pg button", 350, 1); b_ = p.evaluate(vis); ok("첫 화면 두 쪽에 섬 넷씩", len(a) == len(b_) == 4 and not set(a) & set(b_)); print("   ", a, b_)
            cd = c.new_cdp_session(p); T = lambda t, q=None: cd.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": q, "y": 380}] if q else []}); T("touchStart", 80); [T("touchMove", 80 + k * 30) for k in range(1, 8)]; T("touchEnd"); p.wait_for_timeout(400); ok("밀어서 앞쪽으로", p.evaluate(vis) == a)
            bad = []
            for k in range(4, 8):
                p.evaluate("k=>K.party(k)", k); seen, cap = set(), set()
                for _ in range(34): x = p.evaluate("()=>[[...document.querySelectorAll('#up .cl')].findIndex(e=>e.classList.contains('on')),document.getElementById('un').textContent]"); seen.add(x[0]); cap.add(x[1]); p.wait_for_timeout(130)
                if len(seen - {-1}) < 3 or len(cap) < 2: bad.append((k, seen, cap))
                p.evaluate("()=>document.querySelector('#modal .x').click()"); p.wait_for_timeout(150)
            ok("쓰임 장면 넷: 지금 도는 줄과 숫자가 따라 바뀜", not bad); bad and print("   ", bad)
            p.evaluate("()=>{for(const l of K.LV)if(l.ch<4)K.SV.d[l.id]={n:1,s:1,h:0,f:0}}"); [follow(p, i) for i in ("5-5", "5-6", "6-2", "6-8")]; p.wait_for_timeout(300); ok("넷째 미션 묶음: 파란 로봇", p.evaluate("()=>['sum','max','half','near'].every(k=>K.Q.done?K.Q.done(k):1)")); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:4]); c.close()
            c, p = page(q="?t&m=2"); see = "()=>[!!document.getElementById('code').getClientRects().length,!!document.getElementById('st').getClientRects().length]"; r_ = []
            for x in ("1-3", "5-6", "7-5"): p.evaluate("i=>K.open(i)", x); p.wait_for_timeout(400); r_.append(p.evaluate(see))
            ok("어른 모드는 판을 새로 열어도 파이썬 글로 보임", r_ == [[True, False]] * 3); tap(p, "#cd", 200); ok("< > 를 누르면 조각으로", p.evaluate(see) == [False, True]); ok("오류 없음", not p.errs); c.close()
            c, p = page(q="", sv={"lv": "7-4", "d": {k: {"n": 1, "s": 1, "h": 0, "f": 0} for k in ("1-1", "7-1", "7-2", "7-3")}}); ok("이어서 하기가 뒤쪽 섬의 하던 판을 말함", "이어서" in p.evaluate("()=>document.getElementById('big').textContent") and "글자 바퀴" in p.evaluate("()=>document.getElementById('big').textContent")); tap(p, "#big", 1200); ok("누르면 그 판", p.evaluate("()=>K.G.L.id") == "7-4"); ok("오류 없음", not p.errs); c.close()
        # ── j: 화면 크기 ──
        if "j" in part:
            J = "()=>{const o=[],w=innerWidth,h=innerHeight;for(const e of document.querySelectorAll('button,#goal span,#hp span,#hp b,#hp small,h1,h2')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||s.visibility==='hidden'||e.closest('.off,#hand,.qx-l:not(.on),.qx-c:not(.on),#st,#code,.pyb,#modal'))continue;const n=(e.id||e.className||e.tagName)+' '+e.textContent.trim().slice(0,10);if(r.x<-1||r.y<-1||r.right>w+1||r.bottom>h+1)o.push('밖 '+n+' '+Math.round(r.bottom)+'/'+h);if(e.textContent.trim()&&parseFloat(s.fontSize)<14)o.push('글씨 '+n);if(e.tagName==='BUTTON'&&e.closest('#hp')&&(r.width<48||r.height<56))o.push('작음 '+n+Math.round(r.width)+'x'+Math.round(r.height))}return o}"
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390)):
                c, p = page(w, h, q="?t&m=1"); o = ["첫 " + x for x in p.evaluate(J)]; tap(p, "#pg button", 250, 1) if box(p, "#pg button", 1) else None; o += ["둘째 " + x for x in p.evaluate(J)]; p.evaluate("()=>{K.SV.fast=1}")
                for i in p.evaluate("()=>K.LV.filter(l=>l.ch>3).map(l=>l.id)"):
                    p.evaluate("i=>K.open(i)", i); p.wait_for_timeout(420); o += [i + " " + x for x in p.evaluate(J)]; z = p.evaluate("()=>{const b=K.V.box,s=K.G.st==='hand'&&K.H.spot();return [b.w,b.h,Array.isArray(s)?s:null]}")
                    if z[1] < (125 if h == 640 else 170 if h > 400 else 200): o.append(f"{i} 무대가 낮음 {round(z[1])}")
                    if z[2] and not (0 < z[2][0] < w and 60 < z[2][1] < h): o.append(f"{i} 누를 자리가 밖 {z[2]}")
                ok(f"{w}×{h} 뒤 네 섬 스물아홉 판: 잘림 없음, 글씨 14 이상, 단추 넉넉", not o and not p.errs); (o or p.errs) and print("   ", o[:8], p.errs[:3]); c.close()
        b.close()
    print("ALL PASS" if not fails else f"FAIL {len(fails)}: {fails}"); sys.exit(1 if fails else 0)


main()
