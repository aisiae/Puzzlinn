/* =========================================================
   벌집 정리 — 규칙 엔진 (honeycomb-engine.js)
   - 화면과 상관없는 순수 규칙만 둡니다. (게임 화면: honeycomb.js)
   - 판: 육각 칸 목록 (axial 좌표 q, r). 칸마다 타일 더미 = 색 번호 배열 (아래 → 위)
   - 규칙
     1) 아래 손패 3개 중 하나를 빈 칸에 놓아요.
     2) 이웃한 더미끼리 맨 위 색이 같으면 그 색 타일이 한쪽으로 모여요.
     3) 맨 위 같은 색이 CLEAR_AT(10)장 이상 쌓이면 그 색 타일이 터지고 점수가 올라요.
     4) 목표 장수만큼 터뜨리면 성공, 판이 꽉 차서 놓을 곳이 없으면 실패.
   - 브라우저에서는 window.HoneycombEngine, Node에서는 module.exports 로 씁니다.
========================================================= */
(function (root) {
  'use strict';

  const CLEAR_AT = 10;
  const DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, -1],
    [-1, 1]
  ];

  /* 시드 난수 (mulberry32). 상태는 숫자 하나라 저장·이어하기가 쉬워요 */
  function rngNext(state) {
    let t = (state + 0x6d2b79f5) >>> 0;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return { state: t, value: ((r ^ (r >>> 14)) >>> 0) / 4294967296 };
  }

  function makeRng(seed) {
    const rng = { state: seed >>> 0 };
    rng.next = function () {
      const o = rngNext(rng.state);
      rng.state = o.state;
      return o.value;
    };
    rng.int = function (a, b) {
      return a + Math.floor(rng.next() * (b - a + 1));
    };
    return rng;
  }

  /* 판 모양: cells = [[q, r], ...] → 이웃 목록 */
  function buildBoard(cells) {
    const index = new Map();
    cells.forEach(([q, r], i) => index.set(q + ',' + r, i));
    const neighbors = cells.map(([q, r]) =>
      DIRS.map(([dq, dr]) => index.get(q + dq + ',' + (r + dr))).filter(n => n !== undefined)
    );
    return { cells, neighbors, size: cells.length };
  }

  const top = s => (s && s.length ? s[s.length - 1] : -1);
  function topRun(s) {
    if (!s || !s.length) return 0;
    const c = s[s.length - 1];
    let n = 0;
    for (let i = s.length - 1; i >= 0 && s[i] === c; i--) n++;
    return n;
  }
  const isPure = s => !!s && s.length > 0 && topRun(s) === s.length;

  /* 손패 더미 하나 만들기
     stage: { colors, minSize, maxSize, mix } · board: 지금 판 (맨 위 색을 조금 더 자주 나오게) */
  function makeStack(rng, stage, stacks) {
    const size = rng.int(stage.minSize, stage.maxSize);
    const mix = stage.mix || [0.45, 0.4, 0.15]; // 색 1·2·3 겹 확률
    const roll = rng.next();
    let segs = roll < mix[0] ? 1 : roll < mix[0] + mix[1] ? 2 : 3;
    segs = Math.min(segs, size, stage.colors);

    const tops = [];
    if (stacks) stacks.forEach(s => s && s.length && tops.push(top(s)));
    const colors = [];
    // 맨 위 색: 판 위 색과 맞을 확률을 조금 높여서 너무 막히지 않게
    let first = tops.length && rng.next() < (stage.bias == null ? 0.4 : stage.bias)
      ? tops[Math.floor(rng.next() * tops.length)]
      : rng.int(0, stage.colors - 1);
    colors.push(first);
    while (colors.length < segs) {
      let c = rng.int(0, stage.colors - 1);
      if (c === colors[colors.length - 1]) c = (c + 1 + rng.int(0, stage.colors - 2)) % stage.colors;
      colors.push(c);
    }
    // 크기를 겹마다 나누기 (겹마다 1장 이상)
    const counts = new Array(segs).fill(1);
    for (let i = segs; i < size; i++) counts[rng.int(0, segs - 1)]++;
    // colors[0] 이 맨 위 → 배열은 아래부터
    const out = [];
    for (let i = segs - 1; i >= 0; i--) for (let k = 0; k < counts[i]; k++) out.push(colors[i]);
    return out;
  }

  function makeTray(rng, stage, stacks) {
    return [makeStack(rng, stage, stacks), makeStack(rng, stage, stacks), makeStack(rng, stage, stacks)];
  }

  /* 칸 하나에 더미를 놓은 뒤(또는 바뀐 뒤) 일어나는 합치기·터뜨리기를 차례대로 계산합니다.
     stacks 를 바로 바꾸고, 화면이 애니메이션으로 보여 줄 단계 목록을 돌려줘요.
       { type: 'move', from, to, color, count }
       { type: 'clear', at, color, count } */
  function resolve(board, stacks, start) {
    const steps = [];
    const queue = Array.isArray(start) ? start.slice() : [start];
    let guard = 0;
    while (queue.length && guard++ < 5000) {
      const c = queue.shift();
      const s = stacks[c];
      if (!s || !s.length) continue;
      const k = top(s);
      const matches = board.neighbors[c].filter(n => stacks[n] && stacks[n].length && top(stacks[n]) === k);

      if (!matches.length) {
        const run = topRun(s);
        if (run >= CLEAR_AT) {
          s.length -= run;
          steps.push({ type: 'clear', at: c, color: k, count: run });
          if (s.length) queue.unshift(c);
          board.neighbors[c].forEach(n => stacks[n] && stacks[n].length && queue.push(n));
        }
        continue;
      }

      // 이웃이 하나이고, 내 더미는 여러 색인데 이웃은 한 색뿐이면 → 내 위 색을 이웃으로 보내
      // 내 아래 색이 드러나 다음 합치기가 이어지게 해요. 그 밖에는 이웃들 것을 내 쪽으로 모아요.
      if (matches.length === 1 && !isPure(s) && isPure(stacks[matches[0]])) {
        const m = matches[0];
        const run = topRun(s);
        for (let i = 0; i < run; i++) stacks[m].push(s.pop());
        steps.push({ type: 'move', from: c, to: m, color: k, count: run });
        queue.unshift(m, c);
      } else {
        matches.forEach(m => {
          const ms = stacks[m];
          const run = topRun(ms);
          for (let i = 0; i < run; i++) s.push(ms.pop());
          steps.push({ type: 'move', from: m, to: c, color: k, count: run });
          if (ms.length) queue.push(m);
        });
        queue.unshift(c);
      }
    }
    return steps;
  }

  const emptyCount = stacks => stacks.reduce((n, s) => n + (s && s.length ? 0 : 1), 0);

  /* 스테이지 시작 상태 */
  function newGame(stage) {
    const board = buildBoard(stage.cells);
    const stacks = stage.cells.map(() => []);
    (stage.pre || []).forEach(([i, arr]) => (stacks[i] = arr.slice()));
    const rng = makeRng(stage.seed);
    const tray = makeTray(rng, stage, stacks);
    return { board, stacks, tray, rngState: rng.state, cleared: 0 };
  }

  const api = { CLEAR_AT, makeRng, buildBoard, makeStack, makeTray, resolve, top, topRun, isPure, emptyCount, newGame };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HoneycombEngine = api;
})(typeof window !== 'undefined' ? window : this);
