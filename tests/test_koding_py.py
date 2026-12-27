"""코딩 섬의 작은 파이썬이 진짜 파이썬과 똑같이 나오는지: 나온 글, 틀린 종류, 틀린 줄 번호를 하나하나 견준다.
실행: python tests/test_koding_py.py   (node 필요, 인터넷 안 씀)"""
import contextlib, io, json, os, random, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OK = r'''
print(1+2, 7/2, 7//2, -7//2, 7%3, -7%3, 7%-3, 2**10, 2**-1, 2**0.5)
---
print(1/3, 0.1+0.2, 1e20, 1e16, 123456789.0, 1.5e-7, 0.0001, 0.00001, -0.0, 3.0*2, 10/5)
---
print(-2**2, (-2)**2, 2**3**2, -5//2*3, not 1==2, 1<2<3, 3>2>2, 1==1.0, True+True, 5-True)
---
a, b = 3, 5
a, b = b, a
print(a, b); a += 2; b *= 3; a -= 1; a //= 2; print(a, b, a**b)
---
for i in range(3):
    for j in range(i, 5, 2):
        if j == 3: continue
        if i == 2:
            break
        print(i, j, end=' ')
    print()
---
s = '안녕 파이썬'
print(len(s), s[0], s[-1], s[1:3], s[::-1], s[3:], s[:-2], '파' in s, s*2, s.find('파'), s.replace('안', '굿'))
---
L = [5, 3, 8, 1]
L.append(4); L.insert(1, 9); L.remove(8); print(L, L.pop(), L.pop(0), L, len(L), sorted(L), sorted(L, reverse=True), max(L), min(L), sum(L))
L.sort(); print(L, L[1:], L[-1], 3 in L, 7 not in L, L.index(3), L + [1, 2], [0]*3)
---
d = {'사과': 3, '배': 5}
d['감'] = 1; d['배'] += 2
for k in d: print(k, d[k])
for k, v in d.items(): print(k, v, sep='=')
print(d, len(d), '감' in d, d.get('귤'), d.get('귤', 0), list(d.keys()), list(d.values())); del d['감']; print(d, d.pop('배'), d)
---
def 더하기(a, b=10):
    """설명"""
    return a + b
print(더하기(1), 더하기(1, 2), 더하기(b=3, a=4))
def f(n):
    if n <= 1: return 1
    return n * f(n - 1)
print(f(10), [f(i) for i in range(6)])
---
def 피보(n):
    a, b = 0, 1
    r = []
    while len(r) < n:
        r.append(a)
        a, b = b, a + b
    return r
print(피보(15))
---
x = 0
def 하나():
    global x
    x += 1
    return x
하나(); 하나(); print(x)
def 둘():
    x = 100
    return x
print(둘(), x)
---
n = 27; k = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    k += 1
print(k)
---
이름 = '민지'; 나이 = 9; 키 = 131.456
print(f'{이름}는 {나이}살, 키 {키:.1f}, 내년 {나이+1}, {키:8.2f}|{이름:>5}|{나이:03d}|{나이:<4}|{1234567:,}|{0.256:.1%}|{{}}|{1.25:.1f}|{2.675:.2f}|{0.5:.0f}|{-0.04:.1f}')
---
print([1, 'a', "it's", 2.0, None, True, [1, [2]], (1,), (1, 2), {'a': [1]}, '"x"', 'a\nb', '\\'])
---
print(int('12') + int(3.9) + int(-3.9), float('1.5'), str(12) + '3', int(' 7 '), bool(0), bool(''), bool('0'), bool([]), float(3))
---
print(round(2.5), round(3.5), round(-2.5), round(2.675, 2), round(1.005, 2), round(3.14159, 3), round(1234, -2), round(0.5), round(1.25, 1), round(7), abs(-3), abs(-2.5))
---
for i, v in enumerate(['가', '나', '다'], 1): print(i, v)
for a, b in zip([1, 2, 3], 'xy'): print(a, b)
print(list(reversed([1, 2, 3])), list(range(10, 0, -3)), list(range(5)), range(3), sum(range(101)), 5 in range(0, 10, 2))
---
print(sorted(['바나나', '가지', '사과']), sorted('hello'), sorted([3, 1, 2], key=lambda x: -x), max(['aa', 'b'], key=len), min(3, 1, 2), max([[1, 2], [1, 3]]))
---
표 = [[0]*3 for _ in range(2)]
표[1][2] = 5; 표[0][0] += 1
print(표, [r[2] for r in 표], [x*y for x in range(1, 4) for y in [2, x]], [x for x in range(20) if x % 2 if x % 3])
---
print('a,b,c'.split(','), ' a  b '.split(), '-'.join(['x', 'y']), 'Hi'.upper(), 'Hi'.lower(), '  x '.strip(), 'abc'.startswith('ab'), '12'.isdigit(), 'aXbX'.count('X'), 'hello world'.title(), '7'.zfill(3))
---
print(1 or 2, 0 or 'x', 1 and 2, 0 and 2, None or [], not [], 'a' if 0 else 'b')
---
def 소수(n):
    for i in range(2, n):
        if n % i == 0:
            return False
    return n > 1
print([n for n in range(50) if 소수(n)])
---
L = [64, 34, 25, 12, 22, 11, 90]
for i in range(len(L)):
    for j in range(len(L) - 1 - i):
        if L[j] > L[j + 1]:
            L[j], L[j + 1] = L[j + 1], L[j]
print(L)
---
def 찾기(L, x):
    lo, hi = 0, len(L) - 1
    while lo <= hi:
        m = (lo + hi) // 2
        if L[m] == x: return m
        elif L[m] < x: lo = m + 1
        else: hi = m - 1
    return -1
print(찾기(list(range(0, 100, 3)), 42), 찾기([1, 2], 5))
---
def 하노이(n, a, b, c):
    if n == 0: return 0
    return 하노이(n - 1, a, c, b) + 1 + 하노이(n - 1, c, b, a)
print(하노이(7, 'A', 'B', 'C'))
---
a = [1, 2]; b = a; b.append(3); c = a[:]; c.append(4); print(a, b, c, a is b, a == c, a == [1, 2, 3])
---
def 만들기(n):
    def 안쪽(x):
        return x * n
    return 안쪽
두배 = 만들기(2); print(두배(5), 만들기(3)('가'))
---
x = 5  # 설명
if x > 3 and \
   x < 10:
    print('크다')
elif x == 3:
    print('같다')
else:
    print('작다')
print((1 +
       2), [1,
  2])
---
글 = """여러
줄"""
print(글, 'a' 'b', 'x\ty', r'\n')
---
import math
print(math.sqrt(16), math.floor(2.7), math.ceil(2.1), math.pi, math.gcd(12, 18))
---
t = (3, 1, 2); print(t[0], len(t), t + (4,), sorted(t), (1, 2) < (1, 3), t.index(1), t[1:])
---
w = {}
for c in '바나나 나비':
    w[c] = w.get(c, 0) + 1
print(w, sorted(w.items(), key=lambda e: (-e[1], e[0])))
---
print('A' < 'B', 'a' > 'B', '가' < '나', [1, 2] < [1, 3], '10' < '9', 10 < 9.5)
---
print(10 % 3.5, 7.5 // 2, 2 * 3.0, 1e3, 5.0 % 3, -7.5 // 2, 3 - 3.0, 1_000_000)
---
for i in range(1, 16): print('딩동' if i % 15 == 0 else '딩' if i % 3 == 0 else '동' if i % 5 == 0 else i, end=',')
---
def f(a, L=[]):
    L.append(a)
    return L
f(1); print(f(2))
---
i = 10
for i in range(3): pass
print(i); print(any([0, 1]), all([1, 0]), list(map(str, [1, 2])), ord('A'), chr(44032))
---
s = 0
for r in [[1, 2], [3, 4]]:
    for a in r: s += a
print(s, sum([0.1]*3), sum([1, 2.5]))
---
print(str([1.0, 'a']), str(None), str(True), repr if False else 'x', 'abc'[::2], 'abcdef'[4:1:-1], [1, 2, 3][-2:])
---
print()
print('', 1, '')
print('a', end='')
print('b')
'''
BAD = r'''
print(이름)
---
x = 5
if x == 5
    print(x)
---
print('안녕)
---
print((1 + 2)
---
x = 3
  y = 4
---
if 1:
print(1)
---
x = '3' + 4
---
x = 1
y = x + '원'
---
L = [1, 2, 3]
print(L[3])
---
print(10 / 0)
---
d = {}
print(d['a'])
---
x = int('열')
---
if x = 3: print(1)
---
else: print(1)
---
def f(a): return a
f()
---
def f(a): return a
f(1, 2)
---
'abc'.push(1)
---
[1].add(2)
---
5()
---
for i in 5: print(i)
---
while True:
    x = = 3
---
return 3
---
break
---
x = 5
def f():
    x += 1
f()
---
len(5)
---
a, b = 1, 2, 3
---
1 = x
---
def f(n): return f(n + 1)
f(0)
---
import numpyy
---
import math
math.sqroot(4)
---
[1, 2].remove(5)
---
if 1:
    x = 1
  y = 2
---
print(1 2)
---
'a' < 1
---
print('a' * 'b')
---
[].pop()
---
x = [1, 2
y = 3
---
min([])
---
3x = 1
---
for i in range(3)
    print(i)
---
def f()
    pass
---
int([1])
---
'abc'[10]
---
'abc'[0] = 'x'
---
{[1]: 2}
---
print(f'{x')
'''
JS = r'''
import { parse, run, PyErr } from '%s';
let t = ''; process.stdin.setEncoding('utf8'); for await (const c of process.stdin) t += c;
const out = []; for (const src of JSON.parse(t)) { let o = '', e = null, n = 0; try { const g = run(parse(src), { out: s => o += s, limit: 2e6 }); for (;;) { const r = g.next(); if (r.done) break; n++; } } catch (x) { e = x instanceof PyErr ? { k: x.kind, l: x.line, m: x.msg, h: x.hint } : { k: 'CRASH', l: 0, m: String(x.stack).slice(0, 300), h: '' }; } out.push({ o, e, n }); }
process.stdout.write(JSON.stringify(out));
'''
def js(progs):
    m = JS % ('file:///' + os.path.join(ROOT, 'games', 'koding', 'py.js').replace('\\', '/').replace(' ', '%20'))
    r = subprocess.run(['node', '--input-type=module', '-e', m], input=json.dumps(progs), capture_output=True, text=True, encoding='utf-8'); assert not r.returncode, r.stderr[-800:]; return json.loads(r.stdout)
