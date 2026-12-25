/* =========================================================
   컬러 블록 — 게임 화면과 조작 (colorblock.js)
   - 규칙: colorblock-engine.js / 스테이지: colorblock-stages.js (tools/gen_colorblock.js 가 생성)
   - 진행 저장: localStorage + 로그인하면 Firestore users/{uid}/games/color-block
       { stages: { 스테이지id: { cleared, bestStars, bestTime } },
         items: { freeze, hammer, magnet, axe }, seen: { 안내id: true }, sound }
   - 로그인 기능이 켜져 있으면 게스트는 1스테이지만 할 수 있어요.
========================================================= */
(function () {
  'use strict';

  const E = window.ColorBlockEngine;
  const STAGES = window.COLORBLOCK_STAGES || [];
  const DIFFS = (window.COLORBLOCK_DIFFICULTIES || ['쉬움', '보통', '어려움', '전문가']).map(d => T(d));
  const GAME_ID = 'color-block'; // games.js 의 id 와 같게
  const STORAGE_KEY = 'puzzlinn_color_block_save_v1'; // games.js 의 storageKey 와 같게
  const GUEST_STAGE_LIMIT = 1;
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const Auth = window.PuzzlinnAuth || null;
  const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 움직임·난이도 조절값 (여기만 바꾸면 돼요) ---------- */
  const FOLLOW = 0.34; // 블록이 손가락을 따라오는 정도 (1에 가까울수록 바로 붙음)
  const MAX_SPEED = 0.55; // 한 프레임(1/60초)에 움직일 수 있는 최대 칸 수
  const EXIT_MS = 720; // 블록이 문으로 빠져나가는 시간
  const FREEZE_SEC = 15; // 얼음 시계가 시간을 멈추는 길이
  const STAR3 = 0.4; // 남은 시간이 이 비율 이상이면 별 3개
  const STAR2 = 0.15;
  const START_ITEMS = { freeze: 2, hammer: 2, magnet: 1, axe: 1 };
  const ITEM_NAMES = { freeze: T('얼음 시계'), hammer: T('망치'), magnet: T('자석'), axe: T('도끼') };
  const REWARD_EVERY = 5; // 새 스테이지를 이만큼 깰 때마다 아이템 1개 (네 가지 중 랜덤)

  // top 윗면, side 앞면(두께), hi 빛 받는 모서리, low 그늘진 모서리. 순서는 생성기의 COLOR 번호와 같아요.
  const COLORS = [
    { name: T('빨강'), top: '#d8393c', hi: '#e8605f', side: '#8f1d20', low: '#b42b2e' },
    { name: T('주황'), top: '#fb8636', hi: '#ffa565', side: '#b9540f', low: '#da6d22' },
    { name: T('노랑'), top: '#f9bd3a', hi: '#ffd573', side: '#b87f12', low: '#d89e26' },
    { name: T('초록'), top: '#2fba43', hi: '#5fd66d', side: '#157a26', low: '#229a34' },
    { name: T('하늘'), top: '#27b0dc', hi: '#66cdef', side: '#11749a', low: '#1c92bb' },
    { name: T('남색'), top: '#3f3dcf', hi: '#6a68e8', side: '#24228c', low: '#3230ae' },
    { name: T('보라'), top: '#8a36cf', hi: '#aa64e6', side: '#581b8d', low: '#7128ae' },
    { name: T('분홍'), top: '#db51bc', hi: '#ee83d6', side: '#962b7e', low: '#b83e9d' },
    { name: T('청록'), top: '#14606f', hi: '#2f8191', side: '#083843', low: '#0e4c59' },
    { name: T('진초록'), top: '#1c5e25', hi: '#3a8144', side: '#0c3512', low: '#144a1c' }
  ];

  const $ = id => document.getElementById(id);

  /* =========================================================
     1. 저장
  ========================================================= */
  function normalizeSave(raw) {
    const out = { stages: {}, items: Object.assign({}, START_ITEMS), seen: {}, sound: true };
    if (raw && typeof raw === 'object') {
      if (raw.stages && typeof raw.stages === 'object') out.stages = raw.stages;
      if (raw.items && typeof raw.items === 'object') {
        Object.keys(START_ITEMS).forEach(k => {
          const n = Math.floor(Number(raw.items[k]));
          if (n >= 0) out.items[k] = n;
        });
      }
      if (raw.seen && typeof raw.seen === 'object') out.seen = raw.seen;
      if (typeof raw.sound === 'boolean') out.sound = raw.sound;
    }
    return out;
  }

  let currentUid = null;
  let cloudOk = false; // 계정 기록을 제대로 불러온 뒤에만 계정에 덮어써요
  const localKey = () => (currentUid ? `${STORAGE_KEY}__${currentUid}` : STORAGE_KEY);
  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (_) {
      return null;
    }
  }
  let save = normalizeSave(readLocal(localKey()));

  function persist() {
    try {
      localStorage.setItem(localKey(), JSON.stringify(save));
    } catch (_) {}
    if (currentUid && cloudOk && Auth) Auth.saveGame(GAME_ID, save);
  }

  /* 스테이지 기록만 합칩니다 (더 좋은 기록을 남김). 아이템은 base 것을 써요. */
  function mergeStages(base, extra) {
    const out = normalizeSave(base);
    const add = normalizeSave(extra).stages;
    Object.keys(add).forEach(k => {
      const a = out.stages[k];
      const b = add[k];
      if (!b || !b.cleared) return;
      out.stages[k] = !a || !a.cleared ? b : {
        cleared: true,
        bestStars: Math.max(a.bestStars || 0, b.bestStars || 0),
        bestTime: a.bestTime && b.bestTime ? Math.min(a.bestTime, b.bestTime) : a.bestTime || b.bestTime || null
      };
    });
    return out;
  }

  const record = id => save.stages[id] || null;
  const isCleared = id => !!(record(id) && record(id).cleared);
  function totals() {
    let cleared = 0;
    let stars = 0;
    STAGES.forEach(s => {
      if (!isCleared(s.id)) return;
      cleared++;
      stars += record(s.id).bestStars || 0;
    });
    return { cleared, stars, total: STAGES.length, maxStars: STAGES.length * 3 };
  }

  /* =========================================================
     2. 잠금 규칙: 앞 판을 깨면 다음 판이 열림
  ========================================================= */
  const authActive = () => !!(Auth && Auth.isConfigured());
  const loggedIn = () => !!currentUid;
  function adminUnlockAll() {
    if (!Auth || !Auth.isAdmin()) return false;
    try {
      return localStorage.getItem(ADMIN_UNLOCK_KEY) === '1';
    } catch (_) {
      return false;
    }
  }
  const needsLogin = idx => authActive() && !loggedIn() && idx >= GUEST_STAGE_LIMIT;
  function isUnlocked(idx) {
    if (needsLogin(idx)) return false;
    return idx === 0 || adminUnlockAll() || isCleared(STAGES[idx - 1].id);
  }
  function firstOpenIdx() {
    return STAGES.findIndex((s, i) => isUnlocked(i) && !isCleared(s.id));
  }

  /* =========================================================
     3. 화면 전환 / 토스트 / 소리
  ========================================================= */
  const screens = { start: $('cb-start'), levels: $('cb-levels'), game: $('cb-game') };
  const onScreen = name => screens[name].classList.contains('active');
  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    if (name === 'start') renderStart();
    if (name === 'levels') renderLevels();
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }
  const openModal = id => $(id).classList.add('open');
  const closeModal = id => $(id).classList.remove('open');
  const modalOpen = () => !!document.querySelector('.modal-backdrop.open');

  let audio = null;
  function tone(freq, at, len, vol, type, to) {
    const t = audio.currentTime + at;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  function play(name) {
    if (!save.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = audio || new AC();
      if (audio.state === 'suspended') audio.resume();
      if (name === 'snap') tone(210, 0, 0.07, 0.09, 'triangle', 150);
      if (name === 'exit') {
        tone(320, 0, 0.32, 0.1, 'triangle', 760);
        tone(990, 0.26, 0.2, 0.07);
      }
      if (name === 'ice') [1500, 2100, 1800].forEach((f, i) => tone(f, i * 0.05, 0.12, 0.04));
      if (name === 'no') tone(170, 0, 0.13, 0.08, 'square', 120);
      if (name === 'hit') tone(190, 0, 0.2, 0.16, 'sawtooth', 55);
      if (name === 'tick') tone(880, 0, 0.05, 0.05, 'square');
      if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 0.09, 'triangle'));
      if (name === 'lose') [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 0.09, 'triangle'));
    } catch (_) {}
  }
  function renderSound() {
    $('btn-sound').setAttribute('aria-pressed', String(save.sound));
    $('btn-sound').classList.toggle('muted', !save.sound);
    $('btn-sound').querySelector('use').setAttribute('href', save.sound ? '#ico-sound' : '#ico-sound-off');
  }
  $('btn-sound').addEventListener('click', () => {
    save.sound = !save.sound;
    persist();
    renderSound();
    play('snap');
  });

  /* =========================================================
     4. 시작 화면 · 스테이지 목록
  ========================================================= */
  function renderStart() {
    const t = totals();
    $('start-chip').textContent = T`${t.total}개의 블록 퍼즐`;
    $('start-cleared').textContent = `${t.cleared} / ${t.total}`;
    $('start-stars').textContent = `★ ${t.stars} / ${t.maxStars}`;
    const n = firstOpenIdx();
    $('btn-start-play').textContent = t.cleared && n >= 0 ? T`스테이지 ${STAGES[n].id} 시작하기` : t.cleared ? T('스테이지 고르기') : T('시작하기');
    renderAccountUi();
  }

  function renderLevels() {
    const t = totals();
    $('levels-stars').textContent = `${t.stars} / ${t.maxStars}`;
    $('levels-progress').textContent = `${t.cleared} / ${t.total}`;
    const next = firstOpenIdx();
    $('levels-scroll').innerHTML = DIFFS.map((label, d) => {
      const list = STAGES.map((s, i) => [s, i]).filter(([s]) => s.diff === d);
      const done = list.filter(([s]) => isCleared(s.id)).length;
      const cells = list.map(([s, i]) => {
        const open = isUnlocked(i);
        const cls = !open ? ' locked' : isCleared(s.id) ? ' cleared' : i === next ? ' next' : '';
        const stars = isCleared(s.id) ? record(s.id).bestStars || 0 : 0;
        const inner = open
          ? `<b>${s.id}</b><span class="mini-stars">${[1, 2, 3].map(n => `<svg fill="${n <= stars ? '#f4c430' : '#d3d9e6'}"><use href="#ico-star" /></svg>`).join('')}</span>`
          : `<svg><use href="#ico-lock" /></svg><b>${s.id}</b>`;
        return `<button type="button" class="cb-level${cls}" data-idx="${i}" aria-label="${T`스테이지 ${s.id}`} ${label}${open ? '' : ' ' + T('잠김')}">${inner}</button>`;
      }).join('');
      return `<div class="cb-level-section"><div class="section-header"><span class="section-title"><span class="diff-badge diff-${d}">${label}</span></span>` +
        `<span class="section-sub">${done} / ${list.length}</span></div><div class="cb-level-grid">${cells}</div></div>`;
    }).join('');
  }
  $('levels-scroll').addEventListener('click', e => {
    const b = e.target.closest('[data-idx]');
    if (b) tryOpenStage(Number(b.dataset.idx));
  });

  function tryOpenStage(idx) {
    if (needsLogin(idx)) return openAccountModal('locked');
    if (!isUnlocked(idx)) return toast(T('앞 스테이지를 먼저 깨 주세요'));
    startStage(idx);
  }

  /* =========================================================
     5. 판 그리기 (SVG, 한 칸 = 100)
  ========================================================= */
  const U = 100;
  const FRAME = 40;
  const svg = $('board');
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, html) => {
    const el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    if (html) el.innerHTML = html;
    return el;
  };

  /* 칸 묶음의 테두리를 따라가는 둥근 모서리 path. inset 만큼 안쪽으로 줄여요.
     bottom, right 를 따로 주면 아랫변, 오른쪽 변만 그만큼 줄임 (앞면 두께와 모서리 깎임에 씀) */
  function outline(cells, inset, radius, bottom, right) {
    const low = bottom == null ? inset : bottom;
    const far = right == null ? inset : right;
    const has = new Set(cells.map(c => c.join()));
    const edges = new Map(); // 시작점 → 끝점들 (시계 방향)
    const add = (a, b) => {
      const k = a.join();
      if (!edges.has(k)) edges.set(k, []);
      edges.get(k).push(b);
    };
    cells.forEach(([x, y]) => {
      if (!has.has([x, y - 1].join())) add([x, y], [x + 1, y]);
      if (!has.has([x + 1, y].join())) add([x + 1, y], [x + 1, y + 1]);
      if (!has.has([x, y + 1].join())) add([x + 1, y + 1], [x, y + 1]);
      if (!has.has([x - 1, y].join())) add([x, y + 1], [x, y]);
    });
    let d = '';
    while (edges.size) {
      const first = edges.keys().next().value;
      const loop = [];
      let at = first.split(',').map(Number);
      let dir = null;
      do {
        const k = at.join();
        const outs = edges.get(k);
        // 대각선으로만 닿은 곳에서는 오른쪽으로 꺾어 덩어리를 나눔
        let pickAt = 0;
        if (outs.length > 1 && dir) pickAt = Math.max(0, outs.findIndex(b => b[0] - at[0] === -dir[1] && b[1] - at[1] === dir[0]));
        const to = outs.splice(pickAt, 1)[0];
        if (!outs.length) edges.delete(k);
        dir = [to[0] - at[0], to[1] - at[1]];
        loop.push({ p: at, d: dir });
        at = to;
      } while (at.join() !== first);
      const pts = loop
        .map((e, i) => ({ p: e.p, a: loop[(i + loop.length - 1) % loop.length].d, b: e.d }))
        .filter(v => v.a[0] !== v.b[0] || v.a[1] !== v.b[1]);
      pts.forEach((v, i) => {
        const h = v.a[0] + v.b[0]; // 가로 변의 방향: 1 윗변, -1 아랫변
        const down = v.a[1] + v.b[1]; // 세로 변의 방향: 1 오른쪽 변, -1 왼쪽 변
        const x = v.p[0] * U + (down > 0 ? -far : inset);
        const y = v.p[1] * U + (h > 0 ? inset : -low);
        d += `${i ? 'L' : 'M'}${x - v.a[0] * radius} ${y - v.a[1] * radius}Q${x} ${y} ${x + v.b[0] * radius} ${y + v.b[1] * radius}`;
      });
      d += 'Z';
    }
    return d;
  }

  /* 칸 하나가 윗면에서 차지하는 자리 {x0, x1, y0, y1}.
     앞면 두께 때문에 윗면은 칸보다 위로 올라가 있어서, 판의 칸 경계가 아니라
     눈에 보이는 윗면(한 줄로 이어진 칸들)을 똑같은 크기로 나눕니다. */
  const RIM = 3 + 7; // 블록 바깥 여백 + 깎인 모서리
  function panel(cells, x, y) {
    const at = (i, j) => cells.some(c => c[0] === i && c[1] === j);
    const cut = (pos, before, after, tail) => {
      const from = (pos - before) * U + RIM;
      const size = ((pos + after + 1) * U - tail - from) / (before + after + 1);
      return [from + size * before, from + size * (before + 1)];
    };
    const run = (dx, dy) => {
      let n = 0;
      while (at(x + dx * (n + 1), y + dy * (n + 1))) n++;
      return n;
    };
    const [x0, x1] = cut(x, run(-1, 0), run(1, 0), RIM);
    const [y0, y1] = cut(y, run(0, -1), run(0, 1), RIM + THICK);
    return { x0, x1, y0, y1 };
  }

  /* 나뉜 자리 사이의 얇은 홈. 윗면 안에만 그리고, 높이가 있는 모서리와 앞면은 지나가지 않아요. */
  function seams(cells) {
    const at = (x, y) => cells.some(c => c[0] === x && c[1] === y);
    const gap = 2;
    let d = '';
    cells.forEach(([x, y]) => {
      const p = panel(cells, x, y);
      const right = at(x + 1, y);
      const below = at(x, y + 1);
      if (right) {
        const from = at(x, y - 1) && at(x + 1, y - 1) ? p.y0 : y * U + RIM + gap;
        const to = below && at(x + 1, y + 1) ? p.y1 : (y + 1) * U - RIM - THICK - gap;
        d += `M${p.x1} ${from}V${to}`;
      }
      if (below) {
        const from = at(x - 1, y) && at(x - 1, y + 1) ? p.x0 : x * U + RIM + gap;
        const to = right && at(x + 1, y + 1) ? p.x1 : (x + 1) * U - RIM - gap;
        d += `M${from} ${p.y1}H${to}`;
      }
    });
    return d;
  }

  /* ---------- 나무결 ----------
     나이테 무늬 한 장을 처음에 한 번만 그려서 모든 블록이 색 위에 겹쳐 씁니다.
     무늬는 사방으로 이어지고, 블록마다 시작 위치를 다르게 잡아 서로 다른 나무토막처럼 보여요. */
  const GRAIN_W = 400;
  const GRAIN_H = 200;
  const GRAIN_CUTS = [[0, 0], [-130, -58], [-265, -112], [-60, -150], [-330, -30], [-195, -86]];

  function grainImage() {
    const w = 640;
    const h = 320;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const cx = cv.getContext('2d');
    let seed = 20261225;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    // 가장자리가 이어지는 부드러운 잡음 (-1 ~ 1)
    const noise = (nx, ny) => {
      const g = Array.from({ length: nx * ny }, () => rnd() * 2 - 1);
      const mix = t => t * t * (3 - 2 * t);
      return (u, v) => {
        const x = u * nx;
        const y = v * ny;
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const fx = mix(x - x0);
        const fy = mix(y - y0);
        const at = (i, j) => g[(j % ny) * nx + (i % nx)];
        const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
        return top * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
      };
    };
    const bend = noise(3, 3);
    const wave = noise(7, 6);
    const tone = noise(2, 9);
    const fibre = noise(10, 150);
    const pore = noise(26, 110);
    const img = cx.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const u = i / w;
        const v = j / h;
        const ring = v * 13 + bend(u, v) * 1.5 + wave(u, v) * 0.3;
        const f = ring - Math.floor(ring);
        // 나이테: 천천히 짙어지다가 뚝 끊기는 선
        const line = f < 0.86 ? Math.pow(f / 0.86, 3) : (1 - f) / 0.14;
        const t = line * 0.62 - 0.2 + tone(u, v) * 0.22 + fibre(u, v) * 0.26 + Math.max(0, pore(u, v) - 0.45) * 0.7;
        const k = (j * w + i) * 4;
        const dark = t > 0;
        img.data[k] = dark ? 48 : 255;
        img.data[k + 1] = dark ? 20 : 236;
        img.data[k + 2] = dark ? 6 : 205;
        img.data[k + 3] = Math.min(1, Math.abs(t) * (dark ? 0.5 : 0.6)) * 255;
      }
    }
    cx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }

  function addWoodDefs() {
    const src = grainImage();
    const cut = (id, [x, y], turn) =>
      `<pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="${GRAIN_W}" height="${GRAIN_H}"${turn ? ' patternTransform="rotate(90)"' : ''}>` +
      `<image href="${src}" width="${GRAIN_W}" height="${GRAIN_H}" preserveAspectRatio="none"/></pattern>`;
    // display:none 이면 무늬가 안 그려지는 브라우저가 있어서 크기만 0 으로 둠
    const el = mk('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' },
      '<defs>' + GRAIN_CUTS.map((c, i) => cut(`cb-wood-h${i}`, c) + cut(`cb-wood-v${i}`, c, true)).join('') +
      '<linearGradient id="cb-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1000" stop-opacity=".12"/></linearGradient></defs>');
    document.body.appendChild(el);
  }
  addWoodDefs();

  const THICK = 17; // 블록 앞면의 높이 (한 칸이 100)

  /* 색을 입힌 나무토막 (왼쪽 위 칸이 0,0): 도톰한 앞면, 빛을 받는 위·왼쪽 모서리,
     그늘진 아래·오른쪽 모서리, 나무결 윗면. 전체가 자기 칸 안에 들어가서 옆 블록이나 틀을 덮지 않습니다. */
  function woodArt(cells, col, grain, inset, thick, foot) {
    const base = foot || inset; // 앞면이 끝나는 높이
    const low = base + thick;
    const side = outline(cells, inset, 12, base);
    const top = outline(cells, inset + 7, 8, low + 7);
    return `<path d="${side}" fill="${col.side}"/>` +
      `<path d="${side}" fill="url(#${grain})" opacity=".7"/>` +
      `<path d="${outline(cells, inset, 12, low)}" fill="${col.low}"/>` +
      `<path d="${outline(cells, inset, 11, low + 6, inset + 6)}" fill="${col.hi}"/>` +
      `<path d="${top}" fill="${col.top}"/>` +
      `<path d="${top}" fill="url(#${grain})"/>` +
      `<path d="${top}" fill="url(#cb-lit)"/>`;
  }

  function blockArt(b) {
    const sh = E.SHAPES[b.s];
    const col = COLORS[b.c];
    const cut = (b.grain || 0) % GRAIN_CUTS.length;
    const grain = `cb-wood-${sh.h > sh.w ? 'v' : 'h'}${cut}`;
    const face = outline(sh.cells, 3, 12, 3 + THICK);
    const seam = seams(sh.cells);
    let h = woodArt(sh.cells, col, grain, 3, THICK);
    // 칸 경계는 얕게 판 홈: 어두운 선 옆에 밝은 선
    if (seam) h += `<path d="${seam}" transform="translate(2 2)" stroke="${col.hi}" stroke-width="2" opacity=".55" fill="none"/><path d="${seam}" stroke="${col.side}" stroke-width="3" opacity=".6" fill="none"/>`;
    if (b.c2 != null) {
      // 파낸 자리에 끼워 넣은 속 블록
      h += `<path d="${outline(sh.cells, 22, 9, 29)}" fill="${col.side}"/>` +
        woodArt(sh.cells, COLORS[b.c2], grain, 27, 10, 32);
    }
    if (b.ice > 0) {
      // 얼음은 윗면만 덮어서 앞면 색으로 어떤 색 블록인지 알 수 있음
      const mid = midCell(sh);
      const cracks = sh.cells.filter(c => c !== mid);
      h += `<path class="cb-ice" d="${face}"/>` +
        (seam ? `<path d="${seam}" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>` : '') +
        `<path d="${cracks.map(([x, y]) => `M${x * U + 16} ${y * U + 32}l20-12 12 8M${x * U + 60} ${y * U + 70}l14-10 12 5`).join('')}" stroke="#fff" stroke-width="3.5" fill="none" opacity=".75" stroke-linecap="round"/>`;
    }
    if (b.ax) h += arrowArt(b, sh);
    if (b.ice > 0) {
      const [cx, cy] = centerCell(sh);
      h += `<text class="cb-ice-n" x="${cx}" y="${cy + 19}">${b.ice}</text>`;
    }
    return h;
  }

  // 모양의 가운데에 가장 가까운 칸의 중심
  function midCell(sh) {
    return sh.cells.slice().sort((p, q) => dist(p) - dist(q))[0];
    function dist(p) {
      return Math.abs(p[0] + 0.5 - sh.w / 2) + Math.abs(p[1] + 0.5 - sh.h / 2);
    }
  }
  function centerCell(sh) {
    const p = panel(sh.cells, ...midCell(sh));
    return [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2];
  }

  /* 한 방향으로만 움직이는 블록: 그 방향으로 가장 긴 줄에 흰 화살표 */
  function arrowArt(b, sh) {
    const v = b.ax === 'v';
    let best = null;
    sh.cells.forEach(([x, y]) => {
      const has = n => sh.cells.some(c => c[0] === (v ? x : x + n) && c[1] === (v ? y + n : y));
      if (has(-1)) return;
      let len = 1;
      while (has(len)) len++;
      if (!best || len > best.len) best = { x, y, len };
    });
    const cx = (best.x + (v ? 0.5 : best.len / 2)) * U;
    const cy = (best.y + (v ? best.len / 2 : 0.5)) * U - 9;
    const L = best.len * 50 - (v ? 24 : 20);
    return `<path transform="translate(${cx} ${cy}) rotate(${v ? 90 : 0})" d="M${-L} 0L${-L + 22}-20V-8H${L - 22}V-20L${L} 0 ${L - 22} 20V8H${-L + 22}V20Z" ` +
      'fill="#ffffff" stroke="#23283a" stroke-opacity=".35" stroke-width="4" stroke-linejoin="round"/>';
  }

  function doorRect(d) {
    const W = level.w * U;
    const H = level.h * U;
    const len = d.len * U;
    if (d.side === 'T') return { x: d.at * U, y: -FRAME, w: len, h: FRAME, r: -90 };
    if (d.side === 'B') return { x: d.at * U, y: H, w: len, h: FRAME, r: 90 };
    if (d.side === 'L') return { x: -FRAME, y: d.at * U, w: FRAME, h: len, r: 180 };
    return { x: W, y: d.at * U, w: FRAME, h: len, r: 0 };
  }

  let level = null;
  let state = [];
  let layerShade = null;
  let layerBlocks = null;
  let layerFx = null;
  let doorEls = [];
  let views = []; // 블록마다 { el, x, y } (화면 위치, 칸 단위 소수)

  function buildBoard() {
    const W = level.w * U;
    const H = level.h * U;
    const M = FRAME + 8;
    svg.setAttribute('viewBox', `${-M} ${-M} ${W + M * 2} ${H + M * 2 + 14}`);
    // 작은 판이 PC에서 너무 커지지 않게 한 칸을 최대 104px 로
    svg.style.maxWidth = `${((W + M * 2) / U) * 104}px`;
    svg.style.maxHeight = `${((H + M * 2) / U) * 104}px`;
    svg.innerHTML = '';

    // 벽이 아닌 칸들의 테두리를 그대로 따라가는 틀. 모서리나 가운데가 파인 판은 틀도 같이 꺾여요.
    const wall = new Set(level.walls.map(c => c.join()));
    const cells = [];
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) if (!wall.has([x, y].join())) cells.push([x, y]);
    const edge = outline(cells, 0, 4);
    const band = (w, color, dy, extra) => `<path d="${edge}" transform="translate(0 ${dy})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" ${extra || ''}/>`;
    svg.appendChild(mk('defs', {}, `<clipPath id="cb-clip"><path d="${edge}"/></clipPath>`));
    svg.appendChild(mk('g', { class: 'cb-frame' },
      band(FRAME * 2, '#b9c1d4', 15, 'opacity=".55"') + // 바닥 그림자
      band(FRAME * 2, '#23283a', 9) + // 앞면
      band(FRAME * 2, '#59627f', 0) + // 윗면 가장자리 빛
      band(FRAME * 2 - 8, '#3d445c', 1) +
      band(FRAME * 2, '#23283a', 0, 'stroke-dasharray="5 295" stroke-dashoffset="-150"') + // 틀 조각 이음새
      `<path d="${edge}" fill="#6d7594"/>` +
      cells.map(([x, y]) => `<rect x="${x * U + 1.5}" y="${y * U + 1.5}" width="97" height="97" rx="4" fill="${(x + y) % 2 ? '#838cab' : '#8a93b2'}"/>`).join('')));

    // 블록 그림자는 바닥에만 깔려서 옆 블록 위로 올라가지 않음
    layerShade = mk('g', { 'clip-path': 'url(#cb-clip)', 'pointer-events': 'none' });
    svg.appendChild(layerShade);
    layerBlocks = mk('g', { 'clip-path': 'url(#cb-clip)' });
    svg.appendChild(layerBlocks);

    doorEls = level.doors.map(d => {
      const r = doorRect(d);
      const col = COLORS[d.c];
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      // 문은 틀보다 살짝 도드라진 색 조각 (두께까지 틀 안에 들어가서 판 위 블록을 덮지 않음)
      const vert = d.side === 'T' || d.side === 'B';
      const x = r.x + (vert ? 2 : d.side === 'L' ? -4 : 0);
      const y = r.y + (vert ? (d.side === 'T' ? -10 : 1) : 2);
      const w = r.w + (vert ? -4 : 4);
      const hh = r.h + (vert ? 0 : -13);
      const h = `<rect x="${x}" y="${y + 9}" width="${w}" height="${hh}" rx="9" fill="${col.side}"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="9" fill="${col.hi}"/>` +
        `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${hh - 5}" rx="7" fill="${col.top}"/>` +
        `<path transform="translate(${cx + (vert ? 0 : d.side === 'L' ? -2 : 2)} ${y + hh / 2}) rotate(${r.r})" d="M-7-10L9 0-7 10Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
      const g = mk('g', { class: 'cb-door' }, h);
      svg.appendChild(g);
      return g;
    });

    layerFx = mk('g', { 'pointer-events': 'none' });
    svg.appendChild(layerFx);

    views = state.map(addView);
  }
  function addView(b, i) {
    b.grain = i;
    const el = mk('g', { class: 'cb-block', 'data-i': i }, `<g class="cb-in">${blockArt(b)}</g>`);
    layerBlocks.appendChild(el);
    const shade = shadeOf(b);
    const v = { el, shade, x: b.x, y: b.y };
    place(v);
    return v;
  }
  function shadeOf(b) {
    const el = mk('g', { class: 'cb-shade' }, `<path d="${outline(E.SHAPES[b.s].cells, 3, 12)}" transform="translate(5 11)"/>`);
    layerShade.appendChild(el);
    return el;
  }
  const place = v => [v.el, v.shade].forEach(el => el.setAttribute('transform', `translate(${v.x * U} ${v.y * U})`));
  const redraw = i => (views[i].el.firstChild.innerHTML = blockArt(state[i]));
  function pulse(i, cls) {
    const el = views[i].el.firstChild;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  /* =========================================================
     6. 움직임 (한 개의 애니메이션 루프)
  ========================================================= */
  const anims = new Set();
  let raf = 0;
  let lastT = 0;
  function loop(t) {
    const dt = Math.min(50, t - lastT || 16);
    lastT = t;
    if (drag) stepDrag(dt / 16.67);
    anims.forEach(a => {
      a.t += dt;
      const k = Math.min(1, a.t / a.ms);
      a.fn(k);
      if (k >= 1) {
        anims.delete(a);
        if (a.done) a.done();
      }
    });
    raf = drag || anims.size ? requestAnimationFrame(loop) : 0;
  }
  function wake() {
    if (raf) return;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function animate(ms, fn, done) {
    anims.add({ t: 0, ms: CALM ? Math.min(ms, 160) : ms, fn, done });
    wake();
  }
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  const easeInOut = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

  /* ---------- 끌기 ----------
     블록이 갈 수 있는 칸(free)을 잡는 순간 한 번만 계산해 두고,
     소수 위치가 걸치는 칸이 모두 free 일 때만 움직입니다. */
  let drag = null;
  const EPS = 1e-6; // 계산 오차만 허용 (블록끼리 조금도 겹치지 않게)

  function pointAt(e) {
    const m = svg.getScreenCTM();
    return { x: (e.clientX - m.e) / m.a / U, y: (e.clientY - m.f) / m.d / U };
  }

  function valid(d, x, y) {
    for (let gy = Math.floor(y + EPS); gy <= Math.ceil(y - EPS); gy++) {
      for (let gx = Math.floor(x + EPS); gx <= Math.ceil(x - EPS); gx++) {
        if (!d.free.has(gy * 32 + gx)) return false;
      }
    }
    return true;
  }

  // 한 축으로 조금 움직여 보고, 모서리에 살짝 걸리면 칸에 맞춰 미끄러지게
  function nudge(d, axis, step) {
    const v = d.view;
    const other = axis === 'x' ? 'y' : 'x';
    const pos = { x: v.x, y: v.y };
    pos[axis] += step;
    if (valid(d, pos.x, pos.y)) {
      v[axis] = pos[axis];
      return 'moved';
    }
    // 막혔으면 바로 앞 칸 경계까지만 딱 붙임
    const edge = step > 0 ? Math.ceil(v[axis] - EPS) : Math.floor(v[axis] + EPS);
    if (Math.abs(edge - v[axis]) > EPS && Math.abs(edge - v[axis]) <= Math.abs(step)) {
      const p = { x: v.x, y: v.y };
      p[axis] = edge;
      if (valid(d, p.x, p.y)) {
        v[axis] = edge;
        return 'moved';
      }
    }
    const near = Math.round(v[other]);
    const off = near - v[other];
    if (Math.abs(off) > EPS) {
      pos[other] = near;
      if (valid(d, pos.x, pos.y)) {
        const s = { x: v.x, y: v.y };
        s[other] += Math.sign(off) * Math.min(Math.abs(off), Math.abs(step));
        if (valid(d, s.x, s.y)) {
          v[other] = s[other];
          return 'slid';
        }
      }
    }
    return 'stuck';
  }

  function stepDrag(frames) {
    const d = drag;
    const v = d.view;
    const k = 1 - Math.pow(1 - FOLLOW, frames);
    let rx = (d.tx - v.x) * k;
    let ry = (d.ty - v.y) * k;
    const cap = MAX_SPEED * frames;
    const mag = Math.hypot(rx, ry);
    if (mag > cap) {
      rx *= cap / mag;
      ry *= cap / mag;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(rx), Math.abs(ry)) / 0.05));
    for (let i = 0; i < n; i++) {
      const order = Math.abs(d.tx - v.x) >= Math.abs(d.ty - v.y) ? ['x', 'y'] : ['y', 'x'];
      for (const axis of order) {
        const step = (axis === 'x' ? rx : ry) / n;
        if (Math.abs(step) < 0.0005) continue;
        if (nudge(d, axis, step) === 'slid') break;
      }
    }
    place(v);
    const door = doorAhead(d);
    if (door) leave(d, door);
  }

  /* 맞는 문 앞에서 문 쪽으로 밀고 있으면 그 문 */
  function doorAhead(d, released) {
    const v = d.view;
    const x = Math.round(v.x);
    const y = Math.round(v.y);
    if (Math.abs(v.x - x) > 0.34 || Math.abs(v.y - y) > 0.34) return null;
    const grid = E.occupancy(level, state);
    return E.exitsAt(level, state, grid, d.i, x, y).find(o => {
      if (released) return true;
      const push = o.side === 'T' ? y - d.ty : o.side === 'B' ? d.ty - y : o.side === 'L' ? x - d.tx : d.tx - x;
      return push > 0.18;
    }) || null;
  }

  function leave(d, door) {
    state[d.i].x = Math.round(d.view.x);
    state[d.i].y = Math.round(d.view.y);
    d.view.el.classList.remove('held');
    drag = null;
    exitBlock(d.i, door);
  }

  svg.addEventListener('pointerdown', e => {
    if (!level || finished || paused() || drag || !e.isPrimary || e.button > 0) return;
    const el = e.target.closest('.cb-block');
    if (!el) return;
    e.preventDefault();
    const i = Number(el.dataset.i);
    if (state[i].out || views[i].busy) return;
    if (mode) return useOn(i);
    startClock();
    hideHand();
    // 방금 놓은 블록이 아직 제자리로 미끄러지는 중이면 바로 자리에 앉힘 (다음 블록과 겹쳐 보이지 않게)
    views.forEach((v, k) => {
      if (state[k].out || (v.x === state[k].x && v.y === state[k].y)) return;
      v.settling = (v.settling || 0) + 1;
      v.x = state[k].x;
      v.y = state[k].y;
      place(v);
    });
    if (state[i].ice > 0) {
      pulse(i, 'shake');
      play('no');
      toast(T`블록이 ${state[i].ice}개 더 나가면 얼음이 녹아요`);
      return;
    }
    const grid = E.occupancy(level, state);
    const p = pointAt(e);
    const view = views[i];
    drag = {
      i, view, id: e.pointerId,
      free: new Set(E.reachable(level, state, grid, i).map(([x, y]) => y * 32 + x)),
      ox: p.x - state[i].x, oy: p.y - state[i].y,
      tx: view.x, ty: view.y
    };
    view.x = state[i].x;
    view.y = state[i].y;
    view.settling = 0;
    layerBlocks.appendChild(el);
    el.classList.add('held');
    try {
      svg.setPointerCapture(e.pointerId);
    } catch (_) {}
    wake();
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = pointAt(e);
    const ax = state[drag.i].ax;
    drag.tx = ax === 'v' ? state[drag.i].x : p.x - drag.ox;
    drag.ty = ax === 'h' ? state[drag.i].y : p.y - drag.oy;
  });
  function drop(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    // 빠르게 휙 끌고 놓아도 손가락 위치까지는 따라가게
    if (e && e.type === 'pointerup') {
      for (let k = 0; k < 24 && drag; k++) stepDrag(1);
      if (!drag) return;
    }
    const door = doorAhead(d, true);
    if (door) return leave(d, door);
    drag = null;
    d.view.el.classList.remove('held');
    settle(d.i, Math.round(d.view.x), Math.round(d.view.y));
  }
  svg.addEventListener('pointerup', drop);
  svg.addEventListener('pointercancel', drop);

  function settle(i, x, y) {
    const v = views[i];
    const moved = x !== state[i].x || y !== state[i].y;
    state[i].x = x;
    state[i].y = y;
    const fx = v.x;
    const fy = v.y;
    const token = (v.settling = (v.settling || 0) + 1);
    if (moved) play('snap');
    animate(130, k => {
      if (v.settling !== token || (drag && drag.i === i) || state[i].out) return;
      const q = easeOut(k);
      v.x = fx + (x - fx) * q;
      v.y = fy + (y - fy) * q;
      place(v);
    });
  }

  /* ---------- 문으로 나가기 ---------- */
  function exitBlock(i, door) {
    const v = views[i];
    const b = state[i];
    const from = { x: v.x, y: v.y };
    const sh = E.SHAPES[b.s];
    const dist = (door.side === 'T' || door.side === 'B' ? sh.h : sh.w) + 0.55;
    const dx = door.side === 'L' ? -1 : door.side === 'R' ? 1 : 0;
    const dy = door.side === 'T' ? -1 : door.side === 'B' ? 1 : 0;
    const color = b.c;
    v.settling = (v.settling || 0) + 1;

    // 나가는 모습은 따로 띄우고, 두 겹 블록이면 속 블록은 제자리에 남김
    const ghost = mk('g', { class: 'cb-ghost' }, blockArt(Object.assign({}, b, { c2: null })));
    layerBlocks.appendChild(ghost);
    const ghostShade = shadeOf(b);
    afterRemove(i, E.takeOut(state, i));

    const el = doorEls[level.doors.indexOf(door)];
    el.classList.add('open');
    play('exit');
    let puffed = 0;
    animate(EXIT_MS, k => {
      const q = easeInOut(k);
      const gx = from.x + (b.x - from.x) * Math.min(1, k * 5) + dx * dist * q;
      const gy = from.y + (b.y - from.y) * Math.min(1, k * 5) + dy * dist * q;
      place({ el: ghost, shade: ghostShade, x: gx, y: gy });
      if (k > 0.2 && k < 0.92 && k - puffed > 0.09) {
        puffed = k;
        puff(door, color, 3);
      }
    }, () => {
      ghost.remove();
      ghostShade.remove();
      el.classList.remove('open');
      checkClear();
    });
  }

  /* 블록(또는 겉껍질) 하나가 빠진 뒤 화면 정리 */
  function afterRemove(i, melted) {
    const v = views[i];
    const b = state[i];
    if (b.out) {
      v.el.style.display = 'none';
      v.shade.style.display = 'none';
    } else {
      v.x = b.x;
      v.y = b.y;
      place(v);
      redraw(i);
      pulse(i, 'pop');
    }
    state.forEach((o, k) => {
      if (k === i || o.out) return;
      if (o.ice > 0) {
        redraw(k);
        pulse(k, 'pop');
      }
    });
    melted.forEach(k => {
      redraw(k);
      pulse(k, 'pop');
      const c = centerCell(E.SHAPES[state[k].s]);
      burst(state[k].x * U + c[0], state[k].y * U + c[1], ['#ffffff', '#bfeaff', '#7fd0f5'], 14);
      play('ice');
    });
    renderHud();
  }

  /* ---------- 조각 효과 ---------- */
  function bit(x, y, vx, vy, color, size, ms) {
    const r = mk('rect', { x: -size / 2, y: -size / 2, width: size, height: size, rx: size / 4, fill: color });
    layerFx.appendChild(r);
    const spin = (Math.random() - 0.5) * 360;
    animate(ms, k => {
      r.setAttribute('transform', `translate(${x + vx * easeOut(k)} ${y + vy * easeOut(k) + 60 * k * k}) rotate(${spin * k})`);
      r.setAttribute('opacity', String(1 - k * k));
    }, () => r.remove());
  }
  function puff(door, c, n) {
    if (CALM) return;
    const r = doorRect(door);
    for (let k = 0; k < n; k++) {
      const x = r.x + Math.random() * r.w;
      const y = r.y + Math.random() * r.h;
      const a = ((r.r + (Math.random() - 0.5) * 110) * Math.PI) / 180;
      const s = 40 + Math.random() * 70;
      bit(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < 0.5 ? COLORS[c].top : COLORS[c].hi, 10 + Math.random() * 12, 620);
    }
  }
  function burst(x, y, colors, n) {
    if (CALM) return;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.4;
      const s = 70 + Math.random() * 90;
      bit(x, y, Math.cos(a) * s, Math.sin(a) * s, colors[k % colors.length], 12 + Math.random() * 14, 700);
    }
  }

  /* =========================================================
     7. 스테이지 진행 · 시간
  ========================================================= */
  let stageIdx = 0;
  let finished = true;
  let clockOn = false;
  let left = 0; // 남은 시간(초)
  let frozen = 0; // 얼음 시계가 남은 시간(초)
  let itemsUsed = 0;
  let mode = null; // 'hammer' | 'magnet' | 'axe'
  const paused = () => modalOpen() || document.hidden || !onScreen('game');

  function startStage(idx) {
    stageIdx = idx;
    level = STAGES[idx];
    state = E.newState(level);
    drag = null;
    anims.clear();
    finished = false;
    clockOn = false;
    left = level.time;
    frozen = 0;
    itemsUsed = 0;
    setMode(null);
    ['modal-clear', 'modal-fail', 'modal-restart', 'modal-intro'].forEach(closeModal);
    $('game-title').textContent = String(level.id).padStart(2, '0');
    const badge = $('game-diff');
    badge.textContent = DIFFS[level.diff];
    badge.className = `diff-badge diff-${level.diff}`;
    showScreen('game');
    buildBoard();
    renderHud();
    renderItems();
    showIntro();
  }

  function startClock() {
    clockOn = true;
  }
  let tickAt = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(1, (now - tickAt) / 1000);
    tickAt = now;
    if (!level || finished || !clockOn || paused()) return;
    const before = Math.ceil(left);
    if (frozen > 0) {
      frozen = Math.max(0, frozen - dt);
    } else {
      left = Math.max(0, left - dt);
      if (left <= 10 && Math.ceil(left) < before && left > 0) play('tick');
    }
    renderTime();
    if (left <= 0) fail();
  }, 100);

  const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
  function renderTime() {
    const s = Math.ceil(left);
    const box = $('hud-timebox');
    const text = fmtTime(s);
    if ($('hud-time').textContent !== text) $('hud-time').textContent = text;
    $('hud-bar').style.width = `${(left / level.time) * 100}%`;
    box.classList.toggle('low', left <= 10 && frozen <= 0 && !finished);
    box.classList.toggle('frozen', frozen > 0);
    $('hud-timek').textContent = frozen > 0 ? T`멈춤 ${Math.ceil(frozen)}초` : T('남은 시간');
    $('board-wrap').classList.toggle('frozen', frozen > 0);
  }
  function renderHud() {
    $('hud-left').textContent = T`${E.layersLeft(state)}개`;
    renderTime();
  }

  function starsFor() {
    const r = left / level.time;
    const s = r >= STAR3 ? 3 : r >= STAR2 ? 2 : 1;
    return itemsUsed ? Math.min(2, s) : s;
  }

  function checkClear() {
    if (finished || E.layersLeft(state) > 0) return;
    finished = true;
    const stars = starsFor();
    const used = Math.max(1, Math.round(level.time - left));
    const first = !isCleared(level.id);
    const prev = record(level.id) || {};
    save.stages[level.id] = {
      cleared: true,
      bestStars: Math.max(stars, prev.bestStars || 0),
      bestTime: prev.bestTime ? Math.min(prev.bestTime, used) : used
    };
    let reward = null;
    if (first && totals().cleared % REWARD_EVERY === 0) {
      const keys = Object.keys(START_ITEMS);
      reward = keys[Math.floor(Math.random() * keys.length)];
      save.items[reward]++;
      renderItems();
    }
    persist();
    play('win');
    for (let k = 0; k < 5; k++) {
      const c = COLORS[level.doors[k % level.doors.length].c];
      burst(Math.random() * level.w * U, Math.random() * level.h * U, [c.top, c.hi, '#fff'], 12);
    }
    $('clear-stars').innerHTML = [1, 2, 3].map(n => {
      const sz = n === 2 ? 42 : 34;
      return `<svg width="${sz}" height="${sz}"${n === 2 ? ' class="mid"' : ''} fill="${n <= stars ? '#f4c430' : '#d3d9e6'}"><use href="#ico-star" /></svg>`;
    }).join('');
    $('clear-time').textContent = fmtTime(used);
    $('clear-left').textContent = fmtTime(Math.floor(left));
    $('clear-desc').textContent = stars === 3 ? T('여유 있게 모두 내보냈어요')
      : itemsUsed ? T('아이템을 쓰지 않으면 별 3개까지 받을 수 있어요') : T('시간을 더 남기면 별이 늘어나요');
    if (reward) $('clear-reward').textContent = T`새 스테이지 ${REWARD_EVERY}개 클리어! ${ITEM_NAMES[reward]} 1개를 받았어요`;
    $('clear-reward').style.display = reward ? '' : 'none';
    $('btn-clear-next').style.display = stageIdx + 1 < STAGES.length ? '' : 'none';
    setTimeout(() => finished && onScreen('game') && openModal('modal-clear'), 650);
  }

  function fail() {
    finished = true;
    if (drag) {
      const d = drag;
      drag = null;
      d.view.el.classList.remove('held');
      settle(d.i, Math.round(d.view.x), Math.round(d.view.y));
    }
    setMode(null);
    play('lose');
    $('fail-desc').textContent = T`블록 ${E.layersLeft(state)}개가 남았어요. 문 앞을 막은 블록부터 비켜 보세요.`;
    setTimeout(() => finished && onScreen('game') && openModal('modal-fail'), 350);
  }

  /* =========================================================
     8. 아이템
  ========================================================= */
  const MODE_TEXT = { hammer: T('부술 블록을 누르세요'), magnet: T('블록을 누르면 같은 색이 모두 빠져나가요'), axe: T('한 칸씩 쪼갤 블록을 누르세요') };
  function renderItems() {
    Object.keys(START_ITEMS).forEach(k => {
      const btn = $(`item-${k}`);
      btn.querySelector('.cb-count').textContent = save.items[k];
      btn.classList.toggle('empty', save.items[k] <= 0);
      btn.setAttribute('aria-pressed', String(mode === k));
    });
  }
  function setMode(m) {
    mode = m;
    $('mode-banner').style.display = m ? '' : 'none';
    if (m) $('mode-text').textContent = MODE_TEXT[m];
    $('board-wrap').classList.toggle('picking', !!m);
    renderItems();
  }
  function spend(k) {
    save.items[k]--;
    itemsUsed++;
    persist();
    renderItems();
  }
  Object.keys(START_ITEMS).forEach(k => {
    $(`item-${k}`).addEventListener('click', () => {
      if (finished || paused()) return;
      if (mode === k) return setMode(null);
      if (save.items[k] <= 0) return toast(T`새 스테이지를 ${REWARD_EVERY}개 깰 때마다 아이템을 하나 받아요`);
      if (k !== 'freeze') return setMode(k);
      if (frozen > 0) return toast(T('이미 시간이 멈춰 있어요'));
      setMode(null);
      spend(k);
      startClock();
      frozen = FREEZE_SEC;
      play('ice');
      renderTime();
    });
  });
  $('btn-mode-cancel').addEventListener('click', () => setMode(null));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mode) setMode(null);
  });

  function smash(i) {
    const b = state[i];
    const sh = E.SHAPES[b.s];
    const col = COLORS[b.c];
    sh.cells.forEach(([x, y]) => burst((b.x + x) * U + 50, (b.y + y) * U + 50, [col.top, col.hi, col.side], 6));
  }
  /* 도끼: 블록을 한 칸짜리 조각들로 나눔 */
  function chop(i) {
    smash(i);
    views[i].settling = (views[i].settling || 0) + 1;
    views[i].el.style.display = 'none';
    views[i].shade.style.display = 'none';
    E.split(state, i).forEach(n => {
      views[n] = addView(state[n], n);
      pulse(n, 'pop');
    });
    renderHud();
  }
  function useOn(i) {
    const k = mode;
    if (k === 'axe' && !E.canSplit(state[i])) {
      pulse(i, 'shake');
      play('no');
      return toast(state[i].c2 != null ? T('두 겹 블록은 쪼갤 수 없어요') : T('한 칸 블록은 더 쪼갤 수 없어요'));
    }
    startClock();
    hideHand();
    spend(k);
    setMode(null);
    play('hit');
    if (k === 'axe') {
      chop(i);
    } else if (k === 'hammer') {
      smash(i);
      state[i].c2 = null; // 두 겹이어도 한 번에
      state[i].ice = 0;
      afterRemove(i, E.takeOut(state, i));
    } else {
      const c = state[i].c;
      state.map((b, n) => n).filter(n => !state[n].out && state[n].c === c).forEach(n => {
        smash(n);
        state[n].ice = 0;
        afterRemove(n, E.takeOut(state, n));
      });
    }
    setTimeout(checkClear, 450);
  }

  /* =========================================================
     9. 안내 (처음 나올 때 한 번)
  ========================================================= */
  const demo = (blocks, extra) => `<svg viewBox="-20 ${extra ? '20 340 200' : '35 340 140'}">${blocks.map(b => `<g transform="translate(${b.x * U} ${b.y * U})">${blockArt(b)}</g>`).join('')}${extra || ''}</svg>`;
  const INTROS = {
    1: { key: 'rules', pill: T('놀이 방법'), title: T('같은 색 문으로 내보내요'), text: T('블록을 끌어서 같은 색 문으로 밀면 빠져나가요. 시간 안에 모두 내보내면 클리어! 시간은 첫 블록을 만질 때부터 흘러요.'), art: () => demo([{ s: 'h2', x: 0, y: 0.5, c: 5 }], `<g transform="translate(228 50)"><rect width="50" height="100" rx="6" fill="${COLORS[5].top}"/><path d="M17 38L35 50 17 62Z" fill="#ffffff"/></g><path d="M60 185H215M195 168L215 185 195 202" fill="none" stroke="#4a5270" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`) },
    3: { key: 'items', pill: T('아이템'), title: T('막히면 아이템을 써 보세요'), text: T('얼음 시계는 시간을 15초 멈추고, 망치는 블록 하나를 부숴요. 자석은 같은 색 블록을 한꺼번에 빼내고, 도끼는 블록 하나를 한 칸씩 쪼개요. 아이템을 쓰면 별은 2개까지예요.'), art: () => '' },
    5: { key: 'arrow', pill: T('새 블록'), title: T('화살표 블록'), text: T('화살표가 그려진 블록은 그 방향으로만 움직여요. 다른 블록을 비켜 길을 내 주세요.'), art: () => demo([{ s: 'h3', x: 0, y: 0.5, c: 3, ax: 'h' }]) },
    9: { key: 'ice', pill: T('새 블록'), title: T('얼음 블록'), text: T('얼어 있는 블록은 움직일 수 없어요. 적힌 숫자만큼 다른 블록이 나가면 얼음이 녹아요.'), art: () => demo([{ s: 'h3', x: 0, y: 0.5, c: 1, ice: 2 }]) },
    14: { key: 'layer', pill: T('새 블록'), title: T('두 겹 블록'), text: T('겉 색의 문으로 먼저 보내면 겉이 벗겨지고 속 색 블록이 남아요. 속 색의 문으로 한 번 더 보내 주세요.'), art: () => demo([{ s: 'h3', x: 0, y: 0.5, c: 7, c2: 2 }]) }
  };
  function showIntro() {
    const it = INTROS[level.id];
    if (!it || (save.seen[it.key])) return showHand();
    $('intro-pill').textContent = it.pill;
    $('intro-title').textContent = it.title;
    $('intro-text').textContent = it.text;
    $('intro-art').innerHTML = it.art();
    $('intro-art').style.display = it.art() ? '' : 'none';
    openModal('modal-intro');
  }
  $('btn-intro-ok').addEventListener('click', () => {
    save.seen[INTROS[level.id].key] = true;
    persist();
    closeModal('modal-intro');
    showHand();
  });

  /* 1스테이지: 어떤 블록을 어디로 끌지 손가락으로 보여 줌 */
  let hand = null;
  function hideHand() {
    if (hand) hand.remove();
    hand = null;
  }
  function showHand() {
    hideHand();
    if (level.id !== 1 || isCleared(1)) return;
    const grid = E.occupancy(level, state);
    for (let i = 0; i < state.length; i++) {
      for (const [x, y] of E.reachable(level, state, grid, i)) {
        const door = E.exitsAt(level, state, grid, i, x, y)[0];
        if (!door) continue;
        const c = centerCell(E.SHAPES[state[i].s]);
        const r = doorRect(door);
        const from = [state[i].x * U + c[0], state[i].y * U + c[1]];
        const to = [r.x + r.w / 2, r.y + r.h / 2];
        const vert = door.side === 'T' || door.side === 'B';
        const mid = vert ? [to[0], from[1]] : [from[0], to[1]];
        hand = mk('g', { class: 'cb-hand' },
          '<g><circle r="30" fill="#fff" opacity=".3"/><path d="M-4 2V-22a9 9 0 0 1 18 0V-2L36 4q8 3 6 12L36 42q-2 8-10 8H4q-6 0-9-5L-20 20q-4-7 3-11 5-3 9 2Z" fill="#fff" stroke="#23283a" stroke-width="5" stroke-linejoin="round" transform="translate(-4 20)"/>' +
          `<animateMotion dur="2.6s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;.15;.8;1" path="M${from}L${mid}L${to}"/></g>`);
        layerFx.appendChild(hand);
        return;
      }
    }
  }

  /* =========================================================
     10. 버튼
  ========================================================= */
  $('btn-start-play').addEventListener('click', () => {
    const n = firstOpenIdx();
    if (n >= 0) return startStage(n);
    if (authActive() && !loggedIn()) return openAccountModal('locked');
    showScreen('levels');
  });
  $('btn-start-levels').addEventListener('click', () => showScreen('levels'));
  $('btn-levels-back').addEventListener('click', () => showScreen('start'));
  $('btn-game-levels').addEventListener('click', () => {
    drag = null;
    finished = true;
    showScreen('levels');
  });
  $('btn-restart').addEventListener('click', () => (clockOn && !finished ? openModal('modal-restart') : startStage(stageIdx)));
  $('btn-restart-ok').addEventListener('click', () => startStage(stageIdx));
  $('btn-restart-cancel').addEventListener('click', () => closeModal('modal-restart'));
  $('btn-clear-next').addEventListener('click', () => {
    closeModal('modal-clear');
    if (needsLogin(stageIdx + 1)) showScreen('levels');
    tryOpenStage(stageIdx + 1);
  });
  ['clear', 'fail'].forEach(k => {
    $(`btn-${k}-retry`).addEventListener('click', () => startStage(stageIdx));
    $(`btn-${k}-list`).addEventListener('click', () => {
      closeModal(`modal-${k}`);
      showScreen('levels');
    });
  });

  /* =========================================================
     11. 로그인 / 회원가입 / 계정
  ========================================================= */
  const modalAccount = $('modal-account');
  const modalSignup = $('modal-signup');

  function renderAccountUi() {
    const st = Auth ? Auth.getState() : null;
    const loginBtn = $('btn-start-login');
    const note = $('start-note');
    const accBtn = $('btn-account');
    if (!authActive()) {
      loginBtn.style.display = 'none';
      note.style.display = 'none';
      accBtn.style.display = 'none';
      return;
    }
    accBtn.style.display = '';
    if (loggedIn() && st && st.user) {
      const name = (st.profile && st.profile.nickname) || st.user.displayName || T('플레이어');
      loginBtn.style.display = 'none';
      note.style.display = 'block';
      note.textContent = T`${name}님 · 진행 상황이 계정에 저장되고 있어요`;
      accBtn.classList.add('signed-in');
      accBtn.textContent = name.slice(0, 1).toUpperCase();
    } else {
      loginBtn.style.display = 'inline-flex';
      note.style.display = 'block';
      note.textContent = T`로그인 없이 ${GUEST_STAGE_LIMIT}스테이지를 체험할 수 있어요`;
      accBtn.classList.remove('signed-in');
      accBtn.innerHTML = '<svg width="20" height="20"><use href="#ico-user" /></svg>';
    }
  }

  function openAccountModal(reason) {
    const st = Auth ? Auth.getState() : null;
    if (loggedIn() && st && st.user) {
      const name = (st.profile && st.profile.nickname) || st.user.displayName || T('플레이어');
      const t = totals();
      $('account-pill').textContent = st.isAdmin ? 'ADMIN' : 'MY ACCOUNT';
      $('account-title').textContent = T('내 계정');
      $('account-desc').textContent = T`컬러 블록 클리어 ${t.cleared} / ${t.total} · ★ ${t.stars}`;
      $('account-profile').style.display = 'flex';
      $('account-avatar').textContent = name.slice(0, 1).toUpperCase();
      $('account-name').textContent = name;
      $('account-email').textContent = st.user.email;
      $('btn-account-google').style.display = 'none';
      $('btn-account-logout').style.display = 'inline-flex';
    } else {
      $('account-pill').textContent = 'LOGIN';
      $('account-title').textContent = reason === 'locked' ? T('로그인이 필요해요') : T('로그인 / 회원가입');
      $('account-desc').innerHTML =
        (reason === 'locked' ? T`로그인 없이 ${GUEST_STAGE_LIMIT}스테이지까지 체험할 수 있어요.<br />` : '') +
        T('구글 계정으로 로그인하면 모든 스테이지가 열리고<br />푼 곳까지 저장돼서 다음에 이어서 할 수 있어요.');
      $('account-profile').style.display = 'none';
      $('btn-account-google').style.display = 'inline-flex';
      $('btn-account-logout').style.display = 'none';
    }
    modalAccount.classList.add('open');
  }

  async function startGoogleLogin() {
    if (!authActive()) {
      toast(T('로그인 준비 중이에요'));
      return;
    }
    try {
      await Auth.signIn();
      modalAccount.classList.remove('open');
    } catch (err) {
      const code = err && err.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      toast(code === 'auth/unauthorized-domain' ? T('이 주소가 Firebase 승인 도메인에 없어요') : T('로그인에 실패했어요. 잠시 후 다시 시도해 주세요'));
      console.error('[login]', err);
    }
  }

  $('btn-account').addEventListener('click', () => openAccountModal());
  $('btn-start-login').addEventListener('click', startGoogleLogin);
  $('btn-account-google').addEventListener('click', startGoogleLogin);
  $('btn-account-close').addEventListener('click', () => modalAccount.classList.remove('open'));
  $('btn-account-logout').addEventListener('click', async () => {
    modalAccount.classList.remove('open');
    await Auth.signOut();
    toast(T('로그아웃했어요'));
  });
  $('signup-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('btn-signup-submit');
    btn.disabled = true;
    try {
      await Auth.completeSignup($('signup-nickname').value);
      modalSignup.classList.remove('open');
      toast(T('가입 완료! 진행 상황이 계정에 저장돼요'));
    } catch (err) {
      console.error('[signup]', err);
      toast(T('가입에 실패했어요. 다시 시도해 주세요'));
    } finally {
      btn.disabled = false;
    }
  });
  $('btn-signup-cancel').addEventListener('click', () => {
    modalSignup.classList.remove('open');
    Auth.signOut();
  });

  let authSeq = 0;
  async function onAuthState(st) {
    const seq = ++authSeq;
    const uid = st.user ? st.user.uid : null;
    if (uid && st.needsSignup) {
      const input = $('signup-nickname');
      if (!input.value) input.value = (st.user.displayName || '').slice(0, 12);
      modalSignup.classList.add('open');
    } else {
      modalSignup.classList.remove('open');
    }

    if (uid !== currentUid) {
      if (uid) {
        const guest = readLocal(STORAGE_KEY);
        let cloud = null;
        let ok = true;
        try {
          cloud = await Auth.loadGame(GAME_ID);
        } catch (err) {
          ok = false;
          console.error('[load]', err);
          toast(T('계정 기록을 불러오지 못했어요. 새로고침해 주세요'));
        }
        if (seq !== authSeq) return;
        currentUid = uid;
        cloudOk = ok;
        const cached = readLocal(localKey());
        save = mergeStages(mergeStages(cloud || cached || guest || {}, cached), guest);
        persist();
      } else {
        currentUid = null;
        cloudOk = false;
        save = normalizeSave(readLocal(localKey()));
      }
      if (onScreen('game') && needsLogin(stageIdx)) showScreen('levels');
      renderSound();
      renderItems();
    }
    if (onScreen('start')) renderStart();
    if (onScreen('levels')) renderLevels();
    renderAccountUi();
    if (modalAccount.classList.contains('open') && uid) openAccountModal();
  }

  /* =========================================================
     12. 시작 — 주소에 ?stage=번호 가 있으면 그 스테이지로 바로
  ========================================================= */
  renderStart();
  renderSound();
  renderItems();
  if (Auth) Auth.onChange(onAuthState);
  const q = new URLSearchParams(location.search).get('stage');
  if (q) {
    const idx = STAGES.findIndex(s => String(s.id) === q);
    if (idx >= 0 && isUnlocked(idx)) startStage(idx);
  }
})();
