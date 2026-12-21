"""우주탐험 3D 행성 그림·출처 표시, 폰에 저장된 옛 그림이 새 그림으로 바뀌는지 (2026-12-21)
실행: python tests/test_space_credit.py [비교할 옛 커밋 = c6d9bdc] [화면사진폴더]   (playwright 필요)"""
import base64, hashlib, http.server, json, os, re, socketserver, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD = sys.argv[1] if len(sys.argv) > 1 else "c6d9bdc"
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
TEX = "games/space-explorer-3d/assets/textures/"
serving = {"old": False}
fails, missing = [], []

def ok(name, got, want=True):
    good = got == want
    print(("PASS " if good else "FAIL ") + name + ("" if good else f"  받은 값 {str(got)[:300]} / 바라는 값 {str(want)[:300]}"), flush=True)
    if not good:
        fails.append(name)

def git(path):
    r = subprocess.run(["git", "show", f"{OLD}:{path}"], cwd=ROOT, capture_output=True)
    return r.stdout if r.returncode == 0 else None

class Site(http.server.SimpleHTTPRequestHandler):
    """serving['old'] 이면 옛 커밋 파일을, 아니면 지금 파일을 내준다."""
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a):
        pass
    def do_GET(self):
        path = self.path.split("?")[0].lstrip("/") or "index.html"
        full = os.path.join(ROOT, path)
        body = git(path) if serving["old"] else (open(full, "rb").read() if os.path.isfile(full) else None)
        if body is None:
            missing.append(path); self.send_error(404); return
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path)); self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "max-age=0"); self.end_headers()
        try:
            self.wfile.write(body)
        except OSError:
            pass

md5 = lambda b: hashlib.md5(b).hexdigest()
now = lambda p: open(os.path.join(ROOT, p), "rb").read()

