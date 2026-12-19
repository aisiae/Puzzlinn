"""Puzzlinn 버섯 숲 스테이지 생성기.

50개 스테이지를 만들어 mushroom-stages.js 로 씁니다.
규칙: N×N 판, 색 구역 N개. 가로줄·세로줄·색 구역마다 버섯이 딱 1개.
      버섯끼리는 대각선을 포함해 맞닿으면 안 돼요.
      바위 칸(16스테이지부터)에는 버섯을 둘 수 없고, 바위마다 상하좌우로 맞닿은 칸에 버섯이 정확히 1개 있어야 해요.
모든 판은 해답이 하나뿐이고, 사람이 쓰는 추리 단계(아래 rate)만으로 풀리는지 확인해요.
판 크기는 난이도와 따로 섞여 나와요 (5×5 ~ 10×10). 뒤로 갈수록 바위가 늘고 더 어려운 추리 단계가 필요해요.

실행: python tools/gen_mushroom.py  (같은 결과가 나오도록 시드를 고정했어요)
"""
import json, os, random, sys

DIFFS = ['쉬움', '보통', '어려움', '전문가', '마스터']

# 판 크기: 점점 커지지 않고 스테이지마다 섞여 나와요 (Jiyoung 요청).
#   작은 판(5×5)과 두 배 정도 되는 판(7×7 이상)이 번갈아 나오도록 직접 정한 순서예요.
#   1·2스테이지는 튜토리얼이라 5×5로 고정. 난이도는 바위 수와 추리 단계로 올라가요.
SIZES = [
    5, 5, 6, 5, 7, 6, 5, 8, 6, 7,     # 쉬움
    6, 8, 5, 7, 9, 7, 6, 8, 5, 8,     # 보통 (16스테이지 바위 소개)
    7, 9, 6, 8, 5, 10, 7, 6, 9, 8,    # 어려움
    8, 6, 10, 7, 9, 6, 8, 10, 7, 9,   # 전문가
    9, 7, 10, 8, 6, 10, 9, 7, 8, 10,  # 마스터
]
# 작은 판에서 만들 수 있는 가장 어려운 추리 단계와 바위 수
LV_CAP = {5: 3, 6: 4}


def plan(sid):
    p = base_plan(sid)
    n = SIZES[sid - 1]
    lv_hi = min(p['lv'][1], LV_CAP.get(n, 5))
    rk_hi = min(p['rocks'][1], n - 3)
    p.update(n=n, lv=(min(p['lv'][0], lv_hi), lv_hi), rocks=(min(p['rocks'][0], rk_hi), rk_hi))
    return p


