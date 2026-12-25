/* =========================================================
   Puzzlinn — 게임 목록 (games.js)
   ---------------------------------------------------------
   메인 화면(index.html)은 이 목록만 보고 게임 타일을 그립니다.
   새 게임을 만들면 아래 배열에 한 덩어리만 추가하세요.

     id          클라우드 저장에 쓰는 게임 구분값 (게임 코드의 GAME_ID와 같게)
     name, desc  타일과 배너에 보이는 이름, 한 줄 설명
     url         게임 페이지 주소
     color       대표 색 (타일 바탕), color2 = 배너 그라데이션 끝 색
     category    필터 칩에 쓰는 분류
     stages      전체 스테이지 수 (매주 추가 루틴의 tools/weekly_stages.py 가 자동으로 맞춰요)
     freeStages  로그인 없이 할 수 있는 스테이지 수
     storageKey  게임이 브라우저에 진행을 저장하는 localStorage 키
                 (저장 데이터는 { stages: { 스테이지id: { cleared: true } } } 모양)
     featured    true면 맨 위 큰 배너에 나옴 (하나만)
     isNew       true면 NEW 표시
     soon        true면 "곧 출시" 타일로만 보이고 누를 수 없음
     doneLabel   모두 깼을 때 버튼 문구 (없으면 '갤러리 다시 보기')
     thumb       게임 목록 카드에 꽉 차게 들어가는 실제 게임 화면 미리보기
                 (SVG 문자열, viewBox 0 0 200 200, 없으면 icon 사용)
     icon        작은 아이콘 (최근 플레이, 배너 장식에 사용, viewBox 0 0 48 48)
     art         배너 오른쪽 큰 그림 (SVG 문자열, 없으면 icon 사용)
========================================================= */
window.PUZZLINN_GAMES = [
  {
    id: 'arrow-escape',
    name: '화살표 빼기',
    desc: '화살표 줄로 그린 그림을 하나씩 풀어내 갤러리를 채워요',
    url: 'arrow.html',
    color: '#ec5560',
    color2: '#7d2131',
    category: '그림 퍼즐',
    stages: 60,
    freeStages: 1,
    storageKey: 'arrow_escape_save_v3',
    featured: true,
    isNew: true,
    thumb:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tga" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f26670"/><stop offset="1" stop-color="#a8303e"/></linearGradient></defs>' +
      '<rect width="200" height="200" fill="url(#tga)"/>' +
      '<rect x="14" y="14" width="172" height="172" rx="18" fill="#0d0f16" stroke="#000" stroke-opacity=".3" stroke-width="2"/>' +
      '<rect x="22" y="22" width="156" height="156" rx="12" fill="none" stroke="#2a2d3e" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<g transform="translate(-4 11) scale(1.15)"><g fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M80 18 V32 Q80 36 84 36 H94" stroke="#3be072"/><path d="M66 36 H48 Q44 36 44 40" stroke="#68ef87"/>' +
      '<path d="M114 36 H104 Q100 36 100 42 V48" stroke="#68ef87"/><path d="M68 46 H80 V54" stroke="#3be072"/><path d="M44 62 V74" stroke="#ff8a95"/>' +
      '<path d="M56 54 H42 Q38 54 38 58 V76" stroke="#ff8a95"/><path d="M54 64 H70 Q74 64 74 68 V84" stroke="#f2545b"/>' +
      '<path d="M90 54 H116 Q120 54 120 58 V74" stroke="#f2545b"/><path d="M48 86 H62 Q66 86 66 90 V106" stroke="#f2545b"/>' +
      '<path d="M110 86 V96 Q110 100 106 100 H92" stroke="#ff8a95"/><path d="M60 116 H74 Q78 116 78 120 V132" stroke="#ff8a95"/>' +
      '<path d="M96 112 H88 V124" stroke="#ff8a95"/><path d="M62 72 V80" stroke="#ffd84d"/><path d="M92 70 V78" stroke="#ffd84d"/>' +
      '<path d="M78 96 V104" stroke="#ffd84d"/><path d="M100 68 H138" stroke="#f2545b"/></g><g fill="#f2545b">' +
      '<polygon points="99,36 92,32.8 93.6,36 92,39.2" fill="#3be072"/><polygon points="44,45 40.8,38 44,39.6 47.2,38" fill="#68ef87"/>' +
      '<polygon points="100,53 96.8,46 100,47.6 103.2,46" fill="#68ef87"/><polygon points="80,59 76.8,52 80,53.6 83.2,52" fill="#3be072"/>' +
      '<polygon points="74,89 70.8,82 74,83.6 77.2,82"/><polygon points="120,79 116.8,72 120,73.6 123.2,72"/>' +
      '<polygon points="66,111 62.8,104 66,105.6 69.2,104"/><polygon points="145,68 136,63.5 138,68 136,72.5"/>' +
      '<polygon points="62,84 59,78 62,79.4 65,78" fill="#ffd84d"/><polygon points="92,82 89,76 92,77.4 95,76" fill="#ffd84d"/>' +
      '<polygon points="78,108 75,102 78,103.4 81,102" fill="#ffd84d"/></g></g></svg>',
    icon:
      '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 12v14h18"/><path d="M23 20l6 6-6 6"/><path d="M36 10v28"/><path d="M31 33l5 5 5-5"/></svg>',
    art:
      '<svg viewBox="0 0 160 160"><g fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M80 18 V32 Q80 36 84 36 H94" stroke="#3be072"/><path d="M66 36 H48 Q44 36 44 40" stroke="#68ef87"/>' +
      '<path d="M114 36 H104 Q100 36 100 42 V48" stroke="#68ef87"/><path d="M68 46 H80 V54" stroke="#3be072"/>' +
      '<path d="M44 62 V74" stroke="#ffc2cf"/><path d="M56 54 H42 Q38 54 38 58 V76" stroke="#ffd0d6"/>' +
      '<path d="M54 64 H70 Q74 64 74 68 V84" stroke="#fff"/><path d="M90 54 H116 Q120 54 120 58 V74" stroke="#fff"/>' +
      '<path d="M48 86 H62 Q66 86 66 90 V106" stroke="#fff"/><path d="M110 86 V96 Q110 100 106 100 H92" stroke="#ffd0d6"/>' +
      '<path d="M60 116 H74 Q78 116 78 120 V132" stroke="#ffd0d6"/><path d="M96 112 H88 V124" stroke="#ffd0d6"/>' +
      '<path d="M62 72 V80" stroke="#ffd84d"/><path d="M92 70 V78" stroke="#ffd84d"/><path d="M78 96 V104" stroke="#ffd84d"/>' +
      '<path d="M100 68 H138" stroke="#fff"/></g>' +
      '<g fill="#fff"><polygon points="99,36 92,32.8 93.6,36 92,39.2" fill="#3be072"/><polygon points="44,45 40.8,38 44,39.6 47.2,38" fill="#68ef87"/>' +
      '<polygon points="100,53 96.8,46 100,47.6 103.2,46" fill="#68ef87"/><polygon points="80,59 76.8,52 80,53.6 83.2,52" fill="#3be072"/>' +
      '<polygon points="74,89 70.8,82 74,83.6 77.2,82"/><polygon points="120,79 116.8,72 120,73.6 123.2,72"/>' +
      '<polygon points="66,111 62.8,104 66,105.6 69.2,104"/><polygon points="145,68 136,63.5 138,68 136,72.5"/>' +
      '<polygon points="62,84 59,78 62,79.4 65,78" fill="#ffd84d"/><polygon points="92,82 89,76 92,77.4 95,76" fill="#ffd84d"/>' +
      '<polygon points="78,108 75,102 78,103.4 81,102" fill="#ffd84d"/></g></svg>'
  },
  {
    id: 'color-block',
    name: '컬러 블록',
    desc: '블록을 끌어 같은 색 문으로, 시간 안에 모두 내보내요',
    url: 'colorblock.html',
    color: '#a07bff',
    color2: '#35246e',
    category: '색 퍼즐',
    stages: 50,
    freeStages: 1,
    storageKey: 'puzzlinn_color_block_save_v1',
    isNew: true,
    doneLabel: '스테이지 다시 보기',
    thumb:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tgcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b79bff"/><stop offset="1" stop-color="#5b3bb8"/></linearGradient></defs><rect width="200" height="200" fill="url(#tgcb)"/>' +
      '<rect x="14" y="17" width="172" height="172" rx="16" fill="#1a1236" opacity=".4"/><rect x="14" y="14" width="172" height="172" rx="16" fill="#5a628a"/><rect x="28" y="28" width="144" height="144" rx="4" fill="#171a29"/>' +
      '<path d="M31.5 31.5h25v25h-25zM59.5 31.5h25v25h-25zM87.5 31.5h25v25h-25zM115.5 31.5h25v25h-25zM143.5 31.5h25v25h-25zM31.5 59.5h25v25h-25zM59.5 59.5h25v25h-25zM87.5 59.5h25v25h-25zM115.5 59.5h25v25h-25zM143.5 59.5h25v25h-25zM31.5 87.5h25v25h-25zM59.5 87.5h25v25h-25zM87.5 87.5h25v25h-25zM115.5 87.5h25v25h-25zM143.5 87.5h25v25h-25zM31.5 115.5h25v25h-25zM59.5 115.5h25v25h-25zM87.5 115.5h25v25h-25zM115.5 115.5h25v25h-25zM143.5 115.5h25v25h-25zM31.5 143.5h25v25h-25zM59.5 143.5h25v25h-25zM87.5 143.5h25v25h-25zM115.5 143.5h25v25h-25zM143.5 143.5h25v25h-25z" fill="#262b41"/>' +
      '<rect x="33" y="17.5" width="50" height="11" rx="4" fill="#a566ff"/>' +
      '<rect x="117" y="17.5" width="22" height="11" rx="4" fill="#ffd23d"/>' +
      '<rect x="171.5" y="89" width="11" height="50" rx="4" fill="#4b82ff"/>' +
      '<rect x="33" y="171.5" width="50" height="11" rx="4" fill="#ff5a67"/>' +
      '<rect x="17.5" y="33" width="11" height="50" rx="4" fill="#3ecb70"/>' +
      '<rect x="117" y="171.5" width="50" height="11" rx="4" fill="#ff9433"/>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M44 44h.01M44 44h28M44 44v28M72 44h.01M44 72h.01" stroke="#2549ae" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M44 44h.01M44 44h28M44 44v28M72 44h.01M44 72h.01" stroke="#8fb2ff" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M44 44h.01M44 44h28M44 44v28M72 44h.01M44 72h.01" stroke="#4b82ff" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#8fb2ff"><circle cx="44" cy="42.5" r="5"/><circle cx="72" cy="42.5" r="5"/><circle cx="44" cy="70.5" r="5"/></g>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M128 44h.01M128 44h28M156 44h.01M156 44v28M156 72h.01" stroke="#b22b3b" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M128 44h.01M128 44h28M156 44h.01M156 44v28M156 72h.01" stroke="#ff8c93" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M128 44h.01M128 44h28M156 44h.01M156 44v28M156 72h.01" stroke="#ff5a67" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#ff8c93"><circle cx="128" cy="42.5" r="5"/><circle cx="156" cy="42.5" r="5"/><circle cx="156" cy="70.5" r="5"/></g>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M100 72h.01M100 72v28M100 100h.01" stroke="#b98a07" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M100 72h.01M100 72v28M100 100h.01" stroke="#ffe88a" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M100 72h.01M100 72v28M100 100h.01" stroke="#ffd23d" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#ffe88a"><circle cx="100" cy="70.5" r="5"/><circle cx="100" cy="98.5" r="5"/></g>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M44 128h.01M44 128v28M44 156h.01M44 156h28M72 156h.01" stroke="#1b8141" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M44 128h.01M44 128v28M44 156h.01M44 156h28M72 156h.01" stroke="#83e6a3" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M44 128h.01M44 128v28M44 156h.01M44 156h28M72 156h.01" stroke="#3ecb70" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#83e6a3"><circle cx="44" cy="126.5" r="5"/><circle cx="44" cy="154.5" r="5"/><circle cx="72" cy="154.5" r="5"/></g>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M128 100h.01M128 100h28M128 100v28M156 100h.01M128 128h.01" stroke="#6430b4" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M128 100h.01M128 100h28M128 100v28M156 100h.01M128 128h.01" stroke="#cba5ff" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M128 100h.01M128 100h28M128 100v28M156 100h.01M128 128h.01" stroke="#a566ff" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#cba5ff"><circle cx="128" cy="98.5" r="5"/><circle cx="156" cy="98.5" r="5"/><circle cx="128" cy="126.5" r="5"/></g>' +
      '<g fill="none" stroke-linecap="square" stroke-linejoin="round" stroke-width="13"><path d="M128 156h.01M128 156h28M156 156h.01" stroke="#b85a0c" stroke-width="25" stroke-linecap="round" transform="translate(0 2.500)"/><path d="M128 156h.01M128 156h28M156 156h.01" stroke="#ffbb73" stroke-width="25" stroke-linecap="round" transform="translate(0 -1)"/><path d="M128 156h.01M128 156h28M156 156h.01" stroke="#ff9433" stroke-width="21" stroke-linecap="round" transform="translate(0 -.5)"/></g><g fill="#ffbb73"><circle cx="128" cy="154.5" r="5"/><circle cx="156" cy="154.5" r="5"/></g>' +
      '</svg>',
    icon:
      '<svg viewBox="0 0 48 48"><path d="M7 7H41V19H27V27H7Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M7 35H27V41H7Z" fill="#ffd23d" stroke="#ffd23d" stroke-width="4" stroke-linejoin="round"/><path d="M35 27H41V41H35Z" fill="#ff8c93" stroke="#ff8c93" stroke-width="4" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'sudoku',
    name: '스도쿠',
    desc: '가로·세로·3×3 칸에 1부터 9까지 한 번씩, 쉬움부터 전문가까지 매주 새 퍼즐',
    url: 'sudoku.html',
    color: '#5b9bff',
    color2: '#1d3566',
    category: '숫자 퍼즐',
    stages: 70,
    freeStages: 1,
    storageKey: 'puzzlinn_sudoku_save_v1',
    isNew: true,
    doneLabel: '스테이지 다시 풀기',
    thumb:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tgs" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#6aa6ff"/><stop offset="1" stop-color="#2f5bb0"/></linearGradient></defs>' +
      '<rect width="200" height="200" fill="url(#tgs)"/>' +
      '<rect x="14" y="14" width="172" height="172" rx="12" fill="#1b1e2c" stroke="#000" stroke-opacity=".3" stroke-width="2"/>' +
      '<rect x="19" y="55" width="162" height="18" fill="#5b9bff" opacity=".12"/><rect x="145" y="19" width="18" height="162" fill="#5b9bff" opacity=".12"/>' +
      '<rect x="109" y="19" width="18" height="18" fill="#ec5560" opacity=".35"/><rect x="145" y="55" width="18" height="18" fill="#3d7bea"/>' +
      '<path d="M37 19v162M19 37h162" stroke="#2d3144" stroke-width="0.8"/><path d="M55 19v162M19 55h162" stroke="#2d3144" stroke-width="0.8"/>' +
      '<path d="M73 19v162M19 73h162" stroke="#4a4f6a" stroke-width="1.8"/><path d="M91 19v162M19 91h162" stroke="#2d3144" stroke-width="0.8"/>' +
      '<path d="M109 19v162M19 109h162" stroke="#2d3144" stroke-width="0.8"/><path d="M127 19v162M19 127h162" stroke="#4a4f6a" stroke-width="1.8"/>' +
      '<path d="M145 19v162M19 145h162" stroke="#2d3144" stroke-width="0.8"/><path d="M163 19v162M19 163h162" stroke="#2d3144" stroke-width="0.8"/>' +
      '<text x="28.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">1</text>' +
      '<text x="46.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">8</text>' +
      '<text x="64.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">6</text>' +
      '<text x="82.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">9</text>' +
      '<text x="100.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">5</text>' +
      '<text x="118.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#ff6b74">3</text>' +
      '<text x="136.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">3</text>' +
      '<text x="154.0" y="33.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">7</text>' +
      '<text x="28.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">9</text>' +
      '<text x="46.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">3</text>' +
      '<text x="64.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">6</text>' +
      '<text x="82.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">1</text>' +
      '<text x="100.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">7</text>' +
      '<text x="118.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">2</text>' +
      '<text x="136.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">5</text>' +
      '<text x="154.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">8</text>' +
      '<text x="172.0" y="51.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">4</text>' +
      '<text x="28.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">5</text>' +
      '<text x="46.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">7</text>' +
      '<text x="64.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">2</text>' +
      '<text x="82.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">4</text>' +
      '<text x="100.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">3</text>' +
      '<text x="118.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">8</text>' +
      '<text x="136.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#7fb0ff">1</text>' +
      '<text x="154.0" y="69.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#fff">6</text>' +
      '<text x="64.0" y="87.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">4</text>' +
      '<text x="100.0" y="87.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">1</text>' +
      '<text x="46.0" y="105.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">6</text>' +
      '<text x="64.0" y="105.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">3</text>' +
      '<text x="136.0" y="105.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">4</text>' +
      '<text x="154.0" y="105.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">1</text>' +
      '<text x="100.0" y="123.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">5</text>' +
      '<text x="136.0" y="123.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">6</text>' +
      '<text x="118.0" y="141.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">3</text>' +
      '<text x="136.0" y="141.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">7</text>' +
      '<text x="154.0" y="141.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">2</text>' +
      '<text x="28.0" y="159.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">2</text>' +
      '<text x="82.0" y="159.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">5</text>' +
      '<text x="100.0" y="159.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">6</text>' +
      '<text x="118.0" y="159.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">7</text>' +
      '<text x="136.0" y="159.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">3</text>' +
      '<text x="28.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">3</text>' +
      '<text x="82.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">2</text>' +
      '<text x="100.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">4</text>' +
      '<text x="118.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">1</text>' +
      '<text x="136.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">9</text>' +
      '<text x="154.0" y="177.0" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="800" font-size="13" fill="#e9ebf5">5</text>' +
      '</svg>',
    icon:
      '<svg viewBox="0 0 48 48"><rect x="7" y="7" width="34" height="34" rx="5" fill="none" stroke="#fff" stroke-width="3.2"/>' +
      '<path d="M18.3 7v34M29.7 7v34M7 18.3h34M7 29.7h34" stroke="#fff" stroke-width="1.8" opacity=".55"/>' +
      '<rect x="18.3" y="18.3" width="11.4" height="11.4" fill="#fff"/>' +
      '<text x="24" y="27.6" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="10" fill="#5b9bff">7</text>' +
      '<text x="12.65" y="16.3" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="8.5" fill="#fff">5</text>' +
      '<text x="35.35" y="39" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="8.5" fill="#fff">3</text></svg>'
  },
  {
    id: 'honeycomb',
    name: '헥사',
    desc: '육각 타일 더미를 놓아 같은 색끼리 모으고, 10장이 모이면 터뜨려요',
    url: 'honeycomb.html',
    color: '#f2a93b',
    color2: '#6b4510',
    category: '색 퍼즐',
    stages: 60,
    freeStages: 1,
    storageKey: 'puzzlinn_honeycomb_save_v1',
    isNew: true,
    doneLabel: '스테이지 다시 하기',
    thumb:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tgh" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f7b54d"/><stop offset="1" stop-color="#b86d14"/></linearGradient></defs>' +
      '<rect width="200" height="200" fill="url(#tgh)"/>' +
      '<rect x="12" y="12" width="176" height="176" rx="18" fill="#141722" stroke="#000" stroke-opacity=".25" stroke-width="2"/><defs>' +
      '<linearGradient id="hxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/>' +
      '<stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<polygon points="65.7,23.1 76.1,29.1 76.1,41.1 65.7,47.1 55.3,41.1 55.3,29.1" fill="#0c0e15"/>' +
      '<polygon points="65.7,20.6 76.1,26.6 76.1,38.6 65.7,44.6 55.3,38.6 55.3,26.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="88.6,23.1 99.0,29.1 99.0,41.1 88.6,47.1 78.2,41.1 78.2,29.1" fill="#0c0e15"/>' +
      '<polygon points="88.6,20.6 99.0,26.6 99.0,38.6 88.6,44.6 78.2,38.6 78.2,26.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="111.4,23.1 121.8,29.1 121.8,41.1 111.4,47.1 101.0,41.1 101.0,29.1" fill="#0c0e15"/>' +
      '<polygon points="111.4,20.6 121.8,26.6 121.8,38.6 111.4,44.6 101.0,38.6 101.0,26.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="134.3,23.1 144.7,29.1 144.7,41.1 134.3,47.1 123.9,41.1 123.9,29.1" fill="#0c0e15"/>' +
      '<polygon points="134.3,20.6 144.7,26.6 144.7,38.6 134.3,44.6 123.9,38.6 123.9,26.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="54.3,42.9 64.7,48.9 64.7,60.9 54.3,66.9 43.9,60.9 43.9,48.9" fill="#0c0e15"/>' +
      '<polygon points="54.3,40.4 64.7,46.4 64.7,58.4 54.3,64.4 43.9,58.4 43.9,46.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="77.1,42.9 87.5,48.9 87.5,60.9 77.1,66.9 66.7,60.9 66.7,48.9" fill="#0c0e15"/>' +
      '<polygon points="77.1,40.4 87.5,46.4 87.5,58.4 77.1,64.4 66.7,58.4 66.7,46.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="100.0,42.9 110.4,48.9 110.4,60.9 100.0,66.9 89.6,60.9 89.6,48.9" fill="#0c0e15"/>' +
      '<polygon points="100.0,40.4 110.4,46.4 110.4,58.4 100.0,64.4 89.6,58.4 89.6,46.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="122.9,42.9 133.3,48.9 133.3,60.9 122.9,66.9 112.5,60.9 112.5,48.9" fill="#0c0e15"/>' +
      '<polygon points="122.9,40.4 133.3,46.4 133.3,58.4 122.9,64.4 112.5,58.4 112.5,46.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="145.7,42.9 156.1,48.9 156.1,60.9 145.7,66.9 135.3,60.9 135.3,48.9" fill="#0c0e15"/>' +
      '<polygon points="145.7,40.4 156.1,46.4 156.1,58.4 145.7,64.4 135.3,58.4 135.3,46.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="42.8,62.7 53.2,68.7 53.2,80.7 42.8,86.7 32.5,80.7 32.5,68.7" fill="#0c0e15"/>' +
      '<polygon points="42.8,60.2 53.2,66.2 53.2,78.2 42.8,84.2 32.5,78.2 32.5,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="65.7,62.7 76.1,68.7 76.1,80.7 65.7,86.7 55.3,80.7 55.3,68.7" fill="#0c0e15"/>' +
      '<polygon points="65.7,60.2 76.1,66.2 76.1,78.2 65.7,84.2 55.3,78.2 55.3,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="88.6,62.7 99.0,68.7 99.0,80.7 88.6,86.7 78.2,80.7 78.2,68.7" fill="#0c0e15"/>' +
      '<polygon points="88.6,60.2 99.0,66.2 99.0,78.2 88.6,84.2 78.2,78.2 78.2,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="111.4,62.7 121.8,68.7 121.8,80.7 111.4,86.7 101.0,80.7 101.0,68.7" fill="#0c0e15"/>' +
      '<polygon points="111.4,60.2 121.8,66.2 121.8,78.2 111.4,84.2 101.0,78.2 101.0,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="134.3,62.7 144.7,68.7 144.7,80.7 134.3,86.7 123.9,80.7 123.9,68.7" fill="#0c0e15"/>' +
      '<polygon points="134.3,60.2 144.7,66.2 144.7,78.2 134.3,84.2 123.9,78.2 123.9,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="157.2,62.7 167.5,68.7 167.5,80.7 157.2,86.7 146.8,80.7 146.8,68.7" fill="#0c0e15"/>' +
      '<polygon points="157.2,60.2 167.5,66.2 167.5,78.2 157.2,84.2 146.8,78.2 146.8,66.2" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="31.4,82.5 41.8,88.5 41.8,100.5 31.4,106.5 21.0,100.5 21.0,88.5" fill="#0c0e15"/>' +
      '<polygon points="31.4,80.0 41.8,86.0 41.8,98.0 31.4,104.0 21.0,98.0 21.0,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="54.3,82.5 64.7,88.5 64.7,100.5 54.3,106.5 43.9,100.5 43.9,88.5" fill="#0c0e15"/>' +
      '<polygon points="54.3,80.0 64.7,86.0 64.7,98.0 54.3,104.0 43.9,98.0 43.9,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="77.1,82.5 87.5,88.5 87.5,100.5 77.1,106.5 66.7,100.5 66.7,88.5" fill="#0c0e15"/>' +
      '<polygon points="77.1,80.0 87.5,86.0 87.5,98.0 77.1,104.0 66.7,98.0 66.7,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="100.0,82.5 110.4,88.5 110.4,100.5 100.0,106.5 89.6,100.5 89.6,88.5" fill="#0c0e15"/>' +
      '<polygon points="100.0,80.0 110.4,86.0 110.4,98.0 100.0,104.0 89.6,98.0 89.6,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="122.9,82.5 133.3,88.5 133.3,100.5 122.9,106.5 112.5,100.5 112.5,88.5" fill="#0c0e15"/>' +
      '<polygon points="122.9,80.0 133.3,86.0 133.3,98.0 122.9,104.0 112.5,98.0 112.5,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="145.7,82.5 156.1,88.5 156.1,100.5 145.7,106.5 135.3,100.5 135.3,88.5" fill="#0c0e15"/>' +
      '<polygon points="145.7,80.0 156.1,86.0 156.1,98.0 145.7,104.0 135.3,98.0 135.3,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="168.6,82.5 179.0,88.5 179.0,100.5 168.6,106.5 158.2,100.5 158.2,88.5" fill="#0c0e15"/>' +
      '<polygon points="168.6,80.0 179.0,86.0 179.0,98.0 168.6,104.0 158.2,98.0 158.2,86.0" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="42.8,102.3 53.2,108.3 53.2,120.3 42.8,126.3 32.5,120.3 32.5,108.3" fill="#0c0e15"/>' +
      '<polygon points="42.8,99.8 53.2,105.8 53.2,117.8 42.8,123.8 32.5,117.8 32.5,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="65.7,102.3 76.1,108.3 76.1,120.3 65.7,126.3 55.3,120.3 55.3,108.3" fill="#0c0e15"/>' +
      '<polygon points="65.7,99.8 76.1,105.8 76.1,117.8 65.7,123.8 55.3,117.8 55.3,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="88.6,102.3 99.0,108.3 99.0,120.3 88.6,126.3 78.2,120.3 78.2,108.3" fill="#0c0e15"/>' +
      '<polygon points="88.6,99.8 99.0,105.8 99.0,117.8 88.6,123.8 78.2,117.8 78.2,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="111.4,102.3 121.8,108.3 121.8,120.3 111.4,126.3 101.0,120.3 101.0,108.3" fill="#0c0e15"/>' +
      '<polygon points="111.4,99.8 121.8,105.8 121.8,117.8 111.4,123.8 101.0,117.8 101.0,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="134.3,102.3 144.7,108.3 144.7,120.3 134.3,126.3 123.9,120.3 123.9,108.3" fill="#0c0e15"/>' +
      '<polygon points="134.3,99.8 144.7,105.8 144.7,117.8 134.3,123.8 123.9,117.8 123.9,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="157.2,102.3 167.5,108.3 167.5,120.3 157.2,126.3 146.8,120.3 146.8,108.3" fill="#0c0e15"/>' +
      '<polygon points="157.2,99.8 167.5,105.8 167.5,117.8 157.2,123.8 146.8,117.8 146.8,105.8" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="54.3,122.1 64.7,128.1 64.7,140.1 54.3,146.1 43.9,140.1 43.9,128.1" fill="#0c0e15"/>' +
      '<polygon points="54.3,119.6 64.7,125.6 64.7,137.6 54.3,143.6 43.9,137.6 43.9,125.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="77.1,122.1 87.5,128.1 87.5,140.1 77.1,146.1 66.7,140.1 66.7,128.1" fill="#0c0e15"/>' +
      '<polygon points="77.1,119.6 87.5,125.6 87.5,137.6 77.1,143.6 66.7,137.6 66.7,125.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="100.0,122.1 110.4,128.1 110.4,140.1 100.0,146.1 89.6,140.1 89.6,128.1" fill="#0c0e15"/>' +
      '<polygon points="100.0,119.6 110.4,125.6 110.4,137.6 100.0,143.6 89.6,137.6 89.6,125.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="122.9,122.1 133.3,128.1 133.3,140.1 122.9,146.1 112.5,140.1 112.5,128.1" fill="#0c0e15"/>' +
      '<polygon points="122.9,119.6 133.3,125.6 133.3,137.6 122.9,143.6 112.5,137.6 112.5,125.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="145.7,122.1 156.1,128.1 156.1,140.1 145.7,146.1 135.3,140.1 135.3,128.1" fill="#0c0e15"/>' +
      '<polygon points="145.7,119.6 156.1,125.6 156.1,137.6 145.7,143.6 135.3,137.6 135.3,125.6" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="65.7,141.9 76.1,147.9 76.1,159.9 65.7,165.9 55.3,159.9 55.3,147.9" fill="#0c0e15"/>' +
      '<polygon points="65.7,139.4 76.1,145.4 76.1,157.4 65.7,163.4 55.3,157.4 55.3,145.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="88.6,141.9 99.0,147.9 99.0,159.9 88.6,165.9 78.2,159.9 78.2,147.9" fill="#0c0e15"/>' +
      '<polygon points="88.6,139.4 99.0,145.4 99.0,157.4 88.6,163.4 78.2,157.4 78.2,145.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="111.4,141.9 121.8,147.9 121.8,159.9 111.4,165.9 101.0,159.9 101.0,147.9" fill="#0c0e15"/>' +
      '<polygon points="111.4,139.4 121.8,145.4 121.8,157.4 111.4,163.4 101.0,157.4 101.0,145.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="134.3,141.9 144.7,147.9 144.7,159.9 134.3,165.9 123.9,159.9 123.9,147.9" fill="#0c0e15"/>' +
      '<polygon points="134.3,139.4 144.7,145.4 144.7,157.4 134.3,163.4 123.9,157.4 123.9,145.4" fill="#1c1f2d" stroke="#2a2e40" stroke-width="1"/>' +
      '<polygon points="88.6,23.4 98.7,29.3 98.7,41.0 88.6,46.8 78.4,41.0 78.4,29.3" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,20.9 98.7,26.8 98.7,38.5 88.6,44.3 78.4,38.5 78.4,26.8" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,20.8 98.7,26.7 98.7,38.4 88.6,44.2 78.4,38.4 78.4,26.7" fill="#c8303a" stroke="#c8303a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,18.3 98.7,24.2 98.7,35.9 88.6,41.7 78.4,35.9 78.4,24.2" fill="#ff5a63" stroke="#ff5a63" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,18.2 98.7,24.1 98.7,35.8 88.6,41.6 78.4,35.8 78.4,24.1" fill="#cc6a12" stroke="#cc6a12" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,15.7 98.7,21.6 98.7,33.3 88.6,39.1 78.4,33.3 78.4,21.6" fill="#ff9a2e" stroke="#ff9a2e" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,15.7 98.7,21.6 98.7,33.3 88.6,39.1 78.4,33.3 78.4,21.6" fill="url(#hxg)"/>' +
      '<ellipse cx="84.6" cy="21.4" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 84.6 21.4)"/>' +
      '<polygon points="77.1,43.2 87.3,49.1 87.3,60.8 77.1,66.6 67.0,60.8 67.0,49.1" fill="#1f9a45" stroke="#1f9a45" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="77.1,40.7 87.3,46.6 87.3,58.3 77.1,64.1 67.0,58.3 67.0,46.6" fill="#3fd46b" stroke="#3fd46b" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="77.1,40.6 87.3,46.5 87.3,58.2 77.1,64.0 67.0,58.2 67.0,46.5" fill="#2a55c8" stroke="#2a55c8" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="77.1,38.1 87.3,44.0 87.3,55.7 77.1,61.5 67.0,55.7 67.0,44.0" fill="#4f86ff" stroke="#4f86ff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="77.1,38.1 87.3,44.0 87.3,55.7 77.1,61.5 67.0,55.7 67.0,44.0" fill="url(#hxg)"/>' +
      '<ellipse cx="73.1" cy="43.8" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 73.1 43.8)"/>' +
      '<polygon points="100.0,43.2 110.1,49.1 110.1,60.8 100.0,66.6 89.9,60.8 89.9,49.1" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,40.7 110.1,46.6 110.1,58.3 100.0,64.1 89.9,58.3 89.9,46.6" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,40.6 110.1,46.5 110.1,58.2 100.0,64.0 89.9,58.2 89.9,46.5" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,38.1 110.1,44.0 110.1,55.7 100.0,61.5 89.9,55.7 89.9,44.0" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,38.0 110.1,43.9 110.1,55.6 100.0,61.4 89.9,55.6 89.9,43.9" fill="#c8303a" stroke="#c8303a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,35.5 110.1,41.4 110.1,53.1 100.0,58.9 89.9,53.1 89.9,41.4" fill="#ff5a63" stroke="#ff5a63" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,35.4 110.1,41.3 110.1,53.0 100.0,58.8 89.9,53.0 89.9,41.3" fill="#c8303a" stroke="#c8303a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,32.9 110.1,38.8 110.1,50.5 100.0,56.3 89.9,50.5 89.9,38.8" fill="#ff5a63" stroke="#ff5a63" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,32.9 110.1,38.8 110.1,50.5 100.0,56.3 89.9,50.5 89.9,38.8" fill="url(#hxg)"/>' +
      '<ellipse cx="96.0" cy="38.6" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 96.0 38.6)"/>' +
      '<polygon points="134.3,63.0 144.4,68.9 144.4,80.5 134.3,86.4 124.2,80.5 124.2,68.9" fill="#2a55c8" stroke="#2a55c8" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,60.5 144.4,66.4 144.4,78.0 134.3,83.9 124.2,78.0 124.2,66.4" fill="#4f86ff" stroke="#4f86ff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,60.4 144.4,66.3 144.4,78.0 134.3,83.8 124.2,78.0 124.2,66.3" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,57.9 144.4,63.8 144.4,75.5 134.3,81.3 124.2,75.5 124.2,63.8" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,57.8 144.4,63.6 144.4,75.3 134.3,81.2 124.2,75.3 124.2,63.6" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,55.3 144.4,61.1 144.4,72.8 134.3,78.7 124.2,72.8 124.2,61.1" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,55.2 144.4,61.1 144.4,72.8 134.3,78.6 124.2,72.8 124.2,61.1" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,52.7 144.4,58.6 144.4,70.2 134.3,76.1 124.2,70.2 124.2,58.6" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="134.3,52.7 144.4,58.6 144.4,70.2 134.3,76.1 124.2,70.2 124.2,58.6" fill="url(#hxg)"/>' +
      '<ellipse cx="130.3" cy="58.4" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 130.3 58.4)"/>' +
      '<polygon points="122.9,82.8 133.0,88.7 133.0,100.3 122.9,106.2 112.7,100.3 112.7,88.7" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,80.3 133.0,86.2 133.0,97.8 122.9,103.7 112.7,97.8 112.7,86.2" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,80.2 133.0,86.1 133.0,97.8 122.9,103.6 112.7,97.8 112.7,86.1" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,77.7 133.0,83.6 133.0,95.2 122.9,101.1 112.7,95.2 112.7,83.6" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,77.6 133.0,83.5 133.0,95.1 122.9,101.0 112.7,95.1 112.7,83.5" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,75.1 133.0,81.0 133.0,92.6 122.9,98.5 112.7,92.6 112.7,81.0" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,75.1 133.0,81.0 133.0,92.6 122.9,98.5 112.7,92.6 112.7,81.0" fill="url(#hxg)"/>' +
      '<ellipse cx="118.9" cy="80.8" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 118.9 80.8)"/>' +
      '<polygon points="88.6,102.6 98.7,108.5 98.7,120.1 88.6,126.0 78.4,120.1 78.4,108.5" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,100.1 98.7,106.0 98.7,117.6 88.6,123.5 78.4,117.6 78.4,106.0" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,100.0 98.7,105.9 98.7,117.5 88.6,123.4 78.4,117.5 78.4,105.9" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,97.5 98.7,103.4 98.7,115.0 88.6,120.9 78.4,115.0 78.4,103.4" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,97.4 98.7,103.2 98.7,114.9 88.6,120.8 78.4,114.9 78.4,103.2" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,94.9 98.7,100.8 98.7,112.4 88.6,118.3 78.4,112.4 78.4,100.8" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,94.8 98.7,100.7 98.7,112.3 88.6,118.2 78.4,112.3 78.4,100.7" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,92.3 98.7,98.2 98.7,109.8 88.6,115.7 78.4,109.8 78.4,98.2" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="88.6,92.3 98.7,98.2 98.7,109.8 88.6,115.7 78.4,109.8 78.4,98.2" fill="url(#hxg)"/>' +
      '<ellipse cx="84.6" cy="98.0" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 84.6 98.0)"/>' +
      '<polygon points="111.4,102.6 121.6,108.5 121.6,120.1 111.4,126.0 101.3,120.1 101.3,108.5" fill="#1593ad" stroke="#1593ad" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="111.4,100.1 121.6,106.0 121.6,117.6 111.4,123.5 101.3,117.6 101.3,106.0" fill="#2fd0ee" stroke="#2fd0ee" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="111.4,100.0 121.6,105.9 121.6,117.5 111.4,123.4 101.3,117.5 101.3,105.9" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="111.4,97.5 121.6,103.4 121.6,115.0 111.4,120.9 101.3,115.0 101.3,103.4" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="111.4,97.5 121.6,103.4 121.6,115.0 111.4,120.9 101.3,115.0 101.3,103.4" fill="url(#hxg)"/>' +
      '<ellipse cx="107.4" cy="103.2" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 107.4 103.2)"/>' +
      '<polygon points="100.0,122.4 110.1,128.2 110.1,139.9 100.0,145.8 89.9,139.9 89.9,128.2" fill="#c99c10" stroke="#c99c10" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,119.9 110.1,125.8 110.1,137.4 100.0,143.3 89.9,137.4 89.9,125.8" fill="#ffd23a" stroke="#ffd23a" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,119.8 110.1,125.7 110.1,137.3 100.0,143.2 89.9,137.3 89.9,125.7" fill="#1f9a45" stroke="#1f9a45" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,117.3 110.1,123.2 110.1,134.8 100.0,140.7 89.9,134.8 89.9,123.2" fill="#3fd46b" stroke="#3fd46b" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,117.2 110.1,123.0 110.1,134.7 100.0,140.6 89.9,134.7 89.9,123.0" fill="#1f9a45" stroke="#1f9a45" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,114.7 110.1,120.5 110.1,132.2 100.0,138.1 89.9,132.2 89.9,120.5" fill="#3fd46b" stroke="#3fd46b" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100.0,114.7 110.1,120.5 110.1,132.2 100.0,138.1 89.9,132.2 89.9,120.5" fill="url(#hxg)"/>' +
      '<ellipse cx="96.0" cy="120.4" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 96.0 120.4)"/>' +
      '<polygon points="122.9,122.4 133.0,128.2 133.0,139.9 122.9,145.8 112.7,139.9 112.7,128.2" fill="#2a55c8" stroke="#2a55c8" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,119.9 133.0,125.8 133.0,137.4 122.9,143.3 112.7,137.4 112.7,125.8" fill="#4f86ff" stroke="#4f86ff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,119.8 133.0,125.7 133.0,137.3 122.9,143.2 112.7,137.3 112.7,125.7" fill="#cc6a12" stroke="#cc6a12" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,117.3 133.0,123.2 133.0,134.8 122.9,140.7 112.7,134.8 112.7,123.2" fill="#ff9a2e" stroke="#ff9a2e" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,117.2 133.0,123.0 133.0,134.7 122.9,140.6 112.7,134.7 112.7,123.0" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,114.7 133.0,120.5 133.0,132.2 122.9,138.1 112.7,132.2 112.7,120.5" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,114.6 133.0,120.5 133.0,132.2 122.9,138.0 112.7,132.2 112.7,120.5" fill="#7a2ed0" stroke="#7a2ed0" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,112.1 133.0,118.0 133.0,129.7 122.9,135.5 112.7,129.7 112.7,118.0" fill="#b25cff" stroke="#b25cff" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="122.9,112.1 133.0,118.0 133.0,129.7 122.9,135.5 112.7,129.7 112.7,118.0" fill="url(#hxg)"/>' +
      '<ellipse cx="118.9" cy="117.8" rx="4" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-20 118.9 117.8)"/>' +
      '<polygon points="74.0,165.5 83.5,171.0 83.5,182.0 74.0,187.5 64.5,182.0 64.5,171.0" fill="#1593ad"/>' +
      '<polygon points="74.0,163.0 83.5,168.5 83.5,179.5 74.0,185.0 64.5,179.5 64.5,168.5" fill="#2fd0ee"/>' +
      '<polygon points="74.0,162.9 83.5,168.4 83.5,179.4 74.0,184.9 64.5,179.4 64.5,168.4" fill="#1593ad"/>' +
      '<polygon points="74.0,160.4 83.5,165.9 83.5,176.9 74.0,182.4 64.5,176.9 64.5,165.9" fill="#2fd0ee"/>' +
      '<polygon points="74.0,160.3 83.5,165.8 83.5,176.8 74.0,182.3 64.5,176.8 64.5,165.8" fill="#1593ad"/>' +
      '<polygon points="74.0,157.8 83.5,163.3 83.5,174.3 74.0,179.8 64.5,174.3 64.5,163.3" fill="#2fd0ee"/>' +
      '<polygon points="74.0,157.8 83.5,163.3 83.5,174.3 74.0,179.8 64.5,174.3 64.5,163.3" fill="url(#hxg)"/>' +
      '<polygon points="102.0,165.5 111.5,171.0 111.5,182.0 102.0,187.5 92.5,182.0 92.5,171.0" fill="#7a2ed0"/>' +
      '<polygon points="102.0,163.0 111.5,168.5 111.5,179.5 102.0,185.0 92.5,179.5 92.5,168.5" fill="#b25cff"/>' +
      '<polygon points="102.0,162.9 111.5,168.4 111.5,179.4 102.0,184.9 92.5,179.4 92.5,168.4" fill="#1593ad"/>' +
      '<polygon points="102.0,160.4 111.5,165.9 111.5,176.9 102.0,182.4 92.5,176.9 92.5,165.9" fill="#2fd0ee"/>' +
      '<polygon points="102.0,160.3 111.5,165.8 111.5,176.8 102.0,182.3 92.5,176.8 92.5,165.8" fill="#cc6a12"/>' +
      '<polygon points="102.0,157.8 111.5,163.3 111.5,174.3 102.0,179.8 92.5,174.3 92.5,163.3" fill="#ff9a2e"/>' +
      '<polygon points="102.0,157.8 111.5,163.3 111.5,174.3 102.0,179.8 92.5,174.3 92.5,163.3" fill="url(#hxg)"/>' +
      '<polygon points="128.0,163.0 137.5,168.5 137.5,179.5 128.0,185.0 118.5,179.5 118.5,168.5" fill="none" stroke="#4a4f6a" stroke-width="1.4" stroke-dasharray="3 3"/>' +
      '</svg>',
    icon:
      '<svg viewBox="0 0 48 48">' +
      '<path d="M14.0 15.9 21.8 20.1 21.8 28.3 14.0 32.5 6.2 28.3 6.2 20.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M14.0 13.7 21.8 17.9 21.8 26.1 14.0 30.3 6.2 26.1 6.2 17.9z" fill="#ffe1ad" stroke="#ffe1ad" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M14.0 12.9 21.8 17.1 21.8 25.3 14.0 29.5 6.2 25.3 6.2 17.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M14.0 10.7 21.8 14.9 21.8 23.1 14.0 27.3 6.2 23.1 6.2 14.9z" fill="#fff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 13.9 41.8 18.1 41.8 26.3 34.0 30.5 26.2 26.3 26.2 18.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 11.7 41.8 15.9 41.8 24.1 34.0 28.3 26.2 24.1 26.2 15.9z" fill="#ffe1ad" stroke="#ffe1ad" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 10.9 41.8 15.1 41.8 23.3 34.0 27.5 26.2 23.3 26.2 15.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 8.7 41.8 12.9 41.8 21.1 34.0 25.3 26.2 21.1 26.2 12.9z" fill="#ffe1ad" stroke="#ffe1ad" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 7.9 41.8 12.1 41.8 20.3 34.0 24.5 26.2 20.3 26.2 12.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34.0 5.7 41.8 9.9 41.8 18.1 34.0 22.3 26.2 18.1 26.2 9.9z" fill="#fff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 26.9 31.8 31.1 31.8 39.3 24.0 43.5 16.2 39.3 16.2 31.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 24.7 31.8 28.9 31.8 37.1 24.0 41.3 16.2 37.1 16.2 28.9z" fill="#ffe1ad" stroke="#ffe1ad" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 23.9 31.8 28.1 31.8 36.3 24.0 40.5 16.2 36.3 16.2 28.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 21.7 31.8 25.9 31.8 34.1 24.0 38.3 16.2 34.1 16.2 25.9z" fill="#ffe1ad" stroke="#ffe1ad" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 20.9 31.8 25.1 31.8 33.3 24.0 37.5 16.2 33.3 16.2 25.1z" fill="#9a5a14" stroke="#9a5a14" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24.0 18.7 31.8 22.9 31.8 31.1 24.0 35.3 16.2 31.1 16.2 22.9z" fill="#fff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' +
      '</svg>',
    art:
      '<svg viewBox="0 0 160 160">' +
      '<g opacity=".35" fill="none" stroke="#fff" stroke-width="2">' +
      '<path d="M80 98l17 9.8v19.6L80 137.2l-17-9.8v-19.6z"/><path d="M46 98l17 9.8v19.6L46 137.2l-17-9.8v-19.6z"/>' +
      '<path d="M114 98l17 9.8v19.6l-17 9.8-17-9.8v-19.6z"/></g>' +
      '<path d="M63 82l17 9.8v8L63 109.6l-17-9.8v-8z" fill="#2a8a4c" stroke="#2a8a4c" stroke-width="2.2" stroke-linejoin="round"/><path d="M63 74l17 9.8v8L63 101.6l-17-9.8v-8z" fill="#3fbf6a" stroke="#3fbf6a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M97 70l17 9.8v8L97 97.6l-17-9.8v-8z" fill="#2c5bb0" stroke="#2c5bb0" stroke-width="2.2" stroke-linejoin="round"/><path d="M97 62l17 9.8v8L97 85.6l-17-9.8v-8z" fill="#4f8ff7" stroke="#4f8ff7" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M97 54l17 9.8v8L97 77.6l-17-9.8v-8z" fill="#4f8ff7" stroke="#4f8ff7" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M80 44l17 9.8v8L80 71.6l-17-9.8v-8z" fill="#a8641a" stroke="#a8641a" stroke-width="2.2" stroke-linejoin="round"/><path d="M80 36l17 9.8v8L80 63.6l-17-9.8v-8z" fill="#f2a93b" stroke="#f2a93b" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M80 28l17 9.8v8L80 55.6l-17-9.8v-8z" fill="#ffd36b" stroke="#ffd36b" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M46 60l17 9.8v8L46 87.6l-17-9.8v-8z" fill="#a33b40" stroke="#a33b40" stroke-width="2.2" stroke-linejoin="round"/><path d="M46 52l17 9.8v8L46 79.6l-17-9.8v-8z" fill="#f2545b" stroke="#f2545b" stroke-width="2.2" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'mushroom',
    name: '버섯 숲',
    desc: '색 구역·가로줄·세로줄마다 버섯 하나, 추리와 아이템으로 숲을 키워요',
    url: 'mushroom.html',
    color: '#cf9243',
    color2: '#5c3a18',
    category: '논리 퍼즐',
    stages: 60,
    freeStages: 1,
    storageKey: 'puzzlinn_mushroom_save_v1',
    isNew: true,
    doneLabel: '스테이지 다시 하기',
    thumb:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd07e"/>' +
      '<stop offset="1" stop-color="#4f8f45"/></linearGradient><linearGradient id="tgw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dba86c"/>' +
      '<stop offset=".5" stop-color="#c08a52"/><stop offset="1" stop-color="#9a663a"/></linearGradient><linearGradient id="tgc" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ef8a4e"/><stop offset="1" stop-color="#c25528"/></linearGradient><linearGradient id="tgt" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs><rect width="200" height="200" fill="url(#tgm)"/>' +
      '<rect x="11" y="11" width="178" height="178" rx="20" fill="url(#tgw)" stroke="#6b431f" stroke-width="2.4"/>' +
      '<path d="M24 20h152M22 186h156" stroke="#f3d3a4" stroke-opacity=".45" stroke-width="1.4"/><rect x="24" y="24" width="152" height="152" rx="9" fill="#5e3d20"/>' +
      '<rect x="27.2" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/><rect x="27.2" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M32.62 32.62l7.22 7.22M39.84 32.62l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="48.46" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/><rect x="48.46" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 32.62l7.22 7.22M61.1 32.62l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/><rect x="69.71" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="90.97" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/><rect x="90.97" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="112.23" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="112.23" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="133.49" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="27.2" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="154.74" y="27.2" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#dba843"/><rect x="27.2" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<g transform="translate(26.48 47.73) scale(0.488)">' +
      '<path d="M14.6 21.4h10.8l-1 10.4a3 3 0 0 1-3 2.7h-2.8a3 3 0 0 1-3-2.7z" fill="#f8ecd3" stroke="#4a2a15" stroke-width="2"/>' +
      '<path d="M4.2 21.6C4.2 12.4 11.3 5.2 20 5.2s15.8 7.2 15.8 16.4c0 1.6-1.2 2.6-2.8 2.6H7c-1.6 0-2.8-1-2.8-2.6z" fill="url(#tgc)" stroke="#4a2a15" stroke-width="2"/>' +
      '<g fill="#fbeed5"><ellipse cx="12.4" cy="17.4" rx="2.8" ry="2.3"/><ellipse cx="21" cy="11.6" rx="3.2" ry="2.6"/><ellipse cx="28.6" cy="17.6" rx="2.4" ry="2.1"/>' +
      '</g></g><rect x="48.46" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="48.46" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 53.87l7.22 7.22M61.1 53.87l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="69.71" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="90.97" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="90.97" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="112.23" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="112.23" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="133.49" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="48.46" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="154.74" y="48.46" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/><rect x="27.2" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M32.62 75.13l7.22 7.22M39.84 75.13l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="48.46" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="48.46" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 75.13l7.22 7.22M61.1 75.13l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="69.71" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M75.13 75.13l7.22 7.22M82.35 75.13l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="90.97" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#cf5676"/>' +
      '<rect x="90.97" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M96.39 75.13l7.22 7.22M103.61 75.13l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="112.23" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#cf5676"/>' +
      '<rect x="112.23" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#6aa84f"/>' +
      '<rect x="133.49" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="69.71" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="154.74" y="69.71" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/><rect x="27.2" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="48.46" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="48.46" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 96.39l7.22 7.22M61.1 96.39l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="69.71" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/><g transform="translate(68.99 90.25) scale(0.488)">' +
      '<path d="M14.6 21.4h10.8l-1 10.4a3 3 0 0 1-3 2.7h-2.8a3 3 0 0 1-3-2.7z" fill="#f8ecd3" stroke="#4a2a15" stroke-width="2"/>' +
      '<path d="M4.2 21.6C4.2 12.4 11.3 5.2 20 5.2s15.8 7.2 15.8 16.4c0 1.6-1.2 2.6-2.8 2.6H7c-1.6 0-2.8-1-2.8-2.6z" fill="url(#tgc)" stroke="#4a2a15" stroke-width="2"/>' +
      '<g fill="#fbeed5"><ellipse cx="12.4" cy="17.4" rx="2.8" ry="2.3"/><ellipse cx="21" cy="11.6" rx="3.2" ry="2.6"/><ellipse cx="28.6" cy="17.6" rx="2.4" ry="2.1"/>' +
      '</g></g><rect x="90.97" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="90.97" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M96.39 96.39l7.22 7.22M103.61 96.39l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="112.23" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="112.23" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="133.49" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="90.97" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="154.74" y="90.97" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="27.2" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M32.62 117.65l7.22 7.22M39.84 117.65l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="48.46" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="48.46" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 117.65l7.22 7.22M61.1 117.65l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="69.71" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M75.13 117.65l7.22 7.22M82.35 117.65l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="90.97" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="90.97" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M96.39 117.65l7.22 7.22M103.61 117.65l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="112.23" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="112.23" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="133.49" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="112.23" width="18.06" height="18.06" rx="4.2" fill="#ddc59c"/>' +
      '<rect x="154.74" y="112.23" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="27.2" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/><g transform="translate(29.01 135.29) scale(0.361)">' +
      '<path d="M6 29.5 8.8 17.5 15.6 9.8 25.6 9.4 32.4 15.8 34.6 28.2 28 33 12 33.2z" fill="#8f949f" stroke="#3a3c44" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M8.8 17.5 15.6 9.8 25.6 9.4 32.4 15.8 25 17.6 14.6 19.6z" fill="#b7bcc6"/>' +
      '<path d="M12 12c4-3 10-4 16-2" stroke="#7cab4f" stroke-width="4" stroke-linecap="round" fill="none"/></g>' +
      '<rect x="48.46" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="48.46" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/><g transform="translate(47.73 132.76) scale(0.488)">' +
      '<path d="M14.6 21.4h10.8l-1 10.4a3 3 0 0 1-3 2.7h-2.8a3 3 0 0 1-3-2.7z" fill="#f8ecd3" stroke="#4a2a15" stroke-width="2"/>' +
      '<path d="M4.2 21.6C4.2 12.4 11.3 5.2 20 5.2s15.8 7.2 15.8 16.4c0 1.6-1.2 2.6-2.8 2.6H7c-1.6 0-2.8-1-2.8-2.6z" fill="url(#tgc)" stroke="#4a2a15" stroke-width="2"/>' +
      '<g fill="#fbeed5"><ellipse cx="12.4" cy="17.4" rx="2.8" ry="2.3"/><ellipse cx="21" cy="11.6" rx="3.2" ry="2.6"/><ellipse cx="28.6" cy="17.6" rx="2.4" ry="2.1"/>' +
      '</g></g><rect x="69.71" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="69.71" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M75.13 138.9l7.22 7.22M82.35 138.9l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="90.97" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="90.97" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="112.23" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="112.23" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#4f8fc4"/>' +
      '<rect x="133.49" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="133.49" width="18.06" height="18.06" rx="4.2" fill="#ddc59c"/>' +
      '<rect x="154.74" y="133.49" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="27.2" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#e07f47"/>' +
      '<rect x="27.2" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M32.62 160.16l7.22 7.22M39.84 160.16l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="48.46" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="48.46" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M53.87 160.16l7.22 7.22M61.1 160.16l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="69.71" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="69.71" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M75.13 160.16l7.22 7.22M82.35 160.16l-7.22 7.22" stroke="#f8eedb" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="90.97" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="90.97" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="112.23" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="112.23" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="133.49" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#9a6cbc"/>' +
      '<rect x="133.49" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<rect x="154.74" y="154.74" width="18.06" height="18.06" rx="4.2" fill="#ddc59c"/>' +
      '<rect x="154.74" y="154.74" width="18.06" height="18.06" rx="4.2" fill="url(#tgt)"/>' +
      '<path d="M20 15c1-5 5-7 9-6 2-4 8-5 12-2 3-3 9-3 12 1 3 0 6 2 7 7z" fill="#7cab4f" stroke="#46692a" stroke-width="1.3"/>' +
      '<path d="M160 18c-4-7-10-9-16-8 2 7 7 11 15 11z" fill="#e0a242" stroke="#66431a" stroke-width="1.2"/>' +
      '<path d="M158 19c4-9 11-14 20-13-1 8-8 14-19 14z" fill="#7aa84f" stroke="#426326" stroke-width="1.2"/>' +
      '<path d="M30 185c1 5 5 8 10 7 3 4 9 4 13 1 4 2 9 1 11-3z" fill="#78a54c" stroke="#47692a" stroke-width="1.3"/></svg>',
    icon:
      '<svg viewBox="0 0 48 48"><defs><linearGradient id="icm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08b4f"/><stop offset="1" stop-color="#c4562a"/></linearGradient></defs>' +
      '<ellipse cx="24" cy="42" rx="12" ry="2.6" fill="#3a2210" opacity=".3"/>' +
      '<path d="M17.4 25.5h13.2l-1.3 12.6a3.4 3.4 0 0 1-3.4 3H22.1a3.4 3.4 0 0 1-3.4-3z" fill="#fbefd6" stroke="#4a2a15" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M4.6 25.8C4.6 14.6 13.3 6 24 6s19.4 8.6 19.4 19.8c0 1.9-1.4 3-3.3 3H7.9c-1.9 0-3.3-1.1-3.3-3z" fill="url(#icm)" stroke="#4a2a15" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M10.4 17.6c2-5 6.6-8.4 11.6-8.8" fill="none" stroke="#ffc293" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g fill="#fbeed5"><ellipse cx="14.6" cy="20.8" rx="3.2" ry="2.7"/><ellipse cx="25.2" cy="13.8" rx="3.6" ry="3"/><ellipse cx="34.4" cy="21" rx="2.8" ry="2.4"/><ellipse cx="24" cy="22.6" rx="1.9" ry="1.6"/></g></svg>'
  },
  {
    id: 'yarn', name: '실타래 공방', url: 'yarn.html',
    desc: '알록달록한 실을 색깔별로 모아 나무 실패에 감아요',
    category: '색 퍼즐', color: '#ffdfba', color2: '#953a51',
    stages: 50, freeStages: 1, storageKey: 'puzzlinn_yarn_save_v1',
    doneLabel: '스테이지 다시 하기', isNew: true,
    thumb: '<img src="yarn.svg" width="100%" height="100%" alt="">',
    icon: '<img src="yarn.svg" width="48" height="48" alt="">'
  }
];
