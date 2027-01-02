"""드럼 — 손가락(터치)으로 북과 심벌, 발판을 쳐서 배우기 모든 걸음·노래·비트·비트 만들기·따라 치기·귀 놀이가 끝까지 되는지,
화면 크기마다 아홉 악기가 손가락 굵기만큼 눌리는지, 박자 판정·녹음·왼손잡이·이어 하기·망가진 저장·뒤로 단추를 본다.
실행: python tests/test_drum.py [주소]   PART="a b1 b2 c d e f", CHAN=chrome (playwright 필요)"""
import functools, http.server, json, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = "games/drum"
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
SIZES = [(340, 693), (340, 746), (360, 640), (412, 846), (776, 254), (776, 308), (746, 304), (844, 390), (820, 1180), (1280, 800)]
AREA = """(()=>{const n={},S=5;for(let y=46;y<innerHeight;y+=S)for(let x=2;x<innerWidth;x+=S){const e=document.elementFromPoint(x,y);if(!e||e.id!='ov')continue;const q=__g.K.pick(x,y);if(q&&(q.e<=1||q.foot))n[q.k]=(n[q.k]||0)+S*S}return n})()"""
# 박자에 맞춰 화면을 누르는 손(쪽 안에서 진짜 포인터 사건을 보낸다)
BOT = """(late=>{const ov=document.getElementById('ov');let id=50;clearInterval(window.__bot);window.__bot=setInterval(()=>{const m=__g.M;if(!m.E||m.wait||m.end1)return;const p=m.now(performance.now());for(const e of m.E){if(e.t-p>.02)break;if(e.ok||e.no||e.hitT||p-e.t<late/m.spb)continue;e.hitT=1;const a=__g.at(e.p,e.op?1:e.rim?2:0),r=a.w?__g.K.toPx(a.w):__g.eOf(e.p),o={clientX:r.x,clientY:r.y,pointerId:++id,pointerType:'touch',bubbles:true};ov.dispatchEvent(new PointerEvent('pointerdown',o));ov.dispatchEvent(new PointerEvent('pointerup',o))}},4)})"""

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
    fails = []; part = os.environ.get("PART", "a b1 b2 c d e f").split()
    def ok(n, v): print("통과" if v else "FAIL", n, flush=True); v or fails.append(n)
    if "a" in part:
        d = os.path.join(ROOT, G); src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src)); ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))
        ok("소리 출처(CC0, CC BY 3.0)를 화면과 파일에 적음", "CC0" in src and "CC BY 3.0" in src and os.path.exists(os.path.join(d, "rec", "LICENSE-CC0-1.0.txt")))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-angle=d3d11", "--ignore-gpu-blocklist"]); errs = []
        class P:
            def __init__(s, w=340, h=693, q="t=1", init=None, ctx=None):
                s.c = ctx or b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); s.g = s.c.new_page(); s.g.on("pageerror", lambda e: errs.append(str(e)[:200])); s.g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
                if init: s.g.add_init_script(init)
                s.g.goto(base + G + "/index.html?" + q); s.g.wait_for_function("window.__ok", timeout=60000); s.g.wait_for_timeout(500); s.cd = s.c.new_cdp_session(s.g)
            def ev(s, j): return s.g.evaluate(j)
            def wait(s, ms): s.g.wait_for_timeout(ms)
            def touch(s, L, ms=25):   # 여러 손가락을 함께
                s.cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(L)]}); s.wait(ms); s.cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            def px(s, k, z=0): q = s.ev(f"(()=>{{const a=__g.at('{k}',{z}),r=a.w?__g.K.toPx(a.w):__g.eOf('{k}');return [r.x,r.y]}})()"); return tuple(q)
            def tap(s, sel): r = s.g.locator(sel).first; r.scroll_into_view_if_needed(); r = r.bounding_box(); s.touch([(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)]); s.wait(150)
            def waitF(s, j, t=60): 
                e = time.time() + t
                while time.time() < e:
                    if s.ev(j): return True
                    s.wait(60)
                return False
            def walk(s, t=90):   # 기다려 주기: 켜진 것을 한꺼번에 누른다
                e = time.time() + t
                while time.time() < e:
                    q = s.ev("(()=>{const m=__g.M;if(!m.E||!m.wait||m.end1||document.getElementById('modal').classList.contains('on'))return null;const c=m.cur();return c&&c.t-m.pos<1?c.L.filter(e=>!e.ok).map(e=>[e.p,e.op?1:e.rim?2:0]):[]})()")
                    if q is None: return True
                    if q: s.touch([s.px(k, z) for k, z in q], 12)
                    else: s.wait(20)
                return False
        t0 = time.time()
        if "a" in part:
            for w, h in SIZES:
                s = P(w, h); over = s.ev("[...document.querySelectorAll('#menu button,#menu h1')].some(b=>{const r=b.getBoundingClientRect();return b.offsetParent&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+2)})"); s.ev("__g.free();0"); s.wait(150); a = s.ev(AREA); small = {k: v for k, v in a.items() if v < 1500 and k != 'k'}; miss = [k for k in "crhamsfkp" if k not in a]
                # 켜진 자리를 실제로 누르면 그 악기가 난다
                bad = []
                for k, z in [("c", 0), ("r", 0), ("h", 0), ("h", 1), ("a", 0), ("m", 0), ("s", 0), ("f", 0), ("k", 0), ("p", 0)]:
                    s.ev("window.__h=null;{const m=__g.M,f=m.hit;if(!m.w){m.w=1;m.hit=o=>{window.__h=o;f(o)}}};0"); s.touch([s.px(k, z)]); r = s.ev("window.__h&&[__h.k,__h.op]")
                    if not r or r[0] != k or r[1] != (1 if z == 1 else 0): bad.append((k, z, r))
                s.ev("__g.learn(5);0"); s.wait(150); ov = s.ev("(()=>{const r=__g.Kt.p.c.e,q=__g.Kt.p.K.e;const c=document.getElementById('card').getBoundingClientRect();return [r.y-r.ry, innerHeight-(q.y-q.ry*.2), c.bottom]})()")
                ok(f"{w}x{h}: 첫 화면 안 넘침, 아홉 악기가 손가락만큼 넓고 누르면 그 소리 {small or ''} {miss or ''} {bad or ''}", not over and not small and not miss and not bad and ov[1] > 40); s.c.close()
            s = P(); s.ev("__g.A.on();0"); ok("녹음 열한 가지가 모두 실림", s.waitF("__g.A.ready()", 15)); s.ev("__g.learn(5);0"); s.touch([s.px("h"), s.px("k")]); s.wait(60); ok("두 손가락을 함께 눌러 하이햇과 큰북이 같이 맞음", s.ev("__g.M.i") == 1); s.touch([s.px("c")]); s.wait(60); ok("다른 북을 치면 알려 줌", "하이햇" in s.ev("document.getElementById('toast').textContent")); s.c.close()
        for bp in [x for x in ("b1", "b2") if x in part]:
            s = P(); s.ev("__g.A.on();0"); s.ev(BOT + "(0);0"); n = s.ev("__g.DT.LEARN.length"); bad = []
            for i in (range(0, 8) if bp == "b1" else range(8, n)):
                s.ev(f"__g.learn({i});0"); s.wait(120)
                if not s.walk(60): bad.append((i, "기다려 주기")); continue
                if not s.waitF(f"!!__g.D.done[{i}]&&document.getElementById('modal').classList.contains('on')", 45): bad.append((i, "박자", s.ev("[__g.M.ok,__g.M.E&&__g.M.E.length]")))
                elif s.ev(f"__g.DT.LEARN[{i}].w||0") == 0 and s.ev("__g.M.ok/__g.M.E.length") < .95: bad.append((i, "판정", s.ev("[__g.M.ok,__g.M.E.length,__g.M.off.slice(0,4)]")))
            ok(f"배우기 걸음 {bp}: 기다려 주기와 박자대로 모두 끝까지 {bad or ''}", not bad); ok("걸음 미션이 깨짐", s.ev("['rock','five']" if bp == "b1" else "['fill','five']") and s.ev(("['rock','five']" if bp == "b1" else "['fill','five']") + ".every(k=>__g.Q.S.d[k])")); s.c.close()
        if "c" in part:
            s = P(); s.ev("__g.A.on();0"); bad = s.ev("""(()=>{const B=[];for(const s of __g.SONGS)for(const lv of [0,1,2])for(const beat of [0,1]){__g.play(s.id,{lv,beat,spd:2});const m=__g.M;let n=0;while(!m.end1&&n++<60000){if(beat){const p=m.pos;for(const e of m.E){if(e.t>p)break;if(!e.ok&&!e.no)m.hit({k:e.p,op:e.op,rim:e.rim},0)}}else{const c=m.cur();if(c&&c.t-m.pos<.5)for(const e of [...c.L])m.hit({k:e.p},0)}m.now=ts=>m.pos;m.tick(.012)}if(!m.end1||m.ok<m.E.length||m.wrong)B.push([s.id,lv,beat,m.ok,m.E.length,m.wrong])}return B})()"""); ok(f"노래 모두 × 무늬 셋 × 두 방식이 끝까지 {bad or ''}", not bad)
            s.ev("__g.play(__g.SONGS[0].id,{lv:0,beat:0,spd:2});0"); s.wait(200); ok("노래 하나를 손가락으로 끝까지(기다려 주기)", s.walk(110) and s.waitF("document.getElementById('modal').classList.contains('on')", 8)); ok("별과 노래 미션", s.ev("Object.keys(__g.D.best).length>0&&!!__g.Q.S.d.song"))
            s.ev(BOT + "(0);0"); s.ev("__g.play(__g.SONGS[0].id,{lv:1,beat:1,spd:2});0"); s.waitF("document.getElementById('modal').classList.contains('on')", 90); ok(f"박자대로 별 셋 {s.ev('[__g.M.ok,__g.M.E.length]')}", s.ev("!!__g.Q.S.d.beat3")); s.c.close()
            s = P(); s.ev("__g.A.on();0"); s.ev(BOT + "(.09);0"); s.ev("__g.playB(__g.DT.BEATS[0],{beat:1,spd:2});0"); s.waitF("document.getElementById('modal').classList.contains('on')", 40); t = s.ev("document.getElementById('modal').textContent"); ok("늘 늦게 치면 '조금 늦어요'라고 알려 줌", "늦어요" in t); s.ev("__g.playB(__g.DT.BEATS[2],{beat:1,listen:1,spd:2});0"); ok("들어 보기가 끝나면 쳐 보기를 권함", s.waitF("document.getElementById('modal').textContent.includes('직접 쳐 볼까요')", 30)); s.c.close()
        if "d" in part:
            for w, h in [(340, 693), (776, 254)]:
                s = P(w, h); s.ev("__g.A.on();0"); s.tap('[data-t="비트 만들기"]'); s.wait(200)
                for c in ["h0", "h2", "h4", "k0", "s4", "c0"]: s.tap(f'#mk [data-c="{c}"]')
                s.tap('#mk [data-c="h2"]'); pat = s.ev("__g.M.b.b"); ok(f"{w}x{h}: 칸을 눌러 비트를 넣음(하이햇은 한 번 더 누르면 열림)", pat["h"].startswith("x.o.x") and pat["k"][0] == "x" and pat["s"][4] == "x"); s.tap("#mp"); s.ev("window.__ms=document.getElementById('ms');__g.M.hand=0;0"); ok("돌려 들으면 한 바퀴 뒤 미션이 깨짐", s.waitF("!!__g.Q.S.d.make", 8)); s.wait(2300); ok("박이 넘어가도 단추는 그대로(헛눌림 없음)", s.ev("document.getElementById('ms')===window.__ms"))
                s.tap("#mk1"); s.wait(500); s.ev("__g.M.b.b.f='................';0"); s.touch([s.px("f")]); s.wait(200); ok("도는 동안 북을 치면 그 자리에 담김", "x" in s.ev("__g.M.b.b.f")); s.tap("#hear"); ok("칸 보기로 돌아옴", s.ev("document.getElementById('mk').classList.contains('on')")); s.tap("#ms"); s.tap('[data-i="2"]'); ok("둘째 저장 칸은 비어 있음", s.ev("__g.M.slot") == 2 and s.ev("__g.M.b.b.k") == "." * 16); s.tap("#ms"); s.tap('[data-i="0"]'); ok("첫 칸에 그대로 저장됨", s.ev("__g.M.b.b.h").startswith("x.o.x")); s.c.close()
            s = P(); s.ev("__g.A.on();0"); s.tap('[data-t="혼자 연주"]'); s.tap("#rec")
            for k in "ksh": s.touch([s.px(k)]); s.wait(120)
            s.tap("#rec"); n = s.ev("__g.D.rec.length"); ok("녹음하면 친 것이 담김", n == 3); s.ev("__g.FL.length=0;0"); s.tap("#rpl"); ok("다시 듣기가 됨", s.waitF("__g.FL.length>0", 3)); s.tap("#met"); ok("똑딱이가 켜짐", s.ev("document.getElementById('met').classList.contains('on')"))
            for k in "crhamsfkp": s.touch([s.px(k)]); s.wait(60)
            ok("아홉 가지를 치면 미션이 깨짐", s.ev("!!__g.Q.S.d.hit9")); s.c.close()
        if "e" in part:
            s = P(); s.ev("__g.A.on();0"); s.tap('[data-t="따라 치기"]'); good = True
            for n in range(1, 7):
                if not s.waitF(f"__g.M.me&&__g.M.seq.length=={n}", 15): good = False; break
                for k in s.ev("__g.M.seq"): s.touch([s.px(k)]); s.wait(70)
            s.wait(900); ok("따라 치기 여섯 개까지", good and s.ev("!!__g.Q.S.d.sim6"))
            for _ in range(3):
                s.waitF("__g.M.me", 15); k = s.ev("__g.M.seq[0]"); s.touch([s.px("r")]); s.wait(300)
            ok("세 번 틀리면 끝나고 기록이 나옴", s.waitF("document.getElementById('modal').textContent.includes('이어 쳤어요')", 6)); s.tap("#a")
            for k in ["one", "hi", "bt"]:
                s.ev("__g.menu();__g.ears();0"); s.tap(f'[data-id="{k}"]'); pos = []
                for q in range(5):
                    a = s.ev("__g.M.ans"); pos.append(s.ev(f"""[...document.querySelectorAll('.q3 button')].findIndex(b=>b.dataset.v=='{a}')""")); s.tap(f'.q3 [data-v="{a}"]'); s.wait(1350)
                ok(f"귀 놀이 {k} 다섯 문제 (정답 자리 {pos})", "5개 맞았어요" in s.ev("document.getElementById('modal').textContent")); s.tap("#a")
            ok("귀 놀이 미션", s.ev("!!__g.Q.S.d.ear5")); s.ev("__g.free();__g.settings();0"); s.tap("#s7"); s.tap("#sk"); ok("왼손잡이로 바꾸면 하이햇이 오른쪽에", s.px("h")[0] > 170 and s.px("f")[0] < 170); s.touch([s.px("h", 1)]); ok("왼손잡이에서도 열림 자리가 맞음", s.ev("__g.Kt.open") == 1)
            s.ev("__g.Q.hit('first');for(const k of ['hit9','five','rock','song'])__g.Q.best(k,99),__g.Q.hit(k);0"); s.wait(800); ok("첫걸음 넷을 깨면 반짝이 드럼이 열림", s.ev("!!__g.Q.has(0)")); s.c.close()
        if "f" in part:
            s = P(q="t=1&keep=1"); s.ev("__g.A.on();__g.play('star',{lv:0,beat:0,spd:2});0")
            for _ in range(5): s.waitF("__g.M.cur()&&__g.M.cur().t-__g.M.pos<1", 5); s.touch([s.px(k, 0) for k in s.ev("__g.M.cur().L.map(e=>e.p)")]); s.wait(40)
            i = s.ev("__g.M.i"); s.tap("#back"); ok("첫 화면에 '이어서 하기'", s.g.locator('[data-t="이어서 하기"]').count() == 1); s2 = P(q="t=1&keep=1", ctx=s.c); s2.tap('[data-t="이어서 하기"]'); ok(f"껐다 켜도 하던 곳부터({i})", i >= 4 and s2.ev("__g.M.i") == i); ok("뒤로를 누르면 첫 화면, 첫 화면에서는 나가기", s2.ev("lpBack()") is True and s2.ev("__g.M.k") == "menu" and s2.ev("lpBack()") is False); s.c.close()
            for bad in ["{", '{"v":1,"set":5,"rec":{"a":1},"pat":[],"done":"x"}', '{"v":1,"at":{"k":"play","id":"none","i":9},"set":{"col":3,"el":1}}']:
                s = P(q="t=1&keep=1", init=f"try{{if(!sessionStorage.z){{sessionStorage.z=1;localStorage.setItem('drumRoom',{json.dumps(bad)})}}}}catch(e){{}}"); good = s.ev("__g.M.k=='menu'&&document.querySelectorAll('#menu .m button').length>=8"); s.ev("__g.free();__g.make();__g.learn(0);0"); ok("망가진 저장이 있어도 열림", good and s.ev("__g.M.k") == "learn"); s.c.close()
            s = P(776, 304); s.ev("__g.steps();0"); s.tap('[data-id="s11"]'); ok("걸음을 골라 바로 들어감", s.ev("__g.M.idx") == 11); s.g.set_viewport_size({"width": 340, "height": 693}); s.wait(300); ok("돌려도 하던 걸음 그대로", s.ev("__g.M.idx") == 11 and s.ev("__g.W") == 340)
            s.ev("__g.free();0"); r = s.ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(n%6==0)__g.strikeAt(__g.at('crhamsf'[n/6%7|0]));if(++n<150)requestAnimationFrame(f);else r((performance.now()-t)/150)};f()})"); ok(f"계속 쳐도 한 장면 {r:.1f}ms", r < 40); s.c.close()
        ok(f"오류 기록 없음 {errs[:3] or ''}", not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL", f"{time.time() - t0:.0f}초"); return bool(fails)

if __name__ == "__main__": sys.exit(main())
