/* =========================================================
   컬러 블록 — 규칙 엔진 (colorblock-engine.js)
   ---------------------------------------------------------
   게임 화면(colorblock.js)과 스테이지 생성기(tools/gen_colorblock.js)가
   같은 규칙을 쓰도록 규칙만 따로 모았습니다. 화면 코드는 없어요.

   스테이지 모양
     { id, diff, w, h, time,
       walls:  [[x, y], …]                         움직이지 않는 벽 칸
       doors:  [{ side:'T|B|L|R', at, len, c }]    테두리의 색 문 (at 부터 len 칸)
       blocks: [{ s, x, y, c, c2?, ax?, ice? }] }
         s   모양 이름 (SHAPES)
         c   색 번호, c2 = 겉을 벗기면 나오는 속 색
         ax  'h' 좌우로만 / 'v' 위아래로만 움직임
         ice 블록이 이만큼 나가야 녹아서 움직일 수 있음

   한번 나간 블록은 돌아오지 않고, 블록 이동은 언제나 되돌릴 수 있어서
   처음에 풀 수 있는 판은 중간에 막히는 일이 없습니다.
========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ColorBlockEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // '#' 이 있는 칸이 블록
  const ART = {
    dot: ['#'],
    h2: ['##'], v2: ['#', '#'],
    h3: ['###'], v3: ['#', '#', '#'],
    sq: ['##', '##'],
    c1: ['##', '#.'], c2: ['##', '.#'], c3: ['#.', '##'], c4: ['.#', '##'],
    l1: ['#.', '#.', '##'], l2: ['.#', '.#', '##'], l3: ['##', '#.', '#.'], l4: ['##', '.#', '.#'],
    l5: ['#..', '###'], l6: ['..#', '###'], l7: ['###', '#..'], l8: ['###', '..#'],
    t1: ['###', '.#.'], t2: ['.#.', '###'], t3: ['#.', '##', '#.'], t4: ['.#', '##', '.#'],
    z1: ['##.', '.##'], z2: ['.##', '##.'], z3: ['#.', '##', '.#'], z4: ['.#', '##', '#.'],
    r6: ['###', '###'], r7: ['##', '##', '##'],
    plus: ['.#.', '###', '.#.'],
    u1: ['#.#', '###'], u2: ['###', '#.#']
  };
  const SHAPES = {};
  Object.keys(ART).forEach(k => {
    const cells = [];
    ART[k].forEach((row, y) => Array.from(row).forEach((ch, x) => ch === '#' && cells.push([x, y])));
    SHAPES[k] = { cells, w: ART[k][0].length, h: ART[k].length };
  });

  /* 진행 상태: 블록마다 { x, y, c, c2, ax, ice, out } */
  function newState(level) {
    return level.blocks.map(b => ({
      s: b.s, x: b.x, y: b.y, c: b.c,
      c2: b.c2 == null ? null : b.c2, ax: b.ax || null, ice: b.ice || 0, out: false
    }));
  }

  /* 칸마다 -1 빈칸, -2 벽, 0 이상이면 블록 번호 */
  function occupancy(level, state) {
    const g = new Int8Array(level.w * level.h).fill(-1);
    level.walls.forEach(([x, y]) => (g[y * level.w + x] = -2));
    state.forEach((b, i) => {
      if (b.out) return;
      SHAPES[b.s].cells.forEach(([dx, dy]) => (g[(b.y + dy) * level.w + b.x + dx] = i));
    });
    return g;
  }

  function fits(level, grid, i, shape, x, y) {
    if (x < 0 || y < 0 || x + shape.w > level.w || y + shape.h > level.h) return false;
    const cells = shape.cells;
    for (let k = 0; k < cells.length; k++) {
      const v = grid[(y + cells[k][1]) * level.w + x + cells[k][0]];
      if (v !== -1 && v !== i) return false;
    }
    return true;
  }

  /* 블록 i 를 끌어서 갈 수 있는 모든 자리 [[x, y], …] (첫 번째는 지금 자리) */
  function reachable(level, state, grid, i) {
    const b = state[i];
    const out = [[b.x, b.y]];
    if (b.out || b.ice > 0) return out;
    const shape = SHAPES[b.s];
    const seen = new Uint8Array(level.w * level.h);
    seen[b.y * level.w + b.x] = 1;
    for (let q = 0; q < out.length; q++) {
      const [x, y] = out[q];
      for (let d = 0; d < 4; d++) {
        if (b.ax === 'h' && d > 1) break;
        if (b.ax === 'v' && d < 2) continue;
        const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0);
        const ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
        if (nx < 0 || ny < 0 || nx >= level.w || ny >= level.h || seen[ny * level.w + nx]) continue;
        if (!fits(level, grid, i, shape, nx, ny)) continue;
        seen[ny * level.w + nx] = 1;
        out.push([nx, ny]);
      }
    }
    return out;
  }

  /* 블록 i 가 (x, y) 에 있을 때 나갈 수 있는 문들
     - 문과 같은 색, 테두리에 붙어 있고, 블록 폭 전체가 문 안에 들어가고,
       나가는 길에 다른 블록이 걸리지 않아야 합니다. */
  function exitsAt(level, state, grid, i, x, y) {
    const b = state[i];
    const res = [];
    if (b.out || b.ice > 0) return res;
    const sh = SHAPES[b.s];
    for (let k = 0; k < level.doors.length; k++) {
      const d = level.doors[k];
      if (d.c !== b.c) continue;
      const vert = d.side === 'T' || d.side === 'B';
      if (b.ax && (b.ax === 'v') !== vert) continue;
      if (d.side === 'T' && y !== 0) continue;
      if (d.side === 'B' && y + sh.h !== level.h) continue;
      if (d.side === 'L' && x !== 0) continue;
      if (d.side === 'R' && x + sh.w !== level.w) continue;
      const from = vert ? x : y;
      const size = vert ? sh.w : sh.h;
      if (from < d.at || from + size > d.at + d.len) continue;
      const sx = d.side === 'L' ? -1 : d.side === 'R' ? 1 : 0;
      const sy = d.side === 'T' ? -1 : d.side === 'B' ? 1 : 0;
      const clear = sh.cells.every(([dx, dy]) => {
        let cx = x + dx + sx;
        let cy = y + dy + sy;
        while (cx >= 0 && cy >= 0 && cx < level.w && cy < level.h) {
          const v = grid[cy * level.w + cx];
          if (v !== -1 && v !== i) return false;
          cx += sx;
          cy += sy;
        }
        return true;
      });
      if (clear) res.push(d);
    }
    return res;
  }

  /* 블록 i 를 내보냄. 속 색이 있으면 겉만 벗겨지고 제자리에 남습니다.
     돌려주는 값: 이번에 얼음이 다 녹은 블록 번호들 */
  function takeOut(state, i) {
    const b = state[i];
    if (b.c2 != null) {
      b.c = b.c2;
      b.c2 = null;
    } else {
      b.out = true;
    }
    const melted = [];
    state.forEach((o, k) => {
      if (k !== i && !o.out && o.ice > 0 && --o.ice === 0) melted.push(k);
    });
    return melted;
  }

  /* 도끼로 쪼갤 수 있는 블록인지: 두 칸 이상이고 두 겹이 아닌 것.
     두 겹 블록은 한 줄 통로에서 겉과 속 조각이 서로 길을 막아 못 푸는 판이 될 수 있어서 뺍니다. */
  function canSplit(b) {
    return !b.out && b.c2 == null && SHAPES[b.s].cells.length > 1;
  }

  /* 블록 i 를 한 칸짜리 조각들로 나눔 (색·화살표·얼음은 그대로).
     원래 블록은 없애고 조각을 state 끝에 붙인 뒤, 조각 번호들을 돌려줍니다. */
  function split(state, i) {
    const b = state[i];
    b.out = true;
    return SHAPES[b.s].cells.map(([dx, dy]) =>
      state.push({ s: 'dot', x: b.x + dx, y: b.y + dy, c: b.c, c2: null, ax: b.ax, ice: b.ice, out: false }) - 1);
  }

  function layersLeft(state) {
    return state.reduce((n, b) => n + (b.out ? 0 : b.c2 != null ? 2 : 1), 0);
  }

  return { SHAPES, newState, occupancy, fits, reachable, exitsAt, takeOut, canSplit, split, layersLeft };
});
