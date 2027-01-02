"""과학 실험실을 '진짜 손짓'으로 끝까지 해 보는 손: 화면의 길잡이(화살표·손 그림)가 시키는 대로 끌고, 꾹 누르고, 돌리고, 젓는다.
혼자 쓰기: python tests/gwahak_hand.py <실험[,실험]|all> [수준 0~3] [너비x높이] [시작 걸음] [그림 폴더]   → 걸음마다 한 장씩 찍고 막힌 곳을 말한다
시험에서 쓰기: from gwahak_hand import Hand"""
import functools, http.server, json, math, os, random, socketserver, sys, threading, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ST = """(()=>{const A=__g.A,s=document.querySelector('#sheet.on');let c=null;try{c=A.cue&&!A.paused&&A.alive?A.cue(A.t):null}catch(e){c={err:String(e)}}
return JSON.stringify({m:__g.mode,at:A.at,ph:A.ph,over:!!A.over,id:A.ex&&A.ex.id,c,op:s?s.querySelectorAll('.op button').length:0,pe:s?s.querySelectorAll('.pe button').length:0,nx:s?s.querySelectorAll('.nx button').length:0,res:!!(s&&s.querySelector('#res')),q:s?(s.querySelector('h2')||{}).innerText||'':'',say:document.querySelector('#mis.on')?document.querySelector('#mis p').innerText:''})})()"""

class Hand:
    def __init__(s, pg, cdp): s.g, s.cd, s.log, s.shots = pg, cdp, [], []
    def E(s, js): return s.g.evaluate(js)
    def st(s): return json.loads(s.E(ST))
    def T(s, k, x=0, y=0): s.cd.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [] if k == 'touchEnd' else [{'x': x, 'y': y}]})
    def w(s, ms): s.g.wait_for_timeout(ms)
    def drag(s, a, z, n=16, keep=0):
        s.T('touchStart', *a); s.w(30)
        for i in range(1, n + 1): s.T('touchMove', a[0] + (z[0] - a[0]) * i / n, a[1] + (z[1] - a[1]) * i / n); s.w(14)
        s.w(keep); s.T('touchEnd'); s.w(380)
    def same(s, c, d): return d and d.get('v') == c.get('v')
    def do(s, c):
        h, x, y = c.get('hand'), c.get('hx', c['x']), c.get('hy', c['y'])
        if h == 'drag': s.drag((x, y), (c['tx'], c['ty']))
        elif h == 'tap': s.T('touchStart', x, y); s.w(50); s.T('touchEnd'); s.w(260)
        elif h == 'hold':   # 막대가 있으면 초록 칸에서 떼고, 없으면 잠깐 꾹
            s.T('touchStart', x, y); t0 = time.time(); bar = 0
            while time.time() - t0 < 14:
                s.w(40); d = s.st()['c']; b = d and d.get('bar')
                if b: bar = 1
                if d and d.get('now'): break
                if b and b['p'] >= b['z0'] + (b['z1'] - b['z0']) * .35 and b['z1'] < 1.5: break
                if not bar and time.time() - t0 > .7: break
                if not d: break
            s.T('touchEnd'); s.w(350)
        elif h == 'turn':
            L, lo, hi = c['dial']; m = (lo + hi) / 2; X, Y, r = c['x'], c['y'], 46; p = lambda t: (X + math.cos(-math.pi / 2 + t * 4.712) * r, Y + math.sin(-math.pi / 2 + t * 4.712) * r); n = max(2, int(abs(m - L) / .03)); s.T('touchStart', *p(L))
            for i in range(1, n + 1): s.T('touchMove', *p(L + (m - L) * i / n)); s.w(16)
            for _ in range(60):
                s.w(50); d = s.st()['c']
                if not d or not d.get('dial'): break
            s.T('touchEnd'); s.w(250)
        elif h == 'rub':
            r = c.get('hr', 60); s.T('touchStart', x + r, y); t0 = time.time(); a = 0; d = c
            while time.time() - t0 < 10:
                for _ in range(8): a += .45; s.T('touchMove', x + math.cos(a) * r, y + math.sin(a) * r * .66); s.w(12)
                d = s.st()['c']
                if not d or d.get('hand') not in ('rub', None) or d.get('v') != c.get('v'): break
            s.T('touchEnd'); s.w(250)
        elif h in ('up', 'down', 'left', 'right'):
            dx, dy = {'up': (0, -1), 'down': (0, 1), 'left': (-1, 0), 'right': (1, 0)}[h]; q = c.get('far', 120); s.drag((x, y), (x + dx * q, y + dy * q), 12, 60)
        else: s.w(120)
    def shot(s, name):
        if s.dir: f = os.path.join(s.dir, f'{name}.png'); s.g.screenshot(path=f); s.shots.append(f)
    def play(s, ex, lv=1, frm=0, limit=240, dir=None, wrong=0, extra=None):
        """끝까지 하면 True. 걸음마다 dir 에 그림을 남긴다"""
        s.dir, s.shots, s.log = dir, [], []; s.E(f"__g.home(); __g.SV.lv={lv}; __g.A.lv={lv}; __g.go('{ex}',{frm})"); s.w(900); t0 = time.time(); last, same, n = None, 0, 0; lastdo = time.time()
        while time.time() - t0 < limit:
            q = s.st()
            if q['c'] and q['c'].get('err'): s.log.append('길잡이 오류 ' + q['c']['err']); return False
            key = (q['at'], q['say'][:18], q['q'][:12], (q['c'] or {}).get('v'), (q['c'] or {}).get('lab'))
            if key != last: last = key; same = 0; n += 1; lastdo = time.time(); s.log.append(f"{time.time() - t0:5.1f}s 걸음{q['at']} {q['say'] or q['q']} · {(q['c'] or {}).get('lab') or ''} [{(q['c'] or {}).get('hand') or ''}]"); s.w(250); s.shot(f'{ex}_{lv}_{n:02d}')
            if q['over'] and q['res']: s.w(600); s.shot(f'{ex}_{lv}_end'); return True
            if q['op']: b = s.g.locator('#sheet.on .op button'); b.nth(random.randrange(q['op'])).tap(); s.w(1900); continue
            if q['pe']: b = s.g.locator('#sheet.on .pe .hot, #sheet.on .pe button'); b.first.tap(); s.w(900); continue
            if q['nx']: s.w(500); s.g.locator('#sheet.on .nx button.g').first.tap(); s.w(700); continue
            c = q['c']
            if c and c.get('hand'):
                s.do(c); same += 1
                if same > 14 and time.time() - lastdo > 25: s.log.append(f'막힘: {key}'); s.shot(f'{ex}_{lv}_stuck'); return False
            else: s.w(160)
        s.log.append('시간이 다 됨'); s.shot(f'{ex}_{lv}_late'); return False