# 스테이지 설계: (크기, 바위 수 범위, 필요한 추리 단계 범위) — 크기는 위 SIZES가 덮어써요
#   추리 단계 1: 한 곳밖에 없는 줄/구역 채우기 · 2: 구역이 한 줄에 몰려 있으면 그 줄 나머지 지우기
#   3: 여기 두면 어떤 줄/구역이 비어 버리는 칸 지우기 · 4: 구역 k개가 줄 k개에 갇히는 경우
#   5: 하나 두어 보고 막히면 지우기 (한 단계 앞 내다보기)
#   1~50스테이지가 크기 → 바위 → 추리 단계 순으로 끊김 없이 점진적으로 어려워지도록 설계
def base_plan(sid):
    boss = sid % 10 == 0
    if sid <= 10:
        # 쉬움: 5×5 (Lv1→Lv2) → 6×6 (Lv2→Lv3)
        if sid <= 2:
            return dict(diff=0, n=5, rocks=(0, 0), lv=(1, 1), boss=False)
        if sid <= 4:
            return dict(diff=0, n=5, rocks=(0, 0), lv=(2, 2), boss=False)
        if sid <= 7:
            return dict(diff=0, n=6, rocks=(0, 0), lv=(2, 2), boss=False)
        return dict(diff=0, n=6, rocks=(0, 0), lv=(3, 3), boss=boss)
    if sid <= 20:
        # 보통: 6×6 (Lv3) → 7×7 (Lv3) → 7×7 바위 도입 (1→2→3개, Lv3)
        if sid <= 13:
            return dict(diff=1, n=6, rocks=(0, 0), lv=(3, 3), boss=False)
        if sid <= 15:
            return dict(diff=1, n=7, rocks=(0, 0), lv=(3, 3), boss=False)
        if sid == 16:
            return dict(diff=1, n=7, rocks=(1, 1), lv=(3, 3), boss=False)
        if sid <= 18:
            return dict(diff=1, n=7, rocks=(2, 2), lv=(3, 3), boss=False)
        return dict(diff=1, n=7, rocks=(2, 3), lv=(3, 3), boss=boss)
    if sid <= 30:
        # 어려움: 7×7 (Lv3→Lv4) → 8×8 (Lv4)
        if sid <= 22:
            return dict(diff=2, n=7, rocks=(2, 3), lv=(3, 3), boss=False)
        if sid <= 25:
            return dict(diff=2, n=7, rocks=(3, 4), lv=(4, 4), boss=False)
        return dict(diff=2, n=8, rocks=(3, 4), lv=(4, 4), boss=boss)
    if sid <= 40:
        # 전문가: 8×8 (Lv4→Lv5) → 9×9 (Lv4→Lv5)
        if sid <= 32:
            return dict(diff=3, n=8, rocks=(3, 4), lv=(4, 4), boss=False)
        if sid <= 35:
            return dict(diff=3, n=8, rocks=(4, 5), lv=(5, 5), boss=False)
        if sid <= 37:
            return dict(diff=3, n=9, rocks=(4, 5), lv=(4, 4), boss=False)
        return dict(diff=3, n=9, rocks=(4, 5), lv=(5, 5), boss=boss)
    # 마스터: 9×9 (Lv5) → 10×10 (Lv5)
    if sid <= 46:
        return dict(diff=4, n=9, rocks=(4, 6), lv=(5, 5), boss=False)
    return dict(diff=4, n=10, rocks=(5, 6), lv=(5, 5), boss=boss)


# ---------------------------------------------------------------------------
# 판 만들기
# ---------------------------------------------------------------------------
def random_solution(n, rnd):
    """가로·세로 하나씩, 위아래 줄끼리 열 차이가 2 이상인 배치"""
    while True:
        cols = list(range(n))
        sol = []
        ok = True
        for r in range(n):
            cand = [c for c in cols if not sol or abs(c - sol[-1]) > 1]
            if not cand:
                ok = False
                break
            c = rnd.choice(cand)
            sol.append(c)
            cols.remove(c)
        if ok:
            return sol


def orth(n, r, c):
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        rr, cc = r + dr, c + dc
        if 0 <= rr < n and 0 <= cc < n:
            yield rr, cc


def grow_regions(n, sol, rnd):
    """버섯 자리마다 씨앗을 두고 무작위로 넓혀 구역을 나눠요"""
    reg = [[-1] * n for _ in range(n)]
    frontier = []
    for r in range(n):
        reg[r][sol[r]] = r
    weights = [rnd.uniform(0.6, 1.8) for _ in range(n)]
    left = n * n - n
    while left:
        # 구역마다 넓어질 칸 모으기
        opts = []
        for r in range(n):
            for c in range(n):
                if reg[r][c] >= 0:
                    g = reg[r][c]
                    for rr, cc in orth(n, r, c):
                        if reg[rr][cc] < 0:
                            opts.append((g, rr, cc))
        tot = sum(weights[g] for g, _, _ in opts)
        x = rnd.uniform(0, tot)
        for g, rr, cc in opts:
            x -= weights[g]
            if x <= 0:
                break
        reg[rr][cc] = g
        left -= 1
    return reg


def connected_without(reg, n, g, skip):
    cells = [(r, c) for r in range(n) for c in range(n) if reg[r][c] == g and (r, c) != skip]
    if not cells:
        return False
    seen = {cells[0]}
    st = [cells[0]]
    while st:
        r, c = st.pop()
        for rr, cc in orth(n, r, c):
            if (rr, cc) not in seen and (rr, cc) != skip and reg[rr][cc] == g:
                seen.add((rr, cc))
                st.append((rr, cc))
    return len(seen) == len(cells)


