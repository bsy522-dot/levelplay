"""갇힘 점검: 집에서 걸어서 닿는 칸 중, 거기서 다시 태초마을로 돌아올 수 없는 칸(= 아이가 갇히는 곳)을 찾는다.
실행: python _tools/traptest.py [--hm cut,surf]   (기본 cut,surf — 엔딩까지 다 가진 상태)
reach.py 와 같은 걷기 규칙(턱 한 방향·문·연결)을 쓰고, 문 밖으로 나올 때 서는 칸은 게임(overworld.js useWarp)과 같은 규칙.
2026-11-26: 15번도로 관문 서쪽 위 문으로 나오면 나무 속에 서고, 위로 가면 출구 없는 풀밭에 갇히던 것을 잡으려고 만듦.
날아가기(메뉴)는 일부러 안 친다 — 비전머신02 가 없는 아이도 있으니까."""
import json, os, re, sys, collections
HERE = os.path.dirname(__file__)
MAPD = os.path.join(HERE, '..', 'data', 'maps')
DATA = open(os.path.join(HERE, '..', 'js', 'data.js'), encoding='utf-8').read()
ids = re.findall(r"'([A-Za-z0-9]+)'", DATA[DATA.index('MAP_IDS'):DATA.index('];', DATA.index('MAP_IDS'))])
M = {i: json.load(open(os.path.join(MAPD, i + '.json'), encoding='utf-8')) for i in ids}
GAME_WALK = set('.,"*D_mU')  # art/world.js WALK
WALK = set(GAME_WALK)
hm = sys.argv[sys.argv.index('--hm') + 1].split(',') if '--hm' in sys.argv else ['cut', 'surf']
if 'cut' in hm: WALK |= {'Y'}
if 'surf' in hm: WALK |= {'~'}
DIRS = {'up': (0, -1), 'down': (0, 1), 'left': (-1, 0), 'right': (1, 0)}
LEDGE = {'v': 'down', '<': 'left', '>': 'right'}


def cell(m, x, y):
    if 0 <= x < m['w'] and 0 <= y < m['h']:
        return m['grid'][y][x]
    return None


def exit_spot(dm, tx, ty):
    """overworld.js exitSpot 과 같은 규칙: 문 밖에서 설 칸."""
    if __import__('os').environ.get('OLD'):
        below = cell(dm, tx, ty + 1)
        if tx == 0: return 1, ty
        if tx == dm['w'] - 1: return dm['w'] - 2, ty
        return (tx, ty + 1) if below and below in GAME_WALK and below != 'D' else (tx, ty - 1)
    if tx == 0: return tx + 1, ty
    if tx == dm['w'] - 1: return tx - 1, ty
    for dx, dy in ((0, 1), (0, -1), (-1, 0), (1, 0)):
        c = cell(dm, tx + dx, ty + dy)
        if c and c in GAME_WALK and c not in ('D', 'U'):
            return tx + dx, ty + dy
    return tx, ty - 1


def outside_of(mid, lo):
    """overworld.js outsideOf 와 같은 규칙: 이 건물의 문이 있는 바깥."""
    has = lambda o: o in M and any(q.get('to') == mid for q in M[o]['warps'])
    return lo if has(lo) else next((o for o in M if M[o]['tileset'] == 'Overworld' and has(o)), lo)


def warp_target(mid, wx, wy, last_outdoor):
    m = M[mid]
    for w in m['warps']:
        if w['x'] == wx and w['y'] == wy:
            dest = w['to'] or outside_of(mid, last_outdoor)
            if dest not in M: return None
            dm = M[dest]
            tw = dm['warps'][w['toWarp']] if w['toWarp'] < len(dm['warps']) else dm['warps'][0]
            tx, ty = tw['x'], tw['y']
            if dm['outdoor']: tx, ty = exit_spot(dm, tx, ty)
            return dest, tx, ty
    return None


def nexts_of(st):
    mid, x, y, lo = st
    m = M[mid]
    lo2 = mid if m['tileset'] == 'Overworld' else lo
    c = cell(m, x, y)
    out = []
    if c in ('D', 'U'):
        t = warp_target(mid, x, y, lo2)
        if t: out.append((t[0], t[1], t[2], lo2))
    if mid == 'SilphCoElevator':
        for fl, fx in (('SilphCo1F', 20), ('SilphCo5F', 20), ('SilphCo7F', 18), ('SilphCo11F', 13)):
            if fl in M: out.append((fl, fx, 1, lo2))
    for d, (dx, dy) in DIRS.items():
        nx, ny = x + dx, y + dy
        nc = cell(m, nx, ny)
        if nc is None:
            side = {'up': 'north', 'down': 'south', 'left': 'west', 'right': 'east'}[d]
            con = m['connections'].get(side)
            if con and con['to'] in M:
                tm = M[con['to']]
                if side == 'north': tx, ty = x - con['offset'], tm['h'] - 1
                elif side == 'south': tx, ty = x - con['offset'], 0
                elif side == 'west': tx, ty = tm['w'] - 1, y - con['offset']
                else: tx, ty = 0, y - con['offset']
                if cell(tm, tx, ty) in WALK: out.append((con['to'], tx, ty, lo2))
            elif not m['outdoor'] and c == 'D' and d == 'down':
                t = warp_target(mid, x, y, lo2)
                if t: out.append((t[0], t[1], t[2], lo2))
            continue
        if nc in LEDGE and LEDGE[nc] == d:
            lx, ly = nx + dx, ny + dy
            if cell(m, lx, ly) in WALK: out.append((mid, lx, ly, lo2))
            continue
        if nc in WALK: out.append((mid, nx, ny, lo2))
    return out


start = ('RedsHouse2F', 5, 6, 'PalletTown')
seen = {start}
rev = collections.defaultdict(set)
q = collections.deque([start])
while q:
    st = q.popleft()
    for n in nexts_of(st):
        rev[n].add(st)
        if n not in seen:
            seen.add(n); q.append(n)

back = {start}
q = collections.deque([start])
while q:
    st = q.popleft()
    for p in rev[st]:
        if p not in back:
            back.add(p); q.append(p)

traps = collections.defaultdict(set)
for st in seen - back:
    traps[st[0]].add((st[1], st[2]))
print('닿는 칸', len(seen), ' 돌아올 수 없는 칸', sum(len(v) for v in traps.values()))
for mid, cells in sorted(traps.items()):
    xs = sorted(cells)
    print(f'✗ {mid}: {len(xs)}칸 예) {xs[:6]}')
    if '--show' in sys.argv:
        mm = M[mid]
        for yy, row in enumerate(mm['grid']):
            print(f'{yy:2} ' + ''.join('@' if (xx, yy) in cells else ch for xx, ch in enumerate(row)))
raise SystemExit(1 if traps else 0)