def real(src):
    o = io.StringIO(); e = None; sys.setrecursionlimit(400)
    try:
        with contextlib.redirect_stdout(o): exec(compile(src, '<g>', 'exec'), {'__name__': 'g'})
    except SyntaxError as x: e = ('SyntaxError', x.lineno)
    except BaseException as x:
        tb = x.__traceback__; l = 0
        while tb: l = tb.tb_lineno if tb.tb_frame.f_code.co_filename == '<g>' else l; tb = tb.tb_next
        e = (type(x).__name__, l)
    finally: sys.setrecursionlimit(3000)
    return o.getvalue(), e
def rnd(seed):   # 마구잡이로 만든 셈과 흐름
    r = random.Random(seed); V = ['a', 'b', 'c']
    def num(d):
        k = r.random()
        if d <= 0 or k < .3: return r.choice(V + [str(r.randint(-9, 20)), str(r.randint(0, 9)), str(round(r.uniform(-5, 5), 2))])
        if k < .8: return f"({num(d-1)} {r.choice(['+', '-', '*', '//', '%', '/', '+', '-'])} {num(d-1)})"
        if k < .9: return f"({num(d-1)} if {test(d-1)} else {num(d-1)})"
        return r.choice(['abs', 'int', 'round', 'float']) + f'({num(d-1)})'
    def test(d): return r.choice([f"{num(d-1)} {r.choice(['<', '>', '==', '!=', '<=', '>='])} {num(d-1)}", f"not {num(d-1)}", f"({num(d-1)} > 0 {r.choice(['and', 'or'])} {num(d-1)} < 3)"]) if d > 0 else 'a < b'
    def block(d, ind):
        out = []
        for _ in range(r.randint(1, 3)):
            k = r.random(); p = ' ' * ind
            if d <= 0 or k < .45: out.append(f"{p}{r.choice(V)} {r.choice(['=', '+=', '-=', '='])} {num(2)}")
            elif k < .6: out.append(f"{p}print({num(2)}, {test(1)}, L)")
            elif k < .72: out.append(f"{p}L.append({num(1)})")
            elif k < .86: out += [f"{p}if {test(2)}:"] + block(d-1, ind+4) + ([f"{p}else:"] + block(d-1, ind+4) if r.random() < .5 else [])
            else: out += [f"{p}for i{d} in range({r.randint(0, 5)}):"] + block(d-1, ind+4)
        return out
    return '\n'.join(['a = 3', 'b = -2', 'c = 1.5', 'L = []'] + block(3, 0) + block(2, 0) + ['print(a, b, c, L)'])
