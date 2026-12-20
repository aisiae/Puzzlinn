"""Puzzlinn 스도쿠 스테이지 생성기: 해답이 하나뿐인 퍼즐을 만들고 풀이 기법으로 난이도를 매긴다.

실행:
  python tools/gen_sudoku.py --append 10   → sudoku-stages.js 뒤에 새 퍼즐 10개를 이어 붙여요 (매주 추가용)
                                             기존 퍼즐·번호는 한 글자도 바꾸지 않아요.
  python tools/gen_sudoku.py --check       → 모든 퍼즐이 해답 하나뿐이고 정답과 맞는지 검사
  python tools/gen_sudoku.py out.json      → 처음 60개를 만들 때 쓴 방식 (JSON으로 출력)
"""
import random, json, sys, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
STAGES_JS = os.path.join(HERE, '..', 'sudoku-stages.js')
# 매주 10판을 넣을 때 난이도 배분 (쉬움 2 · 보통 3 · 어려움 3 · 전문가 2)
WEEKLY_MIX = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3]
CLUES = {0: (36, 42), 1: (30, 35), 2: (25, 31), 3: (22, 28)}

R = range(9)
UNITS = [[(r, c) for c in R] for r in R] + [[(r, c) for r in R] for c in R] + \
        [[(br*3+i, bc*3+j) for i in range(3) for j in range(3)] for br in range(3) for bc in range(3)]
PEERS = {}
for r in R:
    for c in R:
        s = set()
        for u in UNITS:
            if (r, c) in u: s.update(u)
        s.discard((r, c)); PEERS[(r, c)] = s

def full_grid(rng):
    g = [[0]*9 for _ in R]
    cells = [(r, c) for r in R for c in R]
    def ok(r, c, v):
        return all(g[pr][pc] != v for pr, pc in PEERS[(r, c)])
    def bt(i):
        if i == 81: return True
        r, c = cells[i]
        vals = list(range(1, 10)); rng.shuffle(vals)
        for v in vals:
            if ok(r, c, v):
                g[r][c] = v
                if bt(i+1): return True
        g[r][c] = 0
        return False
    bt(0); return g

def count_solutions(g, limit=2):
    g = [row[:] for row in g]
    def cands(r, c):
        used = {g[pr][pc] for pr, pc in PEERS[(r, c)]}
        return [v for v in range(1, 10) if v not in used]
    n = 0
    def bt():
        nonlocal n
        best = None
        for r in R:
            for c in R:
                if g[r][c] == 0:
                    cs = cands(r, c)
                    if best is None or len(cs) < len(best[2]): best = (r, c, cs)
                    if not cs: return
        if best is None:
            n += 1; return
        r, c, cs = best
        for v in cs:
            g[r][c] = v; bt()
            if n >= limit: break
        g[r][c] = 0
    bt(); return n

def grade(g):
    """0=naked singles, 1=+hidden singles, 2=+pointing/pairs, 3=needs more"""
    cand = {}
    for r in R:
        for c in R:
            if g[r][c]: cand[(r, c)] = {g[r][c]}
            else:
                used = {g[pr][pc] for pr, pc in PEERS[(r, c)] if g[pr][pc]}
                cand[(r, c)] = set(range(1, 10)) - used
    solved = {k for k, v in cand.items() if g[k[0]][k[1]]}
    level = 0
    def place(cell, v):
        cand[cell] = {v}; solved.add(cell)
        for p in PEERS[cell]: cand[p].discard(v)
    while len(solved) < 81:
        progress = False
        for cell, cs in cand.items():
            if cell not in solved and len(cs) == 1:
                place(cell, next(iter(cs))); progress = True
        if progress: continue
        for u in UNITS:
            for v in range(1, 10):
                spots = [x for x in u if v in cand[x]]
                if len(spots) == 1 and spots[0] not in solved:
                    place(spots[0], v); progress = True; level = max(level, 1)
        if progress: continue
        # pointing / box-line
        for bi in range(18, 27):
            box = UNITS[bi]
            for v in range(1, 10):
                spots = [x for x in box if v in cand[x] and x not in solved]
                if len(spots) < 2: continue
                for line in UNITS[:18]:
                    if all(s in line for s in spots):
                        for x in line:
                            if x not in box and v in cand[x] and x not in solved:
                                cand[x].discard(v); progress = True
        for line in UNITS[:18]:
            for v in range(1, 10):
                spots = [x for x in line if v in cand[x] and x not in solved]
                if len(spots) < 2: continue
                for box in UNITS[18:]:
                    if all(s in box for s in spots):
                        for x in box:
                            if x not in line and v in cand[x] and x not in solved:
                                cand[x].discard(v); progress = True
        # naked pairs
        for u in UNITS:
            pairs = [x for x in u if len(cand[x]) == 2 and x not in solved]
            for i in range(len(pairs)):
                for j in range(i+1, len(pairs)):
                    if cand[pairs[i]] == cand[pairs[j]]:
                        for x in u:
                            if x not in (pairs[i], pairs[j]) and x not in solved and cand[x] & cand[pairs[i]]:
                                cand[x] -= cand[pairs[i]]; progress = True
        if progress: level = max(level, 2); continue
        return 3
    return level