def serve(root=ROOT):
    class Q(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
        def log_message(s, *a): pass
        def handle(s):
            try: super().handle()
            except (ConnectionError, OSError): pass
    socketserver.ThreadingTCPServer.request_queue_size = 128  # 기본 5는 파일이 한꺼번에 몰리면 요청을 흘린다
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{srv.server_address[1]}/'

def main():
    from playwright.sync_api import sync_playwright
    a = sys.argv[1:] + [None] * 6; lv = int(a[1] or 1); w, h = map(int, (a[2] or '340x693').split('x')); frm = int(a[3] or 0); d = a[4]; bad = 0
    if d: os.makedirs(d, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']); c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2); g = c.new_page(); er = []
        g.on('pageerror', lambda e: er.append(str(e)[:300])); g.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' else None)
        g.goto(serve() + 'games/gwahak/index.html?t=1'); g.wait_for_function('window.__ok', timeout=60000); g.wait_for_timeout(900); H = Hand(g, c.new_cdp_session(g)); L = json.loads(g.evaluate("JSON.stringify([...__g.EX,...__g.EXA].map(x=>x.id))")) if a[0] == 'all' else a[0].split(',')
        for x in L:
            t = time.time(); ok = H.play(x, lv, frm, dir=d); bad += not ok; print(('통과 ' if ok else 'FAIL ') + f'{x} 수준{lv} {time.time() - t:.0f}초 화면 오류 {len(er)}'); print('   ' + '\n   '.join(H.log if d or not ok else H.log[-3:])); [print('   오류', e) for e in er[:4]]; er.clear()
        if d:
            from PIL import Image
            S = [Image.open(f).convert('RGB') for f in H.shots]; k = 520 / max(1, S[0].height); S = [i.resize((round(i.width * k), 520)) for i in S]; n = max(1, 1900 // (S[0].width + 6)); o = Image.new('RGB', (n * (S[0].width + 6), ((len(S) - 1) // n + 1) * 526), 'white'); [o.paste(i, ((j % n) * (S[0].width + 6), j // n * 526)) for j, i in enumerate(S)]; o.save(os.path.join(d, '_all.png')); print('그림', len(S), o.size)
        b.close()
    return 1 if bad else 0

if __name__ == '__main__': sys.exit(main())
