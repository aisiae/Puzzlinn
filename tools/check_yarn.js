/* 실타래 공방 스테이지 검사: node tools/check_yarn.js
   모든 판에 대해 (1) 색마다 실뭉치 용량 합 = 그림 코 수 (2) 실제로 끝까지 풀리는 순서가 있는지 확인 */
const assert = require('node:assert/strict');
const Yarn = require('../yarn-engine');
const STAGES = require('../yarn-stages');

/* 줄 맨 앞만 고르는 실제 규칙으로 푸는 순서 찾기.
   바로 감을 수 있는 색부터 시도하고, 막히면 한 수 물러나는 깊이 우선 탐색 (한도를 넘으면 순서를 바꿔 재시작) */
function solve(stage) {
  for (let seed = 1; seed <= 400; seed++) {
    const rand = Yarn.rng(seed);
    let budget = 400;
    const seen = new Set();
    const visit = (st, path) => {
      if (Yarn.won(st)) return path;
      const key = st.queue.map(q => q.length).join();
      if (Yarn.full(st) || seen.has(key) || --budget < 0) return null;
      seen.add(key);
      const open = Yarn.exposed(st);
      const cols = Yarn.shuffled(st.queue.map((_, i) => i).filter(i => st.queue[i].length), rand);
      cols.sort((a, b) => (open[st.queue[b][0].c] ? 1 : 0) - (open[st.queue[a][0].c] ? 1 : 0));
      for (const c of cols) {
        const next = Yarn.clone(st);
        Yarn.pick(next, c);
        const r = visit(Yarn.settle(next), path.concat(c));
        if (r) return r;
      }
      return null;
    };
    const path = visit(Yarn.create(stage), []);
    if (path) return path;
  }
  return null;
}

if (require.main === module) {
  assert.equal(new Set(STAGES.map(s => s.art)).size, STAGES.length);
  STAGES.forEach((s, i) => {
    assert.equal(s.id, i + 1);
    assert.equal(s.art.length, s.size * s.size);
    const need = {};
    assert.equal(s.over.length % s.size, 0);
    (s.art + s.over).split('').forEach(c => (need[c] = (need[c] || 0) + 1));
    s.queue.flat().forEach(q => (need[q.c] -= q.n));
    assert(Object.values(need).every(n => n === 0), `${s.id}: 용량 합이 다름`);
    const path = solve(s);
    assert(path, `${s.id} ${s.name}: 푸는 순서를 못 찾음`);
    const st = Yarn.create(s);
    path.forEach(c => {
      assert(Yarn.pick(st, c) >= 0);
      Yarn.settle(st);
    });
    assert(Yarn.won(st));
  });
  // 규칙 확인: 가려진 색은 못 감고, 슬롯이 차면 막힘, 코바늘은 가려진 색도 감음
  const tiny = { size: 2, art: 'rrbb', over: '', slots: 1, queue: [[{ c: 'r', n: 2 }], [{ c: 'b', n: 2 }]] };
  const st = Yarn.create(tiny);
  Yarn.pick(st, 0);
  assert.equal(Yarn.step(st).length, 0);
  assert(Yarn.stuck(st));
  assert.equal(Yarn.pick(st, 1), -1);
  st.slots[0].free = true;
  Yarn.settle(st);
  Yarn.pick(st, 1);
  assert(Yarn.won(Yarn.settle(st)));
  // 같은 색 3개는 가운데 하나로 합쳐짐
  const tri = Yarn.create({ size: 2, art: 'rrrrbb', over: '', slots: 3, queue: [[{ c: 'r', n: 2 }, { c: 'r', n: 1 }, { c: 'r', n: 1 }, { c: 'b', n: 2 }]] });
  [0, 0, 0].forEach(q => Yarn.pick(tri, q));
  assert.deepEqual(Yarn.merge(tri), { from: [0, 1, 2], to: 1 });
  assert.equal(tri.slots[1].left, 4);
  Yarn.settle(tri);
  Yarn.pick(tri, 0);
  assert(Yarn.won(Yarn.settle(tri)));
  console.log(`${STAGES.length}개 스테이지 모두 클리어 가능`);
}
module.exports = { solve };
