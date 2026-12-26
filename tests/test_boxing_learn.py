"""복싱 배우기 — 기술 스물네 가지와 새 콤비네이션을 안내대로 끝까지, 상성 일곱 가지, 몸으로 따라 하기, 단추 크기.
실행: python tests/test_boxing_learn.py [주소]   PART=a,b,c,d 로 나눠 돌린다 (a 기술 b 상성 c 몸으로 d 크기)"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 안내를 그대로 따르는 손: 빛나는 단추를 누르고, 고르기가 나오면 맞는 막기를 고른다
BOT = """()=>{const G=__g;if(document.getElementById('card').classList.contains('on'))return 'card';
 const pk=[...document.querySelectorAll('#pk:not(.off) button')];
 if(pk.length&&!pk.some(b=>b.classList.contains('hit'))){const A=G.SANG.find(a=>a.id==(G.op&&G.op.cur&&G.op.name||'')),ds=pk.map(b=>b.dataset.d);window.__seen=window.__seen||{};const L=A?[A]:G.SANG;
   const w=window.__wrong?ds.find(d=>L[0].bad.some(b=>b[0]==d)):ds.find(d=>L.some(a=>a.best.some(b=>b[0]==d)));if(A&&w){window.__at=(window.__at||[]);window.__at.push(ds.indexOf(w));pk[ds.indexOf(w)].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));window.__wrong=0;}return 'pick';}
 const w=document.querySelector('#ctl .want,#xs .want');if(w){const m=w.dataset.m;if(m&&(!window.__lm||performance.now()-window.__lm>150)){window.__lm=performance.now();G.fire(m);if(m=='guard')setTimeout(()=>G.fire('guard0'),700);}return m;}return '';}"""

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []; part = os.environ.get("PART", "abcd")
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); errs = []; miss = []
        def new(w=390, h=844):
            pg = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1).new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "boxing" in r.url else None)
            pg.goto(base + "games/boxing/index.html?t", wait_until="load"); pg.wait_for_function("!!window.__ok", timeout=60000); pg.evaluate("()=>{__g.safe=1;__g.sv.opt.voice=0}"); pg.wait_for_timeout(600); return pg
        def play(pg, sec, k=3):
            t0 = time.time()
            while time.time() - t0 < sec:
                pg.evaluate("k=>{__g.clock.kT=k}", k); s = pg.evaluate(BOT)
                if s == "card": return time.time() - t0
                pg.wait_for_timeout(60)
            return None
        home = lambda pg: (pg.evaluate("()=>document.getElementById('home').click()"), pg.wait_for_timeout(500))
        if "a" in part:
            pg = new(); ids = pg.evaluate("__g.LESSON.map(l=>l.id)"); ok(f"기본기 {len(ids)}가지", len(ids) == 24); bad = []
            for i in ids:
                pg.evaluate("i=>{__g.go('base',__g.LESSON.find(l=>l.id==i))}", i); pg.wait_for_timeout(300); t = play(pg, 75)
                if t is None or not pg.evaluate("i=>!!__g.sv.done[i]", i): bad.append(i)
                elif i == "parryR": ok("끝 카드에 흔한 실수와 혼자 하는 법", "자주 하는 실수" in pg.inner_text("#card") and "몸으로 따라 하기" in pg.inner_text("#card"))
                home(pg)
            ok("기술마다 안내대로 하면 배웠어요 " + str(bad), not bad); bad = []
            cs = pg.evaluate("__g.ALL.map(x=>x.id)"); ok(f"콤비네이션 {len(cs)}가지", len(cs) == 44)
            for i in [c for c in cs if int(c[0]) > 3][::3]:
                pg.evaluate("i=>{__g.go('combo',__g.ALL.find(l=>l.id==i))}", i); pg.wait_for_timeout(300); t = play(pg, 90, 2)
                if t is None or not pg.evaluate("i=>!!__g.sv.star[i]", i): bad.append(i)
                home(pg)
            ok("새 콤비네이션도 끝까지 " + str(bad), not bad); pg.context.close()
        if "b" in part:
            pg = new(); bad = []
            for i in pg.evaluate("__g.SANG.map(a=>a.id)"):
                pg.evaluate("i=>{window.__wrong=i=='jab'?1:0;__g.go('sang',__g.SANG.find(l=>l.id==i))}", i); pg.wait_for_timeout(300); t = play(pg, 100)
                st = pg.evaluate("i=>__g.sv.sang[i]||0", i)
                if t is None or st < 1: bad.append((i, st))
                if i == "jab": ok(f"틀린 답을 고르면 별이 줄고 까닭을 알려 줌 (별 {st})", st == 2)
                home(pg)
            ok("상성 일곱 가지 모두 끝까지 " + str(bad), not bad)
            at = pg.evaluate("window.__at||[]"); n = [at.count(k) for k in range(3)]; ok(f"맞는 답의 자리가 늘 바뀜 {n}", len(at) > 30 and max(n) < len(at) * .6 and min(n) > 0)
            pg.evaluate("()=>{__g.go('sang','mix')}"); pg.wait_for_timeout(300); t = play(pg, 150, 1.6); m = pg.evaluate("__g.sv.mix"); ok(f"섞어서 겨루기 끝까지 (막은 것 {m})", t is not None and m >= 8)
            home(pg); pg.evaluate("()=>{__g.sv.now={m:'sang',id:'cross',p:1,i:3,err:1};__g.go('menu')}"); pg.wait_for_timeout(500); ok("상성 이어 하기", "4번째" in pg.inner_text("#menu .go")); pg.context.close()
        if "c" in part:
            pg = new(); run = lambda a: (pg.evaluate("a=>{__g.go('body',a)}", a), pg.wait_for_timeout(300))
            for a, sec in (("warm", 60), ("def", 260), ({"one": "jab"}, 40), ({"combo": "6-2"}, 60), ({"r": 2, "s": 20, "d": 2}, 90)):
                run(a); pg.wait_for_timeout(400); on = pg.evaluate("!document.getElementById('bd').classList.contains('off')"); t = play(pg, sec, 4); ok(f"몸으로 {a} 끝까지", on and t is not None); home(pg)
            ok("움직인 날과 주먹 수가 남음 " + str(pg.evaluate("__g.sv.body")), pg.evaluate("Object.keys(__g.sv.body.days).length==1&&__g.sv.body.pun>20&&__g.sv.body.n.warm==1"))
            ok("끝나면 화면이 원래대로", pg.evaluate("!__g.ren.domElement.style.transform&&document.getElementById('bd').classList.contains('off')&&!__g.clock.pause"))
            run("one"); pg.wait_for_timeout(700); ok("거울처럼 뒤집힘", "scaleX(-1)" in pg.evaluate("__g.ren.domElement.style.transform"))
            pg.locator("#bd .vw").tap(); pg.wait_for_timeout(200); ok("뒤에서 보기는 안 뒤집힘", pg.evaluate("__g.ren.domElement.style.transform") == "")
            pg.locator("#bd .pz").tap(); x = pg.evaluate("__g.me.t+__g.view.pT.x"); c = pg.inner_text("#bd .c"); pg.wait_for_timeout(1500); ok("잠깐 쉬기", pg.inner_text("#bd .c") == c and pg.evaluate("!!__g.clock.pause")); pg.locator("#bd .pz").tap()
            for _ in range(3): pg.locator("#bd .nx").tap(); pg.wait_for_timeout(500)
            s = pg.evaluate("__g.snap().s"); home(pg); ok(f"나가도 하던 자리 ({s}번째)", s >= 2 and pg.evaluate("__g.sv.now.s") == s and "몸으로" in pg.inner_text("#menu .go"))
            pg.locator("#menu .go").tap(); pg.wait_for_timeout(1500); ok("이어서 그 자리부터", pg.evaluate("__g.snap&&__g.snap().s") == s); home(pg)
            pg.evaluate("()=>{__g.sv.opt.left=1}"); run("one"); pg.wait_for_timeout(700); ok("왼손잡이는 반대로", pg.evaluate("__g.ren.domElement.style.transform") == ""); home(pg); pg.context.close()
        if "d" in part:
            for w, h in ((360, 740), (390, 844), (844, 390), (820, 1180), (1180, 820)):
                pg = new(w, h); bad = []
                box = lambda q: pg.evaluate("q=>[...document.querySelectorAll(q)].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.slice(0,6),r.x,r.y,r.width,r.height]})", q)
                inside = lambda r: r[1] >= -1 and r[2] >= -1 and r[1] + r[3] <= w + 1 and r[2] + r[4] <= h + 1
                bad += [("메뉴", r) for r in box("#menu .m>button") if not inside(r) or r[4] < 44]
                pg.evaluate("()=>{__g.sv.now={m:'sang',id:'jab',p:1,i:0,err:0};__g.go('go')}"); pg.wait_for_selector("#pk:not(.off) button", timeout=20000); pg.wait_for_timeout(400)
                bad += [("고르기", r) for r in box("#pk button") if not inside(r) or r[4] < 64 or r[3] < 90]; home(pg)
                pg.evaluate("()=>{__g.sv.star['6-0']=1;__g.go('combo',__g.ALL.find(x=>x.id=='6-0'))}"); pg.wait_for_selector("#xs:not(.hid):not(.off) button", timeout=20000); pg.wait_for_timeout(600); X = box("#xs button")
                bad += [("특별 단추", r) for r in X if not inside(r) or r[4] < 62 or r[3] < 110]
                hit = lambda a, c: min(a[1] + a[3], c[1] + c[3]) - max(a[1], c[1]) > 4 and min(a[2] + a[4], c[2] + c[4]) - max(a[2], c[2]) > 4
                bad += [("겹침", a[0], c[0]) for a in X for c in box("#ctl [data-m],#pl,#pr") if hit(a, c)]; home(pg)
                pg.evaluate("()=>{__g.go('body','warm')}"); pg.wait_for_timeout(1500); bad += [("아래 단추", r) for r in box("#bd .bb button") if not inside(r) or r[4] < 58]
                bad += [("큰 글자", r) for r in box("#bd .w,#bd .t") if not inside(r)]; ok(f"{w}x{h} 단추가 크고 화면 안에 있음 {bad[:3]}", not bad); pg.context.close()
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
