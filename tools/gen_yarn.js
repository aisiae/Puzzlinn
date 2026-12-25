/* 실타래 공방 스테이지 생성기
   1) tools/yarn_pictures.py 의 도안 50장을 읽고
   2) 색마다 실뭉치로 나눈 뒤, 끝까지 풀 수 있는 배치 후보를 여러 개 만들고
   3) 연습용 봇이 여러 번 해 본 성공률이 난이도 목표에 가장 가까운 배치를 고릅니다.
   실행: node tools/gen_yarn.js   → yarn-stages.js 를 새로 씀 (결과는 항상 같음) */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const Yarn = require('../yarn-engine');

const ROOT = path.join(__dirname, '..');
const SLOTS = 6;
const DIFFS = [
  // 마지막 스테이지, 이름, 줄 수, 봇 목표 성공률(처음→끝), 숨은 실뭉치 비율
  { to: 10, diff: 0, cols: 4, goal: [1, 0.85], hidden: 0 },
  { to: 22, diff: 1, cols: 4, goal: [0.8, 0.5], hidden: 0.12 },
  { to: 36, diff: 2, cols: 4, goal: [0.5, 0.25], hidden: 0.2 },
  { to: 50, diff: 3, cols: 4, goal: [0.25, 0.08], hidden: 0.28 }
];

/* 그림 위에 숨어서 이어 나오는 실: 그림에 많이 쓴 색으로 만든 굵은 색 띠.
   띠마다 물결·계단·좌우 나눔 중 하나라서 풀리는 순서가 줄마다 달라져요 */
function overlay(rows, height, rand) {
  const size = rows.length;
  const count = {};
  rows.join('').split('').forEach(c => (count[c] = (count[c] || 0) + 1));
  const palette = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 6);
  const cols = Array.from({ length: size }, () => []); // 아래 → 위
  let prev = rows[0][0];
  while (cols.some(c => c.length < height)) {
    const thick = 4 + Math.floor(rand() * 6);
    const pick = not => {
      const ok = palette.filter(c => !not.includes(c));
      return ok[Math.floor(rand() * ok.length)];
    };
    const a = pick([prev]);
    const b = pick([prev, a]) || a;
    const kind = Math.floor(rand() * 3);
    const cut = Math.round(size * (0.15 + rand() * 0.25));
    const phase = rand() * 6;
    for (let x = 0; x < size; x++) {
      const side = kind === 2 && (x < cut || x >= size - cut);
      const wave = kind === 0 ? Math.round(Math.sin(x / size * 7 + phase) * 2) : kind === 1 ? Math.floor(x / cut) % 3 : 0;
      for (let i = 0; i < Math.max(2, thick + wave); i++) cols[x].push(side ? b : a);
    }
    prev = a;
  }
  let out = '';
  for (let y = height - 1; y >= 0; y--) for (let x = 0; x < size; x++) out += cols[x][y];
  return out;
}

function split(all, target) {
  const count = {};
  all.split('').forEach(c => (count[c] = (count[c] || 0) + 1));
  const total = all.length;
  const cap = Math.round(total / target / 5) * 5;
  const out = [];
  Object.keys(count).sort().forEach(c => {
    const n = Math.max(1, Math.round(count[c] / cap));
    for (let i = 0; i < n - 1; i++) out.push({ c, n: cap });
    out.push({ c, n: count[c] - cap * (n - 1) });
  });
  return out;
}

/* 봇: 대체로 지금 풀 수 있는 색을 고르고, 가끔 아무거나 누르는 보통 사람 */
function botWins(stage, seed) {
  const rand = Yarn.rng(seed);
  const st = Yarn.create(stage);
  for (;;) {
    if (Yarn.won(st)) return true;
    if (Yarn.full(st)) return false;
    const open = Yarn.exposed(st);
    const fronts = st.queue.map((q, i) => (q.length ? i : -1)).filter(i => i >= 0);
    const good = fronts.filter(i => open[st.queue[i][0].c]);
    const from = good.length && rand() > 0.1 ? good : fronts;
    Yarn.pick(st, from[Math.floor(rand() * from.length)]);
    Yarn.settle(st);
  }
}
const winRate = (stage, plays) => {
  let w = 0;
  for (let i = 0; i < plays; i++) w += botWins(stage, i * 97 + 5);
  return w / plays;
};