def make(rng, target_level, clue_range):
    while True:
        sol = full_grid(rng)
        g = [row[:] for row in sol]
        cells = [(r, c) for r in R for c in R]; rng.shuffle(cells)
        lo, hi = clue_range
        clues = 81
        for (r, c) in cells:
            if clues <= lo: break
            # 대칭으로 두 칸씩 지움
            r2, c2 = 8-r, 8-c
            if g[r][c] == 0: continue
            keep = (g[r][c], g[r2][c2])
            g[r][c] = 0; g[r2][c2] = 0
            removed = 1 if (r, c) == (r2, c2) else 2
            if count_solutions(g) != 1 or grade(g) > target_level:
                g[r][c], g[r2][c2] = keep
            else:
                clues -= removed
        if lo <= clues <= hi and grade(g) == target_level:
            return g, sol, clues

def solve_one(g):
    """해답 하나를 찾아 81글자로 (count_solutions와 같은 탐색)"""
    g = [row[:] for row in g]
    def bt():
        best = None
        for r in R:
            for c in R:
                if g[r][c] == 0:
                    used = {g[pr][pc] for pr, pc in PEERS[(r, c)]}
                    cs = [v for v in range(1, 10) if v not in used]
                    if best is None or len(cs) < len(best[2]): best = (r, c, cs)
                    if not cs: return False
        if best is None: return True
        r, c, cs = best
        for v in cs:
            g[r][c] = v
            if bt(): return True
        g[r][c] = 0
        return False
    bt()
    return ''.join(str(v) for row in g for v in row)


def to_grid(p):
    return [[int(p[r*9+c]) for c in R] for r in R]


def read_stages():
    src = open(STAGES_JS, encoding='utf-8').read()
    pat = re.compile(r"\{ id: (\d+), diff: (\d), puzzle: '(\d{81})', solution: '(\d{81})' \}")
    return src, [dict(id=int(a), diff=int(b), puzzle=c, solution=d) for a, b, c, d in pat.findall(src)]


def check_stage(st):
    g = to_grid(st['puzzle'])
    if count_solutions(g) != 1: return 'not unique'
    if solve_one(g) != st['solution']: return 'solution mismatch'
    if any(p != '0' and p != q for p, q in zip(st['puzzle'], st['solution'])): return 'clue mismatch'
    if grade(g) != st['diff']: return 'grade %d != diff %d' % (grade(g), st['diff'])
    return None


def check_all():
    _, stages = read_stages()
    bad = 0
    ids = [s['id'] for s in stages]
    if ids != list(range(1, len(ids) + 1)):
        print('ids are not 1..N in order'); bad += 1
    if len({s['puzzle'] for s in stages}) != len(stages):
        print('duplicate puzzle'); bad += 1
    for st in stages:
        err = check_stage(st)
        if err:
            print('stage', st['id'], err); bad += 1
    print('sudoku: %d stages, %s' % (len(stages), 'OK' if not bad else '%d problems' % bad))
    return bad == 0


def append(count):
    src, stages = read_stages()
    start = len(stages) + 1
    seen = {s['puzzle'] for s in stages}
    new = []
    for k in range(count):
        sid = start + k
        lvl = WEEKLY_MIX[k % len(WEEKLY_MIX)]
        rng = random.Random(20261218 * 1000 + sid)  # 번호마다 시드가 정해져 있어 다시 돌려도 같은 퍼즐
        while True:
            g, sol, clues = make(rng, lvl, CLUES[lvl])
            p = ''.join(str(v) for row in g for v in row)
            if p not in seen: break
        seen.add(p)
        st = dict(id=sid, diff=lvl, puzzle=p, solution=''.join(str(v) for row in sol for v in row))
        err = check_stage(st)
        if err: raise SystemExit('stage %d failed check: %s' % (sid, err))
        new.append(st)
        print('sudoku', sid, 'diff', lvl, 'clues', clues, file=sys.stderr, flush=True)
    body = src.rstrip()
    assert body.endswith('];'), 'unexpected end of sudoku-stages.js'
    body = body[:-2].rstrip()
    lines = ',\n'.join("  { id: %d, diff: %d, puzzle: '%s', solution: '%s' }" % (s['id'], s['diff'], s['puzzle'], s['solution']) for s in new)
    body += ',\n' + lines + '\n];\n'
    total = len(stages) + len(new)
    body = re.sub(r'tools/gen_sudoku.py 로 만든 \d+개 퍼즐', 'tools/gen_sudoku.py 로 만든 %d개 퍼즐' % total, body, count=1)
    open(STAGES_JS, 'w', encoding='utf-8').write(body)
    print('sudoku: appended %d (now %d)' % (len(new), total))


def main():
    if '--check' in sys.argv:
        sys.exit(0 if check_all() else 1)
    if '--append' in sys.argv:
        append(int(sys.argv[sys.argv.index('--append') + 1]))
        return
    rng = random.Random(20261218)
    plan = [(0, (36, 42), 15), (1, (30, 35), 15), (2, (25, 31), 15), (3, (22, 28), 15)]
    stages = []
    for lvl, cr, n in plan:
        for i in range(n):
            g, sol, clues = make(rng, lvl, cr)
            stages.append({'d': lvl, 'p': ''.join(str(v) for row in g for v in row),
                           's': ''.join(str(v) for row in sol for v in row), 'clues': clues})
            print(lvl, i, clues, file=sys.stderr, flush=True)
    json.dump(stages, open(sys.argv[1], 'w'))


if __name__ == '__main__':
    main()