# ---------------------------------------------------------------------------
# 해답 세기 (최대 limit 개까지)
# ---------------------------------------------------------------------------
def solve(n, reg, rocks, limit=2):
    rockset = set(rocks)
    rocks_by_row = {}
    for (r, c) in rocks:
        rocks_by_row.setdefault(r, []).append(c)
    out = []
    cols = [-1] * n

    def rock_ok(r):
        for c in rocks_by_row.get(r, []):
            k = 0
            if r > 0 and cols[r - 1] == c: k += 1
            if r + 1 < n and cols[r + 1] == c: k += 1
            if cols[r] in (c - 1, c + 1): k += 1
            if k != 1:
                return False
        return True

    def rec(r, used_c, used_g):
        if len(out) >= limit:
            return
        if r == n:
            if n - 1 >= 0 and not rock_ok(n - 1):
                return
            out.append(cols[:])
            return
        for c in range(n):
            if used_c >> c & 1 or (r, c) in rockset:
                continue
            g = reg[r][c]
            if used_g >> g & 1:
                continue
            if r and abs(c - cols[r - 1]) <= 1:
                continue
            cols[r] = c
            if r >= 1 and not rock_ok(r - 1):
                continue
            rec(r + 1, used_c | 1 << c, used_g | 1 << g)
        cols[r] = -1

    rec(0, 0, 0)
    return out


# ---------------------------------------------------------------------------
# 사람처럼 풀어 보며 난이도 재기
# ---------------------------------------------------------------------------
class Contradiction(Exception):
    pass


