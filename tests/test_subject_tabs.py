# 과목 탭 시험: 모든 게임이 과목에 걸려 있고, 새로 만든 게임이 앞·옛판이 뒤에 나오는가.  쓰는 법: python tests/test_subject_tabs.py [주소]
import sys,os,functools,http.server,socketserver,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a): pass
def ok(n,g,w=True):
    global bad
    if g!=w: bad+=1; print('실패',n,'| 나온 것',g,'| 맞는 것',w)
    else: print('합격',n)
U=sys.argv[1] if len(sys.argv)>1 else None
if not U:
    srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); srv.daemon_threads=True; threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_address[1]}/index.html'
WANT={'sports':'격투 도장','science':'과학 실험실','society':'우리 도시','art':'색깔 공방','history':'한국사 영웅전','world':'세계 여행','mind':'기억 시장','music':'피아노','math':'수학 마을','language':'한글 마을','coding':'코딩 섬'}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto(U,wait_until='load'); g.wait_for_function('window.lpOpenSubject&&window.lpIaCoverage',timeout=30000); g.wait_for_timeout(1200)
    cov=g.evaluate("()=>{const c=lpIaCoverage();return (c.unmapped||[]).filter(x=>x.startsWith('game:'))}"); ok('과목에 안 걸린 게임 없음',cov,[])
    for k,first in WANT.items():
        g.evaluate(f"()=>lpOpenSubject('{k}')"); g.wait_for_timeout(500)
        n=g.evaluate("()=>[...document.querySelectorAll('#subjHub .gcard .gn')].map(e=>e.textContent.trim())"); ok(f'{k}: 첫 게임은 새로 만든 것',n[0] if n else '없음',first)
        o=['옛판' in x for x in n]; ok(f'{k}: 옛판은 맨 뒤',o,sorted(o)); print('   ',n)
    ok('화면 오류 없음',er,[]); b.close()
print('ALL PASS' if not bad else f'{bad}개 실패'); sys.exit(bool(bad))
