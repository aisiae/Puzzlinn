"""Puzzlinn 헥사 스테이지 생성기.

50개 스테이지를 만들어 honeycomb-stages.js 로 씁니다.
뒤로 갈수록 색 수가 늘고, 판이 좁아지거나 구멍·미리 놓인 더미가 생기고, 목표 장수가 커져요.
실행: python tools/gen_honeycomb.py  (같은 결과가 나오도록 시드를 고정했어요)
난이도 점검: node tools/sim_honeycomb.js  (자동 플레이로 스테이지마다 깰 확률을 봅니다)
"""
import json, random, os

DIFFS = ['쉬움', '보통', '어려움', '전문가', '마스터']


def hexagon(R):
    return [(q, r) for r in range(-R, R + 1) for q in range(-R, R + 1) if abs(q + r) <= R]


def rect(w, h):
    """가로 w칸, 세로 h줄의 지그재그 직사각형 (가운데 정렬)"""
    out = []
    for row in range(h):
        r = row - h // 2
        for col in range(w):
            q = col - w // 2 - (r - (r & 1)) // 2
            out.append((q, r))
    return out


def diamond(R):
    return [(q, r) for q in range(-R, R + 1) for r in range(-R, R + 1)]


def flower():
    """가운데 + 꽃잎 여섯 개 모양"""
    base = set(hexagon(3))
    for c in [(3, 0), (-3, 0), (0, 3), (0, -3), (3, -3), (-3, 3)]:
        base.discard(c)
    return sorted(base)


def remove(cells, holes):
    hs = set(holes)
    return [c for c in cells if c not in hs]


def ring(R):
    return [c for c in hexagon(R) if max(abs(c[0]), abs(c[1]), abs(c[0] + c[1])) == R]


def butterfly():
    """가운데가 잘록한 나비(리본) 모양 (25칸)"""
    base = set(rect(7, 5))
    # 위아래 가운데를 파내어 나비 모양으로
    for c in [(0, -2), (1, -2), (0, -1), (0, 2), (-1, 2), (0, 1)]:
        base.discard(c)
    # 양쪽 끝 모서리 정리
    for c in [(-3, -2), (4, -2), (-4, 2), (3, 2)]:
        base.discard(c)
    return sorted(base)


def twin():
    """육각형 두 개가 맞닿은 땅콩/쌍둥이 벌집 모양 (24칸)"""
    left = {(q - 1, r) for (q, r) in hexagon(2) if q <= 1}
    right = {(q + 2, r) for (q, r) in hexagon(2) if q >= -1}
    return sorted(left | right)


def clover():
    """세 잎 클로버 모양 (25칸)"""
    centers = [(0, 0), (1, -2), (-2, 1), (1, 1)]
    out = set()
    for cq, cr in centers:
        for q, r in hexagon(1):
            out.add((cq + q, cr + r))
    return sorted(out)


def heart():
    """하트 모양 벌집 (24칸)"""
    pts = [
        # 윗 봉우리 두 개
        (-1, -2), (0, -2), (2, -2), (3, -2),
        # 두 번째 줄
        (-2, -1), (-1, -1), (0, -1), (1, -1), (2, -1), (3, -1),
        # 가운데 넓은 줄
        (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0),
        # 아래로 좁아짐
        (-2, 1), (-1, 1), (0, 1), (1, 1),
        (-2, 2), (-1, 2), (0, 2),
        (-2, 3), (-1, 3),
    ]
    return sorted(set(pts))


def arch():
    """말굽/아치 모양 벌집 (24칸)"""
    base = set(hexagon(3))
    for c in [(0, 0), (0, 1), (-1, 1), (0, 2), (-1, 2), (-2, 2), (0, 3), (-1, 3), (-2, 3), (-3, 3),
              (1, 2), (1, 1), (-2, 1)]:
        base.discard(c)
    return sorted(base)


