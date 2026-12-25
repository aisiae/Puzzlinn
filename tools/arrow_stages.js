/* 화살표 빼기 — 스테이지 점검 · 미리 만들기 도구 (매주 추가용)
   ---------------------------------------------------------
   새 그림 스테이지는 stages.js 의 STAGE_DEFS 끝에 객체로 추가합니다 (id는 이어지는 번호).
   그다음 이 도구로 판을 미리 만들어 PRECOMPUTED 에 넣고, 모두 풀 수 있는지 검사해요.

   실행:
     node tools/arrow_stages.js --precompute   → 미리 만든 판이 없거나 맞지 않는 스테이지만 새로 만들어 stages.js 에 저장
     node tools/arrow_stages.js --check        → 번호·이름 중복, 미리 만든 판, 풀이 가능 여부와 기준 통과를 검사
     node tools/arrow_stages.js --preview out.html [--from=51]  → 그림(완성 컬러)과 판을 한 페이지로 그려 눈으로 확인

   기존 스테이지의 미리 만든 판은 건드리지 않아요 (서명이 맞으면 그대로 둠). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FILE = path.join(__dirname, '..', 'stages.js');
const args = process.argv.slice(2);
const fromArg = args.find(a => a.startsWith('--from='));
const FROM = fromArg ? Number(fromArg.slice(7)) : 1;

function load() {
  const src = fs.readFileSync(FILE, 'utf8');
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: 'stages.js' });
  return { src, ctx };
}

function precomputedOf(src) {
  const m = src.match(/const PRECOMPUTED = (\{.*\});\n/);
  if (!m) throw new Error('PRECOMPUTED 줄을 찾지 못했어요');
  return JSON.parse(m[1]);
}

function byPreKey(ctx) {
  return ctx.STAGES.slice().sort((a, b) => a.preKey - b.preKey);
}

function check() {
  const { src, ctx } = load();
  const pre = precomputedOf(src);
  const problems = [];
  const warnings = [];
  const stages = byPreKey(ctx);
  stages.forEach((st, i) => {
    if (st.preKey !== i + 1) problems.push(`STAGE_DEFS id가 1..N으로 이어지지 않아요 (${st.preKey})`);
  });
  const names = new Map();
  stages.forEach(st => {
    if (names.has(st.name)) problems.push(`이름 중복: ${st.name} (${names.get(st.name)}, ${st.preKey})`);
    names.set(st.name, st.preKey);
  });
  ctx.STAGES.forEach((st, idx) => {
    const p = pre[st.preKey];
    if (!p) problems.push(`${st.preKey} ${st.name}: 미리 만든 판 없음 (--precompute 필요)`);
    else if (p.sig !== ctx.StageGenerator.stageSig(st)) problems.push(`${st.preKey} ${st.name}: 미리 만든 판 서명이 달라요 (--precompute 필요)`);
    const g = ctx.StageGenerator.getStageWithBoard(idx);
    if (!g.validation || !g.validation.solvable) problems.push(`${st.preKey} ${st.name}: 풀 수 없는 판`);
    else if (!g.assessment.pass) {
      const a = g.assessment;
      const why = ['lineOk', 'freeOk', 'depthOk', 'lenOk', 'fillOk'].filter(k => !a[k]).join(',');
      warnings.push(`${st.preKey} ${st.name}: 기준 일부 미달 (${why}) · 줄 ${g.validation.lineCount}`);
    }
  });
  warnings.forEach(w => console.log('주의 ' + w));
  problems.forEach(p => console.log('문제 ' + p));
  console.log(`arrow: ${ctx.STAGES.length} stages, ${problems.length ? problems.length + ' problems' : 'OK'}`);
  return problems.length === 0;
}

function precompute() {
  const { src, ctx } = load();
  const pre = precomputedOf(src);
  let made = 0;
  for (const st of byPreKey(ctx)) {
    const p = pre[st.preKey];
    if (p && p.sig === ctx.StageGenerator.stageSig(st)) continue;
    const t = Date.now();
    const g = ctx.StageGenerator.generateStageData(st, { noCache: true, maxAttempts: 24 });
    if (!g || !g.validation || !g.validation.solvable) throw new Error(`${st.preKey} ${st.name}: 풀 수 있는 판을 못 만들었어요`);
    pre[st.preKey] = ctx.StageGenerator.encodeStage(g);
    made++;
    const a = g.assessment;
    console.log(
      `${st.preKey} ${st.name} (${st.difficultyLabel}${st.boss ? '·보스' : ''}) ${g.gridW}x${g.gridH} 줄 ${g.validation.lineCount} ` +
        `깊이 ${g.validation.waves} 기준 ${a.pass ? '통과' : '일부 미달'} ${Date.now() - t}ms`
    );
  }
  if (!made) {
    console.log('arrow: 새로 만들 판이 없어요');
    return;
  }
  const keys = Object.keys(pre).sort((a, b) => Number(a) - Number(b));
  const ordered = {};
  keys.forEach(k => (ordered[k] = pre[k]));
  const out = src.replace(/const PRECOMPUTED = \{.*\};\n/, () => 'const PRECOMPUTED = ' + JSON.stringify(ordered) + ';\n');
  fs.writeFileSync(FILE, out);
  console.log(`arrow: ${made}개 판을 미리 만들어 저장했어요`);
}

function preview(outFile) {
  const { ctx } = load();
  const cells = [];
  byPreKey(ctx)
    .filter(st => st.preKey >= FROM)
    .forEach(st => {
      const idx = ctx.STAGES.indexOf(st);
      const g = ctx.StageGenerator.getStageWithBoard(idx);
      const cs = 4;
      const lines = g.snakes
        .map(sn => {
          const pts = sn.cells.map(([x, y]) => `${x * cs + cs / 2},${y * cs + cs / 2}`).join(' ');
          return `<polyline points="${pts}" fill="none" stroke="${sn.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
        })
        .join('');
      cells.push(
        `<figure><div class="art">${st.artSvg}</div>` +
          `<svg class="board" viewBox="0 0 ${g.gridW * cs} ${g.gridH * cs}">${lines}</svg>` +
          `<figcaption>#${st.preKey} ${st.name} · ${st.difficultyLabel}${st.boss ? ' · 보스' : ''} · 줄 ${g.validation.lineCount}</figcaption></figure>`
      );
    });
  const html =
    '<!DOCTYPE html><meta charset="utf-8"><style>body{background:#12141c;color:#ddd;font-family:sans-serif;display:flex;flex-wrap:wrap;gap:14px;padding:14px}' +
    'figure{margin:0;background:#1c1f2b;border-radius:10px;padding:10px;width:420px}figure>div,figure>svg{display:inline-block;width:200px;height:200px;vertical-align:top}' +
    '.art svg{width:100%;height:100%}figcaption{font-size:13px;margin-top:6px}</style>' +
    cells.join('');
  fs.writeFileSync(outFile, html);
  console.log(`arrow: ${cells.length}개 미리보기를 ${outFile} 에 썼어요`);
}

if (args.includes('--append')) require('./append_arrow')(Number(args[args.indexOf('--append') + 1]), load().ctx.STAGES);
if (args.includes('--precompute')) precompute();
if (args.includes('--preview')) preview(args[args.indexOf('--preview') + 1] || 'arrow-preview.html');
if (args.includes('--check') || !args.length) process.exit(check() ? 0 : 1);
