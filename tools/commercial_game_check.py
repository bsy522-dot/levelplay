"""상업판 게임 점검 — '10초 안 조작 재미 · 튜토리얼 막힘 0'을 실제 브라우저로 잰다.

  python tools/commercial_game_check.py [게임키 ...]      (Playwright 파이썬)

게임마다 시나리오: 첫 화면 → (튜토리얼·시작 단추를 따라 누름) → 게임판에서 첫 행동 1번.
재는 것
  - first_action_ms : 페이지 열고 '게임 안에서 무언가가 바뀐' 첫 순간까지(목표 ≤ 10초, 사람 손 속도로 누름)
  - taps            : 그때까지 누른 횟수(목표 ≤ 3)
  - blocked         : 튜토리얼 말풍선·막이 다음 단추를 가려 누를 수 없던 횟수(목표 0)
  - errors          : 스크립트 오류(목표 0) · overflow: 가로 넘침(목표 0)
"""
import functools, http.server, json, os, socketserver, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.environ.get("LP_SHOT_DIR", r"E:\작업임시\상업화_20261204\shots\levelplay")
HUMAN_MS = 600   # 사람이 보고 누르는 데 드는 시간(한 번 누를 때마다 더함)
res = []


def check(label, cond, extra=""):
    res.append((label, bool(cond)))
    print(("  PASS " if cond else "  FAIL ") + label + (f"  ({extra})" if extra else ""))


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


Q.extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript"}
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}"

# 시작 단추로 볼 글자(이 순서로 찾는다). 튜토리얼 '다음/확인/알겠어요'도 여기.
START_WORDS = ["시작", "바로 시작", "게임 시작", "새 게임", "출발", "다음", "확인", "알겠어요", "알겠어", "좋아요", "닫기", "건너뛰기", "OK", "Start", "Play"]

# 게임별: 주소, '바뀜'을 재는 JS 식(숫자·문자열 — 처음과 달라지면 행동이 먹힌 것), 첫 행동을 하는 방법
GAMES = {
    "house": {"url": "/games/house-builder-v4.html", "name": "집짓기"},
    "city": {"url": "/games/simcity-v3.html", "name": "도시 만들기"},
    "space3d": {"url": "/games/space-explorer-3d/index.html", "name": "우주 탐험 3D"},
    "animal": {"url": "/games/animal-adventure/index.html", "name": "동물 공부 모험", "act": ".bush.wig"},
}

# 게임판 상태 지문: 보이는 글자 + 캔버스 개수/크기 + localStorage 크기. 첫 행동 뒤 달라져야 한다.
FINGER = """() => {
  const vis = [...document.querySelectorAll('body *')].filter(e => e.offsetParent && e.childElementCount === 0)
    .map(e => (e.innerText || '').trim()).filter(Boolean).join('|').slice(0, 4000);
  const cv = [...document.querySelectorAll('canvas')].map(c => { try { return c.toDataURL('image/png').length } catch (e) { return -1 } }).join(',');
  return vis + '#' + cv + '#' + JSON.stringify(localStorage).length;
}"""

CLICKABLE = """(words) => {
  const els = [...document.querySelectorAll('button, [role=button], a, .btn, [onclick]')].filter(e => {
    const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 8 && r.height > 8 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 &&
           r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  });
  for (const w of words) {
    const hit = els.find(e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').includes(w) && !/뒤로|홈|←/.test(e.innerText || ''));
    if (hit) { const r = hit.getBoundingClientRect(); return { w, x: r.left + r.width / 2, y: r.top + r.height / 2, txt: (hit.innerText || '').trim().slice(0, 30) } }
  }
  return null;
}"""

TOP_AT = """([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('button,[role=button],a,.btn,[onclick]') ? 'btn' : e.tagName) + ':' + (e.innerText || e.className || '').toString().slice(0, 30) : 'none' }"""


