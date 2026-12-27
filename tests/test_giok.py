"""기억 시장(기억력) — 물건·이름·섞기 자료, 손 그림만 따라 놀이 여덟 가지 끝까지, 일부러 틀려도 끝까지 가고 별이 줄어드는지,
하던 자리 저장·망가진 저장·내 목록·외운 길 다시 떠올리기·미션과 선물, 다섯 화면 크기에서 누를 것이 가려지지 않는지 본다.
실행: python tests/test_giok.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d 로 나눠 돌릴 수 있다"""
import functools, http.server, json, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ROOT, "games/giok")
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"
SAVE = 'localStorage.getItem("giokMarket")||localStorage.setItem("giokMarket",JSON.stringify(%s))'
S0 = {"v": 1, "learn": 1, "talk": 0, "mute": 1, "lv": 1, "best": {}}
MSN = 'localStorage.getItem("msn_giok")||localStorage.setItem("msn_giok",JSON.stringify({v:1,d:{%s},p:{},g:{%s}}))'
# 손 그림이 가리키는 바로 그 자리만 누른다(그 자리에 다른 것이 덮여 있으면 그것이 눌리므로 끝나지 않는다)
HANDBOT = """(f)=>{const g=window.__g;g.P.fast=f;clearInterval(window.__b);window.__n=0;window.__b=setInterval(()=>{const h=document.getElementById('hand');if(!h.classList.contains('on')||document.querySelector('#modal').classList.contains('on'))return;const a=g.asking();if(!a||a.__d)return;const m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px/.exec(h.style.transform);if(!m)return;const x=+m[1],y=+m[2],e=document.elementFromPoint(x,y);if(!e)return;a.__d=1;window.__n++;const b=e.closest('button');if(b)b.click();else e.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true}));if(g.asking()===a)setTimeout(()=>{a.__d=0},120)},40)}"""
# 답 자리를 아는 로봇. bad 번은 일부러 다른 것을 누른다. 맞는 답이 몇 번째 칸이었는지도 적는다
BOT = """([f,bad])=>{const g=window.__g;g.P.fast=f;window.__bad=bad;window.__pos=[];clearInterval(window.__b);window.__b=setInterval(()=>{const a=g.asking();if(!a||!a.right||a.__d)return;const t=a.at();if(!t)return;a.__d=1;const B=[...document.querySelectorAll('#ch .cd [data-c], #ch .kp [data-c]')],dom=!!t.getBoundingClientRect;if(document.querySelector('#ch .cd')&&dom)window.__pos.push([B.indexOf(t),B.length]);if(window.__bad>0){if(dom&&B.length>1){window.__bad--;B[(B.indexOf(t)+1)%B.length].click();return}if(a.L&&a.L.length>1&&!dom){const c=a.L.map(q=>{const v=new g.T.Vector3();q.o.getWorldPosition(v);v.y+=q.y||0;v.project(g.cam);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}}).sort((p,q)=>Math.hypot(q.x-t.x,q.y-t.y)-Math.hypot(p.x-t.x,p.y-t.y))[0];window.__bad--;g.ren.domElement.dispatchEvent(new PointerEvent('pointerdown',{clientX:c.x,clientY:c.y,bubbles:true}));return}}if(dom)t.click();else g.ren.domElement.dispatchEvent(new PointerEvent('pointerdown',{clientX:t.x-4,clientY:t.y-4,bubbles:true}));if(g.asking()===a)a.__d=0},40)}"""
STARS = "document.querySelectorAll('#modal .stars .on').length"

