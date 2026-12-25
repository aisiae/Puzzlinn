/* =========================================================
   실타래 공방 — 화면과 진행 (yarn.js)
   규칙은 yarn-engine.js, 그림과 배치는 yarn-stages.js 에 있습니다.

   1. 저장  2. 실뭉치 그림  3. 뜨개 그림(캔버스)  4. 슬롯과 실뭉치 줄
   5. 움직임(실 풀기)  6. 아이템  7. 창  8. 로그인과 시작
========================================================= */
(() => {
  'use strict';

  // 예전 '실 정리' 게임의 기록과 섞이지 않게 저장 이름을 새로 씁니다 (games.js 와 같게)
  const GAME_ID = 'yarn-unravel';
  const STORAGE_KEY = 'puzzlinn_yarn_unravel_save_v1';
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const GUEST_STAGE_LIMIT = 1;
  const SPEED = 11; // 한 줄이 1초에 풀리는 코 수 (닿은 줄은 모두 한꺼번에 풀림)
  const SHORT = matchMedia('(max-height: 760px) and (max-width: 859px)'); // yarn.css 와 같은 조건
  const rowsShown = () => (SHORT.matches ? 3 : 4);
  const MAX_EXTRA_SLOTS = 1;

  const COLORS = {
    k: ['#453a4f', '먹색'], w: ['#fff4e0', '크림'], r: ['#e2474f', '빨강'], o: ['#f58b3a', '주황'], y: ['#ffd04a', '노랑'],
    g: ['#5dba62', '초록'], G: ['#23735a', '진초록'], m: ['#b2e8c8', '민트'], b: ['#3a86e0', '파랑'], s: ['#a5daf5', '하늘'],
    n: ['#39458c', '남색'], v: ['#8a62d0', '보라'], l: ['#d0bdf3', '연보라'], p: ['#ffa3bd', '분홍'], h: ['#d93f88', '진분홍'],
    t: ['#93593a', '갈색'], T: ['#e3b483', '베이지'], c: ['#a3a9ba', '회색']
  };
  const DIFF_NAMES = ['쉬움', '보통', '어려움', '아주 어려움'];
  const ITEMS = {
    needle: { name: '코바늘', icon: '<path d="M5 19L16 8M16 8c-1-3 1-5 3-4s1.500 4-1 4.500M4 20l1-1"/>', tip: '코바늘: 슬롯의 실뭉치를 누르면 가려진 실까지 감아요' },
    shuffle: { name: '섞기', icon: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.500 4-3M13 10c1-1.700 2-3 4-3h3M18 4.500L20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/>', tip: '' },
    magnet: { name: '자석', icon: '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4"/>', tip: '자석: 뒤에 있는 실뭉치도 바로 꺼낼 수 있어요' },
    slot: { name: '슬롯 추가', icon: '<path d="M12 5v14M5 12h14"/>', tip: '' }
  };
  const ITEM_KEYS = Object.keys(ITEMS);

  const STAGES = YARN_STAGES;
  const Auth = window.PuzzlinnAuth;
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let save = emptySave();
  let uid = null;
  let guest = false;
  let idx = 0; // 지금 스테이지 (0부터)
  let st = null; // 엔진 상태
  let used = 0; // 이번 판에 쓴 아이템 수
  let extra = 0; // 이번 판에 늘린 슬롯 수
  let mode = null; // 'needle' | 'magnet' | null
  let ended = false;
  let toldStuck = false;
  let score = 0;

  /* =========================================================
     1. 저장
  ========================================================= */
  function emptySave() {
    return { stages: {}, items: { needle: 1, shuffle: 1, magnet: 1, slot: 1 }, bonusDate: '' };
  }

  function normalize(raw) {
    const out = emptySave();
    if (!raw || typeof raw !== 'object') return out;
    STAGES.forEach(s => {
      const r = raw.stages && raw.stages[s.id];
      if (r && r.cleared) out.stages[s.id] = { cleared: true, bestStars: Math.min(3, Math.max(1, Number(r.bestStars) || 1)) };
    });
    ITEM_KEYS.forEach(k => {
      const n = raw.items && raw.items[k];
      if (Number.isInteger(n) && n >= 0) out.items[k] = n;
    });
    if (typeof raw.bonusDate === 'string') out.bonusDate = raw.bonusDate;
    return out;
  }

  const localKey = () => (uid ? `${STORAGE_KEY}__${uid}` : STORAGE_KEY);
  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (_) {
      return null;
    }
  }
  function persist() {
    try {
      localStorage.setItem(localKey(), JSON.stringify(save));
    } catch (_) {}
    if (uid) Auth.saveGame(GAME_ID, save);
  }

  // 스테이지 기록은 더 좋은 쪽을 남기고, 아이템 수는 base 를 따릅니다
  function merge(base, more) {
    const out = normalize(base || more);
    const add = normalize(more);
    Object.keys(add.stages).forEach(k => {
      if (!out.stages[k] || out.stages[k].bestStars < add.stages[k].bestStars) out.stages[k] = add.stages[k];
    });
    if (add.bonusDate > out.bonusDate) out.bonusDate = add.bonusDate;
    return out;
  }

  function unlocked(i) {
    if (guest) return i < GUEST_STAGE_LIMIT;
    if (i === 0 || (save.stages[STAGES[i - 1].id] || {}).cleared) return true;
    try {
      return !!(Auth && Auth.isAdmin() && localStorage.getItem(ADMIN_UNLOCK_KEY) === '1');
    } catch (_) {
      return false;
    }
  }

  function randomItem() {
    const k = ITEM_KEYS[Math.floor(Math.random() * ITEM_KEYS.length)];
    save.items[k]++;
    return k;
  }

  /* =========================================================
     2. 실뭉치 그림 (SVG)
     fill: 0(빈 실패) ~ 1(다 감김)
  ========================================================= */
  function shade(hex, k) {
    const f = [1, 3, 5].map(i => {
      const v = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    });
    return `rgb(${f.join(',')})`;
  }

  function spoolSvg(c, n, fill = 1) {
    const hidden = c === '?';
    const base = hidden ? '#7a6472' : COLORS[c][0];
    const dark = shade(base, -0.28);
    const lite = shade(base, 0.38);
    const wraps = [22, 28, 34, 40, 46]
      .map(y => `<path d="M11 ${y - 2}Q32 ${y + 5} 53 ${y - 2}" fill="none" stroke="${y % 4 ? lite : dark}" stroke-width="1.6" opacity=".6"/>`)
      .join('');
    return (
      `<svg viewBox="0 0 64 64" aria-hidden="true">` +
      `<rect x="25" y="10" width="14" height="44" fill="#c98d58"/>` +
      `<rect x="8" y="48" width="48" height="10" rx="5" fill="${dark}"/><rect x="8" y="46" width="48" height="9" rx="4.500" fill="${base}"/>` +
      `<g class="wound" style="transform-origin:32px 32px;transform:scaleX(${0.3 + 0.7 * fill});opacity:${fill ? 1 : 0}">` +
      `<rect x="10" y="15" width="44" height="33" rx="9" fill="${base}" stroke="${dark}" stroke-width="1.500"/>${wraps}</g>` +
      `<rect x="8" y="9" width="48" height="9" rx="4.500" fill="${dark}"/><rect x="8" y="6" width="48" height="9" rx="4.500" fill="${base}"/>` +
      `<ellipse cx="32" cy="10" rx="6" ry="2.200" fill="#8b5633"/>` +
      `<text class="num" x="32" y="38">${hidden ? '?' : n}</text></svg>`
    );
  }

  /* =========================================================
     3. 뜨개 그림 (캔버스)
  ========================================================= */
  const pic = $('picture');
  let cell = 12; // 캔버스 안에서 코 하나의 픽셀 크기 (정수라서 지울 때 틈이 안 생김)

  /* 코 하나 = 겉뜨기 V 모양 */
  function stitchSprites(px) {
    const out = {};
    Object.keys(COLORS).forEach(c => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = px;
      const g = cv.getContext('2d');
      const base = COLORS[c][0];
      g.fillStyle = shade(base, -0.2);
      g.fillRect(0, 0, px, px);
      [-1, 1].forEach(side => {
        g.save();
        g.translate(px / 2 + side * px * 0.235, px / 2);
        g.rotate(-side * 0.42);
        g.fillStyle = base;
        g.beginPath();
        g.ellipse(0, 0, px * 0.235, px * 0.56, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = shade(base, 0.24);
        g.beginPath();
        g.ellipse(-px * 0.05, -px * 0.07, px * 0.075, px * 0.34, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      });
      out[c] = cv;
    });
    return out;
  }

  function drawPicture(canvas, stage, px) {
    canvas.width = canvas.height = stage.size * px;
    const g = canvas.getContext('2d');
    const sprites = stitchSprites(px);
    stage.art.split('').forEach((c, i) => g.drawImage(sprites[c], (i % stage.size) * px, Math.floor(i / stage.size) * px));
  }

  /* 게임 판: 세로줄마다 긴 띠를 미리 그려 두고, 매 프레임에는 띠를 아래로 밀어서 보여 줍니다 */
  const strip = document.createElement('canvas');
  let sprites = null;
  let slide = []; // 줄마다 아직 덜 내려온 거리 (코 단위)
  let dirty = true;

  function drawStrip(x) {
    const g = strip.getContext('2d');
    g.clearRect(x * cell, 0, cell, strip.height);
    st.cols[x].forEach((c, y) => g.drawImage(sprites[c], x * cell, y * cell));
  }

  function drawBoard() {
    const g = pic.getContext('2d');
    const H = pic.height;
    g.clearRect(0, 0, H, H);
    for (let x = 0; x < st.size; x++) {
      const len = st.cols[x].length;
      if (!len) continue;
      const bottom = H - Math.round(slide[x] * cell); // 띠의 맨 아래가 올 자리
      const show = Math.min(len * cell, bottom);
      if (show > 0) g.drawImage(strip, x * cell, len * cell - show, cell, show, x * cell, bottom - show, cell, show);
    }
  }

  function drawThumb(canvas, stage) {
    canvas.width = canvas.height = stage.size;
    const g = canvas.getContext('2d');
    stage.art.split('').forEach((c, i) => {
      g.fillStyle = COLORS[c][0];
      g.fillRect(i % stage.size, Math.floor(i / stage.size), 1, 1);
    });
  }

  function layout() {
    if (!st) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cell = Math.max(8, Math.round((pic.clientWidth * dpr) / st.size));
    sprites = stitchSprites(cell);
    pic.width = pic.height = st.size * cell;
    strip.width = st.size * cell;
    strip.height = Math.max(...st.cols.map(c => c.length), 1) * cell;
    st.cols.forEach((_, x) => drawStrip(x));
    dirty = true;
    const play = $('play').getBoundingClientRect();
    const th = $('threads');
    th.width = play.width * dpr;
    th.height = play.height * dpr;
    th.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    measure();
  }

  // 실을 그릴 때 쓰는 위치 (#play 기준). 매 프레임 재지 않도록 바뀔 때만 잽니다
  const geo = { board: null, slots: [] };
  function measure() {
    const o = $('play').getBoundingClientRect();
    const rel = el => {
      const r = el.getBoundingClientRect();
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    };
    geo.board = rel(pic);
    geo.slots = [...$('slots').querySelectorAll('.slot:not(.plus)')].map(rel);
  }

  /* =========================================================
     4. 슬롯과 실뭉치 줄
  ========================================================= */
  function renderSlots() {
    const box = $('slots');
    box.replaceChildren();
    st.slots.forEach((s, i) => {
      const el = document.createElement('div');
      el.className = 'slot';
      box.append(el);
      if (s) fillSlot(i);
    });
    const plus = document.createElement('button');
    if (extra >= MAX_EXTRA_SLOTS) return measure();
    plus.className = 'slot plus';
    plus.innerHTML = `+<small>${save.items.slot}개</small>`;
    plus.disabled = ended || !save.items.slot;
    plus.setAttribute('aria-label', `슬롯 한 칸 추가, ${save.items.slot}개 남음`);
    plus.onclick = addSlot;
    box.append(plus);
    measure();
  }

  const slotEl = i => $('slots').children[i];

  function fillSlot(i) {
    const s = st.slots[i];
    const el = slotEl(i);
    el.innerHTML = `<button class="bobbin">${spoolSvg(s.c, s.left, 1 - s.left / s.n)}</button>`;
    const b = el.firstChild;
    b.setAttribute('aria-label', `${COLORS[s.c][1]} 실뭉치, ${s.left}코 남음`);
    b.onclick = () => useNeedle(i);
    b.style.visibility = s.wait ? 'hidden' : '';
  }

  function updateSlot(i, left, n) {
    const el = slotEl(i);
    const w = el.querySelector('.wound');
    if (!w) return;
    const f = 1 - left / n;
    w.style.transform = `scaleX(${0.3 + 0.7 * f})`;
    w.style.opacity = 1;
    el.querySelector('.num').textContent = left;
  }

  function renderTray(slideCol = -1) {
    const tray = $('tray');
    const ROWS = rowsShown();
    tray.style.setProperty('--cols', st.queue.length);
    const open = Yarn.exposed(st);
    // 첫 스테이지에서는 지금 바로 감을 수 있는 실뭉치를 하나 알려 줌
    const tip = STAGES[idx].id === 1 ? st.queue.findIndex(q => q[0] && open[q[0].c]) : -1;
    tray.replaceChildren(
      ...st.queue.map((q, ci) => {
        const col = document.createElement('div');
        col.className = 'col' + (ci === slideCol ? ' slide' : '');
        q.slice(0, ROWS).forEach((s, ri) => {
          if (ri === 0) s.hidden = false; // 맨 앞에 오면 색이 드러남
          const b = document.createElement('button');
          const can = ri === 0 || mode === 'magnet';
          b.className = 'spool' + (ri === 0 ? ' front' : '') + (mode === 'magnet' ? ' aim' : '') + (ri === 0 && ci === tip ? ' tip' : '');
          b.innerHTML = spoolSvg(s.hidden ? '?' : s.c, s.n);
          b.disabled = !can || ended;
          b.setAttribute('aria-label', s.hidden ? '색이 숨은 실뭉치' : `${COLORS[s.c][1]} 실뭉치 ${s.n}코`);
          b.onclick = () => choose(ci, ri, b);
          col.append(b);
        });
        if (q.length > ROWS) {
          const m = document.createElement('div');
          m.className = 'more';
          m.innerHTML = `<b>+${q.length - ROWS}</b>`;
          col.append(m);
        }
        return col;
      })
    );
  }

  function renderItems() {
    $('items').replaceChildren(
      ...['needle', 'shuffle', 'magnet'].map(k => {
        const b = document.createElement('button');
        b.className = 'item';
        b.dataset.item = k;
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ITEMS[k].icon}</svg>${ITEMS[k].name}<b>${save.items[k]}</b>`;
        b.setAttribute('aria-label', `${ITEMS[k].name}, ${save.items[k]}개 남음`);
        b.setAttribute('aria-pressed', mode === k);
        b.disabled = ended || !save.items[k];
        b.onclick = () => (k === 'shuffle' ? useShuffle() : setMode(mode === k ? null : k));
        return b;
      })
    );
  }

  let noteTimer = 0;
  function note(text, hold) {
    clearTimeout(noteTimer);
    $('note').textContent = text;
    if (hold) noteTimer = setTimeout(() => note(idleNote()), hold);
  }
  function idleNote() {
    if (mode) return ITEMS[mode].tip;
    if (STAGES[idx].id === 1) return '그림 맨 아래에 보이는 색의 실뭉치를 눌러 보세요';
    if (STAGES[idx].id === 2) return '같은 색 실뭉치 3개를 올리면 하나로 합쳐져요';
    if (STAGES[idx].id === 3) return '다 풀리면 위에 숨어 있던 실이 이어서 내려와요';
    return '';
  }

  /* 실뭉치 고르기 → 슬롯으로 날아가서 감기 시작 */
  function choose(ci, ri, btn) {
    if (ended) return;
    if (Yarn.full(st)) {
      note('슬롯이 꽉 찼어요. 실이 다 감기면 자리가 나요', 2200);
      return;
    }
    const from = btn.getBoundingClientRect();
    const spool = st.queue[ci][ri];
    const viaMagnet = ri > 0;
    const i = Yarn.pick(st, ci, ri);
    if (viaMagnet) spend('magnet');
    if (mode === 'magnet') mode = null;
    const s = st.slots[i];
    s.wait = true;
    fillSlot(i);
    renderTray(ci);
    renderItems();
    note(idleNote());

    const land = () => {
      s.wait = false;
      if (st.slots[i] === s) slotEl(i).firstChild.style.visibility = '';
    };
    if (calm.matches) return land();
    fly(spoolSvg(spool.c, spool.n, 1), from, slotEl(i).getBoundingClientRect(), 230, land);
  }

  function fly(svg, a, b, ms, done) {
    const el = document.createElement('div');
    el.className = 'fly';
    el.innerHTML = svg;
    el.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
    document.body.append(el);
    const dx = a.left + a.width / 2 - b.left - b.width / 2;
    const dy = a.top + a.height / 2 - b.top - b.height / 2;
    const anim = el.animate(
      [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * 0.4}px,${dy * 0.4 - 16}px) scale(1.12)` }, { transform: 'none' }],
      { duration: ms, easing: 'ease-out' }
    );
    // 다른 탭으로 가도 멈춰 있지 않도록 타이머로 마무리
    setTimeout(() => {
      anim.cancel();
      el.remove();
      done();
    }, ms);
  }

  /* =========================================================
     5. 움직임: 한 박자마다 슬롯별로 한 코씩 풀고, 실을 그려요
  ========================================================= */
  const strands = {}; // 슬롯 번호 → { c, cols: Map(줄 → 마지막으로 풀린 시각) }
  let last = 0;
  let debt = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!st) return;
    const t = now / 1000;
    const speed = SPEED * (st.queue.every(q => !q.length) ? 1.6 : 1); // 고를 실뭉치가 없으면 마지막은 빠르게

    if (!ended) {
      for (let m = Yarn.merge(st); m; m = Yarn.merge(st)) joinSlots(m);
      debt = Math.min(2, debt + dt * speed);
      while (debt >= 1) {
        debt -= 1;
        const got = Yarn.step(st);
        if (!got.length) {
          debt = 0;
          break;
        }
        got.forEach(e => unravel(e, t));
        $('bar').style.width = 100 - (st.left / st.total) * 100 + '%';
        $('score').textContent = score.toLocaleString();
      }
      check();
    }
    // 풀린 만큼 줄이 스르륵 내려옴
    for (let x = 0; x < st.size; x++) {
      if (slide[x] > 0) {
        slide[x] = Math.max(0, slide[x] - dt * speed * (slide[x] > 1.5 ? 2 : 1.05));
        dirty = true;
      }
    }
    if (dirty) {
      dirty = false;
      drawBoard();
    }
    drawThreads(t);
  }

  function unravel(e, t) {
    let s = strands[e.slot];
    if (!s || s.c !== e.c) s = strands[e.slot] = { c: e.c, cols: new Map() };
    e.xs.concat(e.inner).forEach(x => {
      s.cols.set(x, t);
      if (!calm.matches) slide[x] = Math.min(3, slide[x] + 1);
    });
    new Set(e.inner).forEach(drawStrip);
    dirty = true;
    score += (e.xs.length + e.inner.length) * 10;
    if (e.left) updateSlot(e.slot, e.left, e.n);
    else finishSlot(e);
  }

  /* 같은 색 3개가 가운데로 모여 하나가 됨 */
  function joinSlots(m) {
    const c = st.slots[m.to].c;
    score += 500;
    $('score').textContent = score.toLocaleString();
    const to = slotEl(m.to).getBoundingClientRect();
    m.from.forEach(i => {
      delete strands[i];
      const from = slotEl(i).getBoundingClientRect();
      slotEl(i).replaceChildren();
      if (i !== m.to && !calm.matches) fly(spoolSvg(c, '', 0.6), from, to, 200, () => {});
    });
    fillSlot(m.to);
    if (!calm.matches) {
      slotEl(m.to).firstChild.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.3)', offset: 0.6 }, { transform: 'none' }], { duration: 380 });
    }
    popup('합체! +500', to);
  }

  function popup(text, at) {
    const p = document.createElement('div');
    p.className = 'popup';
    p.textContent = text;
    p.style.left = at.left + at.width / 2 + 'px';
    p.style.top = at.top - 6 + 'px';
    document.body.append(p);
    setTimeout(() => p.remove(), 800);
  }

  /* 다 감은 실뭉치는 톡 튀어 오르며 사라짐 */
  function finishSlot(e) {
    const el = slotEl(e.slot);
    const r = el.getBoundingClientRect();
    el.innerHTML = '';
    popup('+' + (e.n * 10).toLocaleString(), r);
    if (calm.matches) return;
    const f = document.createElement('div');
    f.className = 'fly';
    f.innerHTML = spoolSvg(e.c, '✓', 1);
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(f);
    f.animate(
      [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.18)', offset: 0.45 }, { transform: 'translateY(-34px) scale(.5) rotate(20deg)', opacity: 0 }],
      { duration: 420, easing: 'ease-out', fill: 'forwards' }
    );
    setTimeout(() => f.remove(), 420);
  }

  /* 풀리는 줄마다 한 가닥씩, 그림 아래에서 모여 실패로 감겨 들어감 */
  function drawThreads(t) {
    const g = $('threads').getContext('2d');
    g.clearRect(0, 0, 4000, 4000);
    const b = geo.board;
    if (!b) return;
    const unit = b.w / st.size;
    const wide = Math.min(5, Math.max(2.2, unit * 0.42));
    g.lineCap = 'round';
    Object.keys(strands).forEach(k => {
      const s = strands[k];
      const slot = geo.slots[k];
      s.cols.forEach((at, x) => t - at > 0.16 && s.cols.delete(x));
      if (!s.cols.size || !slot) {
        delete strands[k];
        return;
      }
      const y0 = b.y + b.h;
      const x1 = slot.x + slot.w / 2;
      const y1 = slot.y + slot.h * 0.42;
      const gap = slot.y - y0;
      const spin = Math.sin(t * 24 + +k) * slot.w * 0.2; // 실패에 좌우로 감기는 느낌
      const path = new Path2D();
      const light = new Path2D();
      s.cols.forEach((_, x) => {
        const xa = b.x + (x + 0.5) * unit;
        const sway = Math.sin(t * 15 + x * 0.8) * 4;
        const end = x1 + spin + Math.sin(x * 2.4) * slot.w * 0.13;
        path.moveTo(xa, y0 - slide[x] * unit - 1);
        path.lineTo(xa, y0);
        path.bezierCurveTo(xa + sway, y0 + gap * 0.75, x1 + (xa - x1) * 0.35 - sway, y0 + gap * 0.45, end, y1);
        light.moveTo(xa, y0);
        light.bezierCurveTo(xa + sway, y0 + gap * 0.75, x1 + (xa - x1) * 0.35 - sway, y0 + gap * 0.45, end, y1);
      });
      const base = COLORS[s.c][0];
      g.strokeStyle = shade(base, -0.38);
      g.lineWidth = wide + 1.6;
      g.stroke(path);
      g.strokeStyle = base;
      g.lineWidth = wide;
      g.stroke(path);
      // 꼬임 무늬
      g.setLineDash([wide, wide * 1.6]);
      g.lineDashOffset = -t * 170;
      g.strokeStyle = shade(base, 0.4);
      g.lineWidth = wide * 0.36;
      g.stroke(light);
      g.setLineDash([]);
    });
  }

  function check() {
    if (Yarn.won(st)) return win();
    if (st.slots.some(s => s && s.wait)) return; // 날아가는 중인 실뭉치가 내려앉은 뒤에 판단
    const stuck = Yarn.stuck(st);
    if (stuck !== toldStuck) {
      toldStuck = stuck;
      [...$('slots').querySelectorAll('.slot:not(.plus)')].forEach(el => el.classList.toggle('warn', stuck));
      if (stuck) {
        note('슬롯이 꽉 차서 더 감을 수 없어요');
        setTimeout(() => toldStuck && !ended && !$('dlg').open && openStuck(), 700);
      }
    }
  }

  /* =========================================================
     6. 아이템
  ========================================================= */
  function spend(k) {
    save.items[k]--;
    used++;
    persist();
  }

  function setMode(m) {
    if (m === 'needle' && !st.slots.some(Boolean)) {
      note('코바늘은 슬롯에 실뭉치가 있을 때 써요', 2200);
      return;
    }
    if (m === 'magnet' && Yarn.full(st)) {
      note('자석을 쓰려면 빈 슬롯이 필요해요', 2200);
      return;
    }
    mode = m;
    st.slots.forEach((s, i) => slotEl(i).classList.toggle('aim', m === 'needle' && !!s));
    renderTray();
    renderItems();
    note(idleNote());
  }

  function useNeedle(i) {
    const s = st.slots[i];
    if (mode !== 'needle' || !s || ended) return;
    s.free = true;
    spend('needle');
    setMode(null);
  }

  function addSlot() {
    if (ended || !save.items.slot || extra >= MAX_EXTRA_SLOTS) return;
    spend('slot');
    extra++;
    st.slots.push(null);
    renderSlots();
    note('슬롯이 한 칸 늘었어요', 1800);
  }

  function useShuffle() {
    const pool = st.queue.flat();
    if (pool.length < 2) return note('섞을 실뭉치가 없어요', 1800);
    if (Yarn.full(st)) return note('빈 슬롯이 있을 때 섞을 수 있어요', 2200);
    // 지금 상태에서도 끝까지 풀 수 있는 순서로 섞기. 못 찾으면 지금 감을 수 있는 색을 앞으로
    const rand = Yarn.rng(Date.now());
    const now = Yarn.clone(st);
    now.slots.forEach(s => s && (s.wait = false));
    const made = Yarn.arrange(now, pool, st.queue.length, rand, 0.9, 25);
    if (made) st.queue = made.queue;
    else {
      const open = Yarn.exposed(st);
      const list = Yarn.shuffled(pool, rand).sort((a, b) => (open[b.c] ? 1 : 0) - (open[a.c] ? 1 : 0));
      st.queue = st.queue.map((_, c) => list.filter((_, i) => i % st.queue.length === c));
    }
    spend('shuffle');
    mode = null;
    renderTray();
    renderItems();
    note('실뭉치 순서를 바꿨어요', 1800);
  }

  /* =========================================================
     7. 창 (클리어, 막힘, 스테이지, 도움말)
  ========================================================= */
  const dlg = $('dlg');
  function openDialog(html, bind) {
    const body = $('dlg-body');
    body.innerHTML = html;
    body.querySelectorAll('[data-close]').forEach(b => (b.onclick = () => dlg.close()));
    if (bind) bind(body);
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }

  function win() {
    ended = true;
    const stage = STAGES[idx];
    const stars = Math.max(1, 3 - used);
    const first = !save.stages[stage.id];
    const best = first ? 0 : save.stages[stage.id].bestStars;
    save.stages[stage.id] = { cleared: true, bestStars: Math.max(best, stars) };

    // 아이템 보상: 20판까지는 10·20판째에 하나씩, 그다음부터는 아이템 없이 처음 깼을 때만
    const gained = [];
    if (first) {
      const early = STAGES.filter(s => s.id <= 20 && save.stages[s.id]).length;
      if (stage.id <= 20 ? early % 10 === 0 : used === 0) gained.push(randomItem());
    }
    persist();
    renderItems();
    note('');

    const lastOne = idx === STAGES.length - 1;
    const next = guest && idx + 1 >= GUEST_STAGE_LIMIT
      ? '<a class="cta" href="index.html">로그인하고 다음 그림 열기</a>'
      : lastOne ? '' : '<button class="cta" id="next">다음 그림</button>';
    setTimeout(
      () =>
        openDialog(
          `<h2>${stage.name}, 다 풀었어요!</h2><canvas class="finished" id="finished"></canvas>` +
            `<div class="stars" aria-label="별 ${stars}개">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>` +
            `<p class="total">${score.toLocaleString()}점</p><p>${gained.length ? `선물로 ${ITEMS[gained[0]].name} 1개를 받았어요` : used ? '아이템 없이 풀면 별이 3개예요' : '아이템 없이 깔끔하게 풀었어요'}</p>` +
            next +
            '<button class="ghost" id="again">다시 하기</button><button class="ghost" id="list">그림 모음 보기</button>',
          b => {
            drawPicture(b.querySelector('#finished'), stage, 12);
            const n = b.querySelector('#next');
            if (n) n.onclick = () => start(idx + 1);
            b.querySelector('#again').onclick = () => start(idx);
            b.querySelector('#list').onclick = openLevels;
          }
        ),
      calm.matches ? 0 : 550
    );
  }

  function openStuck() {
    const canSlot = save.items.slot > 0 && extra < MAX_EXTRA_SLOTS;
    const canNeedle = save.items.needle > 0;
    openDialog(
      '<h2>슬롯이 꽉 찼어요</h2><p>올려 둔 실의 색이 아직 그림 위쪽에 있어요. 아이템으로 이어 가거나 처음부터 다시 해 보세요.</p>' +
        (canSlot ? `<button class="cta" id="s">슬롯 한 칸 추가 (${save.items.slot}개 있음)</button>` : '') +
        (canNeedle ? `<button class="cta" id="n">코바늘 쓰기 (${save.items.needle}개 있음)</button>` : '') +
        `<button class="${canSlot || canNeedle ? 'ghost' : 'cta'}" id="r">처음부터 다시</button>`,
      b => {
        if (canSlot) b.querySelector('#s').onclick = () => (dlg.close(), addSlot());
        if (canNeedle) b.querySelector('#n').onclick = () => (dlg.close(), setMode('needle'));
        b.querySelector('#r').onclick = () => start(idx);
      }
    );
  }

  function openLevels() {
    const done = Object.keys(save.stages).length;
    openDialog(`<h2>그림 모음</h2><p>${done} / ${STAGES.length}장을 풀었어요</p><div class="levels"></div><button class="ghost" data-close>닫기</button>`, b => {
      const box = b.querySelector('.levels');
      STAGES.forEach((s, i) => {
        if (!i || s.diff !== STAGES[i - 1].diff) {
          const h = document.createElement('h3');
          h.textContent = DIFF_NAMES[s.diff];
          box.append(h);
        }
        const r = save.stages[s.id];
        const btn = document.createElement('button');
        btn.disabled = !unlocked(i);
        if (i === idx) btn.className = 'now';
        btn.setAttribute('aria-label', `스테이지 ${s.id}${r ? ` ${s.name}, 별 ${r.bestStars}개` : ''}`);
        if (r) {
          const cv = document.createElement('canvas');
          drawThumb(cv, s);
          btn.append(cv);
        } else btn.innerHTML = '<span class="q">?</span>';
        btn.insertAdjacentHTML('beforeend', `${s.id}<small>${r ? '★'.repeat(r.bestStars) : ''}</small>`);
        btn.onclick = () => start(i);
        box.append(btn);
      });
    });
  }

  function openHelp() {
    openDialog(
      '<h2>게임 방법</h2><ul class="how">' +
        '<li><b>실뭉치 누르기</b><br>줄 맨 앞의 실뭉치를 누르면 빈 슬롯에 올라가요.</li>' +
        '<li><b>실 풀기</b><br>그림 맨 아래에 닿은 같은 색 실이 한꺼번에 풀리고, 그림이 아래로 내려와요. 숫자만큼 다 감으면 슬롯이 비어요.</li>' +
        '<li><b>3개 합치기</b><br>슬롯에 같은 색이 3개 모이면 하나로 합쳐져 자리가 나요.</li>' +
        '<li><b>순서 고르기</b><br>위쪽 색을 먼저 올리면 슬롯만 차지해요. 다음에 내려올 색을 보고 골라 주세요.</li>' +
        '<li><b>? 실뭉치</b><br>줄 맨 앞에 오면 색이 보여요.</li>' +
        '<li><b>막혔을 때</b><br>코바늘은 가려진 실까지 감고, 섞기는 실뭉치 순서를 바꾸고, 자석은 뒤쪽 실뭉치를 꺼내요. + 는 슬롯을 한 칸 늘려요 (한 판에 한 번).</li>' +
        '</ul><button class="cta" data-close>알겠어요</button>'
    );
  }

  /* =========================================================
     8. 시작과 로그인
  ========================================================= */
  function start(i) {
    if (dlg.open) dlg.close();
    idx = i;
    const stage = STAGES[i];
    st = Yarn.create(stage);
    used = extra = debt = score = 0;
    slide = Array(st.size).fill(0);
    mode = null;
    ended = toldStuck = false;
    Object.keys(strands).forEach(k => delete strands[k]);
    $('stage-no').textContent = `스테이지 ${stage.id}`;
    $('stage-name').textContent = `${stage.name} · ${DIFF_NAMES[stage.diff]}`;
    pic.setAttribute('aria-label', `실로 짠 ${stage.name} 그림`);
    $('bar').style.width = $('score').textContent = '0';
    renderSlots();
    renderTray();
    renderItems();
    layout();
    note(idleNote());
  }

  function firstOpen() {
    const i = STAGES.findIndex(s => !save.stages[s.id]);
    return guest || i < 0 ? 0 : i;
  }

  function dailyBonus() {
    const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
    if (save.bonusDate === today) return;
    const isFirst = !save.bonusDate;
    save.bonusDate = today;
    if (!isFirst) note(`오늘의 선물: ${ITEMS[randomItem()].name} 1개`, 3500);
    persist();
    renderItems();
    renderSlots();
  }

  $('btn-help').onclick = openHelp;
  $('btn-levels').onclick = openLevels;
  $('btn-restart').onclick = () => st && start(idx);
  window.addEventListener('resize', layout);
  SHORT.addEventListener('change', () => st && renderTray());
  window.addEventListener('load', layout);

  let seq = 0;
  let begun = false;
  let shownUid;
  async function onAuth(state) {
    const mine = ++seq;
    if (state.configured && !state.ready) return note('공방을 준비하고 있어요');
    const who = state.user && !state.needsSignup ? state.user.uid : null;
    guest = !!state.configured && !who;
    $('login').hidden = !guest;
    if (begun && who === shownUid) return;

    let loaded = normalize(readLocal(STORAGE_KEY));
    if (who) {
      const cached = readLocal(`${STORAGE_KEY}__${who}`);
      try {
        const cloud = await Auth.loadGame(GAME_ID);
        if (mine !== seq) return;
        loaded = merge(merge(cloud || cached, cached || loaded), loaded);
      } catch (_) {
        // 계정 기록을 못 읽었을 때 덮어쓰면 안 되므로 시작하지 않음
        if (mine === seq) note('저장 기록을 불러오지 못했어요. 새로고침해 주세요');
        return;
      }
    }
    uid = shownUid = who;
    save = loaded;
    if (who) persist();

    // 로그인 확인이 늦게 끝나도, 이미 풀고 있던 판은 끊지 않아요
    if (!begun || !unlocked(idx) || (st && st.left === st.total && !st.slots.some(Boolean))) {
      const q = Number(new URLSearchParams(location.search).get('stage'));
      const asked = STAGES.findIndex(s => s.id === q);
      start(!begun && asked >= 0 && unlocked(asked) ? asked : firstOpen());
    }
    begun = true;
    dailyBonus();
  }

  // 자동 테스트용 (게임에는 영향 없음)
  window.YarnDebug = { state: () => st, stage: () => STAGES[idx], start };

  requestAnimationFrame(frame);
  if (Auth) Auth.onChange(onAuth);
  else onAuth({ configured: false, ready: true, user: null });
})();