def crown():
    """세 봉우리 왕관 모양 (26칸)"""
    pts = [
        # 세 봉우리
        (-1, -2), (1, -2), (3, -2),
        # 윗줄
        (-1, -1), (0, -1), (1, -1), (2, -1), (3, -1),
        # 몸통
        (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (3, 0),
        (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (3, 1),
        (-3, 2), (-2, 2), (-1, 2), (0, 2), (1, 2), (2, 2),
    ]
    return sorted(set(pts))


def star6():
    """여섯 꼭지 별 모양 (31칸)"""
    base = set(hexagon(2))
    tips = [
        (3, -1), (3, -2),
        (-3, 1), (-3, 2),
        (1, -3), (2, -3),
        (-1, 3), (-2, 3),
        (2, 1), (1, 2),
        (-2, -1), (-1, -2),
    ]
    return sorted(base | set(tips))


def windmill():
    """바람개비(삼엽) 모양 (28칸)"""
    base = set(hexagon(2))
    blades = [
        (2, -3), (3, -3), (3, -2),
        (-3, 2), (-3, 3), (-2, 3),
        (1, 2), (0, 3), (-1, 3),
    ]
    return sorted(base | set(blades))


def bridge():
    """가운데 다리로 이어진 두 섬 모양 (27칸)"""
    base = set(hexagon(3))
    # 위아래 쐐기형 구멍을 파서 가운데 다리만 남김
    for c in [(1, -3), (2, -3), (1, -2), (0, -2), (0, -1),
              (-1, 3), (-2, 3), (-1, 2), (0, 2), (0, 1)]:
        base.discard(c)
    return sorted(base)


def frame():
    """가운데가 뚫린 직사각 액자 모양 (26칸)"""
    base = set(rect(6, 5))
    for c in [(0, 0), (-1, 0), (0, -1), (0, 1)]:
        base.discard(c)
    return sorted(base)


def check_connected(name, cells):
    """모든 칸이 하나로 이어져 있는지 확인"""
    cs = set(cells)
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1)]
    seen = {cells[0]}
    stack = [cells[0]]
    while stack:
        q, r = stack.pop()
        for dq, dr in dirs:
            nb = (q + dq, r + dr)
            if nb in cs and nb not in seen:
                seen.add(nb)
                stack.append(nb)
    if len(seen) != len(cs):
        raise ValueError(f'Shape {name} is disconnected ({len(seen)}/{len(cs)})')


# 판 모양 사전 (이름 → 칸 목록)
SHAPES = {
    'hex2': hexagon(2),                                            # 19칸
    'hex2-hole': remove(hexagon(2), [(0, 0)]),                     # 18칸 (작은 도넛)
    'hex2+': hexagon(2) + [(3, -1), (-3, 1), (1, -3), (-1, 3), (2, 1), (-2, -1)],  # 25칸
    'hex2b': remove(hexagon(2) + [(3, -1), (-3, 1), (1, -3), (-1, 3), (2, 1), (-2, -1)], [(0, 0)]),  # 24칸
    'twin': twin(),                                                # 24칸 (쌍둥이 벌집)
    'clover': clover(),                                            # 25칸 (세 잎 클로버)
    'butterfly': butterfly(),                                      # 25칸 (나비)
    'heart': heart(),                                              # 24칸 (하트)
    'arch': arch(),                                                # 24칸 (아치/말굽)
    'crown': crown(),                                              # 26칸 (왕관)
    'star6': star6(),                                              # 31칸 (6각 별)
    'windmill': windmill(),                                        # 28칸 (바람개비)
    'bridge': bridge(),                                            # 27칸 (다리)
    'frame': frame(),                                              # 26칸 (액자)
    'rect5x5': rect(5, 5),                                         # 25칸
    'rect6x4': rect(6, 4),                                         # 24칸
    'rect6x5': rect(6, 5),                                         # 30칸
    'rect5x6': rect(5, 6),                                         # 30칸
    'diamond': diamond(2),                                         # 25칸
    'flower': flower(),                                            # 31칸
    'hex3': hexagon(3),                                            # 37칸
    'hex3-core': remove(hexagon(3), [(0, 0)]),                     # 36칸
    'hex3-ring': remove(hexagon(3), hexagon(1)),                   # 30칸 (도넛 링)
    'hex3-tri': remove(hexagon(3), [(2, -1), (-1, 2), (-1, -1)]),  # 34칸 (삼각 구멍 3개)
    'hex3-y': remove(hexagon(3), [(0, 0), (2, 0), (-2, 2), (0, -2)]),  # 33칸
}

for _name, _cells in SHAPES.items():
    check_connected(_name, _cells)

