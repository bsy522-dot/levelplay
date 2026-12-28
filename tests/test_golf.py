"""바닷가 골프 — 배움퀘스트 카드에서 열리고, 배우기·한 홀 끝까지·이어 하기·연습장·퍼팅·스윙 교실·규칙(정답 자리 무작위)·점수 적기·나가기가 되는지 (폰 390).
실행: python tests/test_golf.py [주소]   주소를 주면 공개판을 본다 (playwright 필요)"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 화면은 그대로 두고 시간만 빨리: 공 단추를 톡, 고리가 겹칠 때 톡
AUTO = """()=>{ const g=__g,G=g.G; let busy=0; const T=setTimeout; window.setTimeout=(f,ms,...a)=>T(f,ms/6,...a);
 window.iv=setInterval(()=>{ if(document.querySelector('#modal').classList.contains('on')||document.querySelector('#mis').classList.contains('fin')) return;
  if(G.st=='fly0') return g.tick(1.2);
  if(G.st=='aim'&&document.querySelector('#pad').classList.contains('on')){ if(!busy){ busy=1; const b=document.querySelector('#bt'),o={pointerId:1,clientX:195,clientY:600,bubbles:true}; b.setPointerCapture=()=>{}; b.dispatchEvent(new PointerEvent('pointerdown',o)); b.dispatchEvent(new PointerEvent('pointerup',o)); } return g.tick(.1); }
  busy=0; if(G.st=='down'&&Math.abs(G.t-g.SH.TD)<.05&&G.tap==null) g.SH.tap(); g.tick(G.st=='down'?.03:.5); },12); }"""

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass   # 창이 닫히며 끊긴 연결
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name); v or fails.append(name)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2).new_page(); errs = []; miss = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("response", lambda r: miss.append(r.url) if r.status >= 400 and "/golf/" in r.url else None)
        pg.goto(base + "index.html", wait_until="load"); pg.wait_for_timeout(1500)
        ok("새 판과 라운드 기록 카드", pg.evaluate("()=>GMS.filter(g=>g.u.includes('games/golf')).map(g=>gameVN(g)+'|'+g.u)") == ["바닷가 골프|games/golf/index.html", "골프 트래커|games/golf-tracker-v3.html"])
        ok("카드 그림", pg.evaluate("fetch('assets/thumbs/golf.jpg').then(r=>r.ok)"))
        go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None; pg.wait_for_timeout(600)
        def enter():
            pg.evaluate("()=>oG('games/golf/index.html','바닷가 골프')"); f = pg.wait_for_selector("#gF").content_frame(); f.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(1500); return f
        f = enter(); tap = lambda q: f.locator(q).first.tap(); W = pg.wait_for_timeout; T = lambda q: f.inner_text(q)
        ok("첫 화면 글꼴", f.evaluate("document.fonts.check('900 20px BB','바닷가 골프')")); ok("첫 화면 할 일 셋", f.evaluate("document.querySelectorAll('#menu [data-m]').length") == 3)
        tap("[data-m=learn]"); W(1700); ok("배우기 첫 걸음은 짧은 퍼트", "짧은 퍼트" in T("#mis")); f.evaluate(AUTO); f.wait_for_function("document.querySelector('#mis').classList.contains('fin')", timeout=30000); ok("톡톡만으로 첫 걸음 해냄", "잘했어요" in T("#mis") and f.evaluate("!!__g.SV.les.p1")); ok("첫 미션을 깸(공을 홀에 쏙)", f.evaluate("__g.Q.done('cup')"))
        f.evaluate("__g.enter(__g.MD.Round,{who:['pat'],holes:[0,1],lv:0})"); f.wait_for_selector("#modal.on", timeout=60000); sc = f.evaluate("__g.MD.Round.pl[0].sc[0]"); ok(f"톡톡만으로 1번 홀 끝까지 {sc}타", 1 <= sc <= 6); ok("점수표", "1번 홀 끝" in T("#modal"))
        pg.screenshot(path=os.path.join(os.environ.get("TEMP", "."), "golf_test.png")); f.evaluate("clearInterval(iv)"); pg.reload(); W(1500); go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None
        f = enter(); ok("다시 열면 이어서 하기", "이어서" in T("[data-m=round]")); ok("깬 미션이 남아 있음", f.evaluate("__g.Q.k") >= 1 and f"미션 {f.evaluate('__g.Q.k')} / 11" in T("#msn")); tap("#msn button"); W(400); ok("미션 목록 열한 개와 다음 할 일", f.evaluate("[document.querySelectorAll('.qx-l .r').length,document.querySelectorAll('.qx-l .r.n em').length]") == [11, 1]); tap(".qx-l .x"); W(300); tap("[data-m=round]"); W(400); tap("[data-a=go]"); W(2500); ok("2번 홀부터 이어짐", "2번 홀" in T("#nm"))
        f.evaluate(AUTO); f.wait_for_function("__g.MD.Round.pl[0].n_>=1&&__g.G.st=='aim'||__g.MD.Round.pl[0].done", timeout=40000); f.evaluate("clearInterval(iv)"); q0 = f.evaluate("[__g.SV.go.pl[0].n_,__g.SV.go.pl[0].x,__g.SV.go.pl[0].z]"); pg.reload(); W(1500); go = pg.get_by_text("별명 없이 바로 시작"); go.click() if go.count() and go.first.is_visible() else None
        f = enter(); tap("[data-m=round]"); W(400); tap("[data-a=go]"); f.wait_for_function("__g.G.st=='aim'", timeout=20000); q1 = f.evaluate("[__g.MD.Round.pl[0].n_,__g.G.b.x,__g.G.b.z]"); ok(f"홀 중간에 나가도 그 공부터 이어짐 {q0[0]}타째", q0[0] >= 1 and all(abs(a - b_) < .01 for a, b_ in zip(q0, q1))); tap("#home"); W(1200)
        tap("[data-m=prac]"); W(400); tap("[data-a=range]"); W(1800); tap("#club"); W(400); ok("채 열네 개", f.evaluate("document.querySelectorAll('#modal [data-a]:not([data-a=x])').length") == 14); tap("[data-a=i5]"); W(500); ok("고른 채로 바뀜", "5번 아이언" in T("#club")); tap("#home"); W(1200)
        tap("[data-m=prac]"); W(400); tap("[data-a=putt]"); W(1800); ok("퍼팅 연습", "퍼팅" in T("#nm") and "퍼터" in T("#club") if f.locator("#club").is_visible() else "퍼팅" in T("#nm")); tap("#home"); W(1200)
        tap("[data-m=prac]"); W(400); tap("[data-a=school]"); W(1600); ok("스윙 교실", "준비" in T("#slid")); f.evaluate("(e=>{e.value=3;e.oninput();e.onchange()})(document.querySelector('#slid input'))"); W(300); ok("밀면 자세가 바뀜", "꼭대기" in T("#slid")); tap("#home"); W(1200)
        pos = set()
        for _ in range(3):
            f.evaluate("__g.rules()"); W(200)
            for _ in range(5):
                tap(".qz button"); W(150); pos.add(f.evaluate("[...document.querySelectorAll('.qz button')].findIndex(b=>b.classList.contains('y'))")); tap("#modal [data-n]"); W(150)
        ok(f"규칙 정답 자리가 섞임 {sorted(pos)}", len(pos) >= 3); tap("#modal [data-a=x]"); W(300)
        tap("#set2"); W(300); tap("[data-a=real]"); W(300); tap("[data-a=new]"); W(300); f.locator("#modal input[type=text]").fill("시험 골프장"); tap("[data-s='1,1']"); tap("[data-a=next]"); W(200); tap("[data-a=next]"); W(200); tap("[data-a=end]"); W(300); ok("진짜 점수 적기 합계", "시험 골프장 · 9타" in T("#modal")); tap("#modal [data-a=x]"); W(300)
        ok("백업에 들어감", pg.evaluate("()=>typeof BK_RE!=='undefined'?BK_RE.test('golfIsle'):document.documentElement.innerHTML.includes(\"'golfIsle'\")"))
        tap("#home2"); W(1500); ok("배움퀘스트로 나가기", pg.evaluate("()=>{const e=document.getElementById('gF');return !e||!e.offsetParent||!/golf/.test(e.src)}"))
        ok("빠진 파일 없음 " + str(miss[:3]), not miss); ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