def main():
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Site); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    for r in ("saturn_ring.png", "saturn_ring_normal.jpg"):
        ok(f"3. 토성 고리 그림 그대로: {r}", md5(now(TEX + r)), md5(git(TEX + r)))
    att = now("games/violin_samples/ATTRIBUTION.txt").decode("utf-8")
    ok("4. 바이올린 소리 표시가 CC BY 3.0 (CC0/MIT 아님)", ["CC BY 3.0" in att, "CC0" in att], [True, False])

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        # 1·2. 3D 화면에서 행성 겉모습
        for old in ((True, False) if SHOTS else (False,)):
            serving["old"] = old; missing.clear()
            c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
            def spy(route):     # 시험용으로만 게임 안쪽 물건을 밖에서 보게 한다
                r = route.fetch(); t = r.text(); i = t.index("</script>", t.index('<script type="module">'))
                route.fulfill(response=r, body=t[:i] + "\nwindow.__t={THREE,scene,renderer,planetMeshes};\n" + t[i:])
            pg.route(re.compile(r"space-explorer-3d/index\.html"), spy)
            pg.goto(base + "games/space-explorer-3d/index.html", wait_until="load"); pg.wait_for_timeout(5000)
            if not old:
                ok("2. 없는 파일(404) 0", [m for m in missing if "favicon" not in m], [])
                ok("2. 스크립트 오류 0", errs, [])
                r = pg.evaluate("""()=>{const e=[...document.querySelectorAll('.tut-card *')].find(x=>[...x.children].every(c=>c.tagName==='BR')&&/Earth Normal Map/.test(x.textContent));if(!e)return null;
                  const a=e.getBoundingClientRect(),k=e.closest('.tut-card').getBoundingClientRect(),bt=[...document.querySelectorAll('.tut-card button')].every(x=>{const q=x.getBoundingClientRect();return q.bottom<=innerHeight&&q.width>0});
                  return [a.left>=0&&a.right<=innerWidth,k.top>=0&&k.bottom<=innerHeight,bt]}""")
                ok("4. 3D 안내 창에 출처가 안 잘리고 보임(폭 390)", r, [True, True, True])
                if SHOTS:
                    pg.screenshot(path=os.path.join(SHOTS, "space_guide_390.png"))
            if SHOTS:
                for n in ("moon", "jupiter", "mars", "saturn", "earth"):
                    d = pg.evaluate("""n=>{const {THREE,scene,renderer,planetMeshes}=__t;const m=planetMeshes[n];if(!m)return Object.keys(planetMeshes).join();const o=m.mesh||m;const w=new THREE.Vector3();o.getWorldPosition(w);
                      const s=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).length();const cam=new THREE.PerspectiveCamera(45,1,0.1,9000);
                      const to=w.clone().multiplyScalar(-1);if(to.length()<1)to.set(0,0,1);to.normalize();cam.position.copy(w).addScaledVector(to,s*1.1).add(new THREE.Vector3(0,s*.15,0));cam.lookAt(w);
                      renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.85)}""", n)
                    if d.startswith("data:"):
                        open(os.path.join(SHOTS, f"space_{n}_{'old' if old else 'new'}.jpg"), "wb").write(base64.b64decode(d.split(",")[1]))
                    else:
                        print("   행성 이름:", d)
            c.close()
        # 4. 본체 맨 아래 출처 줄
        serving["old"] = False
        c = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = c.new_page()
        pg.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort())
        pg.add_init_script("if(!localStorage.getItem('lp6'))localStorage.setItem('lp6',JSON.stringify({nk:'시험',lv:3,xp:5,xm:600,ac:[],mp:[],seen:{},bookmarks:[],onboarded:true,st:{knowledge:10,stamina:8,creativity:12,communication:7,leadership:5,tech:15}}))")
        pg.goto(base + "index.html?ui=old", wait_until="load"); pg.wait_for_timeout(2500)
        r = pg.evaluate("""()=>{const e=[...document.querySelectorAll('#p0 div')].filter(x=>/tonejs-instruments/.test(x.textContent)&&/Solar System Scope/.test(x.textContent)).pop();e.scrollIntoView({block:'center'});const a=e.getBoundingClientRect();
          return [a.left>=0&&a.right<=390,e.scrollWidth<=e.clientWidth,document.documentElement.scrollWidth<=390]}""")
        ok("4. 본체 맨 아래 출처가 안 잘리고 옆으로 안 넘침(폭 390)", r, [True, True, True])
        if SHOTS:
            pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(SHOTS, "footer_390.png"))
        c.close()

        # 5. 옛 판이 저장된 폰 → 새 판으로 바뀐 뒤 그림과 기록
        serving["old"] = True
        c = b.new_context(viewport={"width": 390, "height": 844}); pg = c.new_page()
        # 앱이 켜지기 전에 기록을 넣는다(켜진 뒤 저장소만 바꾸면 앱이 들고 있던 옛 값으로 다시 덮는다)
        pg.add_init_script("if(!localStorage.getItem('lp6')){localStorage.setItem('lp6',JSON.stringify({nk:'시험',lv:6,xp:77,xm:800,ac:[],mp:[],seen:{},bookmarks:[],onboarded:true,st:{knowledge:10,stamina:8,creativity:12,communication:7,leadership:5,tech:15}}));localStorage.setItem('animalFarmSave','{\"day\":9}')}")
        pg.goto(base + "index.html?ui=old", wait_until="load")
        before = pg.evaluate("()=>[U.lv,U.xp,localStorage.getItem('animalFarmSave')]")
        have = "async()=>{const ks=await caches.keys();const r=await caches.match('./games/space-explorer-3d/assets/textures/moon.jpg');return [ks.filter(k=>k.startsWith('levelplay')),r?(await r.arrayBuffer()).byteLength:0]}"
        for _ in range(120):
            k = pg.evaluate(have)
            if k[1]:
                break
            pg.wait_for_timeout(1000)
        ok("5. (준비) 옛 달 그림이 폰에 저장됨", k[1], len(git(TEX + "moon.jpg")))
        pg.wait_for_timeout(2000)
        serving["old"] = False
        pg.reload(wait_until="load")
        for _ in range(180):
            k = pg.evaluate(have)
            if k[1] == len(now(TEX + "moon.jpg")) and len(k[0]) == 1:
                break
            pg.wait_for_timeout(1000)
        ok("5. 새 판으로 바뀐 뒤 달 그림이 새것, 저장본은 한 벌", [k[1], len(k[0])], [len(now(TEX + "moon.jpg")), 1])
        got = pg.evaluate("async()=>(await (await fetch('games/space-explorer-3d/assets/textures/jupiter.jpg')).arrayBuffer()).byteLength")
        ok("5. 게임이 받는 목성 그림도 새것", got, len(now(TEX + "jupiter.jpg")))
        pg.reload(wait_until="load"); pg.wait_for_timeout(1500)
        got = pg.evaluate("()=>[U.lv,U.xp,localStorage.getItem('animalFarmSave')]")
        print("    바뀌기 전", before, "→ 뒤", got)
        ok("5. 새 판으로 바뀌어도 레벨·경험치가 안 줄고 농장 그대로", [got[0] == 6, got[1] >= 77, got[2]], [True, True, '{"day":9}'])
        c.close(); b.close()
    srv.shutdown()
    print("ALL PASS" if not fails else f"{len(fails)} FAIL")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