class Logic:
    def __init__(self, n, reg, rocks):
        self.n = n
        self.reg = reg
        self.rocks = set(rocks)
        self.cand = set((r, c) for r in range(n) for c in range(n) if (r, c) not in self.rocks)
        self.placed = set()
        self.units = []
        for i in range(n):
            self.units.append([(i, c) for c in range(n)])
            self.units.append([(r, i) for r in range(n)])
        for g in range(n):
            self.units.append([(r, c) for r in range(n) for c in range(n) if reg[r][c] == g])
        self.rock_nb = {k: list(orth(n, *k)) for k in self.rocks}

    def copy(self):
        o = Logic.__new__(Logic)
        o.n, o.reg, o.rocks, o.units, o.rock_nb = self.n, self.reg, self.rocks, self.units, self.rock_nb
        o.cand = set(self.cand)
        o.placed = set(self.placed)
        return o

    def kills(self, cell):
        r, c = cell
        n = self.n
        g = self.reg[r][c]
        out = set()
        for x in range(n):
            out.add((r, x))
            out.add((x, c))
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                out.add((r + dr, c + dc))
        for k in self.cand:
            if self.reg[k[0]][k[1]] == g:
                out.add(k)
        # 바위 옆에 두면, 그 바위의 다른 이웃 칸은 못 써요
        for rk, nb in self.rock_nb.items():
            if cell in nb:
                out.update(nb)
        out.discard(cell)
        return out

    def place(self, cell):
        if cell not in self.cand:
            raise Contradiction()
        self.placed.add(cell)
        self.cand.discard(cell)
        self.cand -= self.kills(cell)

    def check(self):
        for u in self.units:
            if not any(k in self.placed for k in u) and not any(k in self.cand for k in u):
                raise Contradiction()
        for rk, nb in self.rock_nb.items():
            m = sum(1 for k in nb if k in self.placed)
            if m > 1 or (m == 0 and not any(k in self.cand for k in nb)):
                raise Contradiction()

    def done(self):
        return len(self.placed) == self.n

    # --- 단계 1: 한 곳밖에 없는 곳 채우기 (줄·구역·바위)
    def step1(self):
        for u in self.units:
            if any(k in self.placed for k in u):
                continue
            cs = [k for k in u if k in self.cand]
            if len(cs) == 1:
                self.place(cs[0])
                return True
        for rk, nb in self.rock_nb.items():
            if any(k in self.placed for k in nb):
                continue
            cs = [k for k in nb if k in self.cand]
            if len(cs) == 1:
                self.place(cs[0])
                return True
        return False

    def open_units(self):
        rows, cols, regs = [], [], []
        n = self.n
        for i in range(n):
            if not any(k[0] == i for k in self.placed):
                rows.append(i)
            if not any(k[1] == i for k in self.placed):
                cols.append(i)
        pg = set(self.reg[r][c] for r, c in self.placed)
        regs = [g for g in range(n) if g not in pg]
        return rows, cols, regs

    def group_cands(self):
        rows, cols, regs = self.open_units()
        by = {('r', i): set() for i in rows}
        by.update({('c', i): set() for i in cols})
        by.update({('g', g): set() for g in regs})
        for (r, c) in self.cand:
            if ('r', r) in by: by[('r', r)].add((r, c))
            if ('c', c) in by: by[('c', c)].add((r, c))
            g = self.reg[r][c]
            if ('g', g) in by: by[('g', g)].add((r, c))
        return by

    # --- 단계 2: 한 구역이 한 줄 안에 몰려 있으면(또는 반대) 그 줄의 나머지 지우기
    def step2(self):
        by = self.group_cands()
        for a, sa in by.items():
            if not sa:
                continue
            for b, sb in by.items():
                if a[0] == b[0] or not sb:
                    continue
                if sa <= sb and sb - sa:
                    self.cand -= (sb - sa)
                    return True
        return False

    # --- 단계 3: 두면 어떤 줄/구역/바위가 막혀 버리는 칸 지우기
    def step3(self):
        by = self.group_cands()
        rock_open = {rk: set(k for k in nb if k in self.cand) for rk, nb in self.rock_nb.items()
                     if not any(k in self.placed for k in nb)}
        for cell in sorted(self.cand):
            ks = self.kills(cell) | {cell}
            for key, s in by.items():
                if cell in s:
                    continue
                if s and s <= ks:
                    self.cand.discard(cell)
                    return True
            for rk, s in rock_open.items():
                if cell in s:
                    continue
                if s <= ks:
                    self.cand.discard(cell)
                    return True
        return False

    # --- 단계 4: 구역 k개가 줄 k개 안에 갇히면 그 줄의 다른 칸 지우기 (반대도)
    def step4(self):
        from itertools import combinations
        by = self.group_cands()
        kinds = {'r': [], 'c': [], 'g': []}
        for key, s in by.items():
            kinds[key[0]].append((key[1], s))
        for A, B in (('g', 'r'), ('g', 'c'), ('r', 'g'), ('c', 'g'), ('r', 'c'), ('c', 'r')):
            la = kinds[A]
            if A in 'rc' and B in 'rc':
                continue  # 줄과 줄 사이는 항상 성립해서 의미 없음
            lb = dict(kinds[B])
            for k in range(2, max(2, len(la) - 1) + 1):
                if k >= len(la):
                    break
                for combo in combinations(la, k):
                    cells = set().union(*[s for _, s in combo])
                    if B == 'r':
                        idx = set(r for r, c in cells)
                    elif B == 'c':
                        idx = set(c for r, c in cells)
                    else:
                        idx = set(self.reg[r][c] for r, c in cells)
                    if len(idx) == k:
                        extra = set()
                        for i in idx:
                            extra |= lb.get(i, set())
                        extra -= cells
                        if extra:
                            self.cand -= extra
                            return True
        return False

    # --- 단계 5: 하나 두어 보고 1~3단계로 막히면 지우기
    def step5(self):
        for cell in sorted(self.cand):
            t = self.copy()
            try:
                t.place(cell)
                t.check()
                while not t.done():
                    if not (t.step1() or t.step2() or t.step3()):
                        break
                    t.check()
            except Contradiction:
                self.cand.discard(cell)
                return True
        return False