def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass
    base = sys.argv[1] if len(sys.argv) > 1 else None
    if not base:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{srv.server_address[1]}/"
    fails = []
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate
    part = os.environ.get("PART", "a b c d").split()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]); errs = []
        def page(w=390, h=844, q="t=1&save=1", init=""):
            c = b.new_context(viewport={"width": w, "height": h}, has_touch=True, device_scale_factor=1, service_workers="block"); g = c.new_page()
            g.on("pageerror", lambda e: errs.append(str(e)[:200])); g.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "404" not in m.text else None)
            if init: g.add_init_script(init)
            g.goto(base + "games/giok/index.html?" + q); g.wait_for_function("window.__ok===1", timeout=60000); return g
        end = lambda g, t=120: g.wait_for_selector("#modal.on .stars", timeout=t * 1000)

        if "a" in part:
            src = "".join(open(os.path.join(D, f), encoding="utf-8").read() for f in os.listdir(D) if f.endswith((".js", ".html")))
            ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src)); ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))
            try:
                from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/giok.jpg")).size == (640, 400))
            except (ImportError, OSError): ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/giok.jpg")))
            g = page(q="t=1"); r = g.evaluate("""async()=>{const b=await import(new URL('base.js',location.href)),I=await import(new URL('item.js',location.href)),P=__g.PL,N=n=>Array.from({length:n});const c=[0,0,0,0];for(let i=0;i<8000;i++)c[b.shuffle([1,0,0,0]).indexOf(1)]++;const bad=[];for(let i=0;i<600;i++)for(const n of [2,3,4,5,6,7,8]){const L=P.split(n),k={};L.forEach(q=>{const s=I.I[q.id].k;k[s]=(k[s]||0)+1});if(L.length!=n||new Set(L.map(q=>q.id)).size!=n||Object.entries(k).some(([s,v])=>v>I.ofK(s).length*.5+.01))bad.push([n,L.map(q=>q.id)])}return{c,bad:bad.slice(0,3),n:I.ITEMS.length,u:new Set(I.ITEMS.map(q=>q.n)).size,j:[I.ga('사과'),I.ga('수박'),I.eun('무'),I.eul('책'),I.ro('물'),I.ya('배영호'),I.ya('송미란')],w:__g.M.WHO.map(w=>[w.n[0],I.I[w.it].n[0],w.id])}}""")
            ok(f"섞기가 한쪽으로 쏠리지 않음 {r['c']}", all(1850 < x < 2150 for x in r["c"])); ok(f"물건 {r['n']}가지, 이름 겹침 없음", r["n"] == r["u"] >= 40); ok(f"조사 {r['j']}", r["j"] == ["사과가", "수박이", "무는", "책을", "물로", "배영호예요", "송미란이에요"])
            ok("이름 첫 글자 = 들고 있는 물건 첫 글자", all(a == c for a, c, _ in r["w"])); ok("사람 표시 이름이 단추 이름과 겹치지 않음", all(x[2] != "go" for x in r["w"])); ok(f"장보기 목록: 겹침 없고 한 가게에 몰리지 않음 {r['bad']}", not r["bad"])
            f = g.evaluate("""async()=>{const t=['BB','SB'].map(f=>[...document.fonts].some(q=>q.family==f&&q.status=='loaded'));return t}"""); ok("글꼴 둘 다 실림", all(f)); g.context.close()

        if "b" in part:
            g = page(init=SAVE % json.dumps({**S0, "learn": 0})); g.wait_for_timeout(400); ok("첫 화면 할 일은 '처음 해 보기'부터 셋", g.locator("#items button").count() == 3 and "처음 해 보기" in g.inner_text("#items"))
            g.click("#items .w"); g.evaluate(HANDBOT, 5)
            for i, (id, t) in enumerate([("err", "할머니 심부름"), ("pair", "보자기 짝"), ("miss", "바뀐 것"), ("lamp", "등불"), ("face", "얼굴과 이름"), ("num", "창고 번호"), ("path", "기억의 길"), ("en", "영어 이름표 짝"), ("final", "장날")]):
                if i: g.evaluate("([a])=>{__g.begin(a,1)}", [id])
                try: end(g, 150); ok(f"손 그림만 눌러 '{t}' 끝까지 ({g.evaluate('window.__n')}번 누름, 별 {g.evaluate(STARS)})", True)
                except Exception: ok(f"손 그림만 눌러 '{t}' 끝까지: 멈춘 곳 {g.inner_text('#how')!r} {g.evaluate('window.__err')}", False)
            g.wait_for_timeout(300); r = g.evaluate("[Object.keys(JSON.parse(localStorage.msn_giok).d),__g.SV.path&&__g.SV.path.L.length,__g.SV.cur]"); ok(f"미션 아홉 깨짐 {r[0]}", len(r[0]) == 9); ok("외운 길이 저장되고 하던 놀이는 비워짐", r[1] == 4 and r[2] is None)
            g.reload(); g.wait_for_function("window.__ok===1"); g.wait_for_timeout(300); ok("다른 놀이를 한 뒤에는 '외운 길 떠올리기'가 맨 앞", "외운 길 떠올리기" in g.inner_text("#items .w")); g.evaluate(HANDBOT, 5); g.click("#items .w")
            try: end(g); ok("외운 길 다시 떠올리기 끝까지, 다음 때가 멀어짐", g.evaluate("__g.SV.due-Date.now()>5e5&&JSON.parse(localStorage.msn_giok).d.again!=null"))
            except Exception: ok(f"외운 길 다시: 멈춘 곳 {g.inner_text('#how')!r}", False)
            g.context.close()

        if "c" in part:
            pos = []
            for id, lv, bad in [("err", 2, 3), ("pair", 2, 0), ("en", 3, 0), ("miss", 2, 3), ("lamp", 2, 2), ("face", 3, 4), ("num", 2, 2), ("path", 2, 3), ("final", 3, 4)]:
                g = page(init=SAVE % json.dumps(S0)); g.evaluate("([a,l])=>{__g.begin(a,l)}", [id, lv]); g.evaluate(BOT, [6, bad])
                try: end(g, 200); s = g.evaluate(STARS); w = g.evaluate("[__g.P.w,window.__bad,window.__pos]"); pos += w[2]; ok(f"{id} {lv}단계: {bad}번 틀려도 끝까지, 별 {s}, 틀린 수 {w[0]}", (s < 3 and w[0] >= (bad if id not in ('err', 'final') else 1) and w[1] == 0) if bad else s >= 1)
                except Exception: ok(f"{id} {lv}단계 끝까지: 멈춘 곳 {g.inner_text('#how')!r} {g.evaluate('window.__err')}", False)
                g.context.close()
            q = [i / max(1, n - 1) for i, n in pos if n > 2]; ok(f"맞는 답 칸이 골고루 ({len(q)}번 가운데 앞칸 {sum(x == 0 for x in q)}번, 평균 {sum(q) / max(1, len(q)):.2f})", len(q) > 12 and .25 < sum(q) / len(q) < .75)
            for id, lv in [("err", 1), ("pair", 2), ("en", 2), ("miss", 1), ("lamp", 1), ("face", 1), ("num", 1), ("path", 1), ("final", 1)]:
                g = page(init=SAVE % json.dumps(S0)); g.evaluate("([a,l])=>{__g.begin(a,l)}", [id, lv]); g.evaluate(BOT, [6, 0])
                try: g.wait_for_function({"err": "__g.SV.cur&&__g.SV.cur.rd>0", "pair": "__g.SV.cur&&__g.SV.cur.m.length>2", "en": "__g.SV.cur&&__g.SV.cur.m.length>2", "miss": "__g.SV.cur&&__g.SV.cur.rd>1", "lamp": "__g.SV.cur&&__g.SV.cur.rd>1", "face": "__g.SV.cur&&__g.SV.cur.i>0", "num": "__g.SV.cur&&__g.SV.cur.rd>0", "path": "__g.SV.cur&&__g.SV.cur.ph&&__g.SV.cur.i>1", "final": "__g.SV.cur&&__g.SV.cur.ph>1"}[id], timeout=90000)
                except Exception: ok(f"{id}: 저장될 때까지 못 감", False); g.context.close(); continue
                g.evaluate("clearInterval(window.__b)"); g.wait_for_timeout(1500); a = g.evaluate("JSON.parse(localStorage.giokMarket).cur"); g.reload(); g.wait_for_function("window.__ok===1"); g.wait_for_timeout(250); t = g.inner_text("#items .w"); g.click("#items .w"); g.wait_for_timeout(700); c = g.evaluate("__g.SV.cur"); same = c and all(c.get(k) == a.get(k) for k in ("id", "lv", "rd", "i", "m", "L", "ph", "ok")); g.evaluate(BOT, [6, 0])
                try: end(g); e = True
                except Exception: e = False
                ok(f"{id}: 껐다 켜도 하던 자리부터 이어서 끝까지", "이어 하기" in t and same and e); g.context.close()
            for n, s in [("글자 깨짐", '"{{{"'), ("빈 배열", '"[]"'), ("엉뚱한 값", json.dumps(json.dumps({"lv": 99, "best": "x", "cur": {"id": 5}, "path": {"L": [1, 2]}, "due": "a", "span": {"a": "b"}}))), ("모르는 놀이", json.dumps(json.dumps({"cur": {"id": "zzz", "lv": 1}, "learn": 1}))), ("하던 놀이 속이 빔", json.dumps(json.dumps({"cur": {"id": "pair", "lv": 2, "L": [None, 3], "m": 7}, "learn": 1})))]:
                g = page(init=f'localStorage.getItem("giokMarket")||localStorage.setItem("giokMarket",{s})'); g.wait_for_timeout(200); n0 = len(errs); g.click("#items .w"); g.wait_for_timeout(1500); alive = g.evaluate("(()=>{const m=__g.mode;return (m=='home'||m=='play')&&!!document.querySelector('#items button')})()"); del errs[n0:]; g.evaluate("__g.home()"); g.wait_for_timeout(200); ok(f"망가진 저장({n})이어도 열리고 눌림", alive and g.locator("#items button").count() == 3); g.context.close()
            # 내 목록: 꺾쇠가 들어 있어도 글자로만
            g = page(init=SAVE % json.dumps(S0)); g.click('#items [data-a="memo"]'); g.fill("#ta", "우유\n<img src=x onerror=window.__x=1>\n세탁소 들르기\n건전지\n우유\n약국\n꽃 한 다발"); g.click('#modal [data-a="go"]'); g.evaluate(BOT, [6, 0])
            try: end(g, 150); ok("내가 적은 목록으로 길 걷기, 태그는 글자로만, 겹친 말은 하나로", g.evaluate("!window.__x&&__g.SV.path.L.length==6&&__g.SV.path.L[0]=='#우유'&&!document.querySelector('#modal img')") and g.evaluate("JSON.parse(localStorage.msn_giok).d.long!=null"))
            except Exception: ok(f"내 목록: 멈춘 곳 {g.inner_text('#how')!r} {g.evaluate('window.__err')}", False)
            g.context.close()

        if "d" in part:
            for w, h in [(360, 640), (390, 844), (820, 1180), (1280, 800), (844, 390)]:
                g = page(w, h, init=SAVE % json.dumps(S0)); bad = []
                over = "(()=>{const o=[];document.querySelectorAll('#items b,#items small,#nm b,#how,#ch span,#ch b,#modal h2,#modal p,#modal b').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!='hidden'&&e.clientWidth)o.push(e.textContent.slice(0,20))});document.querySelectorAll('#items button,#ch button,.ib,#modal button').forEach(e=>{const r=e.getBoundingClientRect();if(e.offsetParent&&r.width&&(r.height<34||r.left<-1||r.right>innerWidth+1))o.push('btn '+e.textContent.slice(0,14)+(r.height|0))});return o})()"
                bad += g.evaluate(over); g.evaluate("__g.list()"); g.wait_for_timeout(150); bad += g.evaluate(over); g.evaluate("__g.ready('path',2)"); g.wait_for_timeout(150); bad += g.evaluate(over); r = g.evaluate("(()=>{const d=document.querySelector('#modal>div').getBoundingClientRect();return [d.top,d.bottom]})()"); bad += [] if r[0] >= -1 and r[1] <= h + 1 else [f"준비 창 {r}"]
                for id, lv in [("err", 2), ("pair", 3), ("en", 3), ("miss", 3), ("lamp", 2), ("face", 3), ("num", 3), ("path", 2)]:
                    g.evaluate("([a,l])=>{__g.begin(a,l);__g.P.fast=5}", [id, lv]); seen = 0; t0 = time.time()
                    while seen < 3 and time.time() - t0 < 25:
                        try: g.wait_for_function("(()=>{const a=__g.asking();return a&&a.right&&!a.__s})()", timeout=9000)
                        except Exception: break
                        g.evaluate("__g.P.fast=1"); g.wait_for_timeout(750)
                        r = g.evaluate("""()=>{const a=__g.asking();if(!a)return null;a.__s=1;const pan=document.getElementById('pan').getBoundingClientRect(),o=[];if(pan.height>innerHeight*.66)o.push('판이 너무 큼 '+(pan.height/innerHeight).toFixed(2));if(a.L)for(const q of a.L){const v=new __g.T.Vector3();q.o.getWorldPosition(v);v.y+=q.y||0;v.project(__g.cam);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;const e=document.elementFromPoint(x,y);if(!e||e.tagName!='CANVAS')o.push('가려짐 '+q.id+' '+(x|0)+','+(y|0))}const t=a.at();return o}""")
                        if r is None: continue
                        bad += [f"{id}: {x}" for x in r] + [f"{id}: {x}" for x in g.evaluate(over)]; seen += 1
                        g.evaluate("""()=>{__g.P.fast=5;const a=__g.asking(),t=a&&a.at();if(!t)return;if(t.getBoundingClientRect)t.click();else __g.ren.domElement.dispatchEvent(new PointerEvent('pointerdown',{clientX:t.x-4,clientY:t.y-4,bubbles:true}))}""")
                    if not seen: bad.append(f"{id}: 물음이 안 나옴")
                ok(f"{w}x{h}: 누를 것이 가려지거나 넘치지 않음 {sorted(set(bad))[:6]}", not bad); g.context.close()
            g = page(init=(SAVE % json.dumps({**S0, "best": {"err1": 3}})) + ";" + MSN % (",".join(f"{k}:'12-27'" for k in ("err", "pair", "miss", "lamp", "face", "num", "path", "en", "again", "norm", "long", "final")), "0:1,1:1,2:1")); g.wait_for_timeout(300)
            for k in ("dog", "eve", "fest"): g.evaluate("k=>__g.gift(k)", k); g.wait_for_timeout(400)
            ok("선물 셋(강아지·저녁 등불·잔치)이 켜지고 저장됨", g.evaluate("(()=>{const s=JSON.parse(localStorage.giokMarket);return s.dog&&s.eve&&s.fest&&__g.M.DOG.visible&&__g.M.WHO.every(w=>w.p.G.visible)})()"))
            g.evaluate("__g.settings()"); g.wait_for_timeout(100); g.click('#modal [data-k="eve"]'); ok("설정에서 낮으로 바꿈", g.evaluate("__g.SV.eve==0&&__g.X.EV.to==0")); g.click('#modal .x'); g.evaluate("void __g.begin('num',1)"); g.wait_for_timeout(500); g.click("#set"); a = g.evaluate("__g.P.paused"); g.click('#modal [data-a="on"]'); ok("놀이 중 설정은 멈춤, 이어 하기로 풀림", a == 1 and g.evaluate("__g.P.paused") == 0); g.context.close()
        ok(f"오류 없음 {errs[:4]}", not errs); b.close()
    print("모두 통과" if not fails else f"실패 {len(fails)}: {fails}"); sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
