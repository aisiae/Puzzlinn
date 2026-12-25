/* =========================================================
   Puzzlinn — 방문 기록 (stats.js)
   ---------------------------------------------------------
   - 페이지를 열 때마다 Firestore 의 그날 문서 하나에 숫자를 1씩 더합니다.
       stats_daily/{YYYY-MM-DD}   (날짜는 한국 시간 기준)
         pv      페이지뷰 (페이지를 연 횟수)
         uv      방문자 수 (같은 브라우저는 하루 1번만 셈)
         nv      그날 처음 온 신규 방문자
         mv      로그인한 회원 방문자 (하루 1번)
         p.{페이지}   페이지별 조회수 (hub, arrow, sudoku, honeycomb, mushroom …)
         d.{기기}     기기별 방문자 (mobile / tablet / pc)
         r.{경로}     유입 경로별 방문자 (direct / search / social / other)
         h.{시}       시간대별 페이지뷰 (00 ~ 23)
   - 개인정보는 저장하지 않아요. 숫자만 더합니다.
   - 관리자 계정, 로봇, 실제 주소가 아닌 곳(localhost·미리보기 주소)은 세지 않아요.
   - auth.js 다음에 불러오세요. Firebase 설정이 없으면 아무것도 하지 않습니다.
========================================================= */
(function (global) {
  'use strict';

  // 이 주소에서 열렸을 때만 기록합니다. (미리보기·로컬 테스트는 통계에 안 섞이게)
  const LIVE_HOSTS = ['puzzlinn.com', 'www.puzzlinn.com'];
  const DAY_KEY = 'puzzlinn_visit_day';
  const MEMBER_DAY_KEY = 'puzzlinn_member_day';
  const FIRST_KEY = 'puzzlinn_first_visit';

  const PAGES = {
    '': 'hub',
    'index.html': 'hub',
    'arrow.html': 'arrow',
    'sudoku.html': 'sudoku',
    'honeycomb.html': 'honeycomb',
    'colorblock.html': 'colorblock',
    'yarn.html': 'yarn',
    'mushroom.html': 'mushroom'
  };

  function kstParts(date) {
    // 한국 시간으로 날짜와 시를 구합니다 (방문자 PC 시간대와 상관없이)
    const f = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23'
    });
    const o = {};
    f.formatToParts(date).forEach(p => (o[p.type] = p.value));
    return { day: `${o.year}-${o.month}-${o.day}`, hour: o.hour };
  }

  function pageId() {
    const file = location.pathname.split('/').pop().toLowerCase();
    return PAGES[file] || PAGES[file + '.html'] || 'other';
  }

  function deviceType() {
    const ua = navigator.userAgent || '';
    const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPadOS
    if (/iPad|Tablet/i.test(ua) || touchMac || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
    if (/Mobi|iPhone|Android/i.test(ua)) return 'mobile';
    return 'pc';
  }

  function referrerType() {
    const ref = document.referrer;
    if (!ref) return 'direct';
    let host = '';
    try {
      host = new URL(ref).hostname.toLowerCase();
    } catch (_) {
      return 'other';
    }
    if (LIVE_HOSTS.includes(host) || host === location.hostname) return 'direct';
    if (/(^|\.)(google|naver|daum|bing|yahoo|duckduckgo|zum|baidu|yandex)\./.test(host)) return 'search';
    if (/(^|\.)(instagram|facebook|fb|t\.co|twitter|x\.com|youtube|youtu\.be|kakao|tiktok|threads|reddit|band)\b/.test(host)) return 'social';
    return 'other';
  }

  function isBot() {
    const ua = navigator.userAgent || '';
    return navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua);
  }

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (_) {
      return null;
    }
    return value;
  }

  let sent = false;
  function record(authState) {
    if (sent) return;
    sent = true;
    if (authState && authState.isAdmin) return; // 관리자 본인 방문은 빼요
    const now = kstParts(new Date());
    const inc = n => firebase.firestore.FieldValue.increment(n);
    const data = {
      pv: inc(1),
      p: { [pageId()]: inc(1) },
      h: { [now.hour]: inc(1) }
    };
    if (store(DAY_KEY) !== now.day) {
      data.uv = inc(1);
      data.d = { [deviceType()]: inc(1) };
      data.r = { [referrerType()]: inc(1) };
      if (!store(FIRST_KEY)) {
        data.nv = inc(1);
        store(FIRST_KEY, now.day);
      }
      store(DAY_KEY, now.day);
    }
    if (authState && authState.user && store(MEMBER_DAY_KEY) !== now.day) {
      data.mv = inc(1);
      store(MEMBER_DAY_KEY, now.day);
    }
    firebase
      .firestore()
      .collection('stats_daily')
      .doc(now.day)
      .set(data, { merge: true })
      .catch(err => console.warn('[PuzzlinnStats] 방문 기록 실패', err && err.code));
  }

  function start() {
    const A = global.PuzzlinnAuth;
    if (!A || !A.isConfigured() || !global.firebase) return;
    if (!LIVE_HOSTS.includes(location.hostname) || isBot()) return;
    // 로그인 확인이 끝난 뒤(관리자인지, 회원인지 알고 나서) 한 번만 기록
    let stop = null;
    stop = A.onChange(state => {
      if (!state.ready) return;
      record(state);
      setTimeout(() => stop && stop(), 0);
    });
  }

  start();
})(window);
