/* =========================================================
   컬러 블록 — 스테이지 생성기
     node tools/gen_colorblock.js               처음 100판을 새로 만들어 colorblock-stages.js 저장
     node tools/gen_colorblock.js --append 20   지금 판은 그대로 두고 뒤에 20판 추가 (매주 자동 추가가 사용)
     node tools/gen_colorblock.js --check       저장된 판이 모두 풀리는지, 같은 판이 없는지 확인
   ---------------------------------------------------------
   무작위로 판을 만들고 규칙 엔진으로 끝까지 풀어 본 뒤,
   "문까지 가기 전에 다른 블록을 먼저 비켜 줘야 하는 횟수(prep)"가
   planFor 에 적은 범위에 드는 판만 고릅니다. 풀리지 않는 판은 절대 저장되지 않아요.
========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../colorblock-engine.js');
const OUT = path.join(__dirname, '..', 'colorblock-stages.js');

/* ---------- 난수 (시드 고정) ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- 풀이 ----------
   나갈 수 있는 블록은 바로 내보내고(항상 이득), 없으면 너비 우선 탐색으로
   가장 적은 이동으로 다음 블록이 나갈 수 있는 상태를 찾습니다. */
function solve(level, cap) {
  let state = E.newState(level);
  const steps = [];
  const phases = [];
  let prep = 0;
  while (E.layersLeft(state) > 0) {
    const found = nextExit(level, state, cap);
    if (!found) return null;
    phases.push(found.moves.length);
    prep += found.moves.length;
    found.moves.forEach(m => {
      state[m[0]].x = m[1];
      state[m[0]].y = m[2];
      steps.push({ i: m[0], x: m[1], y: m[2] });
    });
    const [i, x, y, side] = found.exit;
    state[i].x = x;
    state[i].y = y;
    steps.push({ i, x, y, out: side });
    E.takeOut(state, i);
  }
  return { steps, prep, hardest: Math.max(...phases) };
}

function exitNow(level, state) {
  const grid = E.occupancy(level, state);
  for (let i = 0; i < state.length; i++) {
    if (state[i].out || state[i].ice) continue;
    if (!level.doors.some(d => d.c === state[i].c)) continue;
    for (const [x, y] of E.reachable(level, state, grid, i)) {
      const ex = E.exitsAt(level, state, grid, i, x, y);
      if (ex.length) return [i, x, y, ex[0].side];
    }
  }
  return null;
}

function nextExit(level, start, cap) {
  const live = start.map((b, i) => i).filter(i => !start[i].out);
  const pos = start.map(b => [b.x, b.y]);
  const st = start.map(b => Object.assign({}, b));
  const load = p => p.forEach(([x, y], i) => { st[i].x = x; st[i].y = y; });
  const key = p => live.map(i => String.fromCharCode(48 + p[i][0] + p[i][1] * 10)).join('');
  const queue = [{ p: pos, prev: null, m: null }];
  const seen = new Set([key(pos)]);
  for (let q = 0; q < queue.length; q++) {
    const node = queue[q];
    load(node.p);
    const exit = exitNow(level, st);
    if (exit) {
      const moves = [];
      for (let n = node; n.m; n = n.prev) moves.unshift(n.m);
      return { moves, exit };
    }
    if (queue.length > cap) continue; // 더 넓히지 않고 이미 찾은 상태만 확인
    const grid = E.occupancy(level, st);
    for (const i of live) {
      if (node.m && node.m[0] === i) continue;
      const reach = E.reachable(level, st, grid, i);
      for (let k = 1; k < reach.length; k++) {
        const p = node.p.slice();
        p[i] = reach[k];
        const id = key(p);
        if (seen.has(id)) continue;
        seen.add(id);
        queue.push({ p, prev: node, m: [i, reach[k][0], reach[k][1]] });
      }
    }
  }
  return null;
}

/* ---------- 무작위 판 ---------- */
const SMALL = ['dot', 'h2', 'v2', 'h2', 'v2', 'sq', 'c1', 'c2', 'c3', 'c4'];
const MID = SMALL.concat(['h3', 'v3', 'h3', 'v3', 'c1', 'c2', 'c3', 'c4', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 't1', 't2', 't3', 't4', 'sq']);
const BIG = MID.concat(['z1', 'z2', 'z3', 'z4', 'r6', 'r7', 'plus', 'u1', 'u2', 'l1', 'l4', 'l6', 'l7', 't1', 't2', 't3', 't4']);

