"""Puzzlinn 스도쿠 스테이지 생성기: 해답이 하나뿐인 퍼즐을 만들고 풀이 기법으로 난이도를 매긴다."""
import random, json, sys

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

def main():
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

main()
