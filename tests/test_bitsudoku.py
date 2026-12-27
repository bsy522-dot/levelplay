"""빛줄기 스도쿠 — 예순 판을 파이썬 쪽 셈으로 다시 풀어 답이 하나인지, 새 기술이 정말 나오는지, 도움 세 단계가 모두 맞는지, 가리키는 데만 눌러 끝까지,
손가락이 빗나가도 맞는지, 놓기·되돌리기·연필·지우기, 하던 자리부터, 망가진 저장, 미션·선물, 연습 판이 화면을 멈추지 않는지, 화면 크기를 본다.
실행: python tests/test_bitsudoku.py [주소]   주소를 주면 공개판을 본다 (playwright 필요). PART=a|b|c|d|e|f|g 로 나눠 돌린다"""
import functools, http.server, json, math, os, random, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEW = {1: "hbox", 2: "hbox", 3: "hline", 4: "hline", 5: "naked", 6: "point", 7: "pair", 8: "xwing", 9: "hline"}
LIMIT = {1: 1, 2: 1, 3: 2, 4: 1, 5: 2, 6: 3, 7: 4, 8: 5, 9: 2}


def answers(g, n, box, cap=2):
    """게임 코드를 보지 않고 따로 푼다: 답을 cap 개까지 모은다"""
    bh, bw = {4: (2, 2), 6: (2, 3), 9: (3, 3)}[n]; peers = []
    for i in range(n * n):
        r, c = divmod(i, n); peers.append({j for j in range(n * n) if j != i and (j // n == r or j % n == c or box and (j // n // bh, j % n // bw) == (r // bh, c // bw))})
    v, out = [0 if x == "." else int(x) for x in g], []
    def rec():
        best, opt = None, None
        for i, x in enumerate(v):
            if x: continue
            o = [d for d in range(1, n + 1) if all(v[p] != d for p in peers[i])]
            if best is None or len(o) < len(opt): best, opt = i, o
            if len(opt) < 2: break
        if best is None: out.append(v[:]); return
        for d in opt:
            v[best] = d; rec(); v[best] = 0
            if len(out) >= cap: return
    rec(); return out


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
    fails, part = [], os.environ.get("PART") or "a b c d e f g"
    def ok(name, v): print("통과" if v else "FAIL", name, flush=True); v or fails.append(name)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def page(w=390, h=844, q="?t&m=1", raw=None, ctx=None, touch=True):
            c = ctx or b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); p = c.new_page(); p.errs = []
            p.on("pageerror", lambda e: p.errs.append(str(e)[:200])); p.on("response", lambda r: p.errs.append("없는 파일 " + r.url[-60:]) if r.status > 399 and "favicon" not in r.url else None); p.on("request", lambda r: p.errs.append("바깥 주소 " + r.url[:80]) if not r.url.startswith((base, "data:", "blob:")) else None)
            if raw is not None: p.add_init_script('localStorage.getItem("bitsdk1")||localStorage.setItem("bitsdk1",%s)' % json.dumps(raw))
            p.goto(base + "games/bitsudoku/index.html" + q); p.wait_for_function("()=>window.K", timeout=60000); p.wait_for_timeout(300); return c, p
        def tap(p, q, ms=150, n=0):
            r = p.evaluate("([q,n])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)[n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [q, n])
            if not r: print("   없음", q); return False
            p.touchscreen.tap(*r); p.wait_for_timeout(ms); return True
        def start(p, i): p.evaluate("i=>K.open(i,1)", i); p.wait_for_timeout(150); p.evaluate("()=>{const b=document.querySelector('#modal.on .go');b&&b.click()}"); p.wait_for_timeout(60)
        def play(p, i, cap=900, ms=35):
            """가리키는 데만 눌러 끝까지. 막히면 도움 단추를 가리키므로 도움도 함께 시험된다"""
            start(p, i)
            for k in range(cap):
                a = p.evaluate("()=>K.G.won?{end:1}:K.at()")
                if not a: return "멈춤"
                if a.get("end"): p.wait_for_function("()=>document.querySelector('#modal.on .res')", timeout=9000); return k
                p.touchscreen.tap(a["x"], a["y"]); p.wait_for_timeout(ms)
            return "안 끝남"
        if "a" in part:
            c, p = page(); L = p.evaluate("""()=>K.LIST.map(l=>{const sh=K.X.shape(l.n,l.box===false?0:undefined),g=K.X.parse(l.g),r=K.X.solve(sh,g,{log:1});return {id:l.id,c:l.c,n:l.n,box:l.box!==false,g:l.g,ok:r.ok,used:r.used,lv:Math.max(...Object.keys(r.used).map(k=>K.TK[k].lv)),open:K.X.opens(sh,g),sol:r.b.v,txt:r.L.every(s=>s.t.length===3&&s.t.every(t=>t&&t.length>6&&t.length<62&&!/undefined|NaN|null/.test(t))&&s.see.length&&s.key.length&&(s.put||s.el.length))}})""")
            ok(f"판이 예순 개 {len(L)}", len(L) == 60 and len({l["g"] for l in L}) == 60); A = {l["id"]: answers(l["g"], l["n"], l["box"]) for l in L}
            ok("예순 판 모두 답이 하나이고 게임이 푼 답과 같다", all(len(A[l["id"]]) == 1 and A[l["id"]][0] == l["sol"] for l in L))
            bad = [l["id"] for l in L if not l["ok"] or l["lv"] > LIMIT[l["c"]]]; ok(f"장마다 그 장까지 배운 기술로만 풀린다 {bad}", not bad)
            ok("장마다 새 기술이 나온다", all(any(NEW[c] in l["used"] for l in L if l["c"] == c) for c in NEW)); ok("첫 판에서 새 기술은 한 번", all(next(l for l in L if l["id"] == i)["used"].get(k) == 1 for i, k in (("3-1", "hline"), ("5-1", "naked"), ("6-1", "point"), ("7-1", "pair"), ("8-1", "xwing"), ("8-3", "xywing"))))
            ok("주어진 숫자가 마주 보고 놓였다", all(all((l["g"][i] == ".") == (l["g"][-1 - i] == ".") for i in range(len(l["g"]))) for l in L)); bad = [(l["id"], l["open"]) for l in L if l["open"] < 2]; ok(f"첫 수가 두 칸 이상 {bad}", not bad); ok("걸음마다 도움 글이 셋", all(l["txt"] for l in L))
            # 도움만 눌러 예순 판 끝까지: 세 단계가 지나가고 넷째에 놓인다
            r = p.evaluate("""async()=>{const o=[];for(const l of K.LIST){K.open(l.id,1);document.querySelector('#modal.on .go')?.click();let n=0;while(!K.G.won&&n++<2000){K.help();const h=K.G.hint,e=document.getElementById('say').firstElementChild;if(h&&!h.lit.size||e&&e.offsetHeight>document.getElementById('say').clientHeight+1){o.push(l.id+' '+e.textContent);break}}if(!K.G.won)o.push(l.id+' 안 끝남 '+n);if(K.G.P.v.some((v,i)=>v!==K.G.sol[i]))o.push(l.id+' 틀린 답')}return o}""")
            ok(f"도움만 눌러도 예순 판이 끝나고 글이 띠 안에 든다 {r[:4]}", not r); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "b" in part:
            c, p = page(); R = {i: play(p, i) for i in ["1-1", "1-5", "1-8", "2-3", "2-6", "3-1", "3-6", "4-1", "5-1", "6-1", "7-3", "8-3", "9-1", "9-2"]}; print("  누른 횟수", R); ok("가리키는 데만 눌러 열네 판 끝까지", all(isinstance(v, int) for v in R.values())); R = [play(p, i, 500, m) for i, m in (("7-3", 0), ("7-3", 60), ("7-3", 120), ("4-3", 60))]; ok(f"돋보기가 커지는 동안 눌러도 안 엇나간다 {R}", all(isinstance(v, int) for v in R)); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "c" in part:
            rnd = random.Random(4)
            for w, h, lv, need in ((390, 844, "1-1", .95), (390, 844, "2-1", .95), (360, 640, "2-1", .95), (390, 844, "4-1", .95), (360, 640, "4-1", .95), (820, 1180, "4-1", .95)):
                c, p = page(w, h); start(p, lv); n = p.evaluate("()=>K.G.L.n"); zoom = n == 9 and w < 600; pts = []
                for _ in range(1000 if not zoom else 500): a, r = rnd.random() * 6.283, 24 * math.sqrt(rnd.random()); pts.append([rnd.randrange(n * n), math.cos(a) * r, math.sin(a) * r])
                if zoom:
                    hit = p.evaluate("""P=>P.filter(([i,x,y])=>{const a=K.bv.at(i);const b=K.bv.hit(a.cx+x,a.cy+y);return b>=0&&K.G.sh.boxOf[b]===K.G.sh.boxOf[i]}).length/P.length""", [[r * 9 + q, x, y] for (_, x, y) in pts for r, q in [(rnd.randrange(3) * 3 + 1, rnd.randrange(3) * 3 + 1)]])
                    tap(p, "#dock button"); a = p.evaluate("()=>{const a=K.bv.at(40),r=cv.getBoundingClientRect();return [r.x+a.cx,r.y+a.cy]}"); p.touchscreen.tap(*a); p.wait_for_timeout(250); big = p.evaluate("()=>K.G.box"); h2 = p.evaluate("P=>P.filter(([i,x,y])=>{const j=K.mv.g.map[i%9],a=K.mv.at(j);return K.mv.hit(a.cx+x,a.cy+y)===j}).length/P.length", pts); ok(f"{w}×{h} {lv} 24px 빗나가도 상자 {hit:.3f} · 돋보기 칸 {h2:.3f}", big == 4 and hit >= need and h2 >= need)
                else: hit = p.evaluate("P=>P.filter(([i,x,y])=>{const a=K.bv.at(i);return K.bv.hit(a.cx+x,a.cy+y)===i}).length/P.length", pts); ok(f"{w}×{h} {lv} 24px 빗나가도 맞는 칸 {hit:.3f}", hit >= need)
                c.close()
        if "d" in part:
            c, p = page(q="?m=1"); start(p, "1-3"); v0 = p.evaluate("()=>K.G.P.v.filter(Boolean).length")
            r = p.evaluate("()=>{const G=K.G,i=G.giv.findIndex(g=>!g),p=G.sh.peers[i].find(j=>G.P.v[j]),d=G.P.v[p];K.put(i,d);return [G.P.v[i],document.getElementById('say').textContent]}"); ok(f"1장: 겹치면 튕겨 나온다 {r}", r[0] == 0 and "벌써" in r[1])
            for _ in range(4): a = p.evaluate("()=>K.at()"); p.touchscreen.tap(a["x"], a["y"]); p.wait_for_timeout(120)
            n1 = p.evaluate("()=>K.G.P.v.filter(Boolean).length"); tap(p, "#tool [data-t=undo]"); n2 = p.evaluate("()=>K.G.P.v.filter(Boolean).length"); ok(f"놓기와 되돌리기 {v0}→{n1}→{n2}", n1 == v0 + 2 and n2 == n1 - 1)
            start(p, "5-1"); i = p.evaluate("()=>K.G.sol.findIndex((s,i)=>!K.G.P.v[i]&&K.bits(K.G.b.c[i])===2)"); d = p.evaluate("i=>K.X.digits(K.G.b.c[i])", i); p.evaluate("([i,a,b])=>{K.mark(i,a);K.mark(i,b)}", [i, *d]); m = p.evaluate("i=>K.G.P.p[i]", i); ok("연필로 둘을 적는다", m == sum(1 << x - 1 for x in d))
            good = p.evaluate("i=>K.G.sol[i]", i); wrong = [x for x in d if x != good][0]; p.evaluate("([i,d])=>K.put(i,d)", [i, wrong]); r = p.evaluate("()=>{K.help();const a=K.G.hint.wr;K.help();K.help();const n=K.G.wrong.length;K.help();return [a,n,K.G.wrong.length]}"); ok(f"5장: 잘못 놓은 것은 도움이 찾아 치운다 {r}", r == ["v", 1, 0])
            p.evaluate("([i,d])=>K.put(i,d)", [i, good]); st = p.evaluate("()=>[K.G.P.v.join(''),K.G.P.un.length]"); p.wait_for_timeout(400); p.goto(base + "games/bitsudoku/index.html?go=1"); p.wait_for_function("()=>window.K&&K.G", timeout=60000); ok("새로 열어도(?go) 하던 판이 그대로", p.evaluate("()=>[K.G.L.id,[K.G.P.v.join(''),K.G.P.un.length]]") == ["5-1", st])
            tap(p, "#bk", 700); ok("첫 화면 큰 단추가 이어서 풀기", "이어서" in p.inner_text("#big")); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
            for raw in ("{", "null", "[]", '{"v":1,"prog":{"4-1":{"v":[1,2],"p":0}},"cur":"9-9","d":3}', '{"v":1,"mode":1,"cur":"4-1","last":"4-1","prog":{"4-1":{"v":[1],"p":[],"ban":[],"un":[1]},"p:one":7},"pr":{"one":5}}'):
                c, p = page(q="?go=1", raw=raw); p.evaluate("()=>K.open('4-1')"); p.wait_for_timeout(200); ok(f"망가진 저장에도 열린다 {raw[:34]} {p.errs[:2]}", not p.errs and p.evaluate("()=>K.G.P.v.length===81")); c.close()
            c, p = page(); start(p, "2-1"); i = p.evaluate("()=>K.G.st.put[0]"); d = p.evaluate("()=>K.G.st.put[1]"); p.evaluate("([i,d])=>K.put(i,d)", [i, d]); p.wait_for_timeout(300); a = p.evaluate("i=>{const a=K.bv.at(i),r=cv.getBoundingClientRect();return [r.x+a.cx,r.y+a.cy]}", i); p.touchscreen.tap(*a); p.wait_for_timeout(90); p.touchscreen.tap(*a); p.wait_for_timeout(150); ok("내 패를 두 번 톡 치면 지워진다", p.evaluate("i=>K.G.P.v[i]", i) == 0)
            start(p, "4-1"); tap(p, "#dock button"); r = p.evaluate("()=>{const i=K.G.P.v.findIndex((v,i)=>!v&&K.G.b.c[i]&1);return i}"); a = p.evaluate("i=>{const a=K.bv.at(i),r=cv.getBoundingClientRect();return [r.x+a.cx,r.y+a.cy]}", r); p.touchscreen.tap(*a); p.wait_for_timeout(250); a = p.evaluate("i=>{const a=K.mv.at(i),r=mc.getBoundingClientRect();return [r.x+a.cx,r.y+a.cy]}", r); p.mouse.move(*a); p.mouse.down(); p.wait_for_timeout(560); p.mouse.up(); p.wait_for_timeout(100); ok("돋보기에서 꾹 누르면 연필", p.evaluate("i=>[K.G.P.v[i],K.G.P.p[i]]", r) == [0, 1]); a = p.evaluate("()=>{const r=document.getElementById('bw').getBoundingClientRect(),[L,T,z]=K.G.mr,o=a=>a>K.G.g.S-z-a?a/2:(a+z+K.G.g.S)/2;return [r.x+o(L),r.y+o(T)]}"); p.touchscreen.tap(*a); p.wait_for_timeout(100); ok("돋보기 바깥을 누르면 닫힌다", p.evaluate("()=>K.G.box==null&&K.G.P.p[%d]===1" % r)); c.close()
        if "e" in part:
            c, p = page(q="?t"); tap(p, "#big", 300); tap(p, "#modal .bt", 500, 0); t = time.time(); n = 0
            while time.time() - t < 70 and not p.evaluate("()=>K.G&&K.G.won"):
                a = p.evaluate("()=>{const h=document.getElementById('hand');if(!h.classList.contains('on'))return null;const m=h.style.transform.match(/([\\d.]+)px, ?([\\d.]+)px/);return [+m[1],+m[2]]}")
                if a: p.touchscreen.tap(*a); n += 1
                p.wait_for_timeout(120)
            ok(f"첫 판: 손 그림만 따라 {time.time() - t:.0f}초, {n}번", p.evaluate("()=>K.G.won===1") and time.time() - t < 62); c.close()
            c, p = page(); r = p.evaluate("""async()=>{const fin=id=>{K.open(id,1);document.querySelector('#modal.on .go')?.click();let n=0;while(!K.G.won&&n++<900){const s=K.G.st;if(!s)break;if(s.put)K.put(...s.put);else for(let i=0;i<4;i++)K.help()}};const D=()=>['solo','line','nine','ten','pen','one','pair','xw','xy','last','fair'].filter(i=>K.Q.done(i)).join(' ');fin('1-4');const a=D();fin('3-1');fin('4-1');const b=D();fin('9-1');return [a,b,D(),K.Q.has(0),K.SV.set]}"""); print("  미션", r); ok("한 판·줄·첫 9×9 를 깨면 첫 장과 벚나무 숫자패", "solo" in r[0] and "line" in r[1] and "nine" in r[1] and r[3] and r[4] == 1 and "fair" in r[2])
            r = p.evaluate("""()=>{const o={};for(const [id,k,m] of [['7-1','pair','pair'],['8-1','xwing','xw'],['8-3','xywing','xy']]){K.open(id,1);document.querySelector('#modal.on .go')?.click();for(let n=0;n<300&&!K.G.won;n++){const s=K.G.st;if(s.put){K.put(...s.put);continue}if(s.k!==k){for(let i=0;i<4;i++)K.help();continue}/* 스스로: 지운 뒤 보이는 칸에 바로 놓는다 */const b=Object.assign(Object.create(Object.getPrototypeOf(K.G.b)),{sh:K.G.sh,v:[...K.G.b.v],c:[...K.G.b.c]});K.X.apply(b,s);const q=K.X.next(b);if(!q.put){for(let i=0;i<4;i++)K.help();continue}K.put(...q.put);break}o[m]=(K.SV.tech[k]||{}).n||0}return o}"""); print("  스스로 찾은 기술", r); ok("어려운 기술을 스스로 쓰면 도장이 찍힌다", all(v >= 1 for v in r.values()) and p.evaluate("()=>K.Q.done('xw')&&K.Q.done('xy')"));
            r = p.evaluate("()=>{K.open('7-1',1);const n0=(K.SV.tech.pair||{}).n||0;for(let n=0;n<300;n++){const s=K.G.st;if(s.k==='pair'){K.G.P.auto=1;const [i,m]=s.el[0];K.mark(i,K.X.digits(m)[0]);break}if(s.put)K.put(...s.put);else for(let i=0;i<4;i++)K.help()}return [n0,K.SV.tech.pair.n]}"); ok(f"후보를 연필로 지워도 그 기술로 셈한다 {r}", r[1] == r[0] + 1); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        if "f" in part:
            JS = """()=>{const o=[],R=q=>document.querySelector(q).getBoundingClientRect(),A=['#top','#bw','#say','#dock','#tool'].map(q=>[q,R(q)]);for(const [q,r] of A){if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(q+' 화면 밖 '+[r.x,r.y,r.right,r.bottom].map(Math.round))}for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i][1],b=A[j][1];if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1)o.push(A[i][0]+' '+A[j][0]+' 겹침')}for(const b of document.querySelectorAll('#dock button,#tool button,.ib')){if(!b.getClientRects().length||b.closest('#home'))continue;const r=b.getBoundingClientRect(),m=b.closest('#dock')?(innerHeight<620&&innerWidth<400?52:58):44;if(Math.min(r.width,r.height)<m-.5)o.push((b.dataset.d||b.dataset.t||b.id)+' 작음 '+Math.round(r.width)+'×'+Math.round(r.height))}for(const b of document.querySelectorAll('#tool b,#nm b'))if(b.scrollWidth>b.parentElement.clientWidth+1)o.push('글 넘침 '+b.textContent);return o}"""
            for w, h in ((390, 844), (390, 790), (360, 640), (360, 586), (844, 390), (844, 336), (820, 1180), (1180, 820), (1180, 766), (1440, 860)):
                c, p = page(w, h); bad = []
                for i in ("1-1", "2-1", "3-4", "4-1", "7-1", "9-2"):
                    start(p, i); p.wait_for_timeout(80); bad += [i + " " + x for x in p.evaluate(JS)]
                p.evaluate("()=>K.goHome()"); p.wait_for_timeout(500); bad += p.evaluate("""()=>{const o=[],m=document.getElementById('mb').getBoundingClientRect();for(const f of document.querySelectorAll('.fr')){const r=f.getBoundingClientRect();if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.x<-1||Math.min(r.right,m.right)-Math.max(r.x,m.x)>1&&r.bottom>m.y+1)o.push('벽 그림 겹침')}if(m.bottom>innerHeight+1)o.push('첫 화면 넘침');return o}""")
                for f in ("map", "book", "prac", "settings"): p.evaluate(f"()=>K.{f}()"); p.wait_for_timeout(120); bad += [f + " " + x for x in p.evaluate("()=>{const d=document.querySelector('#modal>div'),r=d.getBoundingClientRect(),o=[];if(d.scrollWidth>d.clientWidth+1)o.push('옆으로 넘침');if(r.bottom>innerHeight+1||r.y<-1)o.push('화면 밖');for(const b of d.querySelectorAll('button'))if(b.getBoundingClientRect().height<43.5)o.push('작은 단추 '+b.textContent.slice(0,8));return o}")]
                ok(f"{w}×{h} 겹침·잘림·작은 단추 없음 {bad[:4]}", not bad and not p.errs); c.close()
        if "g" in part:
            c, p = page(); r = p.evaluate("""async()=>{const o={},W=ms=>new Promise(r=>setTimeout(r,ms));for(const k of ['four','six','see','one','ray','two','fly']){let mx=0,l=performance.now(),go=1;const f=()=>{const t=performance.now();mx=Math.max(mx,t-l);l=t;go&&requestAnimationFrame(f)};requestAnimationFrame(f);const t=performance.now();await K.practice(k,1);o[k]=[Math.round(performance.now()-t)];await W(60);go=0;o[k].push(Math.round(mx),K.G&&K.G.L.id,K.G.L.g)}return o}"""); print("  연습 판(여는 데 ms, 가장 긴 멈춤 ms)", {k: v[:2] for k, v in r.items()}); ok("일곱 가지 연습 판이 열리고 화면이 안 멈춘다", all(v[2] == "p:" + k and v[1] < 400 and v[0] < 3000 for k, v in r.items())); N = {"four": 4, "six": 6}; ok("연습 판도 답이 하나", all(len(answers(v[3], N.get(k, 9), True)) == 1 for k, v in r.items()))
            g1 = p.evaluate("()=>K.G.L.g"); p.evaluate("()=>{K.G.st.put&&K.put(...K.G.st.put);K.goHome()}"); p.wait_for_timeout(300); p.evaluate("()=>K.practice('fly')"); p.wait_for_timeout(300); ok("연습 판도 하던 데부터", p.evaluate("()=>[K.G.L.g,K.G.P.un.length>0]") == [g1, True]); r = play(p, "p:four") if False else p.evaluate("()=>{let n=0;while(!K.G.won&&n++<900){const s=K.G.st;if(s.put)K.put(...s.put);else for(let i=0;i<4;i++)K.help()}return K.SV.prn.fly}"); ok("연습 판을 끝내면 셈에 들어간다", r == 1); ok(f"오류 없음 {p.errs[:3]}", not p.errs); c.close()
        b.close()
    print("모두 통과" if not fails else f"안 된 것 {len(fails)}: {fails}"); return 1 if fails else 0


if __name__ == "__main__": sys.exit(main())
