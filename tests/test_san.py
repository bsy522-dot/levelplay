# 첫 화면 '이어진 산' 시험.  python tests/test_san.py [주소]   PART="a b c d e f g" 로 나눠 돌릴 수 있음
import sys,os,functools,http.server,socketserver,threading,json
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad=0; PART=os.environ.get('PART','a b c d e f g').split()
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a): pass
def ok(n,g,w=True):
    global bad
    if g!=w: bad+=1; print('실패',n,'| 나온 것',str(g)[:400],'| 맞는 것',str(w)[:200])
    else: print('합격',n)
U=sys.argv[1] if len(sys.argv)>1 else None
if not U:
    srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); srv.daemon_threads=True; srv.handle_error=lambda *a:None; threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_address[1]}/'
MS=['lang','math','sci','soc','music','art','pe','code']
TAP="""([q,n])=>{const a=[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length),e=a[n<0?a.length+n:n];if(!e)return null;if(e.closest('#p4,.page'))e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return [x,y,r.width,r.height,!!t&&(e===t||e.contains(t)||e.matches('.hit')&&t.matches('.hit'))]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    def new(w=390,h=844,save=None):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block'); g=c.new_page(); g.er=[]; g.on('pageerror',lambda e:g.er.append(str(e)[:200])); g.nf=[]; g.on('response',lambda r:g.nf.append(r.url[-70:]) if r.status==404 else None)
        if save: g.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('lp6',"+json.dumps(json.dumps(save))+")}")
        g.goto(U,wait_until='load'); g.wait_for_function('window.san&&document.querySelectorAll(".hit").length===8',timeout=60000); g.wait_for_timeout(900); return g
    def tap(g,q,n=0,w=500):
        r=g.evaluate(TAP,[q,n])
        if not r or not r[4]: ok(f'누를 수 있음 {q}',r,True); return None
        g.touchscreen.tap(r[0],r[1]); g.wait_for_timeout(w); return r
    W=lambda g:g.evaluate("()=>san.st.map(o=>o.w).join('>')")
    if 'a' in PART:   # 처음 온 사람: 묻지 않고 바로 산, 산 여덟을 손가락으로
        g=new(); ok('별명·나이를 묻지 않음',g.evaluate("()=>{const e=document.getElementById('nkM');return !e||getComputedStyle(e).display==='none'}"))
        ok('떠다니는 단추 없음',g.evaluate("()=>['.tutor-fab','.v3-sound-toggle','.fab','.v4-progress-ring'].filter(q=>[...document.querySelectorAll(q)].some(e=>e.getClientRects().length))"),[])
        ok('첫 화면에 누를 것: 찾기·되고 싶은 것·산 여덟뿐(그림 속 다리 열둘은 따로)',g.evaluate("()=>{const b=[...document.querySelectorAll('#san button')].filter(e=>e.getClientRects().length),d=b.filter(e=>e.matches('.brg'));return [b.length-d.length,d.length,d.filter(e=>e.textContent.trim()).length]}"),[10,12,0])
        ok('이름표가 화면 안',g.evaluate("()=>[...document.querySelectorAll('#san .lb')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth}).map(e=>e.textContent)"),[])
        for m in MS:
            tap(g,f'.hit[data-v={m}]',0,1500); ok(f'{m}: 산이 열림',g.evaluate("()=>[san.st.map(o=>o.w).join('>'),document.querySelector('.mt h2')?.textContent===SAN_DATA.m['"+m+"'].n]"),['home>mt',True])
            n=g.evaluate("()=>document.querySelectorAll('.fp').length"); ok(f'{m}: 층 이름표가 안 겹치고 44 이상',g.evaluate("()=>{const r=[...document.querySelectorAll('.fp')].map(e=>e.getBoundingClientRect()).sort((a,b)=>a.top-b.top);return r.every((x,i)=>x.height>=44&&x.left>=0&&x.right<=innerWidth&&(!i||r[i-1].bottom<=x.top+.5))}"))
            tap(g,'.fp',n-1,600); ok(f'{m}: 주제가 나옴',g.evaluate("()=>document.querySelectorAll('.sheet.sUp .tc').length>=2"))
            g.go_back(); g.wait_for_timeout(350); ok(f'{m}: 뒤로 → 판만 닫힘',W(g),'home>mt'); g.go_back(); g.wait_for_timeout(750); ok(f'{m}: 뒤로 → 첫 화면',W(g),'home')
        ok('돌아온 산이 제자리',g.evaluate("()=>{const e=document.querySelector('.map');return !/scale/.test(e.style.transform)&&!document.querySelector('.hm').classList.contains('sGo')}")); ok('a 오류 없음',g.er,[]); g.context.close()
    if 'b' in PART:   # 주제 127개 전부: 자료·문제·그림·이어짐
        g=new(); r=g.evaluate("""async()=>{const D=SAN_DATA,o={n:0,none:[],few:[],bad:[],to:[],lost:[],pic:[]};for(const t in D.t){o.n++;const d=await san.items(t),x=D.t[t];if(!d.list.length)o.none.push(t);if(d.quiz.length<5)o.few.push(t+d.quiz.length);d.quiz.forEach(q=>{if(!(q.c>=0&&q.c<q.a.length)||new Set(q.a.map(String)).size!==q.a.length)o.bad.push(t+': '+q.q)});if(x.to.length<2||x.to.some(k=>!D.t[k]||k===t))o.to.push(t);x.r.forEach(r=>{if('CSGT'.includes(r[0])){const n=d.list.length;}});const im=new Image();im.src='assets/san/t/'+t+'.webp';await im.decode().catch(()=>o.pic.push(t))}
            for(const g of D.g){if(g.s.length<3||g.s.some(s=>!D.t[s[0]]))o.to.push('g_'+g.i);const im=new Image();im.src='assets/san/t/g_'+g.i+'.webp';await im.decode().catch(()=>o.pic.push('g_'+g.i))}return o}""")
        ok('주제 127개',r['n'],127); ok('모든 주제에 볼 것이 있음',r['none'],[]); ok('모든 주제에 문제 다섯 이상',r['few'],[]); ok('문제마다 답이 하나이고 보기가 안 겹침',r['bad'],[]); ok('이어지는 길이 끊긴 곳 없음',r['to'],[]); ok('그림이 다 있음',r['pic'],[])
        ok('적은 자료를 다 찾음(수업·게임·실험·만화)',g.evaluate("""async()=>{const D=SAN_DATA,o=[];for(const t in D.t){const d=await san.items(t),id=new Set(d.list.flatMap(i=>[i.id,'G'+i.u]));D.t[t].r.forEach(r=>{const k=r[0];if(k==='C'||k==='G'||k==='S'){if(!id.has(r))o.push(t+' '+r)}else if(k==='V'||k==='T'){if(!id.has(k+r.slice(1).split('~')[0]))o.push(t+' '+r)}})}return o}"""),[])
        g.context.close()
    if 'c' in PART:   # 배우기 → 문제 → 깃발 → 다음, 보기 자리는 매번 섞임
        g=new(); g.evaluate("san.topic('segi')"); g.wait_for_timeout(700); ok('노란 단추 하나',g.evaluate("()=>document.querySelectorAll('.tp .sun').length"),1); ok('처음 할 일은 만화',g.evaluate("()=>document.querySelector('.tp .sun').textContent"),'만화 보기')
        tap(g,'.tp .sun',0,2500); ok('만화가 열림',W(g),'home>topic>comic'); ok('만화 컷이 여러 장',g.evaluate("()=>document.querySelectorAll('.cm .pn img').length>5"))
        for _ in range(12): g.evaluate("()=>{const e=document.querySelector('.cm');e.scrollTo(0,e.scrollHeight)}"); g.wait_for_timeout(250)
        ok('끝까지 보면 본 것으로',g.evaluate("()=>Object.keys(U.san.s).length"),1); g.go_back(); g.wait_for_timeout(500)
        ok('뒤로 → 주제 그대로',W(g),'home>topic'); g.evaluate("san.quiz('segi')"); g.wait_for_timeout(600); seen=set()
        for i in range(5):
            seen.add(g.evaluate("()=>[...document.querySelectorAll('.op button')].findIndex(b=>b.hasAttribute('data-ok'))")); r=tap(g,'.op [data-ok]',0,250); ok(f'문제 {i+1} 단추 크기',r[3]>=60); tap(g,'.sBox [data-a=go]',0,350)
        ok('다 맞히면 깃발',g.evaluate("()=>[!!U.san.d.segi,U.san.b.segi,document.querySelector('.end h1').textContent]"),[True,100,'수학 1층에 깃발을 꽂았어요'])
        tap(g,'.sun[data-a=nt]',0,700); ok('다음 주제로',g.evaluate("()=>san.st[san.st.length-1].t"),'deohagi'); g.evaluate("san.quiz('deohagi')"); g.wait_for_timeout(600)
        for i in range(5): seen.add(g.evaluate("()=>[...document.querySelectorAll('.op button')].findIndex(b=>b.hasAttribute('data-ok'))")); tap(g,'.op button:not([data-ok])',0,250); tap(g,'.sBox [data-a=go]',0,350)
        ok('정답 자리가 섞임',len(seen)>=2); ok('다 틀리면 깃발 없음·틀린 문제 다섯',g.evaluate("()=>[!!U.san.d.deohagi,Object.keys(U.san.w).length]"),[False,5]); g.evaluate("()=>{san.home();go(4)}"); g.wait_for_timeout(500)
        tap(g,'#sanMe [data-t=wrong]',0,900); ok('틀린 문제 다시 풀기',W(g),'home>quiz')
        for i in range(5): tap(g,'.op [data-ok]',0,250); tap(g,'.sBox [data-a=go]',0,350)
        g.wait_for_timeout(400); ok('다시 맞히면 사라짐',g.evaluate("()=>Object.keys(U.san.w).length"),0)
        g.reload(); g.wait_for_function('window.san&&document.querySelectorAll(".hit").length===8'); g.wait_for_timeout(800); ok('다시 열어도 기억·이어서 하기',g.evaluate("()=>[!!U.san.d.segi,!!document.querySelector('.say'),document.querySelectorAll('.hm .fl').length]"),[True,True,1]); ok('c 오류 없음',g.er,[]); g.context.close()
    if 'd' in PART:   # 찾기·되고 싶은 것·길
        g=new(); tap(g,'.ask',0,900)
        for q,w in (('공룡','땅속과 화석'),('축구',None),('화산',None),('피아노','건반'),('비행기',None),('미분',None),('세종',None)):
            g.fill('.qin',q); g.wait_for_timeout(1500); n=g.evaluate("()=>[...document.querySelectorAll('.page .it .sNm')].map(e=>e.firstChild.textContent)"); ok(f'찾기 {q}: 나옴',len(n)>0); print('   ',n[:6])
        g.fill('.qin','ㅁㄴㅇㄹ'); g.wait_for_timeout(700); ok('없는 말은 부드럽게','아직 없는 이야기' in g.evaluate("()=>document.querySelector('.page .wrap').textContent")); g.evaluate("san.home()"); g.wait_for_timeout(400)
        tap(g,'.hm .sun',0,700); ok('되고 싶은 것 29',g.evaluate("()=>document.querySelectorAll('.gg .tc').length"),29); tap(g,'.gg .tc',0,700); ok('길',W(g),'home>goals>road'); ok('번호 수 = 단계 수',g.evaluate("()=>document.querySelectorAll('.rdm .no').length===document.querySelectorAll('.stp').length")); tap(g,'.ft .sun',0,700); ok('길에서 첫 주제',W(g),'home>goals>road>topic')
        g.evaluate("san.home()"); g.wait_for_timeout(500); ok('첫 화면에 길이 보임',g.evaluate("()=>document.querySelectorAll('.hm .no').length>=3")); ok('d 오류 없음',g.er,[]); g.context.close()
    if 'e' in PART:   # 게임·영상·읽기·모두 보기·자료 목록·나 화면·뒤로 가기
        g=new(); g.evaluate("san.items('segi').then(d=>san.open('segi',d.list.find(i=>i.k==='game')))"); g.wait_for_timeout(1500); ok('게임이 열림',g.evaluate("()=>document.getElementById('gO').classList.contains('sh')")); g.evaluate("cG()"); g.wait_for_timeout(1200); ok('게임을 닫아도 창이 안 뜸',g.evaluate("()=>document.getElementById('mo').classList.contains('sh')"),False); ok('닫으면 산',g.evaluate("()=>document.documentElement.classList.contains('san-on')"))
        g.evaluate("san.items('hangeul').then(d=>san.open('hangeul',d.list.find(i=>i.k==='lesson')))"); g.wait_for_timeout(700); ok('읽기 화면',W(g),'home>read'); ok('아래 메뉴 숨김',g.evaluate("()=>document.querySelector('nav').getClientRects().length"),0); g.go_back(); g.wait_for_timeout(400); ok('뒤로',W(g),'home')
        g.evaluate("san.mt('sci')"); g.wait_for_timeout(500); tap(g,'.mt [data-a=all]',0,700); g.evaluate("()=>document.querySelector('.page.sLay').scrollTo(0,900)"); g.wait_for_timeout(200); tap(g,'.gg .tc',9,700); g.go_back(); g.wait_for_timeout(400); ok('◁ 뒤로 = 보던 자리 그대로',g.evaluate("()=>document.querySelector('.page.sLay').scrollTop>300"))
        g.evaluate("go(0)"); g.wait_for_timeout(300); ok('홈을 누르면 첫 화면',W(g),'home'); g.evaluate("go(4)"); g.wait_for_timeout(600); ok('나: 옛 배지 숨김',g.evaluate("()=>[...document.querySelectorAll('#p4>*')].filter(e=>e.getClientRects().length).map(e=>e.id)"),['sanMe'])
        ok('나: 누르는 것 44 이상',g.evaluate("()=>[...document.querySelectorAll('#sanMe button,#sanMe a')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent)"),[])
        ok('나: 옆으로 안 넘침',g.evaluate("()=>document.getElementById('p4').scrollWidth<=innerWidth")); tap(g,'#sanMe [data-t=dark]',0,400); ok('어두운 화면',g.evaluate("()=>document.documentElement.classList.contains('dark')")); tap(g,'#sanMe [data-t=dark]',0,300)
        tap(g,'#sanMe [data-t=snd]',0,300); ok('소리 끄기',g.evaluate("()=>[U.san.mute,JSON.parse(localStorage.lp_v3_data).soundOn]"),[True,False]); tap(g,'#sanMe [data-t=fs][data-v=large]',0,300); ok('글자 크게',g.evaluate("()=>document.documentElement.classList.contains('fs-large')")); tap(g,'#sanMe [data-t=old]',0,400); ok('옛 기록도 볼 수 있음',g.evaluate("()=>[...document.querySelectorAll('#p4>*')].filter(e=>e.getClientRects().length).length>5"))
        tap(g,'#sanMe [data-t=tree]',0,800); ok('모든 자료 목록',g.evaluate("()=>!!document.querySelector('#lpTree .lt-subj').getClientRects().length")); g.go_back(); g.wait_for_timeout(500); ok('뒤로 → 산',g.evaluate("()=>document.documentElement.classList.contains('san-on')&&document.getElementById('p0').classList.contains('on')")); ok('e 오류 없음',g.er,[]); g.context.close()
    if 'f' in PART:   # 화면 크기 다섯 가지에서 층·이름표가 안 겹치고 안 잘림 + 옛 기록이 있는 사람
        for w,h in ((360,640),(412,915),(800,1280),(1280,800),(844,390)):
            g=new(w,h); g.evaluate("san.mt('math')"); g.wait_for_timeout(1300); ok(f'{w}×{h} 층 이름표',g.evaluate("()=>{const r=[...document.querySelectorAll('.fp')].map(e=>e.getBoundingClientRect()).sort((a,b)=>a.top-b.top);return r.length===5&&r.every((x,i)=>x.height>=39&&x.left>=0&&x.right<=innerWidth&&x.bottom<=innerHeight&&(!i||r[i-1].bottom<=x.top+1))}")); g.evaluate("san.topic('ujuseon' in SAN_DATA.t?'ujuseon':'uju')"); g.wait_for_timeout(700)
            ok(f'{w}×{h} 옆으로 안 넘침',g.evaluate("()=>{const e=document.querySelector('.tp');return e.scrollWidth<=e.clientWidth+1}")); ok(f'{w}×{h} 노란 단추 보임',g.evaluate("()=>{const r=document.querySelector('.tp .sun').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight+1&&r.height>=46}")); g.context.close()
        g=new(save={'lv':7,'xp':30,'xm':900,'nk':'시험이','onboarded':True,'streak':4,'ac':[],'mp':[],'badges':['a'],'seen':{'x':1},'st':{'지식':10}}); ok('옛 기록이 있는 사람도 열리고 기록 그대로',g.evaluate("()=>[U.lv,U.nk,document.querySelectorAll('.hit').length]"),[7,'시험이',8]); ok('f 오류 없음',g.er,[]); g.context.close()
    if 'g' in PART:   # 다리: 폰 세로·눕힌 태블릿에서 모두 눌리고, 다리마다 이어진 주제가 있음
        for w,h,l in ((390,844,'tall'),(1180,820,'wide')):
            g=new(w,h); B=g.evaluate("l=>{const R=document.querySelector('.hm .bob').getBoundingClientRect();return SAN_DATA.geo[l].br.map(b=>[b[0],b[1],R.x+(b[2][5][0])*R.width,R.y+b[2][5][1]*R.height])}",l); miss=[]
            for a,z,x,y in B:
                g.touchscreen.tap(x,y); g.wait_for_timeout(650); q=g.evaluate("()=>[san.st.map(o=>o.w).join('>'),document.querySelectorAll('.pr').length,(document.querySelector('.sLink h1')||{}).textContent||'',(e=>!e||e.scrollWidth<=e.clientWidth+1)(document.querySelector('.sLink'))]")
                if q[0]!='home>link' or q[1]<1 or not q[2] or not q[3]: miss.append([a,z,q])
                g.evaluate("san.home()"); g.wait_for_timeout(350)
            ok(f'{l} 다리 {len(B)}개 모두 눌리고 이어진 주제가 있음',miss,[])
            ok(f'{l} 걷는 아이 셋이 다리 위에',g.evaluate("()=>{const R=document.querySelector('.hm .bob').getBoundingClientRect();return [...document.querySelectorAll('.wk')].filter(e=>{const r=e.getBoundingClientRect();return r.left>R.left&&r.right<R.right&&r.top>R.top&&r.bottom<R.bottom}).length}"),3)
            g.evaluate("san.link('math','sci')"); g.wait_for_timeout(500); ok(f'{l} 가려지면 움직임 멈춤',g.evaluate("()=>document.querySelector('.hm').getAnimations({subtree:true}).filter(a=>a.playState==='running').length"),0)
            tap(g,'.pr button',1,900); ok('다리 → 주제',W(g),'home>link>topic'); g.go_back(); g.wait_for_timeout(500); g.go_back(); g.wait_for_timeout(500); ok('뒤로 두 번 → 산',W(g),'home'); ok(f'{l} 다시 움직임',g.evaluate("()=>document.querySelector('.hm').getAnimations({subtree:true}).filter(a=>a.playState==='running').length>5"))
    b.close()
print('ALL PASS' if not bad else f'{bad}개 실패'); sys.exit(bool(bad))
