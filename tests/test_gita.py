"""기타와 우쿨렐레 — 손가락(터치)으로 지판을 짚고 줄을 쓸고 튕겨서 배우기 모든 걸음·노래·조율·귀 놀이가 끝까지 되는지, 짚은 칸과 나는 음이 맞는지,
화면 크기마다 모든 칸·줄이 제대로 눌리는지, 이어 하기·망가진 저장·뒤로 단추를 본다.
실행: python tests/test_gita.py [주소]   PART="a b c d e f", CHAN=chrome (playwright 필요)"""
import functools, http.server, os, re, socketserver, sys, threading, time, random
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = "games/gita"
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
SIZES = [(340, 693), (340, 746), (360, 640), (412, 846), (776, 254), (776, 308), (746, 304), (844, 390), (820, 1180), (1280, 800)]

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    class Sv(socketserver.ThreadingTCPServer): request_queue_size = 128; daemon_threads = True
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = Sv(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []; part = os.environ.get("PART", "a b c d e f").split()
    def ok(n, v): print("통과" if v else "FAIL", n, flush=True); v or fails.append(n)
    if "a" in part:
        d = os.path.join(ROOT, G); src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src)); ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))
        ok("소리 출처(CC BY 3.0)를 화면과 파일에 적음", "CC BY 3.0" in src and os.path.exists(os.path.join(d, "rec", "LICENSE-CC-BY-3.0.txt")))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--mute-audio", "--autoplay-policy=no-user-gesture-required"]); errs = []
        class P:
            def __init__(s, w=340, h=693, q="t=1", init=None, ctx=None):
                s.c = ctx or b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); s.g = s.c.new_page(); s.g.on("pageerror", lambda e: errs.append(str(e)[:200])); s.g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
                if init: s.g.add_init_script(init)
                s.g.goto(base + G + "/index.html?" + q); s.g.wait_for_function("window.__ok", timeout=60000); s.g.wait_for_timeout(600); s.cd = s.c.new_cdp_session(s.g); s.F = {}
            def ev(s, j): return s.g.evaluate(j)
            def wait(s, ms): s.g.wait_for_timeout(ms)
            def _t(s, k, ids): s.cd.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in s.F.items()]})
            def down(s, i, x, y): s.F[i] = (x, y); s._t("touchStart", 0)
            def mv(s, i, x, y): s.F[i] = (x, y); s._t("touchMove", 0)
            def up(s, i):   # 크롬은 touchEnd 에 적힌 손가락을 떼는 것으로 본다
                q = s.F.pop(i, None); s.cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": [{"x": q[0], "y": q[1], "id": i}] if q and s.F else []})
            def tapxy(s, x, y, ms=40): s.down(1, x, y); s.wait(ms); s.up(1); s.wait(30)
            def tap(s, sel): r = s.g.locator(sel).first; r.scroll_into_view_if_needed(); r = r.bounding_box(); s.tapxy(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); s.wait(120)
            def pt(s, j): q = s.ev(j); return q["x"], q["y"]
            def jit(s, a): return (random.random() * 2 - 1) * a
            def fret(s, k, f):
                x, y = s.pt(f"__g.NK.cellP({k},{f})"); a = s.ev("__g.N.gap") * .3; s.tapxy(x + s.jit(a), y + s.jit(a))
            def pluck(s, k): x, y = s.pt(f"__g.NK.strumP({k})"); a = s.ev("__g.N.gap") * .3; s.tapxy(x + s.jit(a), y + s.jit(a), 25)
            def strum(s, d=1, n=6):
                a = s.ev("(()=>{const N=__g.N,a=__g.NK.xy(__g.NK.su(0)-N.gap*.45,N.hole),b=__g.NK.xy(__g.NK.su(N.ns-1)+N.gap*.45,N.hole);return [a.x,a.y,b.x,b.y]})()")
                if d < 0: a = a[2:] + a[:2]
                s.down(1, a[0], a[1])
                for i in range(1, n + 1): s.mv(1, a[0] + (a[2] - a[0]) * i / n, a[1] + (a[3] - a[1]) * i / n)
                s.up(1)
            def chord(s, n):   # 손가락으로 하나씩 짚는다. 남은 손가락은 다시 눌러 뗀다
                for k, f in enumerate(s.ev(f"__g.DT.CH[__g.D.inst]['{n}'].f")):
                    c = s.ev(f"__g.fOf({k})")
                    if f < 0 or c == f: continue
                    s.fret(k, f if f else c)
                return s.ev(f"__g.match('{n}')")
            def learn(s, i):
                s.ev(f"__g.learn({i});0"); s.wait(120); l = s.ev("({k:__g.M.l.k,n:__g.M.n,t:__g.M.l.t,ch:__g.M.l.ch})"); k = l["k"]; n = 0; muted = 0
                while not s.ev("!!__g.M.end") and n < 160:
                    n += 1; i0 = s.ev("__g.M.i"); c = s.ev("__g.M.l.L?__g.M.l.L[__g.M.i]??null:null")
                    if k == "seq":
                        if c[1]: x, y = s.pt(f"__g.NK.cellP({c[0]},{c[1]})"); s.down(5, x, y); s.wait(30); s.pluck2(c[0]); s.up(5); s.wait(200)
                        else: s.pluck(c[0])
                    elif k == "strum": s.strum(c); s.wait(60)
                    elif k == "chord": s.chord(c); s.strum(1); s.wait(60)
                    elif k == "arp": s.chord(l["ch"]); s.pluck(c)
                    elif k == "mute":
                        if not muted: x, y = s.pt("__g.NK.muteP()"); s.down(5, x, y); muted = 1
                        s.pluck2(c if isinstance(c, int) else 0)
                    elif k == "pat":
                        if not s.ev("__g.M.run"): s.chord(l["ch"]); s.strum(1); continue
                        q = s.ev("(()=>{const m=__g.M,e=m.E[m.i];return e?[e.t-m.pos,e.d]:null})()")
                        if not q: s.wait(60); continue
                        n -= .8
                        if q[0] < .13: s.strum(q[1], 4)
                        else: s.wait(12)
                if muted: s.up(5)
                s.wait(1100); return l["t"], s.ev("!!__g.M.end") and s.ev("document.getElementById('modal').classList.contains('on')")
            def pluck2(s, k): x, y = s.pt(f"__g.NK.strumP({k})"); s.down(1, x, y); s.wait(25); s.up(1); s.wait(40)
            def song(s, id, o, frm=0, hand=False, lim=130):
                s.ev(f"__g.play('{id}',{o},{frm});0"); s.wait(150); t0 = time.time(); bt = s.ev("!!__g.M.o.beat"); tab = s.ev("!!__g.M.tab")
                while not s.ev("!!__g.M.end1") and time.time() - t0 < lim:
                    q = s.ev("(()=>{const m=__g.M,e=m.E[m.i];return e?[e.t-m.pos,e.d,e.c||'',e.s??0,e.f??0,m.i]:null})()")
                    if not q: s.wait(40); continue
                    if tab:
                        if s.ev(f"__g.fOf({q[3]})") != q[4] and q[4] and 5 not in s.F: x, y = s.pt(f"__g.NK.cellP({q[3]},{q[4]})"); s.down(5, x, y); continue
                        if q[0] > (.12 if bt else .9): s.wait(8); continue
                        x, y = s.pt(f"__g.NK.strumP({q[3]})"); s.down(1, x, y); s.up(1)
                        if 5 in s.F: s.up(5)
                        s.wait(10)
                    else:
                        if not s.ev(f"__g.match('{q[2]}')"):
                            if hand: s.chord(q[2])
                            else: r = s.g.locator(f'#cb [data-c="{q[2]}"]').bounding_box(); s.tapxy(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2, 15)
                            continue
                        if q[0] > (.12 if bt else .5): s.wait(8); continue
                        s.strum(q[1], 4)
                for i in list(s.F): s.up(i)
                s.wait(1200); return s.ev("[__g.M.ok,__g.M.E.length,__g.M.wrong,!!__g.M.end1,document.querySelector('#modal h2')?.textContent,document.querySelectorAll('#modal .st .y').length]")
            def close(s): s.g.close()
        if "a" in part:
            for w, h in SIZES:
                s = P(w, h); R = []
                chk = """(()=>{const o=[];const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(e).visibility!='hidden'?r:null};document.querySelectorAll('#menu button,#hud button,#cb button').forEach(e=>{const r=v(e);if(!r||e.closest('.off'))return;if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push('밖:'+e.textContent.slice(0,12));if(r.height<39||r.width<39)o.push('작음:'+e.textContent.slice(0,12)+Math.round(r.width)+'x'+Math.round(r.height));if(e.scrollWidth>e.clientWidth+2)o.push('글 넘침:'+e.textContent.slice(0,12))});if(document.documentElement.scrollWidth>innerWidth)o.push('가로 넘침');const t=[...document.querySelectorAll('#top button')].map(v).filter(Boolean);for(let i=1;i<t.length;i++)if(t[i].left<t[i-1].right-1)o.push('윗줄 겹침');const c=document.getElementById('card'),cr=v(c);if(cr&&c.classList.contains('on')&&c.scrollHeight>c.clientHeight+2)o.push('카드 글 넘침');return o})()"""
                for nm, j in [("첫 화면", "0"), ("우쿨렐레 첫 화면", "__g.D.inst='uke',__g.menu(),__g.D.inst='gita',0"), ("혼자", "__g.free();0"), ("코드 반주", "__g.play('joy',{tab:0,hand:0,pat:2,beat:0});0"), ("타브", "__g.play('star',{tab:1,hand:0,pat:0,beat:0});0")]:
                    s.ev(j); s.wait(150); R += [nm + ':' + x for x in s.ev(chk)]
                for k in ("gita", "uke"):
                    for i in range(s.ev(f"__g.DT.LEARN.{k}.length")): s.ev(f"__g.D.inst='{k}',__g.learn({i});0"); s.wait(25); R += [f"{k}{i}:" + x for x in s.ev(chk)]
                ok(f"{w}x{h}: 모든 단추가 화면 안, 겹침·넘침 없음 {R[:6]}", not R)
                # 모든 칸·줄: 가운데에서 어긋나게 눌러도 그 칸
                bad = s.ev("""(()=>{let bad=[],n=0;for(const k of ['gita','uke']){__g.D.inst=k;__g.D.set.hand=1;__g.free();const N=__g.N;for(let s=0;s<N.ns;s++){for(let f=1;f<=5;f++)for(const [a,b] of [[0,0],[.36,.3],[-.36,-.3],[.36,-.3]]){n++;const u=__g.NK.su(s)+a*N.gap,v=__g.NK.cellV(f)+b*(N.fr[f]-N.fr[f-1]),q=__g.NK.pick(...Object.values(__g.NK.xy(u,v)));if(!q||q.z!='f'||q.s!=s||q.f!=f)bad.push([k,s,f,q&&q.z,q&&q.s,q&&q.f].join())}const q=__g.NK.pick(...Object.values(__g.NK.strumP(s)));if(!q||q.z!='s'||q.s!=s)bad.push('줄'+s)}const m=__g.NK.pick(...Object.values(__g.NK.muteP()));if(!m||m.z!='m')bad.push('막기');const g=__g.N.gap,c=N.fr[5]-N.fr[4];bad.gap=Math.round(Math.min(g,c))}__g.D.inst='gita';__g.D.set.hand=0;return [bad.slice(0,6),n,bad.gap,Math.round(__g.N.gap)]})()"""); ok(f"{w}x{h}: 모든 칸·줄·막는 자리 누르기 {bad}", not bad[0]); s.close()
            s = P(); r = s.ev("""(()=>{const o=[];for(const k of ['gita','uke']){const I=__g.DT.INS[k],C=__g.DT.CH[k],PC={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};for(const n in C){const m=n.match(/^([A-G]#?)(m?)(7?)$/);const r=PC[m[1]],w=new Set([r,(r+(m[2]?3:4))%12,(r+7)%12,...(m[3]?[(r+10)%12]:[])]),h=new Set(C[n].f.map((f,s)=>f<0?null:(I.open[s]+f)%12).filter(x=>x!=null));for(const x of h)if(!w.has(x))o.push(k+n+' 틀린 음 '+x);for(const x of w)if(!h.has(x)&&x!=(r+7)%12)o.push(k+n+' 빠진 음 '+x);}}return o})()"""); ok(f"코드 스물넷의 짚는 자리에서 나는 음이 그 코드의 음과 같음 {r}", not r); s.close()
        for k in ("b", "c"):
            if k in part:
                inst = "gita" if k == "b" else "uke"; s = P(q=f"t=1&i={inst}"); n = s.ev(f"__g.DT.LEARN.{inst}.length"); bad = []
                for i in range(n):
                    t, y = s.learn(i); print("  ", i + 1, t, y, flush=True); y or bad.append((i + 1, t))
                ok(f"{inst} 배우기 {n}걸음을 손으로 끝까지 {bad}", not bad); ok(f"걸음 표시 {n}개 저장", s.ev(f"Object.keys(__g.D.done.{inst}).length") == n); s.close()
        if "d" in part:
            s = P(); r = s.song("star", "{tab:0,hand:0,pat:0,beat:0}"); ok(f"작은 별: 코드 단추로 처음부터 끝까지 별 셋 {r}", r[0] == r[1] and r[3] and r[5] == 3)
            L = s.ev("__g.DT.SONGS.map(x=>[x.id,!!x.ch,!!x.tab||!x.ch,x.only||''])"); bad = []
            for inst in ("gita", "uke"):
                s.ev(f"__g.D.inst='{inst}';0")
                for id, ch, tab, only in L:
                    if only and only != inst: continue
                    for t, yes in ((0, ch), (1, tab)):
                        if not yes: continue
                        s.ev(f"__g.play('{id}',{{tab:{t},hand:0,pat:1,beat:0}});0"); n = s.ev("__g.M.E.length"); mx = s.ev("Math.max(...__g.M.E.map(e=>e.f||0))"); r = s.song(id, f"{{tab:{t},hand:0,pat:1,beat:0}}", max(0, n - 4)); print("  ", inst, id, "가락" if t else "반주", n, r, flush=True); (r[3] and r[0] == 4) or bad.append((inst, id, t, r))
            ok(f"모든 노래의 끝 네 번을 손으로 {bad}", not bad); s.close()
        if "e" in part:
            s = P(); r = s.song("nabi", "{tab:0,hand:1,pat:1,beat:0}", hand=True); ok(f"나비야: 지판을 직접 짚어 반주 {r}", r[3] and r[0] == r[1])
            r = s.song("star", "{tab:1,hand:0,pat:0,beat:1}"); ok(f"작은 별: 가락을 박자대로 {r}", r[3] and r[0] >= r[1] * .8)
            r = s.song("joy", "{tab:0,hand:0,pat:2,beat:1}"); ok(f"환희의 송가: 다운 업 리듬 박자대로 {r}", r[3] and r[0] >= r[1] * .7)
            s.ev("__g.play('star',{tab:0,hand:0,pat:0,beat:0});0"); s.wait(200); s.strum(1); s.wait(150); ok("코드를 안 짚고 쓸면 나아가지 않음", s.ev("__g.M.i") == 0 and s.ev("__g.M.wrong") == 1)
            s.ev("__g.learn(5);0"); s.chord("Am"); s.ev("__g.S.str.forEach(q=>q.a=0)"); s.strum(-1); s.wait(100); x = s.ev("__g.S.str.slice(0,6).map(q=>q.a>.05)"); ok(f"Am: 안 치는 굵은 줄은 소리가 안 남 {x}", x == [False, True, True, True, True, True])
            s.ev("__g.D.set.hand=1,__g.free();0"); s.pluck(5); s.fret(5, 3); ok("울리는 줄을 짚으면 그 음으로 미끄러짐", s.ev("__g.fOf(5)") == 3 and s.ev("__g.A.ringing(5)"))
            s.fret(5, 3); ok("다시 누르면 손가락이 떨어짐", s.ev("__g.fOf(5)") == 0)
            x0, y0 = s.pt("__g.NK.cellP(0,1)"); x1, y1 = s.pt("__g.NK.cellP(5,1)"); s.down(1, x0, y0)
            for i in range(1, 9): s.mv(1, x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8)
            s.up(1); ok("옆으로 밀면 한 칸을 모두 누름(바레)", s.ev("[0,1,2,3,4,5].every(k=>__g.fOf(k)==1)"))
            s.tap("#right"); s.fret(2, 7); ok("높은 칸으로 옮겨 7칸 짚기", s.ev("__g.M.f0") == 2 and s.ev("__g.fOf(2)") == 7)
            s.tap("#met"); s.wait(300); ok("똑딱이 켜짐", s.ev("document.getElementById('met').classList.contains('on')")); s.close()
            s = P(776, 254); r = s.song("star", "{tab:0,hand:0,pat:0,beat:0}", 6); ok(f"가로 776x254 반주 {r}", r[3]); t, y = s.learn(7); ok(f"가로 배우기 {t}", y); s.close()
        if "f" in part:
            s = P(); s.ev("__g.tuneGame();0"); s.wait(300)
            for q in range(4):
                for j in range(60):
                    c = s.ev("__g.M.tune.c")
                    if abs(c) < 4: break
                    r = s.g.locator("#knob").bounding_box(); cx, cy = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2; import math; a = 0; s.down(1, cx + 50, cy); k = -1 if c > 0 else 1
                    for z in range(min(14, max(1, int(abs(c) / 1.6)))): a += k * .1; s.mv(1, cx + 50 * math.cos(a), cy + 50 * math.sin(a))
                    s.up(1)
                s.tap("#c"); s.wait(700)
            ok("조율 놀이 네 줄", "맞췄어요" in s.ev("document.querySelector('#modal h2').textContent")); s.tap("#modal #a")
            pos = set()
            for k in ("mm", "hi", "nm"):
                s.ev("__g.ears();0"); s.tap(f'[data-id="{k}"]')
                for q in range(5):
                    s.wait(250); a = s.ev("__g.M.ans"); i = s.ev(f"[...document.querySelectorAll('.q3 button')].findIndex(b=>b.dataset.v=='{a}')"); pos.add((k, i)); s.tap(f'.q3 [data-v="{a}"]'); s.wait(1500)
                ok(f"귀 놀이 {k} 다섯 개 모두", s.ev("document.querySelectorAll('#modal .st .y').length") == 3); s.tap("#modal #a")
            ok(f"정답 자리가 바뀜 {sorted(pos)}", len(pos) >= 5); ok("귀 놀이 미션", s.ev("!!__g.Q.S.d.ear5") )
            s.ev("__g.menu();0"); s.tap("#set2"); s.wait(200); ok("설정 열림", "설정" in s.ev("document.querySelector('#modal h2').textContent")); ok("뒤로 누르면 닫힘", s.ev("__g.back()") and not s.ev("document.getElementById('modal').classList.contains('on')"))
            for t in ("걸음 고르기", "노래", "코드 모음"): s.tap(f'#menu [data-t="{t}"]'); s.wait(200); ok(f"{t} 열고 뒤로", s.ev("document.getElementById('sheet').classList.contains('on')") and s.ev("__g.back()") and not s.ev("document.getElementById('sheet').classList.contains('on')"))
            s.tap('#menu [data-t="코드 모음"]'); s.tap('[data-c="D"]'); s.wait(200); [(s.chord("D"), s.strum(1), s.wait(80)) for _ in range(2)]; s.wait(1200); ok("코드 모음에서 D 짚기", "D 코드" in s.ev("document.querySelector('#modal h2').textContent")); s.close()
            c = b.new_context(viewport={"width": 340, "height": 693}, is_mobile=True, has_touch=True); s = P(ctx=c, q="")
            s.ev("__g.play('star',{tab:0,hand:0,pat:0,beat:0},3);0"); s.wait(300); s.ev("__g.back();0"); s.close(); s = P(ctx=c, q=""); t = s.ev("document.querySelector('#menu .w').textContent"); ok(f"나갔다 오면 이어서 하기 {t}", "이어서 하기" in t and "작은 별" in t); s.tap("#menu .w"); s.wait(200); ok("치던 자리부터", s.ev("__g.M.i") == 3 and s.ev("__g.M.id") == "star"); s.close()
            for bad in ("{", '{"v":1,"set":7,"done":null,"at":{"k":"play","id":"없는곡","inst":"gita"}}'): s = P(q="", init=f"localStorage.setItem('gitaRoom',{bad!r})"); ok("망가진 저장에도 열림", "배우기" in s.ev("document.querySelector('#menu .w').textContent")); s.close()
        ok(f"오류 없음 {errs[:4]}", not errs); b.close()
    print("ALL PASS" if not fails else f"FAIL {len(fails)}: {fails}"); sys.exit(1 if fails else 0)
main()
