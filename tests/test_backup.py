"""데이터 백업·복원이 모든 게임 기록을 담고, 지금 기록을 줄이지 않는지 (2026-12-21)
실행: python tests/test_backup.py [화면사진폴더]   (playwright 필요. 지어낸 기록만 쓴다)"""
import functools, glob, http.server, json, os, re, socketserver, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
fails = []
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))

def ok(name, got, want=True):
    good = got == want
    print(("PASS " if good else "FAIL ") + name + ("" if good else f"  받은 값 {str(got)[:300]} / 바라는 값 {str(want)[:300]}"))
    if not good:
        fails.append(name)

U = {"nk": "시험이", "lv": 9, "xp": 321, "xm": 1072, "st": {"knowledge": 22, "stamina": 9, "creativity": 13, "communication": 8, "leadership": 6, "tech": 16},
     "ac": [{"t": "퀴즈", "xp": 5, "m": 0, "ts": 1}], "mp": [], "seen": {"a": 1}, "bookmarks": [], "kidMode": True, "onboarded": True,
     "quizTotal": 77, "quizCorrect": 60, "dailyXP": {"2026-12-19": 40}, "badges": ["first_quiz"]}
GAMES = {
    "lp_user": J({"v6gems": 130, "xp_수학": 45, "v14": {"mastery": {"math_분수": 80}}}),
    "lp_v3_data": J({"dailyXP": {"date": "2026-12-19", "earned": 5, "goal": 80}, "combo": 3, "maxCombo": 12, "totalXP": 900, "_xpMerged2608": True}),
    "bq_kid_v1": J({"v": 1, "day": "2026-12-20", "stickers": [{"d": "2026-12-20", "act": "count"}], "log": [], "parent": {"pin": "", "name": "시험"}}),
    "animalFarmSave": J({"day": 41, "money": 12345, "animals": ["소", "닭"]}),
    "animalFarmTutorialDone": "1",
    "animalFarmBlocked": J(["FARM-1"]),
    "simcity_v3_auto": J({"pop": 1200, "money": 777}),
    "simcity_v3_slot1": J({"pop": 50}),
    "hb_v4_autosave": J({"date": "x", "data": {"rooms": [1, 2]}}),
    "hb_v4_saves": J([{"name": "우리집"}]),
    "civevo_save_1": J({"era": 4}),
    "violinV3_progress": J({"작은별": 3}),
    "piano-v3-progress": J({"바이엘1": {"stars": 3}}),
    "piano-v3-recordings": J([{"n": 1, "notes": "\"따옴표\\ 역슬래시 줄\n바꿈 🎹"}]),
    "saxmaster_v1": J({"lv": 2}),
    "sv3_hs": J({"곡1": {"s": 98, "g": "S"}}),
    "cookingMaster": J({"coins": 500, "earnedStars": {"김밥": 3}}),
    "boxingV5": J({"wins": 8}), "boxingV5_stats": J({"2026-12-20": 3}),
    "history-rpg-save-v8": J({"v": 1, "ep": "ep2"}), "history-rpg-progress-v8": J({"ep1": True}),
    "space-explorer": J({"visited": ["달"]}),
    "mathbattler.save.v2": J({"v": 2, "gold": 9}),
    "sudoku_best_easy": J({"stars": 3, "time": 88}), "hangul_best_word_easy": J({"stars": 2, "score": 10}),
    "wordcon_progress": "14", "golfRounds": J([{"s": 92}]), "animal_adventure_v1": J({"fox": 1}), "lp_math_workbook_wk1_v1": J({"p": 3}),
}
EXTRA = {"otherapp_token": "남의 앱 것", "golfsite_setting": "남의 앱 것", "animalFarmChat": J(["대화"])}   # 담기면 안 되는 이름

