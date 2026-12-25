"""실타래 공방 — 실 그림 도안 50장.

도안은 0~100 좌표 위에 도형(원, 다각형, 선)을 쌓아서 그리고,
make() 가 스테이지 크기에 맞는 '코(칸)' 격자로 바꿔 줍니다.
그림을 고치거나 새로 넣으려면 PICTURES 에 함수 하나만 추가하면 돼요.

  python tools/yarn_pictures.py out.json          # 도안을 JSON 으로
  python tools/yarn_pictures.py --sheet out.png   # 50장을 한눈에 보기
"""
import json
import math
import sys
from collections import Counter

from PIL import Image, ImageDraw

# 한 글자 = 실 색 하나 (yarn.js 의 COLORS 와 같은 글자)
PALETTE = {
    'k': '#453a4f', 'w': '#fff4e0', 'r': '#e2474f', 'o': '#f58b3a', 'y': '#ffd04a',
    'g': '#5dba62', 'G': '#23735a', 'm': '#b2e8c8', 'b': '#3a86e0', 's': '#a5daf5',
    'n': '#39458c', 'v': '#8a62d0', 'l': '#d0bdf3', 'p': '#ffa3bd', 'h': '#d93f88',
    't': '#93593a', 'T': '#e3b483', 'c': '#a3a9ba',
}
KEYS = list(PALETTE)
SCALE = 10  # 100 좌표 → 1000 픽셀로 그린 뒤 줄이기


class Pic:
    def __init__(self):
        self.img = Image.new('L', (100 * SCALE, 100 * SCALE), 0)
        self.fig = Image.new('L', self.img.size, 0)  # 외곽선을 두를 '주인공' 영역
        self.d = ImageDraw.Draw(self.img)
        self.f = ImageDraw.Draw(self.fig)
        self.solid = False

    def _poly(self, c, pts):
        pts = [(x * SCALE, y * SCALE) for x, y in pts]
        self.d.polygon(pts, fill=KEYS.index(c))
        if self.solid:
            self.f.polygon(pts, fill=255)

    # e: 타원, p: 다각형, r: 네모, l: 굵은 선, half: 반원(위쪽)
    def e(self, c, x, y, rx, ry=None, rot=0, a0=0, a1=360):
        ry = rx if ry is None else ry
        q = math.radians(rot)
        pts = []
        for i in range(73):
            a = math.radians(a0 + (a1 - a0) * i / 72)
            u, v = rx * math.cos(a), ry * math.sin(a)
            pts.append((x + u * math.cos(q) - v * math.sin(q), y + u * math.sin(q) + v * math.cos(q)))
        self._poly(c, pts)

    def p(self, c, *xy):
        self._poly(c, list(zip(xy[::2], xy[1::2])))

    def r(self, c, x0, y0, x1, y1):
        self.p(c, x0, y0, x1, y0, x1, y1, x0, y1)

    def l(self, c, w, *xy):
        pts = list(zip(xy[::2], xy[1::2]))
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = math.hypot(x1 - x0, y1 - y0) or 1
            dx, dy = (y1 - y0) / n * w / 2, (x0 - x1) / n * w / 2
            self._poly(c, [(x0 + dx, y0 + dy), (x1 + dx, y1 + dy), (x1 - dx, y1 - dy), (x0 - dx, y0 - dy)])
        for x, y in pts:
            self.e(c, x, y, w / 2)

    def star(self, c, x, y, R, r=None, n=5, rot=-90):
        r = R * .48 if r is None else r
        pts = []
        for i in range(n * 2):
            a = math.radians(rot + 180 * i / n)
            q = r if i % 2 else R
            pts += [x + q * math.cos(a), y + q * math.sin(a)]
        self.p(c, *pts)

    def eyes(self, x0, x1, y, r=3, c='k'):
        self.e(c, x0, y, r)
        self.e(c, x1, y, r)

    # ---- 바탕 무늬 ----
    def bg(self, a, b=None, kind='plain', n=5):
        self.r(a, 0, 0, 100, 100)
        s = 100 / n
        if kind == 'check':
            for i in range(n):
                for j in range(n):
                    if (i + j) % 2:
                        self.r(b, i * s, j * s, (i + 1) * s, (j + 1) * s)
        elif kind == 'rows':
            for i in range(1, n, 2):
                self.r(b, 0, i * s, 100, (i + 1) * s)
        elif kind == 'cols':
            for i in range(1, n, 2):
                self.r(b, i * s, 0, (i + 1) * s, 100)
        elif kind == 'diag':
            for i in range(-n, n * 2, 2):
                self.p(b, i * s, 0, (i + 1) * s, 0, (i + 1) * s + 100, 100, i * s + 100, 100)
        elif kind == 'dots':
            for i in range(n):
                for j in range(n):
                    self.e(b, (i + .5) * s, (j + .5) * s, s * .22)
        elif kind == 'frame':
            self.r(b, n, n, 100 - n, 100 - n)
        elif kind == 'ground':
            self.r(b, 0, 100 - n, 100, 100)

    def main(self):
        """여기서부터 그리는 것은 외곽선이 생기는 주인공."""
        self.solid = True


