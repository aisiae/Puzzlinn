/* =========================================================
   Puzzlinn — 메인 화면(게임 허브) 동작 (hub.js)
   - games.js 의 게임 목록으로 배너, 최근 플레이, 타일을 그립니다.
   - 로그인 전: 모든 게임이 보이고 게임마다 freeStages 까지 무료
   - 로그인 후: 게임별 진행(클리어한 스테이지 수)을 읽어 "스테이지 N 이어하기" 표시
========================================================= */
(function () {
  'use strict';

  const GAMES = window.PUZZLINN_GAMES || [];
  const Auth = window.PuzzlinnAuth || null;
  const ALL = '전체';
  const $ = id => document.getElementById(id);

  let authState = Auth ? Auth.getState() : { ready: true, configured: false, user: null };
  let category = ALL;
  let menuOpen = false;
  const progress = {}; // gameId → { cleared, stars }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function authOn() {
    return !!authState.configured;
  }
  function loggedIn() {
    return !!authState.user;
  }
  function playable(g) {
    return !g.soon;
  }

  /* ---------- 진행 읽기 ---------- */
  function countStages(data) {
    const out = { cleared: 0, stars: 0 };
    const stages = data && data.stages && typeof data.stages === 'object' ? data.stages : {};
    Object.keys(stages).forEach(k => {
      const r = stages[k];
      if (r && r.cleared) {
        out.cleared++;
        out.stars += Number(r.bestStars) || 0;
      }
    });
    return out;
  }

  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (_) {
      return null;
    }
  }

  function localProgress(g) {
    if (!g.storageKey) return { cleared: 0, stars: 0 };
    const uid = authState.user && authState.user.uid;
    const key = uid ? `${g.storageKey}__${uid}` : g.storageKey;
    return countStages(readLocal(key));
  }

  let loadSeq = 0;
  async function loadProgress() {
    const seq = ++loadSeq;
    GAMES.filter(playable).forEach(g => (progress[g.id] = localProgress(g)));
    render();
    if (!loggedIn() || !Auth) return;
    await Promise.all(
      GAMES.filter(playable).map(async g => {
        try {
          const data = await Auth.loadGame(g.id);
          if (seq !== loadSeq || !data) return;
          const cloud = countStages(data);
          if (cloud.cleared >= (progress[g.id] || {}).cleared) progress[g.id] = cloud;
        } catch (err) {
          console.warn('[hub] 진행 불러오기 실패', g.id, err);
        }
      })
    );
    if (seq === loadSeq) render();
  }

  /* ---------- 상태 문구 ---------- */
  function info(g) {
    const p = progress[g.id] || { cleared: 0, stars: 0 };
    const free = Math.min(g.freeStages || 0, g.stages);
    const locked = authOn() && !loggedIn() && free < g.stages;
    const done = p.cleared >= g.stages;
    const next = Math.min(p.cleared + 1, g.stages);
    const guestDone = locked && p.cleared >= free;
    return { p, free, locked, done, next, guestDone, pct: Math.round((p.cleared / g.stages) * 100) };
  }

  function playLabel(g) {
    const s = info(g);
    if (s.guestDone) return `로그인하고 ${s.free + 1}스테이지 열기`;
    if (s.locked && s.p.cleared === 0) return `${s.free}스테이지 무료로 해보기`;
    if (s.done) return '갤러리 다시 보기';
    if (s.p.cleared > 0) return `스테이지 ${s.next} 이어하기`;
    return '시작하기';
  }

  /* ---------- 그리기 ---------- */
  function categories() {
    const list = [ALL];
    GAMES.forEach(g => {
      if (g.category && !list.includes(g.category)) list.push(g.category);
    });
    return list;
  }

  function renderCats() {
    const html = categories()
      .map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === category}">${esc(c === ALL ? '전체 게임' : c)}</button>`)
      .join('');
    $('nav-cats').innerHTML = html;
    $('chips').innerHTML = html.replace(/전체 게임/, '전체');
  }

  function renderAccount() {
    const el = $('account');
    if (!authOn()) {
      el.innerHTML = '';
      return;
    }
    if (!authState.ready) {
      el.innerHTML = '';
      return;
    }
    if (!loggedIn()) {
      el.innerHTML = '<button type="button" id="btn-login" class="btn btn-ink btn-sm">로그인</button>';
      return;
    }
    const u = authState.user;
    const prof = authState.profile || {};
    const name = prof.nickname || u.displayName || '플레이어';
    const stars = GAMES.reduce((a, g) => a + ((progress[g.id] || {}).stars || 0), 0);
    const face = u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer" />` : esc(name.slice(0, 1));
    el.innerHTML =
      `<span class="star-pill"><b>★</b> ${stars}</span>` +
      `<button type="button" id="btn-avatar" class="avatar" aria-label="내 계정" aria-expanded="${menuOpen}">${face}</button>` +
      (menuOpen
        ? `<div class="menu" role="menu"><strong>${esc(name)}</strong><span class="muted">${esc(u.email)}</span>` +
          (authState.isAdmin ? '<a class="btn btn-ghost btn-sm" href="admin.html">관리자 모드 (모바일 화면 보기)</a>' : '') +
          '<button type="button" id="btn-logout" class="btn btn-ghost btn-sm">로그아웃</button></div>'
        : '');
  }

  function renderHero() {
    const g = GAMES.find(x => x.featured && playable(x)) || GAMES.find(playable);
    const el = $('hero');
    if (!g) {
      el.hidden = true;
      return;
    }
    const s = info(g);
    el.style.background = `linear-gradient(130deg, ${g.color}, ${g.color2 || '#2b2f45'})`;
    const sub = s.locked
      ? `로그인 없이 ${s.free}스테이지를 해볼 수 있어요. 로그인하면 ${g.stages}개 스테이지가 모두 열리고 진행이 저장돼요.`
      : loggedIn()
        ? `${s.p.cleared} / ${g.stages} 완성 · 다음에 접속해도 이어서 할 수 있어요`
        : g.desc;
    const play = s.guestDone
      ? `<button type="button" class="btn btn-white js-login">${esc(playLabel(g))}</button>`
      : `<a class="btn btn-white" href="${esc(g.url)}">${esc(playLabel(g))}</a>`;
    const second = s.guestDone ? `<a class="btn btn-glass" href="${esc(g.url)}">게임 보기</a>` : '';
    el.innerHTML =
      `<div class="hero-art" aria-hidden="true">${g.art || g.icon}</div>` +
      `<div class="hero-tags">${g.isNew ? '<span class="tag">NEW</span>' : ''}<span class="tag">${esc(g.category || '')}</span></div>` +
      `<h1>${esc(g.name)}</h1><p>${esc(sub)}</p>` +
      `<div class="hero-btns">${play}${second}</div>`;
  }

  function renderRecent() {
    const list = loggedIn() ? GAMES.filter(g => playable(g) && (progress[g.id] || {}).cleared > 0) : [];
    $('recent-sec').hidden = list.length === 0;
    $('recent').innerHTML = list
      .map(g => {
        const s = info(g);
        return `<a href="${esc(g.url)}"><div class="ic" style="background:${esc(g.color)}">${g.icon}</div>` +
          `<span><b>${esc(g.name)}</b><small>${s.done ? '모두 완성' : `스테이지 ${s.next} 이어하기`}</small></span></a>`;
      })
      .join('');
  }

  const SOON_ICON =
    '<svg viewBox="0 0 48 48" fill="none" stroke="#9a9db2" stroke-width="4" stroke-linecap="round"><path d="M24 12v24M12 24h24"/></svg>';

  function tileHtml(g) {
    if (g.soon) {
      return `<div class="tile soon"><div class="ic">${g.icon || SOON_ICON}<span class="tag">곧 출시</span></div>` +
        `<b>${esc(g.name)}</b><small>준비 중</small></div>`;
    }
    const s = info(g);
    let tag = '';
    if (s.locked) tag = `<span class="tag">${s.free}스테이지 무료</span>`;
    let sub;
    if (s.locked) sub = s.guestDone ? `${s.free}스테이지 클리어 · 로그인하면 이어서` : `${g.stages} 스테이지`;
    else if (s.done) sub = '모두 완성';
    else if (s.p.cleared > 0) sub = `스테이지 ${s.next} · ${s.pct}%`;
    else sub = `${g.stages} 스테이지 · 새 게임`;
    const bar = !s.locked && s.p.cleared > 0 ? `<div class="bar"><i style="width:${Math.max(s.pct, 3)}%;background:${esc(g.color)}"></i></div>` : '';
    return `<a class="tile" href="${esc(g.url)}"><div class="ic" style="background:${esc(g.color)}">${g.icon}${tag}` +
      `${g.isNew ? '<span class="tag new">NEW</span>' : ''}</div><b>${esc(g.name)}</b><small>${esc(sub)}</small>${bar}</a>`;
  }

  function renderGrid() {
    const list = GAMES.filter(g => category === ALL || g.category === category);
    let html = list.map(tileHtml).join('');
    // 게임이 아직 적을 때 "다음 게임 준비 중" 자리를 하나 보여줍니다
    if (category === ALL && !GAMES.some(g => g.soon)) {
      html += `<div class="tile soon"><div class="ic">${SOON_ICON}</div><b>다음 게임</b><small>준비 중이에요</small></div>`;
    }
    $('grid').innerHTML = html;
    $('game-count').textContent = `${GAMES.filter(playable).length}개`;

    const note = $('guest-note');
    const locked = authOn() && authState.ready && !loggedIn();
    note.hidden = !locked;
    if (locked) {
      note.innerHTML =
        '<span>지금은 게임마다 1스테이지만 할 수 있어요. 로그인하면 모든 스테이지가 열리고, 다음에 접속해도 이어서 할 수 있어요.</span>' +
        '<button type="button" class="btn btn-ink btn-sm js-login">Google로 로그인</button>';
    }
  }

  function render() {
    renderCats();
    renderAccount();
    renderHero();
    renderRecent();
    renderGrid();
  }

  /* ---------- 동작 ---------- */
  let toastTimer = null;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  async function login() {
    if (!Auth) return;
    try {
      await Auth.signIn();
    } catch (err) {
      if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) return;
      console.error('[hub] 로그인 실패', err);
      toast('로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    }
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) {
      if (menuOpen) {
        menuOpen = false;
        renderAccount();
      }
      return;
    }
    if (t.dataset.cat) {
      category = t.dataset.cat;
      renderCats();
      renderGrid();
      return;
    }
    if (t.id === 'btn-login' || t.classList.contains('js-login')) {
      login();
      return;
    }
    if (t.id === 'btn-avatar') {
      menuOpen = !menuOpen;
      renderAccount();
      return;
    }
    if (t.id === 'btn-logout') {
      menuOpen = false;
      Auth.signOut();
      return;
    }
    if (menuOpen && !t.closest('.menu')) {
      menuOpen = false;
      renderAccount();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen) {
      menuOpen = false;
      renderAccount();
    }
  });

  $('signup-form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await Auth.completeSignup($('signup-nickname').value);
      toast('가입을 마쳤어요. 환영해요!');
    } catch (err) {
      console.error('[hub] 회원가입 실패', err);
      toast('가입하지 못했어요. 다시 시도해 주세요.');
    }
  });
  $('btn-signup-cancel').addEventListener('click', () => Auth && Auth.signOut());

  let lastUid;
  if (Auth) {
    Auth.onChange(st => {
      authState = st;
      const modal = $('modal-signup');
      if (st.user && st.needsSignup) {
        const input = $('signup-nickname');
        if (!input.value) input.value = (st.user.displayName || '').slice(0, 12);
        modal.hidden = false;
      } else {
        modal.hidden = true;
      }
      const uid = st.user ? st.user.uid : null;
      if (uid !== lastUid) {
        lastUid = uid;
        loadProgress();
      } else {
        render();
      }
    });
  }
  if (!authState.ready || !Auth) loadProgress();
})();
