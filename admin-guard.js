/* =========================================================
   Puzzlinn — 관리자 화면 접근 기록 (admin-guard.js)
   ---------------------------------------------------------
   관리자가 아닌 사람이 관리자 화면 주소를 열면 횟수를 1 더해요 (api/trap.js).
     admin_guest   로그인하지 않은 사람
     admin_member  관리자가 아닌 구글 계정으로 로그인한 사람
   - 관리자로 로그인한 적이 있는 브라우저는 로그아웃 상태여도 세지 않아요.
   - 누구인지(이메일, IP)는 저장하지 않아요.
   - auth.js 다음에 불러오세요.
========================================================= */
(function () {
  'use strict';
  const LIVE_HOSTS = ['puzzlinn.com', 'www.puzzlinn.com'];
  const MINE_KEY = 'puzzlinn_admin_device';
  const SENT_KEY = 'puzzlinn_guard_sent';

  if (!LIVE_HOSTS.includes(location.hostname)) return;

  PuzzlinnAuth.onChange(st => {
    if (!st.ready || !st.configured) return;
    try {
      if (st.isAdmin) {
        localStorage.setItem(MINE_KEY, '1');
        return;
      }
      if (localStorage.getItem(MINE_KEY)) return;
      const kind = st.user ? 'admin_member' : 'admin_guest';
      const sent = sessionStorage.getItem(SENT_KEY) || '';
      if (sent.includes(kind)) return; // 새로고침은 한 번만
      sessionStorage.setItem(SENT_KEY, sent + ' ' + kind);
      fetch('/api/trap?k=' + kind, { cache: 'no-store', keepalive: true }).catch(() => {});
    } catch (_) {}
  });
})();
