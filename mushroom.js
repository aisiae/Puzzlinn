/* =========================================================
   버섯 숲 — 게임 화면과 진행 (mushroom.js)
   - 규칙: n×n 판, 색 구역 n개. 가로줄·세로줄·색 구역마다 버섯이 딱 1개.
           버섯끼리는 대각선을 포함해 맞닿지 않아요.
           바위 칸에는 버섯이 없고, 바위에 적힌 숫자는 바위 주변 8칸(대각선 포함)에 있는 버섯 수예요.
   - 스테이지: mushroom-stages.js (MUSHROOM_STAGES) ← tools/gen_mushroom.py 로 생성 (해답은 하나뿐)
   - 조작: 칸을 한 번 누르면 ✕, 한 번 더 누르면 버섯. 끌면 ✕ 여러 개.
           버섯이 없는 칸에 심으면 실수 (5번이면 끝)
   - 아이템: 돋보기(칸 하나 살펴보기), 반딧불(줄 하나의 빈 칸 모두 ✕), 삽(버섯 하나 캐기)
     받는 법 (Jiyoung 요청으로 줄임): 쉬움·보통은 10판째(보스 판)를 처음 깨면 +1,
     어려움부터는 한 번도 틀리지 않고 처음 깨면 +1, 매일 첫 방문 +1
   - 1스테이지는 규칙 튜토리얼, 2스테이지는 아이템 튜토리얼 (처음 깰 때까지)
   - 10판을 깰 때마다 버섯 도감 카드 1장
   - 진행 저장: localStorage + 로그인하면 Firestore users/{uid}/games/mushroom
       { stages: { 스테이지id: { cleared, bestStars, bestTime } },
         items: { glass, firefly, shovel }, cards: [카드id…], bonusDate, seenRock (2 = 바위 숫자 규칙 안내를 봄),
         current: { id, marks, mistakes, used, time } }   ← marks 는 칸마다 한 글자 (. x m s w)
========================================================= */
(function () {
  'use strict';

  const STAGES = window.MUSHROOM_STAGES || [];
  const DIFFS = (window.MUSHROOM_DIFFICULTIES || ['쉬움', '보통', '어려움', '전문가', '마스터']).map(d => T(d));
  const GAME_ID = 'mushroom'; // games.js 의 id 와 같게
  const STORAGE_KEY = 'puzzlinn_mushroom_save_v1'; // games.js 의 storageKey 와 같게
  const GUEST_STAGE_LIMIT = 1;
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const MAX_MISTAKES = 5;
  const START_ITEMS = { glass: 2, firefly: 2, shovel: 1 };
  // 이 난이도(어려움)부터는 실수 없이 깬 판마다 아이템 1개, 그 전에는 10판마다 1개
  const HARD_REWARD_DIFF = 2;
  // 바위 규칙 버전 (2 = 바위 숫자: 주변 8칸의 버섯 수)
  const ROCK_RULE_VER = 2;
  const ITEM_META = {
    glass: { name: T('돋보기'), icon: '#item-glass' },
    firefly: { name: T('반딧불'), icon: '#item-firefly' },
    shovel: { name: T('삽'), icon: '#item-shovel' }
  };
  const ITEM_KEYS = Object.keys(ITEM_META);
  const Auth = window.PuzzlinnAuth || null;

  // 색 구역 팔레트 (시안 B 무광 채색 나무 블록 어스 톤)
  const REGION_COLORS = [
    { bg: '#7ea463', name: T('초록') },
    { bg: '#d7a652', name: T('황토') },
    { bg: '#c9697b', name: T('산딸기') },
    { bg: '#d58756', name: T('주황') },
    { bg: '#6996b0', name: T('하늘') },
    { bg: '#a081b5', name: T('보라') },
    { bg: '#d4bc96', name: T('모래') },
    { bg: '#5ba08f', name: T('청록') },
    { bg: '#c6665c', name: T('다홍') },
    { bg: '#8b9659', name: T('올리브') }
  ];

  // 난이도별 숲 챕터 이름 (스테이지 목록에 표시) · 판 크기는 섞여 나오므로 범위는 데이터에서 계산
  const CHAPTER_NAMES = [
    T('햇살 숲 입구'),
    T('이끼 오솔길'),
    T('고목의 그늘'),
    T('안개 낀 계곡'),
    T('전설의 버섯 숲')
  ];
  function chapterSub(d) {
    const ns = STAGES.filter(s => s.diff === d).map(s => s.n);
    if (!ns.length) return CHAPTER_NAMES[d] || '';
    const lo = Math.min(...ns), hi = Math.max(...ns);
    const [name, ...rest] = (CHAPTER_NAMES[d] || '').split(' · ');
    return [name, lo === hi ? `${lo}×${lo}` : `${lo}×${lo}~${hi}×${hi}`, ...rest].filter(Boolean).join(' · ');
  }

  // 버섯 도감 카드 (10판마다 1장)
  const CARDS = [
    { id: 'baby', need: 10, name: T('아기 송이'), desc: T('숲에서 가장 먼저 만나는 수줍은 버섯. 비 온 다음 날 아침에 쏙 올라와요.'), cap: '#c98b55', capHi: '#e6b07c', spot: '#f3dcc0', stem: '#f6ead3' },
    { id: 'dot', need: 20, name: T('점박이 빨강버섯'), desc: T('흰 점이 콕콕 박힌 숲의 마스코트. 예쁘지만 먹으면 안 돼요, 보기만 하세요!'), cap: '#e8434f', capHi: '#ff8a8f', spot: '#fff7ec', stem: '#f6ead3' },
    { id: 'gold', need: 30, name: T('황금 나팔버섯'), desc: T('햇살이 드는 언덕에서 자라는 노란 버섯. 나팔처럼 생긴 갓에 이슬이 고여요.'), cap: '#f2b630', capHi: '#ffe08a', spot: '#fff3c4', stem: '#ffe7a8' },
    { id: 'moon', need: 40, name: T('달빛 이끼버섯'), desc: T('깊은 밤 이끼 위에서 은은하게 파란빛을 내요. 반딧불이 길잡이로 삼는대요.'), cap: '#4f8fe8', capHi: '#9cc6ff', spot: '#d8ecff', stem: '#e4f0ff', glow: '#6fb4ff' },
    { id: 'rainbow', need: 50, name: T('무지개 반딧불버섯'), desc: T('숲을 끝까지 지킨 사람만 만날 수 있는 전설의 버섯. 갓이 일곱 빛깔로 반짝여요.'), cap: 'url(#rbw)', capHi: '#fff', spot: '#ffffff', stem: '#fff6e0', glow: '#ffd36b', rainbow: true }
  ];

  const $ = id => document.getElementById(id);

  /* =========================================================
     1. 저장
  ========================================================= */
  function normalizeSave(raw) {
    const out = { stages: {}, items: Object.assign({}, START_ITEMS), cards: [], bonusDate: '', seenRock: false, current: null };
    if (raw && typeof raw === 'object') {
      if (raw.stages && typeof raw.stages === 'object') out.stages = raw.stages;
      if (raw.items && typeof raw.items === 'object') {
        ITEM_KEYS.forEach(k => {
          const v = Number(raw.items[k]);
          if (Number.isFinite(v) && v >= 0) out.items[k] = Math.floor(v);
        });
      }
      if (Array.isArray(raw.cards)) out.cards = raw.cards.filter(id => CARDS.some(c => c.id === id));
      if (typeof raw.bonusDate === 'string') out.bonusDate = raw.bonusDate;
      // 예전 '바위 옆에 1개' 규칙 안내(true)를 본 사람도 새 숫자 규칙 안내는 한 번 더 보여 줘요
      if (raw.seenRock === ROCK_RULE_VER) out.seenRock = ROCK_RULE_VER;
      if (validCurrent(raw.current)) out.current = raw.current;
    }
    return out;
  }

  function validCurrent(c) {
    if (!c || typeof c !== 'object') return false;
    const st = STAGES.find(s => s.id === c.id);
    return !!(st && typeof c.marks === 'string' && c.marks.length === st.n * st.n && /^[.xmsw]+$/.test(c.marks));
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
      Auth.saveGame(GAME_ID, {
        stages: save.stages,
        items: save.items,
        cards: save.cards,
        bonusDate: save.bonusDate,
        seenRock: save.seenRock,
        current: save.current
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
    add.cards.forEach(id => {
      if (!out.cards.includes(id)) out.cards.push(id);
    });
    if (add.bonusDate > out.bonusDate) out.bonusDate = add.bonusDate;
    if (add.seenRock === ROCK_RULE_VER) out.seenRock = ROCK_RULE_VER;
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

  /* 깬 판 수에 맞춰 도감 카드를 채워요 (새로 받은 카드 목록을 돌려줌) */
  function syncCards() {
    const t = totals();
    const fresh = [];
    CARDS.forEach(c => {
      if (t.cleared >= c.need && !save.cards.includes(c.id)) {
        save.cards.push(c.id);
        fresh.push(c);
      }
    });
    return fresh;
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
     3. 화면 전환 / 토스트 / 모달
  ========================================================= */
  const screens = { start: $('mf-start'), levels: $('mf-levels'), game: $('mf-game') };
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
     4. 그림 (버섯 카드, 작은 판)
  ========================================================= */
  function cardArt(card, locked) {
    const id = 'g' + card.id;
    if (locked) {
      return (
        '<svg viewBox="0 0 120 120" class="mf-card-art">' +
        '<path d="M42 64h36l-4 34a7 7 0 0 1-7 6H53a7 7 0 0 1-7-6z" fill="#2a2e40"/>' +
        '<path d="M14 66c0-28 21-50 46-50s46 22 46 50c0 4-3 6-7 6H21c-4 0-7-2-7-6z" fill="#2a2e40"/>' +
        '<text x="60" y="56" text-anchor="middle" font-size="26" font-weight="900" fill="#4a5070" font-family="Pretendard,sans-serif">?</text></svg>'
      );
    }
    const glow = card.glow
      ? `<circle cx="60" cy="58" r="50" fill="url(#${id}gl)"/>` +
        `<defs><radialGradient id="${id}gl"><stop offset="0" stop-color="${card.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${card.glow}" stop-opacity="0"/></radialGradient></defs>`
      : '';
    const rbw = card.rainbow
      ? '<defs><linearGradient id="rbw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a63"/><stop offset=".2" stop-color="#ffa23a"/>' +
        '<stop offset=".4" stop-color="#ffe04a"/><stop offset=".6" stop-color="#5fd36f"/><stop offset=".8" stop-color="#4f9bff"/><stop offset="1" stop-color="#a86bff"/></linearGradient></defs>'
      : '';
    return (
      `<svg viewBox="0 0 120 120" class="mf-card-art">${rbw}${glow}` +
      '<ellipse cx="60" cy="106" rx="30" ry="6" fill="#000" opacity=".25"/>' +
      `<path d="M42 64h36l-4 34a7 7 0 0 1-7 6H53a7 7 0 0 1-7-6z" fill="${card.stem}" stroke="#3b1f17" stroke-width="3.4" stroke-linejoin="round"/>` +
      '<path d="M50 76q10 4 20 0" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/>' +
      `<path d="M14 66c0-28 21-50 46-50s46 22 46 50c0 4-3 6-7 6H21c-4 0-7-2-7-6z" fill="${card.cap}" stroke="#3b1f17" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M26 46c5-13 17-22 31-23" fill="none" stroke="${card.capHi}" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>` +
      `<g fill="${card.spot}"><circle cx="38" cy="54" r="6.5"/><circle cx="63" cy="38" r="8"/><circle cx="84" cy="56" r="6"/><circle cx="61" cy="59" r="4"/></g>` +
      '<g fill="#3b1f17"><circle cx="52" cy="85" r="2.4"/><circle cx="68" cy="85" r="2.4"/></g>' +
      '<path d="M55 91q5 4 10 0" fill="none" stroke="#3b1f17" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function cardHtml(card, owned, fresh) {
    return (
      `<div class="mf-card${owned ? '' : ' locked'}${fresh ? ' fresh' : ''}">` +
      `<div class="mf-card-pic">${cardArt(card, !owned)}</div>` +
      `<b>${owned ? card.name : '???'}</b>` +
      `<span>${owned ? card.desc : T`${card.need}판을 깨면 만날 수 있어요`}</span></div>`
    );
  }

  // 시작 화면 그림: 1스테이지 판에 버섯을 다 찾은 모습 (원목 블록 스타일)
  function boardSvg(st) {
    const n = st.n;
    const gap = 2.6;
    const cs = (100 - gap * (n + 1)) / n;
    let s = `<svg viewBox="-2 -2 104 104" xmlns="http://www.w3.org/2000/svg">`;
    s += '<rect x="-2" y="-2" width="104" height="104" rx="8" fill="#6c492a"/>';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const g = st.regions[r].charCodeAt(c) - 65;
        const x = gap + c * (cs + gap);
        const y = gap + r * (cs + gap);
        s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="3.2" fill="${REGION_COLORS[g].bg}" stroke="rgba(62,36,14,0.28)" stroke-width="0.7"/>`;
        s += `<rect x="${x + 0.8}" y="${y + 0.8}" width="${cs - 1.6}" height="${cs * 0.28}" rx="2" fill="rgba(255,250,235,0.22)"/>`;
      }
    }
    for (let r = 0; r < n; r++) {
      const c = st.sol[r];
      const x = gap + c * (cs + gap);
      const y = gap + r * (cs + gap);
      s += `<use href="#mush" x="${x + cs * 0.08}" y="${y + cs * 0.06}" width="${cs * 0.84}" height="${cs * 0.84}"/>`;
    }
    return s + '</svg>';
  }

  function regionLinesSvg(st, cs, w, color) {
    const n = st.n;
    const g = (r, c) => st.regions[r].charCodeAt(c);
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (c + 1 < n && g(r, c) !== g(r, c + 1)) d += `M${(c + 1) * cs} ${r * cs}v${cs}`;
        if (r + 1 < n && g(r, c) !== g(r + 1, c)) d += `M${c * cs} ${(r + 1) * cs}h${cs}`;
      }
    }
    d += `M0 0H${n * cs}V${n * cs}H0Z`;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="square"/>`;
  }

  /* =========================================================
     5. 시작 화면 · 스테이지 목록 · 도감
  ========================================================= */
  function renderStart() {
    const t = totals();
    $('start-cleared').textContent = `${t.cleared} / ${t.total}`;
    $('start-stars').textContent = `★ ${t.stars} / ${t.maxStars}`;
    $('start-cards').textContent = `${save.cards.length} / ${CARDS.length}`;
    const cur = save.current ? STAGES.findIndex(s => s.id === save.current.id) : -1;
    $('btn-start-play').textContent =
      cur >= 0 && isUnlocked(cur) ? T`스테이지 ${STAGES[cur].id} 이어하기` : t.cleared ? T('다음 스테이지 하기') : T('시작하기');
    if (STAGES.length && !$('mf-emblem').firstChild) $('mf-emblem').innerHTML = boardSvg(STAGES[0]);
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
        `<div class="mf-level-section"><div class="section-header"><span class="section-title">` +
        `<span class="diff-badge diff-${d}">${label}</span><span class="mf-chapter-sub">${chapterSub(d)}</span></span><span class="section-sub">${done} / ${list.length}</span></div>` +
        `<div class="mf-level-grid">`;
      list.forEach(([s, i]) => {
        const r = record(s.id);
        const open = isUnlocked(i);
        let cls = 'mf-level' + (s.boss ? ' boss' : '');
        let inner;
        const size = `<small>${s.n}×${s.n}${s.rocks.length ? ' · ' + T('바위') : ''}</small>`;
        if (!open) {
          cls += ' locked';
          inner = `<svg><use href="#ico-lock" /></svg><b>${s.id}</b>`;
        } else {
          if (r && r.cleared) cls += ' cleared';
          else if (i === nextIdx) cls += ' next';
          const stars = r && r.cleared ? r.bestStars || 0 : 0;
          inner =
            `<b>${s.id}</b>${size}<span class="mini-stars">` +
            [1, 2, 3].map(n => `<svg fill="${n <= stars ? '#e6a82e' : '#d6c6a7'}"><use href="#ico-star" /></svg>`).join('') +
            '</span>';
        }
        if (curId === s.id && open) inner += `<span class="resume">${T('이어하기')}</span>`;
        if (s.id <= 2 && open && !(r && r.cleared)) inner += `<span class="tut">${s.id === 1 ? T('규칙 배우기') : T('아이템 배우기')}</span>`;
        html += `<button type="button" class="${cls}" data-idx="${i}" aria-label="${T`스테이지 ${s.id}`} ${DIFFS[s.diff]} ${s.n}×${s.n}${s.boss ? ' ' + T('보스') : ''}${open ? '' : ' ' + T('잠김')}">${inner}</button>`;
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

  function openBook(freshIds) {
    const t = totals();
    $('book-desc').textContent = T`10판을 깰 때마다 새 버섯 카드가 모여요 · 지금 ${t.cleared}판 · ${save.cards.length} / ${CARDS.length}장`;
    $('book-grid').innerHTML = CARDS.map(c => cardHtml(c, save.cards.includes(c.id), freshIds && freshIds.includes(c.id))).join('');
    $('modal-book').classList.add('open');
  }
  $('btn-start-book').addEventListener('click', () => openBook());
  $('btn-book-close').addEventListener('click', () => $('modal-book').classList.remove('open'));

  /* =========================================================
     6. 규칙 설명
  ========================================================= */
  // 규칙 그림: 작은 3×3 판 (원목 블록 스타일)
  function miniRule(kind) {
    const cell = (x, y, fill) => `<rect x="${x * 12 + 1}" y="${y * 12 + 1}" width="10.6" height="10.6" rx="2.4" fill="${fill}" stroke="rgba(66,40,16,0.28)" stroke-width="0.6"/>`;
    const m = (x, y) => `<use href="#mush" x="${x * 12 + 1.4}" y="${y * 12 + 1}" width="9.8" height="9.8"/>`;
    const x = (cx, cy, col) =>
      `<path d="M${cx * 12 + 3.8} ${cy * 12 + 3.8}l4.8 4.8M${cx * 12 + 8.6} ${cy * 12 + 3.8}l-4.8 4.8" stroke="${col || '#fbf4e3'}" stroke-width="1.9" stroke-linecap="round"/>`;
    let s = '<svg viewBox="0 0 37 37" class="mf-rule-pic">';
    const G = '#76a85c', O = '#d8a24a', B = '#5e96b8';
    if (kind === 'region') {
      [[0, 0, G], [1, 0, G], [2, 0, O], [0, 1, G], [1, 1, O], [2, 1, O], [0, 2, B], [1, 2, B], [2, 2, B]].forEach(a => (s += cell(...a)));
      s += m(0, 0) + m(2, 1) + x(1, 0) + x(0, 1) + x(1, 1) + x(2, 0);
    } else if (kind === 'line') {
      for (let i = 0; i < 9; i++) s += cell(i % 3, Math.floor(i / 3), '#5e96b8');
      s += m(1, 1) + x(0, 1) + x(2, 1) + x(1, 0) + x(1, 2);
    } else if (kind === 'touch') {
      for (let i = 0; i < 9; i++) s += cell(i % 3, Math.floor(i / 3), '#cc637b');
      s += m(1, 1);
      [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => (s += x(a, b)));
    } else if (kind === 'rock') {
      for (let i = 0; i < 9; i++) s += cell(i % 3, Math.floor(i / 3), '#9b74b8');
      s +=
        `<use href="#rock" x="12.6" y="12.4" width="11.4" height="11.4"/>` +
        `<text x="18.3" y="21.6" text-anchor="middle" font-size="7.4" font-weight="900" fill="#fffbef" stroke="#2f2013" stroke-width="1.6" paint-order="stroke">2</text>` +
        m(0, 0) + m(2, 1) + x(1, 0) + x(2, 0) + x(0, 1) + x(0, 2) + x(1, 2) + x(2, 2);
    }
    return s + '</svg>';
  }

  const RULES = {
    region: [T('색 구역마다 버섯 1개'), T('같은 색으로 묶인 구역에는 버섯이 꼭 하나 있어요.')],
    line: [T('가로·세로 줄마다 1개'), T('가로줄 하나, 세로줄 하나에도 버섯이 딱 하나씩 있어요.')],
    touch: [T('버섯끼리는 안 붙어요'), T('버섯 주변 8칸(대각선 포함)에는 다른 버섯이 없어요.')],
    rock: [T('바위 숫자 = 주변 버섯 수'), T('바위 칸에는 버섯이 없어요. 바위에 적힌 숫자는 바위를 둘러싼 8칸(대각선 포함)에 있는 버섯 수예요.')]
  };

  // 게임 화면 옆(아래) 작은 규칙 카드용 짧은 문구
  const SHORT_RULES = { region: T('구역마다 1개'), line: T('가로·세로 줄마다 1개'), touch: T('서로 안 붙어요'), rock: T('바위 숫자 = 주변 버섯') };

  function renderRulesPanel() {
    const keys = ['region', 'line', 'touch'].concat(stage && stage.rocks.length ? ['rock'] : []);
    $('rules').innerHTML = keys
      .map(k => `<div class="mf-rule${k === 'rock' ? ' rock' : ''}">${miniRule(k)}<span>${SHORT_RULES[k]}</span></div>`)
      .join('');
    $('rules').classList.toggle('four', keys.length === 4);
  }

  let rulesAfter = null;
  function openRules(opts) {
    opts = opts || {};
    const keys = ['region', 'line', 'touch'].concat(opts.rock || (stage && stage.rocks.length) ? ['rock'] : []);
    $('rules-pill').textContent = opts.rockIntro ? 'NEW RULE' : 'HOW TO PLAY';
    $('rules-title').textContent = opts.rockIntro ? T('새 규칙: 바위') : opts.tutorial ? T('버섯 숲에 오신 걸 환영해요!') : T('버섯 숲 규칙');
    let html = keys
      .filter(k => !opts.rockIntro || k === 'rock')
      .map(k => `<div class="mf-rule-row${opts.rockIntro && k === 'rock' ? ' hl' : ''}">${miniRule(k)}<div><b>${RULES[k][0]}</b><span>${RULES[k][1]}</span></div></div>`)
      .join('');
    if (opts.rockIntro) {
      html +=
        '<p class="mf-rule-foot">' + T('이제부터 판에 숫자가 적힌 바위가 나와요. 지뢰찾기처럼 바위 주변 8칸에 버섯이 몇 개 있는지 알려 주는 단서예요.') + '<br />' +
        T('<b>0</b>이면 주변 8칸이 모두 ✕, 숫자만큼 버섯을 찾았다면 나머지 주변 칸도 ✕예요. 숫자를 다 채우고 주변 칸 표시까지 끝낸 바위는 흐려져요.') + '</p>';
    } else {
      html +=
        '<p class="mf-rule-foot">' + T('칸을 <b>한 번</b> 누르면 ✕(여기엔 없음 메모), <b>한 번 더</b> 누르면 버섯을 심어요. 끌면 ✕를 여러 칸에 한꺼번에 표시해요.') + '<br />' +
        T`버섯이 없는 칸에 심으면 기회가 하나 줄어요 (${MAX_MISTAKES}번).` + '</p>';
    }
    $('rules-list').innerHTML = html;
    $('btn-rules-ok').textContent = opts.tutorial ? T('튜토리얼 시작') : T('알겠어요');
    rulesAfter = opts.after || null;
    $('modal-rules').classList.add('open');
  }
  $('btn-rules-ok').addEventListener('click', () => {
    $('modal-rules').classList.remove('open');
    const f = rulesAfter;
    rulesAfter = null;
    if (f) f();
  });
  $('btn-help').addEventListener('click', () => openRules());

  /* =========================================================
     7. 게임 상태
  ========================================================= */
  let stageIdx = 0;
  let stage = null;
  let N = 0;
  let reg = []; // 칸 번호 → 구역 번호
  let rockSet = new Set();
  let rockNum = new Map(); // 바위 칸 → 숫자 (주변 8칸의 버섯 수)
  let solSet = new Set();
  let marks = []; // 칸마다 '.' 빈칸, 'x' ✕(내 메모), 'm' 버섯, 's' 확실한 ✕(아이템), 'w' 잘못 심은 칸
  let mistakes = 0;
  let used = 0;
  let elapsed = 0;
  let finished = false;
  let mode = null; // null | 'glass' | 'firefly'
  let cursor = -1; // 키보드 커서
  let tut = null; // 튜토리얼 상태 { kind: 'rules' | 'items', phase }

  const idx = (r, c) => r * N + c;
  const rc = i => [Math.floor(i / N), i % N];

  function startStage(i, resume) {
    stageIdx = i;
    stage = STAGES[i];
    N = stage.n;
    reg = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) reg.push(stage.regions[r].charCodeAt(c) - 65);
    rockSet = new Set(stage.rocks.map(([r, c]) => idx(r, c)));
    rockNum = new Map(stage.rocks.map(([r, c, k]) => [idx(r, c), k]));
    solSet = new Set(stage.sol.map((c, r) => idx(r, c)));
    const cur = resume && save.current && save.current.id === stage.id ? save.current : null;
    if (cur) {
      marks = cur.marks.split('');
      mistakes = Number(cur.mistakes) || 0;
      used = Number(cur.used) || 0;
      elapsed = Number(cur.time) || 0;
    } else {
      marks = new Array(N * N).fill('.');
      mistakes = 0;
      used = 0;
      elapsed = 0;
    }
    finished = false;
    mode = null;
    cursor = -1;

    $('game-title').textContent = String(stage.id).padStart(2, '0');
    const badge = $('game-diff');
    badge.textContent = DIFFS[stage.diff];
    badge.className = `diff-badge diff-${stage.diff}`;
    $('game-boss').style.display = stage.boss ? '' : 'none';
    $('hud-total').textContent = N;
    closeModals();
    buildBoard();
    renderRulesPanel();
    showScreen('game');

    // 튜토리얼: 1판 = 규칙, 2판 = 아이템 (처음 깰 때까지)
    const firstTime = !(record(stage.id) || {}).cleared;
    tut = null;
    if (firstTime && stage.id === 1) tut = { kind: 'rules', phase: 'play', explainedX: found() > 0 };
    if (firstTime && stage.id === 2) tut = { kind: 'items', phase: (cur && cur.tut) || 'glass' };
    renderAll();
    saveCurrent();
    startTimer();

    if (tut && tut.kind === 'rules' && !cur) openRules({ tutorial: true, after: renderAll });
    else if (stage.rocks.length && save.seenRock !== ROCK_RULE_VER) {
      save.seenRock = ROCK_RULE_VER;
      persist();
      openRules({ rockIntro: true });
    }
  }

  function found() {
    let k = 0;
    for (let i = 0; i < marks.length; i++) if (marks[i] === 'm') k++;
    return k;
  }

  function saveCurrent() {
    if (!stage || finished) return;
    save.current = { id: stage.id, marks: marks.join(''), mistakes, used, time: elapsed };
    if (tut && tut.kind === 'items') save.current.tut = tut.phase;
    persist();
  }

  /* 버섯을 i 에 두면 버섯이 올 수 없게 되는 칸들 */
  function killsOf(i) {
    const [r, c] = rc(i);
    const out = new Set();
    for (let k = 0; k < N; k++) {
      out.add(idx(r, k));
      out.add(idx(k, c));
    }
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < N && cc >= 0 && cc < N) out.add(idx(rr, cc));
      }
    for (let k = 0; k < N * N; k++) if (reg[k] === reg[i]) out.add(k);
    out.delete(i);
    return out;
  }

  // 주변 8칸 (대각선 포함)
  function ringOf(i) {
    const [r, c] = rc(i);
    const out = [];
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if ((dr || dc) && rr >= 0 && rr < N && cc >= 0 && cc < N) out.push(idx(rr, cc));
      }
    return out;
  }

  // 주변에 심은 버섯이 바위 숫자만큼 찼는지 (풀이 계산용)
  function rockFull(i) {
    return ringOf(i).filter(k => marks[k] === 'm').length >= (rockNum.get(i) || 0);
  }

  // 바위 표시 상태: 'over' 숫자보다 많이 심음 · 'done' 숫자만큼 심고 주변 빈칸도 모두 표시함 · ''
  function rockState(i) {
    const want = rockNum.get(i) || 0;
    const ring = ringOf(i);
    const got = ring.filter(k => marks[k] === 'm').length;
    if (got > want) return 'over';
    if (got === want && ring.every(k => rockSet.has(k) || marks[k] !== '.')) return 'done';
    return '';
  }

  function paintRocks() {
    rockSet.forEach(i => {
      const el = cellEls[i];
      if (!el) return;
      const st = rockState(i);
      el.classList.toggle('rock-done', st === 'done');
      el.classList.toggle('rock-over', st === 'over');
    });
  }

  /* =========================================================
     8. 판 그리기 (DOM)
  ========================================================= */
  const boardEl = $('board');
  const frameEl = $('board-frame');
  const wrapEl = $('board-wrap');
  let cellEls = [];

  function buildBoard() {
    boardEl.style.setProperty('--n', N);
    let html = '';
    for (let i = 0; i < N * N; i++) {
      const col = REGION_COLORS[reg[i] % REGION_COLORS.length].bg;
      const [r, c] = rc(i);
      const rockLabel = rockSet.has(i) ? ' ' + T`바위 ${rockNum.get(i)}` : '';
      html += `<div class="mf-cell${rockSet.has(i) ? ' rock' : ''}" role="gridcell" data-i="${i}" style="--rg:${col}" aria-label="${T`${r + 1}줄 ${c + 1}칸`}${rockLabel}"></div>`;
    }
    boardEl.innerHTML = html;
    boardEl.classList.remove('grown');
    cellEls = Array.from(boardEl.querySelectorAll('.mf-cell'));
    cellEls.forEach((el, i) => paintCell(i));
    fitBoard();
  }

  function paintCell(i, anim) {
    const el = cellEls[i];
    if (!el) return;
    const m = marks[i];
    el.classList.toggle('has-x', m === 'x' || m === 's' || m === 'w');
    el.classList.toggle('sure', m === 's');
    el.classList.toggle('wrong', m === 'w');
    el.classList.toggle('has-m', m === 'm');
    let inner = '';
    if (rockSet.has(i)) inner = `<svg class="mf-rock"><use href="#rock" /></svg><b class="mf-rock-num">${rockNum.get(i)}</b>`;
    else if (m === 'm') inner = `<svg class="mf-mush${anim ? ' pop' : ''}"><use href="#mush" /></svg>`;
    else if (m === 'x' || m === 's' || m === 'w') inner = `<svg class="mf-x${anim ? ' pop' : ''}"><use href="#mark-x" /></svg>`;
    el.innerHTML = inner;
  }

  function fitBoard() {
    if (!stage) return;
    const w = wrapEl.clientWidth;
    const h = wrapEl.clientHeight;
    if (!w || !h) return;
    // 원목 프레임(보드의 약 5.8% 두께)과 이끼 장식 여유를 감안해 보드 크기 계산
    const avail = Math.min(w - 14, h - 18, 700);
    const size = Math.max(180, Math.floor(avail / 1.12));
    const pad = Math.max(12, Math.round(size * 0.058));
    if (frameEl) {
      frameEl.style.padding = pad + 'px';
      frameEl.style.borderRadius = Math.round((size + pad * 2) * 0.055) + 'px';
    }
    boardEl.style.width = size + 'px';
    boardEl.style.height = size + 'px';
    boardEl.style.setProperty('--cs', size / N + 'px');
  }
  if (window.ResizeObserver) new ResizeObserver(fitBoard).observe(wrapEl);
  window.addEventListener('resize', fitBoard);

  function renderAll() {
    renderHud();
    renderCoach();
    renderHighlights();
  }

  const DEFAULT_SUB = T('한 번 누르면 ✕, 두 번 누르면 버섯');
  function renderHud() {
    if (!stage) return;
    $('hud-found').textContent = found();
    let hearts = '';
    for (let k = 0; k < MAX_MISTAKES; k++) hearts += `<svg class="${k < MAX_MISTAKES - mistakes ? 'on' : 'off'}"><use href="#ico-heart" /></svg>`;
    $('hud-hearts').innerHTML = hearts;
    const free = tutFreeItems();
    ITEM_KEYS.forEach(k => {
      const btn = $(`btn-item-${k}`);
      const n = save.items[k] || 0;
      btn.querySelector('.mf-count').textContent = free ? T('무료') : n;
      btn.classList.toggle('empty', !free && n <= 0);
      if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', String(mode === k));
    });
    let sub = DEFAULT_SUB;
    if (mode === 'glass') sub = T('살펴볼 칸을 누르세요 (돋보기를 다시 누르면 취소)');
    else if (mode === 'firefly') sub = T('밝힐 가로줄의 칸을 누르세요 (버섯을 찾은 줄이면 세로줄)');
    const subEl = $('game-sub');
    if (subEl.textContent !== sub) subEl.textContent = sub;
    const note = $('item-note');
    const lost = used + mistakes;
    note.classList.toggle('warn', lost > 0);
    note.textContent =
      free
        ? T('튜토리얼에서는 아이템이 줄지 않아요')
        : lost > 0
        ? T`실수 ${mistakes} · 아이템 ${used} · 최대 ★${lost >= 3 ? 1 : 2}`
        : T('아이템 없이, 실수 없이 깨면 별 3개');
    boardEl.classList.toggle('mode-glass', mode === 'glass');
    boardEl.classList.toggle('mode-firefly', mode === 'firefly');
  }

  /* =========================================================
     9. 조작: 누르기 · 끌기 · 키보드
  ========================================================= */
  let press = null; // { start, startMark, dragging, last, paint }

  function cellFromPoint(x, y) {
    const hit = document.elementFromPoint(x, y);
    const cell = hit && hit.closest ? hit.closest('.mf-cell') : null;
    if (cell && cell.parentNode === boardEl) return Number(cell.dataset.i);
    const rect = boardEl.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(boardEl).paddingLeft) || 0;
    const innerW = rect.width - pad * 2;
    const innerH = rect.height - pad * 2;
    if (innerW <= 0 || innerH <= 0) return -1;
    const c = Math.floor(((x - rect.left - pad) / innerW) * N);
    const r = Math.floor(((y - rect.top - pad) / innerH) * N);
    if (r < 0 || r >= N || c < 0 || c >= N) return -1;
    return idx(r, c);
  }

  boardEl.addEventListener('pointerdown', e => {
    if (!stage || finished || modalOpen()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i < 0) return;
    e.preventDefault();
    cursor = -1;
    if (mode) {
      useModeOn(i);
      return;
    }
    if (rockSet.has(i)) {
      toast(T('바위에는 버섯이 자라지 않아요'));
      return;
    }
    press = { start: i, startMark: marks[i], dragging: false, last: i, paint: null };
    if (marks[i] === '.') {
      press.paint = 'x';
      setMark(i, 'x');
    } else if (marks[i] === 'x') {
      press.paint = 'clear';
    } else {
      // 버섯이나 확실한 ✕ 칸에서 시작해 끌어도 지나가는 빈 칸에 ✕를 표시해요
      press.paint = 'x';
    }
    try {
      boardEl.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  boardEl.addEventListener('pointermove', e => {
    if (!press) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i < 0 || i === press.last) return;
    const from = press.last;
    press.last = i;
    if (!press.paint) return;
    if (!press.dragging) {
      press.dragging = true;
      if (press.paint === 'clear') setMark(press.start, '.');
    }
    // 손가락을 빨리 움직여 칸을 건너뛰어도 사이 칸까지 이어서 표시
    lineCells(from, i).forEach(k => {
      if (press.paint === 'x' && marks[k] === '.' && !rockSet.has(k)) setMark(k, 'x');
      if (press.paint === 'clear' && marks[k] === 'x') setMark(k, '.');
    });
  });

  // 두 칸 사이를 잇는 칸들 (시작 칸 제외, 끝 칸 포함)
  function lineCells(a, b) {
    const [r0, c0] = rc(a);
    const [r1, c1] = rc(b);
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
    const out = [];
    for (let t = 1; t <= steps; t++) {
      const r = Math.round(r0 + ((r1 - r0) * t) / steps);
      const c = Math.round(c0 + ((c1 - c0) * t) / steps);
      const k = idx(r, c);
      if (!out.includes(k)) out.push(k);
    }
    return out;
  }

  function endPress(e, cancel) {
    if (!press) return;
    const p = press;
    press = null;
    if (cancel || p.dragging) {
      afterEdit();
      return;
    }
    // 끌지 않고 뗐으면: 빈칸 → ✕ (누를 때 이미), ✕ → 버섯 심기
    const i = p.start;
    if (p.startMark === 'x') tryMushroom(i);
    else if (p.startMark === 'm') toast(T('찾은 버섯이에요'));
    else if (p.startMark === 's') toast(T('여기에는 버섯이 없어요'));
    else if (p.startMark === 'w') toast(T('버섯이 없는 칸이에요'));
    afterEdit();
  }
  boardEl.addEventListener('pointerup', e => endPress(e, false));
  boardEl.addEventListener('pointercancel', e => endPress(e, true));

  function setMark(i, m, anim) {
    if (marks[i] === m) return;
    marks[i] = m;
    paintCell(i, anim !== false);
  }

  function afterEdit() {
    renderAll();
    saveCurrent();
  }

  function plant(i) {
    setMark(i, 'm');
    cellEls[i].classList.remove('flash-ok');
    void cellEls[i].offsetWidth;
    cellEls[i].classList.add('flash-ok');
    if (found() === N) win();
  }

  function tryMushroom(i) {
    if (finished) return;
    if (solSet.has(i)) {
      plant(i);
      if (tut && tut.kind === 'rules' && !tut.explainedX && !finished) {
        tut.explainedX = true;
        tut.pause = 'x';
      }
      return;
    }
    // 버섯이 없는 칸
    const el = cellEls[i];
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    if (tut && tut.kind === 'rules') {
      setMark(i, '.');
      toast(T('여기에는 버섯이 없어요. 반짝이는 칸을 찾아보세요'));
      return;
    }
    mistakes++;
    setMark(i, 'w');
    toast(mistakes >= MAX_MISTAKES ? T('기회를 모두 썼어요') : T`버섯이 없는 칸이에요 · 남은 기회 ${MAX_MISTAKES - mistakes}`);
    if (mistakes >= MAX_MISTAKES) fail();
  }

  // 키보드 (PC): 방향키 이동, Space/X = ✕, Enter/M = 버섯
  document.addEventListener('keydown', e => {
    if (!screens.game.classList.contains('active') || !stage || finished || modalOpen()) return;
    const k = e.key;
    if (k === 'Escape' && mode) {
      mode = null;
      renderAll();
      return;
    }
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[k]) {
      e.preventDefault();
      if (cursor < 0) cursor = idx(Math.floor(N / 2), Math.floor(N / 2));
      else {
        const [r, c] = rc(cursor);
        const rr = Math.min(N - 1, Math.max(0, r + moves[k][0]));
        const cc = Math.min(N - 1, Math.max(0, c + moves[k][1]));
        cursor = idx(rr, cc);
      }
      renderHighlights();
      return;
    }
    if (cursor < 0) return;
    if (k === ' ' || k === 'x' || k === 'X') {
      e.preventDefault();
      if (mode) return useModeOn(cursor);
      if (rockSet.has(cursor)) return;
      if (marks[cursor] === '.') setMark(cursor, 'x');
      else if (marks[cursor] === 'x') setMark(cursor, '.');
      afterEdit();
    } else if (k === 'Enter' || k === 'm' || k === 'M') {
      e.preventDefault();
      if (mode) return useModeOn(cursor);
      if (rockSet.has(cursor) || marks[cursor] === 'm' || marks[cursor] === 's' || marks[cursor] === 'w') return;
      tryMushroom(cursor);
      afterEdit();
    }
  });


  /* =========================================================
     10. 아이템
  ========================================================= */
  function tutFreeItems() {
    return !!(tut && tut.kind === 'items' && tut.phase !== 'done');
  }

  function spendItem(key) {
    if (tutFreeItems()) return;
    save.items[key] = Math.max(0, (save.items[key] || 0) - 1);
    used++;
  }

  function canUse(key) {
    if (busyOrDone()) return false;
    if (tut && tut.kind === 'items' && tut.phase !== 'done' && tut.phase !== 'free') {
      if (tut.phase !== key) {
        toast(T`먼저 반짝이는 ${ITEM_META[tut.phase].name}을 써 보세요`);
        return false;
      }
      return true;
    }
    if (!tutFreeItems() && (save.items[key] || 0) <= 0) {
      toast(T`${ITEM_META[key].name} 아이템이 없어요`);
      return false;
    }
    return true;
  }

  function busyOrDone() {
    return !stage || finished;
  }

  function toggleMode(key) {
    if (mode === key) {
      mode = null;
      renderAll();
      return;
    }
    if (!canUse(key)) return;
    mode = key;
    renderAll();
  }
  $('btn-item-glass').addEventListener('click', () => toggleMode('glass'));
  $('btn-item-firefly').addEventListener('click', () => toggleMode('firefly'));
  $('btn-item-shovel').addEventListener('click', () => {
    if (!canUse('shovel')) return;
    mode = null;
    const left = [];
    solSet.forEach(i => {
      if (marks[i] !== 'm') left.push(i);
    });
    if (!left.length) return;
    const i = left[Math.floor(Math.random() * left.length)];
    spendItem('shovel');
    const el = cellEls[i];
    el.classList.add('dig');
    setTimeout(() => el.classList.remove('dig'), 700);
    plant(i);
    toast(T('삽으로 버섯 하나를 캤어요!'));
    advanceItemTut('shovel');
    afterEdit();
  });

  function useModeOn(i) {
    const key = mode;
    if (key === 'glass') {
      if (rockSet.has(i) || marks[i] === 'm' || marks[i] === 's' || marks[i] === 'w') {
        toast(T('이미 알고 있는 칸이에요. 다른 칸을 골라 주세요'));
        return;
      }
      spendItem('glass');
      mode = null;
      const el = cellEls[i];
      el.classList.remove('lens');
      void el.offsetWidth;
      el.classList.add('lens');
      if (solSet.has(i)) {
        plant(i);
        toast(T('돋보기: 여기에 버섯이 있어요!'));
      } else {
        setMark(i, 's');
        toast(T('돋보기: 여기에는 버섯이 없어요'));
      }
      advanceItemTut('glass');
      afterEdit();
    } else if (key === 'firefly') {
      const [r, c] = rc(i);
      const rowDone = stage.sol[r] !== undefined && marks[idx(r, stage.sol[r])] === 'm';
      let cells = [];
      let label = '';
      if (!rowDone) {
        for (let k = 0; k < N; k++) cells.push(idx(r, k));
        label = T`${r + 1}번째 가로줄`;
      } else {
        const solRow = stage.sol.indexOf(c);
        if (marks[idx(solRow, c)] === 'm') {
          toast(T('이 칸의 가로줄과 세로줄은 이미 버섯을 찾았어요'));
          return;
        }
        for (let k = 0; k < N; k++) cells.push(idx(k, c));
        label = T`${c + 1}번째 세로줄`;
      }
      spendItem('firefly');
      mode = null;
      let n = 0;
      cells.forEach((k, j) => {
        const el = cellEls[k];
        setTimeout(() => {
          el.classList.remove('glow');
          void el.offsetWidth;
          el.classList.add('glow');
        }, j * 45);
        if (!solSet.has(k) && !rockSet.has(k) && marks[k] !== 's' && marks[k] !== 'w') {
          setMark(k, 's');
          n++;
        }
      });
      toast(T`반딧불: ${label}의 빈 칸 ${n}개를 ✕로 밝혔어요`);
      advanceItemTut('firefly');
      afterEdit();
    }
  }

  /* =========================================================
     11. 튜토리얼 (코치 말풍선)
  ========================================================= */
  // 버섯이 올 수 있는 칸 (찾은 버섯 기준으로만 계산, 내 ✕ 메모는 믿지 않음)
  function logicCands() {
    const cand = new Set();
    for (let i = 0; i < N * N; i++) if (!rockSet.has(i) && marks[i] !== 's' && marks[i] !== 'w' && marks[i] !== 'm') cand.add(i);
    for (let i = 0; i < N * N; i++) if (marks[i] === 'm') killsOf(i).forEach(k => cand.delete(k));
    // 숫자를 다 채운 바위(0 포함)의 나머지 주변 칸
    rockSet.forEach(rk => {
      if (rockFull(rk)) ringOf(rk).forEach(k => cand.delete(k));
    });
    return cand;
  }

  // 한 곳밖에 없는 구역/줄을 찾아요
  function findSingle() {
    const cand = logicCands();
    const units = [];
    const regSize = {};
    for (let g = 0; g < N; g++) {
      const cells = [];
      for (let i = 0; i < N * N; i++) if (reg[i] === g) cells.push(i);
      regSize[g] = cells.length;
      units.push({ type: 'region', id: g, cells });
    }
    for (let r = 0; r < N; r++) units.push({ type: 'row', id: r, cells: Array.from({ length: N }, (_, c) => idx(r, c)) });
    for (let c = 0; c < N; c++) units.push({ type: 'col', id: c, cells: Array.from({ length: N }, (_, r) => idx(r, c)) });
    units.sort((a, b) => (a.type === 'region' ? 0 : 1) - (b.type === 'region' ? 0 : 1) || a.cells.length - b.cells.length);
    for (const u of units) {
      if (u.cells.some(i => marks[i] === 'm')) continue;
      const cs = u.cells.filter(i => cand.has(i));
      if (cs.length === 1) return Object.assign({ cell: cs[0], size: u.type === 'region' ? regSize[u.id] : N }, u);
    }
    // 못 찾으면 남은 정답 칸 하나
    for (const i of solSet) if (marks[i] !== 'm') return { type: 'any', cell: i, cells: [i] };
    return null;
  }

  let coachTarget = null; // { cells: [...], unit: [...], item: 'glass' }

  function setCoach(title, text, btnLabel) {
    const box = $('coach');
    box.hidden = false;
    $('coach-title').textContent = title;
    $('coach-text').innerHTML = text;
    const b = $('coach-btn');
    b.hidden = !btnLabel;
    if (btnLabel) b.textContent = btnLabel;
  }

  function renderCoach() {
    coachTarget = null;
    document.querySelectorAll('.mf-item.coach-pulse').forEach(b => b.classList.remove('coach-pulse'));
    if (!tut || finished || !stage) {
      $('coach').hidden = true;
      return;
    }
    if (tut.kind === 'rules') {
      if (tut.pause === 'x') {
        // 방금 심은 버섯 때문에 버섯이 못 오는 칸을 밝혀서 직접 ✕를 표시하게 해요
        const m = marks.indexOf('m');
        if (m >= 0) coachTarget = { cells: [], unit: [...killsOf(m)].filter(k => !rockSet.has(k) && marks[k] !== 'm') };
        setCoach(
          T('잘했어요! 🎉'),
          T('버섯을 심으면 <b>같은 가로줄·세로줄·색 구역</b>과 <b>바로 옆 8칸</b>에는 버섯이 올 수 없어요. 밝게 빛나는 칸들을 직접 ✕로 표시해 보세요. 칸을 누른 채 <b>줄을 따라 끌면</b> ✕가 연달아 표시돼요.'),
          T('다음')
        );
        return;
      }
      const s = findSingle();
      if (!s) {
        $('coach').hidden = true;
        return;
      }
      coachTarget = { cells: [s.cell], unit: s.cells };
      const [r, c] = rc(s.cell);
      const col = REGION_COLORS[reg[s.cell] % REGION_COLORS.length].name;
      const tap = marks[s.cell] === 'x' ? T('반짝이는 칸을 <b>한 번 더</b> 눌러 버섯을 심어 보세요.') : T('반짝이는 칸을 <b>두 번</b> 눌러 버섯을 심어 보세요. (한 번 = ✕, 두 번 = 버섯)');
      const left = N - found();
      let msg;
      if (s.type === 'region' && s.size === 1)
        msg = T`<b>${col} 구역</b>은 칸이 하나뿐이에요. 구역마다 버섯이 꼭 하나 있으니 여기에 버섯이 있어요. ${tap}`;
      else if (s.type === 'region')
        msg = T`<b>${col} 구역</b>에서 버섯이 들어갈 수 있는 칸은 이제 여기 하나뿐이에요. 그러니 버섯은 여기에 있어요. ${tap}`;
      else if (s.type === 'row') msg = T`<b>${r + 1}번째 가로줄</b>에 버섯이 들어갈 수 있는 칸은 여기 하나뿐이에요. ${tap}`;
      else if (s.type === 'col') msg = T`<b>${c + 1}번째 세로줄</b>에 버섯이 들어갈 수 있는 칸은 여기 하나뿐이에요. ${tap}`;
      else msg = T`반짝이는 칸에 버섯이 있어요. ${tap}`;
      setCoach(left === 1 ? T('마지막 버섯!') : T`튜토리얼 · 버섯 ${found()} / ${N}`, msg, '');
      return;
    }
    // 아이템 튜토리얼
    const ph = tut.phase;
    if (ph === 'glass') {
      const c = [...solSet].find(i => marks[i] !== 'm');
      coachTarget = { cells: mode === 'glass' && c !== undefined ? [c] : [], item: 'glass' };
      setCoach(
        T('아이템 써 보기 1 / 3 · 돋보기'),
        mode === 'glass'
          ? T('이제 반짝이는 칸을 눌러 보세요. 버섯이 있으면 바로 심어 주고, 없으면 확실한 ✕를 놓아 줘요.')
          : T('<b>돋보기</b>는 칸 하나에 버섯이 있는지 알려 줘요. 아래 돋보기 버튼을 눌러 보세요.'),
        ''
      );
    } else if (ph === 'firefly') {
      let best = -1;
      let bestN = -1;
      for (let r = 0; r < N; r++) {
        if (marks[idx(r, stage.sol[r])] === 'm') continue;
        let k = 0;
        for (let c = 0; c < N; c++) if (marks[idx(r, c)] !== 's' && !solSet.has(idx(r, c))) k++;
        if (k > bestN) {
          bestN = k;
          best = r;
        }
      }
      const row = best >= 0 ? Array.from({ length: N }, (_, c) => idx(best, c)) : [];
      coachTarget = { cells: mode === 'firefly' ? row : [], unit: row, item: 'firefly' };
      setCoach(
        T('아이템 써 보기 2 / 3 · 반딧불'),
        mode === 'firefly'
          ? T('반짝이는 가로줄의 칸을 아무거나 눌러 보세요. 버섯이 없는 칸이 모두 ✕로 밝혀져요.')
          : T('<b>반딧불</b>은 줄 하나를 밝혀서 버섯이 없는 칸을 모두 ✕로 표시해 줘요. 반딧불 버튼을 눌러 보세요.'),
        ''
      );
    } else if (ph === 'shovel') {
      coachTarget = { cells: [], item: 'shovel' };
      setCoach(T('아이템 써 보기 3 / 3 · 삽'), T('<b>삽</b>은 숨어 있는 버섯 하나를 바로 캐 줘요. 삽 버튼을 눌러 보세요.'), '');
    } else if (ph === 'free') {
      setCoach(
        T('아이템 사용 끝!'),
        T('아이템은 아껴 써야 해요. 처음에는 <b>10판</b>을 깰 때마다 1개, <b>어려움</b>부터는 <b>한 번도 틀리지 않고</b> 깨면 1개, <b>매일 첫 방문</b>에 1개씩 받아요. ') +
          T('아이템을 쓰면 별이 줄어드니 꼭 필요할 때 쓰세요. 이제 남은 버섯을 직접 찾아 보세요!'),
        T('알겠어요')
      );
    } else {
      $('coach').hidden = true;
    }
    if (coachTarget && coachTarget.item && !mode) $(`btn-item-${coachTarget.item}`).classList.add('coach-pulse');
  }

  function advanceItemTut(key) {
    if (!tut || tut.kind !== 'items' || tut.phase !== key) return;
    tut.phase = key === 'glass' ? 'firefly' : key === 'firefly' ? 'shovel' : 'free';
  }

  $('coach-btn').addEventListener('click', () => {
    if (!tut) return;
    if (tut.kind === 'rules' && tut.pause) tut.pause = null;
    else if (tut.kind === 'items' && tut.phase === 'free') tut.phase = 'done';
    afterEdit();
  });

  function renderHighlights() {
    paintRocks();
    const target = new Set((coachTarget && coachTarget.cells) || []);
    const unit = new Set((coachTarget && coachTarget.unit) || []);
    cellEls.forEach((el, i) => {
      el.classList.toggle('coach-target', target.has(i));
      el.classList.toggle('coach-unit', unit.has(i) && !target.has(i));
      el.classList.toggle('cursor', i === cursor);
    });
  }

  /* =========================================================
     12. 타이머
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
    if (document.hidden && stage && !finished) saveCurrent();
  });

  /* =========================================================
     13. 성공 (숲이 자라는 연출) / 실패
  ========================================================= */
  function starsFor(lost) {
    return lost === 0 ? 3 : lost <= 2 ? 2 : 1;
  }

  const SPROUTS = ['#sp-grass', '#sp-fern', '#sp-flower', '#sp-grass', '#sp-tree', '#sp-fern'];
  function growForest() {
    const mush = [];
    for (let i = 0; i < N * N; i++) if (marks[i] === 'm') mush.push(rc(i));
    let maxD = 0;
    cellEls.forEach((el, i) => {
      const [r, c] = rc(i);
      const d = Math.min(...mush.map(([a, b]) => Math.max(Math.abs(a - r), Math.abs(b - c))));
      maxD = Math.max(maxD, d);
      el.style.setProperty('--d', d);
      if (marks[i] !== 'm' && !rockSet.has(i)) {
        const sp = SPROUTS[(r * 7 + c * 13 + stage.id) % SPROUTS.length];
        el.insertAdjacentHTML('beforeend', `<svg class="mf-sprout"><use href="${sp}" /></svg>`);
      }
    });
    // 반딧불 몇 마리
    let flies = '';
    for (let k = 0; k < 9; k++) {
      flies += `<i class="mf-fly" style="left:${8 + ((k * 37) % 84)}%;top:${10 + ((k * 53) % 76)}%;animation-delay:${(k % 5) * 0.25 + 0.4}s"></i>`;
    }
    boardEl.insertAdjacentHTML('beforeend', `<div class="mf-flies">${flies}</div>`);
    boardEl.classList.add('grown');
    return 700 + maxD * 110;
  }

  function win() {
    finished = true;
    stopTimer();
    mode = null;
    const tutorialRun = !!tut;
    tut = null;
    const lost = mistakes + used;
    const stars = starsFor(lost);
    const prev = record(stage.id);
    save.stages[stage.id] = {
      cleared: true,
      bestStars: Math.max(stars, (prev && prev.bestStars) || 0),
      bestTime: prev && prev.bestTime ? Math.min(prev.bestTime, elapsed) : elapsed
    };
    save.current = null;

    // 보상 (처음 깰 때만): 쉬움·보통은 10판마다 1개, 어려움부터는 실수 없이 깨면 1개
    const gained = [];
    const reasons = [];
    const firstClear = !(prev && prev.cleared);
    if (firstClear && !tutorialRun) {
      if (stage.diff < HARD_REWARD_DIFF) {
        if (stage.id % 10 === 0) {
          gained.push(...grantRandomItems(1));
          reasons.push(T('10판 클리어 보상 +1'));
        }
      } else if (mistakes === 0) {
        gained.push(...grantRandomItems(1));
        reasons.push(T('실수 없이 클리어 +1'));
      }
    }
    const fresh = syncCards();
    persist();
    renderAll();

    $('clear-pill').textContent = stage.boss ? 'BOSS CLEAR!' : 'STAGE CLEAR!';
    $('clear-pill').className = `modal-pill ${stage.boss ? 'boss' : 'clear'}`;
    $('clear-stars').innerHTML = [1, 2, 3]
      .map(n => {
        const sz = n === 2 ? 42 : 34;
        return `<svg width="${sz}" height="${sz}"${n === 2 ? ' class="mid"' : ''} fill="${n <= stars ? '#e6a82e' : '#d6c6a7'}"><use href="#ico-star" /></svg>`;
      })
      .join('');
    $('clear-mistakes').textContent = T`${mistakes}회`;
    $('clear-items').textContent = T`${used}회`;
    $('clear-time').textContent = fmtTime(elapsed);
    $('clear-desc').textContent =
      stage.id === 1 && tutorialRun
        ? T('규칙을 다 익혔어요! 다음 판에서는 아이템 쓰는 법을 알려 드릴게요')
        : stage.id === 2 && tutorialRun
        ? T('아이템 쓰는 법까지 익혔어요! 이제 혼자서 숲을 키워 보세요')
        : stars === 3
        ? T`버섯 ${N}개를 실수 없이, 아이템 없이 찾았어요`
        : T`버섯 ${N}개를 모두 찾았어요 · 실수와 아이템이 없으면 별 3개예요`;
    const cardBox = $('clear-card');
    if (fresh.length) {
      cardBox.style.display = '';
      cardBox.innerHTML = `<div class="reward-banner">${T('버섯 도감 카드 획득!')}</div>` + fresh.map(c => cardHtml(c, true, true)).join('');
    } else {
      cardBox.style.display = 'none';
      cardBox.innerHTML = '';
    }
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
    const wait = growForest();
    setTimeout(() => {
      if (finished && screens.game.classList.contains('active')) $('modal-clear').classList.add('open');
    }, wait + 1300);
  }

  function fail() {
    finished = true;
    stopTimer();
    mode = null;
    save.current = null;
    persist();
    renderAll();
    setTimeout(() => $('modal-fail').classList.add('open'), 450);
  }

  function nextStageIdx() {
    return stageIdx + 1 < STAGES.length ? stageIdx + 1 : -1;
  }

  $('btn-fail-retry').addEventListener('click', () => startStage(stageIdx));
  $('btn-fail-list').addEventListener('click', () => {
    $('modal-fail').classList.remove('open');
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
    renderHud();
    $('reward-pill').textContent = 'DAILY BONUS';
    $('reward-title').textContent = T('오늘 첫 방문 선물!');
    $('reward-desc').textContent = T('매일 처음 오면 아이템 1개를 드려요.');
    $('reward-items').innerHTML = itemPillsHtml(gained);
    $('modal-reward').classList.add('open');
  }
  $('btn-reward-ok').addEventListener('click', () => $('modal-reward').classList.remove('open'));

  /* =========================================================
     14. 시작 화면 버튼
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
     15. 로그인 / 회원가입 / 계정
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
      $('account-desc').textContent = T`버섯 숲 완료 ${t.cleared} / ${t.total} · ★ ${t.stars} · 도감 ${save.cards.length}장`;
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
        const cached = readLocal(localKey());
        let merged = mergeSaves(cloud || cached || { items: guest.items }, guest);
        if (cloud && cached) merged = mergeSaves(merged, cached);
        save = merged;
        syncCards();
        persist();
      } else {
        currentUid = null;
        save = normalizeSave(readLocal(localKey()));
      }
      if (screens.game.classList.contains('active')) {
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
  window.MushroomDebug = {
    state: () => ({ id: stage && stage.id, marks: marks.join(''), mistakes, used, finished, mode, tut: tut && Object.assign({}, tut) }),
    coach: () => coachTarget
  };

  /* =========================================================
     16. 시작
  ========================================================= */
  // 주소에 ?stage=번호 가 있으면 그 스테이지로 바로 (예: mushroom.html?stage=5)
  renderStart();
  if (Auth) Auth.onChange(onAuthState);
  else checkDailyBonus();
  const q = new URLSearchParams(location.search).get('stage');
  if (q) {
    const i = STAGES.findIndex(s => String(s.id) === q);
    if (i >= 0 && isUnlocked(i)) startStage(i, true);
  }
})();
