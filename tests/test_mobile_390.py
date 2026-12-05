"""모바일 390x844 화면 점검 (2026-12-05) — 옆 스크롤 넘침 없음 + 고친 단추가 손가락으로 누를 만한 크기(24px 이상)인지.
실행: python tests/test_mobile_390.py   (playwright 필요)"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = "button[onclick^=\"tgBm(\"]"   # 체험 카드의 즐겨찾기 ☆ 단추

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    fails = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True).new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
        pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html", wait_until="load")
        pg.wait_for_timeout(2500)
        sw, cw = pg.evaluate("()=>[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        if sw > cw:
            fails.append(f"옆 스크롤 넘침 {sw}>{cw}")
        sizes = pg.evaluate("()=>[...document.querySelectorAll(TARGET_SEL)].map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]}).filter(s=>s[0]>0)".replace("TARGET_SEL", repr(TARGET)))
        if not sizes:
            fails.append("대상 단추를 못 찾음: " + TARGET)
        small = [s for s in sizes if s[0] < 24 or s[1] < 24]
        if small:
            fails.append(f"24px 미만 단추 {len(small)}개 (예: {small[:3]})")
        if errs:
            fails.append("스크립트 오류: " + "; ".join(errs[:3]))
        b.close()
    srv.shutdown()
    print(f"대상 {len(sizes)}개 · 화면 폭 {sw}/{cw}")
    for f in fails:
        print("FAIL", f)
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