def make(draw, size, outline='k'):
    """도안 함수 → size×size 글자 격자"""
    pic = Pic()
    draw(pic)
    step = 100 * SCALE / size
    img, fig = pic.img.load(), pic.fig.load()
    n = 5
    grid, body = [], []
    for y in range(size):
        row, brow = [], []
        for x in range(size):
            cnt, inside = Counter(), 0
            for i in range(n):
                for j in range(n):
                    px, py = int((x + (i + .5) / n) * step), int((y + (j + .5) / n) * step)
                    cnt[img[px, py]] += 1
                    inside += fig[px, py] > 0
            row.append(KEYS[cnt.most_common(1)[0][0]])
            brow.append(inside * 2 > n * n)
        grid.append(row)
        body.append(brow)
    if outline:
        src = [r[:] for r in grid]
        for y in range(size):
            for x in range(size):
                if body[y][x]:
                    continue
                if any(0 <= y + b < size and 0 <= x + a < size and body[y + b][x + a]
                       for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    src[y][x] = outline
        grid = src
    # 한두 코짜리 자투리 색은 이웃 색으로 바꿔 '1코짜리 실뭉치'가 안 나오게
    cnt = Counter(c for r in grid for c in r)
    for c, k in cnt.items():
        if k >= 4:
            continue
        for y in range(size):
            for x in range(size):
                if grid[y][x] == c:
                    near = Counter(grid[y + b][x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))
                                   if 0 <= y + b < size and 0 <= x + a < size and cnt[grid[y + b][x + a]] >= 4)
                    grid[y][x] = near.most_common(1)[0][0]
    return [''.join(r) for r in grid]


# ------------------------------------------------------------------ 도안
def heart(p):
    p.bg('w'); p.main()
    p.e('r', 32, 36, 20); p.e('r', 68, 36, 20); p.p('r', 14, 46, 86, 46, 50, 88); p.r('r', 32, 30, 68, 50)
    p.e('p', 29, 32, 7)

def star(p):
    p.bg('n'); p.main()
    p.star('y', 50, 53, 44, 22)
    p.eyes(42, 58, 50, 3.4); p.e('p', 34, 59, 4, 3); p.e('p', 66, 59, 4, 3)

def apple(p):
    p.bg('s', 'g', 'ground', 14); p.main()
    p.l('t', 6, 50, 30, 54, 14); p.e('g', 67, 18, 13, 6, -20)
    p.e('r', 37, 54, 23, 27); p.e('r', 63, 54, 23, 27); p.e('r', 50, 62, 26, 24)
    p.e('p', 28, 46, 5, 9, 15)

def mushroom(p):
    p.bg('m', 'G', 'ground', 16); p.main()
    p.e('w', 50, 70, 17, 20); p.r('w', 34, 52, 66, 72)
    p.e('r', 50, 52, 42, 40, 0, 180, 360); p.e('r', 50, 51, 42, 8)
    p.e('w', 50, 26, 9, 8); p.e('w', 25, 42, 7); p.e('w', 75, 42, 7)
    p.eyes(43, 57, 70, 2.8)

def tulip(p):
    p.bg('y', 'w', 'cols', 5); p.main()
    p.l('g', 6, 50, 50, 50, 94); p.e('g', 32, 74, 8, 20, -30); p.e('g', 68, 74, 8, 20, 30)
    p.e('h', 50, 38, 24, 24); p.p('h', 26, 40, 26, 10, 42, 26, 50, 8, 58, 26, 74, 10, 74, 40)
    p.e('p', 50, 42, 9, 17)

def chick(p):
    p.bg('s', 'g', 'ground', 18); p.main()
    p.l('o', 5, 40, 78, 40, 90); p.l('o', 5, 60, 78, 60, 90)
    p.e('y', 50, 54, 33, 31); p.l('y', 4, 50, 26, 46, 14); p.l('y', 4, 50, 26, 56, 15)
    p.p('o', 42, 52, 58, 52, 50, 62); p.eyes(36, 64, 46, 4); p.e('p', 30, 57, 5, 4); p.e('p', 70, 57, 5, 4)

def cherry(p):
    p.bg('w', 'p', 'check', 5); p.main()
    p.l('G', 5, 30, 62, 42, 34, 62, 14); p.l('G', 5, 70, 66, 66, 38, 62, 14)
    p.e('g', 42, 17, 18, 8, -8)
    p.e('r', 29, 70, 19); p.e('r', 71, 74, 19); p.e('w', 22, 64, 5); p.e('w', 64, 68, 5)

def watermelon(p):
    p.bg('s', 'w', 'diag', 6); p.main()
    p.e('G', 50, 28, 46, 54, 0, 0, 180); p.e('m', 50, 28, 40, 47, 0, 0, 180); p.e('r', 50, 28, 36, 42, 0, 0, 180)
    for x, y in ((32, 38), (50, 40), (68, 38), (41, 53), (59, 53)):
        p.e('k', x, y, 2.6, 4)

def fish(p):
    p.bg('b', 's', 'rows', 7); p.main()
    p.p('o', 66, 50, 94, 26, 94, 74); p.p('o', 40, 30, 62, 14, 66, 40); p.e('o', 44, 50, 34, 25)
    p.r('w', 34, 28, 43, 72); p.r('w', 57, 32, 64, 68)
    p.e('w', 23, 46, 6); p.e('k', 22, 46, 3)

