/* =========================================================
   화살표 빼기 — 50스테이지 · 갤러리 · 4종 아이템 게임 로직 (game.js)
   - stages.js의 STAGES 데이터와 StageGenerator / StageValidator만 사용
   - 새 스테이지를 stages.js에 추가하면 갤러리와 진행도가 자동 확장됩니다.
========================================================= */
(function () {
  'use strict';

  const STAGES = window.STAGES || [];
  const DIFFICULTIES = window.DIFFICULTIES || [];
  const Generator = window.StageGenerator;
  const Validator = window.StageValidator;

  const CELL = 16;
  // 실수 허용 횟수: 난이도마다 다름 (중간 5 · 어려움 6 · 매우 어려움 8 · 극한 10, 그 횟수째 실수에서 실패)
  const MISTAKES_BY_DIFF = [5, 6, 8, 10];
  let MAX_MISTAKES = MISTAKES_BY_DIFF[0];
  const MAX_ITEMS_PER_STAGE = 2;
  const UPCOMING_COUNT = 10;
  const STORAGE_KEY = 'arrow_escape_save_v3';
  const GAME_ID = 'arrow-escape'; // 클라우드 저장 시 게임 구분용 (게임마다 다르게)
  const GUEST_STAGE_LIMIT = 1; // 로그인 없이 플레이할 수 있는 스테이지 수
  const ADMIN_UNLOCK_KEY = 'puzzlinn_admin_unlock_all';
  const Auth = window.PuzzlinnAuth || null;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ITEM_META = {
    magnifier: { id: 'magnifier', name: T('돋보기'), icon: '#item-magnifier' },
    scissors: { id: 'scissors', name: T('가위'), icon: '#item-scissors' },
    rewind: { id: 'rewind', name: T('되감기'), icon: '#item-rewind' },
    xray: { id: 'xray', name: T('투시경'), icon: '#item-xray' }
  };
  const ITEM_KEYS = Object.keys(ITEM_META);

  /* =========================================================
     1. 날짜 & localStorage 진행 / 아이템 / 마지막 접속일 저장
  ========================================================= */
  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function normalizeSave(raw) {
    const fallback = {
      stages: {},
      items: { magnifier: 2, scissors: 1, rewind: 1, xray: 1 },
      lastLoginDate: '',
      sound: true
    };
    try {
      if (raw && typeof raw === 'object') {
        const items = { ...fallback.items };
        if (raw.items && typeof raw.items === 'object') {
          ITEM_KEYS.forEach(k => {
            if (typeof raw.items[k] === 'number' && raw.items[k] >= 0) items[k] = raw.items[k];
          });
        }
        return {
          stages: raw.stages && typeof raw.stages === 'object' ? raw.stages : {},
          items,
          lastLoginDate: typeof raw.lastLoginDate === 'string' ? raw.lastLoginDate : '',
          sound: typeof raw.sound === 'boolean' ? raw.sound : true
        };
      }
    } catch (_) {}
    return fallback;
  }

  /* 로그인하지 않았을 때는 STORAGE_KEY, 로그인하면 계정별 키에 캐시 + 클라우드 저장 */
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

  function loadSave() {
    return normalizeSave(readLocal(localKey()));
  }

  let saveData = loadSave();

  function persistSave() {
    try {
      localStorage.setItem(localKey(), JSON.stringify(saveData));
    } catch (_) {}
    if (currentUid && Auth) {
      Auth.saveGame(GAME_ID, {
        stages: saveData.stages,
        items: saveData.items,
        lastLoginDate: saveData.lastLoginDate
      });
    }
  }

  /* 게스트로 깬 기록과 계정 기록을 합칩니다 (더 좋은 기록을 남김) */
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
    if ((add.lastLoginDate || '') > (out.lastLoginDate || '')) out.lastLoginDate = add.lastLoginDate;
    return out;
  }

  /* 로그인 관련 상태 */
  function authActive() {
    return !!(Auth && Auth.isConfigured());
  }
  function isLoggedIn() {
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
  // 로그인이 필요해서 잠긴 스테이지인지 (Firebase 설정 전에는 잠그지 않음)
  function needsLoginFor(stageIndex) {
    return authActive() && !isLoggedIn() && stageIndex >= GUEST_STAGE_LIMIT;
  }

  function getStageRecord(stageId) {
    return saveData.stages[String(stageId)] || { cleared: false, bestStars: 0, bestTime: null };
  }

  function isStageUnlocked(stageIndex) {
    if (stageIndex <= 0) return true;
    if (needsLoginFor(stageIndex)) return false;
    if (adminUnlockAll()) return true;
    for (let i = 0; i < stageIndex; i++) {
      if (!STAGES[i] || !getStageRecord(STAGES[i].id).cleared) return false;
    }
    return true;
  }

  function getProgressTotals() {
    let clearedCount = 0;
    let totalStars = 0;
    STAGES.forEach(st => {
      const rec = getStageRecord(st.id);
      if (rec.cleared) clearedCount++;
      totalStars += rec.bestStars || 0;
    });
    return {
      clearedCount,
      totalStages: STAGES.length,
      totalStars,
      maxStars: STAGES.length * 3
    };
  }

  function getNextPlayableIndex() {
    for (let i = 0; i < STAGES.length; i++) {
      if (isStageUnlocked(i) && !getStageRecord(STAGES[i].id).cleared) {
        return i;
      }
    }
    return 0;
  }

  function grantRandomItems(count) {
    const gained = [];
    for (let i = 0; i < count; i++) {
      const key = ITEM_KEYS[Math.floor(Math.random() * ITEM_KEYS.length)];
      saveData.items[key] = (saveData.items[key] || 0) + 1;
      gained.push(key);
    }
    persistSave();
    updateItemButtons();
    return gained;
  }

  /* =========================================================
     2. Web Audio API 효과음
  ========================================================= */
  const Sound = (() => {
    let ctx = null;

    function ensureCtx() {
      if (!saveData.sound) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function tone(freqStart, freqEnd, dur, type, vol, delay) {
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, t);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur * 0.8);
      }
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol || 0.1, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    return {
      playSlide() {
        tone(390, 780, 0.17, 'sine', 0.1);
      },
      playBump() {
        tone(175, 74, 0.14, 'triangle', 0.15);
      },
      playHint() {
        tone(587.3, 587.3, 0.16, 'sine', 0.08, 0);
        tone(880, 880, 0.2, 'sine', 0.08, 0.07);
      },
      playSnip() {
        tone(920, 320, 0.11, 'sawtooth', 0.07, 0);
        tone(680, 260, 0.1, 'triangle', 0.08, 0.05);
      },
      playRewind() {
        tone(320, 620, 0.18, 'triangle', 0.1, 0);
      },
      playXray() {
        tone(440, 880, 0.22, 'sine', 0.08, 0);
        tone(660, 1180, 0.26, 'sine', 0.07, 0.08);
      },
      playReward() {
        [523.25, 659.25, 987.77].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.1, i * 0.075));
      },
      playClear() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f, 0.34, 'triangle', 0.11, i * 0.085));
      },
      playFail() {
        tone(260, 220, 0.2, 'sine', 0.1, 0);
        tone(205, 165, 0.24, 'sine', 0.1, 0.12);
      }
    };
  })();

  /* =========================================================
     3. 기하 유틸 (꼬리 추적 경로 슬라이싱)
  ========================================================= */
  function cellKey(x, y) {
    return x + ',' + y;
  }

  function toPixel(cell) {
    return [cell[0] * CELL + CELL / 2, cell[1] * CELL + CELL / 2];
  }

  function buildSmoothPath(pts, cornerR) {
    if (pts.length < 2) return '';
    let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    if (pts.length === 2) {
      return d + ` L ${pts[1][0].toFixed(2)} ${pts[1][1].toFixed(2)}`;
    }
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const next = pts[i + 1];
      const v1x = prev[0] - curr[0];
      const v1y = prev[1] - curr[1];
      const v2x = next[0] - curr[0];
      const v2y = next[1] - curr[1];
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      const cross = v1x * v2y - v1y * v2x;
      if (len1 < 0.01 || len2 < 0.01 || Math.abs(cross) < 0.01) {
        d += ` L ${curr[0].toFixed(2)} ${curr[1].toFixed(2)}`;
        continue;
      }
      const r = Math.min(cornerR, len1 * 0.45, len2 * 0.45);
      const p1x = curr[0] + (v1x / len1) * r;
      const p1y = curr[1] + (v1y / len1) * r;
      const p2x = curr[0] + (v2x / len2) * r;
      const p2y = curr[1] + (v2y / len2) * r;
      d += ` L ${p1x.toFixed(2)} ${p1y.toFixed(2)} Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${p2x.toFixed(2)} ${p2y.toFixed(2)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
    return d;
  }

  function measurePolyline(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return cum;
  }

  function pointAtDist(pts, cum, dist) {
    if (dist <= 0) return pts[0];
    const total = cum[cum.length - 1];
    if (dist >= total) return pts[pts.length - 1];
    for (let i = 1; i < cum.length; i++) {
      if (dist <= cum[i]) {
        const seg = cum[i] - cum[i - 1];
        const t = seg > 0 ? (dist - cum[i - 1]) / seg : 0;
        return [
          pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t,
          pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t
        ];
      }
    }
    return pts[pts.length - 1];
  }

  function slicePolyline(pts, cum, startDist, endDist) {
    const out = [pointAtDist(pts, cum, startDist)];
    for (let i = 1; i < pts.length - 1; i++) {
      if (cum[i] > startDist + 0.05 && cum[i] < endDist - 0.05) {
        out.push(pts[i]);
      }
    }
    out.push(pointAtDist(pts, cum, endDist));
    return out;
  }

  function buildArrowHeadPoints(tipX, tipY, dx, dy, scale) {
    const px = -dy;
    const py = dx;
    const s = scale || 1;
    const tip = [tipX + dx * 4.2 * s, tipY + dy * 4.2 * s];
    const left = [tipX - dx * 3.1 * s + px * 3.1 * s, tipY - dy * 3.1 * s + py * 3.1 * s];
    const notch = [tipX - dx * 1.5 * s, tipY - dy * 1.5 * s];
    const right = [tipX - dx * 3.1 * s - px * 3.1 * s, tipY - dy * 3.1 * s - py * 3.1 * s];
    return [tip, left, notch, right].map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
  }

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  /* =========================================================
     4. DOM 참조 & 공통 UI 헬퍼
  ========================================================= */
  const screens = {
    start: document.getElementById('screen-start'),
    gallery: document.getElementById('screen-gallery'),
    game: document.getElementById('screen-game')
  };

  const boardWrapEl = document.getElementById('board-canvas-wrap');
  const zoomLayerEl = document.getElementById('board-zoom-layer');
  const svgEl = document.getElementById('puzzle-svg');
  const revealEl = document.getElementById('board-reveal');
  const hudRemaining = document.getElementById('hud-remaining');
  const hudMistakes = document.getElementById('hud-mistakes');
  const hudPipsWrap = document.getElementById('hud-pips');
  let hudPips = [];
  function buildPips() {
    hudPipsWrap.innerHTML = '';
    for (let i = 0; i < MAX_MISTAKES; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      hudPipsWrap.appendChild(pip);
    }
    hudPipsWrap.classList.toggle('many', MAX_MISTAKES > 6);
    hudPips = Array.from(hudPipsWrap.children);
    const failPill = document.getElementById('fail-pill');
    if (failPill) failPill.textContent = T`실수 ${MAX_MISTAKES}회`;
  }
  const gameTitleEl = document.getElementById('game-stage-title');
  const gameDiffBadge = document.getElementById('game-diff-badge');
  const gameBossBadge = document.getElementById('game-boss-badge');
  const gameSubEl = document.getElementById('game-stage-sub');

  const modeBanner = document.getElementById('mode-banner');
  const modeBannerText = document.getElementById('mode-banner-text');
  const btnModeCancel = document.getElementById('btn-mode-cancel');
  const itemUsageLabel = document.getElementById('item-usage-label');

  const modalClear = document.getElementById('modal-clear');
  const modalFail = document.getElementById('modal-fail');
  const modalReward = document.getElementById('modal-reward');
  const btnClearNext = document.getElementById('btn-clear-next');
  const toastEl = document.getElementById('toast');
  const soundBtns = document.querySelectorAll('.js-sound-btn');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  function syncSoundButtons() {
    const on = saveData.sound;
    soundBtns.forEach(btn => {
      btn.classList.toggle('muted', !on);
      const useEl = btn.querySelector('use');
      if (useEl) useEl.setAttribute('href', on ? '#ico-sound' : '#ico-sound-off');
    });
  }

  function openRewardModal(pillText, title, desc, itemKeys) {
    document.getElementById('reward-pill').textContent = pillText;
    document.getElementById('reward-title').textContent = title;
    document.getElementById('reward-desc').textContent = desc;
    const box = document.getElementById('reward-items-showcase');
    box.innerHTML = '';

    itemKeys.forEach((key, idx) => {
      const meta = ITEM_META[key];
      const div = document.createElement('div');
      div.className = 'reward-item-pill';
      div.style.animationDelay = `${idx * 0.08}s`;
      div.innerHTML = `
        <svg width="32" height="32"><use href="${meta.icon}" /></svg>
        <span>${meta.name} +1</span>
      `;
      box.appendChild(div);
    });

    Sound.playReward();
    modalReward.classList.add('open');
  }

  /* =========================================================
     5. 시작 화면 & 갤러리 화면 렌더링
  ========================================================= */
  let galleryFilter = 'all';

  function renderStartScreen() {
    const t = getProgressTotals();
    document.getElementById('start-stage-badge').textContent = T`${t.totalStages}개의 그림 퍼즐`;
    document.getElementById('start-cleared-count').textContent = `${t.clearedCount} / ${t.totalStages}`;
    document.getElementById('start-star-count').textContent = `★ ${t.totalStars} / ${t.maxStars}`;

    const playBtn = document.getElementById('btn-start-play');
    const nextIdx = getNextPlayableIndex();
    const nextSt = STAGES[nextIdx];
    const label = st => `${String(st.id).padStart(2, '0')} ${T(st.name)}`;
    if (t.clearedCount === 0) {
      // 갤러리 순서(섞인 순서)의 첫 판 이름을 그대로 보여 줌
      playBtn.textContent = T`시작하기 · ${label(STAGES[0])}`;
    } else if (t.clearedCount < t.totalStages) {
      if (needsLoginFor(nextIdx)) {
        playBtn.textContent = T`로그인하고 이어서 하기 · ${label(nextSt)}`;
      } else {
        playBtn.textContent = T`이어서 하기 · ${label(nextSt)}`;
      }
    } else {
      playBtn.textContent = T`갤러리 열기 (${t.totalStages}판 모두 완성!)`;
    }
    renderAccountUi();
  }

  /* =========================================================
     5-1. 로그인 / 회원가입 / 계정 UI
  ========================================================= */
  const modalAccount = document.getElementById('modal-account');
  const modalSignup = document.getElementById('modal-signup');

  function renderAccountUi() {
    const st = Auth ? Auth.getState() : null;
    const loginBtn = document.getElementById('btn-start-login');
    const note = document.getElementById('start-account-note');
    const accBtn = document.getElementById('btn-account');
    if (!authActive()) {
      loginBtn.style.display = 'none';
      note.style.display = 'none';
      accBtn.classList.remove('signed-in');
      accBtn.innerHTML = '<svg width="20" height="20"><use href="#ico-user" /></svg>';
      return;
    }
    if (isLoggedIn() && st && st.user) {
      loginBtn.style.display = 'none';
      note.style.display = 'block';
      const name = (st.profile && st.profile.nickname) || st.user.displayName || T('플레이어');
      note.textContent = T`${name}님 · 진행 상황이 계정에 저장되고 있어요${st.isAdmin ? T(' · 관리자') : ''}`;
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
    const pill = document.getElementById('account-pill');
    const title = document.getElementById('account-title');
    const desc = document.getElementById('account-desc');
    const profileBox = document.getElementById('account-profile');
    const googleBtn = document.getElementById('btn-account-google');
    const logoutBtn = document.getElementById('btn-account-logout');
    const adminBtn = document.getElementById('btn-account-admin');

    if (isLoggedIn() && st && st.user) {
      const name = (st.profile && st.profile.nickname) || st.user.displayName || T('플레이어');
      pill.textContent = st.isAdmin ? 'ADMIN' : 'MY ACCOUNT';
      title.textContent = T('내 계정');
      const t = getProgressTotals();
      desc.textContent = T`완성 ${t.clearedCount} / ${t.totalStages} · ★ ${t.totalStars} — 다음에 접속해도 이어서 할 수 있어요`;
      profileBox.style.display = 'flex';
      document.getElementById('account-avatar').textContent = name.slice(0, 1).toUpperCase();
      document.getElementById('account-name').textContent = name;
      document.getElementById('account-email').textContent = st.user.email;
      googleBtn.style.display = 'none';
      logoutBtn.style.display = 'inline-flex';
      adminBtn.style.display = st.isAdmin ? 'inline-flex' : 'none';
    } else {
      pill.textContent = 'LOGIN';
      title.textContent = reason === 'locked' ? T('로그인이 필요해요') : T('로그인 / 회원가입');
      desc.innerHTML =
        (reason === 'locked'
          ? T`로그인 없이 ${GUEST_STAGE_LIMIT}스테이지까지 체험할 수 있어요.<br />`
          : '') + T('구글 계정으로 로그인하면 모든 스테이지가 열리고<br />깬 곳까지 저장돼서 다음에 이어서 할 수 있어요.<br />처음이라면 바로 회원가입으로 이어져요.');
      profileBox.style.display = 'none';
      googleBtn.style.display = 'inline-flex';
      logoutBtn.style.display = 'none';
      adminBtn.style.display = 'none';
    }
    modalAccount.classList.add('open');
  }

  async function startGoogleLogin() {
    if (!authActive()) {
      showToast(T('로그인 준비 중이에요 (Firebase 설정 필요)'));
      return;
    }
    try {
      await Auth.signIn();
      modalAccount.classList.remove('open');
    } catch (err) {
      const code = err && err.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      if (code === 'auth/unauthorized-domain') {
        showToast(T('이 주소가 Firebase 승인 도메인에 없어요'));
      } else {
        showToast(T('로그인에 실패했어요. 잠시 후 다시 시도해 주세요'));
      }
      console.error('[login]', err);
    }
  }

  // 로그인 상태가 바뀌면 진행 상황을 계정 기준으로 다시 불러옴
  let authSeq = 0;
  async function onAuthState(st) {
    const seq = ++authSeq;
    const uid = st.user ? st.user.uid : null;

    if (uid && st.needsSignup) {
      const input = document.getElementById('signup-nickname');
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
        merged.sound = saveData.sound;
        saveData = merged;
        persistSave();
      } else {
        currentUid = null;
        const sound = saveData.sound;
        saveData = loadSave();
        saveData.sound = sound;
      }
      syncSoundButtons();
      updateItemButtons();
      if (screens.game.classList.contains('active') && needsLoginFor(currentStageIndex)) {
        cancelPendingTimers();
        showScreen('gallery');
      }
    }
    if (screens.start.classList.contains('active')) renderStartScreen();
    if (screens.gallery.classList.contains('active')) renderGallery();
    renderAccountUi();
    if (modalAccount.classList.contains('open') && uid) openAccountModal();
  }

  function createStageCard(stage, idx) {
    const rec = getStageRecord(stage.id);
    const unlocked = isStageUnlocked(idx);
    const card = document.createElement('button');
    card.type = 'button';

    const numLabel = String(stage.id).padStart(2, '0');
    const bossClass = stage.boss ? ' boss-card' : '';
    const shortDiff = stage.diff === 2 ? T('매우어려움') : T(stage.difficultyLabel);
    let topBadges = `<span class="mini-badge diff-${stage.diff}">${shortDiff}</span>`;
    if (stage.boss) topBadges = `<span class="mini-badge boss">BOSS</span>` + topBadges;
    if (stage.isNew) topBadges += `<span class="mini-badge new">NEW</span>`;
    if (!unlocked && !rec.cleared) {
      topBadges += `<svg width="11" height="11" style="color:#7d839e;"><use href="#ico-lock" /></svg>`;
    }

    if (rec.cleared) {
      card.className = 'stage-card cleared' + bossClass;
      let starsHtml = '';
      for (let i = 1; i <= 3; i++) {
        starsHtml += `<svg width="11" height="11"><use href="#icon-star" fill="${i <= rec.bestStars ? '#f4c430' : '#343952'}" /></svg>`;
      }
      card.innerHTML = `
        <span class="stage-num">${numLabel}</span>
        <span class="stage-top-badges">${topBadges}</span>
        <div class="stage-thumb">
          ${stage.artSvg}
          <span class="cleared-ribbon">✓ ${T('클리어')}</span>
        </div>
        <div class="stage-meta">
          <span class="stage-label">${T(stage.name)}</span>
          <div class="mini-stars">${starsHtml}</div>
          <span class="replay-pill">${T('다시 도전')}</span>
        </div>
      `;
      card.addEventListener('click', () => openStage(idx));
    } else if (unlocked) {
      card.className = 'stage-card playable' + bossClass;
      card.innerHTML = `
        <span class="stage-num">${numLabel}</span>
        <span class="stage-top-badges">${topBadges}</span>
        <div class="stage-thumb" style="color:#cdd2ea;">${stage.silhouetteSvg}</div>
        <div class="stage-meta">
          <span class="play-pill">PLAY</span>
        </div>
      `;
      card.addEventListener('click', () => openStage(idx));
    } else {
      card.className = 'stage-card locked' + bossClass;
      card.innerHTML = `
        <span class="stage-num">${numLabel}</span>
        <span class="stage-top-badges">${topBadges}</span>
        <div class="stage-thumb" style="color:#464c68;">${stage.silhouetteSvg}</div>
        <div class="stage-meta">
          <span class="stage-label">${needsLoginFor(idx) ? T('로그인') : '???'}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        if (needsLoginFor(idx)) {
          openAccountModal('locked');
        } else {
          showToast(T('이전 그림을 완성하면 열려요'));
        }
      });
    }
    return card;
  }

  function renderGallery() {
    const scrollEl = document.getElementById('gallery-scroll');
    scrollEl.innerHTML = '';

    const t = getProgressTotals();
    document.getElementById('gallery-stars').textContent = `${t.totalStars} / ${t.maxStars}`;
    document.getElementById('gallery-progress').textContent = `${t.clearedCount} / ${t.totalStages}`;

    if (galleryFilter === 'all') {
      // 전체 보기: 1~50판 순차 해금 순서 그대로 10판씩 표시 (난이도 랜덤 혼합)
      const CHAPTER_SIZE = 10;
      for (let start = 0; start < STAGES.length; start += CHAPTER_SIZE) {
        const chunk = STAGES.slice(start, start + CHAPTER_SIZE).map((st, offset) => ({ st, idx: start + offset }));
        if (chunk.length === 0) continue;
        const firstId = chunk[0].st.id;
        const lastId = chunk[chunk.length - 1].st.id;
        const sec = document.createElement('div');
        sec.className = 'gallery-section';
        sec.innerHTML = `
          <div class="section-header">
            <span class="section-title">
              <span class="chapter-badge">CHAPTER ${Math.floor(start / CHAPTER_SIZE) + 1}</span>
              <span>${T`${firstId}~${lastId}판`}</span>
            </span>
            <span class="section-sub">${T('난이도 랜덤 · 순차 해금')}</span>
          </div>
        `;
        const grid = document.createElement('div');
        grid.className = 'gallery-grid';
        chunk.forEach(({ st, idx }) => grid.appendChild(createStageCard(st, idx)));
        sec.appendChild(grid);
        scrollEl.appendChild(sec);
      }
    } else {
      const diffIdx = Number(galleryFilter);
      const stagesInTier = STAGES.map((st, idx) => ({ st, idx })).filter(x => x.st.diff === diffIdx);
      if (stagesInTier.length > 0) {
        const meta = DIFFICULTIES[diffIdx];
        const sec = document.createElement('div');
        sec.className = 'gallery-section';
        sec.innerHTML = `
          <div class="section-header">
            <span class="section-title">
              <span class="diff-badge diff-${diffIdx}">${T(meta.label)}</span>
              <span>${T`총 ${stagesInTier.length}판`}</span>
            </span>
            <span class="section-sub">${T`줄 ${meta.minLines}~${meta.maxLines}개`}</span>
          </div>
        `;
        const grid = document.createElement('div');
        grid.className = 'gallery-grid';
        stagesInTier.forEach(({ st, idx }) => grid.appendChild(createStageCard(st, idx)));
        sec.appendChild(grid);
        scrollEl.appendChild(sec);
      }
    }

    // 갤러리 맨 끝에 "${T('다음 주 공개 예정')}" 잠금 카드 10장 표시
    if (galleryFilter === 'all') {
      const upcomingSec = document.createElement('div');
      upcomingSec.className = 'gallery-section';
      upcomingSec.innerHTML = `
        <div class="section-header">
          <span class="section-title">
            <span class="diff-badge" style="background:#282c3f;color:#9aa1bd;">COMING SOON</span>
            <span>${T('다음 주 공개 예정')}</span>
          </span>
          <span class="section-sub">${T`+${UPCOMING_COUNT}판 추가 예정`}</span>
        </div>
      `;
      const grid = document.createElement('div');
      grid.className = 'gallery-grid';
      const nextStartId = STAGES.length + 1;
      for (let i = 0; i < UPCOMING_COUNT; i++) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'stage-card upcoming';
        const num = String(nextStartId + i).padStart(2, '0');
        card.innerHTML = `
          <span class="stage-num">${num}</span>
          <span class="stage-top-badges"><svg width="12" height="12" style="color:#6d7491;"><use href="#ico-lock" /></svg></span>
          <div class="stage-thumb" style="color:#565d7c;">
            <svg viewBox="0 0 64 64" width="46" height="46">
              <rect x="10" y="10" width="44" height="44" rx="10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-dasharray="5 4"/>
              <text x="32" y="38" text-anchor="middle" font-size="22" font-weight="900" fill="currentColor">?</text>
            </svg>
          </div>
          <div class="stage-meta">
            <span class="stage-label">${T('다음 주 공개')}</span>
          </div>
        `;
        card.addEventListener('click', () => {
          showToast(T('다음 주 업데이트로 새 그림 10판이 추가돼요!'));
        });
        grid.appendChild(card);
      }
      upcomingSec.appendChild(grid);
      scrollEl.appendChild(upcomingSec);
    }
  }

  function showScreen(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
    if (name === 'start') renderStartScreen();
    if (name === 'gallery') renderGallery();
  }

  /* =========================================================
     6. 보드 확대 / 드래그 팬 (빽빽한 고난도 판 대응)
  ========================================================= */
  // 휴대폰: 브라우저 기본 확대(두 손가락)로 화면 전체를 키움
  // PC: 마우스 휠로 확대, 끌어서 이동 / 공통: 오른쪽 위 −, 1×, + 버튼
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4;
  let zoomScale = 1;
  let panX = 0;
  let panY = 0;
  let panMovedDist = 0; // 줄 탭과 끌기를 구분 (6px 넘게 움직였으면 탭 아님)

  const activePointers = new Map(); // pointerId → {x, y}
  let gesture = null; // 진행 중인 끌기/핀치 시작 상태

  function clampZoom(v) {
    return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v));
  }

  function applyZoomTransform() {
    const w = boardWrapEl.clientWidth || 330;
    const h = boardWrapEl.clientHeight || 330;
    const maxX = Math.max(0, ((zoomScale - 1) * w) / 2);
    const maxY = Math.max(0, ((zoomScale - 1) * h) / 2);
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
    zoomLayerEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomScale})`;
    const label = Math.round(zoomScale * 10) / 10;
    document.getElementById('btn-zoom-reset').textContent = `${label % 1 === 0 ? label : label.toFixed(1)}×`;
  }

  function resetZoom() {
    zoomScale = 1;
    panX = 0;
    panY = 0;
    applyZoomTransform();
  }

  // 화면의 한 점(clientX/Y)을 게임판 가운데 기준 좌표로
  function wrapPoint(x, y) {
    const r = boardWrapEl.getBoundingClientRect();
    return { x: x - (r.left + r.width / 2), y: y - (r.top + r.height / 2) };
  }

  // 손가락(커서) 아래 지점이 그대로 있도록 확대 배율을 바꿉니다
  function zoomAt(newScale, clientX, clientY, fromScale, fromPanX, fromPanY) {
    const p = wrapPoint(clientX, clientY);
    const s0 = fromScale == null ? zoomScale : fromScale;
    const px = fromPanX == null ? panX : fromPanX;
    const py = fromPanY == null ? panY : fromPanY;
    const s1 = clampZoom(newScale);
    panX = p.x - ((p.x - px) / s0) * s1;
    panY = p.y - ((p.y - py) / s0) * s1;
    zoomScale = s1;
    applyZoomTransform();
  }

  function startGesture() {
    const pts = [...activePointers.values()];
    if (pts.length >= 2) {
      const [a, b] = pts;
      gesture = {
        type: 'pinch',
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
        scale: zoomScale,
        panX,
        panY
      };
      panMovedDist = 999; // 핀치 중에 손가락을 떼도 줄이 눌리지 않게
    } else if (pts.length === 1) {
      gesture = { type: 'pan', x: pts[0].x, y: pts[0].y, panX, panY };
    } else {
      gesture = null;
    }
  }

  // 휴대폰(터치)은 브라우저 기본 확대로 화면 전체를 키웁니다.
  // 게임판 자체 확대/끌기는 PC 마우스용이에요.
  boardWrapEl.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') {
      if (activePointers.size === 0) panMovedDist = 0;
      return;
    }
    if (e.target.closest('.zoom-controls')) return;
    if (activePointers.size === 0) panMovedDist = 0;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    startGesture();
  });

  window.addEventListener('pointermove', e => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!gesture) return;
    if (gesture.type === 'pinch' && activePointers.size >= 2) {
      const [a, b] = [...activePointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      // 처음 두 손가락 가운데 지점을 기준으로 확대하고, 가운데가 움직인 만큼 이동
      zoomAt(gesture.scale * (dist / gesture.dist), gesture.midX, gesture.midY, gesture.scale, gesture.panX, gesture.panY);
      panX += midX - gesture.midX;
      panY += midY - gesture.midY;
      applyZoomTransform();
    } else if (gesture.type === 'pan') {
      const dx = e.clientX - gesture.x;
      const dy = e.clientY - gesture.y;
      panMovedDist = Math.max(panMovedDist, Math.hypot(dx, dy));
      if (zoomScale > 1 && panMovedDist > 5) {
        panX = gesture.panX + dx;
        panY = gesture.panY + dy;
        applyZoomTransform();
      }
    }
  });

  function endPointer(e) {
    if (!activePointers.delete(e.pointerId)) return;
    // 두 손가락 중 하나를 떼면 남은 손가락으로 이어서 끌 수 있게
    startGesture();
  }
  // 줄의 pointerup이 stopPropagation 하므로 capture 단계에서 먼저 받습니다
  window.addEventListener('pointerup', endPointer, true);
  window.addEventListener('pointercancel', endPointer, true);

  /* ---------- 판 탭 판정 ----------
     휴대폰에서는 줄이 아주 가늘게 그려져서 선 위를 정확히 누르기 어려워요.
     그래서 누른 곳의 칸에 줄이 있으면 그 줄, 없으면 손가락 크기(약 32px) 안에서
     가장 가까운 줄을 골라 눌러 줍니다. 줄 몸통 어디를 눌러도 됩니다. */
  const TAP_RADIUS_PX = 16; // 화면 기준 손가락 반경
  const TAP_MOVE_PX = 10; // 이만큼 넘게 움직이면 스크롤/끌기로 보고 무시
  let tapStart = null;

  function distToSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    let t = len ? ((px - ax) * dx + (py - ay) * dy) / len : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = ax + t * dx - px, cy = ay + t * dy - py;
    return cx * cx + cy * cy;
  }

  function snakeAtPoint(clientX, clientY) {
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return null;
    const pt = svgEl.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(ctm.inverse());

    // 1) 누른 칸에 줄이 있으면 그 줄
    const cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
    const owner = occupied.get(cellKey(cx, cy));
    if (owner !== undefined) {
      const s = snakes[owner];
      if (s && s.alive && !s.moving) return s;
    }

    // 2) 아니면 손가락 반경 안에서 가장 가까운 줄
    const vvScale = (window.visualViewport && window.visualViewport.scale) || 1;
    const unitsPerPx = 1 / (Math.hypot(ctm.a, ctm.b) || 1);
    const radius = Math.max(CELL * 0.75, (TAP_RADIUS_PX / vvScale) * unitsPerPx);
    let best = null;
    let bestD = radius * radius;
    for (let i = 0; i < snakes.length; i++) {
      const s = snakes[i];
      if (!s.alive || s.moving || !s.bodyPts) continue;
      const pts = s.bodyPts;
      for (let k = 1; k < pts.length; k++) {
        const d = distToSegSq(p.x, p.y, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
    }
    return best;
  }

  boardWrapEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.zoom-controls')) return;
    if (!e.isPrimary) {
      tapStart = null; // 두 손가락(확대)이면 탭 아님
      return;
    }
    tapStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  boardWrapEl.addEventListener('pointercancel', () => {
    tapStart = null;
  });
  boardWrapEl.addEventListener('pointerup', e => {
    const start = tapStart;
    tapStart = null;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_MOVE_PX) return;
    if (e.pointerType !== 'touch' && panMovedDist > 6) return;
    const s = snakeAtPoint(e.clientX, e.clientY);
    if (s) onSnakeTap(s);
  });

  // PC 마우스 휠 확대 (커서 위치 기준)
  boardWrapEl.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
      zoomAt(zoomScale * factor, e.clientX, e.clientY);
    },
    { passive: false }
  );


  /* =========================================================
     7. 게임 플레이 상태 및 보드 렌더링
  ========================================================= */
  let currentStageIndex = 0;
  let currentStage = null;
  let snakes = [];
  let occupied = new Map();
  let mistakes = 0;
  let itemsUsedThisStage = 0;
  let scissorsMode = false;
  let xrayTimer = null;
  let startTime = 0;
  let gameEnded = false;
  let hintedId = null;
  let pendingTimers = [];

  // 현재 판의 스케일 맞춤 선 두께 파라미터
  let curLineW = 3.0;
  let curArrowScale = 1.0;
  let curCornerR = 4.2;

  function cancelPendingTimers() {
    pendingTimers.forEach(t => clearTimeout(t));
    pendingTimers = [];
    if (xrayTimer) {
      clearTimeout(xrayTimer);
      xrayTimer = null;
    }
  }

  const darkColorCache = new Map();
  function boostColorForDark(hex) {
    if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex;
    if (darkColorCache.has(hex)) return darkColorCache.get(hex);
    let r, g, b;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16) / 255;
      g = parseInt(hex[2] + hex[2], 16) / 255;
      b = parseInt(hex[3] + hex[3], 16) / 255;
    } else {
      r = parseInt(hex.slice(1, 3), 16) / 255;
      g = parseInt(hex.slice(3, 5), 16) / 255;
      b = parseInt(hex.slice(5, 7), 16) / 255;
    }
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    let l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    // 어두운 바탕(#0F1119)에서 채도를 올리고, 너무 어두운 색은 또렷한 밝은 슬레이트/빛감으로 보정
    if (l < 0.28) {
      if (s < 0.2) {
        h = 222 / 360;
        s = 0.28;
        l = 0.44 + l * 0.55;
      } else {
        s = Math.min(1, s * 1.25 + 0.14);
        l = Math.max(0.44, l * 1.55);
      }
    } else if (s >= 0.12) {
      s = Math.min(1, s * 1.26 + 0.1);
      l = l < 0.56 ? Math.min(0.64, l + 0.08) : Math.min(0.88, l + 0.03);
    } else {
      l = Math.max(0.76, l);
    }
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    let nr, ng, nb;
    if (s === 0) {
      nr = ng = nb = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      nr = hue2rgb(p, q, h + 1 / 3);
      ng = hue2rgb(p, q, h);
      nb = hue2rgb(p, q, h - 1 / 3);
    }
    const toHex = v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
    const out = '#' + toHex(nr) + toHex(ng) + toHex(nb);
    darkColorCache.set(hex, out);
    return out;
  }

  function updateSnakeVisual(s, offset) {
    const sliced = slicePolyline(s.trackPts, s.trackCum, offset, offset + s.bodyLen);
    const last = sliced[sliced.length - 1];
    const d = buildSmoothPath(sliced, curCornerR);
    s.outlineEl.setAttribute('d', d);
    s.lineEl.setAttribute('d', d);
    s.hitEl.setAttribute('d', d);

    const prev = sliced[sliced.length - 2] || last;
    const vx = last[0] - prev[0];
    const vy = last[1] - prev[1];
    const vlen = Math.hypot(vx, vy);
    const hx = vlen > 0.01 ? vx / vlen : s.dir[0];
    const hy = vlen > 0.01 ? vy / vlen : s.dir[1];
    const ptsStr = buildArrowHeadPoints(last[0], last[1], hx, hy, curArrowScale);
    s.headOutlineEl.setAttribute('points', ptsStr);
    s.headEl.setAttribute('points', ptsStr);
    if (s.glowEl) {
      s.glowEl.setAttribute('cx', (last[0] + hx * 2.2 * curArrowScale).toFixed(2));
      s.glowEl.setAttribute('cy', (last[1] + hy * 2.2 * curArrowScale).toFixed(2));
    }
  }

  function updateHud() {
    const remCount = snakes.filter(s => s.alive).length;
    hudRemaining.textContent = String(remCount);
    hudMistakes.textContent = `${mistakes}/${MAX_MISTAKES}`;
    hudPips.forEach((pip, idx) => pip.classList.toggle('hit', idx < mistakes));
  }

  function updateItemButtons() {
    const isExtreme = currentStage && currentStage.diff === 3;
    const limitReached = itemsUsedThisStage >= MAX_ITEMS_PER_STAGE;

    itemUsageLabel.textContent =
      itemsUsedThisStage > 0
        ? T`아이템 사용 ${itemsUsedThisStage} / ${MAX_ITEMS_PER_STAGE} (최대 ★2)`
        : T`아이템 사용 0 / ${MAX_ITEMS_PER_STAGE} (사용 시 최대 ★2)`;

    ITEM_KEYS.forEach(key => {
      const btn = document.getElementById(`btn-item-${key}`);
      const cntEl = document.getElementById(`count-${key}`);
      if (!btn || !cntEl) return;
      const cnt = saveData.items[key] || 0;
      cntEl.textContent = String(cnt);

      const isLockedScissors = key === 'scissors' && isExtreme;
      if (key === 'scissors') {
        document.getElementById('lock-scissors').style.display = isLockedScissors ? 'inline-flex' : 'none';
      }

      btn.classList.toggle('locked-item', !!isLockedScissors);
      btn.classList.toggle('empty', !isLockedScissors && (cnt <= 0 || limitReached));
      btn.classList.toggle('active-mode', key === 'scissors' && scissorsMode);
    });
  }

  function setScissorsMode(active) {
    scissorsMode = active;
    boardWrapEl.classList.toggle('scissors-cursor', active);
    if (active) {
      modeBanner.style.display = 'flex';
      modeBanner.className = 'mode-banner scissors-active';
      modeBannerText.textContent = T('가위 모드: 막혀 있어도 자를 줄을 하나 눌러 주세요');
      btnModeCancel.style.display = 'inline-block';
    } else if (!xrayTimer) {
      modeBanner.style.display = 'none';
    }
    updateItemButtons();
  }

  function clearHint() {
    if (hintedId !== null) {
      const prev = snakes[hintedId];
      if (prev && prev.el) prev.el.classList.remove('hinted');
      hintedId = null;
    }
  }

  function clearXrayVisual() {
    snakes.forEach(s => {
      if (s.el) s.el.classList.remove('xray-free');
    });
    if (xrayTimer) {
      clearTimeout(xrayTimer);
      xrayTimer = null;
    }
    if (!scissorsMode) {
      modeBanner.style.display = 'none';
    }
  }

  function openStage(stageIndex) {
    if (needsLoginFor(stageIndex)) {
      openAccountModal('locked');
      return;
    }
    currentStageIndex = stageIndex;
    currentStage = Generator.getStageWithBoard(stageIndex);
    MAX_MISTAKES = MISTAKES_BY_DIFF[currentStage.diff] || MISTAKES_BY_DIFF[0];
    buildPips();
    startCurrentStage();
    showScreen('game');
  }

  function startCurrentStage() {
    cancelPendingTimers();
    setScissorsMode(false);
    resetZoom();

    modalClear.classList.remove('open');
    modalFail.classList.remove('open');
    revealEl.classList.remove('show');
    revealEl.innerHTML = currentStage.artSvg;
    svgEl.innerHTML = '';

    const rec = getStageRecord(currentStage.id);
    const numLabel = String(currentStage.id).padStart(2, '0');
    gameTitleEl.textContent = `${numLabel} · ${T(currentStage.name)}`;
    gameDiffBadge.textContent = T(currentStage.difficultyLabel);
    gameDiffBadge.className = `diff-badge diff-${currentStage.diff}`;
    gameBossBadge.style.display = currentStage.boss ? 'inline-block' : 'none';
    if (rec.cleared) {
      gameSubEl.textContent = T`✓ 클리어 완료 (최고 ★${rec.bestStars}) · 다시 도전 중`;
    } else {
      gameSubEl.textContent = currentStage.boss
        ? T('보스 판! 깨면 아이템 상자(3개) 지급')
        : T('막히지 않은 줄을 눌러 밖으로 빼내세요');
    }

    boardWrapEl.classList.toggle('boss-board', !!currentStage.boss);

    const pad = 18;
    const boardW = currentStage.gridW * CELL;
    const boardH = currentStage.gridH * CELL;
    const maxDim = Math.max(currentStage.gridW, currentStage.gridH);
    svgEl.setAttribute('viewBox', `${-pad} ${-pad} ${boardW + pad * 2} ${boardH + pad * 2}`);

    // 화면상 항상 2~3px 가는 선으로 선명하게 보이도록 SVG 유저 단위 선 두께 자동 맞춤
    curLineW = Math.max(2.8, Math.min(5.2, (maxDim * CELL) / 142));
    curArrowScale = Math.max(1.0, curLineW / 2.9);
    curCornerR = 4.4;
    const hitW = Math.max(13, curLineW * 3.4);

    svgEl.style.setProperty('--blocked-outline-w', (curLineW * 2.55).toFixed(1) + 'px');
    svgEl.style.setProperty('--blocked-line-w', (curLineW * 1.38).toFixed(1) + 'px');
    svgEl.style.setProperty('--blocked-head-w', (curLineW * 1.15).toFixed(1) + 'px');
    svgEl.style.setProperty('--hint-outline-w', (curLineW * 2.2).toFixed(1) + 'px');
    svgEl.style.setProperty('--hint-outline-max', (curLineW * 3.1).toFixed(1) + 'px');

    snakes = [];
    occupied = new Map();
    mistakes = 0;
    itemsUsedThisStage = 0;
    gameEnded = false;
    hintedId = null;
    startTime = Date.now();

    const maxSpan = Math.max(boardW, boardH);
    const exitDist = maxSpan + 280;

    currentStage.snakes.forEach((item, id) => {
      const cells = item.cells;
      const dir = item.dir;
      const color = boostColorForDark(item.color);
      const basePts = cells.map(toPixel);
      const headPt = basePts[basePts.length - 1];
      const trackPts = [...basePts, [headPt[0] + dir[0] * exitDist, headPt[1] + dir[1] * exitDist]];
      const trackCum = measurePolyline(trackPts);
      const bodyLen = measurePolyline(basePts)[basePts.length - 1];

      const g = createSvgEl('g', { class: 'snake-group', 'data-id': id });
      const outlineEl = createSvgEl('path', { class: 'snake-outline' });
      const headOutlineEl = createSvgEl('polygon', { class: 'snake-head-outline' });
      // 화살표 머리 번짐(glow) 효과는 방향이 잘 안 보여서 제거함
      const glowEl = null;
      const lineEl = createSvgEl('path', {
        class: 'snake-line',
        stroke: color,
        'stroke-width': curLineW.toFixed(2)
      });
      const headEl = createSvgEl('polygon', { class: 'snake-head', fill: color });
      const hitEl = createSvgEl('path', { class: 'snake-hit', 'stroke-width': hitW.toFixed(1) });

      g.appendChild(outlineEl);
      g.appendChild(headOutlineEl);
      g.appendChild(lineEl);
      g.appendChild(headEl);
      g.appendChild(hitEl);
      svgEl.appendChild(g);

      const snakeObj = {
        id,
        cells,
        dir,
        color,
        trackPts,
        trackCum,
        bodyLen,
        alive: true,
        moving: false,
        el: g,
        outlineEl,
        headOutlineEl,
        glowEl,
        lineEl,
        headEl,
        hitEl
      };

      updateSnakeVisual(snakeObj, 0);
      cells.forEach(([x, y]) => occupied.set(cellKey(x, y), id));

      // 줄 누르기는 판 전체에서 한 번에 판정해요 (아래 '판 탭 판정' 참고)
      snakeObj.bodyPts = basePts;

      snakes.push(snakeObj);
    });

    updateHud();
    updateItemButtons();
  }

  /* =========================================================
     8. 줄 탭 동작: 가위 절단 / 탈출 / 부딪힘
  ========================================================= */
  function removeSnakeImmediately(s) {
    if (hintedId === s.id) clearHint();
    s.alive = false;
    s.moving = true;
    s.el.classList.remove('xray-free', 'blocked', 'hinted');
    s.cells.forEach(([x, y]) => {
      if (occupied.get(cellKey(x, y)) === s.id) occupied.delete(cellKey(x, y));
    });
    updateHud();
  }

  function onSnakeTap(s) {
    if (gameEnded || !s.alive || s.moving) return;

    // 가위 모드: 막혀 있어도 즉시 잘라 없앰!
    if (scissorsMode) {
      if ((saveData.items.scissors || 0) <= 0 || itemsUsedThisStage >= MAX_ITEMS_PER_STAGE) {
        setScissorsMode(false);
        return;
      }
      saveData.items.scissors--;
      itemsUsedThisStage++;
      persistSave();
      setScissorsMode(false);

      removeSnakeImmediately(s);
      s.el.classList.add('snipped');
      Sound.playSnip();
      const rmTimer = setTimeout(() => s.el.remove(), 300);
      pendingTimers.push(rmTimer);

      if (snakes.every(item => !item.alive)) {
        gameEnded = true;
        triggerClearSequence();
      }
      return;
    }

    const blockStep = Validator.getBlockingDistance(
      s,
      occupied,
      currentStage.gridW,
      currentStage.gridH
    );

    if (blockStep === 0) {
      removeSnakeImmediately(s);
      s.el.classList.add('moving');
      Sound.playSlide();
      animateEscape(s);

      if (snakes.every(item => !item.alive)) {
        gameEnded = true;
        triggerClearSequence();
      }
    } else {
      s.moving = true;
      s.el.classList.remove('blocked');
      void s.el.getBoundingClientRect();
      s.el.classList.add('blocked');
      svgEl.appendChild(s.el);

      mistakes++;
      Sound.playBump();
      updateHud();

      const bumpDist = blockStep === 1 ? 6 : Math.min((blockStep - 1) * CELL + 6, 24);

      animateBump(s, bumpDist, () => {
        s.moving = false;
        const removeTimer = setTimeout(() => {
          if (s.el) s.el.classList.remove('blocked');
        }, 420);
        pendingTimers.push(removeTimer);

        if (mistakes >= MAX_MISTAKES && !gameEnded) {
          gameEnded = true;
          clearHint();
          clearXrayVisual();
          setScissorsMode(false);
          const failTimer = setTimeout(() => {
            Sound.playFail();
            modalFail.classList.add('open');
          }, 240);
          pendingTimers.push(failTimer);
        }
      });
    }
  }

  function animateEscape(s) {
    const maxSpan = Math.max(currentStage.gridW, currentStage.gridH) * CELL;
    const totalTravel = s.bodyLen + maxSpan + 40;
    const duration = 340;
    const t0 = performance.now();

    function frame(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ease = p < 0.25 ? 2 * p * p : 0.125 + (p - 0.25) * 1.1667;
      const offset = Math.min(totalTravel, ease * totalTravel);
      updateSnakeVisual(s, offset);

      if (p > 0.72) {
        s.el.style.opacity = String(Math.max(0, 1 - (p - 0.72) / 0.28));
      }

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        s.el.remove();
      }
    }
    requestAnimationFrame(frame);
  }

  function animateBump(s, bumpDist, onDone) {
    const goMs = 85;
    const backMs = 175;
    const totalMs = goMs + backMs;
    const t0 = performance.now();

    function frame(now) {
      const elapsed = now - t0;
      let offset = 0;
      if (elapsed < goMs) {
        const p = elapsed / goMs;
        offset = bumpDist * (1 - Math.pow(1 - p, 2));
      } else if (elapsed < totalMs) {
        const p = (elapsed - goMs) / backMs;
        offset = bumpDist * (1 - p) * (1 - p);
      } else {
        updateSnakeVisual(s, 0);
        onDone();
        return;
      }
      updateSnakeVisual(s, offset);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* =========================================================
     9. 4가지 아이템 사용 로직 (판당 최대 2개 / 극한 가위 금지)
  ========================================================= */
  function useItem(key) {
    if (gameEnded || !currentStage) return;

    // 극한(43~50판)에서는 가위 사용 불가
    if (key === 'scissors' && currentStage.diff === 3) {
      showToast(T('극한 난이도에서는 가위를 쓸 수 없어요'));
      return;
    }

    // 가위 모드 토글 취소
    if (key === 'scissors' && scissorsMode) {
      setScissorsMode(false);
      return;
    }

    if (itemsUsedThisStage >= MAX_ITEMS_PER_STAGE) {
      showToast(T`한 판에 아이템은 최대 ${MAX_ITEMS_PER_STAGE}개까지 쓸 수 있어요`);
      return;
    }

    if ((saveData.items[key] || 0) <= 0) {
      showToast(T`${ITEM_META[key].name} 아이템이 부족해요 · 무료로 받아 보세요`);
      return;
    }

    if (key === 'magnifier') {
      const freeSnakes = snakes.filter(
        s =>
          s.alive &&
          !s.moving &&
          Validator.getBlockingDistance(s, occupied, currentStage.gridW, currentStage.gridH) === 0
      );
      if (freeSnakes.length === 0) return;
      clearHint();
      const pick = freeSnakes[Math.floor(Math.random() * freeSnakes.length)];
      hintedId = pick.id;
      pick.el.classList.add('hinted');
      svgEl.appendChild(pick.el);

      saveData.items.magnifier--;
      itemsUsedThisStage++;
      persistSave();
      updateItemButtons();
      Sound.playHint();
      return;
    }

    if (key === 'scissors') {
      setScissorsMode(true);
      return;
    }

    if (key === 'rewind') {
      if (mistakes <= 0) {
        showToast(T('되돌릴 실수가 없어요'));
        return;
      }
      mistakes--;
      saveData.items.rewind--;
      itemsUsedThisStage++;
      persistSave();
      updateHud();
      updateItemButtons();
      Sound.playRewind();
      showToast(T('방금 실수 1회를 되돌렸어요!'));
      return;
    }

    if (key === 'xray') {
      const freeSnakes = snakes.filter(
        s =>
          s.alive &&
          !s.moving &&
          Validator.getBlockingDistance(s, occupied, currentStage.gridW, currentStage.gridH) === 0
      );
      if (freeSnakes.length === 0) return;

      setScissorsMode(false);
      clearXrayVisual();
      freeSnakes.forEach(s => {
        s.el.classList.add('xray-free');
        svgEl.appendChild(s.el);
      });

      saveData.items.xray--;
      itemsUsedThisStage++;
      persistSave();
      updateItemButtons();
      Sound.playXray();

      modeBanner.style.display = 'flex';
      modeBanner.className = 'mode-banner xray-active';
      modeBannerText.textContent = T`투시경: 빠질 수 있는 ${freeSnakes.length}줄 표시 중 (3초)`;
      btnModeCancel.style.display = 'none';

      xrayTimer = setTimeout(() => {
        clearXrayVisual();
      }, 3000);
    }
  }

  /* =========================================================
     10. 클리어 시 별 계산(아이템 사용 시 최대 2별) + 보상 지급
  ========================================================= */
  function triggerClearSequence() {
    clearHint();
    clearXrayVisual();
    setScissorsMode(false);
    resetZoom();

    const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const baseStars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
    // 아이템을 쓰고 깨면 별은 최대 2개
    const stars = itemsUsedThisStage > 0 ? Math.min(2, baseStars) : baseStars;

    const key = String(currentStage.id);
    const prev = getStageRecord(currentStage.id);
    saveData.stages[key] = {
      cleared: true,
      bestStars: Math.max(prev.bestStars || 0, stars),
      bestTime: prev.bestTime ? Math.min(prev.bestTime, elapsedSec) : elapsedSec
    };
    persistSave();

    // 보상 지급 계산: 보스 클리어(상자 3개) + 별 3개 클리어(1개)
    const gainedItems = [];
    const rewardReasons = [];
    if (currentStage.boss) {
      gainedItems.push(...grantRandomItems(3));
      rewardReasons.push(T('보스 상자 +3'));
    }
    if (stars === 3) {
      gainedItems.push(...grantRandomItems(1));
      rewardReasons.push(T('별 3개 보상 +1'));
    }

    const t1 = setTimeout(() => {
      revealEl.classList.add('show');
      Sound.playClear();
    }, 260);

    const t2 = setTimeout(() => {
      // 클리어 모달이 깔끔하게 보이도록 배경 리빌 레이어 숨김
      revealEl.classList.remove('show');

      const pill = document.getElementById('clear-pill');
      pill.textContent = currentStage.boss ? 'BOSS CLEAR!' : 'STAGE CLEAR!';
      pill.className = 'modal-pill ' + (currentStage.boss ? 'boss' : 'clear');

      document.getElementById('clear-title').textContent = T`${T(currentStage.name)} 그림 완성!`;
      document.getElementById('clear-art-box').innerHTML = currentStage.artSvg;
      document.getElementById('clear-mistakes').textContent = T`${mistakes}회`;
      document.getElementById('clear-time').textContent = T`${elapsedSec}초`;

      const starsWrap = document.getElementById('clear-stars');
      starsWrap.innerHTML = '';
      for (let i = 1; i <= 3; i++) {
        const svg = createSvgEl('svg', {
          width: i === 2 ? 42 : 34,
          height: i === 2 ? 42 : 34
        });
        if (i === 2) svg.setAttribute('class', 'mid');
        const use = createSvgEl('use', {
          href: '#icon-star',
          fill: i <= stars ? '#f4c430' : '#343952'
        });
        svg.appendChild(use);
        starsWrap.appendChild(svg);
      }

      const rewardBox = document.getElementById('clear-reward-box');
      if (gainedItems.length > 0) {
        const names = gainedItems.map(k => ITEM_META[k].name).join(' · ');
        rewardBox.style.display = 'block';
        rewardBox.textContent = `🎁 ${rewardReasons.join(' + ')} → ${names}`;
        Sound.playReward();
      } else {
        rewardBox.style.display = 'none';
      }

      const nextStage = STAGES[currentStageIndex + 1];
      if (nextStage) {
        btnClearNext.style.display = 'inline-flex';
        btnClearNext.textContent = needsLoginFor(currentStageIndex + 1)
          ? T('로그인하고 다음 그림 열기 →')
          : T`다음 그림 (${String(nextStage.id).padStart(2, '0')} · ${T(nextStage.name)}) →`;
        document.getElementById('clear-desc').textContent =
          itemsUsedThisStage > 0
            ? T('아이템 사용으로 최대 ★2로 기록되었어요')
            : T('갤러리에 컬러 액자가 걸렸어요');
      } else {
        btnClearNext.style.display = 'none';
        document.getElementById('clear-desc').textContent = T`${STAGES.length}개 모든 그림을 완성했어요! 대단해요!`;
      }

      modalClear.classList.add('open');
    }, 950);

    pendingTimers.push(t1, t2);
  }

  /* =========================================================
     11. 광고 보상(준비 중 가짜 흐름) & 하루 첫 접속 보너스
  ========================================================= */
  function triggerAdRewardFlow() {
    const gained = grantRandomItems(1);
    openRewardModal(
      'AD REWARD',
      T('광고 자리 (준비 중)'),
      T('광고 연동 준비 중이에요! 테스트 보상으로 아이템 1개를 바로 드립니다.'),
      gained
    );
  }

  function checkDailyFirstLoginBonus() {
    const today = getTodayStr();
    if (saveData.lastLoginDate !== today) {
      saveData.lastLoginDate = today;
      const gained = grantRandomItems(1);
      openRewardModal(
        'DAILY BONUS',
        T('오늘 첫 접속 선물!'),
        T('매일 처음 접속하면 무작위 아이템 1개를 드려요.'),
        gained
      );
    }
  }

  /* =========================================================
     12. 이벤트 연결 & 초기화
  ========================================================= */
  document.getElementById('btn-start-play').addEventListener('click', () => {
    const totals = getProgressTotals();
    if (totals.clearedCount >= totals.totalStages) {
      showScreen('gallery');
    } else {
      openStage(getNextPlayableIndex());
    }
  });

  document.getElementById('btn-start-login').addEventListener('click', () => openAccountModal());
  document.getElementById('btn-account').addEventListener('click', () => {
    if (!authActive()) {
      showToast(T('로그인 준비 중이에요 (Firebase 설정 필요)'));
      return;
    }
    openAccountModal();
  });
  document.getElementById('btn-account-google').addEventListener('click', startGoogleLogin);
  document.getElementById('btn-account-close').addEventListener('click', () => modalAccount.classList.remove('open'));
  document.getElementById('btn-account-logout').addEventListener('click', async () => {
    modalAccount.classList.remove('open');
    await Auth.signOut();
    showToast(T('로그아웃했어요'));
  });
  document.getElementById('signup-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('btn-signup-submit');
    btn.disabled = true;
    try {
      await Auth.completeSignup(document.getElementById('signup-nickname').value);
      modalSignup.classList.remove('open');
      showToast(T('가입 완료! 모든 스테이지가 열렸어요'));
    } catch (err) {
      console.error('[signup]', err);
      showToast(T('가입에 실패했어요. 다시 시도해 주세요'));
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById('btn-signup-cancel').addEventListener('click', () => {
    modalSignup.classList.remove('open');
    Auth.signOut();
  });

  document.getElementById('btn-start-gallery').addEventListener('click', () => showScreen('gallery'));
  document.getElementById('btn-gallery-back').addEventListener('click', () => showScreen('start'));

  document.getElementById('gallery-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab-chip');
    if (!btn) return;
    galleryFilter = btn.dataset.filter;
    document.querySelectorAll('#gallery-tabs .tab-chip').forEach(b => {
      b.classList.toggle('active', b === btn);
    });
    renderGallery();
  });

  document.getElementById('btn-game-menu').addEventListener('click', () => {
    cancelPendingTimers();
    setScissorsMode(false);
    showScreen('gallery');
  });

  document.getElementById('btn-restart').addEventListener('click', () => startCurrentStage());
  document.getElementById('btn-mode-cancel').addEventListener('click', () => setScissorsMode(false));

  ITEM_KEYS.forEach(key => {
    const btn = document.getElementById(`btn-item-${key}`);
    if (btn) btn.addEventListener('click', () => useItem(key));
  });

  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    zoomScale = clampZoom(+(zoomScale + 0.5).toFixed(1));
    applyZoomTransform();
  });
  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    zoomScale = clampZoom(+(zoomScale - 0.5).toFixed(1));
    applyZoomTransform();
  });
  document.getElementById('btn-zoom-reset').addEventListener('click', () => resetZoom());

  document.getElementById('btn-start-ad-reward').addEventListener('click', triggerAdRewardFlow);
  document.getElementById('btn-game-ad-reward').addEventListener('click', triggerAdRewardFlow);
  document.getElementById('btn-reward-ok').addEventListener('click', () => {
    modalReward.classList.remove('open');
  });

  btnClearNext.addEventListener('click', () => {
    if (currentStageIndex + 1 >= STAGES.length) return;
    if (needsLoginFor(currentStageIndex + 1)) {
      modalClear.classList.remove('open');
      showScreen('start');
      openAccountModal('locked');
      return;
    }
    openStage(currentStageIndex + 1);
  });
  document.getElementById('btn-clear-retry').addEventListener('click', () => startCurrentStage());
  document.getElementById('btn-clear-list').addEventListener('click', () => {
    modalClear.classList.remove('open');
    showScreen('gallery');
  });

  document.getElementById('btn-fail-retry').addEventListener('click', () => startCurrentStage());
  document.getElementById('btn-fail-list').addEventListener('click', () => {
    modalFail.classList.remove('open');
    showScreen('gallery');
  });

  soundBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      saveData.sound = !saveData.sound;
      persistSave();
      syncSoundButtons();
      showToast(saveData.sound ? T('소리 켜짐') : T('소리 꺼짐'));
    });
  });

  // 테스트/디버그용 헬퍼
  window.ArrowEscapeApp = {
    openStage,
    getCurrentStage: () => currentStage,
    getSaveData: () => saveData,
    validateAllStages: () => Validator.validateAllStages()
  };

  syncSoundButtons();
  renderStartScreen();
  updateItemButtons();
  if (Auth) Auth.onChange(onAuthState);

  // 로컬 테스트 전용(?stage=N): 127.0.0.1/localhost에서만 특정 스테이지 바로 열기 지원
  const isLocalHost = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  const reqStage = isLocalHost ? Number(new URLSearchParams(location.search).get('stage')) : 0;
  if (reqStage >= 1 && reqStage <= STAGES.length) {
    openStage(reqStage - 1);
  } else {
    checkDailyFirstLoginBonus();
  }
})();
