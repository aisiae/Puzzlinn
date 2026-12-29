(function () {
  'use strict';

  const games = [
    ['arrow-escape', '화살표 빼기', window.STAGES],
    ['sudoku', '스도쿠', window.SUDOKU_STAGES],
    ['honeycomb', '헥사', window.HONEYCOMB_STAGES],
    ['mushroom', '버섯 숲', window.MUSHROOM_STAGES],
    ['color-block', '컬러 블록', window.COLORBLOCK_STAGES],
    // 실타래 공방은 yarn.js에서 1~50번 스테이지를 생성해요.
    ['yarn', '실타래 공방', Array.from({ length: 50 }, (_, i) => ({ id: i + 1 }))]
  ].map(([id, name, stages]) => ({
    id, name, stageIds: stages.map(stage => Number(stage.id)).sort((a, b) => a - b)
  }));
  const gameById = new Map(games.map(game => [game.id, game]));
  const byId = id => document.getElementById(id);
  const status = byId('status');
  const report = byId('report');
  const login = byId('login');
  const refresh = byId('refresh');
  const gameSelect = byId('game');
  const summary = byId('summary');
  const members = byId('members');
  const dateFormat = new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul'
  });
  const percent = new Intl.NumberFormat('ko-KR', { style: 'percent', maximumFractionDigits: 1 });
  const recentWindow = 30 * 24 * 60 * 60 * 1000;
  let adminUid = null;
  let request = 0;
  let records = [];

  for (const game of games) {
    const option = document.createElement('option');
    option.value = game.id;
    option.textContent = game.name;
    gameSelect.append(option);
  }

  function readProgress(game, data, nickname) {
    const stages = data.stages || {};
    const clearedIds = game.stageIds.filter(id => stages[id]?.cleared === true);
    return {
      gameId: game.id,
      nickname,
      count: clearedIds.length,
      highest: clearedIds.at(-1),
      remaining: game.stageIds.length - clearedIds.length,
      clearedLast: clearedIds.at(-1) === game.stageIds.at(-1),
      updatedAt: data.updatedAt?.toMillis?.() ?? null
    };
  }

  function row(values, header = false) {
    const tr = document.createElement('tr');
    for (const [index, value] of values.entries()) {
      const cell = document.createElement(header && index === 0 ? 'th' : 'td');
      if (cell.tagName === 'TH') cell.scope = 'row';
      cell.textContent = value;
      tr.append(cell);
    }
    return tr;
  }

  function renderSummary(now) {
    const cutoff = now - recentWindow;
    const recent = records.filter(record => record.updatedAt >= cutoff && record.updatedAt <= now);
    summary.replaceChildren(...games.map(game => {
      const entries = recent.filter(record => record.gameId === game.id);
      const finished = entries.filter(record => record.clearedLast).length;
      const nearlyFinished = entries.filter(record => record.remaining >= 1 && record.remaining <= 5).length;
      return row([
        game.name,
        entries.length,
        entries.length ? `${finished}명 (${percent.format(finished / entries.length)})` : '—',
        nearlyFinished
      ], true);
    }));
  }

  function renderMembers() {
    const game = gameById.get(gameSelect.value);
    const entries = records.filter(record => record.gameId === game.id)
      .sort((a, b) => b.count - a.count || b.updatedAt - a.updatedAt || a.nickname.localeCompare(b.nickname, 'ko'));
    const rows = document.createDocumentFragment();
    for (const entry of entries) {
      rows.append(row([
        entry.nickname,
        `${entry.count} / ${game.stageIds.length}`,
        entry.highest ?? '—',
        entry.remaining,
        entry.updatedAt === null ? '—' : dateFormat.format(entry.updatedAt)
      ]));
    }
    members.replaceChildren(rows);
    byId('member-count').textContent = entries.length
      ? `저장된 기록 ${entries.length}건 · 저장 시각은 한국 기준이에요.`
      : '이 게임에 저장된 회원 기록이 없어요.';
  }

  async function load() {
    const currentRequest = ++request;
    refresh.disabled = true;
    report.hidden = true;
    status.textContent = '회원 진행 기록을 불러오는 중이에요.';
    try {
      const db = firebase.firestore();
      const profiles = await db.collection('users').get({ source: 'server' });
      const nextRecords = [];
      // 요청 수를 제한하면서 회원별 게임 기록을 읽어요.
      for (let start = 0; start < profiles.docs.length; start += 12) {
        if (request !== currentRequest) return;
        await Promise.all(profiles.docs.slice(start, start + 12).map(async profile => {
          const nickname = profile.data().nickname || '닉네임 없음';
          const saved = await profile.ref.collection('games').get({ source: 'server' });
          for (const doc of saved.docs) {
            const game = gameById.get(doc.id);
            if (game) nextRecords.push(readProgress(game, doc.data(), nickname));
          }
        }));
      }
      if (request !== currentRequest) return;
      records = nextRecords;
      renderSummary(Date.now());
      renderMembers();
      status.textContent = '로그인 회원의 저장된 진행 기록이에요.';
      report.hidden = false;
    } catch (error) {
      if (request !== currentRequest) return;
      status.textContent = error.code === 'permission-denied'
        ? '진행 기록을 읽을 권한이 없어요. 관리자 계정과 게시된 Firestore 규칙을 확인해 주세요.'
        : '진행 기록을 불러오지 못했어요. 잠시 후 새로고침해 주세요.';
    } finally {
      if (request === currentRequest) refresh.disabled = false;
    }
  }

  gameSelect.addEventListener('change', renderMembers);
  refresh.addEventListener('click', () => {
    if (adminUid) load();
  });
  login.addEventListener('click', async () => {
    login.disabled = true;
    try {
      await PuzzlinnAuth.signIn();
    } catch (_) {
      if (!login.hidden) status.textContent = '로그인하지 못했어요. 다시 시도해 주세요.';
    } finally {
      login.disabled = false;
    }
  });

  PuzzlinnAuth.onChange(state => {
    const nextUid = state.configured && state.isAdmin ? state.user?.uid : null;
    login.hidden = !state.configured || !!state.user;
    refresh.hidden = !nextUid;
    byId('who').textContent = nextUid ? state.user.email : '';
    if (nextUid && nextUid === adminUid) return;
    adminUid = nextUid;
    request++;
    records = [];
    report.hidden = true;
    summary.replaceChildren();
    members.replaceChildren();

    if (adminUid) load();
    else if (!state.configured) status.textContent = 'Firebase에 연결할 수 없어 관리자 권한을 확인하지 못했어요.';
    else if (state.user) status.textContent = '관리자 계정만 볼 수 있어요.';
    else status.textContent = '관리자 Google 계정으로 로그인해 주세요.';
  });
})();
