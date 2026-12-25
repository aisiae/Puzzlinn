/* =========================================================
   실타래 공방 — 규칙 엔진 (yarn-engine.js)
   ---------------------------------------------------------
   화면(yarn.js)과 스테이지 생성기(tools/gen_yarn.js)가 같이 씁니다.

   규칙
   - 그림은 size×size 칸의 '코'로 되어 있고, 아래에서부터 풀립니다.
     세로줄마다 맨 아래에 남아 있는 코만 풀 수 있어요.
   - 실뭉치 줄(queue)에서는 줄마다 맨 앞 실뭉치만 고를 수 있어요.
   - 고른 실뭉치는 빈 슬롯에 올라가 같은 색 코를 감고, 다 감으면 슬롯을 비웁니다.
   - 슬롯이 꽉 찼는데 아무 실도 감을 수 없으면 막힌 것.
   - 색마다 실뭉치 용량의 합 = 그림 속 코 수. 그래서 다 감으면 그림도 다 풀려요.
========================================================= */
const Yarn = (() => {
  const EMPTY = '.';

  function create(stage) {
    const size = stage.size;
    return {
      size,
      grid: stage.rows.join('').split(''),
      low: Array(size).fill(size - 1), // 세로줄마다 맨 아래 남은 코의 y (-1이면 빈 줄)
      left: size * size,
      slots: Array(stage.slots).fill(null),
      queue: stage.queue.map(col => col.map(s => ({ c: s.c, n: s.n, hidden: !!s.hidden })))
    };
  }

  function clone(st) {
    return {
      size: st.size,
      grid: st.grid.slice(),
      low: st.low.slice(),
      left: st.left,
      slots: st.slots.map(s => s && Object.assign({}, s)),
      queue: st.queue.map(col => col.slice())
    };
  }

  /* 실뭉치를 첫 빈 슬롯에 올립니다. 슬롯 번호를 돌려주고, 꽉 찼으면 -1 */
  function place(st, spool) {
    const i = st.slots.indexOf(null);
    if (i >= 0) st.slots[i] = { c: spool.c, n: spool.n, left: spool.n, x: st.size / 2, free: false };
    return i;
  }

  /* queue 의 col 번째 줄, row 번째 실뭉치를 고릅니다 (보통은 맨 앞 = 0) */
  function pick(st, col, row = 0) {
    const spool = st.queue[col] && st.queue[col][row];
    if (!spool) return -1;
    const i = place(st, spool);
    if (i >= 0) st.queue[col].splice(row, 1);
    return i;
  }

  /* 이 슬롯이 다음에 풀 코: 가장 아래, 그다음 방금 풀던 곳에서 가까운 순서 */
  function nextStitch(st, s) {
    let bx = -1, by = -1, bd = 0;
    for (let x = 0; x < st.size; x++) {
      let y = st.low[x];
      // 코바늘을 쓴 실뭉치는 가려진 코도 꺼낼 수 있음
      if (s.free) while (y >= 0 && st.grid[y * st.size + x] !== s.c) y--;
      if (y < 0 || st.grid[y * st.size + x] !== s.c) continue;
      const d = Math.abs(x - s.x);
      if (y > by || (y === by && d < bd)) {
        bx = x;
        by = y;
        bd = d;
      }
    }
    return bx < 0 ? null : { x: bx, y: by };
  }

  /* 한 박자: 슬롯마다 한 코씩 풉니다. 푼 코 목록을 돌려줘요 (비어 있으면 멈춘 상태) */
  function step(st) {
    const out = [];
    st.slots.forEach((s, i) => {
      if (!s || s.wait) return;
      const p = nextStitch(st, s);
      if (!p) return;
      st.grid[p.y * st.size + p.x] = EMPTY;
      while (st.low[p.x] >= 0 && st.grid[st.low[p.x] * st.size + p.x] === EMPTY) st.low[p.x]--;
      st.left--;
      s.left--;
      s.x = p.x;
      if (!s.left) st.slots[i] = null;
      out.push({ slot: i, x: p.x, y: p.y, c: s.c, left: s.left, n: s.n });
    });
    return out;
  }

  function settle(st) {
    while (step(st).length);
    return st;
  }

  const won = st => st.left === 0;
  const full = st => !st.slots.includes(null);
  const canWind = st => st.slots.some(s => s && nextStitch(st, s));
  const stuck = st => !won(st) && full(st) && !canWind(st);

  /* 지금 풀 수 있는 색 → 코 수 */
  function exposed(st) {
    const out = {};
    st.low.forEach((y, x) => {
      if (y < 0) return;
      const c = st.grid[y * st.size + x];
      out[c] = (out[c] || 0) + 1;
    });
    return out;
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* 실뭉치들을 cols 줄로 늘어놓되, 반드시 끝까지 풀 수 있는 순서가 하나는 있게 합니다.
     실제로 한 번 끝까지 풀어 본 순서를 줄마다 나눠 담으므로 그 순서대로 하면 항상 클리어.
     greed: 1이면 바로 풀 수 있는 색 위주(쉬움), 0이면 아무 색이나(슬롯을 오래 차지 → 어려움) */
  function arrange(start, spools, cols, rand, greed, tries = 60) {
    for (let t = 0; t < tries; t++) {
      let st = settle(clone(start));
      const pool = shuffled(spools, rand);
      const order = [];
      while (pool.length) {
        const open = exposed(st);
        const eager = rand() < greed;
        const colors = shuffled([...new Set(pool.map(s => s.c))], rand);
        if (eager) colors.sort((a, b) => (open[b] ? 1 : 0) - (open[a] ? 1 : 0));
        let moved = false;
        for (const c of colors) {
          const next = clone(st);
          const k = pool.findIndex(s => s.c === c);
          if (place(next, pool[k]) < 0) break;
          settle(next);
          if (full(next) && next.left) continue;
          order.push(pool.splice(k, 1)[0]);
          st = next;
          moved = true;
          break;
        }
        if (!moved) break;
      }
      if (pool.length || !won(st)) continue;
      const queue = Array.from({ length: cols }, () => []);
      order.forEach(s => {
        const min = Math.min(...queue.map(q => q.length));
        const ok = queue.filter(q => q.length <= min + 1);
        ok[Math.floor(rand() * ok.length)].push(s);
      });
      return { queue, order };
    }
    return null;
  }

  return { create, clone, place, pick, step, settle, won, full, canWind, stuck, exposed, arrange, rng, shuffled, nextStitch };
})();
if (typeof module !== 'undefined') module.exports = Yarn;
