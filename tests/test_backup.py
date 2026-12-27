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
            last, same = None, 0   # 앱이 켜지며 스스로 적는 기록(출석·리그)이 끝날 때까지 — PC 가 바쁘면 1.5초를 넘긴다
            for _ in range(40):
                now = dump(pg); same = same + 1 if now == last else 0; last = now
                if same >= 4: break
                pg.wait_for_timeout(400)
            return pg

        def dump(pg):
            return pg.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")

        def put_file(pg, content, name="b.json", wait=900):
            path = os.path.join(tmp, name)
            open(path, "w", encoding="utf-8").write(content if isinstance(content, str) else J(content))
            pg.set_input_files("#importFile", path)
            pg.wait_for_timeout(wait)
            return (pg.evaluate("()=>(document.getElementById('tst')||{}).textContent") or "")

        def still(pg):
            """새로고침을 막아, 되살리기가 쓴 그대로를 볼 수 있게 한다."""
            pg.evaluate("()=>{window.lpReload=()=>{window._re=(window._re||0)+1}}")

        def box(pg):
            return pg.evaluate("()=>document.getElementById('mo').classList.contains('sh')?document.getElementById('moB').innerText:''") or ""

        def press(pg, label, wait=700):
            """창 안에서 글자가 딱 맞는 단추를 누른다. 없으면 False."""
            r = pg.evaluate("t=>{const e=[...document.querySelectorAll('#moB button')].find(b=>b.textContent.trim()===t);if(!e)return false;e.click();return true}", label)
            pg.wait_for_timeout(wait)
            return r

        def press_undo(pg, label):
            """날짜·시각이 앞에 붙은 되돌리기 단추(맨 위 것)를 누른다. 날짜가 없으면 못 누른다."""
            r = pg.evaluate("t=>{const e=[...document.querySelectorAll('#moB button')].find(b=>b.textContent.endsWith(t));if(!e||!/^\\d+월 \\d+일 \\d+시 \\d+분 /.test(e.textContent))return false;e.click();return true}", label)
            pg.wait_for_timeout(700)
            return r

        def rows(pg):
            """고르는 칸들: {이름: 처음 골라진 것}"""
            return pg.evaluate("()=>Object.fromEntries([...document.querySelectorAll('#moB select')].map(e=>[e.getAttribute('aria-label'),e.selectedOptions[0].textContent]))")

        def pick(pg, name):
            pg.select_option(f'#moB select[aria-label="{name}"]', "file")

        def keep(pg, name):
            pg.select_option(f'#moB select[aria-label="{name}"]', "now")

        ASK = "골라 주세요"

        def press_rest(pg, label, wait=700):
            """아직 안 고른 것은 모두 '이 폰 것 두기'로 고른 뒤 누른다."""
            pg.evaluate("()=>document.querySelectorAll('#moB select').forEach(e=>{if(!e.value)e.value='now'})")
            return press(pg, label, wait)

        msgs = lambda pg: pg.evaluate("()=>[...document.querySelectorAll('#moB [id=lpMsg]')].map(e=>[...e.attributes].every(a=>/^[\\w-]+$/.test(a.name))?e.getAttribute('role'):'꼬리표가 깨짐')")

        def V2(u, games, date="2026-12-01"):
            return {"app": "baeumquest", "v": 2, "date": date, "u": u, "games": games}

        # ---- 1. 빼기 → 비우기 → 되살리기
        A = phone(dict(GAMES, **EXTRA, lp6=J(U)))
        A.evaluate("()=>{localStorage.setItem('bq_kid_v1',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('bq_kid_v1')),{parent:{pin:'0000',name:'시험'}})))}")
        was = dump(A)
        A.evaluate("()=>exportData()"); A.wait_for_timeout(900)
        ok("1. 백업 파일 하나가 내려받아짐", len(A.dl), 1)
        t = box(A)
        ok("1. 저장했다고 단정하지 않고, 파일이 보이는지 확인하라고 함", ["저장했" in t or "담았어요" in t, "보이면" in t, "levelplay_backup_" in t], [False, True, True])
        text = A.evaluate("()=>{const e=document.getElementById('lpText');return e?e.value:''}")
        ok("1. 파일이 안 될 때 쓸 글자도 같이 줌", bool(re.fullmatch(r"BQB1[rz]\.[0-9a-f]{8}\.[\w-]+\.", text)))
        f = os.path.join(tmp, "a.json"); A.dl[0].save_as(f)
        doc = json.load(open(f, encoding="utf-8"))
        g = doc.get("games", {})
        ok(f"1. 가짜 기록 {len(GAMES)}가지가 모두 담김", [k for k in GAMES if k not in g], [])
        ok("1. 목록에 없는 이름(남의 앱·농장 대화)은 안 담김", [k for k in EXTRA if k in g], [])
        ok("1. 보호자 번호는 파일에 없음", json.loads(g.get("bq_kid_v1", '{"parent":{"pin":"?"}}'))["parent"]["pin"], "")
        same = lambda now, k: now.get(k) == (GAMES[k] if k == "bq_kid_v1" else was[k])
        for how in ("파일", "글자"):
            A.evaluate("()=>localStorage.clear()")
            A.reload(wait_until="load"); A.wait_for_timeout(1500)
            ok(f"1. ({how}) 비운 뒤에는 처음 상태", A.evaluate("()=>[U.lv,U.xp]"), [1, 0])
            still(A)
            if how == "파일":
                put_file(A, open(f, encoding="utf-8").read())
            else:
                A.evaluate("()=>document.getElementById('importBtn').click()")
                A.wait_for_timeout(500)
                A.evaluate("t=>{document.getElementById('lpPaste').value='메모 앞말 '+t.replace(/(.{70})/g,'$1\\n')+' 뒷말'}", text)
                press(A, "붙여 넣은 글자로 되살리기")
            ok(f"1. ({how}) 새 폰은 앱이 만들어 둔 공부 기록만 고르고 나머지는 채움", [rows(A), "레벨 9" in box(A), "동물농장" in box(A)], [{"공부 기록": ASK}, True, True])
            press(A, "되살리기")
            ok(f"1. ({how}) 안 고른 것이 있으면 이름을 알려 주고 아무것도 안 바뀜", ["아직 안 고른 것이 있어요: 공부 기록" in box(A), "animalFarmSave" in dump(A)], [True, False])
            ok(f"1. ({how}) 알림 자리는 하나뿐이고 role=status", msgs(A), ["status"])
            pick(A, "공부 기록")
            ok(f"1. ({how}) 누르기 전에는 아무것도 안 바뀜", "animalFarmSave" in dump(A), False)
            press_rest(A, "되살리기")
            now = dump(A)
            ok(f"1. ({how}) 되살린 게임 기록이 글자 하나까지 같음", [k for k in GAMES if not same(now, k)], [])
            lp, wl = json.loads(now["lp6"]), json.loads(was["lp6"])
            ok(f"1. ({how}) 되살린 본체 기록이 모두 같음", {k: lp.get(k) for k in wl if k != "notifications"}, {k: v for k, v in wl.items() if k != "notifications"})
            A.reload(wait_until="load"); A.wait_for_timeout(1500)
            ok(f"1. ({how}) 새로고침 뒤에도 레벨·경험치·퀴즈 수 같음", A.evaluate("()=>[U.lv,U.xp,U.quizTotal]"), [9, 321, 77])
        now = dump(A)
        ok("1. 새로고침 뒤에도 게임 기록 같음", [k for k in GAMES if k not in ("lp_user", "lp_v3_data", "bq_kid_v1") and now.get(k) != GAMES[k]], [])
        ok("1. 기록이 같은 백업은 바꿀 것이 없다고 함", "없어요" in put_file(A, dict(doc, games={k: v for k, v in g.items() if k not in ("lp_user", "lp_v3_data")})) + box(A))
        ok("1. 오류 없음", A.errs, [])
        ok("1. 게임 이름이 모두 정해져 있음", A.evaluate("ks=>ks.filter(k=>lpGameName(k)==='그 밖의 게임')", list(GAMES)), [])
        A.context.close()

        # ---- 2. 옛 형식(본체만)
        B = phone({})
        put_file(B, U); pick(B, "공부 기록"); press_rest(B, "되살리기", 3000)
        ok("2. 옛 백업(본체만)도 되살아남", B.evaluate("()=>[U.nk,U.lv,U.xp,U.quizTotal]"), ["시험이", 9, 321, 77])
        B.context.close()

        # ---- 3. 지금이 더 앞선 폰에 옛 백업을 넣음 → 지금 기록은 하나도 안 줄어듦
        high = dict(U, lv=15, xp=50, quizTotal=300)
        cur = {"lp6": J(high), "animalFarmSave": J({"day": 90}), "lp_user": J({"v6gems": 999})}
        C = phone(cur); was = dump(C)
        put_file(C, dict(U, lv=5, xp=1))
        ok("3. 옛 백업을 넣어도 기록 그대로", dump(C), was)
        ok("3. 공부 기록도 사람이 고르게 함(처음엔 안 골라짐)", rows(C), {"공부 기록": ASK})
        press(C, "되살리기")
        ok("3. 안 고르고 누르면 이름을 알려 주고 그대로", ["아직 안 고른 것이 있어요: 공부 기록" in box(C), dump(C) == was], [True, True])
        keep(C, "공부 기록"); press(C, "되살리기")
        ok("3. 모두 이 폰 것으로 두면 '바꾼 것이 없어요'", ["바꾼 것이 없어요" in box(C), dump(C) == was], [True, True])
        put_file(C, V2(dict(U, lv=5, xp=1), {"animalFarmSave": J({"day": 3}), "cookingMaster": J({"coins": 7}), "lp_user": J({"v6gems": 1})}))
        ok("3. 공부 기록과 농장을 따로 고름", rows(C), {"공부 기록": ASK, "동물농장": ASK})
        ok("3. 창에 백업 날짜", "2026-12-01" in box(C))
        keep(C, "공부 기록")
        press_rest(C, "되살리기", 3000); now = dump(C)
        ok("3. 지금 있는 농장은 안 덮고, 없던 요리 기록만 채움", [now["animalFarmSave"], now.get("cookingMaster")], [J({"day": 90}), J({"coins": 7})])
        ok("3. 레벨·경험치·보석 그대로", C.evaluate("()=>[U.lv,U.xp,U.quizTotal,JSON.parse(localStorage.getItem('lp_user')).v6gems]"), [15, 50, 300, 999])
        C.context.close()

        # ---- 4. 이상한 파일 / 취소 / 자리 모자람
        D = phone(dict(GAMES, lp6=J(dict(U, lv=2)))); was = dump(D); still(D)
        new = V2(U, {"animalFarmSave": J({"day": 99}), "otherapp_token": "X", "piano-v3-progress": 5, "cookingMaster": J({"coins": 1}), "civevo_new": J({"era": 9})})
        for nm, body in (("깨진 파일", '{"app":"baeumquest","u":{"lv":3'), ("빈 파일", ""), ("목록 파일", "[]"), ("null", "null"), ("남의 파일", '{"hello":1}'), ("본체 없는 파일", '{"app":"baeumquest","v":2,"games":{"animalFarmSave":"x"}}'),
                         ("다른 게임 저장", '{"lv":2,"xp":0,"badges":"x","st":null,"seen":[]}'), ("이름만 있는 파일", '{"nk":"a","lv":"50"}'), ("레벨이 글자", J(V2(dict(U, lv="abc"), {}))), ("경험치가 빈 값", J(V2(dict(U, xp=None), {}))),
                         ("레벨이 0", J(V2(dict(U, lv=0), {}))), ("배지가 목록이 아님", J(V2(dict(U, badges="x"), {}))), ("능력치가 숫자가 아님", J(V2(dict(U, st={"knowledge": "많음"}), {}))), ("본체가 목록", '{"app":"baeumquest","u":[1],"games":{}}')):
            m = put_file(D, body, wait=300) + box(D)
            ok(f"4. {nm}: 거절하고 기록 그대로", [dump(D) == was, "되살리기" in m and "채울" in m], [True, False])
        put_file(D, new); press(D, "그만두기")
        ok("4. 그만두면 기록 그대로", dump(D), was)
        put_file(D, new)
        ok("4. 처음에는 아무것도 안 골라져 있음", set(rows(D).values()), {ASK})
        ok("4. 창에 지금 폰과 백업의 이름·레벨·날짜", ["이 폰: 시험이 · 레벨 2\n마지막 공부한 날 2026-12-19" in box(D), "백업: 시험이 · 레벨 9\n만든 날 2026-12-01" in box(D), "이름이 달라요" in box(D)], [True, True, False])
        D.evaluate("()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='civevo_new'&&!window._q){window._q=1;throw new DOMException('full','QuotaExceededError');}return o.call(this,k,v);}}")
        pick(D, "동물농장"); pick(D, "공부 기록"); press_rest(D, "되살리기")
        ok("4. 쓰다가 자리가 모자라면 전부 원래대로", dump(D), was)
        ok("4. 자리가 모자랐다고 알려 줌", "자리가 모자라" in box(D) + D.evaluate("()=>document.getElementById('tst').textContent"))
        put_file(D, new); keep(D, "동물농장"); press_rest(D, "되살리기"); now = dump(D)
        ok("4. 목록에 없는 이름·글자가 아닌 값은 안 써짐", [now.get("otherapp_token"), now["piano-v3-progress"]], [None, GAMES["piano-v3-progress"]])
        ok("4. 고르지 않으면 비어 있던 것만 채워짐", [k for k in set(now) | set(was) if now.get(k) != was.get(k)], ["civevo_new"])
        ok("4. 오류 없음", D.errs, [])
        D.context.close()

        # ---- 5. 보호자 번호는 이 기기 것 유지
        kid = lambda pin, n: J({"v": 1, "stickers": [n], "parent": {"pin": pin, "name": "시험"}})
        E = phone({"bq_kid_v1": kid("0000", 1)}); still(E)
        put_file(E, V2(U, {"bq_kid_v1": kid("", 2)}))
        pick(E, "꼬마 화면 스티커"); press_rest(E, "되살리기")
        ok("5. 고르면 스티커는 되살리고 보호자 번호는 그대로", dump(E)["bq_kid_v1"], kid("0000", 2))
        E.context.close()

        # ---- 8. 막음 1: 레벨·경험치가 같아도 지금 농장(90일)이 백업(41일)으로 줄지 않는다
        G = phone({"lp6": J(U), "animalFarmSave": J({"day": 90}), "simcity_v3_auto": J({"pop": 9})}); still(G)
        put_file(G, V2(U, {"animalFarmSave": J({"day": 41}), "simcity_v3_auto": J({"pop": 1}), "cookingMaster": J({"coins": 7})}))
        ok("8. 게임마다 따로 고르는 칸", {k: v for k, v in rows(G).items() if k != "공부 기록"}, {"동물농장": ASK, "도시 만들기 옛판": ASK})
        was = dump(G); keep(G, "동물농장"); press(G, "되살리기")
        ok("8. 하나라도 안 골랐으면 채울 것도 안 채우고 이름을 알려 줌", [dump(G) == was, "아직 안 고른 것이 있어요: " in box(G) and "도시 만들기 옛판" in box(G).split("아직 안 고른 것이 있어요: ")[1].split("\n")[0], "동물농장" in box(G).split("아직 안 고른 것이 있어요: ")[-1].split("\n")[0]], [True, True, False])
        press_rest(G, "되살리기"); now = dump(G)
        ok("8. 안 고르면 지금 농장·도시 그대로, 빈 것만 채움", [now["animalFarmSave"], now["simcity_v3_auto"], now.get("cookingMaster")], [J({"day": 90}), J({"pop": 9}), J({"coins": 7})])
        put_file(G, V2(U, {"animalFarmSave": J({"day": 41}), "simcity_v3_auto": J({"pop": 1})})); pick(G, "도시 만들기 옛판"); press_rest(G, "되살리기"); now = dump(G)
        ok("8. 고른 도시만 바뀌고 농장은 그대로", [now["animalFarmSave"], now["simcity_v3_auto"]], [J({"day": 90}), J({"pop": 1})])
        G.context.close()

        # ---- 9. 막음 2: 잘못 되살린 뒤 되돌리기
        low = {"lp6": J(dict(U, lv=3, xp=10, badges=["first_quiz", "a"])), "animalFarmSave": J({"day": 90}), "lp_user": J({"v6gems": 40})}
        H = phone(low); was = dump(H); still(H)
        opened = lambda pg: (pg.evaluate("()=>{go(4)}"), pg.wait_for_timeout(300), pg.click("#importBtn"), pg.wait_for_timeout(600))
        opened(H); ok("9. 되살린 적이 없으면 되돌리기 단추가 없음", "되돌리기" in box(H), False); was = dump(H)
        put_file(H, V2(dict(U, nk="형", lv=20, xp=0), {"animalFarmSave": J({"day": 5}), "cookingMaster": J({"coins": 7})}))
        asked = ["이 폰: 시험이 · 레벨 3" in box(H), "백업: 형 · 레벨 20\n만든 날 2026-12-01" in box(H), "이름이 달라요" in box(H)]
        if SHOTS:
            H.screenshot(path=os.path.join(SHOTS, "other_name_390.png"))
        pick(H, "공부 기록"); pick(H, "동물농장"); press_rest(H, "되살리기")
        mid = dump(H)
        ok("9. 이름이 다른 백업이면 눈에 띄게 알림", asked, [True, True, True])
        ok("9. 고른 대로 레벨 20, 농장 5일이 됨", [json.loads(mid["lp6"])["lv"], mid["animalFarmSave"], mid.get("cookingMaster")], [20, J({"day": 5}), J({"coins": 7})])
        ok("9. 파일은 더 내려받지 않음(기기 안에 사본)", len(H.dl), 0)
        H.reload(wait_until="load"); H.wait_for_timeout(1500); still(H)
        H.evaluate("()=>localStorage.setItem('wordcon_later','새로 한 것')")
        opened(H)
        ok("9. 날짜·시각이 붙은 되돌리기 단추가 생김", press_undo(H, "되살리기 전으로 되돌리기"))
        ok("9. 바로 바꾸지 않고 먼저 물어봄", [json.loads(dump(H)["lp6"])["lv"], "레벨 20" in box(H), "레벨 3" in box(H)], [20, True, True])
        if SHOTS:
            H.screenshot(path=os.path.join(SHOTS, "undo_390.png"))
        press(H, "되돌리기"); now = dump(H)
        ok("9. 레벨이 낮아져도 거절 없이 처음 그대로 돌아옴", [{k: v for k, v in json.loads(now["lp6"]).items() if k != "notifications"} == {k: v for k, v in json.loads(was["lp6"]).items() if k != "notifications"}, now["animalFarmSave"]], [True, was["animalFarmSave"]])
        ok("9. 되살리기가 새로 넣은 요리 기록은 빠지고, 그 뒤에 한 게임은 남음", [now.get("cookingMaster"), now.get("wordcon_later")], [None, "새로 한 것"])
        H.reload(wait_until="load"); H.wait_for_timeout(1500); still(H)
        ok("9. 새로고침 뒤에도 레벨 3", H.evaluate("()=>[U.lv,U.xp,U.badges.includes('a')]"), [3, 10, True])
        opened(H); press_undo(H, "되돌리기 전으로 되돌리기"); press(H, "되돌리기"); now = dump(H)
        ok("9. 되돌린 것도 다시 되돌릴 수 있음", [json.loads(now["lp6"])["lv"], now["animalFarmSave"], now.get("cookingMaster")], [20, J({"day": 5}), J({"coins": 7})])
        for i in range(3):
            put_file(H, V2(U, {f"civevo_x{i}": "1"})); keep(H, "공부 기록"); press_rest(H, "되살리기")
        n = H.evaluate("()=>new Promise(r=>{const q=indexedDB.open('baeumquest_restore');q.onsuccess=()=>{const a=q.result.transaction('copies').objectStore('copies').count();a.onsuccess=()=>{q.result.close();r(a.result)}}})")
        ok("9. 사본은 최근 3개까지만", n, 3)
        ok("9. 오류 없음", H.errs, [])
        H.context.close()

        # ---- 10. 막음 1: 사본을 못 남기면 되살리기를 멈춤
        for nm, js in (("저장소가 없음", "()=>{IDBFactory.prototype.open=function(){throw new Error('막힘')}}"),
                       ("쓰기 실패", "()=>{IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError')}}"),
                       ("적힌 것이 다름", "()=>{const o=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(c){c=JSON.parse(JSON.stringify(c));delete c.raw.animalFarmSave;return o.call(this,c)}}"),
                       ("답이 없음", "()=>{IDBFactory.prototype.open=function(){return {}}}")):
            K = phone({"lp6": J(dict(U, lv=2)), "animalFarmSave": J({"day": 90})}); was = dump(K); still(K); K.evaluate(js)
            put_file(K, V2(U, {"animalFarmSave": J({"day": 5}), "cookingMaster": "1"})); pick(K, "동물농장"); pick(K, "공부 기록"); press_rest(K, "되살리기", 6500 if nm == "답이 없음" else 900)
            ok(f"10. 사본 {nm}: 멈추고 기록 그대로, 그대로 말함", [dump(K) == was, "사본" in box(K), K.evaluate("()=>window._re||0")], [True, True, 0])
            K.context.close()

        # ---- 12. 레벨 1·경험치 0 이어도 이 폰에 있는 기록은 사람이 고르기 전에는 안 바뀐다
        for nm, js, get in (("직접 만든 퀴즈 3개", "a=>a.v13.customQuizzes=[1,2,3].map(i=>({q:'문제'+i,a:'답'}))", "a=>a.v13?.customQuizzes?.length"),
                            ("탑 쌓기 12층", "a=>a.v14.streakTower.floors=a.v14.streakTower.bestFloor=12", "a=>a.v14?.streakTower?.floors"),
                            ("복습 5번", "a=>a.v14.reviews[0].reps=5", "a=>a.v14?.reviews?.[0].reps")):
            N = phone({}); still(N)
            N.evaluate("([js])=>{const a=JSON.parse(localStorage.getItem('lp_user'));eval(js)(a);localStorage.setItem('lp_user',JSON.stringify(a))}", [js])
            read = lambda: N.evaluate("([g])=>eval(g)(JSON.parse(localStorage.getItem('lp_user')))", [get])
            was = read()
            put_file(N, V2(U, {"lp_user": J({"v6gems": 5}), "cookingMaster": "1"})); r = rows(N); press(N, "되살리기"); a = [r, read(), N.evaluate("()=>U.lv"), dump(N).get("cookingMaster")]
            ok(f"12. {nm}만 있는 폰: 묻고, 안 고르면 그대로", a, [{"공부 기록": ASK}, was, 1, None])
            keep(N, "공부 기록"); press_rest(N, "되살리기")
            ok(f"12. {nm}만 있는 폰: 이 폰 것 두기면 그대로, 없던 요리만 채움", [read(), N.evaluate("()=>U.lv"), dump(N).get("cookingMaster")], [was, 1, "1"])
            N.context.close()

        # ---- 13. 사본을 만드는 사이 그만두기 / 되돌리기 창의 글이 사실과 맞는지
        P = phone({"lp6": J(dict(U, lv=5)), "simcity_v3_auto": J({"pop": 9})}); still(P); was = dump(P)
        P.evaluate("()=>{const o=IDBObjectStore.prototype.put;window._o=o;const f=IDBFactory.prototype.open;window._f=f;IDBFactory.prototype.open=function(...a){const q={},r=f.apply(this,a);r.onupgradeneeded=()=>{q.result=r.result;q.onupgradeneeded&&q.onupgradeneeded()};r.onsuccess=()=>setTimeout(()=>{q.result=r.result;q.onsuccess()},800);return q}}")
        put_file(P, V2(U, {"simcity_v3_auto": J({"pop": 1}), "animalFarmSave": J({"day": 5})})); pick(P, "도시 만들기 옛판"); press_rest(P, "되살리기", 200)
        press(P, "그만두기", 4500)
        ok("13. 사본을 만드는 사이 그만두면 정말 멈춤", [{k: v for k, v in dump(P).items() if k != "lp6"} == {k: v for k, v in was.items() if k != "lp6"}, P.evaluate("()=>[U.lv,window._re||0]")], [True, [5, 0]])
        P.evaluate("()=>{window._slow=IDBFactory.prototype.open;IDBFactory.prototype.open=window._f}")
        ok("13. 그만둔 사본은 되돌리기 단추로 안 남음", P.evaluate("async()=>(await lpCopies()).length"), 0)
        put_file(P, V2(dict(U, lv=5), {"simcity_v3_auto": J({"pop": 1}), "animalFarmSave": J({"day": 5})})); pick(P, "도시 만들기 옛판"); press_rest(P, "되살리기")
        P.evaluate("()=>{U.lv=9;sv();go(4)}"); opened(P); press_undo(P, "되살리기 전으로 되돌리기"); t = box(P)
        ok("13. 레벨이 안 바뀌는 되돌리기에는 레벨 글이 없음", "레벨" in t, False)
        ok("13. 무엇이 어떻게 돌아가는지 사실대로", ["그때 기록으로 돌아갈 것: 도시 만들기 옛판" in t, "기록이 없던 때로 돌아갈 것: 동물농장" in t], [True, True])
        was = dump(P)
        for how, wait, stop in (("바로 '그만두기'", 50, lambda: press(P, "그만두기", 5000)), ("바로 닫기(✕)", 50, lambda: (P.evaluate("()=>document.querySelector('#moC .x').click()"), P.wait_for_timeout(5000))), ("사본을 만드는 중에 '그만두기'", 1800, lambda: press(P, "그만두기", 5000))):
            P.evaluate("()=>{IDBFactory.prototype.open=window._slow}"); press(P, "되돌리기", wait); stop()
            ok(f"13. 되돌리기를 누르고 {how}도 정말 멈춤", [dump(P) == was, P.evaluate("()=>window._re")], [True, 1])
            P.evaluate("()=>{IDBFactory.prototype.open=window._f}"); opened(P); press_undo(P, "되살리기 전으로 되돌리기")
        ok("13. 되돌리기 창도 알림 자리는 하나뿐", msgs(P), ["status"])
        press(P, "되돌리기"); now = dump(P)
        ok("13. 말한 대로 됨(레벨 9 그대로)", [P.evaluate("()=>U.lv"), now["simcity_v3_auto"], now.get("animalFarmSave")], [9, J({"pop": 9}), None])
        ok("13. 오류 없음", P.errs, [])
        P.context.close()

        # ---- 11. 막음 3: 내려받기가 막힌 화면(앱 안)
        M = phone(dict(GAMES, lp6=J(U)))
        M.evaluate("()=>{HTMLAnchorElement.prototype.click=function(){};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window._cp=t}}})}")
        M.evaluate("()=>exportData()"); M.wait_for_timeout(900)
        ok("11. 파일이 안 생겨도 저장했다고 하지 않음", [len(M.dl), "저장했" in box(M) or "담았어요" in box(M)], [0, False])
        press(M, "글자 복사")
        ok("11. 글자는 복사됨", M.evaluate("()=>window._cp===document.getElementById('lpText').value&&window._cp.length>100"))
        M.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw 1};document.execCommand=()=>false}"); press(M, "복사됨")
        ok("11. 복사가 막히면 글자를 모두 골라 두고 길게 누르라고 함", M.evaluate("()=>{const t=document.getElementById('lpText');return [t.selectionStart,t.selectionEnd===t.value.length,/길게 눌러/.test(document.getElementById('moB').innerText)]}"), [0, True, True])
        text = M.evaluate("()=>document.getElementById('lpText').value")
        M.evaluate("()=>{go(4)}"); was = dump(M); M.evaluate("()=>cMo()"); M.click("#importBtn"); M.wait_for_timeout(500)
        L = len(text); bad = 0
        for i in range(8):
            q = 20 + (L - 30) * i // 8
            for t2 in (text[:q] + text[q + 1:], text[:q] + ("B" if text[q] == "A" else "A") + text[q + 1:]):
                M.evaluate("t=>{document.getElementById('lpPaste').value=t}", t2); press(M, "붙여 넣은 글자로 되살리기", 150)
                bad += not ("빠지" in box(M) or "아니" in box(M))
        ok("11. 한 글자라도 빠지거나 바뀐 글자 16가지는 모두 거절", [bad, dump(M) == was], [0, True])
        if SHOTS:
            M.evaluate("()=>{exportData()}"); M.wait_for_timeout(900); M.screenshot(path=os.path.join(SHOTS, "backup_box_390.png"))
            M.evaluate("()=>cMo()"); M.click("#importBtn"); M.wait_for_timeout(500); M.screenshot(path=os.path.join(SHOTS, "restore_box_390.png"))
            put_file(M, V2(dict(U, lv=12), {"animalFarmSave": "1", "simcity_v3_auto": "2", "history-rpg-x": "3", "lp_user": "{}"})); M.screenshot(path=os.path.join(SHOTS, "restore_pick_390.png"))
            M.set_viewport_size({"width": 1280, "height": 800}); M.wait_for_timeout(400); M.screenshot(path=os.path.join(SHOTS, "restore_pick_pc.png"))
            M.set_viewport_size({"width": 390, "height": 844})
        put_file(M, V2(dict(U, lv=12), {k: "1" for k in GAMES})); M.evaluate("()=>document.getElementById('lpGo').scrollIntoView()"); press(M, "되살리기")
        M.evaluate("()=>document.querySelectorAll('#moB select').forEach((e,i)=>{if(i!==12)e.value='now'})"); M.evaluate("()=>document.getElementById('lpGo').scrollIntoView()"); press(M, "되살리기")
        ok("11. 고를 것이 많아 길어도 안 고른 칸으로 옮겨 가고 글과 칸이 함께 보임", M.evaluate("()=>{const e=document.querySelectorAll('#moB select')[12],c=document.getElementById('moC').getBoundingClientRect(),see=x=>{const r=x.getBoundingClientRect();return r.height>0&&r.top>=c.top&&r.bottom<=c.bottom};const t=document.getElementById('lpMsg');return [see(t),see(e),document.activeElement===e,t.textContent.includes(e.getAttribute('aria-label')),document.querySelectorAll('#moB [id=lpMsg]').length]}"), [True, True, True, True, 1])
        if SHOTS:
            M.screenshot(path=os.path.join(SHOTS, "restore_many_390.png"))
        ok("11. 폭 390 에서 옆으로 안 넘침", M.evaluate("()=>[...document.querySelectorAll('#moB *:not(button span)')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1})"))
        ok("11. 오류 없음", M.errs, [])
        M.context.close()

        # ---- 6. 새 게임이 저장하는 이름이 빠지지 않았는지
        F = phone({})
        names = scan_names()
        skip = {"lp6", "animalFarmChat", "animalFarmReports", "boxingV5_seen_build", "lp_last"}   # lp_last = 이 폰에서 최근에 연 놀이 이름뿐(진행 기록 아님). 담으면 되살릴 때 물음만 하나 는다
        miss = F.evaluate("ns=>ns.filter(n=>!LP_SAVE_RE.test(n))", [n for n in names if n not in skip])
        ok(f"6. 소스에서 찾은 저장 이름 {len(names)}가지가 모두 백업 목록에 있음", miss, [])

        # ---- 7. 폰 폭 390 에서 단추
        F.evaluate("()=>go(4)"); F.wait_for_timeout(800)
        r = F.evaluate("()=>['exportBtn','importBtn'].map(i=>{const e=document.getElementById(i);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return r.left>=0&&r.right<=390&&r.width>0})")
        ok("7. 폰 폭 390 에서 백업·복원 단추가 보임", r, [True, True])
        b.close()
    srv.shutdown()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
