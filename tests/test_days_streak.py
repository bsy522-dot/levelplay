"""'오늘' 날짜와 '연속 며칠'이 이 기기 시각으로 맞게 세지는지 (2026-12-21)
실행: python tests/test_days_streak.py   (playwright 필요. 가짜 시계·가짜 기록만 쓴다)"""
import functools, glob, http.server, json, os, re, socketserver, sys, threading
from datetime import datetime, timedelta, timezone
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = timezone(timedelta(hours=9))
fails = []

def ok(name, got, want):
    good = got == want
    print(("PASS " if good else "FAIL ") + name + ("" if good else f"  받은 값 {got!r} / 바라는 값 {want!r}"))
    if not good:
        fails.append(name)

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html?ui=old"
    with sync_playwright() as p:
        b = p.chromium.launch()

        def visit(seed, when, *exprs):
            """seed(저장 기록)를 넣고 when 시각에 앱을 연 뒤 exprs 를 차례로 실행. (저장된 lp6, 값들, 오류)"""
            c = b.new_context(timezone_id="Asia/Seoul", viewport={"width": 390, "height": 844}, service_workers="block")
            pg = c.new_page()
            pg.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort())
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
            pg.clock.install(time=when)
            if seed is not None:
                pg.add_init_script("if(!localStorage.getItem('lp6'))localStorage.setItem('lp6'," + json.dumps(json.dumps(seed)) + ")")
            pg.goto(url, wait_until="load")
            pg.clock.run_for(1500)
            vals = [pg.evaluate(e) for e in exprs]
            u = json.loads(pg.evaluate("()=>localStorage.getItem('lp6')||'{}'"))
            c.close()
            return u, vals, errs

        def at(y, m, d, hh, mm=0):
            return datetime(y, m, d, hh, mm, tzinfo=KST)

        base = {"nk": "시험", "lv": 7, "xp": 120, "xm": 900, "st": {"knowledge": 10, "stamina": 8, "creativity": 12, "communication": 7, "leadership": 5, "tech": 15},
                "ac": [], "mp": [], "seen": {}, "bookmarks": [], "kidMode": True, "onboarded": True}
        learn = "()=>{xp(5,'퀴즈');sv();checkBadges();}"

        u, _, e = visit(base, at(2026, 12, 22, 8), learn)
        ok("1. 아침 8시 공부가 오늘 칸에 적힘", u["dailyXP"], {"2026-12-22": 5})
        ok("1. 오류 없음", e, [])
        u, _, _ = visit(base, at(2026, 12, 22, 23, 50), learn)
        u, _, _ = visit(u, at(2026, 12, 23, 0, 10), learn)
        ok("2. 23:50 과 00:10 은 이틀", u["dailyXP"], {"2026-12-22": 5, "2026-12-23": 5})
        ok("2. 연속 2일", u["streak"], 2)

        u = base
        for i in range(3):
            u, v, _ = visit(u, at(2026, 12, 22 + i, 8), learn, "()=>(document.getElementById('streakHome')||{}).textContent", learn)
        ok("3. 사흘 이어서 3일(같은 날 두 번은 한 번)", u["streak"], 3)
        ok("3. 홈 화면에 '연속 3일째'", "연속 3일째" in (v[1] or ""), True)
        w, v, _ = visit(u, at(2026, 12, 26, 9), "()=>U.streak", "()=>document.getElementById('streakHome').textContent")
        ok("3. 하루 쉬고 열면 화면은 0", v, [0, ""])
        ok("3. 열어 보기만 해서는 공부한 날이 안 바뀜", w["lastVisit"], "2026-12-24")
        w, _, _ = visit(u, at(2026, 12, 26, 9), learn)
        ok("3. 하루 쉬고 다시 하면 1일", w["streak"], 1)
        w, v, _ = visit(u, at(2026, 12, 25, 9), "()=>U.streak")
        ok("3. 어제 했으면 열었을 때 3일 그대로", v, [3])

        u = base
        for i in range(7):
            u, _, _ = visit(u, at(2026, 12, 20 + i, 7, 30), learn)
        ok("4. 이레 이어서 '7일 연속' 배지", "streak_7" in u["badges"], True)
        ok("4. 아침 공부 횟수 7번(날마다 한 번)", u["morningStudy"], 7)

        old = dict(base, streak=0, lastVisit="", dailyXP={"2026-12-19": 40, "2026-12-20": 25}, badges=["first_quiz"], quizTotal=33,
                   dailyMission={"date": "2026-12-20", "tasks": []}, _morningTrackedToday="2026-11-01", morningStudy=1)
        u, _, e = visit(old, at(2026, 12, 22, 8))
        ok("5. 옛 기록: 오류 없음", e, [])
        ok("5. 옛 기록: 레벨·경험치·퀴즈 수·배지·적힌 날 그대로",
           [u.get(k) for k in ("lv", "xp", "quizTotal", "dailyXP")] + ["first_quiz" in u["badges"]], [7, 120, 33, old["dailyXP"], True])

        wk = "()=>[getGoalProgress().xp,getWeekStats().weekXP,getWeekXPData(0).totalXP]"
        _, v, _ = visit(base, at(2026, 12, 21, 8), learn, wk)
        ok("6. 월요일 아침 8시 주간 합계", v[1], [5, 5, 5])
        _, v, _ = visit(base, at(2026, 12, 27, 10), learn, wk)
        ok("6. 일요일 공부도 이번 주 합계에", v[1], [5, 5, 5])
        _, v, _ = visit(dict(base, dailyXP={"2026-12-20": 99}), at(2026, 12, 21, 10), learn, wk)
        ok("6. 지난 일요일 공부는 이번 주에 안 섞임", v[1], [5, 5, 5])
        # 고치기 전 앱이 적어 둔 같은 주(하루 앞 날짜)의 목표와 받은 보너스가 유지되어야 한다
        g = dict(base, weeklyGoal={"week": "2026-12-20", "xpTarget": 300, "quizTarget": 30, "videoTarget": 10, "bonusClaimed": True})
        u, _, _ = visit(g, at(2026, 12, 23, 10), "()=>renderGoalArea()", "()=>sv()")
        ok("6. 이번 주 목표·받은 보너스 유지", [u["weeklyGoal"]["xpTarget"], u["weeklyGoal"]["bonusClaimed"]], [300, True])
        # 옛 판(영국 시각)이 어제 아침 공부를 '그저께'로 적어 둔 연속 학습(lp_user.v9streak) — 새 판이 끊으면 안 된다
        def v9(s9, when):
            c = b.new_context(timezone_id="Asia/Seoul", service_workers="block"); pg = c.new_page()
            pg.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort()); pg.clock.install(time=when)
            pg.add_init_script("if(!localStorage.getItem('lp_user'))localStorage.setItem('lp_user'," + json.dumps(json.dumps({"v9streak": s9})) + ")")
            pg.goto(url, wait_until="load"); pg.clock.run_for(1500)
            pg.evaluate("()=>{try{v9ListenAnswer(0,0)}catch(e){}}")
            r = json.loads(pg.evaluate("()=>localStorage.getItem('lp_user')"))["v9streak"]; c.close()
            return r
        old9 = {"current": 12, "best": 12, "lastDate": "2026-12-20", "freezes": 0, "history": ["2026-12-20"]}
        r = v9(old9, at(2026, 12, 22, 10))
        ok("8. 옛 기록이 하루 앞으로 적혀 있어도 12일 → 13일로 이어짐", [r["current"], r["freezes"], r["lastDate"]], [13, 0, "2026-12-22"])
        r = v9(r, at(2026, 12, 24, 10))
        ok("8. 봐주는 것은 첫 한 번만 — 그 뒤 하루 쉬면 1일", r["current"], 1)
        r = v9(dict(old9, freezes=2), at(2026, 12, 22, 10))
        ok("8. 보호권도 안 씀", [r["current"], r["freezes"]], [13, 2])
        r = v9(dict(old9, lastDate="2026-12-19"), at(2026, 12, 22, 10))
        ok("8. 정말 이틀 넘게 쉰 기록은 예전처럼 1일", r["current"], 1)
        r = v9(dict(old9, lastDate="2026-12-21"), at(2026, 12, 22, 10)); r = v9(r, at(2026, 12, 24, 10))
        ok("8. 제대로 적힌 기록은 봐주지 않음", r["current"], 1)
        b.close()
    srv.shutdown()
    left = [os.path.basename(f) for f in [os.path.join(ROOT, "index.html")] + glob.glob(os.path.join(ROOT, "v*_patch.js"))
            if "toISOString().slice(0,10)" in open(f, encoding="utf-8").read()]
    ok("7. 본체·패치에 영국 시각 날짜가 안 남음", left, [])
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
