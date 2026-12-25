/* =========================================================
   Puzzlinn — 광고 자리 (ads.js)
   ---------------------------------------------------------
   애드센스 승인 전에는 아무것도 보이지 않아요. (빈 칸도 안 생김)

   승인 후 켜는 법
     1. 애드센스 > 광고 > 광고 단위별 > 디스플레이 광고 로 광고 단위를 만들어요.
     2. 광고 단위 코드의 data-ad-slot="1234567890" 숫자를 아래 SLOTS 에 넣어요.
        (자리마다 따로 만들면 어느 자리가 잘 되는지 볼 수 있어요. 하나로 다 써도 돼요.)
     3. ENABLED 를 true 로 바꿔요.
     슬롯 번호가 빈 자리는 켜져도 나오지 않아요.

   자리 (게임 판과 버튼에서 떨어진 곳에만 둡니다)
     hub     메인 화면: 게임 카드 목록 바로 아래
     list    게임별 스테이지 목록 화면: 목록 맨 아래 (끝까지 내려야 보임)
     rail    PC 게임 화면: 게임 화면 바깥 오른쪽 세로 광고 (화면 폭 1900px 이상일 때만, 게임 화면과 150px 넘게 떨어짐)
     about   소개 페이지: 게임 안내 다음, 글 끝

   자리 미리 보기: 주소 뒤에 ?adpreview=1 을 붙이면
   광고 대신 점선 상자로 자리를 보여 줘요. (방문자에게는 안 보임)
========================================================= */
(function () {
  'use strict';

  const ENABLED = false;
  const CLIENT = 'ca-pub-2199437791118691';
  const SLOTS = {
    hub: '',
    list: '',
    rail: '',
    about: ''
  };

  const preview = /[?&]adpreview=1\b/.test(location.search);
  if (!ENABLED && !preview) return;

  const LABEL = (document.documentElement.lang || 'ko').startsWith('ko') ? '광고' : 'Advertisement';

  const css = `
.pz-ad { display: block; margin: 28px auto 8px; width: 100%; max-width: 728px; text-align: center; clear: both; }
.pz-ad-label { display: block; font-size: 10px; letter-spacing: .08em; opacity: .55; margin-bottom: 4px; font-weight: 700; }
.pz-ad ins { display: block; min-height: 90px; }
.pz-ad-rail { display: none; position: fixed; top: 50%; right: 16px; transform: translateY(-50%); width: 160px; margin: 0; z-index: 1; }
.pz-ad-rail ins { width: 160px; height: 600px; }
@media (min-width: 1900px) { .pz-ad-rail { display: block; } }
.pz-ad-preview ins { border: 2px dashed currentColor; opacity: .5; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; }
.pz-ad-preview:not(.pz-ad-rail) ins { height: 100px; }
`;

  function addStyle() {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  // 자리 하나 만들기. 슬롯 번호가 없으면 (미리 보기가 아닐 때) 만들지 않음
  function makeAd(name, extraClass) {
    const slot = SLOTS[name];
    if (!preview && !slot) return null;
    const box = document.createElement('div');
    box.className = 'pz-ad' + (extraClass ? ' ' + extraClass : '') + (preview ? ' pz-ad-preview' : '');
    box.dataset.adPlace = name;
    const label = document.createElement('span');
    label.className = 'pz-ad-label';
    label.textContent = LABEL;
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    if (preview) {
      ins.textContent = '광고 자리 · ' + name;
    } else {
      ins.dataset.adClient = CLIENT;
      ins.dataset.adSlot = slot;
      if (name !== 'rail') {
        ins.dataset.adFormat = 'auto';
        ins.dataset.fullWidthResponsive = 'true';
      }
    }
    box.append(label, ins);
    return box;
  }

  function fill(box) {
    if (preview || !box) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) { /* 광고 차단기 등 */ }
  }

  function place(box, parent, before) {
    if (!box || !parent) return null;
    parent.insertBefore(box, before || null);
    fill(box);
    return box;
  }

  // 목록은 게임 코드가 다시 그릴 때마다 지워지므로, 지워지면 맨 아래에 다시 붙임
  function keepAtEnd(container, name) {
    if (!container) return;
    const ensure = () => {
      const last = container.lastElementChild;
      if (last && last.dataset && last.dataset.adPlace === name) return;
      const old = container.querySelector(':scope > [data-ad-place="' + name + '"]');
      if (old) old.remove();
      if (!container.children.length) return; // 목록이 비어 있으면 광고만 덩그러니 두지 않음
      place(makeAd(name), container);
    };
    new MutationObserver(ensure).observe(container, { childList: true });
    ensure();
  }

  function init() {
    addStyle();

    // 메인 화면
    const games = document.getElementById('games');
    if (games && document.getElementById('grid')) {
      place(makeAd('hub'), games.parentNode, games.nextSibling);
      return;
    }

    // 소개 페이지
    const doc = document.querySelector('article.doc');
    if (doc && /about\.html$|\/about$/.test(location.pathname)) {
      const cards = doc.querySelectorAll('.game-card');
      const lastCard = cards[cards.length - 1];
      if (lastCard) place(makeAd('about'), doc, lastCard.nextSibling);
      place(makeAd('about'), doc);
      return;
    }

    // 게임 페이지 (앱 화면이 있는 곳)
    if (document.querySelector('.app-shell')) {
      keepAtEnd(document.getElementById('levels-scroll') || document.getElementById('gallery-scroll'), 'list');
      const rail = makeAd('rail', 'pz-ad-rail');
      if (rail) {
        document.body.appendChild(rail);
        // 가려져 있는 동안(좁은 화면)은 광고를 요청하지 않음
        const mq = window.matchMedia('(min-width: 1900px)');
        const go = () => { if (mq.matches && !rail.dataset.filled) { rail.dataset.filled = '1'; fill(rail); } };
        go();
        mq.addEventListener ? mq.addEventListener('change', go) : mq.addListener(go);
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