# 스테이지 표: (판, 색 수, 목표 장수, 최소·최대 더미, 겹 확률, 맞춤 확률, 미리 놓을 더미 수)
# 10판마다 한 난이도. 10·20·30·40·50 은 보스 판 (목표가 크고 상자 보상)
# 초반부터 5색·미리 놓인 더미 4개·다양한 벌집 모양으로 시작해 확실한 긴장감을 줍니다.
TABLE = [
    # 쉬움 1–10 : 색 5~7, 처음부터 다양한 벌집 모양 + 미리 놓인 더미
    ('hex2', 5, 70, 3, 6, (0.35, 0.48, 0.17), 0.20, 4),
    ('twin', 5, 80, 3, 6, (0.34, 0.48, 0.18), 0.18, 4),
    ('clover', 5, 90, 3, 6, (0.32, 0.48, 0.20), 0.16, 4),
    ('butterfly', 6, 90, 3, 6, (0.32, 0.48, 0.20), 0.15, 4),
    ('heart', 6, 100, 3, 6, (0.30, 0.50, 0.20), 0.14, 4),
    ('hex2-hole', 5, 100, 3, 6, (0.30, 0.50, 0.20), 0.16, 4),
    ('crown', 6, 110, 3, 7, (0.30, 0.50, 0.20), 0.12, 5),
    ('star6', 6, 120, 3, 7, (0.28, 0.50, 0.22), 0.12, 5),
    ('flower', 7, 130, 3, 7, (0.28, 0.50, 0.22), 0.10, 5),
    ('hex3', 7, 170, 3, 7, (0.28, 0.50, 0.22), 0.10, 6),
    # 보통 11–20 : 색 7
    ('arch', 7, 100, 3, 7, (0.30, 0.50, 0.20), 0.12, 4),
    ('hex3-tri', 7, 120, 3, 7, (0.30, 0.50, 0.20), 0.12, 5),
    ('windmill', 7, 120, 3, 7, (0.30, 0.50, 0.20), 0.11, 5),
    ('bridge', 7, 120, 3, 7, (0.29, 0.50, 0.21), 0.10, 5),
    ('diamond', 7, 120, 3, 7, (0.29, 0.50, 0.21), 0.10, 5),
    ('frame', 7, 110, 3, 7, (0.29, 0.50, 0.21), 0.10, 4),
    ('butterfly', 7, 120, 3, 7, (0.28, 0.50, 0.22), 0.10, 5),
    ('hex3-ring', 7, 130, 3, 7, (0.28, 0.50, 0.22), 0.09, 5),
    ('rect6x5', 7, 150, 3, 7, (0.28, 0.50, 0.22), 0.09, 6),
    ('hex3', 7, 190, 3, 7, (0.28, 0.50, 0.22), 0.08, 7),
    # 어려움 21–30 : 색 7~8
    ('hex3-core', 7, 130, 3, 7, (0.30, 0.50, 0.20), 0.10, 4),
    ('twin', 7, 120, 3, 7, (0.30, 0.50, 0.20), 0.10, 4),
    ('crown', 7, 130, 3, 7, (0.30, 0.50, 0.20), 0.09, 5),
    ('hex3-y', 7, 140, 3, 7, (0.28, 0.50, 0.22), 0.08, 5),
    ('clover', 7, 120, 3, 7, (0.28, 0.50, 0.22), 0.08, 4),
    ('star6', 8, 140, 3, 7, (0.28, 0.50, 0.22), 0.08, 5),
    ('bridge', 8, 130, 3, 7, (0.28, 0.50, 0.22), 0.07, 5),
    ('heart', 8, 120, 3, 7, (0.28, 0.50, 0.22), 0.07, 5),
    ('hex3-tri', 8, 160, 3, 8, (0.28, 0.50, 0.22), 0.05, 6),
    ('hex3', 8, 200, 3, 8, (0.28, 0.50, 0.22), 0.05, 7),
    # 전문가 31–40 : 색 8~9
    ('windmill', 8, 140, 3, 7, (0.28, 0.50, 0.22), 0.07, 5),
    ('frame', 8, 130, 3, 7, (0.28, 0.50, 0.22), 0.07, 5),
    ('flower', 8, 140, 3, 8, (0.28, 0.50, 0.22), 0.06, 5),
    ('arch', 8, 120, 3, 7, (0.28, 0.50, 0.22), 0.06, 4),
    ('hex3-y', 8, 150, 3, 8, (0.26, 0.50, 0.24), 0.05, 6),
    ('rect5x6', 8, 150, 3, 8, (0.26, 0.50, 0.24), 0.05, 6),
    ('hex3-ring', 8, 150, 3, 8, (0.26, 0.50, 0.24), 0.04, 6),
    ('hex2b', 8, 120, 3, 7, (0.26, 0.50, 0.24), 0.04, 4),
    ('star6', 9, 170, 3, 8, (0.26, 0.50, 0.24), 0.03, 7),
    ('hex3', 9, 220, 3, 8, (0.26, 0.50, 0.24), 0.03, 8),
    # 마스터 41–50 : 색 9
    ('hex3-core', 9, 150, 3, 8, (0.25, 0.50, 0.25), 0.05, 6),
    ('butterfly', 9, 140, 3, 8, (0.25, 0.50, 0.25), 0.04, 5),
    ('crown', 9, 150, 3, 8, (0.25, 0.50, 0.25), 0.04, 6),
    ('hex3-tri', 9, 160, 3, 8, (0.25, 0.50, 0.25), 0.03, 6),
    ('bridge', 9, 140, 3, 8, (0.25, 0.50, 0.25), 0.03, 5),
    ('hex3-ring', 9, 160, 3, 8, (0.25, 0.50, 0.25), 0.02, 7),
    ('windmill', 9, 160, 3, 8, (0.25, 0.50, 0.25), 0.02, 7),
    ('flower', 9, 180, 3, 8, (0.25, 0.50, 0.25), 0.02, 8),
    ('frame', 9, 170, 3, 8, (0.25, 0.50, 0.25), 0.01, 7),
    ('hex3', 9, 250, 3, 8, (0.25, 0.50, 0.25), 0.0, 9),
]