def scan_names():
    """게임·본체 소스에서 localStorage 에 쓰는 이름을 모두 찾는다(변수로 이어 붙인 뒤쪽은 x1 로 채움)."""
    out = {}
    files = [os.path.join(ROOT, "index.html"), os.path.join(ROOT, "kid", "index.html")] + glob.glob(os.path.join(ROOT, "*.js"))
    for ext in ("html", "js"):
        files += glob.glob(os.path.join(ROOT, "games", "**", "*." + ext), recursive=True)
    for f in files:
        if "_vendor" in f or os.sep + "_" in f[len(ROOT):]:
            continue
        s = open(f, encoding="utf-8", errors="replace").read()
        const = dict(re.findall(r"""\b([A-Z][A-Z0-9_]*)\s*[=:]\s*['"]([\w.\-]{3,60})['"]""", s))
        for m in re.finditer(r"""localStorage\.setItem\(\s*(?:\\?['"]([^'"\\]+)\\?['"]\s*(\+)?|([\w.]+))""", s):
            if m.group(1):
                out[m.group(1) + ("x1" if m.group(2) else "")] = f
            elif m.group(3) in const:
                out[const[m.group(3)]] = f
            elif m.group(3) not in ("k", "key"):
                out["?" + m.group(3)] = f
        if "animal-farm" in f:
            for k, v in const.items():
                if k.startswith("LS_"):
                    out[v] = f
        if "history-rpg" in s:
            out.update({v: f for k, v in const.items() if v.startswith("history-rpg")})
    return out

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    tmp = tempfile.mkdtemp(prefix="bqbackup_")
    with sync_playwright() as p:
        b = p.chromium.launch()

        def phone(store):
            """기록 store 가 든 가짜 폰을 하나 켠다."""
            c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block", accept_downloads=True)
            pg = c.new_page()
            pg.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort())
            pg.dl, pg.asked, pg.answer, pg.errs = [], [], True, []
            pg.on("download", lambda d: pg.dl.append(d))
            pg.on("pageerror", lambda e: pg.errs.append(str(e)[:150]))
            pg.on("dialog", lambda d: (pg.asked.append(d.message), d.accept() if pg.answer else d.dismiss()))
            pg.goto(base + "/privacy.html")
            pg.evaluate("s=>{for(const k in s)localStorage.setItem(k,s[k])}", store)
            pg.goto(base + "/index.html?ui=old", wait_until="load")
            pg.wait_for_timeout(1500)
            return pg

        def dump(pg):
            return pg.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")

        def put_file(pg, content, name="b.json", wait=900):
            path = os.path.join(tmp, name)
            open(path, "w", encoding="utf-8").write(content if isinstance(content, str) else J(content))
            pg.set_input_files("#importFile", path)
            pg.wait_for_timeout(wait)
            return (pg.evaluate("()=>(document.getElementById('tst')||{}).textContent") or "")

        # ---- 1. 빼기 → 비우기 → 되살리기
        A = phone(dict(GAMES, **EXTRA, lp6=J(U)))
        A.evaluate("()=>{localStorage.setItem('bq_kid_v1',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('bq_kid_v1')),{parent:{pin:'0000',name:'시험'}})))}")
        was = dump(A)
        A.evaluate("()=>exportData()"); A.wait_for_timeout(600)
        ok("1. 백업 파일 하나가 내려받아짐", len(A.dl), 1)
        f = os.path.join(tmp, "a.json"); A.dl[0].save_as(f)
        doc = json.load(open(f, encoding="utf-8"))
        g = doc.get("games", {})
        ok(f"1. 가짜 기록 {len(GAMES)}가지가 모두 담김", [k for k in GAMES if k not in g], [])
        ok("1. 목록에 없는 이름(남의 앱·농장 대화)은 안 담김", [k for k in EXTRA if k in g], [])
        ok("1. 보호자 번호는 파일에 없음", json.loads(g.get("bq_kid_v1", '{"parent":{"pin":"?"}}'))["parent"]["pin"], "")
        A.evaluate("()=>localStorage.clear()")
        A.reload(wait_until="load"); A.wait_for_timeout(1500)
        ok("1. 비운 뒤에는 처음 상태", A.evaluate("()=>[U.lv,U.xp]"), [1, 0])
        before = len(A.dl)
        put_file(A, open(f, encoding="utf-8").read())
        now = dump(A)   # 새로고침 되기 전(되살린 그대로)
        same = lambda k: now.get(k) == (GAMES[k] if k == "bq_kid_v1" else was[k])
        ok("1. 되살린 게임 기록이 글자 하나까지 같음", [k for k in GAMES if not same(k)], [])
        lp, wl = json.loads(now["lp6"]), json.loads(was["lp6"])
        ok("1. 되살린 본체 기록이 모두 같음", {k: lp.get(k) for k in wl if k != "notifications"}, {k: v for k, v in wl.items() if k != "notifications"})
        ok("1. 덮기 전에 지금 기록을 먼저 파일로 저장", len(A.dl) - before, 1)
        A.wait_for_timeout(3500)
        ok("1. 새로고침 뒤에도 레벨·경험치·퀴즈 수 같음", A.evaluate("()=>[U.lv,U.xp,U.quizTotal]"), [9, 321, 77])
        now = dump(A)
        ok("1. 새로고침 뒤에도 게임 기록 같음", [k for k in GAMES if k not in ("lp_user", "lp_v3_data", "bq_kid_v1") and now.get(k) != GAMES[k]], [])
        ok("1. 오류 없음", A.errs, [])
        A.context.close()

        # ---- 2. 옛 형식(본체만)
        B = phone({})
        put_file(B, U, wait=3500)
        ok("2. 옛 백업(본체만)도 되살아남", B.evaluate("()=>[U.nk,U.lv,U.xp,U.quizTotal]"), ["시험이", 9, 321, 77])
        B.context.close()

        # ---- 3. 지금이 더 앞선 폰에 옛 백업을 넣음 → 지금 기록은 하나도 안 줄어듦
        high = dict(U, lv=15, xp=50, quizTotal=300)
        cur = {"lp6": J(high), "animalFarmSave": J({"day": 90}), "lp_user": J({"v6gems": 999})}
        C = phone(cur); was = dump(C)
        msg = put_file(C, dict(U, lv=5, xp=1))
        ok("3. 옛 백업을 넣어도 기록 그대로", dump(C), was)
        ok("3. 왜 안 바꿨는지 알려 줌", "앞서" in msg)
        put_file(C, {"app": "baeumquest", "v": 2, "date": "2026-12-01", "u": dict(U, lv=5, xp=1), "games": {"animalFarmSave": J({"day": 3}), "cookingMaster": J({"coins": 7})}}, wait=3500)
        now = dump(C)
        ok("3. 지금 있는 농장은 안 덮고, 없던 요리 기록만 채움", [now["animalFarmSave"], now.get("cookingMaster")], [J({"day": 90}), J({"coins": 7})])
        ok("3. 레벨·경험치 그대로", C.evaluate("()=>[U.lv,U.xp,U.quizTotal]"), [15, 50, 300])
        C.context.close()

        # ---- 4. 이상한 파일 / 취소 / 자리 모자람
        D = phone(dict(GAMES, lp6=J(dict(U, lv=2)))); was = dump(D)
        new = {"app": "baeumquest", "v": 2, "date": "x", "u": U, "games": {"animalFarmSave": J({"day": 99}), "otherapp_token": "X", "piano-v3-progress": 5, "cookingMaster": J({"coins": 1})}}
        for nm, body in (("깨진 파일", '{"app":"baeumquest","u":{"lv":3'), ("빈 파일", ""), ("목록 파일", "[]"), ("null", "null"), ("남의 파일", '{"hello":1}'), ("본체 없는 파일", '{"app":"baeumquest","v":2,"games":{"animalFarmSave":"x"}}')):
            put_file(D, body, wait=300)
            ok(f"4. {nm}: 기록 그대로", dump(D), was)
        D.answer = False
        put_file(D, new); ok("4. 확인에서 취소: 기록 그대로", dump(D), was)
        ok("4. 확인 글에 레벨이 어떻게 바뀌는지", "레벨 2 → 파일의 레벨 9" in D.asked[-1])
        D.answer = True
        D.evaluate("()=>{const o=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k==='lp6'&&!window._q){window._q=1;throw new DOMException('full','QuotaExceededError');}return o.call(this,k,v);}}")
        msg = put_file(D, new); ok("4. 쓰다가 자리가 모자라면 전부 원래대로", dump(D), was)
        ok("4. 자리가 모자랐다고 알려 줌", "자리가 모자라" in msg)
        put_file(D, new, wait=500); now = dump(D)
        ok("4. 목록에 없는 이름·글자가 아닌 값은 안 써짐", [now.get("otherapp_token"), now["piano-v3-progress"]], [None, GAMES["piano-v3-progress"]])
        ok("4. 파일에 없던 게임 기록은 남음", now["simcity_v3_auto"], GAMES["simcity_v3_auto"])
        D.context.close()

        # ---- 5. 보호자 번호는 이 기기 것 유지
        kid = lambda pin, n: J({"v": 1, "stickers": [n], "parent": {"pin": pin, "name": "시험"}})
        E = phone({"bq_kid_v1": kid("0000", 1)})
        put_file(E, {"app": "baeumquest", "v": 2, "u": U, "games": {"bq_kid_v1": kid("", 2)}}, wait=500)
        ok("5. 스티커는 되살리고 보호자 번호는 그대로", dump(E)["bq_kid_v1"], kid("0000", 2))
        E.context.close()

        # ---- 6. 새 게임이 저장하는 이름이 빠지지 않았는지
        F = phone({})
        names = scan_names()
        skip = {"lp6", "animalFarmChat", "animalFarmReports", "boxingV5_seen_build"}
        miss = F.evaluate("ns=>ns.filter(n=>!LP_SAVE_RE.test(n))", [n for n in names if n not in skip])
        ok(f"6. 소스에서 찾은 저장 이름 {len(names)}가지가 모두 백업 목록에 있음", miss, [])

        # ---- 7. 폰 폭 390 에서 단추
        F.evaluate("()=>go(4)"); F.wait_for_timeout(800)
        r = F.evaluate("()=>['exportBtn','importBtn'].map(i=>{const e=document.getElementById(i);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return r.left>=0&&r.right<=390&&r.width>0})")
        ok("7. 폰 폭 390 에서 백업·복원 단추가 보임", r, [True, True])
        if SHOTS:
            F.evaluate("()=>exportData()"); F.wait_for_timeout(500)
            F.screenshot(path=os.path.join(SHOTS, "backup_390.png"))
        b.close()
    srv.shutdown()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
