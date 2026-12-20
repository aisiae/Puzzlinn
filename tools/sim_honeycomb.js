/* 헥사 난이도 점검: 단순한 자동 플레이어가 스테이지마다 몇 번 깨는지 봅니다.
   실행: node tools/sim_honeycomb.js [판마다 시도 횟수=20]
         node tools/sim_honeycomb.js 60 --tune   → 목표 없이 막힐 때까지 몇 장 터뜨리는지 재서
                                                   tools/honeycomb-tuning.json 에 씁니다.
                                                   그다음 python tools/gen_honeycomb.py 를 다시 돌리면
                                                   목표 장수가 난이도별 성공률에 맞게 조정돼요.
         node tools/sim_honeycomb.js 60 --tune --from=51 → 51판부터만 재서 기존 기록에 합쳐요 (매주 추가용)
   아이템은 쓰지 않아요. 사람은 아이템도 쓰고 더 멀리 내다보니 실제로는 이것보다 쉬워요. */
const path = require('path');
const fs = require('fs');
const E = require(path.join(__dirname, '..', 'honeycomb-engine.js'));

const src = fs.readFileSync(path.join(__dirname, '..', 'honeycomb-stages.js'), 'utf8');
const window = {};
new Function('window', src)(window);
const STAGES = window.HONEYCOMB_STAGES;
const TRIES = Number(process.argv[2]) || 20;
const TUNE = process.argv.includes('--tune');
const FROM_ARG = process.argv.find(a => a.startsWith('--from='));
const FROM = FROM_ARG ? Number(FROM_ARG.slice(7)) : 1;
const ENDURANCE = TUNE || process.argv.includes('--endurance'); // 목표 없이 막힐 때까지 몇 장 터뜨리는지

function clone(st) {
  return st.map(s => s.slice());
}

function evaluate(board, stacks) {
  let score = 0;
  for (let i = 0; i < stacks.length; i++) {
    const s = stacks[i];
    if (!s.length) {
      score += 6;
      continue;
    }
    const run = E.topRun(s);
    score += run * 0.6;
    // 섞인 층이 많을수록 감점
    let changes = 0;
    for (let j = 1; j < s.length; j++) if (s[j] !== s[j - 1]) changes++;
    score -= changes * 1.5 + s.length * 0.15;
  }
  return score;
}

function play(stage, seed) {
  const st = Object.assign({}, stage, { seed });
  const g = E.newGame(st);
  const rng = E.makeRng(0);
  rng.state = g.rngState;
  let stacks = g.stacks;
  let tray = g.tray;
  let cleared = 0;
  let moves = 0;
  const goal = ENDURANCE ? 600 : stage.target;
  while (cleared < goal && moves < 1500) {
    let best = null;
    for (let t = 0; t < 3; t++) {
      if (!tray[t]) continue;
      for (let c = 0; c < stacks.length; c++) {
        if (stacks[c].length) continue;
        const s2 = clone(stacks);
        s2[c] = tray[t].slice();
        const steps = E.resolve(g.board, s2, c);
        const gain = steps.filter(x => x.type === 'clear').reduce((a, x) => a + x.count, 0);
        const v = gain * 4 + evaluate(g.board, s2);
        if (!best || v > best.v) best = { v, t, c, s2, gain };
      }
    }
    if (!best) return { win: false, cleared, moves };
    stacks = best.s2;
    cleared += best.gain;
    tray[best.t] = null;
    moves++;
    if (cleared >= goal) break;
    if (tray.every(x => !x)) tray = E.makeTray(rng, st, stacks);
    if (!E.emptyCount(stacks)) return { win: false, cleared, moves };
  }
  return { win: cleared >= stage.target, cleared, moves };
}

const rows = [];
const TUNING_PATH = path.join(__dirname, 'honeycomb-tuning.json');
const tuning = FROM > 1 && fs.existsSync(TUNING_PATH) ? JSON.parse(fs.readFileSync(TUNING_PATH, 'utf8')) : {};
STAGES.filter(stage => stage.id >= FROM).forEach(stage => {
  let wins = 0;
  let sumMoves = 0;
  let sumCleared = 0;
  const all = [];
  for (let k = 0; k < TRIES; k++) {
    const r = play(stage, k === 0 ? stage.seed : stage.seed + k * 7919);
    if (r.win) wins++;
    sumMoves += r.moves;
    sumCleared += r.cleared;
    all.push(r.cleared);
  }
  all.sort((a, b) => a - b);
  const p25 = all[Math.floor(all.length * 0.25)];
  tuning[stage.id] = all;
  rows.push(
    `${String(stage.id).padStart(2)} ${stage.shape.padEnd(10)} c${stage.colors} cells${String(stage.cells.length).padStart(3)} ` +
      `target${String(stage.target).padStart(4)}  win ${String(Math.round((wins / TRIES) * 100)).padStart(3)}%  ` +
      `avgCleared ${(sumCleared / TRIES).toFixed(0).padStart(4)}  avgMoves ${(sumMoves / TRIES).toFixed(0)}  p25 ${p25}  min ${all[0]}`
  );
});
console.log(rows.join('\n'));
if (TUNE) {
  fs.writeFileSync(TUNING_PATH, JSON.stringify(tuning));
  console.log('wrote tools/honeycomb-tuning.json');
}