// 비슷한 색(청록·진초록, 남색·보라)은 색이 많은 판에서만 함께 나오게
function pickColors(r, n) {
  const a = shuffle(r, [0, 1, 2, 3, 4, 7]);
  const twins = shuffle(r, [pick(r, [5, 6]), pick(r, [8, 9])]);
  const first = shuffle(r, a.concat(twins)).slice(0, n);
  const rest = shuffle(r, [5, 6, 8, 9].filter(c => !first.includes(c) && !twins.includes(c)));
  return first.concat(rest).slice(0, n);
}

/* 틀에서 파낼 칸들: 모서리, 위·아래 가운데 홈, 양옆 홈, 가운데 기둥 */
function carve(r, w, h) {
  const out = [];
  const both = (x, y) => out.push([x, y], [w - 1 - x, y]);
  const kind = pick(r, ['corner', 'corner', 'notch', 'notch', 'side', 'pillar']);
  const bottom = r() < 0.65;
  const row = k => (bottom ? h - 1 - k : k);
  if (kind === 'corner') {
    const [cw, ch] = pick(r, w >= 6 ? [[1, 1], [1, 2], [2, 1], [2, 2]] : [[1, 1], [1, 2]]);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) both(x, row(y));
  } else if (kind === 'notch') {
    const nw = w % 2 ? (w >= 7 ? pick(r, [1, 3]) : 1) : 2;
    const nh = int(r, 1, 2);
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) out.push([(w - nw) / 2 + x, row(y)]);
  } else if (kind === 'side') {
    both(0, int(r, 2, h - 3));
  } else {
    both(Math.floor((w - 1) / 2), int(r, 2, h - 3));
  }
  return out;
}

/* 벽을 뺀 칸이 한 덩어리로 이어져 있는지 */
function connected(w, h, walls) {
  const start = Array.from({ length: w * h }, (_, k) => k).find(k => !walls.has(k));
  const seen = new Set([start]);
  const q = [start];
  for (const k of q) {
    const x = k % w;
    const y = (k - x) / w;
    [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].forEach(([a, b]) => {
      const n = b * w + a;
      if (a < 0 || b < 0 || a >= w || b >= h || walls.has(n) || seen.has(n)) return;
      seen.add(n);
      q.push(n);
    });
  }
  return seen.size === w * h - walls.size;
}

