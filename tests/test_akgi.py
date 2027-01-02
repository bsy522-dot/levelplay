"""악기 교실(바이올린·색소폰) — 게임 주소를 바로 열어, 손가락(터치)으로 손 그림 자리만 눌러 배우기·노래·귀 놀이·악기 속 구경이 끝까지 되는지,
음 높이가 라 = 440Hz 기준 5센트 안인지(소리를 오프라인으로 만들어 자기상관으로 잼), 미션 '하러 가기'·선물·이어 하기·망가진 저장·뒤로·다섯 화면 크기를 본다.
실행: python tests/test_akgi.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART="a b c d e f" 로 나눠 돌릴 수 있다(각각 2분 안쪽). f = 손가락 두께 시험(지름 60px 손가락, 가운데에서 24px 안 아무 데나)"""
import functools, http.server, json, os, re, socketserver, sys, threading, time
from types import SimpleNamespace
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\00_공통"   # 시험 브라우저를 둘까지만 여는 자리표(있을 때만)
FACTS = r"D:\AI\03_신사업\levelplay\docs\reports\게임재제작_20261225\16_악기\자료\facts.json"
G = "games/akgi"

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
    part = os.environ.get("PART", "a b c d e f g h").split()
    # 파일만 보고 하는 검사
    if "a" in part:
        d = os.path.join(ROOT, G); src = "".join(open(os.path.join(d, f), encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html")))
        ok("게임 안에 바깥 주소 없음", not re.search(r"https?://(?!www\.w3\.org)", src))
        ok("이모지 없음", not re.search("[\U0001F300-\U0001FAFF\u2600-\u2668\u2670-\u27BF]", src))   # 악보 기호 ♭♮♯(2669~266F)는 글자라 뺀다
        # 소리 파일: rec/ 안의 '악기 하나로' 녹음만(새로 받은 것 없음 = 원본과 바이트까지 같음), 라이선스 원문과 설정 '만든 재료' 표기
        import hashlib
        aud = [os.path.relpath(os.path.join(r_, f_), d).replace("\\", "/") for r_, _, fs in os.walk(d) for f_ in fs if f_.lower().endswith((".mp3", ".wav", ".ogg", ".m4a"))]
        HN = "D:/AI/03_신사업/akgi-hanaro/samples/"; same = [a_ for a_ in aud if os.path.exists(HN + a_[4:]) and hashlib.md5(open(os.path.join(d, a_), "rb").read()).digest() == hashlib.md5(open(HN + a_[4:], "rb").read()).digest()]
        lic = all(os.path.exists(os.path.join(d, "rec", k_, "LICENSE-CC-BY-3.0.txt")) for k_ in ("violin", "sax")); gj = open(os.path.join(d, "game.js"), encoding="utf-8").read()
        ok(f"소리 파일은 rec/ 안의 악기 하나로 녹음 {len(aud)}개뿐{'(원본과 같음 ' + str(len(same)) + '개)' if os.path.isdir(HN) else ''}, 라이선스 원문·설정 '만든 재료'에 출처(CC BY 3.0)",
           len(aud) == 19 and all(a_.startswith(("rec/violin/", "rec/sax/")) and a_.endswith(".mp3") for a_ in aud) and (not os.path.isdir(HN) or len(same) == 19) and lic and "만든 재료" in gj and "CC BY 3.0" in gj and "VSCO2" in gj)
        try:
            from PIL import Image; ok("카드 그림 640x400", Image.open(os.path.join(ROOT, "assets/thumbs/akgi.jpg")).size == (640, 400))
        except ImportError: ok("카드 그림 있음", os.path.exists(os.path.join(ROOT, "assets/thumbs/akgi.jpg")))
        if os.path.exists(FACTS):
            f = json.load(open(FACTS, encoding="utf-8")); ids = set(re.findall(r"\bid: '(\w+)', t:", open(os.path.join(d, "tunes.js"), encoding="utf-8").read()))
            ok(f"노래마다 출처가 적힘 (빠진 곡 {ids - {x['id'] for x in f['노래']}})", ids <= {x["id"] for x in f["노래"]})
    if os.path.isdir(GATE): sys.path.insert(0, GATE); import gate; gate.take()
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("CHAN") or None, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
        errs = []
        def page(w, h, q="t=1", init=None, ctx=None):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=1); pg = c.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "404" not in m.text else None)
            if init: pg.add_init_script(init)
            pg.goto(base + G + "/index.html?" + q); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(800)
            cdp = c.new_cdp_session(pg)
            def tch(kind, x=0, y=0): cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}]})
            def tapxy(x, y, hold=60): tch("touchStart", x, y); pg.wait_for_timeout(hold); tch("touchEnd"); pg.wait_for_timeout(120)
            def tap(sel): r = pg.locator(sel).first.bounding_box(); tapxy(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
            HAND = "(()=>{const r=document.getElementById('ring');return r.classList.contains('on')?[parseFloat(r.style.left),parseFloat(r.style.top)]:null})()"
            def bow(s, k=0, n=12, step=5, dr=1, seen=None, one=False):   # 진짜 활 긋기: 왼손으로 (s,k) 칸을 누른 채 부채꼴의 줄 s 칸을 따라 긋는다
                a = pg.evaluate(f"(()=>{{const b=__g.IN.bowAt({s}),l=__g.IN.laneP({s},{max(k, 1)});return [b.x,b.y,b.dx,b.dy,l.x,l.y]}})()"); F = [(5, a[4], a[5])] if k and not one else []
                x0, y0 = a[0] - a[2] * dr * step * n / 2, a[1] - a[3] * dr * step * n / 2; got = None
                if F: multi("touchStart", F)
                multi("touchStart", F + [(1, x0, y0)])
                for i in range(1, n + 1):
                    pg.wait_for_timeout(16); multi("touchMove", F + [(1, x0 + a[2] * dr * step * i, y0 + a[3] * dr * step * i)])
                    if i == n - 2: got = pg.evaluate("[__g.P.on, __g.P.m, __g.P.s2]")
                multi("touchEnd", []); pg.wait_for_timeout(60); return got
            turn = [1]
            def act(kind, x, y, hold=60):   # 손 그림이 가리키는 일: 바이올린이면 짚고 긋기, 아니면 톡
                w = pg.evaluate("__g.P.inst=='violin'&&__g.IN.boardOn()&&__g.P.input&&!__g.P.touch&&document.querySelector('.qx-c.on,#modal.on')==null?(__g.P.wantK||{s:2,k:0}):null")
                if w: turn[0] *= -1; bow(w["s"], w["k"], n=22, step=4, dr=turn[0])
                else: tapxy(x, y, hold)
            def follow(stop, limit=90, gap=650):   # 글을 못 읽는 아이처럼: 손 그림(동그라미)이 있는 자리만
                t0 = time.time(); n = 0
                while time.time() - t0 < limit:
                    if pg.evaluate(stop): return n
                    h = pg.evaluate(HAND)
                    if h: act("", *h); n += 1
                    pg.wait_for_timeout(gap)
                return -1
            def follow_at(stop, limit=60, gap=650):   # 손 그림이 안 보이는 단계(어른 단계)에서도 게임이 가리키는 자리
                t0 = time.time(); n = 0
                while time.time() - t0 < limit:
                    if pg.evaluate(stop): return n
                    t = pg.evaluate("__g.at()")
                    if t: act("", t["x"], t["y"]); n += 1
                    pg.wait_for_timeout(gap)
                return -1
            def multi(kind, pts):   # 손가락 여럿(지름 60px): pts = [(번호, x, y), ...], 떼기는 남은 손가락만 다시 보냄
                cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": x, "y": y, "id": i, "radiusX": 30, "radiusY": 30, "force": 1} for (i, x, y) in pts]})
            return pg, SimpleNamespace(tap=tap, tapxy=tapxy, follow=follow, follow_at=follow_at, tch=tch, multi=multi, bow=bow, act=act)
        MODAL = "document.getElementById('modal').classList.contains('on')"
        if "a" in part:   # 노래 자료·운지표·소리 높이
            pg, T = page(390, 844)
            r = pg.evaluate("""(async()=>{const TU=await import('./tunes.js');const bad=[];
              for(const inst of ['violin','sax'])for(const s of TU.songsFor(inst)){const ns=TU.tune(s.id,inst).ns;for(const n of ns){if(inst=='violin'&&(n.m<55||n.m>83))bad.push([s.id,inst,n.m]);if(inst=='sax'&&(n.m<60||n.m>85||n.m==61||!TU.sFing(n.m)))bad.push([s.id,inst,n.m]);}}
              const rt=[];for(let w=60;w<=85;w++){if(w==61)continue;const f=TU.sFing(w);const K={};for(const k of f)K[k]=1;if(TU.sNote(K)!=w)rt.push([w,f.join('+'),TU.sNote(K)]);}
              const vp=[];for(let m=55;m<=83;m++){const q=TU.vPlace(m);if(TU.V_OPEN[q.s]+q.k!=m||q.k>7)vp.push(m);}
              return {n:TU.SONGS.length,sax:TU.songsFor('sax').length,vio:TU.songsFor('violin').length,bad,rt,vp}})()""")
            ok(f"노래 {r['n']}곡(바이올린 {r['vio']}·색소폰 {r['sax']}) 모두 악기 소리 범위 안 {r['bad'][:3]}", not r["bad"] and r["vio"] >= 14 and r["sax"] >= 13)
            ok(f"색소폰 운지표 → 음 → 같은 음 (C4~F6, 25음) {r['rt'][:3]}", not r["rt"])
            ok(f"바이올린 G3~B5 음마다 1포지션 줄·손가락 자리가 하나로 정해짐 {r['vp'][:3]}", not r["vp"])
            fx = pg.evaluate("""(async()=>{const TU=await import('./tunes.js');const K=w=>{const o={};for(const k of TU.sFing(w))o[k]=1;return o};
              return {b4:TU.sFing(71),a4:TU.sFing(69),g4:TU.sFing(67),c4:TU.sFing(60),cs5:TU.sFing(73),d5:TU.sFing(74),c5:TU.sFing(72)}})()""")
            ok(f"알토 기본 운지 (시={fx['b4']}, 라={fx['a4']}, 솔={fx['g4']}, 낮은 도={fx['c4']}, 도#={fx['cs5']}, 높은 레={fx['d5']})",
               fx["b4"] == ["b1"] and fx["a4"] == ["b1", "a2"] and fx["g4"] == ["b1", "a2", "g3"] and "c" in fx["c4"] and fx["cs5"] == [] and fx["d5"][0] == "o" and fx["c5"] == ["a2"])
            bb = pg.evaluate("""(async()=>{const TU=await import('./tunes.js');return {base:TU.sFing(70),side:TU.sNote({b1:1,a2:1,sb:1}),bis:TU.sNote({b1:1,bis:1}),one:TU.sNote({b1:1,f4:1}),a:TU.sNote({b1:1,a2:1})}})()""")
            ok(f"시♭ 기본 운지 = 왼1+2 + 오른손 옆 시♭ 키 {bb['base']}, 비스·1+1 도 시♭ 으로 받음 {[bb['side'], bb['bis'], bb['one']]}, 옆 키 없이 왼1+2 = 라 {bb['a']}",
               bb["base"] == ["b1", "a2", "sb"] and bb["side"] == bb["bis"] == bb["one"] == 70 and bb["a"] == 69)
            # 소리: 악기마다 여러 음을 만들어 음 높이를 잼 (라 = 440Hz 기준, 5센트 안)
            s = pg.evaluate("""(async()=>{const S=await import('./snd.js');const out=[];
              for(const [k,ms] of [['violin',[55,62,69,71,76,83,88]],['viola',[48,55,62,69]],['alto',[51,58,60,63,67,70,76]],['tenor',[46,53,58,65]]])for(const m of ms){const r=await S.measure(k,m,{});out.push([k,m,+r.hz.toFixed(2),+r.cents.toFixed(2)]);}
              const a=await S.measure('violin',69,{});const leg_v=await S.legato('violin',[67,69,71,72,74]),leg_s=await S.legato('alto',[61,63,65,66,68]);
              const sc=await S.measure('violin',69,{v:20,p:.98}),no=await S.measure('violin',69,{v:30,p:.45});
              return {out,a:a.hz,leg_v,leg_s,sc:sc.h,no:no.h}})()""")
            worst = max(s["out"], key=lambda x: abs(x[3]))
            ok(f"음 높이 {len(s['out'])}개 모두 5센트 안 (가장 먼 것 {worst[0]} {worst[1]}: {worst[3]}센트), 바이올린 라 줄 {s['a']:.2f}Hz", all(abs(x[3]) < 5 for x in s["out"]) and abs(s["a"] - 440) < 1.3)
            chain = pg.evaluate("""(async()=>{const S=await import('./snd.js'),TU=await import('./tunes.js');const K={};for(const k of TU.sFing(72))K[k]=1;const w=TU.sNote(K);
              __g.P.alt=0;__g.P.inst='sax';const snd=__g.IN.sndOf(w);const r=await S.measure('alto',snd,{});__g.P.inst='violin';return [w,snd,+r.hz.toFixed(2),+r.cents.toFixed(2)]})()""")
            ok(f"알토로 적힌 도(C5) 운지 → 실제 소리 미♭4 311.13Hz ({chain})", chain[0] == 72 and chain[1] == 63 and abs(chain[3]) < 5)
            ok(f"레가토: 음이 바뀌어도 소리가 끊기지 않음 (가장 작은 소리 비 바이올린 {s['leg_v']['min']:.2f}, 색소폰 {s['leg_s']['min']:.2f})", s["leg_v"]["min"] > .5 and s["leg_s"]["min"] > .5)
            hi = lambda h: sum(h[4:10]) / max(h[0], 1e-9)
            ok(f"활을 세게 누르면 높은 배음이 늘어남 (세게 {hi(s['sc']):.2f} > 보통 {hi(s['no']):.2f})", hi(s["sc"]) > hi(s["no"]) * 1.2)
            pz = pg.evaluate("""(async()=>{const S=await import('./snd.js');const sr=44100,out=[];for(const m of [55,62,69,76,88]){const x=S.pluckData(m,sr),f=S.pitch(x,sr,Math.floor(sr*.1),8192);let e0=0,e1=0;for(let i=0;i<4410;i++)e0+=x[i]*x[i];for(let i=sr*1.2|0;i<(sr*1.3|0);i++)e1+=x[i]*x[i];out.push([m,+(1200*Math.log2(f/S.hz(m))).toFixed(2),+Math.sqrt(e1/e0).toFixed(3)])}return out})()""")
            ok(f"손가락 뜯기(피치카토) 음 높이 5센트 안, 튕긴 뒤 소리가 잦아듦 [음, 센트, 1.2초 뒤 크기 비] {pz}", all(abs(c) < 5 and d < .3 for _, c, d in pz))
            # 녹음 소리: 높이 보정 뒤 평균 5센트 안, 음을 바꿔도 같은 음을 이어 켤 때보다 더 꺼지지 않음, 설정으로 합성음과 오감
            rc = pg.evaluate("""(async()=>{const A=__g.A,REC=await import('./rec.js');A.on();const ok=await REC.load(A.ctx()),sr=44100,out=[];
              for(const [k,ms] of [['violin',[55,59,62,66,69,73,76,81,83]],['alto',[51,55,60,63,67,70,76,80]]])for(const m of ms){const x=await A.render(k,[{t:0,m,v:30,p:.45,b:.6}],4.2,sr,{rec:1});const C=[];for(let a=Math.floor(sr*.5);a+4096<sr*4.1;a+=1024){const f=A.pitch(x,sr,a,4096);if(f)C.push(1200*Math.log2(f/A.hz(m)))}C.sort((p,q)=>p-q);const q=C.slice(Math.floor(C.length*.1),Math.ceil(C.length*.9));out.push([k,m,+(q.reduce((s,v)=>s+v,0)/q.length).toFixed(1)])}
              const same=await A.legato('violin',[69,69,69,69],{rec:1}),chg=await A.legato('violin',[64,64,69,69,71,72],{rec:1}),ss=await A.legato('alto',[67,67,67,67],{rec:1}),sc=await A.legato('alto',[63,65,67,70,72],{rec:1});
              A.useRec(1);const v1=!!A.voice('violin').rec;A.useRec(0);const v0=!!A.voice('violin').rec;A.useRec(1);return {ok,out,leg:[+same.min.toFixed(2),+chg.min.toFixed(2),+ss.min.toFixed(2),+sc.min.toFixed(2)],sw:[v1,v0,!!A.voice('violin').rec]}})()""")
            worst = max(rc["out"], key=lambda x: abs(x[2]))
            ok(f"녹음 소리 {len(rc['out'])}음 높이 평균 5센트 안(녹음 속 비브라토 평균, 가장 먼 것 {worst[0]} {worst[1]}: {worst[2]}센트)", rc["ok"] and all(abs(x[2]) < 5 for x in rc["out"]))
            ok(f"녹음 소리 레가토: 음을 바꿔도 같은 음을 이어 켤 때만큼 이어짐 [같은 음, 바꿈] 바이올린 {rc['leg'][:2]} 색소폰 {rc['leg'][2:]}", rc["leg"][1] >= rc["leg"][0] * .85 and rc["leg"][3] >= rc["leg"][2] * .85)
            ok(f"설정 '악기 소리': 녹음 ↔ 만든 소리로 목소리가 바뀜 {rc['sw']}", rc["sw"] == [True, False, True])
            pg.context.close()
            c_ = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1); c_.route("**/*.mp3", lambda r_: r_.abort())
            pg, T = page(390, 844, "t=1&i=violin", ctx=c_); pg.evaluate("__g.A.on(), __g.MO.free()"); pg.wait_for_timeout(1500)
            q = pg.evaluate("(()=>{const p=__g.IN.laneP(2,2);return [p.x,p.y]})()"); T.tapxy(q[0], q[1], hold=500)
            fb = pg.evaluate("[__g.A.recState(), !!(__g.A.voice('violin')||{}).rec, __g.P.m]")
            ok(f"녹음을 못 불러와도(파일 막음) 합성음 목소리로 돌아감 {fb}", fb[0]["violin"] is False and fb[1] is False)
            errs[:] = [e_ for e_ in errs if "ERR_FAILED" not in e_]   # 일부러 막은 녹음 파일 요청은 오류로 세지 않는다
            pg.context.close()
        if "b" in part:   # 글을 못 읽는 아이처럼 손 그림만: 첫 화면 → 배우기 일곱 걸음 → 첫 노래 끝까지 (두 악기)
            for inst in (os.environ.get("INST") or "violin sax").split():
                pg, T = page(390, 844, "t=1&i=" + inst)
                a0 = pg.evaluate("(()=>{const r=document.getElementById('ring'),b=document.getElementById('mbig').getBoundingClientRect(),x=parseFloat(r.style.left),y=parseFloat(r.style.top);return r.classList.contains('on')&&x>b.left&&x<b.right&&y>b.top&&y<b.bottom})()")
                ok(f"{inst} 첫 화면 손 그림이 큰 단추(첫 판 배우기)를 가리킴", a0)
                a1 = pg.evaluate("""(()=>{const ar=document.getElementById('ar'),sp=document.querySelector('#mbig span').getBoundingClientRect(),x=parseFloat(document.getElementById('ring').style.left),A=ar.getBoundingClientRect();const hit=s=>{const q=document.querySelector(s).getBoundingClientRect();return A.left<q.right&&A.right>q.left&&A.top<q.bottom&&A.bottom>q.top};return [ar.classList.contains('on'),Math.round(x-32-sp.right),['#menu .ov','#menu h1','#menu>p','#mbig span'].filter(hit)]})()""")
                ok(f"{inst} 첫 화면 손은 단추 오른쪽 빈 자리(글 끝과 {a1[1]}px 떨어짐), 이름표는 글과 안 겹침 {a1}", a1[0] and a1[1] >= 0 and not a1[2])
                t0 = time.time(); nl = pg.evaluate(f"__g.MO.nLearn('{inst}')"); n = T.follow(f"!!__g.D.best['{inst}:three:wait']", limit=150 + 12 * nl, gap=150 if inst == "violin" else 650)
                st = pg.evaluate("[__g.D.learn, __g.Q.done('lesson'), __g.Q.done('song'), __g.D.best]")
                ok(f"{inst} 손 그림대로 {n}번: 배우기 {st[0][inst]}/{nl} 걸음, 첫 노래 '세 음 노래' 끝 (별 {st[3].get(inst + ':three:wait')}), {time.time() - t0:.0f}초", n > 0 and st[0][inst] == nl and st[1] and st[2])
                pg.wait_for_timeout(900); IN_ = "(s=>{const r=document.getElementById('ring'),b=document.querySelector(s);if(!b||!r.classList.contains('on'))return 0;const q=b.getBoundingClientRect(),x=parseFloat(r.style.left),y=parseFloat(r.style.top);return x>q.left&&x<q.right&&y>q.top&&y<q.bottom})"
                if pg.evaluate("!!document.querySelector('.qx-c.on')"):   # 첫걸음 미션을 다 깨면 축하 화면이 먼저 뜬다
                    ok(f"{inst} 축하 화면이 뜨면 손 그림이 그 단추를 가리킴", pg.evaluate(IN_ + "('.qx-c.on .ok')")); T.tap(".qx-c.on .ok"); pg.wait_for_timeout(900)
                h = pg.evaluate("(()=>{const r=document.getElementById('ring'),b=document.querySelector('#modal .bs .bt.v');if(!b||!r.classList.contains('on'))return [0,!!b,r.className,document.querySelector('.qx-c.on')?'party':'',document.getElementById('modal').className];const q=b.getBoundingClientRect(),x=parseFloat(r.style.left),y=parseFloat(r.style.top);return [x>q.left&&x<q.right&&y>q.top&&y<q.bottom,b.textContent]})()")
                ok(f"{inst} 노래가 끝나면 손 그림이 다음 단추를 가리킴 {h}", h[0] is True)
                pg.context.close()
        if "c" in part:   # 박자대로·귀 놀이·조율·악기 속
            pg, T = page(390, 844, "t=1&i=violin")
            pg.evaluate("__g.MO.song('three','beat')"); pg.wait_for_timeout(300); t0 = time.time(); done = -1
            while time.time() - t0 < 40 and not pg.evaluate(MODAL):
                st = pg.evaluate("(()=>{const M=__g.M,n=M.ns&&M.ns[M.i];return n?{c:M.vt,t:n.t,i:M.i}:null})()")
                if st and st["c"] >= st["t"] - .1 and st["i"] != done:
                    t = pg.evaluate("__g.at()")
                    if t: w_ = pg.evaluate("__g.P.wantK"); done = st["i"]; T.bow(w_["s"], w_["k"], n=11, step=7, dr=1 if done % 2 else -1)
                pg.wait_for_timeout(25)
            bs = pg.evaluate("__g.D.best['violin:three:beat']") or 0; ok(f"박자대로: 음표가 닿을 때 손 그림 자리를 누르면 끝까지, 별 {bs}", bs >= 1)
            pg.evaluate("document.getElementById('modal').classList.remove('on')")
            for k in ("hi", "name", "str"):
                pg.evaluate(f"__g.MO.ear('{k}')"); pg.wait_for_timeout(700); n = T.follow_at(MODAL, limit=40, gap=1100)
                ok(f"귀 놀이 '{k}' 손 그림 자리만 눌러 다섯 문제 ({pg.inner_text('#modal h2')})", n > 0 and "5 / 5" in pg.inner_text("#modal h2"))
                pg.evaluate("document.getElementById('modal').classList.remove('on')")
            pg.evaluate("__g.MO.ear('tune')"); pg.wait_for_timeout(700); c0 = pg.evaluate("__g.P.cents"); n = T.follow_at(MODAL, limit=40, gap=450)
            ok(f"조율: 처음 {c0:+.0f}센트 틀린 줄을 소리굽쇠와 견주어 맞춤 ({pg.inner_text('#modal h2')}), 미션 깸", abs(c0) >= 15 and n > 0 and pg.evaluate("__g.Q.done('tune')"))
            pg.evaluate("document.getElementById('modal').classList.remove('on')")
            pg.evaluate("__g.MO.peek('len')"); pg.wait_for_timeout(1500); T.follow_at("__g.Q.done('octave')", limit=15, gap=1200)
            ok("악기 속 '줄 길이': 절반으로 하면 한 옥타브 미션", pg.evaluate("__g.Q.done('octave')"))
            for k in ("thick", "body", "helm"):
                pg.evaluate(f"__g.MO.peek('{k}')"); pg.wait_for_timeout(700); t = pg.evaluate("__g.at()"); t and T.tapxy(t["x"], t["y"]); pg.wait_for_timeout(300)
                ok(f"악기 속 '{k}' 열림", pg.evaluate("__g.M.m == 'peek' && __g.M.topic") == k)
            pg.context.close()
            pg, T = page(390, 844, "t=1&i=sax")
            pg.evaluate("__g.MO.ear('trans')"); pg.wait_for_timeout(700); n = T.follow_at(MODAL, limit=40, gap=1100)
            ok(f"이조 읽기(알토 악보로 옮기기) 다섯 문제 ({pg.inner_text('#modal h2')}), 미션 깸", "5 / 5" in pg.inner_text("#modal h2") and pg.evaluate("__g.Q.done('trans')"))
            pg.evaluate("document.getElementById('modal').classList.remove('on')")
            pg.evaluate("__g.MO.peek('oct')"); pg.wait_for_timeout(1500); n = T.follow_at("__g.Q.done('octave')", limit=25, gap=900)
            ok(f"옥타브 키: 같은 손가락으로 8 을 누른 채·뗀 채 불면 미션 ({n}번)", pg.evaluate("__g.Q.done('octave')"))
            # 숨 길게: 불기 단추를 꾹 누르는 동안 소리가 이어짐
            pg.evaluate("__g.MO.song('star','wait')"); pg.wait_for_timeout(1200); r = pg.locator("#blow").bounding_box()
            T.tch("touchStart", r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); pg.wait_for_timeout(900); on = pg.evaluate("[__g.P.on, __g.P.held]"); T.tch("touchEnd"); pg.wait_for_timeout(300)
            ok(f"불기 단추를 꾹 누르면 소리가 이어짐 {on}", on[0] and on[1] > .6 and not pg.evaluate("__g.P.on"))
            pg.context.close()
        if "d" in part:   # 미션 '하러 가기', 선물, 이어 하기, 망가진 저장, 뒤로
            pg, T = page(390, 844, "t=1&i=violin")
            IDS = pg.evaluate("__g.Q.all.map(m=>m.id)") if pg.evaluate("!!__g.Q.all") else ['sound', 'finger', 'lesson', 'song', 'hi5', 'both', 'octave', 'beat3', 'tune', 'trans', 'stage']
            want = {"sound": "learn", "finger": "learn", "lesson": "learn", "song": "play:wait", "hi5": "ear:hi", "both": "learn", "octave": "peek", "beat3": "play:beat", "tune": "ear:tune", "trans": "ear:trans", "stage": "play:beat"}
            got = {}
            for i, m in enumerate(IDS):
                pg.evaluate("__g.menu()"); pg.wait_for_timeout(150)
                if i: pg.evaluate(f"__g.Q.grant({json.dumps(IDS[:i])})")
                pg.evaluate("__g.Q.open()"); pg.wait_for_timeout(350)
                em = pg.evaluate(f"(()=>{{const b=document.querySelector('[data-q=\"{m}\"]');return b&&b.querySelector('em')?b.querySelector('em').textContent:''}})()")
                T.tap(f'[data-q="{m}"]'); pg.wait_for_timeout(900)
                got[m] = pg.evaluate("(()=>{const M=__g.M;return M.m=='play'?'play:'+M.mode:M.m=='ear'?'ear:'+M.kind:M.m})()") + ("" if em == "하러 가기" else " (단추 없음)")
                if m == "trans": ok("이조 읽기 '하러 가기'는 색소폰으로 바꿔 감", pg.evaluate("__g.P.inst") == "sax")
            bad = {k: v for k, v in got.items() if want[k] != v}
            ok(f"미션 {len(got)}개 모두 '하러 가기'가 그 놀이로 바로 감 {bad}", len(got) == 11 and not bad)
            pg.evaluate("__g.menu()"); pg.evaluate(f"__g.Q.grant({json.dumps(IDS)})"); pg.evaluate("__g.gifts()"); pg.wait_for_timeout(400)
            pg.evaluate("document.querySelector('.qx-c.on .ok') && document.querySelector('.qx-c.on .ok').click()"); pg.wait_for_timeout(300)
            g3 = pg.evaluate("[0,1,2].map(i=>__g.Q.has(i))"); vis = pg.evaluate("(async()=>{const R=await import('./room.js');return [R.gift.lights.visible,R.gift.trophy.visible]})()")
            ok(f"작은 연주회 선물: 꼬마전구 줄·트로피가 방에 보임 {vis}", all(vis))
            pg.evaluate("__g.settings()"); pg.wait_for_timeout(400); stx = pg.inner_text("#modal")
            ok(f"선물 셋: 악기 색·비올라와 테너·작은 연주회 {g3}, 설정에 색과 악기 바꾸기가 보임", all(g3) and "악기 색" in stx and "비올라" in stx and "테너" in stx)
            pg.evaluate("document.getElementById('modal').classList.remove('on')"); pg.evaluate("__g.MO.song('star','beat')"); pg.wait_for_timeout(400)
            ok("뒤로(허브 단추)는 노래를 멈추고 처음 화면으로", pg.evaluate("window.lpBack()") and (pg.evaluate("__g.M.m") == "menu" or pg.evaluate(MODAL)))
            pg.evaluate("document.getElementById('modal').classList.contains('on') && window.lpBack()"); pg.wait_for_timeout(200)
            ok("처음 화면에서 뒤로 = 허브로 넘김(false)", pg.evaluate("window.lpBack()") is False)
            pg.context.close()
            # 혼자 연주: 노래 목록 맨 위 한 줄 → 손가락 뜯기 / 활로 켜기 → 메트로놈 → 빠르기
            pg, T = page(390, 844, "t=1&i=violin")
            T.tap("#msong"); pg.wait_for_timeout(600); first = pg.evaluate("(()=>{const L=[...document.querySelectorAll('#sheet .it')];return L.length?L[0].dataset.id:''})()")
            T.tap("#sheet [data-id=free]"); pg.wait_for_timeout(1800)
            ok(f"노래 목록 맨 위 한 줄이 '혼자 연주'({first}) → 누르면 혼자 연주 ({pg.evaluate('__g.M.m')})", first == "free" and pg.evaluate("__g.M.m") == "free")
            p0 = pg.evaluate("__g.A.pluck.n||0"); T.tap("[data-f=pz]"); pg.wait_for_timeout(300); xy = pg.evaluate("(p=>[p.x,p.y])(__g.IN.laneP(2,3))"); T.tapxy(*xy); pg.wait_for_timeout(150)
            pz = pg.evaluate("[__g.P.pz, __g.A.pluck.n||0, __g.IN.VB.bow.visible, __g.P.m, __g.P.on]")
            ok(f"손가락 뜯기: 라 줄 2번 자리를 톡 → 그 음(도, 72)이 튕겨 나고 활은 내려놓음 {pz}", pz[0] == 1 and pz[1] > p0 and pz[2] is False and pz[3] == 72 and pz[4])
            T.tap("[data-f=bow]"); pg.wait_for_timeout(300); g0 = pg.evaluate("__g.P.onset"); xy = pg.evaluate("(p=>[p.x,p.y])(__g.IN.laneP(2,3))"); T.tapxy(*xy); pg.wait_for_timeout(150); alone = pg.evaluate("__g.P.onset"); bw = [pg.evaluate("__g.IN.VB.bow.visible"), T.bow(2, 3)]
            ok(f"활로 켜기로 돌아가면 활이 다시 나오고, 칸만 톡 눌러서는 활 소리가 안 나고(대신 해 주지 않음) 그어야 남 {bw}", bw[0] is True and alone == g0 and bw[1][0] and bw[1][1] == 72)
            # 줄은 활이 고른다
            r = [T.bow(s_, 0, dr=1 if s_ % 2 else -1)[:2] for s_ in range(4)]; ok(f"빈 줄 단추 없이 활 기울기만으로 솔·레·라·미 {r}", r == [[True, 55], [True, 62], [True, 69], [True, 76]])
            a = pg.evaluate("(()=>{const l=__g.IN.laneP(0,2),b=__g.IN.bowAt(3);return [l.x,l.y,b.x,b.y,b.dx,b.dy]})()"); T.multi("touchStart", [(5, a[0], a[1])]); T.multi("touchStart", [(5, a[0], a[1]), (1, a[2], a[3])])
            for i in range(1, 11): pg.wait_for_timeout(16); T.multi("touchMove", [(5, a[0], a[1]), (1, a[2] + a[4] * i * 5, a[3] + a[5] * i * 5)])
            x = pg.evaluate("[__g.P.on, __g.P.m]"); T.multi("touchEnd", []); ok(f"솔 줄을 짚고 미 줄을 그으면 미 줄이 울림(긋는 줄이 이김) {x}", x == [True, 76])
            F2 = pg.evaluate("(()=>{const a=__g.IN.bowAt(1),b=__g.IN.bowAt(2);return [(a.x+b.x)/2,(a.y+b.y)/2,a.dx,(a.dy+b.dy)/2]})()"); T.multi("touchStart", [(1, F2[0], F2[1])])
            for i in range(1, 11): pg.wait_for_timeout(16); T.multi("touchMove", [(1, F2[0] + F2[2] * i * 5, F2[1] + F2[3] * i * 5)])
            x = pg.evaluate("[__g.P.on, [__g.P.es, __g.P.s2].sort().join()]"); T.multi("touchEnd", []); ok(f"두 칸 경계를 그으면 두 줄이 함께 {x}", x == [True, "1,2"])
            nm3 = pg.evaluate("[0,1,2].map(v=>{__g.TU.NT.v=v;return __g.TU.lab(62)})"); pg.evaluate("__g.TU.NT.v=2"); ok(f"음 이름 세 가지 {nm3}", nm3 == ["레", "D4", "레(D4)"])
            pg.evaluate("__g.settings()"); pg.wait_for_timeout(300); T.tap("#snm [data-v='1']"); z = pg.evaluate("[__g.D.set.nm, __g.TU.NT.v]"); pg.evaluate("document.getElementById('modal').classList.remove('on'); delete __g.D.set.nm; __g.TU.NT.v=2"); ok(f"설정에서 음 이름을 G3 식으로 바꿈 {z}", z == [1, 1])
            pg.evaluate("__g.D.set.auto=1, __g.MO.free()"); pg.wait_for_timeout(500); xy = pg.evaluate("(p=>[p.x,p.y])(__g.IN.laneP(1,2))"); T.tch("touchStart", *xy); pg.wait_for_timeout(350); x = [pg.evaluate("[__g.P.on,__g.P.m]")]; T.tch("touchEnd"); pg.wait_for_timeout(250); xy = pg.evaluate("(p=>[p.x,p.y])(__g.IN.bowAt(3))"); T.tch("touchStart", *xy); pg.wait_for_timeout(350); x.append(pg.evaluate("[__g.P.on,__g.P.m]")); T.tch("touchEnd"); pg.evaluate("__g.D.set.auto=0, __g.MO.free()"); pg.wait_for_timeout(500)
            ok(f"설정 '활 알아서 켜기': 칸이나 부채꼴을 꾹 누르면 소리 {x}", x == [[True, 64], [True, 76]])
            T.tap("#fmet"); pg.wait_for_timeout(1600); k1 = pg.evaluate("__g.M.ticks"); T.tap("[data-f=up]"); T.tap("[data-f=up]")
            bpm = pg.evaluate("[__g.M.bpm, __g.D.set.free.bpm, document.getElementById('fbpm').firstChild.textContent]"); T.tap("#fmet"); pg.wait_for_timeout(250); k2 = pg.evaluate("__g.M.ticks"); pg.wait_for_timeout(1000); k3 = pg.evaluate("__g.M.ticks")
            ok(f"메트로놈: 켜면 1.6초에 {k1}번 똑딱(빠르기 80), 빠르기 두 번 올림 {bpm}, 끄면 멈춤 {k2}→{k3}", 2 <= k1 <= 4 and bpm[0] == 88 and bpm[1] == 88 and str(bpm[2]) == "88" and k3 == k2)
            pg.evaluate("__g.setInst('sax',1), __g.MO.free()"); pg.wait_for_timeout(1500); sx = pg.evaluate("[__g.M.m, !!document.querySelector('[data-f=pz]'), !!document.getElementById('fmet'), document.getElementById('keys').classList.contains('on')]")
            ok(f"색소폰 혼자 연주: 키·불기와 메트로놈·빠르기만(뜯기 단추 없음) {sx}", sx == ["free", False, True, True])
            pg.context.close()
            # 이어 하기: 배우기 4번째 걸음에서 나갔다가 다시 열기 → 같은 걸음
            pg, T = page(390, 844, "t=1&save&i=violin"); ctx = pg.context
            pg.evaluate("__g.MO.learn(3)"); pg.wait_for_timeout(600); pg.evaluate("window.lpBack()"); pg.wait_for_timeout(300)
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700)
            mb = pg.inner_text("#mbig"); T.tap("#mbig"); pg.wait_for_timeout(900)
            ok(f"다시 열면 '이어서 하기' ({mb.split(chr(10))[0]}) → 배우기 4번째 걸음 그대로 ({pg.evaluate('__g.M.m')} {pg.evaluate('__g.M.i')})", "이어서" in mb and pg.evaluate("__g.M.m") == "learn" and pg.evaluate("__g.M.i") == 3)
            # 노래 중간(박자대로 5번째 음)에 나갔다 다시 열기 → 그 마디부터
            pg.evaluate("__g.menu(), __g.MO.song('star','beat')"); pg.wait_for_timeout(6500)   # 손을 안 대도 박자대로는 음표가 지나간다
            at = pg.evaluate("JSON.stringify(__g.D.at)"); pg.evaluate("window.lpBack()"); pg.wait_for_timeout(200)
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700); T.tap("#mbig"); pg.wait_for_timeout(900)
            ok(f"노래 중간 저장 {at} → 다시 열면 그 노래 그 자리 근처부터 ({pg.evaluate('__g.M.m')} {pg.evaluate('__g.M.id')} {pg.evaluate('__g.M.i')})", pg.evaluate("__g.M.m") == "play" and pg.evaluate("__g.M.id") == "star" and pg.evaluate("__g.M.i") >= 1)
            pg.evaluate("__g.menu(), __g.MO.free()"); pg.wait_for_timeout(800); pg.evaluate("document.querySelector('[data-f=pz]').click(); document.querySelector('[data-f=up]').click()"); pg.wait_for_timeout(200); pg.evaluate("window.lpBack()"); pg.wait_for_timeout(200)
            pg.reload(); pg.wait_for_function("window.__ok", timeout=60000); pg.wait_for_timeout(700); mb = pg.inner_text("#mbig"); T.tap("#mbig"); pg.wait_for_timeout(1200)
            fr = pg.evaluate("[__g.M.m, __g.P.pz, __g.M.bpm]")
            ok(f"혼자 연주에서 나갔다 다시 열면 '이어서 하기'({mb.split(chr(10))[-1]}) → 혼자 연주, 뜯기·빠르기 그대로 {fr}", "혼자 연주" in mb and fr == ["free", 1, 84])
            ctx.close()
            pg, T = page(844, 390, "t=1&save", "localStorage.getItem('akgiX')||(localStorage.setItem('akgiX','1'),localStorage.setItem('akgiRoom','{망가진'))")
            ok("망가진 저장이어도 열림", pg.evaluate("__g.D && !!__g.D.learn") and pg.locator("#mbig").is_visible())
            pg.context.close()
        if "e" in part:   # 다섯 화면 크기: 글·단추가 서로 덮지 않고 화면 밖으로 나가지 않음
            OV = """(()=>{const vis=e=>{if(!e)return 0;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>2&&r.height>2&&cs.visibility!='hidden'&&cs.display!='none'&&+cs.opacity>0.05};
              const U=s=>{const L=[...document.querySelectorAll(s)].filter(vis);if(!L.length)return null;const a={left:1e9,top:1e9,right:-1e9,bottom:-1e9};for(const e of L){const r=e.getBoundingClientRect();a.left=Math.min(a.left,r.left);a.top=Math.min(a.top,r.top);a.right=Math.max(a.right,r.right);a.bottom=Math.max(a.bottom,r.bottom)}return a};
              const R={};for(const s of ['#top','#card','#staff','#tools .bt','#ear','#meter','#blow','#now']){const r=U(s);if(r)R[s]=r}
              if(document.getElementById('keys').classList.contains('on'))for(const e of document.querySelectorAll('#keys button'))if(vis(e)){const q=e.getBoundingClientRect();R['키 '+e.dataset.k]={left:q.left,top:q.top,right:q.right,bottom:q.bottom}}
              {const bx=document.querySelector('.qx');if(bx&&document.getElementById('menu').classList.contains('off')){const m=document.createElement('div');m.className='qx-mini on s';m.style.transition='none';m.innerHTML='<span><small>두 악기 모두 소리 내기</small><b>1 / 2</b></span>';bx.append(m);const q=m.getBoundingClientRect();m.remove();if(document.documentElement.classList.contains('bd')){const n=document.getElementById('nm').getBoundingClientRect();if(q.top<n.top-2||q.bottom>n.bottom+2||q.left<n.left-2||q.right>innerWidth-6)R['미션 알림이 제목 칸']={left:-9,top:-9,right:-5,bottom:-5}}else R['미션 알림']={left:q.left,top:q.top,right:q.right,bottom:q.bottom}}}
              const out=[],k=Object.keys(R);for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){if(k[i].startsWith('키 ')&&k[j].startsWith('키 '))continue;const a=R[k[i]],b=R[k[j]];if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)out.push(k[i]+'/'+k[j])}
              for(const s of k){const r=R[s];if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(s+' 밖')}
              const kb=[...document.querySelectorAll('#keys.on button')].filter(vis).map(e=>e.getBoundingClientRect());for(let i=0;i<kb.length;i++)for(let j=i+1;j<kb.length;j++){const a=kb[i],b=kb[j];if(Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)<(a.width+b.width)/2-1)out.push('키 겹침')}
              const ar=document.getElementById('ar');if(ar.classList.contains('on')){const a=ar.getBoundingClientRect();for(const s of ['#staff','#nm']){const e=document.querySelector(s);if(!vis(e))continue;const q=e.getBoundingClientRect();if(a.left<q.right-1&&a.right>q.left+1&&a.top<q.bottom-1&&a.bottom>q.top+1)out.push('손 이름표/'+s)}}
              const nm=document.getElementById('nm');if(!document.documentElement.classList.contains('bd')&&vis(nm)&&(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--qt'))||6)<nm.getBoundingClientRect().bottom)out.push('미션 띠/제목');
              const tl=document.getElementById('tools');if(vis(tl)&&tl.scrollWidth>tl.clientWidth+2)out.push('도구 줄 넘침');
              const sc=[...document.querySelectorAll('#card,#ear')].filter(vis).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id+' 가로 넘침');return out.concat(sc)})()"""
            for (w, h) in ((390, 844), (360, 640), (844, 390), (820, 1180), (1366, 768)):
                pg, T = page(w, h, "t=1&i=violin"); bad = []
                m0 = pg.evaluate("(()=>{const L=[...document.querySelectorAll('#menu button')].filter(b=>b.offsetParent);return L.filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight}).length})()")
                m0 and bad.append(f"첫 화면 단추 {m0}개 밖")
                for name, js in (("배우기", "__g.MO.learn(3)"), ("노래", "__g.MO.song('star','wait')"), ("구경", "__g.MO.peek('len')"), ("귀", "__g.MO.ear('str')"), ("조율", "__g.MO.ear('tune')"), ("혼자 연주", "__g.MO.free()"), ("뜯기", "document.querySelector('[data-f=pz]').click()"),
                                 ("색소폰 배우기", "__g.setInst('sax',1), __g.MO.learn(1)"), ("색소폰 노래", "__g.MO.song('star','wait')"), ("옥타브 구경", "__g.MO.peek('oct')"), ("이조", "__g.MO.ear('trans')"), ("색소폰 혼자 연주", "__g.MO.free()")):
                    pg.evaluate(js); pg.wait_for_timeout(900); o = pg.evaluate(OV)
                    o and bad.append(f"{name}: {o}")
                ok(f"{w}x{h} 열두 장면(손 이름표·미션 띠 자리 포함)에서 겹침·잘림 없음 {bad[:3]}", not bad)
                pg.context.close()
        if "h" in part:   # 색소폰 연주판: 음 칸을 누르면 바로 소리·미끄러지기·창 바꾸기·키+불기의 운지 보기·처음 단계 배우기와 첫 노래
            import math, random
            rnd = random.Random(1228)
            pg, T = page(390, 844, "t=1&i=sax")
            for nm_, js in (("배우기", "__g.MO.learn(0)"), ("노래", "__g.MO.song('star','wait')"), ("혼자 연주", "__g.MO.free()")):
                pg.evaluate(js); pg.wait_for_timeout(700); r = pg.evaluate("[__g.IN.sbOn(), document.getElementById('lane').classList.contains('on'), document.documentElement.classList.contains('sbd'), __g.IN.SXB.SB.tiles.length]")
                ok(f"색소폰 {nm_}: 연주판이 뜸(3D 대신 2D 판·음 칸 {r[3]}개) {r}", r[0] and r[1] and r[2] and r[3] >= 12)
            pg.evaluate("__g.D.set.play = 0, __g.MO.free()"); pg.wait_for_timeout(900)
            TL = "(m=>{const t=__g.IN.SXB.tileOf(m);return t?[t.x+t.w/2,t.y+t.h/2,t.w,t.h]:null})"
            q = pg.evaluate(TL + "(69)"); T.tch("touchStart", q[0], q[1]); pg.wait_for_timeout(450)
            r = pg.evaluate("[__g.P.on, __g.P.m, __g.IN.tileNow(), [...document.querySelectorAll('#keys button.dn')].map(b=>b.dataset.k).sort().join('+'), !!document.getElementById('blow').offsetParent]")
            q2 = pg.evaluate(TL + "(71)")
            for i in range(1, 9): T.tch("touchMove", q[0] + (q2[0] - q[0]) * i / 8, q[1] + (q2[1] - q[1]) * i / 8); pg.wait_for_timeout(30)
            pg.wait_for_timeout(250); r2 = pg.evaluate("[__g.P.on, __g.P.m, __g.P.onset]"); T.tch("touchEnd"); pg.wait_for_timeout(150); r3 = pg.evaluate("__g.P.on")
            ok(f"누르면 바로 소리: '라' 칸을 누르는 동안 라(키 1·2 눌림, 불기 단추 없음) {r}, 미끄러져 '시' {r2[:2]}, 떼면 멎음 {r3}", r[0] and r[1] == 69 and r[3] == "a2+b1" and not r[4] and r2[0] and r2[1] == 71 and not r3)
            q = pg.evaluate(TL + "(67)"); T.tch("touchStart", q[0], q[1]); pg.wait_for_timeout(60); T.tch("touchEnd"); pg.wait_for_timeout(250); r = pg.evaluate("[__g.P.on, __g.P.m]"); pg.wait_for_timeout(700); r2 = pg.evaluate("__g.P.on")
            ok(f"칸을 톡 치면 한 음 길이만큼 이어 붊 {r} → 끝 {r2}", r[0] and r[1] == 67 and not r2)
            o0 = pg.evaluate("__g.P.onset")
            for _ in range(3): q = pg.evaluate(TL + "(71)"); T.tch("touchStart", q[0], q[1]); pg.wait_for_timeout(80); T.tch("touchEnd"); pg.wait_for_timeout(110)
            ok(f"같은 칸을 세 번 톡 = 소리 시작 세 번(혀로 끊기) {pg.evaluate('__g.P.onset') - o0}", pg.evaluate("__g.P.onset") - o0 >= 3)
            tg = pg.evaluate("(()=>{const t=__g.IN.SXB.SB.tog[1];return [t.x+t.w/2,t.y+t.h/2]})()"); T.tapxy(*tg); pg.wait_for_timeout(300)
            r = pg.evaluate("[__g.IN.SXB.SB.win, __g.IN.SXB.SB.tiles.map(t=>t.m)]"); q = pg.evaluate(TL + "(79)"); T.tch("touchStart", q[0], q[1]); pg.wait_for_timeout(400); r2 = pg.evaluate("[__g.P.m, document.querySelector('#keys [data-k=o]').classList.contains('dn')]"); T.tch("touchEnd"); pg.wait_for_timeout(700)
            ok(f"'높은 음'을 누르면 높은 도~더 높은 도 칸 {r[1][:8]}, '높은 솔' = 옥타브 키까지 {r2}", r[0] == 72 and 84 in r[1] and r2 == [79, True])
            pg.context.close()
            for (w, h) in ((390, 844), (844, 390), (820, 1180), (360, 640)):
                pg, T = page(w, h, "t=1&i=sax"); pg.evaluate("__g.D.set.play = 0, __g.MO.free()"); pg.wait_for_timeout(900); good = n = 0; bad = []
                for win in (60, 72):
                    pg.evaluate(f"__g.IN.SXB.setWin({win})"); pg.wait_for_timeout(200); TS = pg.evaluate("__g.IN.SXB.SB.tiles.map(t=>[t.m,t.x,t.y,t.w,t.h])")
                    for trial in range(18):
                        m, x, y, tw, th = TS[rnd.randrange(len(TS))]; rr_ = min(24, min(tw, th) / 2 - 4); a = rnd.random() * 2 * math.pi; d = rr_ * math.sqrt(rnd.random())
                        T.tch("touchStart", x + tw / 2 + d * math.cos(a), y + th / 2 + d * math.sin(a)); pg.wait_for_timeout(260); got = pg.evaluate("[__g.P.on, __g.P.m]"); T.tch("touchEnd"); pg.wait_for_timeout(700); n += 1
                        if got[0] and got[1] == m: good += 1
                        else: bad.append(f"{m}→{got}")
                sz = pg.evaluate("(()=>{const T=__g.IN.SXB.SB.tiles;return [Math.min(...T.filter(t=>!t.acc).map(t=>Math.min(t.w,t.h))),Math.min(...T.filter(t=>t.acc).map(t=>Math.min(t.w,t.h)))]})()")
                ok(f"색소폰 음 칸 {w}x{h}: 바른 음 칸 {sz[0]}px·반음 칸 {sz[1]}px, 손가락(가운데에서 24px 안)으로 눌러 {good}/{n} 맞음 {bad[:3]}", good * 100 / n >= 95)
                pg.context.close()
            pg, T = page(390, 844, "t=1&i=sax"); pg.evaluate("__g.D.set.play = 1, __g.D.lv = 1, __g.MO.free()"); pg.wait_for_timeout(900)
            q = pg.evaluate(TL + "(65)"); T.tapxy(q[0], q[1]); pg.wait_for_timeout(200)
            r = pg.evaluate("[__g.P.on, [...document.querySelectorAll('#keys button.want')].map(b=>b.dataset.k).sort().join('+'), !!document.getElementById('blow').offsetParent]")
            ok(f"키+불기: 음 칸을 누르면 소리 없이 잡을 키만 보여 줌(파 = 1·2·3·오른손 1) {r}", not r[0] and r[1] == "a2+b1+f4+g3" and r[2])
            pg.context.close()
            pg, T = page(390, 844, "t=1&i=sax"); pg.evaluate("__g.D.lv = 0, __g.D.set.play = null"); t0 = time.time(); nl = pg.evaluate("__g.MO.nLearn('sax')")
            pg.evaluate("__g.MO.learn(0)"); n = T.follow(f"__g.D.learn.sax >= {nl} || document.getElementById('modal').classList.contains('on')", limit=60 + 8 * nl, gap=500)
            st = pg.evaluate("[__g.D.learn.sax, __g.P.touch]")
            ok(f"처음 단계(누르면 바로 소리) 색소폰 배우기 {nl}걸음을 손 그림 자리만 {n}번 톡으로 끝 {st}, {time.time() - t0:.0f}초", n > 0 and st[0] == nl and st[1] == 1)
            pg.evaluate("document.getElementById('modal').classList.remove('on'), __g.MO.song('star','beat')"); pg.wait_for_timeout(300); t0 = time.time()
            while time.time() - t0 < 60 and not pg.evaluate(MODAL):
                st_ = pg.evaluate("(()=>{const M=__g.M,n=M.ns&&M.ns[M.i];return n?{c:M.vt,t:n.t,i:M.i}:null})()")
                if st_ and st_["c"] >= st_["t"] - .1:
                    t = pg.evaluate("__g.at()")
                    if t: T.tapxy(t["x"], t["y"], hold=120)
                pg.wait_for_timeout(25)
            bs = pg.evaluate("__g.D.best['sax:star:beat']") or 0; ok(f"색소폰 '작은 별' 박자대로: 다가오는 고리에 맞춰 음 칸을 눌러 끝까지, 별 {bs}", bs >= 1)
            pg.context.close()
            pg, T = page(390, 844, "t=1&i=sax"); pg.evaluate("__g.D.set.s3d = 1, __g.MO.free()"); pg.wait_for_timeout(900)
            r = pg.evaluate("[__g.IN.sbOn(), document.getElementById('lane').classList.contains('on'), __g.P.touch, !!document.getElementById('blow').offsetParent]")
            ok(f"설정 '3D 색소폰 화면'이면 예전 3D 방·키+불기 {r}", r == [False, False, 0, True])
            pg.context.close()
        if "g" in part:   # 마이크로 줄 맞추기: 마이크 대신 톱니파(배음이 많은 줄 소리 비슷)를 넣어 높이·센트·맞춤을 본다
            FK = """navigator.mediaDevices.getUserMedia = async () => { if (window.__deny) { const e = new Error('no'); e.name = 'NotAllowedError'; throw e; }
              const ac = new AudioContext(), o = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); o.type = 'sawtooth'; o.frequency.value = window.__hz || 446; g.gain.value = .3; o.connect(g).connect(d); o.start(); window.__fk = o; return window.__ms = d.stream; };"""
            pg, T = page(390, 844, "t=1&i=violin", init=FK)
            pg.evaluate("__g.MO.ear('mic')"); pg.wait_for_timeout(1800)
            r = pg.evaluate("[document.getElementById('mnm').textContent, __g.P.cents, document.getElementById('mc').textContent]")
            ok(f"마이크 줄 맞추기: 446Hz(라 줄 +23.5센트)를 듣고 {r}", r[0] == "라 줄" and abs(r[1] - 23.45) < 3 and "높아요" in r[2])
            got = []
            for hz_, m_ in ((196.0 * 2 ** (10 / 1200), 55), (293.665 * 2 ** (-14 / 1200), 62), (659.255 * 2 ** (6 / 1200), 76)):
                pg.evaluate(f"__fk.frequency.value = {hz_}"); pg.wait_for_timeout(1200); got.append(round(pg.evaluate("__g.P.cents"), 1))
            ok(f"마이크 줄 맞추기: 솔 +10·레 -14·미 +6센트를 2센트 안으로 잼 {got}", abs(got[0] - 10) < 2 and abs(got[1] + 14) < 2 and abs(got[2] - 6) < 2)
            for hz_ in (440.4, 196.1, 293.7, 659.1):
                pg.evaluate(f"__fk.frequency.value = {hz_}"); pg.wait_for_timeout(2200)
            st = pg.evaluate("[Object.keys(__g.M.done||{}).sort().join(','), [...document.querySelectorAll('#ear .mst button.y')].length, document.getElementById('modal').classList.contains('on') ? document.querySelector('#modal h2').textContent : '', __g.Q.done('tune')]")
            ok(f"네 줄을 5센트 안에서 1초씩 → 줄마다 맞춤 표시·끝 창·미션 {st}", st[0] == "55,62,69,76" and st[1] == 4 and "네 줄" in st[2] and st[3])
            pg.context.close()
            pg, T = page(390, 844, "t=1&i=violin", init="window.__deny = 1;" + FK)
            pg.evaluate("__g.MO.ear('mic')"); pg.wait_for_timeout(900)
            ok(f"마이크를 허락하지 않으면 까닭과 할 일을 알려 줌 ({pg.inner_text('#mtx')[:40]}…)", "허락하지 않음" in pg.inner_text("#mtx") and pg.evaluate("!!document.getElementById('mfork')"))
            pg.context.close()
            pg, T = page(390, 844, "t=1&i=sax", init="window.__hz = 440;" + FK)
            pg.evaluate("__g.MO.ear('mic')"); pg.wait_for_timeout(2600)
            r = pg.evaluate("[document.getElementById('mnm').textContent, Math.round(__g.P.cents), Object.keys(__g.M.done||{}).join(',')]")
            ok(f"색소폰 마이크: 실제 라(440Hz) → 알토 악보 이름·0센트·맞춤 {r}", r[1] == 0 and r[2] == "69" and r[0] != "—")
            pg.evaluate("__g.back()"); pg.wait_for_timeout(300); ok("처음 화면으로 나오면 마이크가 꺼짐", pg.evaluate("__ms.getTracks().every(t=>t.readyState=='ended')"))
            pg.evaluate("__g.MO.ear('mic')"); pg.wait_for_timeout(900); pg.evaluate("__g.MO.sleep(true)"); z = pg.evaluate("__ms.getTracks().every(t=>t.readyState=='ended')"); pg.evaluate("__g.MO.sleep(false)"); pg.wait_for_timeout(1500)
            ok("화면이 가려지면 마이크가 꺼지고, 돌아오면 다시 켜짐", z and pg.evaluate("__ms.getTracks().every(t=>t.readyState=='live')"))
            # 운지 퀴즈: 키를 모두 잡으면 맞음, 막히면 노란 테
            pg.evaluate("__g.D.lv=1;__g.menu();__g.MO.ear('fing')"); pg.wait_for_timeout(700)
            for q in range(10):
                if q == 3: pg.evaluate("document.getElementById('fsee').click()"); pg.wait_for_timeout(200); hint = pg.evaluate("document.querySelectorAll('#keys button.want').length")
                pg.evaluate("(async()=>{const T=__g.TU;__g.P.keys=Object.fromEntries(T.sFing(__g.M.cur).map(x=>[x,1]))})()"); pg.wait_for_function("__g.M.lock==1", timeout=9000) if q != 5 else None
                if q == 5: pg.evaluate("__g.P.keys={d6:1}"); pg.wait_for_timeout(700); bad = pg.evaluate("__g.M.lock"); pg.evaluate("__g.P.keys=Object.fromEntries(__g.TU.sFing(__g.M.cur).map(x=>[x,1]))"); pg.wait_for_function("__g.M.lock==1", timeout=9000)
                pg.wait_for_function("__g.M.lock!=1||document.querySelector('#modal.on')", timeout=9000)
            t = pg.inner_text("#modal"); ok(f"운지 퀴즈 열 문제: 도움 받은 하나를 빼고 아홉 ({t[:40]!r}), 노란 테 {hint}개", "9개는" in t and hint > 0 and not bad)
            pg.context.close()
        SZ = os.environ.get("SIZE")   # f 를 화면 크기 하나씩 나눠 함께 돌릴 때
        if "f" in part:   # 손가락 두께: 지름 60px 손가락이 자리 가운데에서 24px 안 아무 데나 닿아도 맞는 음이 나는가(어른 단계, 자동 맞춤 없음)
            import math, random
            rnd = random.Random(1227)
            def jit(x, y): a = rnd.random() * 2 * math.pi; r = 24 * math.sqrt(rnd.random()); return x + r * math.cos(a), y + r * math.sin(a)
            for (w, h) in [z for i, z in enumerate(((390, 844), (844, 390), (820, 1180), (340, 693), (776, 254), (360, 640))) if SZ is None or str(i) in SZ]:
                pg, T = page(w, h, "t=1&i=violin")
                pg.evaluate("__g.D.lv = 2, __g.MO.free()"); pg.wait_for_timeout(900)
                L = pg.evaluate("(()=>{const L=__g.IN.VL,P=[];for(let s=0;s<4;s++)for(let k=1;k<8;k++){const q=__g.IN.laneP(s,k);P.push([s,k,q.x,q.y])}return {LW:L.LW,S:L.S,P,B:[0,1,2,3].map(s=>__g.IN.bowAt(s))}})()")
                spot = {(s_, k_): (x, y) for s_, k_, x, y in L["P"]}; good = n = 0; bad = []; mg = min(24, L["LW"] * .5 - 1, L["S"] * .5 - 1); R0 = 24 * 24
                def jit2(x, y, r_): a = rnd.random() * 2 * math.pi; r = r_ * math.sqrt(rnd.random()); return x + r * math.cos(a), y + r * math.sin(a)
                vw = min(math.hypot(L["B"][i]["x"] - L["B"][i + 1]["x"], L["B"][i]["y"] - L["B"][i + 1]["y"]) for i in range(3))   # 부채꼴 칸 너비(긋는 자리에서)
                for trial in range(36):
                    s_ = rnd.randrange(4); ks = sorted(rnd.sample(range(1, 8), [1, 1, 2, 3][trial % 4])) if trial % 9 else []
                    fp = [(10 + j, *jit2(*spot[(s_, k_)], mg)) for j, k_ in enumerate(ks)]
                    dr = 1 if trial % 2 == 0 else -1; q = L["B"][s_]; ux, uy = q["dx"], q["dy"]; o_ = (rnd.random() - .5) * vw * .7; st_ = 5; bx, by = q["x"] - ux * dr * 30 - uy * o_, q["y"] - uy * dr * 30 + ux * o_   # 부채꼴 칸의 가운데 70% 안 아무 데서나
                    if fp: T.multi("touchStart", fp); pg.wait_for_timeout(40)
                    T.multi("touchStart", fp + [(1, bx, by)])
                    for i in range(1, 13):   # 활은 계속 긋는 중에 소리를 본다(멈추면 소리도 멎는 게 맞다)
                        pg.wait_for_timeout(16); T.multi("touchMove", fp + [(1, bx + dr * i * st_ * ux, by + dr * i * st_ * uy)])
                        if i == 9: got = pg.evaluate("[__g.P.on, __g.P.m]")
                    want_ = [55, 62, 69, 76][s_] + (ks[-1] if ks else 0)
                    T.multi("touchEnd", []); pg.wait_for_timeout(90); n += 1
                    if got[0] and got[1] == want_: good += 1
                    else: bad.append(f"{['솔','레','라','미'][s_]}줄{ks}→{got}")
                pc = good * 100 / n; small = False
                ok(f"바이올린 {w}x{h}: 칸 {L['LW']:.0f} x {L['S']:.0f}px(빗나감 {mg:.0f}px까지), 부채꼴 칸 너비 {vw:.0f}px, 손가락 1~3개를 함께 대고 활을 그어 {good}/{n} 맞음({pc:.0f}%){' — 작은 폰은 길이가 좁아 기록만' if small else ''} {bad[:3]}", pc >= 95 or small)
                pg.context.close()
                pg, T = page(w, h, "t=1&i=sax")
                pg.evaluate("__g.D.lv = 2, __g.MO.free()"); pg.wait_for_timeout(1200)
                K = pg.evaluate("(()=>{const o={};for(const k in __g.IN.KP)o[k]=__g.IN.KP[k];return o})()"); good = n = 0; bad = []; mk = 0
                notes = [m for m in range(60, 86) if m not in (61, 73, 85)]
                for trial in range(36):
                    m = notes[rnd.randrange(len(notes))]; f = pg.evaluate(f"__g.TU.sFing({m})"); mk = max(mk, len(f))
                    pts = [(10 + j, *jit2(K[k][0], K[k][1], min(24, K[k][2] * .5 - 2))) for j, k in enumerate(f)] + [(1, *jit(K["blow"][0], K["blow"][1]))]
                    T.multi("touchStart", pts); pg.wait_for_timeout(380); got = pg.evaluate("[__g.P.on, __g.P.m, Object.keys(__g.P.keys).filter(k=>__g.P.keys[k]).sort().join('+')]")
                    T.multi("touchEnd", []); pg.wait_for_timeout(120); n += 1
                    if got[0] and got[1] == m: good += 1
                    else: bad.append(f"{m}:{'+'.join(f)}→{got}")
                pc = good * 100 / n; ks = sorted({K[k][2] for k in K if k != "blow"})
                ok(f"색소폰 {w}x{h}: 키 {ks[0]:.0f}~{ks[-1]:.0f}px, 키 최대 {mk}개+불기를 한꺼번에 눌러 {good}/{n} 맞음({pc:.0f}%) {bad[:3]}", pc >= 95)
                pg.context.close()
        ok("스크립트 오류 없음 " + "; ".join(errs[:3]), not errs); b.close()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL"); return 1 if fails else 0

if __name__ == "__main__": sys.exit(main())
