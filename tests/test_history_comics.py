"""역사 만화 화면 시험 (2026-12-22, 12-23 통째 만화 30편 추가) — 홈 카드 → 목록 → 컷 1편·통째 30편 그림 → 뒤로, 폰 390·PC 1200.
실행: python tests/test_history_comics.py [사진 둘 폴더]"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = sys.argv[1] if len(sys.argv) > 1 else None
bad, n = [], 0
def ok(name, c, d=""):
    global n; n += 1; print("PASS" if c else "FAIL", name, "" if c else repr(d)[:200])
    if not c: bad.append(name)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); srv.daemon_threads = True; srv.handle_error = lambda *a: None   # 화면이 먼저 끊은 연결은 조용히
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_address[1]}/"
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, w in (("폰", 390), ("PC", 1200)):
        # 서비스 워커를 켠 채로 본다 — 게임 폴더 밖 화면에는 옛 패치가 끼어들기 때문
        g = b.new_context(viewport={"width": w, "height": 844}).new_page(); err = []; miss = []
        g.on("pageerror", lambda e: err.append(str(e))); g.on("response", lambda r: r.status >= 400 and "history-comics" in r.url and miss.append(r.url))
        shot = lambda name: OUT and g.screenshot(path=os.path.join(OUT, f"{name}_{tag}.png"))
        g.goto(URL + "index.html"); g.wait_for_function("window.san", timeout=20000); g.evaluate("san.tree()"); g.wait_for_selector("#ltHistoryComics", timeout=20000); g.wait_for_timeout(1500)
        g.evaluate("document.querySelectorAll('#onboardOverlay,#mo').forEach(x=>{x.style.display='none'})")
        ok(tag + " 홈에 카드 하나", g.locator("#ltHistoryComics").count() == 1); shot("홈")
        ok(tag + " 다른 과목 카드 그대로", g.locator(".lt-subj").count() > 5, g.locator(".lt-subj").count())
        g.evaluate("document.getElementById('ltHistoryComics').click()"); g.wait_for_selector(".ep"); g.wait_for_timeout(400)
        ok(tag + " 만화 36편", g.locator(".ep").count() == 36, g.locator(".ep").count())
        ok(tag + " 줄거리 세 묶음", g.evaluate("[...document.querySelectorAll('h2.sec')].map(x=>x.textContent).join('|')") == "고려 이야기|대만 이야기|대만 문화유산 이야기")
        ok(tag + " 가족 여행은 안 올림", "가족" not in g.inner_text("main")); ok(tag + " 옛 패치가 안 끼어듦", g.evaluate("document.querySelectorAll('script[src*=_patch]').length") == 0); shot("목록")
        for i in ("goryeo01",):
            g.goto(URL + "games/history-comics/index.html#" + i); g.wait_for_selector(".cut")
            g.evaluate("document.querySelectorAll('img').forEach(x=>x.loading='eager')")
            g.wait_for_function("[...document.images].every(x=>x.complete)", timeout=20000)
            ok(f"{tag} {i} 그림 12장", g.evaluate("[...document.querySelectorAll('.cut img')].filter(x=>x.naturalWidth===1280).length") == 12)
            ok(f"{tag} {i} 가로 넘침 0", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
            ok(f"{tag} {i} 만들 때 메모 없음", not any(t in g.inner_text("main") for t in ("인서트", "받은 대본", "시험 화면")))
            if i == "goryeo01": shot("읽기")
        PAGES = {"taiwan01": 1, "taiwan02": 1, "taiwan03": 1, "taiwan04": 2, "taiwan05": 1, "taiwan06": 1, "taiwan07": 2, "taiwan08": 2, "taiwan09": 2, "taiwan10": 2, "taiwan11": 2, "taiwan12": 2, "taiwan13": 2, "taiwan14": 2, "taiwan15": 4, "taiwan16": 4, "taiwan17": 4, "taiwan18": 4, "taiwan19": 3, "heritage20": 3, "heritage21": 2, "heritage22": 2, "heritage23": 2, "heritage24": 2, "heritage25": 2, "heritage26": 2, "heritage27": 1, "heritage28": 1, "heritage29": 1, "heritage30": 1, "heritage31": 1, "heritage32": 1, "heritage33": 1, "heritage34": 2, "heritage35": 2}
        for i, k in PAGES.items():
            g.goto(URL + "games/history-comics/index.html#" + i); g.wait_for_selector(".pg")
            g.evaluate("document.querySelectorAll('img').forEach(x=>x.loading='eager')")
            g.wait_for_function("[...document.images].every(x=>x.complete)", timeout=20000)
            ok(f"{tag} {i} 만화 {k}쪽 모두 뜸", g.evaluate("[...document.querySelectorAll('img.pg')].filter(x=>x.naturalWidth>800&&x.naturalHeight>1000).length") == k)
            ok(f"{tag} {i} 가로 넘침 0", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
            ok(f"{tag} {i} 설명 글 없음", g.locator(".cut").count() == 0)
            if i == "taiwan15": shot("통째만화")
            ok(f"{tag} {i} 빠진 쪽 없음", "준비 중" not in g.inner_text("main"))
        ok(tag + " 폰에서만 크게 보기 안내", g.evaluate("getComputedStyle(document.querySelector('.hint')).display") == ("block" if w < 700 else "none"))
        g.click("text=← 만화 목록"); g.wait_for_selector(".ep"); g.evaluate("scrollTo(0,200)"); y = g.evaluate("scrollY")
        g.evaluate("document.querySelectorAll('.ep')[2].click()"); g.wait_for_selector(".cut,.pg"); g.go_back(); g.wait_for_selector(".ep")
        ok(tag + " 뒤로 = 보던 목록 자리", g.evaluate("scrollY") == y, y)
        ok(tag + " 작은 단추 0", g.evaluate("[...document.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height<44).length") == 0)
        g.click("text=← 배움퀘스트"); g.wait_for_selector("#san .ask", timeout=20000); ok(tag + " 앱 홈으로 돌아옴", True)
        ok(tag + " 화면 오류 0", not err, err); ok(tag + " 빠진 파일 0", not miss, miss)
    b.close()
srv.shutdown(); print(f"{n-len(bad)}/{n}", "ALL PASS" if not bad else bad); sys.exit(bool(bad))
