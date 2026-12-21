"""노래방 '소리 늦음' 설정 + 리듬 게임 소리 늦음 맞추기 (2026-12-21)
실행: python tests/test_sound_delay.py [게임 폴더=games] [화면사진폴더]   (playwright 필요)"""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMES = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "games")
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
fails = []

def ok(name, got, want=True):
    good = got == want
    print(("PASS " if good else "FAIL ") + name + ("" if good else f"  받은 값 {str(got)[:300]} / 바라는 값 {str(want)[:300]}"), flush=True)
    if not good:
        fails.append(name)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

# 소리 엔진 대신 '늘 맞는 음을 L 초 늦게 부르는 아이'를 흉내내 한 음 한 음이 어느 음으로 채점되는지 본다
SING = """L=>{const mel=SONGS[0].melody;let hit=0,all=0;
  for(const n of mel){for(let t=n.t+0.02;t<n.t+n.d-0.02;t+=0.05){       // 아이가 t 에 해당하는 음을 실제로는 t+L 에 부름
    const j=Math.max(0,t+L-JUDGE_LAT);const m=mel.find(x=>j>=x.t&&j<=x.t+x.d);all++;if(m&&m.f===n.f)hit++;}}
  return Math.round(hit/all*100)}"""

def main():
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=GAMES)); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        # ── 노래방
        def nora(lat=None, w=390, h=844):
            c = b.new_context(viewport={"width": w, "height": h}, service_workers="block"); pg = c.new_page(); pg.errs = []
            pg.on("pageerror", lambda e: pg.errs.append(str(e)[:150]))
            if lat is not None:
                pg.add_init_script(f"if(localStorage.getItem('sv4_lat')===null)localStorage.setItem('sv4_lat','{lat}')")
            pg.goto(base + "noraebang-v4/index.html", wait_until="load"); pg.wait_for_timeout(900)
            return c, pg
        val = lambda pg: pg.evaluate("()=>[JUDGE_LAT,(document.getElementById('latVal')||{}).textContent,localStorage.getItem('sv4_lat')]")
        c, pg = nora()
        ok("1. 안 만지면 예전과 같은 0.18초, 저장도 안 함", val(pg), [0.18, "0.18초", None])
        ok("1. 안 만지면 채점도 예전 그대로(제때 부르면)", pg.evaluate(SING, 0.18), 100)
        ok("1. (전제) 0.4초 늦게 들리는 스피커에서는 채점이 어긋남", pg.evaluate(SING, 0.4) < 90)
        if pg.query_selector("#btnLatUp"):
            pg.click("#btnSet"); pg.wait_for_timeout(250)
            r = pg.evaluate("""()=>{const P=document.getElementById('setPanel').getBoundingClientRect();const f=['btnLatDn','latVal','btnLatUp'].map(i=>document.getElementById(i).getBoundingClientRect());
              return [f.every(q=>q.left>=P.left&&q.right<=P.right&&q.top>=P.top&&q.bottom<=P.bottom),f[0].height>=48&&f[2].height>=48,f[0].right<=f[1].left&&f[1].right<=f[2].left,document.documentElement.scrollWidth<=innerWidth]}""")
            ok("2. 설정 칸이 폭 390 에서 안 잘리고 안 겹침", r, [True] * 4)
            if SHOTS:
                pg.screenshot(path=os.path.join(SHOTS, "nora_390.png"))
            for _ in range(4):
                pg.click("#btnLatUp")
            ok("2. ▶ 네 번 → 0.38초, 저장", val(pg), [0.38, "0.38초", "0.38"])
            ok("2. 그 뒤 0.4초 늦은 스피커 채점이 좋아짐", pg.evaluate(SING, 0.4) >= 95)
            for _ in range(9):
                pg.click("#btnLatUp")
            ok("2. 0.5초를 못 넘음", val(pg)[0], 0.5)
            for _ in range(15):
                pg.click("#btnLatDn")
            ok("2. 0초 밑으로 안 내려감", val(pg), [0, "0.00초", "0"])
            ok("2. 만지는 동안 설정 칸이 안 닫힘", pg.evaluate("()=>!document.getElementById('setPanel').hidden"))
            pg.reload(wait_until="load"); pg.wait_for_timeout(700)
            ok("3. 0 으로 두고 다시 열어도 0 (예전엔 0.18 로 돌아감)", val(pg), [0, "0.00초", "0"])
        else:
            ok("2. '소리 늦음' 단추가 있음", False)
        ok("3. 스크립트 오류 0", pg.errs, []); c.close()
        for bad, want in (("0", 0), ("abc", 0.18), ("9", 0.5), ("-1", 0), ("0.3", 0.3)):
            c, pg = nora(bad); ok(f"3. 저장된 값 '{bad}' → {want}", val(pg)[0], want); c.close()
        if SHOTS:
            for w, h, n in ((320, 640, "nora_320"), (1280, 800, "nora_pc")):
                c, pg = nora(w=w, h=h); pg.click("#btnSet"); pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(SHOTS, n + ".png")); c.close()

        # ── 리듬 게임: 소리가 L 초 늦게 '들리는' 기기에서, 들리는 박자에 딱 맞춰 누르는 아이
        def rhythm(lat, how="window.__lat=v=>v;"):
            c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
            get = "undefined" if lat is None else f"window.__lat({json.dumps(lat)})"
            pg.add_init_script(how + "Object.defineProperty(AudioContext.prototype,'outputLatency',{configurable:true,get(){return " + get + "}});")
            pg.goto(base + "rhythm-game.html", wait_until="load"); pg.wait_for_timeout(500)
            real = lat if isinstance(lat, (int, float)) and 0 < lat < 5 else 0
            r = pg.evaluate("""async L=>{selectSong(0);document.getElementById('howtoGo').click();const jumps=[];let prev=null;
              const heard=()=>(ACTX.currentTime-L-zeroAudio)*1000;           // 귀에 들리는 시각
              const todo=notes.slice(0,8);const e0=performance.now();
              for(const n of todo){while(heard()<n.time){await new Promise(r=>setTimeout(r,1));const e=elapsedMs();if(prev!==null&&e<prev-1&&e>-curTravel)jumps.push([prev,e]);prev=e;if(performance.now()-e0>60000)return 'timeout'}hitLane(n.lane)}
              return {perfects,greats,goods,bads,misses,diff:Math.round(elapsedMs()-heard()),jumps:jumps.length}}""", real)
            c.close(); return r, errs
        r, e = rhythm(0.2)
        ok("4. 0.2초 늦은 기기에서 들리는 대로 누르면 8개 모두 PERFECT", [r["perfects"], r["misses"]], [8, 0]); print("   ", r)
        ok("4. 곡 도중 시계가 뒤로 튀지 않음", [r["jumps"], e], [0, []])
        # 블루투스는 소리가 나가기 시작한 뒤에야 값을 알려 준다 — 처음 0.5초는 0
        r, e = rhythm(0.2, "window.__lat=v=>ACTX&&zeroAudio&&ACTX.currentTime>0.5?v:0;")
        ok("4. 값이 늦게 나와도 첫 노트 전에 맞춰 8개 모두 PERFECT", [r["perfects"], r["jumps"], e], [8, 0, []])
        r, e = rhythm(None)
        ok("5. 값이 없는 브라우저는 예전 그대로", [r["perfects"], abs(r["diff"]) <= 25, e], [8, True, []])
        r, e = rhythm(0)
        ok("5. 늦음 0 인 기기도 예전 그대로", [r["perfects"], abs(r["diff"]) <= 25, e], [8, True, []])
        r, e = rhythm(9)
        ok("5. 엉뚱한 값(9초)은 0.4초로 자름", -410 <= r["diff"] <= -380 if isinstance(r, dict) else r); print("   ", r)
        b.close()
    srv.shutdown()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