def cactus(p):
    p.bg('y', 'T', 'ground', 20); p.main()
    p.l('g', 13, 22, 40, 22, 56, 44, 56); p.l('g', 13, 78, 30, 78, 48, 56, 48); p.l('g', 24, 50, 22, 50, 72)
    p.l('G', 3, 45, 20, 45, 62); p.l('G', 3, 56, 20, 56, 62)
    p.p('r', 28, 68, 72, 68, 66, 94, 34, 94); p.r('o', 25, 65, 75, 73); p.star('h', 50, 11, 10, 6)

def carrot(p):
    p.bg('m', 'w', 'check', 4); p.main()
    for x in (34, 50, 66):
        p.e('g', x, 20, 7, 17, (x - 50) * 1.6)
    p.p('o', 27, 36, 73, 36, 53, 95, 47, 95); p.e('o', 50, 37, 23, 9)
    p.l('t', 3, 32, 48, 44, 48); p.l('t', 3, 56, 58, 63, 58); p.l('t', 3, 42, 70, 50, 70)
    p.eyes(43, 58, 38, 2.6)

def duck(p):
    p.bg('s', 'b', 'ground', 30); p.main()
    p.e('w', 56, 66, 34, 21); p.p('w', 78, 60, 96, 40, 88, 74); p.e('w', 35, 36, 20)
    p.r('w', 28, 42, 48, 64); p.p('o', 20, 34, 2, 42, 20, 47); p.e('k', 31, 32, 3.4)
    p.e('c', 62, 64, 16, 9, -8); p.e('p', 38, 43, 4, 3)

def rainbow(p):
    p.bg('s'); p.main()
    for i, c in enumerate('roygbv'):
        p.e(c, 50, 72, 46 - i * 5.4, 56 - i * 6.2, 0, 180, 360)
    p.e('s', 50, 72, 14, 19, 0, 180, 360)
    for q in (18, 82):
        p.e('w', q - 8, 76, 10); p.e('w', q + 8, 76, 10); p.e('w', q, 68, 11)

def cat(p):
    p.bg('p', 'w', 'dots', 5); p.main()
    p.p('o', 16, 46, 20, 8, 46, 30); p.p('o', 84, 46, 80, 8, 54, 30); p.p('h', 23, 32, 25, 17, 36, 27); p.p('h', 77, 32, 75, 17, 64, 27)
    p.e('o', 50, 56, 38, 33); p.e('w', 50, 71, 19, 14)
    for x in (42, 50, 58):
        p.l('t', 4, x, 27, x, 36)
    p.eyes(32, 68, 52, 5); p.p('h', 45, 62, 55, 62, 50, 68); p.l('k', 2.6, 42, 75, 50, 71, 58, 75)

def icecream(p):
    p.bg('m', 'p', 'diag', 6); p.main()
    p.p('T', 27, 54, 73, 54, 50, 97); p.l('t', 2.6, 38, 56, 58, 82); p.l('t', 2.6, 62, 56, 42, 82); p.l('t', 2.6, 50, 56, 64, 70)
    p.e('w', 34, 46, 16); p.e('h', 66, 46, 16); p.e('t', 50, 28, 18); p.r('T', 25, 53, 75, 59); p.e('r', 50, 10, 6)

def cupcake(p):
    p.bg('l', 'w', 'dots', 5); p.main()
    p.p('b', 22, 60, 78, 60, 70, 94, 30, 94)
    for x in (34, 47, 60):
        p.r('s', x, 60, x + 6, 94)
    p.e('p', 50, 56, 36, 12); p.e('p', 50, 42, 27, 12); p.e('p', 50, 29, 17, 11); p.l('h', 4, 24, 58, 50, 63, 76, 58); p.l('h', 4, 32, 44, 50, 48, 68, 44)
    p.e('r', 50, 14, 8); p.e('y', 36, 53, 3); p.e('y', 60, 38, 3); p.e('y', 62, 54, 3)

def butterfly(p):
    p.bg('g', 'm', 'check', 5); p.main()
    for s in (-1, 1):
        p.e('v', 50 + s * 24, 34, 22, 20, s * -25); p.e('h', 50 + s * 19, 68, 16, 18, s * 20)
        p.e('l', 50 + s * 26, 33, 10, 9); p.e('y', 50 + s * 20, 69, 7)
        p.l('k', 2.6, 50, 26, 50 + s * 11, 9)
    p.e('t', 50, 52, 6, 28)

def umbrella(p):
    p.bg('s', 'c', 'ground', 14); p.main()
    p.l('t', 5, 50, 46, 50, 84, 56, 90, 64, 84); p.l('c', 4, 50, 8, 50, 16)
    p.e('r', 50, 54, 44, 42, 0, 180, 360); p.e('y', 50, 54, 28, 42, 0, 180, 360); p.e('r', 50, 54, 11, 42, 0, 180, 360)
    for x in (13, 31, 50, 69, 87):
        p.e('s', x, 56, 8, 5)