function makeLevel(r, p) {
  const { w, h } = p;
  const level = { w, h, walls: [], doors: [], blocks: [] };
  const used = new Set();
  // 벽: 좌우 대칭으로 모서리·가운데를 파내서 틀 모양을 다양하게
  for (let n = 0; n < p.walls; n++) carve(r, w, h).forEach(([x, y]) => used.add(y * w + x));
  if (used.size > w * h * 0.24 || !connected(w, h, used)) return null;
  used.forEach(k => level.walls.push([k % w, Math.floor(k / w)]));
  const blockCount = p.blocks || Math.round((w * h - used.size) / p.area);
  const palette = pickColors(r, p.colors);
  const pool = p.shapes;
  let tries = 0;
  while (level.blocks.length < blockCount && tries++ < 260) {
    const s = pick(r, pool);
    const sh = E.SHAPES[s];
    if (sh.w > w - 1 || sh.h > h - 1) continue;
    const x = int(r, 0, w - sh.w);
    const y = int(r, 0, h - sh.h);
    const cells = sh.cells.map(([dx, dy]) => (y + dy) * w + x + dx);
    if (cells.some(k => used.has(k))) continue;
    cells.forEach(k => used.add(k));
    const n = level.blocks.length;
    level.blocks.push({ s, x, y, c: n < palette.length ? palette[n] : pick(r, palette) });
  }
  if (level.blocks.length < blockCount) return null;
  shuffle(r, level.blocks).slice(0, p.layers).forEach(b => {
    b.c2 = pick(r, palette.filter(c => c !== b.c));
  });

  // 문: 색마다 하나 (그 색 블록이 모두 지나갈 수 있는 길이로)
  const taken = { T: new Set(), B: new Set(), L: new Set(), R: new Set() };
  level.walls.forEach(([x, y]) => {
    if (y === 0) taken.T.add(x);
    if (y === h - 1) taken.B.add(x);
    if (x === 0) taken.L.add(y);
    if (x === w - 1) taken.R.add(y);
  });
  for (const c of palette) {
    const mine = level.blocks.filter(b => b.c === c || b.c2 === c).map(b => E.SHAPES[b.s]);
    if (!mine.length) return null;
    const spots = [];
    ['T', 'B', 'L', 'R'].forEach(side => {
      const vert = side === 'T' || side === 'B';
      const len = Math.max(...mine.map(s => (vert ? s.w : s.h)));
      const max = vert ? w : h;
      for (let at = 0; at + len <= max; at++) {
        let ok = true;
        for (let k = at; k < at + len; k++) if (taken[side].has(k)) ok = false;
        if (ok) spots.push({ side, at, len, c });
      }
    });
    if (!spots.length) return null;
    // 네 면을 고르게 쓰도록 면을 먼저 고르고 자리를 고름
    const side = pick(r, Array.from(new Set(spots.map(s => s.side))));
    const d = pick(r, spots.filter(s => s.side === side));
    for (let k = d.at; k < d.at + d.len; k++) taken[side].add(k);
    level.doors.push(d);
  }

  // 화살표 블록: 문과 같은 줄에 있어서 한 방향으로만 움직여도 나갈 수 있는 블록 중에서
  const arrows = level.blocks.filter(b => b.c2 == null).map(b => {
    const d = level.doors.find(o => o.c === b.c);
    const vert = d.side === 'T' || d.side === 'B';
    const from = vert ? b.x : b.y;
    const size = vert ? E.SHAPES[b.s].w : E.SHAPES[b.s].h;
    return from >= d.at && from + size <= d.at + d.len ? [b, vert ? 'v' : 'h'] : null;
  }).filter(Boolean);
  if (arrows.length < p.arrows) return null;
  shuffle(r, arrows).slice(0, p.arrows).forEach(([b, ax]) => (b.ax = ax));

  const plain = shuffle(r, level.blocks.filter(b => !b.ax && b.c2 == null));
  if (plain.length < p.ice) return null;
  plain.slice(0, p.ice).forEach((b, k) => (b.ice = Math.min(blockCount - 2, int(r, 2, blockCount > 12 ? 5 : 3) + k * 2)));
  return level;
}

/* 처음부터 바로 나갈 수 있는 블록 수 / 이미 문에 붙어 있는 블록이 있는지 */
function opening(level) {
  const st = E.newState(level);
  const grid = E.occupancy(level, st);
  let free = 0;
  let touching = false;
  st.forEach((b, i) => {
    if (E.exitsAt(level, st, grid, i, b.x, b.y).length) touching = true;
    if (E.reachable(level, st, grid, i).some(([x, y]) => E.exitsAt(level, st, grid, i, x, y).length)) free++;
  });
  return { free, touching };
}

/* ---------- 스테이지 계획 ----------
   1~2판은 조작을 익히는 판이고, 3판부터 바로 순서를 생각해야 풀립니다.
   3판 아이템 안내, 5판부터 화살표, 9판부터 얼음, 14판부터 두 겹 블록.
   판 크기는 일부러 섞었습니다 (계속 커지기만 하면 단조로워서). */
