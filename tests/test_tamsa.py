"""우리 땅 사진 탐사 — 사실표에 출처가 모두 있는지, 쓰지 않기로 한 말이 없는지, 서른여섯 판을 진짜 손가락처럼 눌러 끝까지, 손가락이 빗나가도 뜻대로 되는지,
기다리면 특별한 순간이 오는지, 하던 자리부터, 망가진 저장, 미션·선물, 다섯 화면에서 겹치거나 잘리지 않는지, 부드러운지를 본다.
실행: python tests/test_tamsa.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g 로 나눠 돌린다. SET=1~6 이면 b 에서 그 장만"""
import functools, http.server, json, os, random, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(ROOT, "games", "tamsa")
KEY = "tamsa1"


def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mp4": "video/mp4", ".webp": "image/webp"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails, part = [], os.environ.get("PART") or "a b c d e f g"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def page(w=390, h=844, q="?t&m=1", raw=None, ctx=None, touch=True):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); p = c.new_page(); p.errs = []; p.cdp = c.new_cdp_session(p)
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None); p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None); p.on("console", lambda m: p.errs.append(m.text[:120]) if "자리 없음" in m.text else None)
            if raw is not None: p.add_init_script('localStorage.getItem("%s")||localStorage.setItem("%s",%s)' % (KEY, KEY, json.dumps(raw)))
            p.goto(base + "games/tamsa/index.html" + q); p.wait_for_function("()=>window.tamsa", timeout=60000); p.wait_for_timeout(250); return c, p
        def tap(p, q, ms=200, n=0):
            r = p.evaluate("([q,n])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [q, n])
            if not r: print("   없음", q); return False
            p.touchscreen.tap(*r); p.wait_for_timeout(ms); return True
        def drag(p, x, y, x2, y2, n=8):
            t = lambda k, a: p.cdp.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": a}); t("touchStart", [{"x": x, "y": y}])
            for i in range(1, n + 1): t("touchMove", [{"x": x + (x2 - x) * i / n, "y": y + (y2 - y) * i / n}]); p.wait_for_timeout(16)
            p.wait_for_timeout(110); t("touchEnd", []); p.wait_for_timeout(90)
        def finger(p, off=0, ms=160):
            a = p.evaluate("()=>tamsa.at()")
            if not a: p.wait_for_timeout(120); return None
            if len(a) > 2: drag(p, *a); return "끌기"
            r = random.random() * 6.283; import math
            p.touchscreen.tap(a[0] + math.cos(r) * off, a[1] + math.sin(r) * off); p.wait_for_timeout(ms); return "톡"
        def play(p, i, sec=45, off=0):
            """손이 갈 자리만 따라가 한 판을 끝낸다. 걸린 때를 돌려준다"""
            p.evaluate("i=>tamsa.open(i)", i); t = time.time(); p.wait_for_timeout(200)
            while time.time() - t < sec:
                if p.evaluate("i=>tamsa.SV.dn[i]&&(tamsa.state!=='cam'||document.querySelector('#modal.on'))", i): return round(time.time() - t, 1)
                finger(p, off)
            return None

        if "a" in part:
            c, p = page(); d = p.evaluate("()=>({F:tamsa.F,D:Object.keys(tamsa.D),A:tamsa.ALL.map(l=>({id:l.id,k:l.k,sc:l.sc,on:l.on||[],r:l.r,c:l.c})),at:Object.keys(tamsa.SP.at),rest:tamsa.SP.rest,Q:tamsa.QS,clip:tamsa.SP.clip,LOOK:tamsa.LOOK})"); c.close()
            ok(f"서른 종 모두 사실·먹이·출처가 있음({len(d['F'])}종)", len(d["F"]) == 30 and all(f.get("f") and f.get("eat") and f.get("src") and f.get("sc") for f in d["F"].values()) and set(d["LOOK"]) == set(d["F"]))
            ok(f"판 {len(d['A'])}개, 단서가 세 수준 모두 있음", len(d["A"]) == 36 and all(len(l["c"]) == 3 and all(l["c"]) for l in d["A"]))
            miss = [f"{l['sc']}:{o}" for l in d["A"] if not l["r"] for o in l["on"] if f"{l['sc']}:{o}" not in d["at"]]; ok("모든 자리가 있음 " + str(miss[:4]), not miss)
            ok("판마다 찾을 동물이 하나는 있고 닮은 이웃이 함께", all(any(re.sub(r"\d+$", "", o) == l["k"] for o in l["on"]) and any(re.sub(r"\d+$", "", o) != l["k"] for o in l["on"]) for l in d["A"] if not l["r"]))
            ok(f"관찰 물음 {len(d['Q'])}개: 보기 셋이 서로 다름", len(d["Q"]) == 30 and all(len(q) == 4 and len(set(q[1:])) == 3 for q in d["Q"].values()))
            ok(f"움직이는 영상 {len(d['clip'])}종", len(d["clip"]) == 30 and all(v.get("a") for v in d["clip"].values()))
            if len(sys.argv) < 2:
                txt = "".join(open(os.path.join(G, f), encoding="utf-8").read() for f in os.listdir(G) if f.endswith((".js", ".html"))); bad = re.findall(r"제\s?\d+\s?호|우리나라에만|문화재청|환경부|먹이를 주세요|시험 글", txt); ok("쓰지 않기로 한 말 없음 " + str(bad[:3]), not bad)
                need = {f"p_{k.replace(':', '_')}.webp" for k in d["at"]} | {f"s_{l['sc']}.webp" for l in d["A"] if l["sc"]} | {f"a_{k}.webp" for k in list(d["F"]) + d["D"]} | {f"{m}_{k}.mp4" for k, v in d["clip"].items() for m in "ac" if v.get(m)} | {f"r_{l['r']}.{e}" for l in d["A"] if l["r"] for e in ("webp", "mp4")}
                have = set(os.listdir(os.path.join(G, "img"))); ok("필요한 그림·영상이 모두 있음 " + str(sorted(need - have)[:5]), need <= have); print("   그림·영상 모두", round(sum(os.path.getsize(os.path.join(G, "img", f)) for f in have) / 1e6, 1), "MB, 안 쓰는 것", sorted(have - need - {"w0.webp", "w1.webp", "t0.webp", "plank.webp", "twig.webp", "trapcam.webp", *[f"n{i}.webp" for i in range(5)]})[:8])

        if "b" in part:
            S = os.environ.get("SET", "123456"); c, p = page(q="?t&m=0"); L = [l for l in p.evaluate("()=>tamsa.ALL.map(l=>l.id)") if l[0] in S]; T = {}
            for i in L: T[i] = play(p, i)
            ok(f"손이 가리키는 데만 눌러 {len(L)}판 모두 끝까지 {[i for i in L if not T[i]]}", all(T.values())); print("   걸린 때(초)", T)
            ok("되살리기 끝에 실제 있었던 일과 출처가 나옴", "6" not in S or p.evaluate("()=>{const a=document.querySelector('#modal.on .res a');return !!a&&a.href.startsWith('https://')}") or p.wait_for_timeout(1500) or p.evaluate("()=>!!document.querySelector('#modal.on .res a')"))
            ok("오류 없음 " + str(p.errs[:3]), not p.errs); c.close()

        if "c" in part:
            c, p = page(q="?t&m=1"); good = tot = 0; bad = []
            for i in p.evaluate("()=>tamsa.ALL.filter(l=>!l.r).map(l=>l.id)"):
                p.evaluate("i=>tamsa.open(i)", i); p.wait_for_timeout(60)
                r = p.evaluate("""i=>{const s=tamsa.sc;let g=0,n=0;const f=s.cb.found,m=s.cb.miss;let hit=null;s.cb.found=o=>{hit=o};s.cb.miss=()=>{hit=0};for(const o of s.on){o.vis=1;s.tw=null;s.look(o.s.cx,o.s.cy);if(s.dark){const [x,y]=s.at(o);s.lx=x-s.bx;s.ly=y-s.by}for(let a=0;a<12;a++){const [x,y]=s.at(o);hit=null;s.tap(x-s.bx+24*Math.cos(a/12*6.283),y-s.by+24*Math.sin(a/12*6.283));n++;if(hit===o)g++}}s.cb.found=f;s.cb.miss=m;return [g,n]}""", i); good += r[0]; tot += r[1]; r[0] < r[1] and bad.append(f"{i} {r[0]}/{r[1]}")
            ok(f"손가락이 24px 빗나가도 그 동물이 열림 {good}/{tot} {bad[:5]}", good >= tot * .95); c.close()
            c, p = page(q="?t&m=1"); p.evaluate("()=>tamsa.open('1-1')"); p.wait_for_timeout(1400); x0 = p.evaluate("()=>tamsa.sc.x"); drag(p, 300, 400, 120, 400); p.wait_for_timeout(400); x1 = p.evaluate("()=>tamsa.sc.x"); ok(f"손가락으로 쓸면 장면이 따라오고 미끄러짐({round(x0)}→{round(x1)})", x1 < x0 - 120 and p.evaluate("()=>tamsa.state") == "play")
            p.evaluate("()=>{const s=tamsa.sc;s.cb.miss(4,null)}"); p.wait_for_timeout(100); ok("헛누름이 네 번이면 도움 단추가 커짐", p.evaluate("()=>document.getElementById('hp').classList.contains('nu')")); tap(p, "#hp", 300); t1 = p.evaluate("()=>document.querySelector('#clue p').textContent"); tap(p, "#hp", 1500); ok("도움 첫 번은 알아보는 법, 두 번은 그 자리로 데려감", t1 == p.evaluate("()=>tamsa.LOOK.sudal") and p.evaluate("()=>{const a=tamsa.at();return a&&a.length===2}")); c.close()
            c, p = page(q="?t&m=1"); p.evaluate("()=>tamsa.open('1-2')"); p.wait_for_timeout(300); p.evaluate("()=>{const s=tamsa.sc,o=s.on.find(o=>!o.hit&&!tamsa.F[o.k]);s.tw=null;s.look(o.s.cx,o.s.cy);window.O=o}"); a = p.evaluate("()=>tamsa.sc.at(O)"); p.touchscreen.tap(a[0], a[1]); p.wait_for_timeout(400); ok("닮은 이웃을 누르면 이름과 다른 점을 알려 주고 벌은 없음", p.evaluate("()=>document.getElementById('meet').classList.contains('on')&&/청둥오리/.test(document.getElementById('meet').textContent)&&tamsa.state==='play'&&tamsa.SV.nb.cheong===1")); c.close()

        if "d" in part:
            c, p = page(q="?t&m=1&save"); p.evaluate("()=>{tamsa.SV.mode=1;tamsa.open('1-1')}"); p.wait_for_timeout(300); play(p, "1-1"); p.wait_for_timeout(900); tap(p, "#modal.on .go", 700)
            for _ in range(6):
                if p.evaluate("()=>tamsa.state==='play'&&!document.querySelector('#modal.on')"): break
                p.evaluate("()=>{const L=[...document.querySelectorAll('#modal.on .btns .bt:not(.no)')];L[0]&&L[0].click()}"); p.wait_for_timeout(1000)
            i = p.evaluate("()=>tamsa.L.id"); p.evaluate("()=>{tamsa.sc.tw=null;tamsa.sc.look(1500)}"); p.wait_for_timeout(100); x = p.evaluate("()=>tamsa.sc.center()[0]"); tap(p, "#bk", 500); p.close()
            c, p = page(q="?go=1", ctx=c); s = p.evaluate("()=>[tamsa.state,tamsa.L&&tamsa.L.id,tamsa.sc.center()[0],tamsa.SV.st.sudal]"); ok(f"다시 켜고 이어서 하기 → 하던 판·보던 쪽 그대로 {s} (앞 {i},{round(x)})", s[0] == "play" and s[1] == i and abs(s[2] - x) < 40 and s[3] >= 1)
            tap(p, "#bk", 600); ok("첫 화면에 내가 찍은 사진이 걸려 있음", p.evaluate("()=>{const e=document.querySelector('.pol img');return !!e&&e.src.startsWith('data:image/jpeg')}")); ok("오류 없음 " + str(p.errs[:3]), not p.errs); c.close()
            for raw in ("{", "null", '{"v":1,"st":[1],"dn":7,"cur":9,"mode":"x"}', '{"v":9}', '{"v":1,"mode":1,"cur":"9-9","st":{"sudal":3,"없는동물":2},"dn":{"1-1":1}}'):
                c, p = page(q="", raw=raw); tap(p, "#big", 600); r = p.evaluate("()=>tamsa.state+!!document.querySelector('#modal.on')"); ok(f"망가진 저장 {raw[:44]} → 열리고 시작됨", r in ("playfalse", "hometrue") and not p.errs); p.errs and print("   ", p.errs[:2]); c.close()

        if "e" in part:
            c, p = page(q="?t&m=1"); play(p, "1-1"); p.wait_for_timeout(1200); ok("첫 사진 미션을 깸", p.evaluate("()=>/1 \\/ 11/.test(document.getElementById('qs').textContent)")); p.evaluate("()=>tamsa.home()"); p.wait_for_timeout(300)
            p.evaluate("()=>{const S=tamsa.SV;S.bino=1;S.skin=1;S.wall=1;for(const k of Object.keys(tamsa.F).slice(0,9))S.st[k]=2;tamsa.home()}"); p.wait_for_timeout(300); ok("선물 셋: 나무 액자·가죽 도감", p.evaluate("()=>document.getElementById('str').classList.contains('wd')&&document.body.classList.contains('lea')"))
            p.evaluate("()=>tamsa.open('1-2')"); p.wait_for_timeout(300); t = lambda k, a: p.cdp.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": a}); t("touchStart", [{"x": 200, "y": 380}]); p.wait_for_timeout(650); v = p.evaluate("()=>[...document.querySelectorAll('#pl>div')].some(e=>e.style.borderRadius==='50%'&&!e.hidden)"); t("touchEnd", []); p.wait_for_timeout(100); ok("선물 쌍안경: 꾹 누르면 크게 보이고 떼면 사라짐", v and p.evaluate("()=>tamsa.state==='play'&&[...document.querySelectorAll('#pl>div')].every(e=>e.style.borderRadius!=='50%'||e.hidden)"))
            ok("오류 없음 " + str(p.errs[:3]), not p.errs); c.close()

        if "f" in part:
            JS = """()=>{const W=innerWidth,H=innerHeight,bad=[];const E=[...document.querySelectorAll('button,#clue p,#cs,#ht h1,.rst p,.res h2')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('#pl')&&document.querySelector('#cm.on'))return 0;const x=r.x+r.width/2,y=r.y+r.height/2;const s=e.closest('#modal');if(document.querySelector('#modal.on')&&!s)return 0;if(s&&!s.classList.contains('on'))return 0;return !e.closest('.off')&&!e.closest('.pan')&&!e.closest('.edge')});for(const e of E){const r=e.getBoundingClientRect(),inm=e.closest('#modal'),n=(e.id||e.className||e.tagName)+':'+e.textContent.slice(0,12);if(r.left<-1||r.right>W+1)bad.push('옆으로 '+n);if(!inm&&(r.top<-1||r.bottom>H+1))bad.push('위아래 '+n);if(e.tagName==='BUTTON'&&Math.min(r.width,r.height)<44&&!e.classList.contains('sw'))bad.push('작음 '+n+Math.round(r.width)+'x'+Math.round(r.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName!=='IMG'&&!e.classList.contains('pol')&&!e.classList.contains('tw')&&!e.closest('.gr'))bad.push('넘침 '+n)}const B=E.filter(e=>e.tagName==='BUTTON'&&!e.closest('#modal'));for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){if(B[i].contains(B[j])||B[j].contains(B[i])||B[i].classList.contains('pol')||B[j].classList.contains('pol'))continue;const a=B[i].getBoundingClientRect(),b=B[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)bad.push('겹침 '+(B[i].id||B[i].className)+'×'+(B[j].id||B[j].className))}return bad}"""
            for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820), (844, 390)):
                c, p = page(w, h); bad = []; p.evaluate("()=>{for(const k of Object.keys(tamsa.F).slice(0,7))tamsa.SV.st[k]=3;tamsa.home()}"); p.wait_for_timeout(400); see = lambda n: bad.extend(n + " " + x for x in p.evaluate(JS)); see("첫 화면"); r = p.evaluate("()=>{const a=document.getElementById('str').getBoundingClientRect(),m=document.getElementById('mb').getBoundingClientRect();const P=[...document.querySelectorAll('.pol')].map(e=>e.getBoundingClientRect().bottom);return innerWidth>innerHeight&&innerHeight<560?0:Math.max(...P)-m.top}"); r > 2 and bad.append(f"사진이 단추를 덮음 {round(r)}")
                for i in ("1-1", "2-3", "2-4", "1-4", "2-6", "3-6", "5-5"): p.evaluate("i=>tamsa.open(i)", i); p.wait_for_timeout(450); see(i)
                for i in ("sudal", "sahyang"): p.evaluate("i=>tamsa.page(i)", i); p.wait_for_timeout(200); see("카드")
                p.evaluate("()=>tamsa.book()"); p.wait_for_timeout(200); see("도감"); p.evaluate("()=>tamsa.places()"); p.wait_for_timeout(200); see("볼 수 있는 곳"); p.evaluate("()=>tamsa.chart()"); p.wait_for_timeout(200); see("지도")
                p.evaluate("()=>{tamsa.open('1-1');tamsa.sc.cb.found(tamsa.sc.on.find(o=>o.hit))}"); p.wait_for_timeout(500); see("사진기"); v = p.evaluate("()=>{const a=document.querySelector('.vf').getBoundingClientRect(),s=document.getElementById('sh').getBoundingClientRect(),t=document.getElementById('cs').getBoundingClientRect();return [Math.round(a.width),Math.round(a.height),Math.round(s.width),a.bottom<=t.top+3||a.right<=s.left+3||a.left>=t.right-3]}"); v[2] < 72 and bad.append("셔터 작음"); v[3] or bad.append("사진기 겹침")
                p.evaluate("()=>{tamsa.cam.focusAt(...(tamsa.cam.s.at||[.5,.5]));tamsa.shoot()}"); p.wait_for_timeout(1300); see("찍은 뒤"); r = p.evaluate("()=>{const m=document.querySelector('#modal.on>div');return m.scrollHeight-m.clientHeight}"); r > 2 and bad.append(f"찍은 뒤 창이 길어 밀어야 함 {r}")
                ok(f"{w}×{h} 겹침·잘림·작은 단추 없음, 사진기 {v[:3]} {sorted(set(bad))[:6]}", not bad and not p.errs); p.errs and print("   ", p.errs[:3]); c.close()

        if "g" in part:
            c, p = page(q="?t&m=1"); d = p.evaluate("()=>Object.entries(tamsa.SP.clip).filter(e=>e[1].c).map(e=>e[0])"); random.shuffle(d); n = 0; bad = []
            for k in d[:int(os.environ.get("N", "6"))]:
                p.evaluate("k=>{tamsa.open(tamsa.ALL.find(l=>l.k===k&&!l.r).id);tamsa.sc.cb.found(tamsa.sc.on.find(o=>o.hit))}", k); p.wait_for_timeout(400); a = p.evaluate("()=>tamsa.at()"); p.touchscreen.tap(*a); t = time.time(); g = False
                while time.time() - t < 22 and not g: p.wait_for_timeout(80); g = p.evaluate("()=>!!tamsa.cam.gold")
                a = p.evaluate("()=>{const r=document.getElementById('sh').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"); p.touchscreen.tap(*a); p.wait_for_timeout(700); s = p.evaluate("k=>tamsa.SV.st[k]", k); (g and s == 3) or bad.append((k, g, s)); n += 1; p.evaluate("()=>tamsa.home()"); p.wait_for_timeout(200)
            ok(f"초점 맞추고 기다리면 특별한 순간이 와서 별 셋 {n}종 {bad}", n and not bad)
            p.evaluate("()=>tamsa.open('1-1')"); p.wait_for_timeout(1500); f = p.evaluate("""()=>new Promise(r=>{let n=0,t0=performance.now(),w=0,l=t0;const f=t=>{n++;w=Math.max(w,t-l);l=t;const s=tamsa.sc;s.x-=6*Math.sin(t/300);s.clamp();t-t0<1500?requestAnimationFrame(f):r([Math.round(n/(t-t0)*1000),Math.round(w)])};requestAnimationFrame(f)})"""); ok(f"장면을 쓸 때 부드러움 {f[0]}장/초", f[0] >= 30); ok("오류 없음 " + str(p.errs[:3]), not p.errs); c.close()
        b.close()
    print("모두 통과" if not fails else f"실패 {len(fails)}: {fails}"); sys.exit(bool(fails))


if __name__ == "__main__": main()
