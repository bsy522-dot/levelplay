"""타자 공방 — 두 엄지 스물네 판, 열 손가락 마흔여덟 판. 한글 조합을 파이썬 쪽 셈과 견주기, 배운 글쇠만 나오는지, 가리키는 데만 눌러 끝까지, 손가락이 빗나가도 맞는지,
진짜 자판 글쇠(한글 입력기가 켜져 있을 때 포함)로 끝까지, 폰 자판의 조합 중 글자·보내기, 하던 자리부터, 망가진 저장, 미션·선물, 다섯 화면 크기를 본다.
실행: python tests/test_taja.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g 로 나눠 돌린다"""
import functools, http.server, json, math, os, random, socketserver, sys, threading, unicodedata
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHO, JUNG, JONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", ["", *"ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"]
TWO = {"ㅘ": "ㅗㅏ", "ㅙ": "ㅗㅐ", "ㅚ": "ㅗㅣ", "ㅝ": "ㅜㅓ", "ㅞ": "ㅜㅔ", "ㅟ": "ㅜㅣ", "ㅢ": "ㅡㅣ", "ㄳ": "ㄱㅅ", "ㄵ": "ㄴㅈ", "ㄶ": "ㄴㅎ", "ㄺ": "ㄹㄱ", "ㄻ": "ㄹㅁ", "ㄼ": "ㄹㅂ", "ㄽ": "ㄹㅅ", "ㄾ": "ㄹㅌ", "ㄿ": "ㄹㅍ", "ㅀ": "ㄹㅎ", "ㅄ": "ㅂㅅ"}
ROWS = [("QWERTYUIOP", "ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ"), ("ASDFGHJKL", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ"), ("ZXCVBNM", "ㅋㅌㅊㅍㅠㅜㅡ")]; SHIFT = {"ㅃ": "ㅂ", "ㅉ": "ㅈ", "ㄸ": "ㄷ", "ㄲ": "ㄱ", "ㅆ": "ㅅ", "ㅒ": "ㅐ", "ㅖ": "ㅔ"}; PLACE = {j: "Key" + k for a, b in ROWS for k, j in zip(a, b)}


def strokes(t):
    """글 → 두벌식 글쇠 차례. 게임 코드를 보지 않고 유니코드 분해로 따로 셈한다"""
    out = []
    for c in t:
        d = unicodedata.normalize("NFD", c)
        if len(d) < 2 or not "가" <= c <= "힣": out.append(c); continue
        l, v, f = CHO[ord(d[0]) - 0x1100], JUNG[ord(d[1]) - 0x1161], JONG[ord(d[2]) - 0x11A7] if len(d) > 2 else ""
        for j in (l, v, f): out += list(TWO.get(j, j))
    return out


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
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None); p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None: p.add_init_script('localStorage.getItem("taja1")||localStorage.setItem("taja1",%s)' % json.dumps(raw))
            p.goto(base + "games/taja/index.html" + q); p.wait_for_function("()=>window.K", timeout=60000); p.wait_for_timeout(300); return c, p
        def tap(p, q, ms=150, n=0):
            r = p.evaluate("([q,n])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [q, n])
            if not r: print("   없음", q); return False
            p.touchscreen.tap(*r); p.wait_for_timeout(ms); return True
        def at(p, ms=3500):
            for _ in range(ms // 25):
                a = p.evaluate("()=>document.querySelector('#modal.on')?{end:1}:K.cur&&K.cur.at()")
                if a: return a
                p.wait_for_timeout(25)
        def level(p, i, press, cap=700):
            p.evaluate("i=>K.open(i,1)", i); p.wait_for_timeout(120)
            for _ in range(cap):
                a = at(p)
                if not a: return "멈춤"
                if a.get("end"): return p.evaluate("i=>K.SV.d[i]", i) or "기록 없음"
                press(p, a)
            return "안 끝남"
        def finger(p, a): p.touchscreen.tap(a["x"], a["y"]); p.wait_for_timeout(12)
        def key(p, a):
            if a.get("s"): p.keyboard.down("Shift"); p.keyboard.press(p.evaluate("j=>K.H.codeOf(j)[0]", a["j"])); p.keyboard.up("Shift")
            else: p.keyboard.press("AltRight" if a["c"] == "Lang1" else a["c"])
        # ── a: 셈 ──
        if "a" in part:
            c, p = page(); R = random.Random(7); syl = [chr(0xAC00 + R.randrange(11172)) for _ in range(6000)]; T = ["".join(syl[i:i + R.randint(1, 4)]) for i in range(0, 5990, 2)]; J = [strokes(t) for t in T]
            r = p.evaluate("T=>T.map(k=>K.H.compose(k))", J); bad = [(a, b_) for a, b_ in zip(T, r) if a != b_]; ok(f"글쇠 차례 → 글 {len(T)}개가 입력기와 같음", not bad); bad and print("   ", bad[:5])
            r = p.evaluate("T=>T.map(k=>K.H.keys(k))", T); ok("글 → 글쇠 차례도 같음", r == J)
            r = p.evaluate("L=>L.map(j=>K.H.codeOf(j))", list(PLACE) + list(SHIFT)); ok("글쇠 자리 서른셋이 두벌식 표준과 같음", [x[:2] for x in r] == [[PLACE[j], 0] for j in PLACE] + [[PLACE[SHIFT[j]], 1] for j in SHIFT])
            L = p.evaluate("()=>[...K.THUMB,...K.TEN].flatMap(c=>c.L).map(l=>({id:l.id,k:l.k,c:l.c,w:l.w||0,toy:l.toy||'',items:l.k=='half'||l.k=='pen'?0:Array.from({length:12},()=>K.makeItems(l,{ㅁ:[30,9,900]}))}))")
            ok("두 엄지 24판, 열 손가락 48판", sum(l["id"][0] == "u" for l in L) == 24 and sum(l["id"][0] == "t" for l in L) == 48)
            new, bad = ["ㅁㄴㅇㄹㅓㅏㅣ", "ㅂㅈㄷㄱ", "ㅋㅌㅊㅍ", "ㅅㅎㅠㅛㅗㅜ", "ㅕㅑㅐㅔ", "ㅡ", "ㅃㅉㄸㄲㅆㅒㅖ"], []
            en = ["asdfjkl", "qwer", "zxcv", "tgbyhn", "uiop", "m", "", ""]
            for l in L:
                if not l["items"]: continue
                have = set("".join((en if l["k"] == "en" else new)[:l["c"] + 1]) + " .,?!") if l["c"] < 7 else None
                for it in l["items"]:
                    if len(it) < 3 or len(set(it)) != len(it): bad.append((l["id"], "개수", it))
                    for w in it:
                        x = set(strokes(w.lower() if l["k"] == "en" else w)) - (have or set(strokes(w)))
                        if x: bad.append((l["id"], w, x))
            ok("열 손가락 길: 그 장까지 배운 글쇠만 나옴(판마다 열두 번 뽑아 봄)", not bad); bad and print("   ", bad[:5])
            bad = [(l["id"], w) for l in L if l["k"] == "half" for w in l["w"] if l["c"] < 2 and set(strokes(w)) & set(SHIFT)]; ok("두 엄지 1·2장에는 쌍 글쇠가 없음", not bad)
            miss = p.evaluate("()=>Promise.all(Object.keys(K.D.TOY).map(async t=>[t,(await fetch('./img/t/'+t+'.webp?v=1')).ok&&(await fetch('./img/t/'+t+'_r.webp?v=1')).ok])).then(a=>a.filter(x=>!x[1]).map(x=>x[0]))"); ok("장난감 그림이 모두 있음(색칠한 것·민나무)", not miss); miss and print("   ", len(miss), miss[:9]); p.errs = [e for e in p.errs if "없는 파일" not in e] if miss else p.errs
            got = p.evaluate("()=>{const s=new Set();for(const l of K.ALL||[...K.THUMB,...K.TEN].flatMap(c=>c.L)){(l.w||[]).forEach(w=>K.D.toyOf(w)&&s.add(K.D.toyOf(w)));l.toy&&s.add(l.toy)}return Object.keys(K.D.TOY).filter(t=>!s.has(t))}"); ok("어느 판에서도 안 나오는 장난감 없음", not got); got and print("   ", got)
            W = [("바다", "바디", ["ㅏ", "ㅣ"]), ("사과", "사고", None), ("닭", "달", None), ("안녕", "안영", ["ㄴ", "ㅇ"]), ("갈게요", "갈께요", ["ㄱ", "ㄲ"]), ("며칠", "몇일", ["ㅊ", "ㅇ"]), ("돼요", "되요", ["ㅐ", "ㅣ"]), ("한국", "항국", ["ㄴ", "ㅇ"]), ("사랑", "사람", ["ㅇ", "ㅁ"]), ("오리", "우리", ["ㅗ", "ㅜ"])]; bad = []
            for w, g, want in W:
                d = p.evaluate("([a,b])=>K.H.diff(a,b)", [w, g]); want is None or (want in d["bad"] or bad.append((w, g, d)))
            for t in ("바다", "닭이 운다", "꽃밭에서", "학교 앞 문구점", "괜찮아요"):   # 바르게 치는 동안에는 어느 순간에도 틀렸다고 하지 않는다
                k = strokes(t)
                for n in range(1, len(k) + 1):
                    d = p.evaluate("([a,b])=>K.H.diff(a,K.H.compose(b))", [t, k[:n]])
                    if d["bad"]: bad.append((t, n, d))
            ok("틀린 자모를 바르게 짚고, 바르게 치는 동안에는 짚지 않음", not bad); bad and print("   ", bad[:4]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3]); c.close()
        # ── b: 두 엄지, 반쪽 자판 열두 판 ──
        if "b" in part:
            c, p = page(q="?t&m=0"); bad = []
            for i in [f"u{a}-{n}" for a in (1, 2, 3) for n in (1, 2, 3, 4)]:
                r = level(p, i, finger); isinstance(r, dict) and r["s"] >= 2 and r["a"] == 100 or bad.append((i, r))
            ok("가리키는 데만 눌러 반쪽 자판 열두 판을 모두 끝냄", not bad); bad and print("   ", bad[:4]); n = p.evaluate("()=>Object.keys(K.SV.made).length"); ok(f"장난감 {n}개가 진열장에", n >= 49); ok("내 이름표에 쓴 이름이 남음", p.evaluate("()=>K.SV.name") == "나무")
            c2, q = page(); q.evaluate("()=>K.open('u1-2',1)"); q.wait_for_timeout(200); a = at(q); o = q.evaluate("()=>{const e=[...document.querySelectorAll('.co .kc')].find(e=>e.dataset.j=='ㅂ').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]}"); q.touchscreen.tap(*o); q.wait_for_timeout(150); r = q.evaluate("()=>[K.G.R.i,K.G.R.err,K.G.R.miss,K.cur.glow]"); ok("틀린 글쇠는 안 먹고, 맞는 글쇠가 빛남", r[0] == 0 and r[1] == 1 and r[2] == {"ㅇ>ㅂ": 1} and r[3] == 1); c2.close(); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3]); c.close()
        # ── c: 손맛 ──
        if "c" in part:
            R = random.Random(5)
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390)):
                c, p = page(w, h, q="?t&m=1"); hit = tot = 0; small = []; lo = 56 if h < 500 else 80 if w >= 820 else 62
                for i in ("u1-1", "u1-4", "u2-3", "u3-1", "u3-5"):
                    p.evaluate("i=>K.LV[i]&&K.open(i,1)", i); p.wait_for_timeout(200)
                    for _ in range(6):
                        a = at(p); s = p.evaluate("()=>[...document.querySelectorAll('.pn .kc')].filter(e=>!e.hidden).map(e=>[e.dataset.j,parseFloat(e.style.width),parseFloat(e.style.height)])"); small += [x for x in s if x[1] < lo or x[2] < lo]
                        P = [(a["x"] + m * math.cos(t), a["y"] + m * math.sin(t)) for t, m in ((R.uniform(0, 6.283), 24 * math.sqrt(R.random())) for _ in range(40))]
                        r = p.evaluate("P=>P.map(q=>K.cur.who(q[0],q[1]))", P); tot += 40; hit += sum(x == a["j"] for x in r); finger(p, a); p.wait_for_timeout(30)
                ok(f"{w}×{h} 손가락이 24px 빗나가도 {hit / tot * 100:.1f}% 뜻대로, 글쇠 {lo}px 넘음", hit / tot >= .95 and not small); small and print("   ", small[:3]); c.close()
            c, p = page(820, 1180, q="?t&m=1&lv=t1-3"); r = level(p, "t1-3", finger); ok("태블릿: 화면의 자판을 손으로 눌러도 끝까지", isinstance(r, dict)); c.close()
        # ── d: 열 손가락 ──
        if "d" in part:
            c, p = page(1180, 820, touch=False); bad = []
            for i in [f"t{a}-{n}" for a in range(1, 9) for n in range(1, 7)]:
                r = level(p, i, key); isinstance(r, dict) and r["a"] == 100 or bad.append((i, r))
            ok("진짜 자판으로 마흔여덟 판을 모두 끝냄", not bad); bad and print("   ", bad[:5]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3])
            p.evaluate("()=>K.open('t1-2',1)"); a = at(p); p.keyboard.press("KeyP"); r = p.evaluate("()=>[K.G.R.i,K.G.R.err]"); ok("틀리면 멈추고 한 번 센다", r == [0, 1]); p.evaluate("c=>dispatchEvent(new KeyboardEvent('keydown',{key:'Process',code:c,keyCode:229,bubbles:true}))", a["c"]); ok("한글 입력기가 켜져 있어도 글쇠를 알아봄", p.evaluate("()=>K.G.R.i+K.G.R.w") == 1)
            p.evaluate("()=>K.open('t1-2',1)"); a = at(p); p.evaluate("j=>dispatchEvent(new KeyboardEvent('keydown',{key:j,code:'',bubbles:true}))", a["j"]); ok("글쇠 자리를 안 알려 주는 자판도 글자로 알아봄", p.evaluate("()=>K.G.R.i+K.G.R.w") == 1)
            n = p.evaluate("()=>{const L=K.LV['t2-4'],J={ㅂ:[30,15,1200]};let a=0,b=0;const f=(it)=>it.join('').split('').flatMap(x=>K.H.keysOf(x)).filter(k=>k=='ㅂ').length/it.length;for(let i=0;i<80;i++){a+=f(K.makeItems(L,J));b+=f(K.makeItems(L,{}))}return [a/80,b/80]}"); ok(f"약한 글쇠가 더 자주 나옴(낱말마다 {n[1]:.2f} → {n[0]:.2f}번)", n[0] > n[1] * 1.3); c.close()
        # ── e: 내 폰 자판 ──
        if "e" in part:
            c, p = page(); cd = c.new_cdp_session(p); bad = []
            def ime(t):
                for ch in t:   # 안드로이드 자판처럼 글자마다 조합하다가 굳힌다
                    if "가" <= ch <= "힣":
                        k = strokes(ch)
                        for n in range(1, len(k) + 1): s = p.evaluate("k=>K.H.compose(k)", k[:n]); cd.send("Input.imeSetComposition", {"text": s, "selectionStart": len(s), "selectionEnd": len(s)})
                    cd.send("Input.insertText", {"text": ch})
            p.evaluate("()=>K.open('u4-1',1)"); p.wait_for_timeout(200); W = p.evaluate("()=>K.G.L.L"); ime(W[0]); r = p.evaluate("()=>[document.getElementById('ta').value,K.G.R.err,document.getElementById('sd').className]"); ok("조합하며 쳐도 실수로 세지 않고 보내기가 켜짐", r == [W[0], 0, "on"]); print("   ", r) if r[1] else None
            tap(p, "#sd", 200); r = p.evaluate("()=>[document.getElementById('ta').value,K.G.R.w,document.activeElement.id]"); ok("보낸 뒤 빈 칸에서 바로 이어 씀", r == ["", 1, "ta"]); ime(W[1][:-1]); s = strokes(W[1][-1]); cd.send("Input.imeSetComposition", {"text": W[1][-1], "selectionStart": 1, "selectionEnd": 1}); p.evaluate("()=>document.getElementById('ta').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:229,isComposing:true,bubbles:true}))"); ok("조합 중 Enter 는 보내지 않음", p.evaluate("()=>K.G.R.w") == 1); tap(p, "#sd", 1300); ok("조합 중에 보내기를 눌러도 글이 온전함", p.evaluate("()=>!!K.SV.d['u4-1']&&K.SV.d['u4-1'].a==100")); void = s
            for i in [f"u{a}-{n}" for a in (4, 5, 6) for n in (1, 2, 3, 4)]:
                p.evaluate("i=>K.open(i,1)", i); p.wait_for_timeout(120)
                for w in p.evaluate("()=>K.G.L.L"): p.fill("#ta", w); p.wait_for_timeout(40); tap(p, "#sd", 90)
                p.wait_for_timeout(1000); r = p.evaluate("i=>K.SV.d[i]", i); r and r["a"] == 100 and p.evaluate("()=>document.getElementById('modal').className") == "on" or bad.append((i, r))
            ok("내 폰 자판 열두 판을 모두 끝냄", not bad); bad and print("   ", bad[:4])
            p.evaluate("()=>K.open('u6-1',1)"); p.wait_for_timeout(150); p.fill("#ta", "네, 지금 출방할게요."); tap(p, "#sd", 150); a = p.evaluate("()=>[K.G.R.w,K.G.R.err]"); tap(p, "#sd", 200); ok("틀린 글은 한 번 짚어 주고, 한 번 더 누르면 보냄", a == [0, 1] and p.evaluate("()=>K.G.R.w") == 1); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3]); c.close()
        # ── f: 저장·미션 ──
        if "f" in part:
            c, p = page(q="?t&save&m=1&lv=u2-2")
            for _ in range(7): finger(p, at(p)); p.wait_for_timeout(20)
            p.wait_for_timeout(500); a = p.evaluate("()=>{const r=K.G.R;return [r.w,r.i,r.n]}"); p.reload(); p.wait_for_function("()=>window.K"); p.wait_for_timeout(400); ok("새로고침해도 치던 글자부터", p.evaluate("()=>{const r=K.G.R;return [r.w,r.i,r.n]}") == a and a[2] >= 6); p.goto(base + "games/taja/index.html"); p.wait_for_function("()=>window.K"); p.wait_for_timeout(300); ok("첫 화면 큰 단추가 '이어서'", "이어서" in p.inner_text("#big")); tap(p, "#big", 300); ok("누르면 하던 판", p.evaluate("()=>K.G&&K.G.L.id") == "u2-2"); c.close()
            c, p = page(1180, 820, q="?t&save&m=1&lv=t3-3", touch=False); [key(p, at(p)) for _ in range(9)]; p.wait_for_timeout(500); a = p.evaluate("()=>[K.G.R.items,K.G.R.w,K.G.R.i]"); p.reload(); p.wait_for_function("()=>window.K"); p.wait_for_timeout(400); ok("열 손가락도 같은 낱말, 같은 자리부터", p.evaluate("()=>[K.G.R.items,K.G.R.w,K.G.R.i]") == a); c.close()
            c, p = page(q="?t&save&m=1&lv=u6-1"); p.fill("#ta", "네, 지금"); p.wait_for_timeout(500); p.reload(); p.wait_for_function("()=>window.K"); p.wait_for_timeout(300); ok("쓰던 글도 그대로", p.input_value("#ta") == "네, 지금"); c.close()
            for raw in ("{", "[]", '{"v":1,"prog":{"u1-1":{"w":99}},"cur":{"thumb":"없음"},"d":5,"made":[1]}', '{"v":1,"mode":1,"cur":{"thumb":"u1-1","ten":"t1-2"},"prog":{"u1-1":7,"t1-2":{"w":3,"i":2,"n":1,"err":0,"t":0,"miss":{}}}}'):
                c, p = page(raw=raw, q=""); r = p.evaluate("()=>{K.open('u1-1');const a=!!K.cur.at();K.open('t1-2');return a&&!!K.cur.at()}"); ok(f"망가진 저장에도 열림 {raw[:24]}", r and not p.errs); p.errs and print("   ", p.errs[:2]); c.close()
            c, p = page(q="?t&m=1"); [level(p, i, finger) for i in ("u1-1", "u2-1")]; p.wait_for_timeout(400); D = lambda: p.evaluate("()=>K.Q.all.filter(m=>K.Q.done(m.id)).map(m=>m.id)"); r = D(); ok("첫 묶음 셋을 깨고 호두나무 글쇠를 받음", {"five", "bat", "clean"} <= set(r) and p.evaluate("()=>document.body.classList.contains('skin')")); r == [] or print("   ", r)
            [level(p, i, finger) for i in ("u3-1", "u3-4")]; p.evaluate("()=>K.open('u6-3',1)"); p.wait_for_timeout(200)
            for w in p.evaluate("()=>K.G.L.L"): p.fill("#ta", w); p.wait_for_timeout(30); tap(p, "#sd", 90)
            p.wait_for_timeout(1000); r = D(); ok("둘째 묶음 넷을 깨고 놋쇠 글자를 받음", {"run", "ss", "name", "en"} <= set(r) and p.evaluate("()=>document.body.classList.contains('brass')")); print("   ", r)
            for i in ("u5-3", "u6-4"):
                p.evaluate("i=>K.open(i,1)", i); p.wait_for_timeout(200)
                for w in p.evaluate("()=>K.G.L.L"): p.fill("#ta", w); p.wait_for_timeout(30); tap(p, "#sd", 90)
                p.wait_for_timeout(1000)
            for i in ("u1-2", "u1-3", "u1-4", "u2-2", "u2-3", "u2-4"): level(p, i, finger)
            r = D(); ok("셋째 묶음까지 열한 가지 모두, 만년필과 도장", len(r) == 11 and p.evaluate("()=>document.body.classList.contains('ink')")); print("   ", len(r), [m for m in p.evaluate("()=>K.Q.all.map(m=>m.id)") if m not in r]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3]); c.close()
        # ── g: 화면 크기 ──
        if "g" in part:
            chk = "()=>{const o=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('button,.sy,.ch em,.tx span,.nxw,#nm b,h2,h3,p,small')){if(!e.getClientRects().length||e.closest('.pn')||e.closest('#modal:not(.on)')||e.closest('.qx-l')||e.closest('#home.off')||e.closest('.qx-mini'))continue;const m=document.querySelector('#modal.on');if(m&&!m.contains(e))continue;const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility=='hidden')continue;if(r.left<-1||r.right>W+1)o.push(['옆으로 나감',e.className||e.id||e.tagName,e.textContent.slice(0,14)]);if(!m&&(r.bottom>H+1||r.top<-1)&&!e.closest('#sh'))o.push(['아래로 나감',e.className||e.id||e.tagName,e.textContent.slice(0,14)]);if(e.tagName=='BUTTON'&&!e.closest('#sh')&&(r.width<43||r.height<43))o.push(['작은 단추',e.className||e.id,r.width|0,r.height|0]);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!='visible'&&e.clientWidth&&!e.classList.contains('nxw'))o.push(['글 잘림',e.className||e.id||e.tagName,e.textContent.slice(0,14)])}const s=document.querySelector('.ty'),t=document.getElementById('top');if(!document.querySelector('#modal.on')&&s&&s.getClientRects().length&&document.getElementById('app').clientHeight>480&&s.getBoundingClientRect().top<t.getBoundingClientRect().bottom-14)o.push(['장난감이 윗줄과 겹침',s.getBoundingClientRect().top|0]);const q=document.querySelector('.sys,.tx');if(!document.querySelector('#modal.on')&&!document.querySelector('.home')&&q&&q.getClientRects().length){const a=q.getBoundingClientRect(),n=t.getBoundingClientRect();a.top<n.bottom-1&&a.height&&document.getElementById('home').classList.contains('off')&&o.push(['칠 글이 윗줄과 겹침',a.top|0]);const l=document.getElementById('ln').getBoundingClientRect();l.height&&q.getBoundingClientRect().bottom>l.bottom+1&&o.push(['칠 글이 잘림',a.bottom|0,l.bottom|0])}return o}"
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390), (1366, 680)):
                c, p = page(w, h, q="?t&m=1"); bad = [("첫 화면", x) for x in p.evaluate(chk)]
                for i in p.evaluate("()=>[...K.THUMB,...K.TEN].flatMap(c=>c.L).map(l=>l.id)"):
                    if i[0] == "t" and min(w, h) < 500: continue
                    p.evaluate("i=>{K.open(i,1);const L=K.G.L;if(L.k!='half'&&L.k!='pen'){const it=K.G.R.items,m=it.reduce((a,b)=>b.length>a.length?b:a);it[0]=m;K.open(i)}}", i); p.wait_for_timeout(60); bad += [(i, x) for x in p.evaluate(chk)]
                for f in ("K.goHome();K.levels('thumb')", "K.levels('ten')", "K.shelfAll()"): p.evaluate("()=>{" + f + "}"); p.wait_for_timeout(80); bad += [(f[-18:], x) for x in p.evaluate(chk)]
                ok(f"{w}×{h} 첫 화면·판·창이 안 겹치고 안 잘림", not bad); bad and print("   ", len(bad), bad[:6]); ok("오류 없음", not p.errs); p.errs and print("   ", p.errs[:3]); c.close()
        b.close()
    print("ALL PASS" if not fails else f"FAIL {len(fails)}: {fails}"); sys.exit(1 if fails else 0)


main()
