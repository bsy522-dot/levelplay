"""허브에서 상업판 게임이 보이고 열리는지 — python tools/hub_commercial_check.py"""
import functools, http.server, os, socketserver, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
res = []


def check(label, cond, extra=""):
    res.append((label, bool(cond)))
    print(("  PASS " if cond else "  FAIL ") + label + (f"  ({extra})" if extra else ""))


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}"

from playwright.sync_api import sync_playwright  # noqa: E402

with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((412, 915), (1440, 900)):
        ctx = b.new_context(viewport={"width": w, "height": h}, locale="ko-KR", service_workers="block")
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith("data:") else r.abort())
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
        pg.goto(BASE + "/index.html")
        pg.wait_for_timeout(2500)
        games = pg.evaluate("(typeof GMS!=='undefined'?GMS:[]).map(g=>g.nm)")
        check(f"[{w}] 게임 목록에 '동물 공부 모험'", "동물 공부 모험" in games, f"{len(games)}개")
        check(f"[{w}] '심시티' 이름이 화면 목록에 없음", not any("심시티" in g for g in games))
        check(f"[{w}] '도시 만들기' 있음", "도시 만들기" in games)
        body = pg.evaluate("document.body.innerText")
        check(f"[{w}] 화면 글자에 '심시티' 없음", "심시티" not in body)
        pg.goto(BASE + "/games/animal-adventure/index.html")
        pg.locator("a[aria-label='배움퀘스트 홈으로']").click()
        pg.wait_for_timeout(800)
        check(f"[{w}] 게임 ← 단추로 허브에 돌아옴", pg.url.rstrip("/").endswith("index.html") and "/games/" not in pg.url, pg.url)
        check(f"[{w}] 허브 스크립트 오류 0", not errs, "; ".join(errs[:2]))
        ctx.close()
    b.close()
srv.shutdown()
bad = [r for r in res if not r[1]]
print(f"\n통과 {len(res) - len(bad)}/{len(res)}")
sys.exit(1 if bad else 0)