function build(pic, id) {
  const from = id <= 10 ? 1 : DIFFS.filter(d => d.to < id).at(-1).to + 1;
  const d = DIFFS.find(x => id <= x.to);
  const t = (id - from) / (d.to - from);
  const goal = d.goal[0] + (d.goal[1] - d.goal[0]) * t;
  const size = pic.rows.length;
  const art = pic.rows.join('');
  const height = id < 3 ? 0 : Math.round(size * (0.2 + (0.8 * (id - 3)) / 47));
  const over = overlay(pic.rows, height, Yarn.rng(id * 31));
  const spools = split(over + art, id === 1 ? 8 : 12 + Math.round(id * 0.55));
  const base = { size, art, over, slots: SLOTS, queue: [] };
  let best = null;
  for (let k = 0; k < 80; k++) {
    const rand = Yarn.rng(id * 1000 + k);
    const greed = Math.max(0, Math.min(1, goal * 1.1 + (k % 8) * 0.12 - 0.24));
    const made = Yarn.arrange(Yarn.create(base), spools, id === 1 ? 3 : d.cols, rand, greed, 20);
    if (!made) continue;
    const stage = Object.assign({}, base, { queue: made.queue });
    const rate = winRate(stage, 40);
    const gap = Math.abs(rate - goal);
    if (!best || gap < best.gap) best = { stage, gap, rate, order: made.order, rand };
    if (gap < 0.03) break;
  }
  if (!best) throw new Error('배치 실패: ' + id);
  // 숨은 실뭉치(?)는 맨 앞 두 줄을 빼고 뒤쪽에만
  best.stage.queue = best.stage.queue.map(q =>
    q.map((s, i) => ({ c: s.c, n: s.n, hidden: i > 1 && best.rand() < d.hidden * 1.5 }))
  );
  console.log(String(id).padStart(2), pic.name, `${size}x${size + height}`, '실뭉치', spools.length, '색', new Set(spools.map(s => s.c)).size,
    '목표', goal.toFixed(2), '봇', best.rate.toFixed(2));
  return Object.assign({ id, name: pic.name, diff: d.diff }, best.stage);
}

const tmp = path.join(os.tmpdir(), 'yarn-pictures.json');
execFileSync('python3', [path.join(__dirname, 'yarn_pictures.py'), tmp]);
const pics = JSON.parse(fs.readFileSync(tmp, 'utf8'));
const lines = pics.map((p, i) => {
  const s = build(p, i + 1);
  // 실뭉치 한 개 = "색글자+용량", 숨은 실뭉치는 뒤에 ?
  const queue = s.queue.map(q => q.map(x => x.c + x.n + (x.hidden ? '?' : '')).join(' '));
  return '  ' + JSON.stringify({ id: s.id, name: s.name, diff: s.diff, size: s.size, slots: s.slots, queue, art: s.art, over: s.over });
});
fs.writeFileSync(path.join(ROOT, 'yarn-stages.js'),
`/* 실타래 공방 스테이지 — tools/gen_yarn.js 가 만든 파일 (직접 고치지 마세요)
   art: 그림의 코 색을 왼쪽 위부터 한 글자씩, over: 그림 위에 숨어 있다가 내려오는 실, queue: 실뭉치 줄 (앞에서부터 '색글자+용량', ?는 숨은 실뭉치) */
const YARN_STAGES = [
${lines.join(',\n')}
].map(s => Object.assign(s, {
  queue: s.queue.map(q => q.split(' ').filter(Boolean).map(t => ({ c: t[0], n: parseInt(t.slice(1), 10), hidden: t.endsWith('?') })))
}));
if (typeof module !== 'undefined') module.exports = YARN_STAGES;
`);
