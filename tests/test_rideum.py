"""설날 한마당(리듬) — 칸 자료, 때를 재는 정확도, '쉬움'에서 정말 그 자리에 멈춰 기다리는지, 두 손 함께 치기, 손 그림만 따라 모든 놀이 끝까지, 박 지키기,
내 장단 만들기, 하던 줄 저장·망가진 저장·미션·네 화면 크기를 본다.
실행: python tests/test_rideum.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c 로 나눠 돌릴 수 있다"""
import functools, http.server, json, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ROOT, "games/rideum")
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
HAND = "(()=>{const h=document.getElementById('hand');if(!h.classList.contains('on'))return null;const m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/.exec(h.style.transform);if(!m)return null;return {x:+m[1],y:+m[2],up:h.classList.contains('up')}})()"
SAVE = 'localStorage.getItem("rideumYard")||localStorage.setItem("rideumYard",JSON.stringify(%s))'
S0 = {"v": 1, "learn": 1, "talk": 0, "mute": 0, "lv": 1, "best": {}}
MSN = 'localStorage.setItem("msn_rideum",JSON.stringify({v:1,d:{%s},p:{},g:{}}))'
# 때에 맞춰(ms 만큼 늦게) 저절로 누르기. side 를 주면 두 손 자리에서도 그 손만
AUTO = """(late)=>{const g=window.__g;clearInterval(window.__a);window.__a=setInterval(()=>{const S=g.S;if(!S.on||S.end)return;const n=S.ch.N[S.i];if(!n)return;if((S.b-n.b)*S.ck.spb*1000>=late-3){const s=S.ch.lines[n.l].two?n.s:'K';g.RN.press(s)}},2)}"""
OFF = "clearInterval(window.__a)"
OPEN = "document.querySelector('#modal').classList.contains('on')"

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
    src = "".join(open(os.path.join(D, f), encoding="utf-8").read() for f in os.listdir(D) if f.endswith((".js", ".html")))
    ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
    ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))
    try:
        from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/rideum.jpg")).size == (640, 400))
    except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/rideum.jpg")))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate
    part = os.environ.get("PART", "a b c").split()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]); errs = []
        def page(w=390, h=844, q="t=1&save=1", init=""):
            c = b.new_context(viewport={"width": w, "height": h}, has_touch=True, device_scale_factor=1, service_workers="block"); g = c.new_page()
            g.on("pageerror", lambda e: errs.append(str(e)[:200])); g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
            if init: g.add_init_script(init)
            g.goto(base + "games/rideum/index.html?" + q); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(700); return g
        def follow(g, sec, until):   # 손 그림이 '눌러요' 하고 내려앉을 때만 그 자리를 누른다
            t0 = time.time()
            while time.time() - t0 < sec:
                if g.evaluate(until): return True
                q = g.evaluate(HAND)
                if q and not q["up"]: g.touchscreen.tap(q["x"], q["y"]); g.wait_for_timeout(50)
                else: g.wait_for_timeout(12)
            return False
        def run(g, id, lv, late, sec=90, ln=0):
            g.evaluate(AUTO, late); g.evaluate("([i,l,n])=>{window.__R=null;window.__g.begin({id:i,lv:l},{ln:n})}", [id, lv, ln]); g.wait_for_function("window.__g.S.on", timeout=15000)
            g.wait_for_function("window.__g.S.end&&" + OPEN, timeout=sec * 1000); r = g.evaluate("()=>{const S=window.__g.S,N=S.ch.N;return {g:N.filter(n=>n.q==2).length,o:N.filter(n=>n.q==1).length,m:N.filter(n=>!n.q).length,n:N.length,st:S.stray,av:S.ds.reduce((a,b)=>a+b,0)/Math.max(1,S.ds.length)}}"); g.evaluate(OFF); return r
        if "a" in part:
            g = page(init=SAVE % json.dumps(S0))
            r = g.evaluate("""()=>{const g=window.__g,o=[];for(const p of [...g.PLAYS,g.byId('final')])p.L.forEach((_,i)=>{const c=g.chart(p,i+1);if(!c.N.length||c.lines.some(l=>!l.mv&&l.th+l.my==0)||c.N.some(n=>n.gap*60/c.bpm<.12))o.push(p.id+(i+1));});return [g.PLAYS.length,o]}"""); ok(f"놀이 {r[0]}가지와 한마당, 줄마다 칠 것이 있고 사람이 칠 수 있는 빠르기", r[0] == 11 and not r[1])
            g.evaluate("()=>{window.__cm=0;window.__pm=0;window.__ci=setInterval(()=>{const c=document.getElementById('cnt');if(c.classList.contains('on'))window.__cm=Math.max(window.__cm,parseInt(c.textContent)||0);if(document.querySelector('#pan .pb.on'))window.__pm=Math.max(window.__pm,parseFloat(document.getElementById('pg').style.width)||0)},40)}")
            r = run(g, "tteok", 2, 0); print("  딱", r); ok("보통: 때에 맞춰 치면 모두 '딱'", r["g"] >= r["n"] - 1 and r["st"] == 0); q = g.evaluate("()=>{clearInterval(window.__ci);return [window.__cm,window.__pm]}"); ok(f"이어서 맞힌 수가 보이고({q[0]}번 딱) 막대가 끝까지 찬다({q[1]:.0f}%)", q[0] >= r["n"] * .7 and q[1] > 90)
            r = run(g, "tteok", 2, 105); print("  105ms", r); ok("보통: 0.1초 늦으면 '조금 빗나감'", r["o"] >= r["n"] * .8 and r["m"] == 0 and 85 < r["av"] * 1000 < 130)
            r = run(g, "jegi", 3, 125); print("  어려움 125ms", r); ok("어려움: 0.12초 늦으면 놓친 것", r["m"] >= r["n"] * .7)
            r = run(g, "hwi", 3, 0); print("  휘모리 어려움", r); ok("가장 빠른 휘모리도 맞게 치면 맞음", r["g"] + r["o"] >= r["n"] * .95)
            g.evaluate("()=>{window.__g.SV.off=.1}"); r = run(g, "tteok", 2, 100); print("  당김 100", r); ok("박 맞추기를 해 두면 늦게 들리는 만큼 당겨 준다", r["g"] >= r["n"] * .9); g.evaluate("()=>{window.__g.SV.off=0}")
            # 기다려 주기: 멈춰 있는 동안 박도 소리도 나아가지 않는다
            g.evaluate("()=>{const g=window.__g;g.begin({id:'tteok',lv:1})}"); g.wait_for_function("window.__g.S.on&&window.__g.S.held>.3", timeout=20000); g.evaluate("()=>window.__g.BD.tape(1)"); a = g.evaluate("()=>[window.__g.S.b,window.__g.S.ch.N[0].b]"); g.wait_for_timeout(1800); b2 = g.evaluate("()=>window.__g.S.b"); tp = g.evaluate("()=>window.__g.BD.tape(0)")
            ok("쉬움: 안 누르면 공이 그 자리에 앉아 기다린다", abs(a[0] - a[1]) < .01 and abs(b2 - a[0]) < .001); ok("기다리는 동안 가락도 멈춘다", not tp)
            g.evaluate("()=>window.__g.RN.press('K')"); g.wait_for_timeout(330); c = g.evaluate("()=>[window.__g.S.b,window.__g.S.ck.spb,window.__g.S.i]"); d = (c[0] - a[1]) * c[1]; ok(f"누르면 바로 이어진다({d:.2f}초 나아감)", c[2] == 1 and .2 < d < .55)
            g.evaluate("()=>{const g=window.__g;for(let i=0;i<4;i++)g.RN.press('K')}"); ok("쉬움: 미리 마구 눌러도 넘어가지 않는다", g.evaluate("()=>window.__g.S.i") <= 2)
            # 두 손
            g.evaluate("()=>window.__g.begin({id:'sema',lv:1},{ln:1})"); g.wait_for_function("window.__g.S.on&&window.__g.S.held>.2", timeout=20000); g.evaluate("()=>window.__g.RN.press('T')"); r1 = g.evaluate("()=>window.__g.S.i"); g.wait_for_timeout(60); g.evaluate("()=>window.__g.RN.press('K')"); r2 = g.evaluate("()=>[window.__g.S.i,window.__g.S.stray]"); ok("쉬움: 덩은 한 손만 닿아도 되고, 두 손이 와도 한 번으로 센다", r2[0] - r1 == 0 and r2[1] == 0)
            g.wait_for_function("window.__g.S.held>.2&&window.__g.target==null", timeout=15000); g.evaluate("()=>window.__g.RN.press('D')"); g.wait_for_function("window.__g.S.held>.2", timeout=15000); s = g.evaluate("()=>window.__g.S.ch.N[window.__g.S.i].s"); i0 = g.evaluate("()=>window.__g.S.i"); g.evaluate("(s)=>window.__g.RN.press(s=='K'?'T':'K')", s); i1 = g.evaluate("()=>window.__g.S.i"); g.evaluate("(s)=>window.__g.RN.press(s)", s); i2 = g.evaluate("()=>window.__g.S.i"); ok("쉬움: 반대 손은 안 넘어가고, 맞는 손이면 넘어간다", s in "KT" and i1 == i0 and i2 == i0 + 1)
            r = g.evaluate("""async()=>{const g=window.__g,F='../../games/rideum/inst.js';return g.BD.isReady()}"""); ok("악기 소리가 다 만들어졌다", r); g.context.close()
        if "b" in part:
            g = page(init='localStorage.getItem("rideumYard")||localStorage.setItem("rideumYard",JSON.stringify({v:1,talk:0,mute:0}))'); ok("처음엔 '처음 해 보기'", g.locator("#items .w b").inner_text() == "처음 해 보기"); g.locator("#items .w").tap(force=True); ok("손 그림만 따라 떡메 치기 끝까지", follow(g, 90, OPEN)); g.wait_for_timeout(500); print("  ", g.evaluate("()=>JSON.stringify(window.__g.SV.best)")); nx = g.locator("#modal .go b").inner_text(); ok("끝나면 다음 놀이를 권한다", "널뛰기" in nx); g.locator("#modal .go").first.tap(force=True)
            ok("이어서 널뛰기도 손 그림만으로", follow(g, 90, "window.__g.S.end&&" + OPEN))
            for id in ["jegi", "sled", "dadeum", "sema", "jajin", "gut", "hwi", "eot"]:
                g.evaluate("(i)=>{const m=document.querySelector('.qx .qg,.qw');window.__g.begin({id:i,lv:1})}", id); g.wait_for_function("window.__g.S.on", timeout=15000); r = follow(g, 110, "window.__g.S.end&&" + OPEN); s = g.evaluate("(i)=>window.__g.SV.best[i+1]", id); print("  ", id, s); ok(f"손 그림만 따라 {id}", r and s >= 60)
            ok("미션 일곱 개가 깨졌다", g.evaluate("()=>window.__g.MQ.k") == 7); ok("상모와 달밤을 받았다", g.evaluate("()=>!!window.__g.MQ.has(0)&&!!window.__g.MQ.has(1)")); g.context.close()
        if "c" in part:
            g = page(init=SAVE % json.dumps({**S0, "best": {"tteok1": 80}}))
            r = run(g, "final", 1, 0, 150); print("  한마당", r); ok("한마당 여섯 자리를 끝까지", r["m"] == 0 and r["n"] > 35); ok("한마당 미션", g.evaluate("()=>!!window.__g.MQ.done('final')")); r = run(g, "final", 3, 0, 150); print("  한마당 어려움", r); ok("어려움 한마당도 맞게 치면 맞음", r["g"] + r["o"] >= r["n"] * .93)
            # 박 지키기: 고르게 / 3% 느리게
            KEEP = "(k)=>{const g=window.__g;clearInterval(window.__a);let nx=null;window.__a=setInterval(()=>{const S=g.S;if(!S.on||S.end)return;if(nx==null)nx=0;const l=nx<8?1:k;if(S.b>=nx-.004){g.RN.press('K');nx+=l}},2)}"
            for k, lo, hi in ((1, 90, 100), (1.05, 0, 75)):
                g.evaluate("()=>{delete window.__g.SV.best.keep2}"); g.evaluate(KEEP, k); g.evaluate("()=>window.__g.begin({id:'keep',lv:2})"); g.wait_for_function("window.__g.S.on", timeout=15000); g.wait_for_function("window.__g.S.end&&" + OPEN, timeout=60000); g.evaluate(OFF); v = g.evaluate("()=>window.__g.SV.best.keep2"); t = g.locator("#modal .in").inner_text().replace("\n", " ")[:110]; print("  박 지키기", k, v, t); ok(f"박 지키기 {k}배", ("붙들었" in t and v >= 90) if k == 1 else ("느려졌" in t and (v or 0) <= hi))
            # 내 장단
            g.evaluate("()=>{window.__g.home();window.__g.make()}"); g.wait_for_timeout(900); g.locator('#mk [data-a="clr"]').tap(force=True); g.locator('#mk [data-a="go"]').tap(force=True); ok("빈 판으로는 못 친다", g.evaluate("()=>window.__g.mode") == "make")
            for i, j in ((3, 0), (2, 3), (3, 6), (2, 9), (3, 9)): g.locator(f'#mk [data-i="{i}"][data-j="{j}"]').tap(force=True)
            m = g.evaluate("()=>window.__g.SV.make"); ok("누른 칸이 저장된다", m.endswith("...x.....x..|x.....x..x..")); g.evaluate(AUTO, 0); g.locator('#mk [data-a="go"]').tap(force=True); g.wait_for_function("window.__g.S.end&&" + OPEN, timeout=70000); g.evaluate(OFF); ok("내가 만든 장단을 끝까지 친다", g.evaluate("()=>!!window.__g.MQ.done('make')"))
            # 하던 줄부터
            g.evaluate(AUTO, 0); g.evaluate("()=>window.__g.begin({id:'jajin',lv:2})"); g.wait_for_function("window.__g.S.on&&window.__g.S.li>=3", timeout=40000); g.evaluate(OFF); c = g.evaluate("()=>window.__g.SV.cur"); g.reload(); g.wait_for_function("window.__ok"); g.wait_for_timeout(700); t = g.locator("#items .w").inner_text(); ok(f"나갔다 와도 하던 줄부터({t!r})", "이어 치기" in t and f"{c['ln'] + 1}번째" in t); g.locator("#items .w").tap(force=True); g.wait_for_function("window.__g.S.on", timeout=15000); ok("그 줄에서 이어진다", g.evaluate("()=>window.__g.S.from") == c["ln"])
            g.wait_for_timeout(2500); g.locator("#set").tap(force=True); g.wait_for_timeout(300); x = g.evaluate("()=>window.__g.S.b"); g.wait_for_timeout(700); ok("멈추면 박도 멈춘다", abs(g.evaluate("()=>window.__g.S.b") - x) < .001); g.locator('#modal [data-a="go"]').first.tap(force=True); g.wait_for_function("window.__g.S.on&&!" + OPEN, timeout=9000); ok("멈춤에서 이어 치기", True); g.context.close()
            for bad in ('"x"', "[1,2]", '{"v":1,"best":[3],"cur":{"id":7},"lv":"a","make":"9:zz"}', '{"v":1,"cur":{"id":"nope","ln":99},"make":"3:xx|x|x|x","off":9}', '{"v":1,"cur":{"id":"mine","ln":2},"make":""}'):
                g = page(init="localStorage.setItem('rideumYard'," + json.dumps(bad) + ")"); w = g.locator("#items .w"); w.tap(force=True); g.wait_for_timeout(1200); ok(f"망가진 저장도 열린다 {bad[:34]}", g.evaluate("()=>!!window.__ok")); g.context.close()
            # 화면 크기
            for w, h in ((360, 640), (390, 844), (844, 390), (820, 1180), (1280, 720)):
                g = page(w, h, init=SAVE % json.dumps(S0)); bad = []
                CHK = """()=>{const o=[];for(const e of document.querySelectorAll('button,#how,#nm')){const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||s.visibility=='hidden'||e.closest('.off'))continue;const m=e.closest('#modal>div');if(m&&m.scrollHeight>m.clientHeight+2)continue;if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)o.push((e.innerText||e.id||e.className).slice(0,12)+Math.round(r.left)+','+Math.round(r.bottom));if(e.scrollWidth>e.clientWidth+2&&e.id!='nm')o.push('넘침 '+(e.innerText||e.id).slice(0,14))}return o}"""
                bad += g.evaluate(CHK); g.evaluate("()=>window.__g.begin({id:'jajin',lv:1})"); g.wait_for_function("window.__g.S.on", timeout=15000); g.wait_for_timeout(400); bad += g.evaluate(CHK); lane = g.evaluate("()=>{const r=document.querySelector('#lane').getBoundingClientRect(),v=innerHeight-document.querySelector('#pan').offsetHeight;return [r.height,v]}"); g.evaluate("()=>window.__g.make()"); g.wait_for_timeout(400); bad += g.evaluate(CHK); mv = g.evaluate("()=>innerHeight-document.querySelector('#pan').offsetHeight"); g.evaluate("()=>{window.__g.home();window.__g.ready('eot')}"); g.wait_for_timeout(300); bad += g.evaluate(CHK); g.evaluate("()=>window.__g.settings()"); g.wait_for_timeout(200); bad += g.evaluate(CHK); print("  ", w, h, lane, mv, bad[:5]); ok(f"화면 {w}x{h} 안에 다 들어온다", not bad and lane[1] > h * .3 and mv > h * .15); g.context.close()
        ok("오류 0", not errs); print(errs[:5]) if errs else None
    print("\n모두 통과" if not fails else f"\n실패 {len(fails)}: {fails}"); sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
