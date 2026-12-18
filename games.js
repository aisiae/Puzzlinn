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
     stages      전체 스테이지 수
     freeStages  로그인 없이 할 수 있는 스테이지 수
     storageKey  게임이 브라우저에 진행을 저장하는 localStorage 키
                 (저장 데이터는 { stages: { 스테이지id: { cleared: true } } } 모양)
     featured    true면 맨 위 큰 배너에 나옴 (하나만)
     isNew       true면 NEW 표시
     soon        true면 "곧 출시" 타일로만 보이고 누를 수 없음
     doneLabel   모두 깼을 때 버튼 문구 (없으면 '갤러리 다시 보기')
     icon        타일 가운데 그림 (SVG 문자열, viewBox 0 0 48 48)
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
    stages: 50,
    freeStages: 1,
    storageKey: 'arrow_escape_save_v3',
    featured: true,
    isNew: true,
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
    id: 'sudoku',
    name: '스도쿠',
    desc: '가로·세로·3×3 칸에 1부터 9까지 한 번씩, 쉬움부터 전문가까지 60판',
    url: 'sudoku.html',
    color: '#5b9bff',
    color2: '#1d3566',
    category: '숫자 퍼즐',
    stages: 60,
    freeStages: 1,
    storageKey: 'puzzlinn_sudoku_save_v1',
    isNew: true,
    doneLabel: '스테이지 다시 풀기',
    icon:
      '<svg viewBox="0 0 48 48"><rect x="7" y="7" width="34" height="34" rx="5" fill="none" stroke="#fff" stroke-width="3.2"/>' +
      '<path d="M18.3 7v34M29.7 7v34M7 18.3h34M7 29.7h34" stroke="#fff" stroke-width="1.8" opacity=".55"/>' +
      '<rect x="18.3" y="18.3" width="11.4" height="11.4" fill="#fff"/>' +
      '<text x="24" y="27.6" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="10" fill="#5b9bff">7</text>' +
      '<text x="12.65" y="16.3" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="8.5" fill="#fff">5</text>' +
      '<text x="35.35" y="39" text-anchor="middle" font-family="Pretendard,Apple SD Gothic Neo,sans-serif" font-weight="900" font-size="8.5" fill="#fff">3</text></svg>'
  }
];