def octopus(p):
    p.bg('n', 'b', 'rows', 5); p.main()
    for x, q in ((18, 8), (34, 28), (50, 50), (66, 72), (82, 92)):
        p.l('h', 11, 50 + (x - 50) * .6, 60, x, 78, q, 90)
    p.e('h', 50, 40, 32, 32); p.eyes(38, 62, 42, 8, 'w'); p.eyes(39, 61, 43, 4); p.e('p', 50, 56, 6, 4)
    p.e('p', 34, 20, 7, 5, -30)

def house(p):
    p.bg('s', 'g', 'ground', 16); p.e('y', 87, 14, 9); p.main()
    p.r('t', 66, 14, 76, 40); p.r('w', 20, 46, 80, 88); p.p('r', 8, 48, 50, 12, 92, 48)
    p.r('t', 42, 62, 58, 88); p.r('b', 26, 56, 37, 68); p.r('b', 63, 56, 74, 68); p.e('y', 50, 34, 6); p.e('y', 54, 76, 2.4)

def moon(p):
    p.bg('n', 'v', 'ground', 24)
    for x, y in ((14, 14), (80, 20), (88, 54), (12, 58)):
        p.star('w', x, y, 7, 3.4, 4)
    p.e('y', 48, 48, 35); p.e('n', 63, 40, 27); p.e('o', 25, 50, 5); p.e('o', 38, 72, 4); p.main()
    p.star('p', 66, 42, 15, 8); p.e('w', 20, 92, 18, 10); p.e('w', 44, 94, 16, 9); p.e('w', 80, 93, 20, 10)

def strawberry(p):
    p.bg('g', 'w', 'frame', 9); p.main()
    p.e('r', 34, 42, 20, 18); p.e('r', 66, 42, 20, 18); p.p('r', 14, 44, 86, 44, 58, 87, 42, 87); p.e('r', 50, 82, 12, 8)
    p.p('G', 24, 24, 42, 25, 50, 14, 58, 25, 76, 24, 65, 36, 50, 32, 35, 36)
    for x, y in ((30, 46), (50, 46), (70, 46), (40, 60), (60, 60), (50, 74)):
        p.e('y', x, y, 2.3, 3.4)

def bear(p):
    p.bg('y', 'o', 'dots', 5); p.main()
    p.e('t', 22, 24, 14); p.e('t', 78, 24, 14); p.e('T', 22, 24, 7); p.e('T', 78, 24, 7)
    p.e('t', 50, 53, 38, 36); p.e('T', 50, 67, 18, 14); p.e('k', 50, 60, 6, 4); p.l('k', 2.6, 50, 62, 50, 70)
    p.eyes(34, 66, 47, 4.4); p.e('p', 24, 60, 6, 4); p.e('p', 76, 60, 6, 4)

def ladybug(p):
    p.bg('m', 'g', 'diag', 6); p.main()
    p.e('k', 50, 24, 17, 14); p.l('k', 3, 40, 14, 32, 4); p.l('k', 3, 60, 14, 68, 4)
    p.e('r', 50, 58, 38, 36); p.l('k', 4, 50, 24, 50, 92)
    for x, y in ((30, 46), (70, 46), (27, 68), (73, 68), (40, 82), (60, 82)):
        p.e('k', x, y, 6)
    p.eyes(43, 57, 20, 3.4, 'w')

def sailboat(p):
    p.bg('s'); p.e('w', 82, 14, 11, 5); p.e('w', 14, 22, 11, 5); p.r('b', 0, 78, 100, 100); p.main()
    p.l('t', 4, 50, 8, 50, 72); p.p('w', 54, 12, 54, 62, 88, 62); p.p('r', 46, 20, 46, 62, 16, 62)
    p.p('t', 10, 68, 90, 68, 76, 86, 24, 86); p.r('y', 14, 70, 86, 74)
    p.solid = False
    for x in (8, 30, 52, 74, 96):
        p.e('n', x, 92, 8, 3)

def donut(p):
    p.bg('l', 'm', 'check', 5); p.main()
    p.e('T', 50, 52, 41, 40); p.e('h', 50, 49, 36, 34)
    for x, y, c in ((28, 36, 'y'), (46, 24, 'b'), (66, 30, 'w'), (76, 48, 'y'), (24, 56, 'w'), (38, 72, 'b'), (60, 74, 'y'), (73, 63, 'b'), (34, 48, 'y'), (56, 22, 'y')):
        p.e(c, x, y, 3.8)
    p.e('T', 50, 51, 15); p.e('k', 50, 52, 12); p.e('m', 50, 52, 9)

def rabbit(p):
    p.bg('g', 's', 'frame', 9); p.main()
    p.e('w', 36, 26, 9, 23, -8); p.e('w', 64, 26, 9, 23, 8); p.e('p', 36, 27, 4, 16, -8); p.e('p', 64, 27, 4, 16, 8)
    p.e('w', 50, 62, 31, 27); p.eyes(38, 62, 58, 4); p.e('p', 29, 68, 5, 4); p.e('p', 71, 68, 5, 4)
    p.e('h', 50, 66, 4, 3); p.p('b', 50, 88, 32, 80, 32, 96); p.p('b', 50, 88, 68, 80, 68, 96); p.e('n', 50, 88, 5)

