"""노래방(우리 동네 노래자랑) — 노래 17곡의 박자·글자, 음 높이 재기, 맞게/틀리게 부른 점수, 마이크 허락·거절, 손 그림만 따라 첫 노래까지, 놀이 셋, 본선 세 곡,
하던 자리 저장·망가진 저장·미션·네 화면 크기를 본다. 진짜 마이크는 켜지 않고, 만든 목소리를 마이크 자리에 넣는다.
실행: python tests/test_norae.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c 로 나눠 돌릴 수 있다"""
import functools, http.server, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ROOT, "games/norae")
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
HAND = "(()=>{const h=document.getElementById('hand');if(!h.classList.contains('on'))return null;const m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/.exec(h.style.transform);if(!m)return null;const x=+m[1],y=+m[2],e=document.elementFromPoint(x,y);return {x,y,t:h.classList.contains('t'),up:h.classList.contains('up'),b:!!(e&&e.closest('button'))}})()"
SAVE = 'localStorage.getItem("noraeHall")||localStorage.setItem("noraeHall",JSON.stringify({v:1,mic:%d,lv:%d,learn:1,talk:0,mute:0,guide:1,best:{star:80}}))'
MSN = 'localStorage.setItem("msn_norae",JSON.stringify({v:1,d:{%s},p:{},g:{}}))'
# 진짜 마이크 대신 라(440) 소리를 내는 가짜 마이크
FAKE = "navigator.mediaDevices.getUserMedia=async()=>{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain(),d=a.createMediaStreamDestination();o.type='sawtooth';o.frequency.value=440;g.gain.value=.25;o.connect(g).connect(d);o.start();window.__mic=d.stream;return d.stream}"
DENY = "navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')}"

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
        from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/norae.jpg")).size == (640, 400))
    except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/norae.jpg")))
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate
    part = os.environ.get("PART", "a b c").split()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]); errs = []
        def page(w=390, h=844, q="t=1&save=1", init=""):
            c = b.new_context(viewport={"width": w, "height": h}, has_touch=True, device_scale_factor=1, service_workers="block"); g = c.new_page()
            g.on("pageerror", lambda e: errs.append(str(e)[:200])); g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
            if init: g.add_init_script(init)
            g.goto(base + "games/norae/index.html?" + q); g.wait_for_function("window.__ok", timeout=60000); g.wait_for_timeout(700); return g
        def follow(g, sec, until, lazy=False):   # 손 그림이 가리키는 자리만 누른다
            t0 = time.time(); dn = False
            while time.time() - t0 < sec and not g.evaluate(until):
                q = g.evaluate(HAND)
                if q and q["t"]:
                    if dn: g.mouse.up(); dn = False
                    g.mouse.move(q["x"], q["y"]); g.mouse.down(); g.wait_for_timeout(60 if q["b"] else 1600); g.mouse.up(); g.wait_for_timeout(450); continue
                if q and not q["up"]:
                    g.mouse.move(q["x"], q["y"])
                    if not dn: g.mouse.down(); dn = True
                elif dn: g.mouse.up(); dn = False
                g.wait_for_timeout(25)
            if dn: g.mouse.up()
            return time.time() - t0 < sec
        FF = "(()=>{const S=__g.S;S.run.t0-=S.run.spb*(S.c.len-3-S.run.beat);for(const n of S.c.notes)n.g=n.d*S.run.spb*.6})()"   # 끝 세 박만 남기고 건너뛰기
        CARD = "document.querySelector('#modal.on .go')"
        if "a" in part:
            g = page(init=SAVE % (0, 2)); ok("첫 화면 글꼴", g.evaluate("document.fonts.check('900 20px BB','노래자랑')"))
            r = g.evaluate("""import('./songs.js').then(m=>m.SONGS.flatMap(s=>['ko','en'].filter(l=>s[l]).map(l=>{const c=m.compile(s,l);return [s.id,l,c.bars.filter((b,i)=>!b.full&&i&&i<c.bars.length-1).length,c.bars.length,s.ch.split('|').length]})))""")
            ok(f"노래 {len({x[0] for x in r})}곡(노랫말 {len(r)}벌): 음과 글자 수, 마디 박자, 화음 칸이 맞음", len({x[0] for x in r}) == 17 and all(x[2] == 0 and x[3] % x[4] == 0 for x in r))
            w = g.evaluate("""import('./mic.js').then(m=>{let bad=0,n=0,mx=0;for(let k=43;k<=81;k++)for(const h of [[1,.5,.3],[.3,1,.6,.4],[1,0,.5]]){const f=440*2**((k-69)/12),sr=16000,x=new Float32Array(1365);for(let i=0;i<1365;i++)h.forEach((a,j)=>x[i]+=.2*a*Math.sin(6.28318*f*(j+1)*i/sr));const r=m.pitch(x,sr),q=69+12*Math.log2(r.f/440),d=Math.abs(q-k)*100;n++;if(!(d<20))bad++;else mx=Math.max(mx,d)}return [n,bad,mx]})""")
            ok(f"음 높이 재기 {w[0]}번 중 크게 틀림 {w[1]}번, 가장 큰 어긋남 {w[2]:.1f}센트", w[1] == 0 and w[2] < 6)
            def sing(lv, cent, octv=0, ms=9000, song="star", lang="ko"):
                g.evaluate(f"__g.home(); __g.SV.mic=0; __g.SV.lv={lv}; __g.begin({{id:'{song}',mode:'sing',lang:'{lang}',tempo:1,guide:1}}); __g.SI.robot.go({cent},{octv})"); g.wait_for_timeout(ms); return g.evaluate("Math.round(100*__g.S.sum/Math.max(1,__g.S.cnt))")
            s = [sing(2, 0), sing(2, 300), sing(3, 0), sing(3, 80), sing(3, 0, -12), sing(1, 500), sing(3, 0, 0, 12000, "arirang")]
            ok(f"보통: 맞게 {s[0]}점, 세 반음 틀리게 {s[1]}점", s[0] >= 90 and s[1] <= 20); ok(f"어려움: 맞게 {s[2]}점, 조금 틀리게 {s[3]}점", s[2] >= 90 and s[3] <= 20)
            ok(f"낮은 목소리(한 옥타브 아래)도 맞게 {s[4]}점", s[4] >= 90); ok(f"쉬움: 소리만 내도 {s[5]}점", s[5] >= 90); ok(f"아리랑 어려움 맞게 {s[6]}점", s[6] >= 85)
            g.context.close()
            # 가짜 마이크로 진짜 허락 길, 거절 길
            g = page(init=SAVE % (1, 2) + ";" + FAKE); g.evaluate("__g.ready('star')"); g.locator("#modal .go").first.tap(force=True); g.wait_for_timeout(4200)
            v = g.evaluate("import('./mic.js').then(m=>[m.V_.src,m.V_.on,+m.V_.m.toFixed(2)])"); ok(f"마이크 소리(라)를 제 높이로 들음 {v}", v[0] == "mic" and v[1] and abs((v[2] - 69 + 6) % 12 - 6) < .15)
            g.evaluate("__g.home()"); g.wait_for_timeout(400); ok("첫 화면에 오면 마이크를 끔", g.evaluate("window.__mic.getTracks().every(t=>t.readyState=='ended')")); g.context.close()
            g = page(init=SAVE % (1, 2) + ";" + DENY); g.evaluate("__g.ready('star')"); g.locator("#modal .go").first.tap(force=True); g.wait_for_timeout(3000)
            ok("마이크를 거절하면 까닭과 고치는 법을 알려 줌", "막혀" in g.inner_text("#modal") and g.locator("#modal [data-a=re]").count() == 1); g.locator("#modal [data-a=re]").tap(force=True); g.wait_for_timeout(500); ok("다시 해 봐도 막혀 있으면 다시 알려 줌", "막혀" in g.inner_text("#modal")); g.locator("#modal [data-a=f]").tap(force=True); g.wait_for_timeout(3000)
            ok("마이크를 거절하면 손가락으로 부르기로 바뀌고 노래는 이어짐", g.evaluate("__g.SV.mic") == 0 and g.evaluate("__g.S.on") and g.evaluate("__g.S.run.beat") > -4); g.context.close()
        if "b" in part:
            g = page(); ok("첫 화면 큰 단추로 시작", "처음 해 보기" in g.inner_text("#items"))
            ok("부르는 법을 물음", follow(g, 10, "document.querySelector('#modal.on [data-a=f]')")); g.locator("#modal [data-a=f]").tap(force=True)
            ok("손 그림만 따라 소리 내기 → 낮은·높은 소리", follow(g, 45, "__g.S.on")); ok("손 그림만 따라 첫 노래 끝까지", follow(g, 150, CARD)); g.wait_for_timeout(500)
            r = g.evaluate("[__g.SV.best.star||0,__g.MQ.Q.k]"); ok(f"첫 노래 {r[0]}점, 미션 {r[1]}개", r[0] >= 80 and r[1] == 3)
            g.locator("#modal .x").tap(force=True); g.wait_for_selector(".qx-c .ok", timeout=15000); g.wait_for_timeout(2200); g.locator(".qx-c .ok").tap(force=True); g.wait_for_timeout(1200); ok("선물(무대옷)을 바로 입어 보는 자리로", "무대 꾸미기" in g.inner_text("#modal")); g.context.close()
            g = page(init=SAVE % (0, 1)); g.evaluate("__g.bal()"); t0 = time.time(); g.mouse.move(180, 500); g.mouse.down()   # 풍선: 은행잎 높이를 따라간다
            while time.time() - t0 < 70 and not g.evaluate(CARD):
                y = g.evaluate("(()=>{const P=__g.PL.P;if(P.k!='bal')return null;const i=P.it.find(q=>q.x>P.x-10);return i?innerHeight*(.76+(.16-.76)*i.y):null})()")
                if y: g.mouse.move(180, y)
                g.wait_for_timeout(60)
            g.mouse.up(); ok(f"풍선: 은행잎 {g.evaluate('__g.SV.bal')}장, 미션", g.evaluate("__g.SV.bal") >= 15 and g.evaluate("__g.MQ.Q.done('bal')"))
            g.evaluate("__g.kite()"); g.wait_for_timeout(700); g.mouse.move(195, 480); g.mouse.down(); g.wait_for_timeout(6500); g.mouse.up(); g.wait_for_timeout(900); ok("연: 5초 길게, 미션", g.evaluate("__g.MQ.Q.done('kite')"))
            g.evaluate("__g.echo()"); ok("메아리 셋을 손 그림만 따라", follow(g, 70, "__g.MQ.Q.done('echo')")); g.context.close()
        if "d" in part:   # 옛 노래방에서 이어받은 것: 도레미 계단, 음마다 도레미, 블루투스 늦음, 알파벳 노래
            g = page(init=SAVE % (0, 1)); g.evaluate("window.R=0;__g.scale()"); ok("도레미 계단 넷을 손 그림만 따라", follow(g, 130, CARD)); t = g.inner_text("#modal"); ok("계단 결과 " + t.split("\n")[0], "끝까지" in t)
            g.evaluate("__g.home(); __g.settings()"); g.locator("#modal [data-k=nm]").tap(force=True); [g.locator("#modal [data-a=l][data-v='1']").tap(force=True) for _ in range(4)]; g.wait_for_timeout(200); ok("설정에서 음 이름과 늦음을 바꿔 저장", g.evaluate("__g.SV.nm==1&&__g.SV.lat==.2&&/0.20/.test(document.getElementById('latv').textContent)"))
            g.evaluate("__g.home(); __g.begin({id:'abc',mode:'sing',lang:'en',tempo:1,guide:1})"); g.wait_for_timeout(3500); ok("알파벳 노래에 도레미가 함께 보임", g.evaluate("__g.LN.L.nm&&__g.LN.L.nm.length==12&&/A\\s*B\\s*C/.test(document.getElementById('lyr').innerText)"))
            d = g.evaluate("(()=>{const a=__g.S.run.beat;__g.SV.lat=0;const b=__g.S.run.beat;return (b-a)*__g.S.run.spb})()"); ok(f"늦음 0.2초만큼 노래 줄이 늦게 감 {d:.3f}", abs(d - .2) < .02); g.context.close()
        if "c" in part:
            g = page(init=SAVE % (0, 2)); g.evaluate("__g.final()"); g.wait_for_timeout(400); g.locator("#modal .go").first.tap(force=True); seen = []
            for i in range(3):
                g.wait_for_function("__g.S.on&&__g.S.run"); g.wait_for_timeout(700); seen.append(g.evaluate("__g.S.o.song||__g.S.o.id")); g.evaluate(FF); g.wait_for_selector("#modal.on .go", timeout=20000); g.wait_for_timeout(400)
                if i < 2: g.locator("#modal .go").first.tap(force=True); g.wait_for_timeout(500)
            ok(f"본선 세 곡 {seen} → 노래왕, 미션", len(seen) == 3 and "노래왕" in g.inner_text("#modal") and g.evaluate("__g.MQ.Q.done('final')")); g.context.close()
            g = page(init=SAVE % (0, 2)); g.evaluate("__g.begin({id:'jacques',mode:'sing',lang:'ko',tempo:1,guide:1,round:2})"); g.wait_for_timeout(9500); g.locator("#set").tap(force=True); g.wait_for_timeout(400); b0 = g.evaluate("__g.S.run.beat"); g.wait_for_timeout(900)
            ok("멈춤을 누르면 박자가 멈춤", abs(g.evaluate("__g.S.run.beat") - b0) < .05); g.reload(); g.wait_for_function("window.__ok"); g.wait_for_timeout(800); t = g.inner_text("#items"); ok("껐다 켜도 '이어 부르기'가 하던 줄부터", "이어 부르기" in t and "번째 줄부터" in t)
            g.locator("#items .w").first.tap(force=True); g.wait_for_timeout(2500); ok("이어 부르면 돌림노래도 그대로", g.evaluate("__g.S.ln") >= 1 and g.evaluate("__g.S.o.round") == 2); g.context.close()
            for bad in ("'{{{'", "'null'", "'{\"v\":1,\"best\":5,\"cur\":7,\"lv\":\"x\",\"fin\":[]}'"):
                g = page(init=f"sessionStorage.x||(localStorage.setItem('noraeHall',{bad}),sessionStorage.x=1)"); g.evaluate("__g.ready('star')"); g.wait_for_timeout(300); ok(f"망가진 저장 {bad[:14]} 에도 열림", g.locator("#modal.on .go").count() >= 1); g.context.close()
            IN = "(s)=>{const e=document.querySelector(s);if(!e)return 0;const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}"
            for (w, h) in ((390, 844), (360, 640), (820, 1180), (844, 390)):
                g = page(w, h, init=SAVE % (0, 1) + ";" + MSN % 'voice:"12-27",high:"12-27",first:"12-27"'); n = g.locator("#items button").count(); a = [g.evaluate(f"(()=>{{const r=document.querySelectorAll('#items button')[{i}].getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}})()") for i in range(n)]
                g.evaluate("__g.begin({id:'bonnie',mode:'sing',lang:'en',tempo:1,guide:1})"); g.wait_for_timeout(1500); a += [g.evaluate(IN, "#back"), g.evaluate(IN, "#set")]; g.evaluate("__g.home(); __g.MQ.Q.party(0)"); g.wait_for_timeout(2000); a.append(g.evaluate(IN, ".qx-c .ok"))
                ok(f"{w}x{h}: 첫 화면 단추 {n}개, 노래 화면 단추, 축하 단추가 화면 안 {a if not all(a) else ''}", all(a)); g.context.close()
            g = page(q="t=1", init=SAVE % (0, 1)); g.evaluate("__g.home()"); ok("미션 11개", g.evaluate("__g.MQ.Q.n") == 11); g.context.close()
        ok(f"오류 없음 {errs[:3]}", not errs)
    print("\n모두 통과" if not fails else f"\n실패 {len(fails)}: {fails}"); sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