def main():
    bad = []; ok = [p.strip('\n') for p in OK.split('\n---\n')]; er = [p.strip('\n') for p in BAD.split('\n---\n')]; rn = [rnd(s) for s in range(1500)]
    skip = lambda e: e and e[0] == 'SyntaxError'
    R = js(ok + er + rn); n = 0
    for i, (src, g) in enumerate(zip(ok + er + rn, R)):
        o, e = real(src)
        if i < len(ok) and skip(e): continue                       # 진짜 파이썬에서도 안 되는 줄은 건너뜀
        me = (g['e']['k'], g['e']['l']) if g['e'] else None; n += 1
        if e and e[0] in ('IndentationError', 'TabError'): e = ('SyntaxError', e[1])
        if e and e[0] == 'OverflowError' or me and me[0] == 'OverflowError': continue   # 아주 큰 수는 일부러 막아 둠
        if len(o) > 0 and any(len(w) > 15 and w.strip('-').isdigit() for w in o.replace(',', ' ').replace('[', ' ').replace(']', ' ').split()): continue
        if o != g['o'] or (e[0] if e else None) != (me[0] if me else None) or (e and e[0] != 'RecursionError' and e[1] != me[1]): bad.append((src, o[-300:], e, g['o'][-300:], g['e']))
    for b in bad[:int(os.environ.get('SHOW', 6))]: print('FAIL ----\n' + b[0][-500:] + '\n  진짜:', repr(b[1][-160:]), b[2], '\n  섬:  ', repr(b[3][-160:]), b[4])
    print(f'견준 것 {n} (직접 쓴 것 {len(ok) + len(er)}, 마구잡이 {len(rn)}) 다른 것 {len(bad)}')
    if os.environ.get('MSG'): [print(f"{g['e']['l']}번째 줄 | {g['e']['m']} | {g['e']['h']}   <- {s.splitlines()[max(0, g['e']['l'] - 1)] if g['e']['l'] else ''}") for s, g in zip(er, R[len(ok):]) if g['e']]
    print('모두 통과' if not bad else f'{len(bad)}개 실패'); sys.exit(bool(bad))
if __name__ == '__main__': main()