def sunflower(p):
    p.bg('s', 'w', 'check', 4); p.main()
    p.l('G', 6, 50, 60, 50, 97); p.e('g', 32, 84, 16, 7, 25); p.e('g', 68, 84, 16, 7, -25)
    for i in range(12):
        a = math.radians(i * 30)
        p.e('y' if i % 2 else 'o', 50 + 27 * math.cos(a), 40 + 27 * math.sin(a), 11, 7, i * 30)
    p.e('t', 50, 40, 19); p.eyes(43, 57, 38, 2.8); p.l('w', 2.8, 43, 46, 50, 49, 57, 46)

def penguin(p):
    p.bg('s', 'w', 'ground', 18); p.main()
    p.e('o', 38, 90, 10, 5); p.e('o', 62, 90, 10, 5); p.e('n', 17, 60, 7, 20, 25); p.e('n', 83, 60, 7, 20, -25)
    p.e('n', 50, 52, 32, 40); p.e('w', 50, 64, 22, 25); p.e('w', 40, 38, 11, 12); p.e('w', 60, 38, 11, 12)
    p.eyes(42, 58, 38, 3.4); p.p('o', 42, 45, 58, 45, 50, 53); p.r('r', 26, 55, 74, 62); p.r('r', 62, 60, 70, 76)

def rocket(p):
    p.bg('n')
    for x, y in ((12, 16), (86, 24), (16, 62), (88, 72), (76, 8)):
        p.star('y', x, y, 6, 3, 4)
    p.main()
    p.p('o', 38, 76, 62, 76, 50, 99); p.p('y', 44, 76, 56, 76, 50, 90)
    p.p('r', 34, 52, 16, 76, 34, 76); p.p('r', 66, 52, 84, 76, 66, 76)
    p.e('w', 50, 46, 18, 42); p.solid = True; p.e('r', 50, 27, 14, 23, 0, 180, 360); p.r('c', 34, 70, 66, 77)
    p.e('b', 50, 44, 10); p.e('s', 48, 42, 5)

def balloon(p):
    p.bg('s'); p.e('w', 14, 30, 13, 6); p.e('w', 88, 62, 12, 6); p.r('g', 0, 90, 100, 100); p.main()
    p.l('t', 2.6, 34, 60, 42, 78); p.l('t', 2.6, 66, 60, 58, 78)
    p.e('v', 50, 38, 34, 33); p.p('v', 24, 58, 76, 58, 60, 72, 40, 72); p.e('y', 50, 38, 22, 33); p.p('y', 34, 60, 66, 60, 56, 72, 44, 72)
    p.e('h', 50, 38, 9, 33); p.p('h', 43, 62, 57, 62, 53, 72, 47, 72); p.r('t', 40, 77, 60, 91); p.r('T', 40, 77, 60, 81)

def teacup(p):
    p.bg('p', 'l', 'rows', 7); p.main()
    p.e('c', 46, 88, 40, 6); p.e('b', 80, 56, 14, 14); p.solid = False; p.e('l', 80, 56, 7, 7); p.solid = True
    p.r('b', 14, 40, 76, 58); p.e('b', 45, 58, 31, 28); p.e('w', 45, 40, 31, 7); p.e('t', 45, 41, 26, 5)
    p.star('y', 45, 64, 12, 6); p.l('w', 4, 34, 28, 38, 20, 33, 12); p.l('w', 4, 54, 28, 58, 20, 53, 12)

def whale(p):
    p.bg('m', 'b', 'ground', 22); p.main()
    p.p('n', 78, 60, 84, 34, 97, 26, 96, 44, 90, 66); p.p('n', 84, 38, 70, 28, 78, 48); p.e('n', 46, 62, 42, 27); p.e('n', 78, 66, 14, 12)
    p.e('w', 38, 77, 28, 11); p.e('k', 22, 58, 4); p.e('p', 16, 67, 5, 4); p.e('v', 54, 72, 12, 6, 25)
    p.l('s', 5, 40, 34, 40, 20, 30, 12); p.l('s', 5, 40, 20, 50, 12)

def owl(p):
    p.bg('v', 'n', 'check', 4); p.main()
    p.r('t', 6, 86, 94, 93); p.p('T', 20, 36, 20, 8, 42, 24); p.p('T', 80, 36, 80, 8, 58, 24); p.e('T', 50, 54, 32, 36)
    p.e('t', 20, 60, 8, 22, 8); p.e('t', 80, 60, 8, 22, -8); p.e('w', 50, 70, 18, 17)
    for x, y in ((42, 66), (58, 66), (50, 74)):
        p.e('o', x, y, 3)
    p.e('w', 36, 40, 13); p.e('w', 64, 40, 13); p.eyes(38, 62, 41, 6); p.p('o', 45, 46, 55, 46, 50, 56); p.e('o', 40, 87, 6, 4); p.e('o', 60, 87, 6, 4)

