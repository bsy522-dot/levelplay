"""한국사 영웅전: 이동 무르기(B)와 적이 닿는 칸 보기 (2026-12-21)
실행: python tests/test_rpg_move.py [게임폴더] [화면사진폴더]   (playwright 필요, 게임폴더 기본 = games/korean-rpg-v8b)"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "games", "korean-rpg-v8b")
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
fails = []

def ok(name, got, want=True):
    good = got == want
    print(("PASS " if good else "FAIL ") + name + ("" if good else f"  받은 값 {got!r} / 바라는 값 {want!r}"), flush=True)
    if not good:
        fails.append(name)

class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a):
        pass

HELP = """()=>{
  const g=v8.GameState;
  window.T={
    tm:()=>g.turnManager, P:v8.PHASE, B:()=>v8.handleDPadInput('b'),
    phase:()=>g.turnManager.currentPhase,
    red:()=>{let n=0;v8.State.scene.traverse(o=>{if(o.userData&&o.userData.type==='highlight'&&o.userData.kind==='attack')n+=o.children.length});return n},
    wait:async p=>{for(let i=0;i<200&&g.turnManager.currentPhase!==p;i++)await new Promise(r=>setTimeout(r,50));return g.turnManager.currentPhase===p},
    pick(){const u=g.allies.filter(a=>a.hp>0&&!a.acted).sort((a,b)=>b.mov-a.mov)[0];v8.onTileClick(u.x,u.y);return u},
    async step(u,far){const f=far||{x:u.x,y:u.y};const t=v8.calcMoveRange(u,g.map,g.units).sort((a,b)=>v8.manhattan(b,f)-v8.manhattan(a,f))[0];
      v8.onTileClick(t.x,t.y);await T.wait(v8.PHASE.ALLY_ACTION);return t},
    look:u=>[u.mesh.position.x,u.mesh.position.z].map(n=>Math.round(n*100)/100)
  };
}"""

def main():
    top = os.path.dirname(GAME)
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/{os.path.basename(GAME)}/index.html?debug=1", wait_until="load")
        pg.wait_for_function("()=>window.v8", timeout=120000)
        pg.evaluate("()=>{v8.startEpisode('ep1',{fromScene:3})}")
        for _ in range(120):     # 전투 앞 대사를 넘긴다
            if pg.evaluate("()=>!!v8.GameState.turnManager&&v8.GameState.turnManager.currentPhase==='ally_select'"):
                break
            pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
        pg.wait_for_timeout(800)
        pg.evaluate(HELP)

        r = pg.evaluate("""async()=>{const u=T.pick();const s={x:u.x,y:u.y},look=T.look(u),far=v8.calcMoveRange(u,v8.GameState.map,v8.GameState.units).reduce((m,t)=>Math.max(m,v8.manhattan(t,s)),0);
          let most=0;for(let i=0;i<4;i++){await T.step(u,s);most=Math.max(most,v8.manhattan(u,s));T.B();if(T.phase()!==T.P.ALLY_MOVE)return {bad:T.phase()};}
          return {mov:u.mov,far,most,back:u.x===s.x&&u.y===s.y,look:JSON.stringify(T.look(u))===JSON.stringify(look),acted:!!u.acted}}""")
        print("   ", r)
        ok("1. 옮기고 B 를 네 번 되풀이해도 한 번에 갈 수 있는 칸을 못 넘음", r["most"] <= r["far"])
        ok("2. B 를 누르면 자리도 모습도 움직이기 전으로", [r["back"], r["look"]], [True, True])
        ok("2. 무른 뒤에는 다시 움직일 수 있음(차례가 안 끝남)", r["acted"], False)

        r = pg.evaluate("""async()=>{const u=T.tm().selectedUnit,s={x:u.x,y:u.y};v8.onTileClick(u.x,u.y);await T.wait('ally_action');const a=T.phase();T.B();const b=T.phase();T.B();const c=T.phase();return [a,b,c,u.x===s.x&&u.y===s.y]}""")
        ok("2. 제자리에서 행동 고르고 B → 이동 단계, 한 번 더 B → 고르기 단계", r, ["ally_action", "ally_move", "ally_select", True])

        r = pg.evaluate("""async()=>{const u=T.pick(),s={x:u.x,y:u.y};const t=v8.calcMoveRange(u,v8.GameState.map,v8.GameState.units).sort((a,b)=>v8.manhattan(b,s)-v8.manhattan(a,s))[0];
          v8.onTileClick(t.x,t.y);T.B();await new Promise(r=>setTimeout(r,900));
          const w=T.look(u);const o=[T.phase(),u.x===s.x&&u.y===s.y];v8.onTileClick(u.x,u.y);v8.onTileClick(u.x,u.y);const now=T.look(u);T.B();T.B();return [...o,JSON.stringify(w)===JSON.stringify(now)]}""")
        ok("2. 걷는 도중에 B 를 눌러도 자리와 모습이 안 어긋남", r, ["ally_select", True, True])

        r = pg.evaluate("""async()=>{const u=T.pick();await T.step(u);u.hp=Math.max(1,u.hp-5);const at={x:u.x,y:u.y};v8.handleAction('wait',u);T.B();T.B();
          return [!!u.acted,u.x===at.x&&u.y===at.y,'_moveFrom' in u&&!!u._moveFrom]}""")
        ok("3. 대기(차례 끝)한 뒤 B → 못 무름", r, [True, True, False])

        # 아이템: 실제 단추 경로로 쓰고 나서 B
        r = pg.evaluate("""async()=>{const u=T.pick();if(!u)return 'no-unit';await T.step(u);const at={x:u.x,y:u.y};v8.GameState.inventory={heal_potion:1};v8.handleAction('item',u);
          await new Promise(r=>setTimeout(r,400));document.querySelector('.v8-item-card').click();await new Promise(r=>setTimeout(r,500));
          if(v8.GameState.inventory.heal_potion!==0)return 'not-used';T.B();T.B();return [!!u.acted,u.x===at.x&&u.y===at.y]}""")
        ok("3. 아이템을 쓴 뒤 B → 못 무름", r, [True, True])

        # 적이 닿는 칸
        pg.evaluate("""async()=>{await T.wait('ally_select')}""")
        r = pg.evaluate("""()=>{const g=v8.GameState,e=g.enemies.find(x=>x.hp>0);const want=new Set();
          for(const m of v8.calcMoveRange(e,g.map,g.units))for(let y=0;y<g.map.terrain.length;y++)for(let x=0;x<g.map.terrain[0].length;x++){const d=v8.manhattan(m,{x,y});if(d>0&&d<=(e.rng||1))want.add(x+','+y)}
          const a=T.red();v8.onTileClick(e.x,e.y);const n=T.red();v8.onTileClick(e.x,e.y);const again=T.red();return {before:a,n,again,want:want.size,phase:T.phase()}}""")
        print("   ", r)
        ok("4. 적을 누르면 닿는 칸이 빨갛게(중복 없이)", [r["before"], r["n"], r["again"]], [0, r["want"], r["want"]])
        ok("4. 보기만 할 뿐 단계는 그대로", r["phase"], "ally_select")
        if SHOTS:
            pg.wait_for_timeout(700); pg.screenshot(path=os.path.join(SHOTS, "rpg_threat_390.png"))
            pg.set_viewport_size({"width": 1280, "height": 800}); pg.wait_for_timeout(900); pg.screenshot(path=os.path.join(SHOTS, "rpg_threat_pc.png"))
            pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(500)
        r = pg.evaluate("""()=>{const g=v8.GameState;for(let y=0;y<g.map.terrain.length;y++)for(let x=0;x<g.map.terrain[0].length;x++)if(!g.units.some(u=>u.hp>0&&u.x===x&&u.y===y)){v8.onTileClick(x,y);return T.red()}}""")
        ok("4. 다른 칸을 누르면 사라짐", r, 0)

        # EP.1 첫 전투 끝까지
        pg.evaluate("()=>{window._end='';(async()=>{const tm=v8.GameState.turnManager;while(!window._end){const p=tm.currentPhase;if(p==='victory'||p==='defeat'){window._end=p;break}if(p==='ally_select')await v8.qaAutoAllyStep();else await new Promise(r=>setTimeout(r,100))}})()}")
        t0 = time.time()
        try:
            pg.wait_for_function("()=>window._end", timeout=420000)
        except Exception:
            pass
        r = pg.evaluate("()=>[window._end,v8.GameState.turnManager.turn]")
        print(f"    전투 끝 {r} ({time.time() - t0:.0f}초)")
        ok("5. EP.1 첫 전투가 끝까지 감", r[0] in ("victory", "defeat"))
        ok("5. 저장 파일에 무르기 자리(_moveFrom)가 안 섞임", pg.evaluate("()=>JSON.stringify(localStorage).includes('_moveFrom')"), False)
        ok("스크립트 오류 없음", errs, [])
        b.close()
    srv.shutdown()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
