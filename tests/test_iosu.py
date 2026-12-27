# 첫 화면 '이어서 하기' 시험: 하던 놀이가 첫 화면 맨 위에 보이고, 누르면 그 놀이로 바로 가는가.  쓰는 법: python tests/test_iosu.py [주소]
# OVER="서버 파일=이 컴퓨터 파일;…" 를 주면 그 파일만 바꿔 끼워, 올리기 전에 공개판 위에서 미리 본다
import sys,os,functools,http.server,socketserver,threading,mimetypes,json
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
    srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); srv.daemon_threads=True; threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_address[1]}/'
OV=dict(x.split('=',1) for x in os.environ.get('OVER','').split(';') if x)
def rt(r):
    p=r.request.url.split('?')[0][len(U):] or 'index.html'
    if p in OV: return r.fulfill(path=OV[p],content_type='text/javascript' if p.endswith('.js') else mimetypes.guess_type(p)[0])
    r.continue_()
ME="[...document.querySelectorAll('#lpIosu,.hm .rz')].find(e=>e.getClientRects().length)"   # 옛 첫 화면·새 첫 화면(이어진 산) 둘 다
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    for w,h in ((360,748),(820,1180)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block'); OV and c.route('**/*',rt); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        up=lambda:(g.goto(U,wait_until='load'),g.wait_for_function('window.lpLast&&window.lpIndex',timeout=30000),g.wait_for_timeout(2500))
        g.add_init_script("if(top===window&&!localStorage.lp_user)localStorage.setItem('lp_user',JSON.stringify({name:'시험',age:'elementary'}))")
        up(); g.evaluate("[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()=='별명 없이 바로 시작'&&b.offsetParent).forEach(b=>b.click())"); g.wait_for_timeout(400)
        ok(f'{w}: 해 본 놀이가 없으면 안 뜸',g.evaluate(f"!!{ME}"),False)
        g.evaluate("localStorage.setItem('yeongung',JSON.stringify({ch:4,sc:7,top:4,now:null}))"); up()
        ok(f'{w}: 단추가 생기기 전에 하던 저장도 찾아 줌',g.evaluate(f"{ME}&&{ME}.innerText.replace(/\\n/g,'|')"),'이어서 하기|한국사 영웅전 5장')
        q=g.evaluate(f"(r=>[r.x,r.y,r.width,r.height])({ME}.getBoundingClientRect())"); ok(f'{w}: 첫 화면 안에 다 보이고 손가락보다 큼',[q[1]>0 and q[1]+q[3]<h and q[0]>=0 and q[0]+q[2]<=w,q[3]>=64],[True,True])
        ok(f'{w}: 눌러지는 자리(가린 것 없음)',g.evaluate(f"(r=>{ME}.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))({ME}.getBoundingClientRect())"))
        g.touchscreen.tap(q[0]+q[2]/2,q[1]+q[3]/2); g.wait_for_function("document.getElementById('gF').src.includes('yeongung')",timeout=8000); g.wait_for_timeout(6000)
        f=[x for x in g.frames if 'yeongung/' in x.url][0]; ok(f'{w}: 한 번 눌러 그 놀이가 열림',f.evaluate("!!document.getElementById('page')"))
        g.evaluate("cG()"); g.wait_for_timeout(900); t=g.evaluate("[...document.querySelectorAll('*')].filter(e=>e.children.length<3&&e.offsetParent&&e.textContent.trim()=='이어서').length"); ok(f"{w}: 닫은 뒤 창 제목이 '이어서'로 헷갈리지 않음",t,0)
        g.evaluate("oG('games/yoriwang/index.html','요리왕')"); g.wait_for_timeout(1500); g.evaluate("localStorage.removeItem('yoriwang');cG()"); up(); ok(f'{w}: 열어만 본 놀이는 건너뜀',g.evaluate("lpLast().n"),'한국사 영웅전')
        g.evaluate("localStorage.setItem('yoriwang','{}')"); up(); ok(f'{w}: 새로 한 놀이가 맨 앞',g.evaluate(f"{ME}.innerText.replace(/\\n/g,'|')"),'이어서 하기|요리왕')
        ok(f'{w}: 그림이 뜸',g.evaluate(f"{ME}.querySelector('img').naturalWidth>50"))
        if g.evaluate("!!(document.querySelector('.lt-g0 button')||{getClientRects:()=>[]}).getClientRects().length"):   # 옛 첫 화면(과목 목록)일 때만
            g.evaluate("document.querySelector('.lt-g0 button').click()"); g.wait_for_timeout(700); ok(f'{w}: 과목 안에서는 안 보임',g.evaluate(f"!!{ME}"),False); g.go_back(); g.wait_for_timeout(900); ok(f'{w}: 돌아오면 다시 보임',g.evaluate(f"!!{ME}"))
        if len(sys.argv)>2: g.screenshot(path=f'{sys.argv[2]}/iosu_{w}.png')
        ok(f'{w}: 화면 오류 없음',er,[]); c.close()
    b.close()
print('ALL PASS' if not bad else f'{bad}개 실패'); sys.exit(bool(bad))
