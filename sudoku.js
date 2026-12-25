/* =========================================================
   스도쿠 — 게임 로직 (sudoku.js)
   - 스테이지 데이터: sudoku-stages.js (SUDOKU_STAGES)
   - 진행 저장: localStorage + 로그인하면 Firestore users/{uid}/games/sudoku
       { stages: { 스테이지id: { cleared, bestStars, bestTime } },
         current: { id, values, notes, mistakes, hints, time } }  ← 풀던 판 이어하기
   - 로그인 기능이 켜져 있으면 게스트는 1스테이지만 할 수 있어요.
========================================================= */
(function () {
  'use strict';

  const STAGES = window.SUDOKU_STAGES || [];
  const DIFFS = (window.SUDOKU_DIFFICULTIES || ['쉬움', '보통', '어려움', '전문가']).map(d => T(d));
  const GAME_ID = 'sudoku'; // games.js 의 id 와 같게
  const STORAGE_KEY = 'puzzlinn_sudoku_save_v1'; // games.js 의 storageKey 와 같게
  const GUEST_STAGE_LIMIT = 1;
  const MAX_MISTAKES = 5;
  const MAX_HINTS = 3;
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const Auth = window.PuzzlinnAuth || null;

  const $ = id => document.getElementById(id);

  /* =========================================================
     1. 저장
  ========================================================= */
  function normalizeSave(raw) {
    const out = { stages: {}, current: null };
    if (raw && typeof raw === 'object') {
      if (raw.stages && typeof raw.stages === 'object') out.stages = raw.stages;
      if (validCurrent(raw.current)) out.current = raw.current;
    }
    return out;
  }

  function validCurrent(c) {
    return !!(
      c &&
      typeof c === 'object' &&
      STAGES.some(s => s.id === c.id) &&
      typeof c.values === 'string' &&
      c.values.length === 81 &&
      Array.isArray(c.notes) &&
      c.notes.length === 81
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

  function persist() {
    try {
      localStorage.setItem(localKey(), JSON.stringify(save));
    } catch (_) {}
    if (currentUid && Auth) {
      Auth.saveGame(GAME_ID, { stages: save.stages, current: save.current });
    }
  }

  /* 게스트 기록과 계정 기록을 합칩니다 (더 좋은 기록을 남김) */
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

  /* =========================================================
     2. 잠금 규칙
     - 난이도마다 첫 판은 열려 있고, 그 다음 판은 앞 판을 깨면 열려요.
     - 로그인 기능이 켜져 있고 로그인 전이면 1스테이지만.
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
    if (adminUnlockAll()) return true;
    // 같은 난이도 안에서 바로 앞 판을 깨면 열림 (매주 추가된 판은 파일 끝에 붙지만 자기 난이도 줄의 다음 판으로 이어져요)
    const s = STAGES[idx];
    let j = idx - 1;
    while (j >= 0 && STAGES[j].diff !== s.diff) j--;
    if (j < 0) return true;
    const r = record(STAGES[j].id);
    return !!(r && r.cleared);
  }

  /* =========================================================
     3. 화면 전환 / 토스트
  ========================================================= */
  const screens = { start: $('sd-start'), levels: $('sd-levels'), game: $('sd-game') };
  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    if (name === 'start') renderStart();
    if (name === 'levels') renderLevels();
    if (name === 'game') fitBoard();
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
    const cur = save.current && STAGES.findIndex(s => s.id === save.current.id);
    $('btn-start-play').textContent =
      cur != null && cur >= 0 && isUnlocked(cur) ? T`스테이지 ${STAGES[cur].id} 이어하기` : t.cleared ? T('다음 스테이지 풀기') : T('시작하기');
    renderAccountUi();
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
        `<div class="sd-level-section"><div class="section-header"><span class="section-title">` +
        `<span class="diff-badge diff-${d}">${label}</span></span><span class="section-sub">${done} / ${list.length}</span></div>` +
        `<div class="sd-level-grid">`;
      list.forEach(([s, i]) => {
        const r = record(s.id);
        const open = isUnlocked(i);
        let cls = 'sd-level';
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
        html += `<button type="button" class="${cls}" data-idx="${i}" aria-label="${T`스테이지 ${s.id}`} ${DIFFS[s.diff]}${open ? '' : ' ' + T('잠김')}">${inner}</button>`;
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
      toast(T('앞 스테이지를 먼저 풀어 주세요'));
      return;
    }
    // 풀던 판이면 이어서
    startStage(idx, !!(save.current && save.current.id === STAGES[idx].id));
  }

  /* =========================================================
     5. 게임 상태
  ========================================================= */
  let stageIdx = 0;
  let stage = null;
  let given = []; // bool[81]
  let values = []; // number[81], 0 = 빈칸
  let notes = []; // bitmask[81], 1<<d
  let mistakes = 0;
  let hintsUsed = 0;
  let hinted = new Set();
  let elapsed = 0;
  let selected = -1;
  let memoMode = false;
  let undoStack = [];
  let finished = false;

  const rowOf = i => Math.floor(i / 9);
  const colOf = i => i % 9;
  const boxOf = i => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
  const PEERS = [];
  for (let i = 0; i < 81; i++) {
    const p = [];
    for (let j = 0; j < 81; j++) {
      if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) p.push(j);
    }
    PEERS.push(p);
  }

  function solutionAt(i) {
    return Number(stage.solution[i]);
  }
  function isWrong(i) {
    return !given[i] && values[i] !== 0 && values[i] !== solutionAt(i);
  }

  function startStage(idx, resume) {
    stageIdx = idx;
    stage = STAGES[idx];
    given = Array.from(stage.puzzle, ch => ch !== '0');
    const cur = resume && save.current && save.current.id === stage.id ? save.current : null;
    if (cur) {
      values = Array.from(cur.values, Number);
      notes = cur.notes.map(n => Number(n) || 0);
      mistakes = Math.min(Number(cur.mistakes) || 0, MAX_MISTAKES - 1);
      hintsUsed = Number(cur.hints) || 0;
      hinted = new Set(Array.isArray(cur.hinted) ? cur.hinted : []);
      elapsed = Number(cur.time) || 0;
      // 고정 숫자는 언제나 문제 그대로
      for (let i = 0; i < 81; i++) if (given[i]) values[i] = Number(stage.puzzle[i]);
    } else {
      values = Array.from(stage.puzzle, Number);
      notes = new Array(81).fill(0);
      mistakes = 0;
      hintsUsed = 0;
      hinted = new Set();
      elapsed = 0;
    }
    undoStack = [];
    finished = false;
    memoMode = false;
    selected = values.findIndex(v => v === 0);
    $('game-title').textContent = String(stage.id).padStart(2, '0');
    const badge = $('game-diff');
    badge.textContent = DIFFS[stage.diff];
    badge.className = `diff-badge diff-${stage.diff}`;
    closeModals();
    buildBoard();
    showScreen('game');
    renderAll();
    saveCurrent();
    startTimer();
  }

  function saveCurrent() {
    if (!stage || finished) return;
    save.current = {
      id: stage.id,
      values: values.join(''),
      notes: notes.slice(),
      mistakes,
      hints: hintsUsed,
      hinted: Array.from(hinted),
      time: elapsed
    };
    persist();
  }

  /* =========================================================
     6. 판 그리기
  ========================================================= */
  const boardEl = $('board');
  const cells = [];

  function buildBoard() {
    if (cells.length) return;
    for (let i = 0; i < 81; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sd-cell';
      const r = rowOf(i);
      const c = colOf(i);
      if (c % 3 === 2) b.classList.add(c === 8 ? 'last-c' : 'bx-r');
      if (r % 3 === 2) b.classList.add(r === 8 ? 'last-r' : 'bx-b');
      b.dataset.i = i;
      b.setAttribute('role', 'gridcell');
      boardEl.appendChild(b);
      cells.push(b);
    }
  }

  function noteHtml(mask, focus) {
    let h = '<span class="sd-notes">';
    for (let d = 1; d <= 9; d++) {
      const on = mask & (1 << d);
      h += `<i${on && d === focus ? ' class="on-same"' : ''}>${on ? d : ''}</i>`;
    }
    return h + '</span>';
  }

  const DEFAULT_SUB = T('칸을 누르고 아래 숫자를 골라 채우세요');
  function renderBoard() {
    const selVal = selected >= 0 ? values[selected] : 0;
    const subEl = $('game-sub');
    const memoSel = selected >= 0 && !values[selected] && notes[selected];
    const sub = memoSel ? T('메모 숫자를 한 번 더 누르면 그 숫자로 확정돼요') : DEFAULT_SUB;
    if (subEl.textContent !== sub) subEl.textContent = sub;
    for (let i = 0; i < 81; i++) {
      const el = cells[i];
      const v = values[i];
      const isPeer =
        selected >= 0 && i !== selected && (rowOf(i) === rowOf(selected) || colOf(i) === colOf(selected) || boxOf(i) === boxOf(selected));
      el.classList.toggle('given', given[i]);
      el.classList.toggle('sel', i === selected);
      el.classList.toggle('peer', isPeer);
      el.classList.toggle('same', !!selVal && v === selVal && i !== selected);
      el.classList.toggle('wrong', isWrong(i));
      el.classList.toggle('hinted', hinted.has(i) && !given[i]);
      if (v) {
        if (el.textContent !== String(v) || el.firstElementChild) el.textContent = String(v);
      } else if (notes[i]) {
        el.innerHTML = noteHtml(notes[i], selVal);
      } else if (el.textContent || el.firstElementChild) {
        el.textContent = '';
      }
      const rc = T`${rowOf(i) + 1}행 ${colOf(i) + 1}열`;
      el.setAttribute('aria-label', v ? `${rc} ${v}${given[i] ? T(' (고정)') : ''}` : T`${rc} 빈칸`);
    }
  }

  function renderPad() {
    const count = new Array(10).fill(0);
    for (let i = 0; i < 81; i++) if (values[i] && values[i] === solutionAt(i)) count[values[i]]++;
    const pad = $('numpad');
    if (!pad.children.length) {
      let h = '';
      for (let d = 1; d <= 9; d++) h += `<button type="button" class="sd-num" data-d="${d}"><b>${d}</b><small></small></button>`;
      pad.innerHTML = h;
    }
    for (let d = 1; d <= 9; d++) {
      const b = pad.children[d - 1];
      const left = 9 - count[d];
      b.classList.toggle('done', left <= 0);
      b.querySelector('small').textContent = left > 0 ? left : '';
      b.setAttribute('aria-label', T`${d} 넣기 (남은 ${left}개)`);
    }
    pad.classList.toggle('memo-on', memoMode);
  }

  function renderHud() {
    const pips = $('hud-pips').children;
    for (let k = 0; k < pips.length; k++) pips[k].classList.toggle('hit', k < mistakes);
    $('hud-mistakes').textContent = `${mistakes}/${MAX_MISTAKES}`;
    $('hud-time').textContent = fmtTime(elapsed);
    const memo = $('tool-memo');
    memo.setAttribute('aria-pressed', String(memoMode));
    $('memo-flag').textContent = memoMode ? 'ON' : 'OFF';
    $('numpad').classList.toggle('memo-on', memoMode);
    const left = MAX_HINTS - hintsUsed;
    $('hint-count').textContent = left;
    $('tool-hint').disabled = left <= 0;
    $('tool-undo').disabled = undoStack.length === 0;
  }

  function renderAll() {
    renderBoard();
    renderPad();
    renderHud();
  }

  /* 판 크기: 남은 공간에서 가장 큰 정사각형 */
  const wrap = $('board-wrap');
  function fitBoard() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    const size = Math.floor(Math.min(w, h, 720));
    boardEl.style.setProperty('--size', `${size}px`);
  }
  if (window.ResizeObserver) new ResizeObserver(fitBoard).observe(wrap);
  window.addEventListener('resize', fitBoard);

  /* =========================================================
     7. 입력
  ========================================================= */
  function snapshot(idxs) {
    return idxs.map(i => [i, values[i], notes[i]]);
  }

  function select(i) {
    selected = i;
    renderBoard();
  }

  function inputDigit(d, asAnswer) {
    if (finished || selected < 0 || given[selected]) return;
    const i = selected;
    if (memoMode && !asAnswer) {
      if (values[i]) return;
      undoStack.push(snapshot([i]));
      notes[i] ^= 1 << d;
      afterChange();
      return;
    }
    if (values[i] === d) return;
    if (values[i] && !isWrong(i)) return; // 이미 맞힌 칸은 그대로
    const touched = [i].concat(PEERS[i].filter(p => notes[p] & (1 << d)));
    undoStack.push(snapshot(touched));
    values[i] = d;
    notes[i] = 0;
    const el = cells[i];
    if (d === solutionAt(i)) {
      PEERS[i].forEach(p => (notes[p] &= ~(1 << d)));
      restartAnim(el, 'pop');
      flashUnits(i);
    } else {
      mistakes++;
      restartAnim(el, 'shake');
      if (mistakes >= MAX_MISTAKES) {
        afterChange();
        fail();
        return;
      }
    }
    afterChange();
    checkClear();
  }

  function erase() {
    if (finished || selected < 0 || given[selected]) return;
    const i = selected;
    if (values[i] && !isWrong(i)) {
      toast(T('맞힌 숫자는 지울 수 없어요'));
      return;
    }
    if (!values[i] && !notes[i]) return;
    undoStack.push(snapshot([i]));
    values[i] = 0;
    notes[i] = 0;
    afterChange();
  }

  function undo() {
    if (finished || !undoStack.length) return;
    const snap = undoStack.pop();
    snap.forEach(([i, v, n]) => {
      values[i] = v;
      notes[i] = n;
    });
    selected = snap[0][0];
    afterChange();
  }

  function hint() {
    if (finished || hintsUsed >= MAX_HINTS) return;
    let i = selected;
    if (i < 0 || given[i] || (values[i] && !isWrong(i))) {
      const empty = [];
      for (let k = 0; k < 81; k++) if (!given[k] && (values[k] === 0 || isWrong(k))) empty.push(k);
      if (!empty.length) return;
      // 후보가 가장 적은 칸(가장 막히기 쉬운 칸)을 알려 줌
      empty.sort((a, b) => candidateCount(a) - candidateCount(b));
      i = empty[0];
    }
    const d = solutionAt(i);
    undoStack = []; // 힌트로 채운 칸은 되돌리지 않음
    values[i] = d;
    notes[i] = 0;
    PEERS[i].forEach(p => (notes[p] &= ~(1 << d)));
    hintsUsed++;
    hinted.add(i);
    selected = i;
    restartAnim(cells[i], 'pop');
    flashUnits(i);
    afterChange();
    checkClear();
  }

  function candidateCount(i) {
    let used = 0;
    PEERS[i].forEach(p => {
      if (values[p] && values[p] === solutionAt(p)) used |= 1 << values[p];
    });
    let n = 0;
    for (let d = 1; d <= 9; d++) if (!(used & (1 << d))) n++;
    return n;
  }

  function afterChange() {
    renderAll();
    saveCurrent();
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* 가로줄 · 세로줄 · 3×3 칸 하나를 다 맞히면 반짝 */
  function flashUnits(i) {
    const units = [
      k => rowOf(k) === rowOf(i),
      k => colOf(k) === colOf(i),
      k => boxOf(k) === boxOf(i)
    ];
    units.forEach(inUnit => {
      const idxs = [];
      for (let k = 0; k < 81; k++) if (inUnit(k)) idxs.push(k);
      if (idxs.every(k => values[k] === solutionAt(k))) {
        idxs.forEach((k, n) => setTimeout(() => restartAnim(cells[k], 'flash'), n * 30));
      }
    });
  }

  /* 메모 확정: 메모가 있는 칸을 선택한 뒤 한 번 더 누르면
     누른 자리의 메모 숫자(메모가 하나뿐이면 그 숫자)를 정답으로 넣어요. */
  function noteDigits(i) {
    const out = [];
    for (let d = 1; d <= 9; d++) if (notes[i] & (1 << d)) out.push(d);
    return out;
  }

  function confirmNote(i, d) {
    if (!d) return;
    selected = i;
    inputDigit(d, true);
  }

  boardEl.addEventListener('click', e => {
    const b = e.target.closest('.sd-cell');
    if (!b) return;
    const i = Number(b.dataset.i);
    if (i === selected && !values[i] && notes[i] && !finished) {
      const list = noteDigits(i);
      const r = b.getBoundingClientRect();
      const col = Math.min(2, Math.floor(((e.clientX - r.left) / r.width) * 3));
      const row = Math.min(2, Math.floor(((e.clientY - r.top) / r.height) * 3));
      const tapped = row * 3 + col + 1;
      if (e.detail !== 0 && list.includes(tapped)) return confirmNote(i, tapped);
      if (list.length === 1) return confirmNote(i, list[0]);
      toast(T('확정할 메모 숫자를 눌러 주세요'));
      return;
    }
    select(i);
  });

  $('numpad').addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (b && !b.classList.contains('done')) inputDigit(Number(b.dataset.d));
  });

  $('tool-undo').addEventListener('click', undo);
  $('tool-erase').addEventListener('click', erase);
  $('tool-hint').addEventListener('click', hint);
  $('tool-memo').addEventListener('click', () => {
    memoMode = !memoMode;
    renderHud();
  });

  document.addEventListener('keydown', e => {
    if (!screens.game.classList.contains('active') || modalOpen()) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key;
    if (/^[1-9]$/.test(k)) {
      inputDigit(Number(k));
      e.preventDefault();
    } else if (k === 'Backspace' || k === 'Delete' || k === '0') {
      erase();
      e.preventDefault();
    } else if (k === 'Enter') {
      if (selected >= 0 && !values[selected] && notes[selected]) {
        const list = noteDigits(selected);
        if (list.length === 1) confirmNote(selected, list[0]);
        else toast(T('메모가 하나만 남았을 때 Enter로 확정돼요'));
        e.preventDefault();
      }
    } else if (k === 'n' || k === 'N' || k === 'ㅜ') {
      memoMode = !memoMode;
      renderHud();
    } else if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) {
      undo();
      e.preventDefault();
    } else if (k.startsWith('Arrow')) {
      const s = selected < 0 ? 0 : selected;
      let r = rowOf(s);
      let c = colOf(s);
      if (k === 'ArrowUp') r = (r + 8) % 9;
      if (k === 'ArrowDown') r = (r + 1) % 9;
      if (k === 'ArrowLeft') c = (c + 8) % 9;
      if (k === 'ArrowRight') c = (c + 1) % 9;
      select(r * 9 + c);
      e.preventDefault();
    }
  });

  /* =========================================================
     8. 시간
  ========================================================= */
  let timer = null;
  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  }
  function startTimer() {
    stopTimer();
    timer = setInterval(() => {
      if (finished || document.hidden || modalOpen() || !screens.game.classList.contains('active')) return;
      elapsed++;
      $('hud-time').textContent = fmtTime(elapsed);
      if (elapsed % 10 === 0) saveCurrent();
    }, 1000);
  }
  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stage && !finished) saveCurrent();
  });

  /* =========================================================
     9. 클리어 / 실패
  ========================================================= */
  function starsFor(m, h) {
    const p = m + h;
    return p === 0 ? 3 : p <= 2 ? 2 : 1;
  }

  function checkClear() {
    for (let i = 0; i < 81; i++) if (values[i] !== solutionAt(i)) return;
    finished = true;
    stopTimer();
    const stars = starsFor(mistakes, hintsUsed);
    const prev = record(stage.id);
    save.stages[stage.id] = {
      cleared: true,
      bestStars: Math.max(stars, (prev && prev.bestStars) || 0),
      bestTime: prev && prev.bestTime ? Math.min(prev.bestTime, elapsed) : elapsed
    };
    save.current = null;
    persist();

    const wrapStars = $('clear-stars');
    wrapStars.innerHTML = [1, 2, 3]
      .map(n => {
        const sz = n === 2 ? 42 : 34;
        return `<svg width="${sz}" height="${sz}"${n === 2 ? ' class="mid"' : ''} fill="${n <= stars ? '#f4c430' : '#343952'}"><use href="#ico-star" /></svg>`;
      })
      .join('');
    $('clear-mistakes').textContent = T`${mistakes}회`;
    $('clear-hints').textContent = T`${hintsUsed}회`;
    $('clear-time').textContent = fmtTime(elapsed);
    $('clear-desc').textContent =
      stars === 3 ? T('실수 없이, 힌트 없이 완벽하게 풀었어요') : T('모든 칸을 바르게 채웠어요 · 실수와 힌트가 적을수록 별이 늘어요');
    const next = nextStageIdx();
    $('btn-clear-next').style.display = next >= 0 ? '' : 'none';
    setTimeout(() => $('modal-clear').classList.add('open'), 550);
  }

  function nextStageIdx() {
    // 같은 난이도의 다음 판을 먼저, 없으면 뒤쪽의 아직 못 깬 판
    const d = STAGES[stageIdx] ? STAGES[stageIdx].diff : -1;
    for (let i = stageIdx + 1; i < STAGES.length; i++) {
      const r = record(STAGES[i].id);
      if (STAGES[i].diff === d && !(r && r.cleared)) return i;
    }
    for (let i = stageIdx + 1; i < STAGES.length; i++) {
      const r = record(STAGES[i].id);
      if (!(r && r.cleared)) return i;
    }
    return -1;
  }

  function fail() {
    finished = true;
    stopTimer();
    save.current = null;
    persist();
    setTimeout(() => $('modal-fail').classList.add('open'), 400);
  }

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
  $('btn-fail-retry').addEventListener('click', () => startStage(stageIdx));
  $('btn-fail-list').addEventListener('click', () => {
    $('modal-fail').classList.remove('open');
    showScreen('levels');
  });

  $('btn-restart').addEventListener('click', () => {
    if (finished) return startStage(stageIdx);
    $('modal-restart').classList.add('open');
  });
  $('btn-restart-ok').addEventListener('click', () => startStage(stageIdx));
  $('btn-restart-cancel').addEventListener('click', () => $('modal-restart').classList.remove('open'));

  /* =========================================================
     10. 시작 화면 버튼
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
    saveCurrent();
    showScreen('levels');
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
      $('account-desc').textContent = T`스도쿠 완성 ${t.cleared} / ${t.total} · ★ ${t.stars}`;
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
        const guest = normalizeSave(readLocal(STORAGE_KEY));
        let cloud = null;
        try {
          cloud = await Auth.loadGame(GAME_ID);
        } catch (err) {
          console.error('[load]', err);
        }
        if (seq !== authSeq) return;
        currentUid = uid;
        const cached = readLocal(localKey());
        let merged = mergeSaves(cloud || cached || {}, guest);
        if (cloud && cached) merged = mergeSaves(merged, cached);
        save = merged;
        persist();
      } else {
        currentUid = null;
        save = normalizeSave(readLocal(localKey()));
      }
      if (screens.game.classList.contains('active') && needsLogin(stageIdx)) showScreen('levels');
    }
    if (screens.start.classList.contains('active')) renderStart();
    if (screens.levels.classList.contains('active')) renderLevels();
    renderAccountUi();
    if (modalAccount.classList.contains('open') && uid) openAccountModal();
  }

  /* =========================================================
     12. 시작
  ========================================================= */
  // 주소에 ?stage=번호 가 있으면 그 스테이지로 바로 (예: sudoku.html?stage=5)
  renderStart();
  if (Auth) Auth.onChange(onAuthState);
  const q = new URLSearchParams(location.search).get('stage');
  if (q) {
    const idx = STAGES.findIndex(s => String(s.id) === q);
    if (idx >= 0 && isUnlocked(idx)) startStage(idx, true);
  }
})();
