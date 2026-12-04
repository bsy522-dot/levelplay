"""동물 공부 모험 끝까지 해 보기 — 412×915·1440×900.  python tools/animal_adventure_check.py"""
import functools, http.server, os, re, socketserver, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AXE = os.environ.get("LP_AXE", r"E:\작업임시\상업화_20261204\build\node_modules\axe-core\axe.min.js")
SHOTS = os.environ.get("LP_SHOT_DIR", r"E:\작업임시\상업화_20261204\shots\levelplay")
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
URL = f"http://127.0.0.1:{srv.server_address[1]}/games/animal-adventure/index.html"

# 회사·남의 캐릭터 이름이 들어가면 안 된다
BANNED = re.compile(r"포켓몬|피카츄|Pokemon|Pokémon|디지몬|하츄핑|티니핑|뽀로로|AP ?Global|에이피글로벌|apglobal", re.I)

from playwright.sync_api import sync_playwright  # noqa: E402

src = open(os.path.join(ROOT, "games", "animal-adventure", "index.html"), encoding="utf-8").read()
check("남의 캐릭터·회사 이름 0", not BANNED.search(src))
check("바깥 주소 0(그림·소리 모두 파일 안)", not re.search(r"https?://", src))

with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((412, 915), (1440, 900)):
        ctx = b.new_context(viewport={"width": w, "height": h}, locale="ko-KR", has_touch=w < 800)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.wait_for_timeout(500)
        n = pg.locator(".bush.wig").count()
        check(f"[{w}] 첫 화면에 흔들리는 풀숲 8곳(시작 단추 없이 바로 놀기)", n == 8, f"{n}")
        # 풀숲이 화면 안·겹치지 않음·손가락 크기
        boxes = pg.evaluate("[...document.querySelectorAll('.bush')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})")
        inside = all(x >= 0 and y >= 0 and x + bw <= w + 1 and bh >= 44 and bw >= 44 for x, y, bw, bh in boxes)
        ov = any(abs(a[0] - c[0]) < a[2] * 0.8 and abs(a[1] - c[1]) < a[3] * 0.8 for i, a in enumerate(boxes) for c in boxes[i + 1:])
        check(f"[{w}] 풀숲이 화면 안·44px 이상·서로 안 겹침", inside and not ov)
        # 첫 풀숲: 오답 한 번 → 정답
        pg.locator(".bush").first.click()
        check(f"[{w}] 누르면 동물 카드가 열림", pg.locator("#dlg.on").count() == 1)
        name = pg.locator("#dname").inner_text()
        animals = pg.evaluate("__aa.ANIMALS.map(a=>({id:a.id,name:a.name,right:a.a[0]}))")
        right = next(a["right"] for a in animals if a["name"] == name)
        wrong = pg.locator(".choice").filter(has_not_text=right).first
        wrong.click()
        check(f"[{w}] 오답이면 부드러운 안내·다시 고를 수 있음", "아깝다" in pg.locator("#dsay").inner_text() and pg.locator(".choice:not([disabled])").count() == 2)
        pg.locator(".choice", has_text=right).click()
        say = pg.locator("#dsay").inner_text()
        check(f"[{w}] 정답이면 친구 등록(조사도 맞게)", "친구가 됐어요" in say and "(과)" not in say, say)
        pg.keyboard.press("Escape")
        check(f"[{w}] Esc 로 닫힘", pg.locator("#dlg.on").count() == 0)
        check(f"[{w}] 친구 수 1", "친구 1 / 8" in pg.locator("#count").inner_text())
        # 나머지 7마리 — 키보드로도 되는지 섞어서
        for a in animals:
            if pg.evaluate(f"!!__aa.save()['{a['id']}']"):
                continue
            pg.locator(f".bush[data-id='{a['id']}']").click()
            pg.locator(".choice", has_text=a["right"]).click()
            pg.locator("#dgo").click()
        check(f"[{w}] 8마리 모두 찾으면 '탐험 완료'", "탐험 완료" in pg.locator("#win").inner_text())
        pg.reload()
        pg.wait_for_timeout(300)
        check(f"[{w}] 다시 열어도 기억(저장)", "친구 8 / 8" in pg.locator("#count").inner_text())
        pg.locator("#btnBook").click()
        check(f"[{w}] 도감 8칸 모두 열림", pg.locator(".slot:not(.lock)").count() == 8)
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        check(f"[{w}] 가로 넘침 0", over <= 1, f"{over}px")
        check(f"[{w}] 스크립트 오류 0", not errs, "; ".join(errs[:2]))
        if os.path.exists(AXE):
            pg.locator("#again").click()
            pg.locator(".bush").nth(2).click()
            pg.add_script_tag(path=AXE)
            vs = pg.evaluate("""async () => (await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa']}}))
                .violations.filter(v => ['serious','critical'].includes(v.impact)).map(v => v.id + '×' + v.nodes.length + ' ' + v.nodes[0].target.join(' '))""")
            check(f"[{w}] WCAG AA 심각·치명 0(카드 열린 상태)", not vs, "; ".join(vs[:4]))
            os.makedirs(SHOTS, exist_ok=True)
            pg.screenshot(path=os.path.join(SHOTS, f"animal_card_{w}.png"))
            pg.keyboard.press("Escape")
            pg.screenshot(path=os.path.join(SHOTS, f"animal_scene_{w}.png"))
        ctx.close()
    b.close()
srv.shutdown()
bad = [r for r in res if not r[1]]
print(f"\n통과 {len(res) - len(bad)}/{len(res)}")
sys.exit(1 if bad else 0)