def snowman(p):
    p.bg('b', 'w', 'ground', 14)
    for x, y in ((10, 14), (88, 10), (14, 44), (90, 40), (80, 60), (28, 6)):
        p.e('w', x, y, 2.9)
    p.main()
    p.l('t', 3, 28, 60, 8, 50); p.l('t', 3, 72, 60, 92, 50); p.e('s', 50, 74, 28, 22); p.e('w', 47, 72, 25, 20); p.e('w', 50, 40, 20, 19)
    p.r('k', 28, 22, 72, 27); p.r('k', 36, 5, 64, 24); p.r('r', 36, 17, 64, 22); p.eyes(43, 57, 37, 2.8); p.p('o', 48, 42, 48, 48, 66, 46)
    p.r('g', 32, 54, 68, 60); p.r('g', 58, 58, 66, 74); p.e('k', 46, 70, 2.6); p.e('k', 46, 80, 2.6)

def tree(p):
    p.bg('r', 'w', 'frame', 8); p.main()
    p.r('t', 43, 78, 57, 92); p.p('G', 50, 14, 74, 42, 26, 42); p.p('g', 50, 28, 80, 62, 20, 62); p.p('G', 50, 46, 86, 81, 14, 81)
    p.star('y', 50, 13, 10, 5)
    for x, y, c in ((44, 36, 'r'), (58, 38, 'y'), (36, 56, 'b'), (52, 54, 'r'), (66, 57, 'p'), (28, 75, 'y'), (44, 73, 'p'), (60, 74, 'b'), (75, 76, 'r')):
        p.e(c, x, y, 3.8)

def fox(p):
    p.bg('m', 'G', 'ground', 22); p.main()
    p.p('o', 12, 50, 14, 6, 44, 28); p.p('o', 88, 50, 86, 6, 56, 28); p.p('t', 20, 28, 20, 16, 32, 26); p.p('t', 80, 28, 80, 16, 68, 26)
    p.p('o', 10, 48, 30, 26, 70, 26, 90, 48, 50, 92); p.p('w', 10, 49, 38, 56, 50, 90); p.p('w', 90, 49, 62, 56, 50, 90)
    p.p('o', 38, 50, 62, 50, 50, 84); p.eyes(34, 66, 50, 4); p.e('k', 50, 86, 6, 5); p.e('h', 24, 60, 4, 3); p.e('h', 76, 60, 4, 3)

def turtle(p):
    p.bg('s', 'T', 'ground', 24); p.main()
    p.e('g', 24, 82, 9, 9); p.e('g', 64, 82, 9, 9); p.e('g', 84, 50, 14, 13); p.p('g', 66, 70, 74, 50, 90, 58, 74, 76); p.p('g', 10, 72, 2, 82, 18, 78)
    p.e('G', 45, 72, 39, 46, 0, 180, 360); p.r('y', 6, 68, 84, 75)
    p.p('m', 45, 32, 58, 42, 54, 58, 36, 58, 32, 42); p.e('m', 20, 58, 7, 8); p.e('m', 70, 58, 7, 8); p.e('k', 88, 47, 3); p.l('r', 2.8, 86, 56, 93, 55)

def windmill(p):
    p.bg('s'); p.r('g', 0, 80, 100, 100)
    for x in (8, 22, 78, 92):
        p.e('h', x, 88, 4.4)
    p.main()
    p.p('w', 38, 40, 62, 40, 72, 92, 28, 92); p.e('r', 50, 40, 14, 14, 0, 180, 360); p.r('t', 43, 74, 57, 92); p.r('b', 45, 54, 55, 63)
    for q in range(4):
        a = math.radians(q * 90 + 40)
        ux, uy = math.cos(a), math.sin(a)
        X, Y = 50 + 36 * ux, 38 + 36 * uy
        p.p('y', 50 + 9 * ux, 38 + 9 * uy, X, Y, X - 13 * uy, Y + 13 * ux, 50 + 9 * ux - 13 * uy, 38 + 9 * uy + 13 * ux)
        p.l('t', 3.4, 50, 38, X, Y)
    p.e('o', 50, 38, 5)

def lighthouse(p):
    p.bg('v'); p.r('o', 0, 46, 100, 62); p.r('p', 0, 34, 100, 46); p.r('n', 0, 76, 100, 100); p.r('b', 0, 62, 100, 76)
    p.p('y', 50, 22, 0, 8, 0, 34); p.main()
    p.e('c', 54, 92, 34, 14); p.p('w', 40, 34, 62, 34, 70, 86, 32, 86); p.p('r', 38, 46, 64, 46, 66, 58, 36, 58); p.p('r', 34, 70, 68, 70, 70, 82, 32, 82)
    p.r('k', 36, 31, 66, 36); p.r('y', 42, 16, 60, 32); p.p('r', 38, 17, 51, 4, 64, 17); p.r('k', 50, 17, 52, 31)

def sheep(p):
    p.bg('g', 'm', 'diag', 8); p.main()
    for x in (32, 44, 60, 72):
        p.r('k', x - 3, 74, x + 3, 92)
    for x, y in ((30, 50), (42, 40), (58, 38), (72, 44), (80, 58), (72, 70), (56, 74), (40, 72), (30, 64)):
        p.e('w', x, y, 13)
    p.r('w', 34, 44, 74, 72); p.e('T', 24, 46, 15, 17); p.e('T', 10, 40, 7, 4, 20); p.e('w', 26, 30, 11, 8); p.eyes(18, 29, 46, 2.8); p.e('p', 23, 54, 4, 3)
    p.l('c', 3.4, 52, 52, 58, 58, 64, 52); p.r('r', 34, 58, 40, 66)