def rate(n, reg, rocks):
    """필요한 가장 높은 추리 단계와 그 단계를 쓴 횟수. 못 풀면 (99, 0)"""
    L = Logic(n, reg, rocks)
    steps = [L.step1, L.step2, L.step3, L.step4, L.step5]
    hi = 0
    count_hi = 0
    try:
        while not L.done():
            L.check()
            for i, f in enumerate(steps):
                if f():
                    lv = i + 1
                    if lv > hi:
                        hi, count_hi = lv, 1
                    elif lv == hi:
                        count_hi += 1
                    break
            else:
                return 99, 0
        L.check()
    except Contradiction:
        return 99, 0
    return hi, count_hi


# ---------------------------------------------------------------------------
# 해답이 하나가 되도록 고치기
# ---------------------------------------------------------------------------
def fix_by_regions(n, reg, sol, rnd, rocks=(), tries=60):
    true_cells = set((r, sol[r]) for r in range(n))
    for _ in range(tries):
        sols = solve(n, reg, rocks, 2)
        if len(sols) == 1:
            return True
        alt = [s for s in sols if s != sol][0]
        diff = [(r, alt[r]) for r in range(n) if alt[r] != sol[r]]
        rnd.shuffle(diff)
        moved = False
        for (r, c) in diff:
            if (r, c) in true_cells:
                continue
            g = reg[r][c]
            nbs = list(set(reg[rr][cc] for rr, cc in orth(n, r, c)) - {g})
            rnd.shuffle(nbs)
            if not nbs or not connected_without(reg, n, g, (r, c)):
                continue
            reg[r][c] = nbs[0]
            moved = True
            break
        if not moved:
            return False
    return len(solve(n, reg, rocks, 2)) == 1


def rock_ok_cell(n, sol, cell, rocks):
    r, c = cell
    if sol[r] == c:
        return False
    m = sum(1 for rr, cc in orth(n, r, c) if sol[rr] == cc)
    if m != 1:
        return False
    # 바위끼리 붙지 않게
    for rr, cc in orth(n, r, c):
        if (rr, cc) in rocks:
            return False
    return True


def add_rocks(n, reg, sol, rnd, lo, hi):
    """다른 해답을 막는 바위부터 놓고, 모자라면 더 놓아요"""
    rocks = []
    cands = [(r, c) for r in range(n) for c in range(n)]
    for _ in range(40):
        sols = solve(n, reg, rocks, 2)
        if len(sols) == 1:
            break
        if len(rocks) >= hi:
            return None
        alt = [s for s in sols if s != sol][0]
        good = []
        for cell in cands:
            if cell in rocks or not rock_ok_cell(n, sol, cell, rocks):
                continue
            r, c = cell
            # 다른 해답에서는 이 바위 규칙이 깨지는가
            if alt[r] == c:
                good.append(cell)
                continue
            m = sum(1 for rr, cc in orth(n, r, c) if alt[rr] == cc)
            if m != 1:
                good.append(cell)
        if not good:
            return None
        rocks.append(rnd.choice(good))
    if len(solve(n, reg, rocks, 2)) != 1:
        return None
    if len(rocks) < lo:
        return None
    return rocks