def pre_stacks(rng, cells, n, colors):
    """미리 놓인 더미: 서로 이웃해도 맨 위 색이 겹치지 않게 (시작하자마자 합쳐지지 않도록)"""
    idx = {c: i for i, c in enumerate(cells)}
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1)]
    order = list(range(len(cells)))
    rng.shuffle(order)
    out = {}
    for i in order:
        if len(out) >= n:
            break
        q, r = cells[i]
        near_tops = {out[idx[(q + dq, r + dr)]][-1] for dq, dr in dirs if idx.get((q + dq, r + dr)) in out}
        if len(near_tops) >= 2:  # 너무 몰리지 않게
            continue
        segs = rng.randint(2, 3)
        stack, last = [], -1
        for _ in range(segs):
            c = rng.randrange(colors)
            while c == last:
                c = rng.randrange(colors)
            stack += [c] * rng.randint(1, 3)
            last = c
        if stack[-1] in near_tops:
            continue
        out[i] = stack
    return [[i, s] for i, s in sorted(out.items())]


# 난이도별로 자동 플레이어가 깨야 하는 비율 (sim_honeycomb.js --tune 결과로 목표를 깎을 때 씀)
# 사람은 아이템(망치·새로 뽑기·옮기기)을 쓸 수 있으니 자동 플레이어 기준보다 실제로는 조금 쉬워요.
WIN_RATE = [1.0, 0.95, 0.88, 0.8, 0.7]


def load_tuning():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'honeycomb-tuning.json')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def tuned_target(design, diff, runs):
    """자동 플레이어 기록 중 (1-성공률) 지점까지만 목표를 허용 (10 단위, 최소 30)"""
    if not runs:
        return design
    runs = sorted(runs)
    k = min(len(runs) - 1, int(len(runs) * (1 - WIN_RATE[diff])))
    cap = max(30, runs[k] // 10 * 10)
    return min(design, cap)


def main():
    rng = random.Random(20261219)
    tuning = load_tuning()
    stages = []
    for n, (shape, colors, target, mn, mx, mix, bias, pre) in enumerate(TABLE, start=1):
        cells = SHAPES[shape]
        stages.append({
            'id': n,
            'diff': (n - 1) // 10,
            'boss': n % 10 == 0,
            'shape': shape,
            'cells': [list(c) for c in cells],
            'colors': colors,
            'target': tuned_target(target, (n - 1) // 10, tuning.get(str(n))),
            'minSize': mn,
            'maxSize': mx,
            'mix': list(mix),
            'bias': bias,
            'pre': pre_stacks(rng, cells, pre, colors),
            'seed': rng.randrange(1, 2**31),
        })
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.join(here, '..', 'honeycomb-stages.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* =========================================================\n')
        f.write('   헥사 — 스테이지 데이터 (honeycomb-stages.js)\n')
        f.write('   ---------------------------------------------------------\n')
        f.write('   tools/gen_honeycomb.py 로 만든 50개 스테이지입니다. 직접 고치지 말고 생성기를 고쳐 주세요.\n')
        f.write('   cells  : 판 칸 [q, r] (육각 axial 좌표)   colors : 나오는 색 수\n')
        f.write('   target : 터뜨려야 하는 타일 수           minSize/maxSize : 손패 더미 장수\n')
        f.write('   mix    : 손패가 1·2·3색일 확률           bias   : 판 위 색과 맞춰 줄 확률\n')
        f.write('   pre    : 미리 놓인 더미 [칸 번호, [색…아래→위]]   boss : 10판마다 보스 (상자 보상)\n')
        f.write('========================================================= */\n')
        f.write('window.HONEYCOMB_DIFFICULTIES = ' + json.dumps(DIFFS, ensure_ascii=False) + ';\n')
        f.write('window.HONEYCOMB_STAGES = [\n')
        for s in stages:
            f.write('  ' + json.dumps(s, ensure_ascii=False, separators=(',', ':')) + ',\n')
        f.write('];\n')
    print('wrote', len(stages), 'stages')


if __name__ == '__main__':
    main()