def pineapple(p):
    p.bg('h', 'p', 'cols', 7); p.main()
    for x, rot in ((30, -50), (70, 50), (38, -25), (62, 25), (50, 0)):
        p.e('g' if x in (30, 50, 70) else 'G', x, 22, 7, 19, rot)
    p.e('y', 50, 64, 27, 32)
    for x, y in ((50, 40), (37, 46), (63, 46), (30, 58), (70, 58), (50, 52), (37, 82), (63, 82), (50, 88), (28, 76), (72, 76)):
        p.p('o', x, y - 4, x + 4, y, x, y + 4, x - 4, y)
    p.eyes(40, 60, 62, 4); p.l('t', 3, 44, 72, 50, 75, 56, 72); p.e('r', 32, 70, 4, 3); p.e('r', 68, 70, 4, 3)

def snail(p):
    p.bg('y', 'g', 'ground', 20); p.main()
    p.e('T', 50, 84, 42, 8); p.l('T', 14, 18, 82, 18, 54); p.e('T', 18, 48, 12); p.l('T', 4, 12, 42, 8, 24); p.l('T', 4, 24, 42, 30, 24); p.eyes(8, 30, 23, 4)
    p.e('v', 60, 52, 30); p.e('l', 60, 52, 23); p.e('v', 60, 54, 17); p.e('l', 60, 52, 10); p.e('v', 60, 52, 4.6); p.e('h', 12, 53, 4, 3)

def panda(p):
    p.bg('g', 'y', 'cols', 9); p.main()
    p.e('k', 22, 24, 14); p.e('k', 78, 24, 14); p.e('w', 50, 54, 39, 36); p.e('k', 33, 50, 10, 12, 25); p.e('k', 67, 50, 10, 12, -25)
    p.eyes(35, 65, 49, 4, 'w'); p.e('k', 50, 62, 6, 4); p.e('p', 24, 68, 6, 4); p.e('p', 76, 68, 6, 4); p.l('r', 3, 43, 71, 50, 75, 57, 71); p.p('G', 58, 90, 84, 78, 88, 88, 66, 97)

def bee(p):
    p.bg('p', 'm', 'ground', 26)
    for x in (12, 86):
        for a in range(5):
            q = math.radians(a * 72 - 90); p.e('h', x + 6 * math.cos(q), 82 + 6 * math.sin(q), 4.4)
        p.e('o', x, 82, 3.6)
    p.main()
    p.e('s', 44, 28, 14, 20, -20); p.e('s', 66, 28, 14, 20, 20); p.e('y', 52, 56, 35, 25)
    p.r('t', 46, 32, 55, 80); p.r('t', 64, 34, 73, 77); p.p('t', 86, 52, 97, 57, 86, 62)
    p.e('k', 28, 52, 4); p.e('r', 24, 62, 4.5, 3.5); p.l('k', 3, 28, 34, 20, 20); p.l('k', 3, 38, 31, 34, 16)

def train(p):
    p.bg('s', 'g', 'ground', 14); p.e('w', 34, 12, 10, 6); p.e('w', 50, 8, 9, 5); p.r('t', 0, 86, 100, 90); p.main()
    p.r('n', 20, 20, 32, 42); p.r('r', 16, 16, 36, 24); p.r('r', 10, 42, 62, 72); p.r('b', 56, 24, 92, 72); p.r('y', 52, 18, 96, 26); p.r('w', 64, 34, 84, 52)
    p.r('y', 10, 54, 56, 60); p.p('c', 10, 66, 10, 82, 0, 82); p.r('n', 10, 70, 94, 76)
    for x, r in ((24, 9), (46, 9), (76, 12)):
        p.e('k', x, 88 - r, r); p.e('o', x, 88 - r, r * .55)

def dino(p):
    p.bg('o', 'T', 'ground', 18); p.e('y', 16, 18, 10); p.main()
    p.p('v', 30, 48, 38, 28, 46, 44); p.p('v', 44, 40, 53, 20, 60, 42); p.p('v', 18, 62, 20, 42, 34, 54)
    p.e('g', 48, 62, 28, 22); p.p('g', 26, 56, 2, 74, 30, 78); p.l('g', 16, 66, 58, 74, 32); p.e('g', 80, 27, 17, 12)
    p.r('g', 32, 70, 44, 90); p.r('g', 56, 70, 68, 90); p.e('m', 52, 72, 15, 10); p.e('k', 80, 23, 3); p.e('r', 88, 32, 4, 2.8)
    for x, y in ((36, 58), (46, 52), (28, 66)):
        p.e('G', x, y, 3.6)

