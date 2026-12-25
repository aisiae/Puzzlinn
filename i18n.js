/* =========================================================
   Puzzlinn — 다국어 공통 모듈 (i18n.js)
   ---------------------------------------------------------
   - 한국어 원문이 곧 번역 키입니다. 번역은 i18n/<언어>.js 에 있어요.
   - 게임 코드에서 쓰는 법
       T('시작하기')                       // 고정 문구
       T`스테이지 ${n} 이어하기`            // 값이 들어가는 문구 → 키: "스테이지 {0} 이어하기"
   - 번역이 없으면 한국어 원문이 그대로 보입니다.
   - 한국어 페이지는 /arrow.html, 다른 언어는 /en/arrow.html 처럼 언어 폴더에 있어요.
     (언어 폴더의 HTML 은 tools/build_i18n.py 가 만들어요. 직접 고치지 마세요)
   - 처음 온 사람은 브라우저 언어에 맞는 페이지로 보내고, 직접 고른 언어는 기억합니다.
========================================================= */
(function (global) {
  'use strict';

  // 언어를 추가할 때는 tools/build_i18n.py 의 LANGS 와 함께 고쳐 주세요.
  const LANGS = [
    { code: 'ko', name: '한국어', short: 'KO' },
    { code: 'en', name: 'English', short: 'EN' },
    { code: 'ja', name: '日本語', short: 'JA' },
    { code: 'zh-cn', name: '简体中文', short: '简' },
    { code: 'zh-tw', name: '繁體中文', short: '繁' },
    { code: 'es', name: 'Español', short: 'ES' }
  ];
  const KEY = 'puzzlinn_lang';
  const parts = location.pathname.split('/').filter(Boolean);
  const inFolder = LANGS.some(l => l.code !== 'ko' && l.code === parts[0]);
  const lang = inFolder ? parts[0] : 'ko';

  function fill(text, values) {
    return text.replace(/\{(\d+)\}/g, (m, i) => (i < values.length ? String(values[i]) : m));
  }

  function T(src, ...values) {
    const key = Array.isArray(src) ? src.reduce((a, s, i) => a + (i ? `{${i - 1}}` : '') + s, '') : String(src);
    const dict = global.PUZZLINN_DICT || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) return fill(dict[key], values);
    if (lang !== 'ko' && !values.length) {
      // 숫자만 다른 문구(예: "별꽃 61")는 "별꽃 {0}" 번역을 씁니다
      const nums = [];
      const loose = key.replace(/\d+/g, n => `{${nums.push(n) - 1}}`);
      if (nums.length && Object.prototype.hasOwnProperty.call(dict, loose)) return fill(dict[loose], nums);
    }
    return fill(key, values);
  }

  function saved() {
    try {
      return localStorage.getItem(KEY);
    } catch (_) {
      return null;
    }
  }

  function pathFor(code) {
    const page = (inFolder ? parts.slice(1) : parts).join('/').replace(/^index\.html$/, '');
    return (code === 'ko' ? '/' : `/${code}/`) + page + location.search + location.hash;
  }

  function match(tag) {
    const t = String(tag || '').toLowerCase();
    if (/^zh\b/.test(t)) return /hant|-(tw|hk|mo)\b/.test(t) ? 'zh-tw' : 'zh-cn';
    const base = t.split('-')[0];
    return LANGS.some(l => l.code === base) ? base : null;
  }

  function preferred() {
    const choice = saved();
    if (LANGS.some(l => l.code === choice)) return choice;
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (const tag of list) {
      const code = match(tag);
      if (code) return code;
    }
    return 'en';
  }

  // 검색 로봇과 광고 심사 로봇은 옮기지 않아요 (한국어 페이지도 그대로 검색에 잡히게)
  const isBot = /bot|crawl|spider|slurp|mediapartners|adsbot|google-inspectiontool|lighthouse|yeti/i.test(navigator.userAgent || '');

  if (!inFolder && !isBot && /^https?:$/.test(location.protocol)) {
    const want = preferred();
    if (want !== 'ko') location.replace(pathFor(want));
  }

  function mountPicker() {
    const nav = document.querySelector('.nav-in');
    const game = document.querySelector('.start-top .top-right-group');
    const host = nav || game;
    if (!host || document.getElementById('lang-picker')) return;
    const now = LANGS.find(l => l.code === lang);
    const box = document.createElement('label');
    box.className = `lang-picker${game ? ' in-game' : ''}`;
    box.title = 'Language';
    box.innerHTML =
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.6 2.5 3.8 5.300 3.800 8.600s-1.200 6.100-3.800 8.600c-2.600-2.500-3.800-5.300-3.800-8.600s1.200-6.100 3.800-8.600Z"/></svg>' +
      `<span aria-hidden="true">${now.short}</span>` +
      `<select id="lang-picker" aria-label="Language">${LANGS.map(
        l => `<option value="${l.code}"${l.code === lang ? ' selected' : ''}>${l.name}</option>`
      ).join('')}</select>`;
    box.querySelector('select').addEventListener('change', e => {
      try {
        localStorage.setItem(KEY, e.target.value);
      } catch (_) {}
      location.href = pathFor(e.target.value);
    });
    host.insertBefore(box, nav ? document.getElementById('account') : document.getElementById('btn-account'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPicker);
  else mountPicker();

  global.T = T;
  global.PuzzlinnI18n = { lang, LANGS };
})(window);