def first_action(pg, key, w, h):
    """게임 안에서 첫 행동 — 게임이 정한 첫 대상(act)을 누르거나, 없으면 가장 큰 캔버스 가운데."""
    act = GAMES[key].get("act")
    if act:
        return pg.evaluate("""(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }""", act)
    cv = pg.evaluate("""() => { const c = [...document.querySelectorAll('canvas')].map(c => c.getBoundingClientRect())
        .filter(r => r.width > 100 && r.height > 100).sort((a, b) => b.width * b.height - a.width * a.height)[0];
        return c ? { x: c.left + c.width / 2, y: c.top + c.height / 2 } : null }""")
    return cv


def run_game(b, key, w, h):
    g = GAMES[key]
    ctx = b.new_context(viewport={"width": w, "height": h}, locale="ko-KR", has_touch=w < 800, is_mobile=w < 800)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith("data:") else r.abort())
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    t0 = time.time()
    pg.goto(BASE + g["url"], wait_until="load")
    pg.wait_for_timeout(1500)
    base_fp = pg.evaluate(FINGER)
    taps, blocked, trail, changed_at = 0, 0, [], None
    clock = 1500  # 사람 시간(밀리초): 로딩 대기 + 누를 때마다 HUMAN_MS
    for _ in range(8):
        target = pg.evaluate(CLICKABLE, START_WORDS)
        if not target:
            break
        top = pg.evaluate(TOP_AT, [target["x"], target["y"]])
        if not top.startswith("btn"):
            blocked += 1
            trail.append(f"가림:{target['txt']}←{top}")
        pg.mouse.click(target["x"], target["y"])
        taps += 1
        clock += HUMAN_MS
        trail.append(target["txt"])
        pg.wait_for_timeout(500)
        clock += 500
    # 게임판 첫 행동
    pos = first_action(pg, key, w, h)
    before = pg.evaluate(FINGER)
    if pos:
        pg.mouse.click(pos["x"], pos["y"])
        taps += 1
        clock += HUMAN_MS
        pg.wait_for_timeout(700)
        clock += 700
        trail.append("판 누름")
    after = pg.evaluate(FINGER)
    changed = bool(pos) and after != before          # '판을 누른 그 행동'으로 무언가가 바뀌어야 한다(시작 단추 효과는 안 셈)
    over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
    os.makedirs(SHOTS, exist_ok=True)
    pg.screenshot(path=os.path.join(SHOTS, f"{key}_{w}.png"))
    ctx.close()
    return {"ms": clock, "taps": taps, "blocked": blocked, "changed": changed, "errors": errs, "over": over, "trail": trail,
            "wall_ms": int((time.time() - t0) * 1000)}


from playwright.sync_api import sync_playwright  # noqa: E402

keys = sys.argv[1:] or list(GAMES)
report = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for key in keys:
        for w, h in ((412, 915), (1440, 900)):
            r = run_game(b, key, w, h)
            report[f"{key}_{w}"] = r
            tag = f"[{GAMES[key]['name']} {w}]"
            print(f"{tag} 경로: {' → '.join(r['trail'])}")
            check(f"{tag} 10초 안 첫 행동", r["ms"] <= 10000 and r["changed"], f"{r['ms']/1000:.1f}초 · 누름 {r['taps']}번 · 바뀜 {r['changed']}")
            check(f"{tag} 누름 3번 이하", r["taps"] <= 3, f"{r['taps']}번")
            check(f"{tag} 튜토리얼 막힘 0", r["blocked"] == 0, f"{r['blocked']}번")
            check(f"{tag} 스크립트 오류 0", not r["errors"], "; ".join(r["errors"][:2]))
            check(f"{tag} 가로 넘침 0", r["over"] <= 1, f"{r['over']}px")
    b.close()
srv.shutdown()
os.makedirs(SHOTS, exist_ok=True)
with open(os.path.join(SHOTS, "report.json"), "w", encoding="utf-8") as f:
    json.dump(report, f, ensure_ascii=False, indent=1)
bad = [r for r in res if not r[1]]
print(f"\n통과 {len(res) - len(bad)}/{len(res)}")
sys.exit(1 if bad else 0)