def make_stage(sid, rnd):
    p = plan(sid)
    n = p['n']
    lo, hi = p['lv']
    best = None
    for attempt in range(4000):
        sol = random_solution(n, rnd)
        reg = grow_regions(n, sol, rnd)
        if p['rocks'][1] > 0:
            # 바위가 꼭 필요하도록: 바위 없이는 해답이 여럿인 판에 바위를 더해 하나로 만들어요
            pre = solve(n, reg, [], 2)
            if len(pre) < 2:
                continue
            rocks = add_rocks(n, reg, sol, rnd, *p['rocks'])
            if rocks is None:
                continue
        else:
            rocks = []
            if not fix_by_regions(n, reg, sol, rnd):
                continue
        # 한 구역이 너무 크면 보기 안 좋아서 다시 (가장 큰 구역 ≤ 2n-2칸)
        sizes = [sum(row.count(g) for row in reg) for g in range(n)]
        if max(sizes) > 2 * n - 2:
            continue
        lv, cnt = rate(n, reg, rocks)
        if lv == 99:
            continue
        # 어려움부터는 짝수 판과 보스 판이 범위의 가장 어려운 단계를 쓰도록 (마스터는 모든 판)
        want_hi = p['diff'] >= 2 and (sid % 2 == 0 or p['boss'] or p['diff'] == 4)
        if want_hi and lv != hi and attempt < 3000:
            continue
        if lo <= lv <= hi:
            score = (lv, cnt)
            if best is None or (p['boss'] and score > best[0]) or (not p['boss']):
                best = (score, sol, reg, rocks)
            if not p['boss'] or attempt > 60:
                break
    if best is None:
        raise RuntimeError(f'stage {sid}: 조건에 맞는 판을 못 찾았어요')
    (lv, cnt), sol, reg, rocks = best
    return {
        'id': sid,
        'diff': p['diff'],
        'boss': p['boss'],
        'n': n,
        'regions': [''.join(chr(65 + g) for g in row) for row in reg],
        'rocks': [[r, c] for r, c in sorted(rocks)],
        'sol': sol,
        'level': lv,
        '_cnt': cnt,
    }


def main():
    rnd = random.Random(20261219)
    raw = []
    for sid in range(1, 51):
        st = make_stage(sid, rnd)
        raw.append(st)
        print(f"gen {sid:2d}/50 n={st['n']} rocks={len(st['rocks'])} lv={st['level']} cnt={st['_cnt']}", file=sys.stderr, flush=True)
    # 같은 (난이도, 크기, 바위 여부, 추리 단계) 구간 안에서도 복잡한 순으로 정렬해 난이도가 매끄럽게 올라가게
    stages = []
    i = 0
    while i < len(raw):
        key = lambda s: (s['diff'], s['n'], len(s['rocks']) > 0, s['level'])  # 크기가 섞여 있어 대부분 한 판짜리 구간
        j = i + 1
        while j < len(raw) and key(raw[j]) == key(raw[i]):
            j += 1
        chunk = raw[i:j]
        chunk.sort(key=lambda s: (len(s['rocks']), s['_cnt']))
        for k, s in enumerate(chunk):
            sid = i + k + 1
            s['id'] = sid
            s['boss'] = (sid % 10 == 0)
            cnt = s.pop('_cnt')
            stages.append(s)
            print(f"{sid:2d} diff={s['diff']} n={s['n']} rocks={len(s['rocks'])} level={s['level']} cnt={cnt}{' BOSS' if s['boss'] else ''}", file=sys.stderr)
        i = j
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.join(here, '..', 'mushroom-stages.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* =========================================================\n')
        f.write('   버섯 숲 — 스테이지 데이터 (mushroom-stages.js)\n')
        f.write('   ---------------------------------------------------------\n')
        f.write('   tools/gen_mushroom.py 로 만든 50개 스테이지입니다. 직접 고치지 말고 생성기를 고쳐 주세요.\n')
        f.write('   n       : 판 크기 (n×n, 색 구역도 n개)\n')
        f.write('   regions : 줄마다 칸의 구역 글자 (A, B, C…)\n')
        f.write('   rocks   : 바위 칸 [줄, 칸] · 바위마다 상하좌우로 맞닿은 버섯이 정확히 1개\n')
        f.write('   sol     : 정답 (줄마다 버섯이 있는 칸 번호) · 해답은 하나뿐\n')
        f.write('   level   : 풀 때 필요한 가장 어려운 추리 단계 (1~5) · boss : 10판마다 보스 (상자 보상)\n')
        f.write('========================================================= */\n')
        f.write('window.MUSHROOM_DIFFICULTIES = ' + json.dumps(DIFFS, ensure_ascii=False) + ';\n')
        f.write('window.MUSHROOM_STAGES = [\n')
        f.write(',\n'.join('  ' + json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in stages))
        f.write('\n];\n')


if __name__ == '__main__':
    main()