def parrot(p):
    p.bg('G', 'g', 'check', 5); p.main()
    p.r('t', 4, 78, 96, 85); p.p('b', 50, 70, 66, 70, 80, 99, 66, 99); p.p('n', 44, 70, 56, 70, 66, 99, 54, 99)
    p.e('r', 48, 34, 24, 25); p.e('r', 54, 56, 25, 26); p.e('b', 68, 58, 13, 23, -10); p.e('y', 64, 48, 10, 9); p.e('n', 72, 72, 7, 12, -12)
    p.e('w', 38, 32, 11, 10); p.e('k', 37, 31, 3.4); p.e('o', 24, 40, 9, 11, 20); p.p('o', 18, 42, 30, 48, 20, 58); p.e('c', 44, 80, 7, 4); p.e('c', 60, 80, 7, 4)

def castle(p):
    p.bg('l', 'g', 'ground', 14); p.e('w', 14, 16, 12, 5); p.e('w', 86, 24, 12, 5); p.main()
    p.r('c', 24, 46, 76, 90); p.r('w', 10, 40, 30, 90); p.r('w', 70, 40, 90, 90); p.r('w', 38, 32, 62, 60)
    p.p('b', 6, 41, 20, 16, 34, 41); p.p('b', 66, 41, 80, 16, 94, 41); p.p('h', 34, 33, 50, 6, 66, 33)
    p.r('n', 41, 68, 59, 90); p.e('n', 50, 68, 9); p.e('y', 20, 54, 4, 6); p.e('y', 80, 54, 4, 6); p.e('y', 50, 45, 4.4, 6); p.r('r', 10, 70, 30, 75); p.r('r', 70, 70, 90, 75)
    p.r('t', 45, 74, 55, 90)

def yarnball(p):
    p.bg('T', 't', 'ground', 16); p.l('r', 4, 70, 84, 86, 90, 96, 80); p.main()
    p.l('c', 4, 14, 10, 60, 60); p.l('c', 4, 86, 10, 40, 60); p.e('y', 14, 10, 6); p.e('y', 86, 10, 6)
    p.e('r', 50, 60, 33, 32); p.e('b', 25, 76, 17, 16); p.e('g', 77, 77, 16, 15)
    for d in (-14, 0, 14):
        p.l('p', 3.4, 30 + d, 48 + d * .1, 50 + d, 37 + abs(d) * .4, 72 + d * .3, 44 + d * .5)
    p.l('s', 3, 13, 74, 24, 66, 36, 70); p.l('s', 3, 15, 83, 26, 75, 38, 79); p.l('y', 3, 66, 74, 76, 67, 88, 71); p.l('y', 3, 66, 83, 77, 76, 90, 80)
    p.eyes(42, 60, 62, 3.6); p.l('k', 2.6, 47, 70, 51, 72, 55, 70)


# (도안, 이름, 한 변의 코 수) — 스테이지 순서 그대로
PICTURES = [
    (heart, '하트', 18), (star, '아기 별', 22), (apple, '사과', 24), (mushroom, '버섯', 24), (tulip, '튤립', 24),
    (chick, '병아리', 26), (cherry, '체리', 26), (watermelon, '수박', 26), (fish, '물고기', 28), (cactus, '선인장', 28),
    (carrot, '당근', 28), (duck, '오리', 28), (rainbow, '무지개', 30), (cat, '고양이', 30), (icecream, '아이스크림', 30),
    (cupcake, '컵케이크', 30), (butterfly, '나비', 30), (umbrella, '우산', 30), (octopus, '문어', 32), (house, '작은 집', 32),
    (moon, '달밤', 32), (strawberry, '딸기', 32), (bear, '곰', 32), (ladybug, '무당벌레', 32), (sailboat, '돛단배', 34),
    (donut, '도넛', 34), (rabbit, '토끼', 34), (sunflower, '해바라기', 34), (penguin, '펭귄', 34), (rocket, '로켓', 34),
    (balloon, '열기구', 36), (teacup, '찻잔', 36), (whale, '고래', 36), (owl, '부엉이', 36), (snowman, '눈사람', 36),
    (tree, '트리', 36), (fox, '여우', 36), (turtle, '거북이', 38), (windmill, '풍차', 38), (lighthouse, '등대', 38),
    (sheep, '양', 38), (pineapple, '파인애플', 38), (snail, '달팽이', 38), (panda, '판다', 40), (bee, '꿀벌', 40),
    (train, '기차', 40), (dino, '공룡', 40), (parrot, '앵무새', 40), (castle, '성', 42), (yarnball, '털실 친구들', 42),
]


def sheet(path):
    cell, cols = 200, 10
    im = Image.new('RGB', (cols * cell, 5 * cell), '#888')
    for i, (fn, _, size) in enumerate(PICTURES):
        g = make(fn, size)
        t = Image.new('RGB', (size, size))
        for y, row in enumerate(g):
            for x, c in enumerate(row):
                h = PALETTE[c]
                t.putpixel((x, y), tuple(int(h[k:k + 2], 16) for k in (1, 3, 5)))
        im.paste(t.resize((cell - 8, cell - 8), Image.NEAREST), (i % cols * cell + 4, i // cols * cell + 4))
    im.save(path)


if __name__ == '__main__':
    if sys.argv[1] == '--sheet':
        sheet(sys.argv[2])
    else:
        data = [{'name': name, 'rows': make(fn, size)} for fn, name, size in PICTURES]
        with open(sys.argv[1], 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False)