const FIRST = 100; // 처음부터 들어 있는 판 수 (그 뒤는 매주 추가)
const WEEK = 20; // 매주 추가할 때 난이도가 한 바퀴 도는 묶음
const SIZES = [
  [[5, 6], [6, 6], [5, 7], [6, 7], [5, 5], [7, 6], [6, 6], [4, 6]],
  [[6, 7], [6, 6], [7, 7], [5, 7], [6, 8], [7, 6], [8, 7], [6, 7], [5, 6], [7, 8]],
  [[7, 7], [6, 8], [7, 8], [6, 7], [8, 8], [7, 9], [6, 6], [8, 7], [5, 8], [7, 7]],
  [[7, 8], [8, 8], [6, 8], [7, 9], [7, 7], [8, 9], [6, 9], [6, 7], [8, 8], [7, 8]]
];
// 처음 100판: 쉬움 20 · 보통 25 · 어려움 30 · 전문가 25 / 매주 20판: 어려움 8 · 전문가 12
function diffOf(id) {
  if (id > FIRST) return (id - FIRST - 1) % WEEK < 8 ? 2 : 3;
  return id <= 20 ? 0 : id <= 45 ? 1 : id <= 75 ? 2 : 3;
}
function planFor(id) {
  if (id === 1) return { w: 4, h: 5, blocks: 3, colors: 3, walls: 0, arrows: 0, ice: 0, layers: 0, lo: 1, hi: 1 };
  if (id === 2) return { w: 5, h: 5, blocks: 5, colors: 4, walls: 0, arrows: 0, ice: 0, layers: 0, lo: 2, hi: 4 };
  const diff = diffOf(id);
  // t: 0(처음) → 1(100판). 매주 추가되는 판은 어려움 후반 ~ 전문가 후반을 오감
  const t = id <= FIRST ? id / FIRST : 0.65 + 0.35 * (((id - FIRST - 1) % WEEK) / (WEEK - 1));
  const list = SIZES[diff];
  const [w, h] = list[(id * 3 + Math.floor(id / list.length)) % list.length];
  const cells = w * h;
  const area = 3.9 - 0.7 * t; // 블록 하나가 차지하는 평균 칸 수 (작을수록 빽빽)
  const blocks = Math.round(cells / area);
  const big = cells >= 48 ? 1 : 0;
  let lo = Math.round(blocks * (0.62 + 0.36 * t));
  let hi = Math.round(lo * 1.6) + 1;
  if (id >= 8) lo = Math.max(lo, 6);
  if (id <= 10) { // 처음 열 판은 한 판씩 차근차근 어려워지게
    hi = Math.round(4 + id * 0.8);
    lo = Math.min(lo, hi - 2);
  }
  return {
    w, h, area,
    colors: Math.min(10, Math.max(4, Math.round(blocks * 0.42) + 2)),
    walls: id < 6 ? 0 : [1, 0, 1, 2, 1, 0, 1, 1][id % 8],
    arrows: id < 5 ? 0 : id === 5 ? 2 : 1 + ((id >> 1) % 2) * big,
    ice: id < 9 ? 0 : Math.min(4, 1 + Math.floor(t * 2) + big * (id % 2)),
    layers: id < 14 ? 0 : Math.min(6, 1 + Math.floor(t * 4) + big * ((id >> 2) % 2)),
    lo, hi
  };
}
const CAP = 12000; // 한 번에 살펴볼 상태 수 (이보다 복잡하면 사람에게도 무리라서 버림)
function timeFor(level, prep, diff) {
  const layers = level.blocks.reduce((n, b) => n + (b.c2 != null ? 2 : 1), 0);
  const t = (18 + layers * 4 + prep * 5) * [1.2, 1.1, 1.05, 1][diff];
  return Math.ceil(t / 5) * 5;
}

