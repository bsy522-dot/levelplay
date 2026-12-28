# 원허브 창에서 하던 기록이 배움퀘스트 앱에서 이어지는가(저장 자리가 다른 두 창).  쓰는 법: python tests/test_ieo.py [주소] [사진 폴더]
# 원허브 창 흉내 = window.cordova_iab 가 있는 창. 그 창이 누른 '내려받기' 주소를 배움퀘스트 쪽 창에서 연다(실제로는 원허브 껍데기가 넘긴다)
import sys,os,functools,http.server,socketserver,threading,json
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a): pass
def ok(n,g,w=True):
    global bad
    if g!=w: bad+=1; print('실패',n,'| 나온 것',str(g)[:400],'| 맞는 것',str(w)[:200])
    else: print('합격',n)
A=[x for x in sys.argv[1:] if x.startswith('http')]; SH=[x for x in sys.argv[1:] if not x.startswith('http')]; U=A[0] if A else None
if not U:
    srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); srv.daemon_threads=True; threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_address[1]}/'
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
YG=J({'v':2,'ch':4,'sc':3,'top':4,'now':None,'jade':77}); MS=J({'v':1,'d':{'a':'12월 26일','b':'12월 27일'},'p':{'c':2},'g':{'0':1},'n':11,'k':2}); YO=J({'coins':300,'list':list(range(60))})
OLD={'yeongung':YG,'msn_yeongung':MS,'yoriwang':YO,'violinV3_progress':'{"x":1}','lp_last':J([{'u':'games/yeongung/index.html','n':'한국사 영웅전'}])}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    def ctx(w,h,ls,iab=0):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block',accept_downloads=True); g=c.new_page(); g.er=[]; g.on('pageerror',lambda e:g.er.append(str(e)[:200]))
        g.goto(U+'privacy.html'); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,o[k])}",ls)
        if iab: c.add_init_script("if(top===window)window.cordova_iab={postMessage(){}}")
        return c,g
    c,g=ctx(390,800,{}); g.goto(U); g.wait_for_timeout(2500); me=g.evaluate("(U.nk='시험',U.onboarded=true,sv(),localStorage.lp6)"); c.close(); ls=lambda g,k:g.evaluate('k=>localStorage.getItem(k)',k)
    TXT="(document.getElementById('ieo')||{innerText:''}).innerText"
    def wait(g,js,t=20000):
        try: g.wait_for_function(js,timeout=t); return True
        except Exception: return False
    opened="document.getElementById('gO').classList.contains('sh')&&document.getElementById('gF').src.includes('games/yeongung/')"
    # 1. 원허브 창: 놀이 주소로 바로 열어도 기록이 실린 주소가 나간다
    c,g=ctx(390,800,OLD,1)
    with g.expect_download(timeout=30000) as d: g.goto(U+'games/yeongung/index.html')
    L=d.value.url; ok('원허브 창: 놀이를 바로 열어도 배움퀘스트로 넘기는 주소가 나감',[L.startswith(U+'?ieo=1#to=games/yeongung/index.html&lps=BQB1'),len(L)<350000],[True,True]); print('  주소 길이',len(L))
    g.wait_for_timeout(500); ok('원허브 창: 무슨 일인지 말해 줌','배움퀘스트 앱에서 이어서 열어요' in g.evaluate(TXT)); SH and g.screenshot(path=SH[0]+'/1_원허브창.png')
    ok('원허브 창: 7초 안에 앱이 안 열리면 다른 길을 줌',wait(g,TXT+".includes('여기서 그냥 하기')")); SH and g.screenshot(path=SH[0]+'/2_안열렸을때.png')
    g.evaluate("[...document.querySelectorAll('#ieo button')].find(x=>x.textContent=='여기서 그냥 하기').click()"); ok('원허브 창: 그냥 하기를 누르면 그 자리에서 열림',wait(g,opened)); ok('원허브 창: 기록은 그대로',ls(g,'yeongung')!=None); ok('원허브 창: 화면 오류 없음',g.er,[]); c.close()
    c,g=ctx(390,800,{},1)
    with g.expect_download(timeout=30000) as d: g.goto(U)
    E=d.value.url; c.close(); ok('원허브 창: 첫 화면만 열어도 넘어감',E.startswith(U+'?ieo=1#to=&lps='))
    for w,h in ((360,740),(820,1180)):
        # 2. 처음 온 배움퀘스트 앱: 묻지 않고 채우고, 그 놀이를 열고, 이어서 하기가 나온다
        c,g=ctx(w,h,{}); g.goto(L); ok(f'{w}: 주소에서 기록 글자를 바로 걷어 냄',g.evaluate("location.href"),U)
        ok(f'{w}: 빈 앱은 묻지 않고 그 놀이가 열림',wait(g,opened,30000)); ok(f'{w}: 기록이 그대로 옮겨짐',[ls(g,'yeongung')and json.loads(ls(g,'yeongung'))['ch'],ls(g,'yoriwang')==YO,json.loads(MS)['d'].items()<=json.loads(ls(g,'msn_yeongung'))['d'].items()],[4,True,True])
        f=None
        for _ in range(40):
            f=next((x for x in g.frames if 'games/yeongung/' in x.url),None)
            if f and f.evaluate("document.body?document.body.innerText.includes('이어서'):false"): break
            g.wait_for_timeout(500)
        ok(f'{w}: 놀이 첫 화면에 이어서 하기가 있음',bool(f) and '이어서' in f.evaluate("document.body.innerText")); g.wait_for_timeout(1200)
        ok(f'{w}: 놀이를 가리는 창 없음',g.evaluate("(r=>document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).id)(document.getElementById('gF').getBoundingClientRect())"),'gF'); SH and g.screenshot(path=SH[0]+f'/3_이어짐_{w}.png')
        ok(f'{w}: 화면 오류 없음',g.er,[]); c.close()
        # 3. 여기 기록이 뒤처져 있으면 한 번 묻는다
        mine=J({'v':2,'ch':0,'sc':1,'top':0,'now':None}); c,g=ctx(w,h,{'lp6':me,'yeongung':mine,'msn_yeongung':J({'v':1,'d':{'z':'12월 28일'},'p':{},'g':{},'n':11,'k':1})}); g.goto(L)
        ok(f'{w}: 원허브가 더 앞서면 물음',wait(g,TXT+".includes('원허브에서 더 많이 하셨어요')")); t=g.evaluate(TXT); ok(f'{w}: 어디까지인지 보여 줌',['1장' in t,'5장' in t,'한국사 영웅전' in t],[True]*3); ok(f'{w}: 묻는 동안 아무것도 안 바뀜',json.loads(ls(g,'yeongung'))['ch'],0)
        ok(f'{w}: 단추가 손가락보다 크고 화면 안',g.evaluate("[...document.querySelectorAll('#ieo button')].map(x=>x.getBoundingClientRect()).every(r=>r.height>=56&&r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight)&&document.documentElement.scrollWidth<=innerWidth")); SH and g.screenshot(path=SH[0]+f'/4_물음_{w}.png')
        g.evaluate("document.querySelectorAll('#ieo button')[1].click()"); ok(f'{w}: 여기 것으로 → 그대로 두고 열림',wait(g,opened)); ok(f'{w}: 여기 기록 그대로',json.loads(ls(g,'yeongung'))['ch'],0); ok(f'{w}: 깬 미션은 합쳐짐(줄지 않음)',{'a','b','z'}<=set(json.loads(ls(g,'msn_yeongung'))['d']))
        g.goto(U+'privacy.html'); g.goto(L); ok(f'{w}: 같은 기록은 다시 묻지 않음',wait(g,opened) and not g.evaluate(TXT)); c.close()
        c,g=ctx(w,h,{'lp6':me,'yeongung':mine}); g.goto(L); wait(g,TXT+".includes('더 많이')"); g.evaluate("document.querySelector('#ieo button.a').click()"); ok(f'{w}: 원허브 것으로 → 5장으로 열림',wait(g,f"({opened})&&JSON.parse(localStorage.yeongung).ch==4"))
        cp=g.evaluate("lpCopies().then(l=>l.map(x=>x.raw.yeongung))"); ok(f'{w}: 바꾸기 전 사본이 남음',len(cp)==1 and json.loads(cp[0])['ch'],0)
        g.evaluate("cG()"); g.wait_for_timeout(1500); ok(f"{w}: 첫 화면 '이어서 하기'도 5장",'5장' in g.evaluate("([...document.querySelectorAll('#lpIosu,.hm .rz')].find(e=>e.getClientRects().length)||{innerText:''}).innerText")); SH and g.screenshot(path=SH[0]+f'/5_첫화면_{w}.png'); ok(f'{w}: 화면 오류 없음(2)',g.er,[]); c.close()
    # 4. 여기가 더 앞서면 건드리지 않는다
    far=J({'v':2,'ch':6,'sc':0,'top':6,'now':None}); c,g=ctx(390,800,{'lp6':me,'yeongung':far,'yoriwang':YO}); g.goto(L); ok('여기가 더 앞서면 묻지 않고 열림',wait(g,opened) and not g.evaluate(TXT)); ok('여기 기록 그대로(7장)',json.loads(ls(g,'yeongung'))['ch'],6)
    # 4-2. 꼬리표가 붙은 악기 교실(바이올린·색소폰)도 그 악기로
    k,q=ctx(390,800,{},1)
    with q.expect_download(timeout=30000) as d: q.goto(U+'games/akgi/index.html?i=sax')
    X=d.value.url; k.close(); ok('원허브 창: 색소폰은 색소폰으로 넘어감',X.startswith(U+'?ieo=1#to=games/akgi/index.html?i=sax&lps='))
    k,q=ctx(390,800,{'lp6':me}); q.goto(X); ok('색소폰이 열림',wait(q,"document.getElementById('gF').src.includes('games/akgi/index.html?i=sax&_cb=')")); q.evaluate("cG();localStorage.akgiRoom='{}'"); ok('이어서 하기 주소에도 꼬리표가 바르게 붙음',q.evaluate("(()=>{let u='';const o=oG;window.oG=(a)=>{u=a};lpResume();window.oG=o;return u})()"),'games/akgi/index.html?i=sax&go=1'); k.close()
    k,q=ctx(390,800,{'lp6':me}); q.goto(U+'#to=games/golf-tracker-v3.html'); ok('골프 트래커 주소로도 열림',wait(q,"document.getElementById('gF').src.includes('games/golf-tracker-v3.html')")); k.close()
    # 5. 이미 열려 있는 앱에 새 주소가 들어와도(새로고침 없음)
    g.evaluate("cG()"); g.evaluate("location.hash='to=games/yoriwang/index.html'"); ok('열려 있던 앱에서도 그 놀이로 감',wait(g,"document.getElementById('gF').src.includes('games/yoriwang/')")); ok('주소가 깨끗함',g.evaluate("location.hash"),''); c.close()
    # 6. 깨진 글자·엉뚱한 주소
    c,g=ctx(390,800,{'lp6':me,'yeongung':far}); g.goto(L[:-9]+'x.'); ok('글자가 깨지면 알려 주고 그대로 둠',wait(g,TXT+".includes('같이 오지 못했어요')") and json.loads(ls(g,'yeongung'))['ch'],6); SH and g.screenshot(path=SH[0]+'/6_못왔을때.png')
    g.goto(U+'?ieo=1'); ok('주소 뒤가 잘려 와도 알려 줌',wait(g,TXT+".includes('같이 오지 못했어요')")); g.goto(U+'privacy.html'); g.goto(U+'#to=https://example.com/'); g.wait_for_timeout(3000); ok('우리 놀이 주소가 아니면 열지 않음',g.evaluate("document.getElementById('gO').classList.contains('sh')"),False)
    g.goto(U+'privacy.html'); g.goto(U); g.wait_for_timeout(2500); ok('평소에는 아무 창도 안 뜸',g.evaluate("!!document.getElementById('ieo')"),False); ok('화면 오류 없음',g.er,[]); c.close(); b.close()
print('ALL PASS' if not bad else f'{bad}개 실패'); sys.exit(bool(bad))
