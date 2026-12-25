/* =========================================================
   헥사 — 게임 화면과 진행 (honeycomb.js)
   - 규칙: honeycomb-engine.js (HoneycombEngine)
   - 스테이지: honeycomb-stages.js (HONEYCOMB_STAGES) ← tools/gen_honeycomb.py 로 생성
   - 진행 저장: localStorage + 로그인하면 Firestore users/{uid}/games/honeycomb
       { stages: { 스테이지id: { cleared, bestStars, bestTime } },
         items: { hammer, shuffle, move },     ← 아이템 보유 수
         bonusDate: 'YYYY-MM-DD',              ← 하루 첫 접속 선물 받은 날
         current: { id, stacks, tray, rng, cleared, placed, used, time } }  ← 하던 판 이어하기
   - 로그인 기능이 켜져 있으면 게스트는 1스테이지만 할 수 있어요.
========================================================= */
(function () {
  'use strict';

  const E = window.HoneycombEngine;
  const STAGES = window.HONEYCOMB_STAGES || [];
  const DIFFS = (window.HONEYCOMB_DIFFICULTIES || ['쉬움', '보통', '어려움', '전문가', '마스터']).map(d => T(d));
  const GAME_ID = 'honeycomb'; // games.js 의 id 와 같게
  const STORAGE_KEY = 'puzzlinn_honeycomb_save_v1'; // games.js 의 storageKey 와 같게
  const GUEST_STAGE_LIMIT = 1;
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const HARD_DIFF = 2; // 이 난이도(어려움)부터는 '실수 없이 클리어' 보상
  const START_ITEMS = { hammer: 2, shuffle: 2, move: 1 };
  const ITEM_META = {
    hammer: { name: T('망치'), icon: '#item-hammer' },
    shuffle: { name: T('새로 뽑기'), icon: '#item-shuffle' },
    move: { name: T('옮기기'), icon: '#item-move' }
  };
  const ITEM_KEYS = Object.keys(ITEM_META);
  const Auth = window.PuzzlinnAuth || null;

  // 타일 색 (번호 순서대로 스테이지에 등장). 선명한 3D 플라스틱 칩 팔레트
  // (0:빨강, 1:노랑, 2:초록, 3:파랑, 4:보라, 5:하늘, 6:주황, 7:분홍, 8:흰색)
  const CHIP_PALETTE = [
    { topLight: '#ff4842', topBase: '#f92424', topDark: '#e3161a', bevelHi: '#ff7d78', sideMid: '#d91518', sideDark: '#9e0a10', groove: '#6b0509' }, // 0 빨강
    { topLight: '#fff038', topBase: '#ffe008', topDark: '#f2c400', bevelHi: '#fff78c', sideMid: '#e8a200', sideDark: '#b86d00', groove: '#7a4200' }, // 1 노랑
    { topLight: '#68f516', topBase: '#42e300', topDark: '#2ec400', bevelHi: '#a4ff66', sideMid: '#26a800', sideDark: '#166e00', groove: '#0c4500' }, // 2 초록
    { topLight: '#4788ff', topBase: '#1e66ff', topDark: '#144ee0', bevelHi: '#85b3ff', sideMid: '#1246cc', sideDark: '#0b2c8c', groove: '#061a59' }, // 3 파랑
    { topLight: '#c266ff', topBase: '#a43bff', topDark: '#8824e6', bevelHi: '#dca6ff', sideMid: '#781cc9', sideDark: '#4f0e8c', groove: '#300759' }, // 4 보라
    { topLight: '#4ee2ff', topBase: '#12ccff', topDark: '#00b0eb', bevelHi: '#9cf0ff', sideMid: '#0096d6', sideDark: '#006299', groove: '#003d66' }, // 5 하늘
    { topLight: '#ff9a38', topBase: '#ff7812', topDark: '#e65e00', bevelHi: '#ffc280', sideMid: '#d45200', sideDark: '#993300', groove: '#631d00' }, // 6 주황
    { topLight: '#ff66cc', topBase: '#ff33b8', topDark: '#e61c9f', bevelHi: '#ffa6e0', sideMid: '#cc148a', sideDark: '#8f0a5e', groove: '#59043a' }, // 7 분홍
    { topLight: '#ffffff', topBase: '#f6f8fc', topDark: '#e4e9f2', bevelHi: '#ffffff', sideMid: '#cfd6e2', sideDark: '#a6b0c2', groove: '#7c879b' }  // 8 흰색
  ];
  const COLORS = CHIP_PALETTE.map(p => p.topBase);

  const $ = id => document.getElementById(id);

  /* =========================================================
     1. 저장
  ========================================================= */
  function normalizeSave(raw) {
    const out = { stages: {}, items: Object.assign({}, START_ITEMS), bonusDate: '', current: null };
    if (raw && typeof raw === 'object') {
      if (raw.stages && typeof raw.stages === 'object') out.stages = raw.stages;
      if (raw.items && typeof raw.items === 'object') {
        ITEM_KEYS.forEach(k => {
          const v = Number(raw.items[k]);
          if (Number.isFinite(v) && v >= 0) out.items[k] = Math.floor(v);
        });
      }
      if (typeof raw.bonusDate === 'string') out.bonusDate = raw.bonusDate;
      if (validCurrent(raw.current)) out.current = raw.current;
    }
    return out;
  }

  function validCurrent(c) {
    if (!c || typeof c !== 'object') return false;
    const st = STAGES.find(s => s.id === c.id);
    return !!(
      st &&
      Array.isArray(c.stacks) &&
      c.stacks.length === st.cells.length &&
      c.stacks.every(Array.isArray) &&
      Array.isArray(c.tray) &&
      c.tray.length === 3 &&
      typeof c.rng === 'number'
    );
  }

  let currentUid = null;
  function localKey() {
    return currentUid ? `${STORAGE_KEY}__${currentUid}` : STORAGE_KEY;
  }

  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (_) {
      return null;
    }
  }

  let save = normalizeSave(readLocal(localKey()));

  // Firestore 는 배열 안의 배열을 저장하지 못해서, 판 더미는 "0,0,3" 같은 글자로 바꿔 보냅니다
  function packCurrent(c) {
    if (!c) return null;
    return Object.assign({}, c, {
      stacks: c.stacks.map(s => s.join(',')),
      tray: c.tray.map(s => (s ? s.join(',') : ''))
    });
  }
  function unpackCurrent(c) {
    if (!c || typeof c !== 'object') return c;
    const un = v => (Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(',').map(Number) : []);
    if (Array.isArray(c.stacks) && c.stacks.some(s => typeof s === 'string')) {
      return Object.assign({}, c, { stacks: c.stacks.map(un), tray: (c.tray || []).map(t => (t ? un(t) : null)) });
    }
    return c;
  }

  function persist() {
    try {
      localStorage.setItem(localKey(), JSON.stringify(save));
    } catch (_) {}
    if (currentUid && Auth) {
      Auth.saveGame(GAME_ID, {
        stages: save.stages,
        items: save.items,
        bonusDate: save.bonusDate,
        current: packCurrent(save.current)
      });
    }
  }

  /* 게스트 기록과 계정 기록을 합칩니다 (더 좋은 기록을 남김). 아이템 수는 계정(base) 쪽을 따라요 */
  function mergeSaves(base, extra) {
    const out = normalizeSave(base);
    const add = normalizeSave(extra);
    Object.keys(add.stages).forEach(k => {
      const a = out.stages[k];
      const b = add.stages[k];
      if (!b || !b.cleared) return;
      if (!a || !a.cleared) {
        out.stages[k] = b;
        return;
      }
      out.stages[k] = {
        cleared: true,
        bestStars: Math.max(a.bestStars || 0, b.bestStars || 0),
        bestTime: a.bestTime && b.bestTime ? Math.min(a.bestTime, b.bestTime) : a.bestTime || b.bestTime || null
      };
    });
    if (!(base && base.items)) out.items = add.items;
    if (add.bonusDate > out.bonusDate) out.bonusDate = add.bonusDate;
    if (!out.current && add.current) out.current = add.current;
    return out;
  }

  function record(id) {
    return save.stages[id] || null;
  }

  function totals() {
    let cleared = 0;
    let stars = 0;
    STAGES.forEach(s => {
      const r = record(s.id);
      if (r && r.cleared) {
        cleared++;
        stars += r.bestStars || 0;
      }
    });
    return { cleared, stars, total: STAGES.length, maxStars: STAGES.length * 3 };
  }

  function grantRandomItems(count) {
    const gained = [];
    for (let i = 0; i < count; i++) {
      const k = ITEM_KEYS[Math.floor(Math.random() * ITEM_KEYS.length)];
      save.items[k] = (save.items[k] || 0) + 1;
      gained.push(k);
    }
    return gained;
  }

  function itemPillsHtml(keys) {
    const counts = {};
    keys.forEach(k => (counts[k] = (counts[k] || 0) + 1));
    return Object.keys(counts)
      .map(
        (k, i) =>
          `<div class="reward-item-pill" style="animation-delay:${i * 0.08}s"><svg width="26" height="26"><use href="${ITEM_META[k].icon}" /></svg>` +
          `${ITEM_META[k].name} +${counts[k]}</div>`
      )
      .join('');
  }

  /* =========================================================
     2. 잠금 규칙: 앞 판을 깨면 다음 판이 열려요.
        로그인 기능이 켜져 있고 로그인 전이면 1스테이지만.
  ========================================================= */
  function authActive() {
    return !!(Auth && Auth.isConfigured());
  }
  function loggedIn() {
    return !!currentUid;
  }
  function adminUnlockAll() {
    if (!Auth || !Auth.isAdmin()) return false;
    try {
      return localStorage.getItem(ADMIN_UNLOCK_KEY) === '1';
    } catch (_) {
      return false;
    }
  }
  function needsLogin(idx) {
    return authActive() && !loggedIn() && idx >= GUEST_STAGE_LIMIT;
  }
  function isUnlocked(idx) {
    if (needsLogin(idx)) return false;
    if (adminUnlockAll() || idx === 0) return true;
    const r = record(STAGES[idx - 1].id);
    return !!(r && r.cleared);
  }

  /* =========================================================
     3. 화면 전환 / 토스트
  ========================================================= */
  const screens = { start: $('hc-start'), levels: $('hc-levels'), game: $('hc-game') };
  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    if (name === 'start') renderStart();
    if (name === 'levels') renderLevels();
    if (name === 'game') resizeCanvas();
    if (name !== 'game') stopTimer();
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  function closeModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => {
      if (m.id !== 'modal-signup') m.classList.remove('open');
    });
  }
  function modalOpen() {
    return !!document.querySelector('.modal-backdrop.open');
  }

  /* =========================================================
     4. 시작 화면 · 스테이지 목록
  ========================================================= */
  function renderStart() {
    const t = totals();
    $('start-cleared').textContent = `${t.cleared} / ${t.total}`;
    $('start-stars').textContent = `★ ${t.stars} / ${t.maxStars}`;
    const cur = save.current ? STAGES.findIndex(s => s.id === save.current.id) : -1;
    $('btn-start-play').textContent =
      cur >= 0 && isUnlocked(cur) ? T`스테이지 ${STAGES[cur].id} 이어하기` : t.cleared ? T('다음 스테이지 하기') : T('시작하기');
    renderAccountUi();
    drawEmblem();
  }

  let levelFilter = 'all';
  function renderLevels() {
    const t = totals();
    $('levels-stars').textContent = `${t.stars} / ${t.maxStars}`;
    $('levels-progress').textContent = `${t.cleared} / ${t.total}`;

    const tabs = [['all', T('전체')]].concat(DIFFS.map((d, i) => [String(i), d]));
    $('levels-tabs').innerHTML = tabs
      .map(([k, label]) => `<button type="button" class="tab-chip${k === levelFilter ? ' active' : ''}" data-filter="${k}">${label}</button>`)
      .join('');

    const nextIdx = firstOpenIdx();
    const curId = save.current ? save.current.id : null;
    let html = '';
    DIFFS.forEach((label, d) => {
      if (levelFilter !== 'all' && Number(levelFilter) !== d) return;
      const list = STAGES.map((s, i) => [s, i]).filter(([s]) => s.diff === d);
      if (!list.length) return;
      const done = list.filter(([s]) => (record(s.id) || {}).cleared).length;
      html +=
        `<div class="hc-level-section"><div class="section-header"><span class="section-title">` +
        `<span class="diff-badge diff-${d}">${label}</span></span><span class="section-sub">${done} / ${list.length}</span></div>` +
        `<div class="hc-level-grid">`;
      list.forEach(([s, i]) => {
        const r = record(s.id);
        const open = isUnlocked(i);
        let cls = 'hc-level' + (s.boss ? ' boss' : '');
        let inner;
        if (!open) {
          cls += ' locked';
          inner = `<svg><use href="#ico-lock" /></svg><b>${s.id}</b>`;
        } else {
          if (r && r.cleared) cls += ' cleared';
          else if (i === nextIdx) cls += ' next';
          const stars = r && r.cleared ? r.bestStars || 0 : 0;
          inner =
            `<b>${s.id}</b><span class="mini-stars">` +
            [1, 2, 3].map(n => `<svg fill="${n <= stars ? '#f4c430' : '#343952'}"><use href="#ico-star" /></svg>`).join('') +
            '</span>';
        }
        if (curId === s.id && open) inner += `<span class="resume">${T('이어하기')}</span>`;
        html += `<button type="button" class="${cls}" data-idx="${i}" aria-label="${T`스테이지 ${s.id}`} ${DIFFS[s.diff]}${s.boss ? ' ' + T('보스') : ''}${open ? '' : ' ' + T('잠김')}">${inner}</button>`;
      });
      html += '</div></div>';
    });
    $('levels-scroll').innerHTML = html;
  }

  function firstOpenIdx() {
    for (let i = 0; i < STAGES.length; i++) {
      const r = record(STAGES[i].id);
      if (isUnlocked(i) && !(r && r.cleared)) return i;
    }
    return -1;
  }

  $('levels-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    levelFilter = b.dataset.filter;
    renderLevels();
  });

  $('levels-scroll').addEventListener('click', e => {
    const b = e.target.closest('[data-idx]');
    if (!b) return;
    tryOpenStage(Number(b.dataset.idx));
  });

  function tryOpenStage(idx) {
    if (needsLogin(idx)) {
      openAccountModal('locked');
      return;
    }
    if (!isUnlocked(idx)) {
      toast(T('앞 스테이지를 먼저 깨 주세요'));
      return;
    }
    startStage(idx, !!(save.current && save.current.id === STAGES[idx].id));
  }

  /* =========================================================
     5. 게임 상태
  ========================================================= */
  let stageIdx = 0;
  let stage = null;
  let board = null; // { cells, neighbors }
  let stacks = []; // 칸마다 색 배열 (아래 → 위)
  let tray = [null, null, null];
  let rng = null;
  let cleared = 0;
  let placed = 0;
  let used = 0; // 이번 판에 쓴 아이템 수
  let elapsed = 0;
  let finished = false;
  let busy = false; // 합치기 애니메이션 중
  let mode = null; // null | 'hammer' | 'move'
  let moveFrom = -1;
  let selectedTray = -1;

  function startStage(idx, resume) {
    stageIdx = idx;
    stage = STAGES[idx];
    board = E.buildBoard(stage.cells);
    const cur = resume && save.current && save.current.id === stage.id ? unpackCurrent(save.current) : null;
    rng = E.makeRng(stage.seed);
    if (cur) {
      stacks = cur.stacks.map(s => s.map(Number));
      tray = cur.tray.map(t => (t && t.length ? t.map(Number) : null));
      rng.state = cur.rng >>> 0;
      cleared = Number(cur.cleared) || 0;
      placed = Number(cur.placed) || 0;
      used = Number(cur.used) || 0;
      elapsed = Number(cur.time) || 0;
    } else {
      const g = E.newGame(stage);
      stacks = g.stacks;
      tray = g.tray;
      rng.state = g.rngState;
      cleared = 0;
      placed = 0;
      used = 0;
      elapsed = 0;
    }
    if (tray.every(t => !t)) tray = E.makeTray(rng, stage, stacks);
    finished = false;
    busy = false;
    mode = null;
    moveFrom = -1;
    selectedTray = -1;
    drag = null;
    flights.length = 0;
    effects.length = 0;
    trayPop = [0, 0, 0].map(() => performance.now());

    $('game-title').textContent = String(stage.id).padStart(2, '0');
    const badge = $('game-diff');
    badge.textContent = DIFFS[stage.diff];
    badge.className = `diff-badge diff-${stage.diff}`;
    $('game-boss').style.display = stage.boss ? '' : 'none';
    $('hud-target').textContent = stage.target;
    closeModals();
    showScreen('game');
    renderHud();
    saveCurrent();
    startTimer();
    // 이어하던 판이 이미 꽉 차 있으면 바로 알려 주기
    if (!E.emptyCount(stacks)) setTimeout(openFullModal, 300);
  }

  function saveCurrent() {
    if (!stage || finished || busy) return;
    save.current = {
      id: stage.id,
      stacks: stacks.map(s => s.slice()),
      tray: tray.map(t => (t ? t.slice() : null)),
      rng: rng.state,
      cleared,
      placed,
      used,
      time: elapsed
    };
    persist();
  }

  /* =========================================================
     6. HUD · 아이템 버튼
  ========================================================= */
  const DEFAULT_SUB = T('아래 더미를 끌어다 빈 칸에 놓으세요');
  function renderHud() {
    if (!stage) return;
    $('hud-cleared').textContent = Math.min(cleared, stage.target);
    $('hud-bar').style.width = `${Math.min(100, (cleared / stage.target) * 100)}%`;
    $('hud-empty').textContent = E.emptyCount(stacks);
    ITEM_KEYS.forEach(k => {
      const btn = $(`btn-item-${k}`);
      const n = save.items[k] || 0;
      btn.querySelector('.hc-count').textContent = n;
      btn.classList.toggle('empty', n <= 0);
      if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', String(mode === k));
    });
    let sub = DEFAULT_SUB;
    if (mode === 'hammer') sub = T('없앨 더미를 누르세요 (망치를 다시 누르면 취소)');
    else if (mode === 'move') sub = moveFrom < 0 ? T('옮길 더미를 누르세요') : T('옮겨 놓을 빈 칸을 누르세요');
    else if (selectedTray >= 0) sub = T('놓을 빈 칸을 누르세요');
    const subEl = $('game-sub');
    if (subEl.textContent !== sub) subEl.textContent = sub;
    const note = $('item-note');
    note.classList.toggle('warn', used > 0);
    note.textContent =
      used > 0
        ? T`이번 판 아이템 ${used}회 사용 · 최대 ★${used >= 3 ? 1 : 2}`
        : stage.diff < HARD_DIFF
          ? T('아이템을 쓰지 않고 깨면 별 3개 · 10판 깰 때마다 아이템 1개')
          : T('아이템을 쓰지 않고 처음 깨면 별 3개와 아이템 1개');
  }

  function useItem(key) {
    save.items[key] = Math.max(0, (save.items[key] || 0) - 1);
    used++;
  }

  $('btn-item-hammer').addEventListener('click', () => toggleMode('hammer'));
  $('btn-item-move').addEventListener('click', () => toggleMode('move'));
  $('btn-item-shuffle').addEventListener('click', () => {
    if (busy || finished) return;
    if ((save.items.shuffle || 0) <= 0) return toast(T('새로 뽑기 아이템이 없어요'));
    useItem('shuffle');
    mode = null;
    moveFrom = -1;
    selectedTray = -1;
    tray = E.makeTray(rng, stage, stacks);
    trayPop = [0, 1, 2].map(i => performance.now() + i * 70);
    renderHud();
    saveCurrent();
    requestDraw();
    toast(T('손패 3개를 새로 뽑았어요'));
  });

  function toggleMode(key) {
    if (busy || finished) return;
    if (mode === key) {
      mode = null;
      moveFrom = -1;
    } else {
      if ((save.items[key] || 0) <= 0) return toast(T`${ITEM_META[key].name} 아이템이 없어요`);
      if (!stacks.some(s => s.length)) return toast(T('판 위에 더미가 없어요'));
      if (key === 'move' && !E.emptyCount(stacks)) return toast(T('옮겨 놓을 빈 칸이 없어요 · 먼저 망치를 써 보세요'));
      mode = key;
      moveFrom = -1;
      selectedTray = -1;
    }
    renderHud();
    requestDraw();
  }

  /* =========================================================
     7. 캔버스 · 배치 계산
     - 판 칸은 위가 뾰족한 육각형. 세로를 살짝 눌러(SQUASH) 비스듬히 내려다보는 느낌을 줘요.
     - 더미는 장수만큼 위로 쌓여 보여요.
  ========================================================= */
  const canvas = $('board');
  const ctx = canvas.getContext('2d');
  const SQ3 = Math.sqrt(3);
  const SQUASH = 0.8;
  let W = 0;
  let H = 0;
  let R = 20; // 칸 반지름(px)
  let TR = 20; // 손패 반지름
  let ox = 0;
  let oy = 0; // 판 원점
  let centers = []; // 칸 중심 [x, y]
  let slots = []; // 손패 자리 [x, y]
  let trayPop = [0, 0, 0];

  function resizeCanvas() {
    const wrap = $('board-wrap');
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    W = w;
    H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout();
    requestDraw();
  }

  function layout() {
    if (!board) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const unit = board.cells.map(([q, r]) => {
      const x = SQ3 * (q + r / 2);
      const y = 1.5 * r * SQUASH;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      return [x, y];
    });
    const spanX = maxX - minX + SQ3;
    const RISE = 1.25; // 더미가 위로 솟는 여유 (R 배수)
    const spanY = maxY - minY + 2 * SQUASH + RISE;
    const TRAY_K = 0.82; // 손패 크기 = 판 칸 크기의 82%
    const trayUnits = 2 * SQUASH * TRAY_K + RISE * TRAY_K + 0.9; // 손패 줄 높이 (R 배수)
    R = Math.min(W / (spanX + 0.3), (H - 8) / (spanY + trayUnits), 60);
    // 손패 3개가 가로로 들어가게
    TR = Math.min(R * TRAY_K, W / 3 / (SQ3 + 0.5));
    const boardH = spanY * R;
    const trayH = 2 * SQUASH * TR + RISE * TR + 0.9 * R;
    const top = Math.max(4, (H - boardH - trayH) / 2);
    ox = W / 2 - ((minX + maxX) / 2) * R;
    oy = top + RISE * R + SQUASH * R - minY * R;
    centers = unit.map(([x, y]) => [ox + x * R, oy + y * R]);
    const trayY = top + boardH + 0.5 * R + RISE * TR + SQUASH * TR;
    const gap = Math.min(W / 3, TR * (SQ3 + 1.3));
    slots = [-1, 0, 1].map(i => [W / 2 + i * gap, trayY]);
  }

  window.addEventListener('resize', () => {
    if (screens.game.classList.contains('active')) resizeCanvas();
    if (screens.start.classList.contains('active')) drawEmblem();
  });

  /* ---------- 색 도우미 ---------- */
  const FACE = CHIP_PALETTE.map(p => p.topBase);
  const CHIP_ROUND = 0.27;

  /* 육각형 경로. 꼭짓점을 둥글게 깎아 부드러운 모양으로 그려요 (round = 반지름 대비 둥근 정도) */
  function hexPath(c, x, y, r, sq, round) {
    const k = round == null ? CHIP_ROUND : round;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 90);
      pts.push([x + r * Math.cos(a), y + r * Math.sin(a) * sq]);
    }
    c.beginPath();
    if (!k) {
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      return;
    }
    const rad = r * k;
    const m0 = [(pts[5][0] + pts[0][0]) / 2, (pts[5][1] + pts[0][1]) / 2];
    c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < 6; i++) {
      const p = pts[i];
      const n = pts[(i + 1) % 6];
      c.arcTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2, rad);
    }
    c.closePath();
  }

  function layerStep(r, n) {
    const lh = r * 0.135;
    const maxRise = r * 1.38;
    return n * lh > maxRise ? maxRise / n : lh;
  }

  /* 더미 하나 그리기 (x, y = 바닥 칸 중심). 입체 베벨 플라스틱 칩 + 맨 위 같은 색 장수 표시 */
  function drawStack(c, s, x, y, r, opts) {
    if (!s || !s.length) return;
    const o = opts || {};
    const n = s.length;
    const lh = layerStep(r, n);
    const ri = r * 0.92;
    const thick = Math.max(2.2, Math.min(r * 0.145, lh * 1.08));

    // 바닥 접지 그림자
    hexPath(c, x, y + thick + r * 0.08, ri * 1.01, SQUASH, CHIP_ROUND);
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.fill();
    hexPath(c, x, y + thick + r * 0.025, ri * 0.99, SQUASH, CHIP_ROUND);
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.fill();

    // 같은 색이 연속될 때 옆면 그라데이션을 재사용해 성능을 유지해요
    let lastCol = -1;
    let sideGrad = null;
    let rimGrad = null;

    for (let i = 0; i < n; i++) {
      const col = s[i];
      const pal = CHIP_PALETTE[col] || CHIP_PALETTE[0];
      const yy = y - i * lh;

      if (col !== lastCol) {
        lastCol = col;
        sideGrad = c.createLinearGradient(x - ri, 0, x + ri, 0);
        sideGrad.addColorStop(0, pal.sideDark);
        sideGrad.addColorStop(0.22, pal.sideMid);
        sideGrad.addColorStop(0.5, pal.topBase);
        sideGrad.addColorStop(0.78, pal.sideMid);
        sideGrad.addColorStop(1, pal.sideDark);

        rimGrad = c.createLinearGradient(x - ri, 0, x + ri, 0);
        rimGrad.addColorStop(0, pal.sideMid);
        rimGrad.addColorStop(0.24, pal.topBase);
        rimGrad.addColorStop(0.5, pal.bevelHi);
        rimGrad.addColorStop(0.76, pal.topBase);
        rimGrad.addColorStop(1, pal.sideMid);
      }

      // 1) 아래쪽 둥근 홈(칩 사이 음영선)
      hexPath(c, x, yy + thick, ri, SQUASH, CHIP_ROUND);
      c.fillStyle = pal.groove;
      c.fill();

      // 2) 입체 곡면 옆벽
      hexPath(c, x, yy + thick * 0.64, ri, SQUASH, CHIP_ROUND);
      c.fillStyle = sideGrad;
      c.fill();

      // 3) 둥근 앞쪽 테두리 광택 띠
      hexPath(c, x, yy + thick * 0.26, ri * 0.996, SQUASH, CHIP_ROUND);
      c.fillStyle = rimGrad;
      c.fill();

      // 4) 중간 칩 윗면 (맨 위 칩은 아래에서 정밀하게 그림)
      if (i < n - 1) {
        hexPath(c, x, yy, ri * 0.985, SQUASH, CHIP_ROUND);
        c.fillStyle = pal.topBase;
        c.fill();
      }
    }

    // 맨 위 칩: 둥근 베벨 테두리 + 매끈한 플라스틱 윗면
    const topY = y - (n - 1) * lh;
    const tc = s[n - 1];
    const tpal = CHIP_PALETTE[tc] || CHIP_PALETTE[0];

    // 바깥 베벨 림
    const bevelG = c.createLinearGradient(
      x - ri * 0.65,
      topY - ri * SQUASH * 0.85,
      x + ri * 0.65,
      topY + ri * SQUASH * 0.85
    );
    bevelG.addColorStop(0, tpal.bevelHi);
    bevelG.addColorStop(0.42, tpal.topLight);
    bevelG.addColorStop(0.78, tpal.topBase);
    bevelG.addColorStop(1, tpal.sideMid);
    hexPath(c, x, topY, ri, SQUASH, CHIP_ROUND);
    c.fillStyle = bevelG;
    c.fill();

    // 안쪽 매끈한 윗면
    const faceY = topY - thick * 0.03;
    const faceG = c.createLinearGradient(
      x - ri * 0.55,
      faceY - ri * SQUASH * 0.75,
      x + ri * 0.55,
      faceY + ri * SQUASH * 0.75
    );
    faceG.addColorStop(0, tpal.topLight);
    faceG.addColorStop(0.55, tpal.topBase);
    faceG.addColorStop(1, tpal.topDark);
    hexPath(c, x, faceY, ri * 0.905, SQUASH, CHIP_ROUND);
    c.fillStyle = faceG;
    c.fill();

    // 윗면 베벨 가장자리 은은한 하이라이트 라인
    const sheenG = c.createLinearGradient(x, faceY - ri * SQUASH, x, faceY + ri * SQUASH);
    sheenG.addColorStop(0, tc === 8 ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.52)');
    sheenG.addColorStop(0.42, 'rgba(255,255,255,0.12)');
    sheenG.addColorStop(0.58, 'rgba(255,255,255,0)');
    sheenG.addColorStop(1, 'rgba(0,0,0,0.08)');
    hexPath(c, x, faceY, ri * 0.91, SQUASH, CHIP_ROUND);
    c.lineWidth = Math.max(1, r * 0.036);
    c.strokeStyle = sheenG;
    c.stroke();

    if (o.outline) {
      hexPath(c, x, topY, ri + 2, SQUASH, CHIP_ROUND);
      c.lineWidth = 3;
      c.strokeStyle = o.outline;
      c.stroke();
    }
  }

  function stackTopPos(i) {
    const s = stacks[i];
    const [x, y] = centers[i];
    const n = s ? s.length : 0;
    return [x, y - Math.max(0, n - 1) * layerStep(R, Math.max(1, n))];
  }

  /* ---------- 그리기 ---------- */
  let drawPending = false;
  function requestDraw() {
    if (drawPending) return;
    drawPending = true;
    requestAnimationFrame(frame);
  }

  function frame(now) {
    drawPending = false;
    if (!screens.game.classList.contains('active') || !board) return;
    draw(now);
    const pulsing = mode || selectedTray >= 0 || drag;
    if (flights.length || effects.length || pulsing || trayPop.some(t => now - t < 400)) requestDraw();
  }

  /* 입체 베벨 육각 판 칸 하나 그리기 */
  function drawBoardCell(c, x, y, r, state) {
    const cr = r * 0.96;
    const round = 0.22;
    const depth = Math.max(2.5, r * 0.13);
    const hover = state === 'hover';
    const hint = state && typeof state === 'object' && state.hint;

    // 1) 바닥 그림자
    hexPath(c, x, y + depth + r * 0.06, cr * 1.01, SQUASH, round);
    c.fillStyle = 'rgba(4,6,12,0.45)';
    c.fill();

    // 2) 타일 입체 옆면 (두께)
    hexPath(c, x, y + depth, cr, SQUASH, round);
    c.fillStyle = hover ? '#7a4d0e' : '#101422';
    c.fill();

    // 3) 바깥 베벨 테두리
    const rimG = c.createLinearGradient(x - cr * 0.5, y - cr * SQUASH, x + cr * 0.5, y + cr * SQUASH);
    if (hover) {
      rimG.addColorStop(0, '#ffd87a');
      rimG.addColorStop(1, '#c47b16');
    } else {
      rimG.addColorStop(0, '#3a4262');
      rimG.addColorStop(0.55, '#252b42');
      rimG.addColorStop(1, '#191d2e');
    }
    hexPath(c, x, y, cr, SQUASH, round);
    c.fillStyle = rimG;
    c.fill();

    // 4) 안쪽 매끈한 윗면
    const faceG = c.createLinearGradient(x, y - cr * SQUASH, x, y + cr * SQUASH);
    if (hover) {
      faceG.addColorStop(0, '#4f3c16');
      faceG.addColorStop(1, '#33260e');
    } else if (hint) {
      faceG.addColorStop(0, '#2c334d');
      faceG.addColorStop(1, '#20263b');
    } else {
      faceG.addColorStop(0, '#252b42');
      faceG.addColorStop(1, '#1b2033');
    }
    hexPath(c, x, y, cr * 0.89, SQUASH, round);
    c.fillStyle = faceG;
    c.fill();

    // 5) 은은한 상단 하이라이트 또는 배치 가능 힌트 테두리
    hexPath(c, x, y, cr * 0.96, SQUASH, round);
    if (hover) {
      c.lineWidth = 2;
      c.strokeStyle = '#ffd066';
      c.stroke();
    } else if (hint) {
      c.lineWidth = 1.6;
      c.strokeStyle = `rgba(242,169,59,${0.28 + 0.34 * state.pulse})`;
      c.stroke();
    } else {
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(255,255,255,0.06)';
      c.stroke();
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round';
    const hoverCell = drag ? dropTarget(drag.x, drag.y - drag.lift) : -1;
    const pulse = 0.55 + 0.45 * Math.sin(now / 160);

    // 판 바닥 칸: 위쪽 줄부터 그려 입체 옆면이 자연스럽게 겹치도록
    const order = centers.map((c, i) => i).sort((a, b) => centers[a][1] - centers[b][1] || centers[a][0] - centers[b][0]);
    for (let k = 0; k < order.length; k++) {
      const i = order[k];
      const [x, y] = centers[i];
      const empty = !stacks[i].length;
      let st = null;
      if (i === hoverCell) st = 'hover';
      else if (empty && (selectedTray >= 0 || (mode === 'move' && moveFrom >= 0))) st = { hint: true, pulse };
      drawBoardCell(ctx, x, y, R, st);
    }

    // 더미: 뒤쪽 줄(위)부터 그려야 앞 더미가 뒤를 가려요
    order.forEach(i => {
      const s = stacks[i];
      if (!s.length) return;
      let outline = null;
      if (mode === 'hammer') outline = `rgba(255,94,108,${0.4 + 0.6 * pulse})`;
      if (mode === 'move') outline = i === moveFrom ? '#f2a93b' : moveFrom < 0 ? `rgba(242,169,59,${0.3 + 0.5 * pulse})` : null;
      drawStack(ctx, s, centers[i][0], centers[i][1], R, { outline });
    });

    // 드래그 중 미리보기: 놓일 칸에 흐린 그림자
    if (drag && hoverCell >= 0) {
      ctx.globalAlpha = 0.35;
      drawStack(ctx, tray[drag.slot], centers[hoverCell][0], centers[hoverCell][1], R, { noCount: true });
      ctx.globalAlpha = 1;
    }

    // 손패 자리 (입체 육각 받침대)
    slots.forEach(([x, y], k) => {
      const sel = k === selectedTray;
      const sr = TR * 1.12;
      hexPath(ctx, x, y + TR * 0.14, sr, SQUASH, 0.24);
      ctx.fillStyle = 'rgba(4,6,12,0.42)';
      ctx.fill();
      hexPath(ctx, x, y + TR * 0.06, sr, SQUASH, 0.24);
      ctx.fillStyle = sel ? '#2a2212' : '#151926';
      ctx.fill();
      ctx.lineWidth = sel ? 2 : 1.4;
      ctx.strokeStyle = sel ? '#f2a93b' : '#2d344d';
      ctx.stroke();
      const s = tray[k];
      if (!s || (drag && drag.slot === k)) return;
      const p = Math.min(1, Math.max(0, (now - trayPop[k]) / 260));
      const sc = p < 1 ? 0.6 + 0.4 * easeOutBack(p) : 1;
      const lift = sel ? TR * 0.25 : 0;
      ctx.save();
      ctx.translate(x, y - lift);
      ctx.scale(sc, sc);
      drawStack(ctx, s, 0, 0, TR, { outline: sel ? '#f2a93b' : null });
      ctx.restore();
    });

    // 날아가는 타일 (포물선 점프 + 살짝 커지는 입체감)
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      const t = (now - f.t0) / f.dur;
      if (t < 0) continue;
      if (t >= 1) {
        flights.splice(i, 1);
        f.done();
        continue;
      }
      const e = easeInOut(t);
      const [x0, y0] = f.from();
      const [x1, y1] = f.to();
      const arc = Math.sin(Math.PI * t);
      const x = x0 + (x1 - x0) * e;
      const y = y0 + (y1 - y0) * e - arc * R * 0.95;
      const sc = 1 + arc * 0.12;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawStack(ctx, [f.color], 0, 0, R, { noCount: true });
      ctx.restore();
    }

    // 손에 든 더미 (손가락에 가리지 않게 조금 위로 띄움)
    if (drag && tray[drag.slot]) {
      drawStack(ctx, tray[drag.slot], drag.x, drag.y - drag.lift, R * 0.95, {});
    }

    // 터지는 효과 · 점수 글자
    for (let i = effects.length - 1; i >= 0; i--) {
      const fx = effects[i];
      const t = (now - fx.t0) / fx.dur;
      if (t >= 1) {
        effects.splice(i, 1);
        continue;
      }
      if (t < 0) continue;
      if (fx.type === 'spark') {
        const x = fx.x + fx.vx * t * R;
        const y = fx.y + fx.vy * t * R + t * t * R * 1.2;
        ctx.globalAlpha = 1 - t;
        hexPath(ctx, x, y, R * 0.28 * (1 - t * 0.6), SQUASH);
        ctx.fillStyle = FACE[fx.color];
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (fx.type === 'text') {
        ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        ctx.font = `900 ${Math.max(14, R * 0.75)}px Pretendard, "Apple SD Gothic Neo", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(10,12,20,0.8)';
        const y = fx.y - t * R * 1.4;
        ctx.strokeText(fx.text, fx.x, y);
        ctx.fillStyle = '#ffd36b';
        ctx.fillText(fx.text, fx.x, y);
        ctx.globalAlpha = 1;
      } else if (fx.type === 'ring') {
        ctx.globalAlpha = 1 - t;
        hexPath(ctx, fx.x, fx.y, R * (0.9 + t * 0.8), SQUASH);
        ctx.lineWidth = 3;
        ctx.strokeStyle = fx.stroke;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  /* =========================================================
     8. 애니메이션 (합치기 · 터뜨리기)
  ========================================================= */
  const flights = []; // { color, from(), to(), t0, dur, done }
  const effects = [];
  const MOVE_GAP = 45;
  const MOVE_DUR = 230;

  function wait(ms) {
    return new Promise(res => setTimeout(res, ms));
  }

  function animateMove(step) {
    return new Promise(resolve => {
      const now = performance.now();
      let left = step.count;
      for (let k = 0; k < step.count; k++) {
        const t0 = now + k * MOVE_GAP;
        // 출발할 때 원래 더미에서 한 장 빼고, 도착하면 새 더미에 한 장 얹어요
        setTimeout(() => {
          stacks[step.from].pop();
          const len = stacks[step.from].length;
          const fromPos = [centers[step.from][0], centers[step.from][1] - len * layerStep(R, len + 1)];
          flights.push({
            color: step.color,
            t0: performance.now(),
            dur: MOVE_DUR,
            from: () => fromPos,
            to: () => {
              const n = stacks[step.to].length + 1;
              return [centers[step.to][0], centers[step.to][1] - (n - 1) * layerStep(R, n)];
            },
            done: () => {
              stacks[step.to].push(step.color);
              if (--left === 0) resolve();
              requestDraw();
            }
          });
          requestDraw();
        }, t0 - now);
      }
    });
  }

  async function animateClear(step) {
    const i = step.at;
    for (let k = 0; k < step.count; k++) {
      const [x, y] = stackTopPos(i);
      stacks[i].pop();
      cleared++;
      for (let p = 0; p < 2; p++) {
        const a = Math.random() * Math.PI * 2;
        effects.push({ type: 'spark', color: step.color, x, y, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.0 - 0.8, t0: performance.now(), dur: 520 });
      }
      if (k % 3 === 0) renderHud();
      requestDraw();
      await wait(28);
    }
    const [x, y] = centers[i];
    effects.push({ type: 'ring', x, y, stroke: COLORS[step.color], t0: performance.now(), dur: 450 });
    effects.push({ type: 'text', text: `+${step.count}`, x, y: y - R * 0.6, t0: performance.now(), dur: 900 });
    renderHud();
    requestDraw();
    await wait(140);
  }

  async function playResolve(start) {
    const sim = stacks.map(s => s.slice());
    const steps = E.resolve(board, sim, start);
    for (const st of steps) {
      if (st.type === 'move') await animateMove(st);
      else await animateClear(st);
    }
    stacks = sim; // 계산 결과와 화면을 확실히 맞춰 둠
  }

  /* 더미를 놓은(또는 옮긴) 다음 차례 진행 */
  async function afterChange(cell) {
    busy = true;
    await playResolve(cell);
    busy = false;
    renderHud();
    if (cleared >= stage.target) return win();
    if (tray.every(t => !t)) {
      tray = E.makeTray(rng, stage, stacks);
      trayPop = [0, 1, 2].map(i => performance.now() + i * 80);
    }
    saveCurrent();
    requestDraw();
    if (!E.emptyCount(stacks)) setTimeout(openFullModal, 250);
  }

  function placeFromTray(slot, cell) {
    if (busy || finished || !tray[slot] || stacks[cell].length) return false;
    stacks[cell] = tray[slot];
    tray[slot] = null;
    placed++;
    selectedTray = -1;
    effects.push({ type: 'ring', x: centers[cell][0], y: centers[cell][1], stroke: 'rgba(255,255,255,0.5)', t0: performance.now(), dur: 300 });
    renderHud();
    requestDraw();
    afterChange(cell);
    return true;
  }

  function hammerAt(cell) {
    const s = stacks[cell];
    if (!s.length) return;
    useItem('hammer');
    const [x, y] = stackTopPos(cell);
    s.forEach((col, k) => {
      if (k % 2) return;
      const a = Math.random() * Math.PI * 2;
      effects.push({ type: 'spark', color: col, x, y: y + k * 2, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.2 - 0.6, t0: performance.now(), dur: 600 });
    });
    effects.push({ type: 'ring', x: centers[cell][0], y: centers[cell][1], stroke: '#ff5e6c', t0: performance.now(), dur: 450 });
    stacks[cell] = [];
    mode = null;
    renderHud();
    saveCurrent();
    requestDraw();
  }

  function moveStack(from, to) {
    useItem('move');
    stacks[to] = stacks[from];
    stacks[from] = [];
    mode = null;
    moveFrom = -1;
    effects.push({ type: 'ring', x: centers[to][0], y: centers[to][1], stroke: '#f2a93b', t0: performance.now(), dur: 400 });
    renderHud();
    requestDraw();
    // 옮긴 자리 주변과 비워진 자리 주변 모두 다시 살펴요
    afterChange([to].concat(board.neighbors[from].filter(n => stacks[n].length)));
  }

  /* =========================================================
     9. 입력: 끌어다 놓기 / 누르고 누르기
  ========================================================= */
  let drag = null; // { slot, x, y, sx, sy, lift, moved, pointerId }

  function pointerPos(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  }

  function cellAt(x, y, maxD) {
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < centers.length; i++) {
      const dx = x - centers[i][0];
      const dy = (y - centers[i][1]) / SQUASH;
      const d = Math.hypot(dx, dy);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return bd <= (maxD || R) ? best : -1;
  }

  // 판 위 더미는 위로 솟아 있으니, 윗면을 눌러도 그 칸으로 쳐요
  function stackCellAt(x, y) {
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < centers.length; i++) {
      if (!stacks[i].length) continue;
      const [tx, ty] = stackTopPos(i);
      const by = centers[i][1];
      const cy = Math.max(ty, Math.min(by, y));
      const d = Math.hypot(x - tx, (y - cy) / SQUASH);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return bd <= R ? best : -1;
  }

  function dropTarget(x, y) {
    const c = cellAt(x, y, R * 1.15);
    return c >= 0 && !stacks[c].length ? c : -1;
  }

  function slotAt(x, y) {
    for (let k = 0; k < 3; k++) {
      const [sx, sy] = slots[k];
      if (Math.abs(x - sx) < TR * 1.05 && y > sy - TR * 2.4 && y < sy + TR * 1.1) return k;
    }
    return -1;
  }

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || busy || finished || modalOpen()) return;
    const [x, y] = pointerPos(e);
    const k = slotAt(x, y);
    if (k >= 0 && tray[k] && !mode) {
      const touch = e.pointerType === 'touch';
      drag = { slot: k, x, y, sx: x, sy: y, lift: touch ? R * 1.6 : 0, moved: false, pointerId: e.pointerId };
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      requestDraw();
      e.preventDefault();
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointerId) {
      if (!drag && e.pointerType === 'mouse') {
        const [x, y] = pointerPos(e);
        const over = (slotAt(x, y) >= 0 && tray[slotAt(x, y)]) || (mode ? stackCellAt(x, y) >= 0 : dropTarget(x, y) >= 0 && selectedTray >= 0);
        canvas.style.cursor = over ? 'pointer' : 'default';
      }
      return;
    }
    const [x, y] = pointerPos(e);
    drag.x = x;
    drag.y = y;
    if (Math.hypot(x - drag.sx, y - drag.sy) > 8) drag.moved = true;
    requestDraw();
  });

  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    drag = null;
    if (!cancelled && d.moved) {
      const c = dropTarget(d.x, d.y - d.lift);
      if (c >= 0) placeFromTray(d.slot, c);
      selectedTray = -1;
    } else if (!cancelled) {
      // 누르기만 했으면 선택 (한 번 더 누르면 해제)
      selectedTray = selectedTray === d.slot ? -1 : d.slot;
      renderHud();
    }
    requestDraw();
  }
  canvas.addEventListener('pointerup', e => endDrag(e, false));
  canvas.addEventListener('pointercancel', e => endDrag(e, true));

  // 한 손가락으로 끄는 동안 화면이 같이 밀리지 않게 (두 손가락 확대는 그대로)
  canvas.addEventListener(
    'touchmove',
    e => {
      if (drag && e.touches.length === 1) e.preventDefault();
    },
    { passive: false }
  );

  // 누르기: 빈 칸 → 고른 손패 놓기 / 아이템 모드에서 더미 고르기
  canvas.addEventListener('click', e => {
    if (busy || finished || drag) return;
    const [x, y] = pointerPos(e);
    if (slotAt(x, y) >= 0) return;
    if (mode === 'hammer') {
      const c = stackCellAt(x, y);
      if (c >= 0) hammerAt(c);
      return;
    }
    if (mode === 'move') {
      if (moveFrom < 0) {
        const c = stackCellAt(x, y);
        if (c >= 0) {
          moveFrom = c;
          renderHud();
          requestDraw();
        }
      } else {
        const c = dropTarget(x, y);
        if (c >= 0) moveStack(moveFrom, c);
        else {
          const c2 = stackCellAt(x, y);
          if (c2 >= 0) moveFrom = c2;
          renderHud();
          requestDraw();
        }
      }
      return;
    }
    if (selectedTray >= 0) {
      const c = dropTarget(x, y);
      if (c >= 0) placeFromTray(selectedTray, c);
    }
  });

  document.addEventListener('keydown', e => {
    if (!screens.game.classList.contains('active') || modalOpen()) return;
    if (['1', '2', '3'].includes(e.key)) {
      const k = Number(e.key) - 1;
      if (tray[k] && !mode) {
        selectedTray = selectedTray === k ? -1 : k;
        renderHud();
        requestDraw();
      }
    } else if (e.key === 'Escape') {
      selectedTray = -1;
      mode = null;
      moveFrom = -1;
      renderHud();
      requestDraw();
    }
  });

  /* =========================================================
     10. 타이머
  ========================================================= */
  let timer = null;
  function fmtTime(s) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function startTimer() {
    stopTimer();
    $('hud-time').textContent = fmtTime(elapsed);
    timer = setInterval(() => {
      if (finished || modalOpen() || document.hidden) return;
      elapsed++;
      $('hud-time').textContent = fmtTime(elapsed);
      if (elapsed % 15 === 0) saveCurrent();
    }, 1000);
  }
  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stage && !finished && !busy) saveCurrent();
  });

  /* =========================================================
     11. 성공 / 판이 꽉 참
  ========================================================= */
  function starsFor(u) {
    return u === 0 ? 3 : u <= 2 ? 2 : 1;
  }

  function win() {
    finished = true;
    stopTimer();
    mode = null;
    selectedTray = -1;
    const stars = starsFor(used);
    const prev = record(stage.id);
    save.stages[stage.id] = {
      cleared: true,
      bestStars: Math.max(stars, (prev && prev.bestStars) || 0),
      bestTime: prev && prev.bestTime ? Math.min(prev.bestTime, elapsed) : elapsed
    };
    save.current = null;

    // 보상 (처음 깰 때만, 다시 하기로는 받지 않음)
    // - 쉬움·보통(1~20판): 깬 스테이지가 10개가 될 때마다 아이템 1개
    // - 어려움부터(21판~): 아이템을 하나도 쓰지 않고(실수 없이) 깨면 아이템 1개
    const gained = [];
    const reasons = [];
    const firstClear = !(prev && prev.cleared);
    if (firstClear) {
      if (stage.diff < HARD_DIFF) {
        const n = totals().cleared;
        if (n > 0 && n % 10 === 0) {
          gained.push(...grantRandomItems(1));
          reasons.push(T`${n}판 클리어 보상 +1`);
        }
      } else if (used === 0) {
        gained.push(...grantRandomItems(1));
        reasons.push(T('실수 없이 클리어 +1'));
      }
    }
    persist();
    renderHud();

    $('clear-pill').textContent = stage.boss ? 'BOSS CLEAR!' : 'STAGE CLEAR!';
    $('clear-pill').className = `modal-pill ${stage.boss ? 'boss' : 'clear'}`;
    $('clear-stars').innerHTML = [1, 2, 3]
      .map(n => {
        const sz = n === 2 ? 42 : 34;
        return `<svg width="${sz}" height="${sz}"${n === 2 ? ' class="mid"' : ''} fill="${n <= stars ? '#f4c430' : '#343952'}"><use href="#ico-star" /></svg>`;
      })
      .join('');
    $('clear-placed').textContent = T`${placed}개`;
    $('clear-items').textContent = T`${used}회`;
    $('clear-time').textContent = fmtTime(elapsed);
    $('clear-desc').textContent =
      stars === 3 ? T`아이템 없이 타일 ${stage.target}장을 터뜨렸어요` : T`목표 ${stage.target}장 달성 · 아이템을 안 쓰면 별 3개예요`;
    const rw = $('clear-reward');
    if (gained.length) {
      rw.style.display = '';
      rw.innerHTML = `<div class="reward-banner">${reasons.join(' · ')}</div>` + itemPillsHtml(gained);
    } else {
      rw.style.display = 'none';
      rw.innerHTML = '';
    }
    const next = nextStageIdx();
    $('btn-clear-next').style.display = next >= 0 ? '' : 'none';
    setTimeout(() => $('modal-clear').classList.add('open'), 500);
  }

  function nextStageIdx() {
    return stageIdx + 1 < STAGES.length ? stageIdx + 1 : -1;
  }

  function openFullModal() {
    if (finished || E.emptyCount(stacks)) return;
    const h = save.items.hammer || 0;
    $('full-desc').innerHTML =
      T`터뜨린 타일 ${cleared} / ${stage.target}장 · 더 놓을 빈 칸이 없어요<br />` +
      (h > 0 ? T`망치(${h}개)로 더미 하나를 없애면 이어서 할 수 있어요` : T('망치 아이템이 없어서 이 판은 여기까지예요'));
    $('btn-full-hammer').style.display = h > 0 ? '' : 'none';
    $('btn-full-hammer').textContent = T`망치로 한 칸 비우기 (${h}개)`;
    $('modal-full').classList.add('open');
  }

  $('btn-full-hammer').addEventListener('click', () => {
    $('modal-full').classList.remove('open');
    mode = 'hammer';
    renderHud();
    requestDraw();
  });
  $('btn-full-retry').addEventListener('click', () => startStage(stageIdx));
  $('btn-full-list').addEventListener('click', () => {
    $('modal-full').classList.remove('open');
    saveCurrent();
    showScreen('levels');
  });

  $('btn-clear-next').addEventListener('click', () => {
    const n = nextStageIdx();
    $('modal-clear').classList.remove('open');
    if (n >= 0) tryOpenStage(n);
  });
  $('btn-clear-retry').addEventListener('click', () => startStage(stageIdx));
  $('btn-clear-list').addEventListener('click', () => {
    $('modal-clear').classList.remove('open');
    showScreen('levels');
  });

  $('btn-restart').addEventListener('click', () => {
    if (busy) return;
    if (finished) return startStage(stageIdx);
    $('modal-restart').classList.add('open');
  });
  $('btn-restart-ok').addEventListener('click', () => startStage(stageIdx));
  $('btn-restart-cancel').addEventListener('click', () => $('modal-restart').classList.remove('open'));

  /* ---------- 하루 첫 접속 선물 ---------- */
  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function checkDailyBonus() {
    const today = todayStr();
    if (save.bonusDate >= today || modalOpen()) return;
    save.bonusDate = today;
    const gained = grantRandomItems(1);
    persist();
    $('reward-pill').textContent = 'DAILY BONUS';
    $('reward-title').textContent = T('오늘 첫 방문 선물!');
    $('reward-desc').textContent = T('매일 처음 오면 아이템 1개를 드려요.');
    $('reward-items').innerHTML = itemPillsHtml(gained);
    $('modal-reward').classList.add('open');
  }
  $('btn-reward-ok').addEventListener('click', () => $('modal-reward').classList.remove('open'));

  /* =========================================================
     12. 시작 화면 버튼 · 엠블럼
  ========================================================= */
  $('btn-start-play').addEventListener('click', () => {
    const cur = save.current ? STAGES.findIndex(s => s.id === save.current.id) : -1;
    if (cur >= 0 && isUnlocked(cur)) return startStage(cur, true);
    const n = firstOpenIdx();
    if (n >= 0) return startStage(n);
    if (authActive() && !loggedIn()) return openAccountModal('locked');
    showScreen('levels');
  });
  $('btn-start-levels').addEventListener('click', () => showScreen('levels'));
  $('btn-levels-back').addEventListener('click', () => showScreen('start'));
  $('btn-game-levels').addEventListener('click', () => {
    if (!busy) saveCurrent();
    showScreen('levels');
  });

  // 시작 화면 그림: 작은 육각 판에 색 더미 몇 개
  function drawEmblem() {
    const cv = $('emblem-canvas');
    const box = cv.parentElement;
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const r = w / 7.2;
    const cells = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
    const piles = [[3, 3, 3, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 3, 3], [0, 0, 4, 4, 4, 4], [], [5, 5, 5, 1, 1, 1, 1], [4, 4, 2, 2, 2]];
    const cx = w / 2;
    const cy = h / 2 + r * 0.55;
    const pos = cells.map(([q, rr]) => [cx + r * SQ3 * (q + rr / 2), cy + r * 1.5 * rr * SQUASH]);
    const order = pos.map((p, i) => i).sort((a, b) => pos[a][1] - pos[b][1] || pos[a][0] - pos[b][0]);
    order.forEach(i => drawBoardCell(c, pos[i][0], pos[i][1], r, null));
    order.forEach(i => drawStack(c, piles[i], pos[i][0], pos[i][1], r, {}));
  }

  /* =========================================================
     13. 로그인 / 회원가입 / 계정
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
      $('account-desc').textContent = T`헥사 완료 ${t.cleared} / ${t.total} · ★ ${t.stars}`;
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
        T('구글 계정으로 로그인하면 모든 스테이지가 열리고<br />깬 곳까지 저장돼서 다음에 이어서 할 수 있어요.');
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
        const guest = normalizeSave(readLocal(STORAGE_KEY));
        let cloud = null;
        try {
          cloud = await Auth.loadGame(GAME_ID);
        } catch (err) {
          console.error('[load]', err);
        }
        if (seq !== authSeq) return;
        currentUid = uid;
        if (cloud && cloud.current) cloud.current = unpackCurrent(cloud.current);
        const cached = readLocal(localKey());
        let merged = mergeSaves(cloud || cached || { items: guest.items }, guest);
        if (cloud && cached) merged = mergeSaves(merged, cached);
        save = merged;
        persist();
      } else {
        currentUid = null;
        save = normalizeSave(readLocal(localKey()));
      }
      if (screens.game.classList.contains('active') && (needsLogin(stageIdx) || !busy)) {
        if (needsLogin(stageIdx)) showScreen('levels');
        else renderHud();
      }
    }
    if (screens.start.classList.contains('active')) renderStart();
    if (screens.levels.classList.contains('active')) renderLevels();
    renderAccountUi();
    if (modalAccount.classList.contains('open') && uid) openAccountModal();
    if (st.ready && !(uid && st.needsSignup)) checkDailyBonus();
  }

  // 자동 테스트용 읽기 전용 정보 (게임에는 영향 없음)
  window.HoneycombDebug = {
    state: () => ({ stacks: stacks.map(s => s.slice()), tray: tray.map(t => (t ? t.slice() : null)), cleared, busy, finished, mode }),
    centers: () => centers.map(c => c.slice()),
    slots: () => slots.map(c => c.slice()),
    R: () => R
  };

  /* =========================================================
     14. 시작
  ========================================================= */
  // 주소에 ?stage=번호 가 있으면 그 스테이지로 바로 (예: honeycomb.html?stage=5)
  renderStart();
  if (Auth) Auth.onChange(onAuthState);
  else checkDailyBonus();
  const q = new URLSearchParams(location.search).get('stage');
  if (q) {
    const idx = STAGES.findIndex(s => String(s.id) === q);
    if (idx >= 0 && isUnlocked(idx)) startStage(idx, true);
  }
  // 글꼴이 늦게 오면 엠블럼 숫자를 다시 그림
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawEmblem);
})();
