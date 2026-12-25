/* =========================================================
   실타래 공방 — 규칙 엔진 (yarn-engine.js)
   ---------------------------------------------------------
   화면(yarn.js)과 스테이지 생성기(tools/gen_yarn.js)가 같이 씁니다.

   규칙
   - 그림은 세로줄(코의 기둥)로 되어 있고, 줄마다 맨 아래 코만 풀 수 있어요.
     아래가 풀리면 그 줄이 통째로 내려오고, 그림 위에 숨어 있던 실이 이어서 나옵니다.
   - 실뭉치 줄(queue)에서는 줄마다 맨 앞 실뭉치만 고를 수 있어요.
   - 고른 실뭉치는 빈 슬롯에 올라가, 맨 아래가 같은 색인 모든 줄에서 한꺼번에 실을 감습니다.
     다 감으면 슬롯을 비웁니다.
   - 슬롯에 같은 색이 3개 모이면 하나로 합쳐져 슬롯 2칸이 비어요.
   - 슬롯이 꽉 찼는데 아무 실도 감을 수 없으면 막힌 것.
   - 색마다 실뭉치 용량의 합 = 코 수. 그래서 다 감으면 그림도 다 풀려요.
========================================================= */
const Yarn = (() => {
  const FREE_PER_STEP = 8; // 코바늘을 쓴 실뭉치가 한 박자에 감는 코 수

  /* cols[x] = 그 줄의 코 색들 (위 → 아래 순서라서 맨 아래 코가 배열 끝) */
  function create(stage) {
    const size = stage.size;
    const all = (stage.over || '') + stage.art;
    const cols = Array.from({ length: size }, () => []);
    for (let i = 0; i < all.length; i++) cols[i % size].push(all[i]);
    return {
      size,
      cols,
      left: all.length,
      total: all.length,
      slots: Array(stage.slots).fill(null),
      queue: stage.queue.map(col => col.map(s => ({ c: s.c, n: s.n, hidden: !!s.hidden })))
    };
  }

  function clone(st) {
    return Object.assign({}, st, {
      cols: st.cols.map(c => c.slice()),
      slots: st.slots.map(s => s && Object.assign({}, s)),
      queue: st.queue.map(col => col.slice())
    });
  }

  /* 실뭉치를 첫 빈 슬롯에 올립니다. 슬롯 번호를 돌려주고, 꽉 찼으면 -1 */
  function place(st, spool) {
    const i = st.slots.indexOf(null);
    if (i >= 0) st.slots[i] = { c: spool.c, n: spool.n, left: spool.n, free: false };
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

  /* 같은 색 3개 → 가운데 하나로 합치기. 합쳐졌으면 { from: [슬롯 3개], to } */
  function merge(st) {
    const by = {};
    for (let i = 0; i < st.slots.length; i++) {
      const s = st.slots[i];
      if (!s || s.wait) continue;
      const list = (by[s.c] = by[s.c] || []);
      list.push(i);
      if (list.length < 3) continue;
      const [a, b, c] = list.map(k => st.slots[k]);
      const to = list[1];
      st.slots[to] = { c: s.c, n: a.n + b.n + c.n, left: a.left + b.left + c.left, free: a.free || b.free || c.free };
      st.slots[list[0]] = st.slots[list[2]] = null;
      return { from: list, to };
    }
    return null;
  }

  const bottom = col => col[col.length - 1];

  /* 이 슬롯이 이번 박자에 풀 줄들. 다 못 감으면 많이 남은 줄부터 */
  function reach(st, s) {
    const xs = [];
    st.cols.forEach((col, x) => bottom(col) === s.c && xs.push(x));
    if (xs.length > s.left) {
      xs.sort((a, b) => st.cols[b].length - st.cols[a].length || a - b);
      xs.length = s.left;
    }
    return xs;
  }

  /* 코바늘: 가려져 있어도 가장 아래쪽에 있는 같은 색 코 */
  function deepest(st, c) {
    let best = null;
    st.cols.forEach((col, x) => {
      const y = col.lastIndexOf(c);
      const d = col.length - 1 - y;
      if (y >= 0 && (!best || d < best.d)) best = { x, y, d };
    });
    return best;
  }

  /* 한 박자: 슬롯마다 닿는 줄에서 한 코씩 풉니다.
     [{ slot, c, xs, inner, left, n }] 를 돌려줘요 (비어 있으면 멈춘 상태) */
  function step(st) {
    const out = [];
    st.slots.forEach((s, i) => {
      if (!s || s.wait) return;
      const xs = reach(st, s);
      xs.forEach(x => st.cols[x].pop());
      s.left -= xs.length;
      const inner = []; // 가운데에서 빠진 줄 (화면에서 줄을 다시 그려야 함)
      if (s.free) {
        for (let k = 0; k < FREE_PER_STEP && s.left; k++) {
          const p = deepest(st, s.c);
          st.cols[p.x].splice(p.y, 1);
          s.left--;
          inner.push(p.x);
        }
      }
      if (!xs.length && !inner.length) return;
      st.left -= xs.length + inner.length;
      if (!s.left) st.slots[i] = null;
      out.push({ slot: i, c: s.c, xs, inner, left: s.left, n: s.n });
    });
    return out;
  }

  function settle(st) {
    for (;;) {
      while (merge(st));
      if (!step(st).length) return st;
    }
  }

  const won = st => st.left === 0;
  const full = st => !st.slots.includes(null);
  const canWind = st => st.slots.some(s => s && (s.free || st.cols.some(col => bottom(col) === s.c)));
  const stuck = st => !won(st) && full(st) && !canWind(st);

  /* 지금 풀 수 있는 색 → 줄 수 */
  function exposed(st) {
    const out = {};
    st.cols.forEach(col => col.length && (out[bottom(col)] = (out[bottom(col)] || 0) + 1));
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

  return { create, clone, place, pick, merge, step, settle, won, full, canWind, stuck, exposed, arrange, rng, shuffled };
})();
if (typeof module !== 'undefined') module.exports = Yarn;