function generate(id) {
  const plan = planFor(id);
  const { w, h, lo, hi } = plan;
  const diff = diffOf(id);
  const shapes = id <= 2 ? SMALL : id <= 8 ? MID : BIG;
  const r = rng(id * 7919 + 20261227);
  const want = id <= 1 ? 1 : 8; // 후보 몇 개 중에서 가장 알맞은 판을 고를지
  const t0 = Date.now();
  let best = null;
  let near = null; // 범위에 드는 판을 끝내 못 찾았을 때 쓸, 가장 어려운 판
  let found = 0;
  let n = 0;
  while (found < want && Date.now() - t0 < 30000) {
    n++;
    const level = makeLevel(r, Object.assign({ shapes }, plan));
    if (!level) continue;
    const op = opening(level);
    if (op.touching || op.free > (id <= 2 ? 3 : 2)) continue; // 처음부터 거저 나가는 블록은 2개까지
    const sol = solve(level, CAP);
    // 한 고비에서 연달아 비켜야 하는 횟수는 난이도별로 제한 (너무 막막한 판 방지)
    if (!sol || sol.prep > hi || sol.hardest > [4, 5, 6, 7][diff]) continue;
    // 한 번에 여러 개를 비켜야 하는 고비가 있을수록 좋은 판
    const cand = { score: sol.prep + Math.min(5, sol.hardest) * 1.5 - op.free * 2, level, sol };
    if (sol.prep < lo) {
      if (!near || cand.score > near.score) near = cand;
      continue;
    }
    found++;
    if (!best || cand.score > best.score) best = cand;
  }
  const got = best || near;
  if (!got) throw new Error(`stage ${id}: 판을 못 만들었어요 (${n}번 시도)`);
  const { level, sol } = got;
  const time = timeFor(level, sol.prep, diff);
  console.log(`${id}\t${w}x${h}\tprep ${sol.prep}${best ? '' : ` (목표 ${lo} 미달)`}\thardest ${sol.hardest}\t${time}s\ttries ${n}\t${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return Object.assign({ id, diff, time }, level);
}

/* from ~ to 판을 여러 코어로 나눠서 생성 */
function generateRange(from, to) {
  const { Worker } = require('worker_threads');
  const total = to - from + 1;
  const todo = Array.from({ length: total }, (_, k) => to - k);
  const done = [];
  const lanes = Math.max(1, Math.min(4, require('os').cpus().length));
  return new Promise((ok, no) => {
    for (let k = 0; k < lanes; k++) {
      const w = new Worker(__filename);
      const next = () => (todo.length ? w.postMessage(todo.shift()) : w.terminate());
      w.on('error', no);
      w.on('message', s => {
        done.push(s);
        if (done.length === total) ok(done.sort((a, b) => a.id - b.id));
        next();
      });
      next();
    }
  });
}

function loadStages() {
  const win = {};
  new Function('window', fs.readFileSync(OUT, 'utf8'))(win);
  return win.COLORBLOCK_STAGES;
}

// 판의 내용만 비교하기 위한 문자열 (번호·시간 제외)
const signature = s => JSON.stringify([s.w, s.h, s.walls, s.doors, s.blocks]);

async function append(count) {
  if (!Number.isInteger(count) || count < 1) throw new Error('--append 뒤에 추가할 판 수를 적어 주세요');
  const old = loadStages();
  const from = old.length + 1;
  const added = await generateRange(from, from + count - 1);
  const seen = new Set(old.map(signature));
  added.forEach(s => {
    if (seen.has(signature(s))) throw new Error(`stage ${s.id}: 이미 있는 판과 같아요`);
    seen.add(signature(s));
  });
  write(old.concat(added));
}

function check() {
  const stages = loadStages();
  const seen = new Set();
  let bad = 0;
  stages.forEach((s, k) => {
    const sol = solve(s, CAP);
    const cells = new Set(s.walls.map(([x, y]) => y * s.w + x));
    let overlap = false;
    s.blocks.forEach(b => E.SHAPES[b.s].cells.forEach(([dx, dy]) => {
      const key = (b.y + dy) * s.w + b.x + dx;
      if (cells.has(key)) overlap = true;
      cells.add(key);
    }));
    const twin = seen.has(signature(s));
    seen.add(signature(s));
    if (!sol || overlap || twin || s.id !== k + 1) {
      bad++;
      console.log(`stage ${s.id}: 문제 있음`, { solved: !!sol, overlap, twin });
    }
  });
  console.log(`${stages.length}판 확인, 문제 ${bad}판`);
  process.exit(bad ? 1 : 0);
}

function write(stages) {
  const head =
    '/* 컬러 블록 스테이지 — tools/gen_colorblock.js 가 만든 파일입니다. 직접 고치지 마세요.\n' +
    '   모양 설명은 colorblock-engine.js 맨 위에 있어요. */\n';
  fs.writeFileSync(OUT, head +
    "window.COLORBLOCK_DIFFICULTIES = ['쉬움', '보통', '어려움', '전문가'];\n" +
    'window.COLORBLOCK_STAGES = [\n' + stages.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];\n');
}

const { isMainThread, parentPort } = require('worker_threads');
if (!isMainThread) {
  // 작업 스레드 안에서도 require.main === module 이라서 먼저 걸러야 함
  parentPort.on('message', id => parentPort.postMessage(generate(id)));
} else if (require.main === module) {
  const at = process.argv.indexOf('--append');
  if (process.argv.includes('--check')) check();
  else if (at > 0) append(Number(process.argv[at + 1])).catch(err => {
    console.error(err);
    process.exit(1);
  });
  else generateRange(1, FIRST).then(write);
}
module.exports = { CAP, solve, generate, loadStages, planFor, diffOf, FIRST };

