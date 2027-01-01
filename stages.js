/* =========================================================
   화살표 빼기 — 50스테이지 데이터, 자동 생성기 & 검증기 (stages.js)
   - 새 스테이지(예: 매주 10판)는 STAGE_DEFS 배열에 객체만 추가하면
     갤러리·진행도·자동 생성·검증에 즉시 반영됩니다.
   - 생성 방식: 빈 판에서 시작해 '밖으로 빠질 수 있는 줄'을 거꾸로 채워 넣어
     100% 풀 수 있는 퍼즐을 시드(seed) 기반으로 항상 동일하게 생성합니다.
========================================================= */
(function (global) {
  'use strict';

  const DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  const DIFFICULTIES = [
    { key: 'medium', label: '중간', minLines: 90, maxLines: 150, avgLen: 9, maxLen: 24, longProb: 0, bendW: 1.6, minDepth: 5 },
    { key: 'hard', label: '어려움', minLines: 150, maxLines: 240, avgLen: 8, maxLen: 26, longProb: 0.03, bendW: 2.2, minDepth: 8 },
    { key: 'very_hard', label: '매우 어려움', minLines: 240, maxLines: 360, avgLen: 7.5, maxLen: 28, longProb: 0.05, bendW: 2.8, minDepth: 12 },
    { key: 'extreme', label: '극한', minLines: 360, maxLines: 480, avgLen: 7, maxLen: 34, longProb: 0.12, bendW: 3.4, minDepth: 18 }
  ];

  /* =========================================================
     1. 50개 고유 그림 모양 레시피 (정규화 좌표 0~100)
        도형 타입:
        - c: 원 { t:'c', x, y, r, fill, z, shade?, accent?, cut? }
        - e: 타원 { t:'e', x, y, rx, ry, rot?, fill, z, shade?, accent?, cut? }
        - r: 둥근사각형 { t:'r', x, y, w, h, rx?, fill, z, shade?, accent?, cut? }
        - p: 다각형 { t:'p', pts:[[x,y],...], fill, z, shade?, accent?, cut? }
        - l: 선분캡슐 { t:'l', x1, y1, x2, y2, w, fill, z, accent?, cut? }
        * shade: [밝은색, 기본색, 진한색] 3단계 입체 음영 (줄 위치별 자동 배색)
  ========================================================= */
  const SHADE_RED = ['#F25663', '#E63946', '#C22334'];
  const SHADE_PINK = ['#F585A1', '#E5466E', '#BF2650'];
  const SHADE_GREEN = ['#56B856', '#2D9C4A', '#1F7A38'];
  const SHADE_ORANGE = ['#F59E42', '#E87E26', '#C65E14'];
  const SHADE_YELLOW = ['#FCD43C', '#F2BE22', '#D49812'];
  const SHADE_BLUE = ['#5D9CE6', '#3A7BD5', '#2359A8'];
  const SHADE_TEAL = ['#4CC2B2', '#2B9E8F', '#1B756A'];
  const SHADE_PURPLE = ['#A978D6', '#8352B5', '#5F348C'];
  const SHADE_BROWN = ['#BA8456', '#946138', '#6E4422'];
  const SHADE_GRAY = ['#A8A4A0', '#84807D', '#5F5B58'];
  const SHADE_CREAM = ['#F0DEC2', '#DEC59E', '#C2A378'];

  // 별 5각 다각형 생성 헬퍼
  function starPts(cx, cy, rOut, rIn, points, rotDeg) {
    const pts = [];
    const rot = ((rotDeg || -90) * Math.PI) / 180;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = rot + (i * Math.PI) / points;
      pts.push([+(cx + Math.cos(a) * r).toFixed(1), +(cy + Math.sin(a) * r).toFixed(1)]);
    }
    return pts;
  }

  // 하트 다각형 생성 헬퍼
  function heartPts(cx, cy, sx, sy) {
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([+(cx + x * sx).toFixed(1), +(cy + y * sy).toFixed(1)]);
    }
    return pts;
  }

  const STAGE_DEFS = [
    // ==================== 중간 (1~15판 · 목표 60~100줄) ====================
    {
      id: 1, name: '딸기', diff: 0, targetLines: 66, seed: 10101,
      shape: [
        { t: 'l', x1: 50, y1: 6, x2: 50, y2: 20, w: 6, fill: '#2D9C4A', z: 'leaf' },
        { t: 'p', pts: [[50,24],[72,24],[86,38],[85,54],[72,76],[50,94],[28,76],[15,54],[14,38],[28,24]], fill: '#E63946', z: 'body', shade: SHADE_RED },
        { t: 'e', x: 29, y: 46, rx: 6, ry: 10, rot: -16, fill: '#F5B5C0', z: 'gloss', accent: true },
        { t: 'p', pts: [[50,15],[60,11],[58,23],[76,17],[69,28],[84,30],[68,35],[50,39],[32,35],[16,30],[31,28],[24,17],[42,23],[40,11]], fill: '#2D9C4A', z: 'leaf', shade: SHADE_GREEN },
        { t: 'e', x: 40, y: 50, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's1', accent: true },
        { t: 'e', x: 60, y: 48, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's2', accent: true },
        { t: 'e', x: 73, y: 54, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's3', accent: true },
        { t: 'e', x: 32, y: 64, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's4', accent: true },
        { t: 'e', x: 50, y: 63, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's5', accent: true },
        { t: 'e', x: 66, y: 66, rx: 3.2, ry: 4.5, fill: '#F4C430', z: 's6', accent: true },
        { t: 'e', x: 44, y: 78, rx: 3.0, ry: 4.2, fill: '#F4C430', z: 's7', accent: true },
        { t: 'e', x: 56, y: 79, rx: 3.0, ry: 4.2, fill: '#F4C430', z: 's8', accent: true }
      ]
    },
    {
      id: 2, name: '고양이', diff: 0, targetLines: 68, seed: 10202,
      shape: [
        { t: 'p', pts: [[18,52],[16,14],[42,30],[58,30],[84,14],[82,52]], fill: '#E88B3A', z: 'ear', shade: SHADE_ORANGE },
        { t: 'e', x: 50, y: 58, rx: 38, ry: 31, fill: '#E88B3A', z: 'face', shade: SHADE_ORANGE },
        { t: 'p', pts: [[22,42],[22,22],[36,33]], fill: '#F29DA8', z: 'pink1', accent: true },
        { t: 'p', pts: [[78,42],[78,22],[64,33]], fill: '#F29DA8', z: 'pink2', accent: true },
        { t: 'e', x: 50, y: 71, rx: 18, ry: 12, fill: '#9A9490', z: 'muzzle', shade: SHADE_GRAY },
        { t: 'l', x1: 45, y1: 31, x2: 45, y2: 41, w: 4.5, fill: '#635D5B', z: 'st1', accent: true },
        { t: 'l', x1: 55, y1: 31, x2: 55, y2: 41, w: 4.5, fill: '#635D5B', z: 'st2', accent: true },
        { t: 'e', x: 35, y: 56, rx: 4.2, ry: 6, fill: '#222129', z: 'e1', accent: true },
        { t: 'e', x: 65, y: 56, rx: 4.2, ry: 6, fill: '#222129', z: 'e2', accent: true },
        { t: 'p', pts: [[45,65],[55,65],[50,72]], fill: '#E56674', z: 'nose', accent: true }
      ]
    },
    {
      id: 3, name: '오리', diff: 0, targetLines: 70, seed: 10303,
      shape: [
        { t: 'p', pts: [[74,34],[94,37],[92,45],[74,46]], fill: '#F07427', z: 'bill', shade: SHADE_ORANGE },
        { t: 'c', x: 62, y: 34, r: 17, fill: '#F3BE24', z: 'head', shade: SHADE_YELLOW },
        { t: 'r', x: 50, y: 44, w: 18, h: 16, rx: 6, fill: '#F3BE24', z: 'neck', shade: SHADE_YELLOW },
        { t: 'p', pts: [[10,55],[26,64],[24,78],[12,68]], fill: '#F3BE24', z: 'tail', shade: SHADE_YELLOW },
        { t: 'e', x: 48, y: 71, rx: 32, ry: 18, fill: '#F3BE24', z: 'body', shade: SHADE_YELLOW },
        { t: 'e', x: 46, y: 72, rx: 14, ry: 8, rot: -8, fill: '#D49812', z: 'wing' },
        { t: 'c', x: 67, y: 32, r: 4.2, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 4, name: '튤립', diff: 0, targetLines: 72, seed: 10404,
      shape: [
        { t: 'r', x: 46, y: 48, w: 8, h: 46, rx: 3, fill: '#24823E', z: 'stem' },
        { t: 'p', pts: [[48,88],[26,80],[14,60],[22,52],[38,66],[48,78]], fill: '#45B259', z: 'leafL', shade: SHADE_GREEN },
        { t: 'p', pts: [[52,88],[74,80],[86,60],[78,52],[62,66],[52,78]], fill: '#2D9C4A', z: 'leafR', shade: SHADE_GREEN },
        { t: 'p', pts: [[50,10],[62,24],[60,50],[40,50],[38,24]], fill: '#C42852', z: 'petalM' },
        { t: 'p', pts: [[24,18],[36,14],[48,32],[50,52],[32,50],[22,36]], fill: '#E5466E', z: 'petalL', shade: SHADE_PINK },
        { t: 'p', pts: [[76,18],[64,14],[52,32],[50,52],[68,50],[78,36]], fill: '#E5466E', z: 'petalR', shade: SHADE_PINK }
      ]
    },
    {
      id: 5, name: '사과', diff: 0, targetLines: 74, seed: 10505,
      shape: [
        { t: 'l', x1: 50, y1: 12, x2: 52, y2: 28, w: 6, fill: '#8B5A2B', z: 'stem' },
        { t: 'e', x: 64, y: 18, rx: 12, ry: 6, rot: -26, fill: '#3BA854', z: 'leaf', shade: SHADE_GREEN },
        { t: 'c', x: 36, y: 54, r: 24, fill: '#E63946', z: 'body', shade: SHADE_RED },
        { t: 'c', x: 64, y: 54, r: 24, fill: '#E63946', z: 'body', shade: SHADE_RED },
        { t: 'p', pts: [[18,62],[36,88],[50,84],[64,88],[82,62],[50,42]], fill: '#E63946', z: 'body', shade: SHADE_RED },
        { t: 'e', x: 28, y: 46, rx: 5, ry: 11, rot: -15, fill: '#F7BBC4', z: 'gloss', accent: true }
      ]
    },
    {
      id: 6, name: '하트', diff: 0, targetLines: 76, seed: 10606,
      shape: [
        { t: 'p', pts: heartPts(50, 48, 2.55, 2.7), fill: '#E63946', z: 'heart', shade: SHADE_RED },
        { t: 'e', x: 31, y: 36, rx: 6, ry: 9, rot: -28, fill: '#F8B8C4', z: 'gloss', accent: true }
      ]
    },
    {
      id: 7, name: '별', diff: 0, targetLines: 78, seed: 10707,
      shape: [
        { t: 'p', pts: starPts(50, 52, 44, 21, 5, -90), fill: '#F2BE22', z: 'star', shade: SHADE_YELLOW },
        { t: 'c', x: 50, y: 52, r: 10, fill: '#FFE588', z: 'core' }
      ]
    },
    {
      id: 8, name: '물고기', diff: 0, targetLines: 80, seed: 10808,
      shape: [
        { t: 'p', pts: [[10,26],[32,48],[10,74],[18,50]], fill: '#3A7BD5', z: 'tail', shade: SHADE_BLUE },
        { t: 'p', pts: [[48,22],[64,34],[42,36]], fill: '#2B9E8F', z: 'finT', shade: SHADE_TEAL },
        { t: 'p', pts: [[46,66],[62,68],[46,80]], fill: '#2B9E8F', z: 'finB', shade: SHADE_TEAL },
        { t: 'e', x: 56, y: 50, rx: 32, ry: 21, fill: '#3A7BD5', z: 'body', shade: SHADE_BLUE },
        { t: 'l', x1: 48, y1: 34, x2: 44, y2: 66, w: 6, fill: '#F4A236', z: 'st1' },
        { t: 'l', x1: 60, y1: 34, x2: 56, y2: 66, w: 6, fill: '#F4A236', z: 'st2' },
        { t: 'c', x: 75, y: 46, r: 4.5, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 9, name: '버섯', diff: 0, targetLines: 84, seed: 10909,
      shape: [
        { t: 'r', x: 35, y: 52, w: 30, h: 38, rx: 12, fill: '#DEC59E', z: 'stem', shade: SHADE_CREAM },
        { t: 'e', x: 50, y: 46, rx: 40, ry: 30, fill: '#E63946', z: 'cap', shade: SHADE_RED },
        { t: 'r', x: 10, y: 46, w: 80, h: 12, rx: 6, fill: '#E63946', z: 'cap', shade: SHADE_RED },
        { t: 'c', x: 32, y: 36, r: 7, fill: '#F7E7CE', z: 'd1', accent: true },
        { t: 'c', x: 52, y: 28, r: 7.5, fill: '#F7E7CE', z: 'd2', accent: true },
        { t: 'c', x: 70, y: 40, r: 6.5, fill: '#F7E7CE', z: 'd3', accent: true }
      ]
    },
    {
      id: 10, name: '집', diff: 0, boss: true, targetLines: 94, seed: 11010,
      shape: [
        { t: 'r', x: 68, y: 16, w: 12, h: 24, rx: 2, fill: '#946138', z: 'chimney' },
        { t: 'r', x: 20, y: 46, w: 60, h: 44, rx: 4, fill: '#DEC59E', z: 'wall', shade: SHADE_CREAM },
        { t: 'p', pts: [[10,50],[50,14],[90,50]], fill: '#E63946', z: 'roof', shade: SHADE_RED },
        { t: 'r', x: 42, y: 64, w: 16, h: 26, rx: 5, fill: '#946138', z: 'door', shade: SHADE_BROWN },
        { t: 'r', x: 26, y: 55, w: 12, h: 12, rx: 2, fill: '#5D9CE6', z: 'win1', accent: true },
        { t: 'r', x: 62, y: 55, w: 12, h: 12, rx: 2, fill: '#5D9CE6', z: 'win2', accent: true }
      ]
    },
    {
      id: 11, name: '우산', diff: 0, targetLines: 86, seed: 11111,
      shape: [
        { t: 'l', x1: 50, y1: 12, x2: 50, y2: 84, w: 6, fill: '#6E4422', z: 'handle' },
        { t: 'c', x: 58, y: 84, r: 10, fill: '#6E4422', z: 'handle' },
        { t: 'c', x: 58, y: 82, r: 4.5, cut: true },
        { t: 'r', x: 46, y: 74, w: 22, h: 8, cut: true },
        { t: 'l', x1: 50, y1: 12, x2: 50, y2: 84, w: 6, fill: '#6E4422', z: 'handle' },
        { t: 'e', x: 50, y: 48, rx: 40, ry: 30, fill: '#3A7BD5', z: 'canopy', shade: SHADE_BLUE },
        { t: 'r', x: 8, y: 50, w: 84, h: 32, cut: true },
        { t: 'l', x1: 50, y1: 48, x2: 50, y2: 84, w: 6, fill: '#6E4422', z: 'handle' },
        { t: 'p', pts: [[50,18],[64,50],[36,50]], fill: '#E5466E', z: 'stripe', shade: SHADE_PINK }
      ]
    },
    {
      id: 12, name: '컵', diff: 0, targetLines: 88, seed: 11212,
      shape: [
        { t: 'e', x: 76, y: 54, rx: 14, ry: 17, fill: '#2B9E8F', z: 'handle' },
        { t: 'e', x: 75, y: 54, rx: 7, ry: 10, cut: true },
        { t: 'r', x: 18, y: 24, w: 54, h: 64, rx: 10, fill: '#2B9E8F', z: 'cup', shade: SHADE_TEAL },
        { t: 'r', x: 24, y: 44, w: 42, h: 14, rx: 4, fill: '#F4C430', z: 'band', shade: SHADE_YELLOW }
      ]
    },
    {
      id: 13, name: '나뭇잎', diff: 0, targetLines: 90, seed: 11313,
      shape: [
        { t: 'l', x1: 18, y1: 86, x2: 34, y2: 70, w: 7, fill: '#6E4422', z: 'stem' },
        { t: 'p', pts: [[26,74],[24,44],[42,24],[74,16],[84,22],[78,56],[58,76],[36,78]], fill: '#2D9C4A', z: 'leaf', shade: SHADE_GREEN },
        { t: 'l', x1: 30, y1: 72, x2: 74, y2: 26, w: 5, fill: '#87D674', z: 'vein' }
      ]
    },
    {
      id: 14, name: '달', diff: 0, targetLines: 92, seed: 11414,
      shape: [
        { t: 'c', x: 48, y: 50, r: 38, fill: '#F2BE22', z: 'moon', shade: SHADE_YELLOW },
        { t: 'c', x: 66, y: 40, r: 30, cut: true },
        { t: 'p', pts: starPts(74, 28, 10, 4.5, 5, -90), fill: '#F59E42', z: 'star', accent: true }
      ]
    },
    {
      id: 15, name: '구름', diff: 0, targetLines: 95, seed: 11515,
      shape: [
        { t: 'c', x: 30, y: 58, r: 19, fill: '#5D9CE6', z: 'cloud', shade: SHADE_BLUE },
        { t: 'c', x: 52, y: 44, r: 24, fill: '#5D9CE6', z: 'cloud', shade: SHADE_BLUE },
        { t: 'c', x: 74, y: 56, r: 18, fill: '#5D9CE6', z: 'cloud', shade: SHADE_BLUE },
        { t: 'r', x: 26, y: 54, w: 50, h: 23, rx: 10, fill: '#5D9CE6', z: 'cloud', shade: SHADE_BLUE },
        { t: 'e', x: 48, y: 36, rx: 12, ry: 6, fill: '#A8CEF5', z: 'hi' }
      ]
    },

    // ==================== 어려움 (16~30판 · 목표 100~160줄) ====================
    {
      id: 16, name: '토끼', diff: 1, targetLines: 108, seed: 21616,
      shape: [
        { t: 'e', x: 36, y: 27, rx: 9.5, ry: 22, rot: -10, fill: '#DEC59E', z: 'earL', shade: SHADE_CREAM },
        { t: 'e', x: 64, y: 27, rx: 9.5, ry: 22, rot: 10, fill: '#DEC59E', z: 'earR', shade: SHADE_CREAM },
        { t: 'e', x: 36, y: 29, rx: 4.5, ry: 13, rot: -10, fill: '#F29DA8', z: 'pinkL' },
        { t: 'e', x: 64, y: 29, rx: 4.5, ry: 13, rot: 10, fill: '#F29DA8', z: 'pinkR' },
        { t: 'e', x: 50, y: 66, rx: 32, ry: 26, fill: '#DEC59E', z: 'face', shade: SHADE_CREAM },
        { t: 'c', x: 38, y: 62, r: 4.2, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 62, y: 62, r: 4.2, fill: '#222129', z: 'e2', accent: true },
        { t: 'e', x: 50, y: 71, rx: 5, ry: 3.8, fill: '#E56674', z: 'nose', accent: true }
      ]
    },
    {
      id: 17, name: '강아지 얼굴', diff: 1, targetLines: 112, seed: 21717,
      shape: [
        { t: 'e', x: 20, y: 54, rx: 12, ry: 26, rot: 12, fill: '#7D4E28', z: 'earL', shade: SHADE_BROWN },
        { t: 'e', x: 80, y: 54, rx: 12, ry: 26, rot: -12, fill: '#7D4E28', z: 'earR', shade: SHADE_BROWN },
        { t: 'e', x: 50, y: 52, rx: 32, ry: 31, fill: '#D9A46B', z: 'face', shade: SHADE_CREAM },
        { t: 'e', x: 36, y: 47, rx: 10, ry: 10, fill: '#946138', z: 'patch' },
        { t: 'c', x: 37, y: 47, r: 4.2, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 63, y: 47, r: 4.2, fill: '#222129', z: 'e2', accent: true },
        { t: 'e', x: 50, y: 61, rx: 7, ry: 5, fill: '#222129', z: 'nose', accent: true },
        { t: 'e', x: 50, y: 75, rx: 6, ry: 8, fill: '#E86A78', z: 'tongue', accent: true }
      ]
    },
    {
      id: 18, name: '부엉이', diff: 1, targetLines: 116, seed: 21818,
      shape: [
        { t: 'p', pts: [[24,30],[16,10],[40,22]], fill: '#6E4422', z: 'tuftL' },
        { t: 'p', pts: [[76,30],[84,10],[60,22]], fill: '#6E4422', z: 'tuftR' },
        { t: 'e', x: 18, y: 60, rx: 10, ry: 20, rot: 14, fill: '#6E4422', z: 'wL' },
        { t: 'e', x: 82, y: 60, rx: 10, ry: 20, rot: -14, fill: '#6E4422', z: 'wR' },
        { t: 'e', x: 50, y: 54, rx: 28, ry: 34, fill: '#946138', z: 'body', shade: SHADE_BROWN },
        { t: 'r', x: 32, y: 84, w: 12, h: 9, rx: 3, fill: '#F2A326', z: 'fL' },
        { t: 'r', x: 56, y: 84, w: 12, h: 9, rx: 3, fill: '#F2A326', z: 'fR' },
        { t: 'e', x: 50, y: 69, rx: 17, ry: 16, fill: '#DEC59E', z: 'belly', shade: SHADE_CREAM },
        { t: 'c', x: 38, y: 40, r: 11.5, fill: '#F7EBD6', z: 'ringL' },
        { t: 'c', x: 62, y: 40, r: 11.5, fill: '#F7EBD6', z: 'ringR' },
        { t: 'c', x: 38, y: 40, r: 5, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 62, y: 40, r: 5, fill: '#222129', z: 'e2', accent: true },
        { t: 'p', pts: [[45,48],[55,48],[50,58]], fill: '#F2A326', z: 'beak', accent: true }
      ]
    },
    {
      id: 19, name: '고래', diff: 1, targetLines: 120, seed: 21919,
      shape: [
        { t: 'p', pts: [[74,56],[94,38],[90,58],[94,76],[74,64]], fill: '#3A7BD5', z: 'tail', shade: SHADE_BLUE },
        { t: 'e', x: 46, y: 58, rx: 36, ry: 24, fill: '#3A7BD5', z: 'body', shade: SHADE_BLUE },
        { t: 'r', x: 14, y: 66, w: 48, h: 16, rx: 8, fill: '#B6D5F5', z: 'belly' },
        { t: 'l', x1: 42, y1: 16, x2: 46, y2: 36, w: 6, fill: '#5EC2E6', z: 'spout' },
        { t: 'c', x: 36, y: 18, r: 5.5, fill: '#5EC2E6', z: 'spout' },
        { t: 'c', x: 52, y: 18, r: 5.5, fill: '#5EC2E6', z: 'spout' },
        { t: 'c', x: 26, y: 56, r: 4, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 20, name: '나비', diff: 1, boss: true, targetLines: 132, seed: 22020,
      shape: [
        { t: 'e', x: 28, y: 38, rx: 20, ry: 18, rot: -18, fill: '#E87E26', z: 'wUL', shade: SHADE_ORANGE },
        { t: 'e', x: 72, y: 38, rx: 20, ry: 18, rot: 18, fill: '#E87E26', z: 'wUR', shade: SHADE_ORANGE },
        { t: 'e', x: 32, y: 66, rx: 16, ry: 16, rot: 14, fill: '#8352B5', z: 'wDL', shade: SHADE_PURPLE },
        { t: 'e', x: 68, y: 66, rx: 16, ry: 16, rot: -14, fill: '#8352B5', z: 'wDR', shade: SHADE_PURPLE },
        { t: 'c', x: 26, y: 37, r: 6.5, fill: '#FCD43C', z: 'sp1', accent: true },
        { t: 'c', x: 74, y: 37, r: 6.5, fill: '#FCD43C', z: 'sp2', accent: true },
        { t: 'r', x: 45, y: 24, w: 10, h: 56, rx: 5, fill: '#2B2830', z: 'body' },
        { t: 'l', x1: 47, y1: 26, x2: 38, y2: 12, w: 4, fill: '#2B2830', z: 'ant' },
        { t: 'l', x1: 53, y1: 26, x2: 62, y2: 12, w: 4, fill: '#2B2830', z: 'ant' }
      ]
    },
    {
      id: 21, name: '해바라기', diff: 1, targetLines: 124, seed: 22121,
      shape: [
        { t: 'r', x: 46, y: 56, w: 8, h: 38, rx: 3, fill: '#2D9C4A', z: 'stem' },
        { t: 'e', x: 34, y: 78, rx: 12, ry: 6, rot: 25, fill: '#45B259', z: 'leafL' },
        { t: 'e', x: 66, y: 74, rx: 12, ry: 6, rot: -25, fill: '#2D9C4A', z: 'leafR' },
        { t: 'p', pts: starPts(50, 38, 34, 21, 12, 0), fill: '#F2BE22', z: 'petal', shade: SHADE_YELLOW },
        { t: 'c', x: 50, y: 38, r: 16, fill: '#6E4422', z: 'center', shade: SHADE_BROWN }
      ]
    },
    {
      id: 22, name: '기타', diff: 1, targetLines: 128, seed: 22222,
      shape: [
        { t: 'r', x: 45, y: 12, w: 10, h: 42, rx: 3, fill: '#6E4422', z: 'neck' },
        { t: 'r', x: 42, y: 6, w: 16, h: 12, rx: 3, fill: '#4A2E17', z: 'head' },
        { t: 'c', x: 50, y: 54, r: 19, fill: '#D98236', z: 'body', shade: SHADE_ORANGE },
        { t: 'c', x: 50, y: 74, r: 24, fill: '#D98236', z: 'body', shade: SHADE_ORANGE },
        { t: 'c', x: 50, y: 58, r: 8, fill: '#3B2616', z: 'hole' },
        { t: 'r', x: 40, y: 76, w: 20, h: 5, rx: 2, fill: '#3B2616', z: 'bridge' }
      ]
    },
    {
      id: 23, name: '커피잔', diff: 1, targetLines: 132, seed: 22323,
      shape: [
        { t: 'e', x: 50, y: 84, rx: 38, ry: 8, fill: '#84807D', z: 'saucer', shade: SHADE_GRAY },
        { t: 'e', x: 78, y: 58, rx: 13, ry: 14, fill: '#946138', z: 'handle' },
        { t: 'e', x: 77, y: 58, rx: 6.5, ry: 7.5, cut: true },
        { t: 'p', pts: [[20,40],[74,40],[68,82],[26,82]], fill: '#946138', z: 'cup', shade: SHADE_BROWN },
        { t: 'e', x: 47, y: 40, rx: 27, ry: 6, fill: '#4E2E18', z: 'coffee' },
        { t: 'l', x1: 38, y1: 28, x2: 41, y2: 14, w: 5, fill: '#B8B2A8', z: 's1' },
        { t: 'l', x1: 54, y1: 26, x2: 57, y2: 12, w: 5, fill: '#B8B2A8', z: 's2' }
      ]
    },
    {
      id: 24, name: '열기구', diff: 1, targetLines: 136, seed: 22424,
      shape: [
        { t: 'l', x1: 42, y1: 68, x2: 43, y2: 80, w: 4, fill: '#6E4422', z: 'rope' },
        { t: 'l', x1: 58, y1: 68, x2: 57, y2: 80, w: 4, fill: '#6E4422', z: 'rope' },
        { t: 'r', x: 39, y: 78, w: 22, h: 15, rx: 4, fill: '#946138', z: 'basket', shade: SHADE_BROWN },
        { t: 'c', x: 50, y: 38, r: 30, fill: '#E63946', z: 'balloon', shade: SHADE_RED },
        { t: 'p', pts: [[24,50],[76,50],[62,70],[38,70]], fill: '#E63946', z: 'balloon', shade: SHADE_RED },
        { t: 'e', x: 50, y: 40, rx: 12, ry: 28, fill: '#F2BE22', z: 'stripe', shade: SHADE_YELLOW },
        { t: 'r', x: 24, y: 42, w: 52, h: 9, rx: 3, fill: '#3A7BD5', z: 'band' }
      ]
    },
    {
      id: 25, name: '선인장', diff: 1, targetLines: 140, seed: 22525,
      shape: [
        { t: 'p', pts: [[28,74],[72,74],[66,94],[34,94]], fill: '#C8673A', z: 'pot', shade: SHADE_ORANGE },
        { t: 'r', x: 24, y: 69, w: 52, h: 8, rx: 3, fill: '#B0532A', z: 'pot' },
        { t: 'r', x: 40, y: 14, w: 20, h: 58, rx: 10, fill: '#2D9C4A', z: 'cactus', shade: SHADE_GREEN },
        { t: 'r', x: 18, y: 32, w: 14, h: 26, rx: 7, fill: '#45B259', z: 'cactus', shade: SHADE_GREEN },
        { t: 'r', x: 18, y: 46, w: 26, h: 12, rx: 6, fill: '#45B259', z: 'cactus', shade: SHADE_GREEN },
        { t: 'r', x: 68, y: 26, w: 14, h: 28, rx: 7, fill: '#2D9C4A', z: 'cactus', shade: SHADE_GREEN },
        { t: 'r', x: 56, y: 42, w: 26, h: 12, rx: 6, fill: '#2D9C4A', z: 'cactus', shade: SHADE_GREEN },
        { t: 'c', x: 50, y: 14, r: 6.5, fill: '#E5466E', z: 'flower', accent: true }
      ]
    },
    {
      id: 26, name: '거북이', diff: 1, targetLines: 144, seed: 22626,
      shape: [
        { t: 'r', x: 24, y: 64, w: 14, h: 20, rx: 6, fill: '#56B856', z: 'leg1' },
        { t: 'r', x: 58, y: 64, w: 14, h: 20, rx: 6, fill: '#56B856', z: 'leg2' },
        { t: 'p', pts: [[12,62],[24,58],[22,68]], fill: '#56B856', z: 'tail' },
        { t: 'e', x: 82, y: 54, rx: 12, ry: 11, fill: '#56B856', z: 'head', shade: SHADE_GREEN },
        { t: 'r', x: 68, y: 52, w: 14, h: 12, rx: 5, fill: '#56B856', z: 'head' },
        { t: 'e', x: 47, y: 54, rx: 28, ry: 22, fill: '#2D9C4A', z: 'shell', shade: SHADE_GREEN },
        { t: 'r', x: 19, y: 56, w: 56, h: 12, rx: 6, fill: '#946138', z: 'rim' },
        { t: 'e', x: 47, y: 46, rx: 14, ry: 10, fill: '#2B9E8F', z: 'pattern' },
        { t: 'c', x: 86, y: 51, r: 3.5, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 27, name: '아이스크림', diff: 1, targetLines: 146, seed: 22727,
      shape: [
        { t: 'p', pts: [[30,52],[70,52],[50,95]], fill: '#D9A05B', z: 'cone', shade: SHADE_CREAM },
        { t: 'c', x: 38, y: 42, r: 17, fill: '#F285A2', z: 'scoop1', shade: SHADE_PINK },
        { t: 'c', x: 62, y: 42, r: 17, fill: '#7AC9A4', z: 'scoop2', shade: SHADE_TEAL },
        { t: 'c', x: 50, y: 26, r: 17, fill: '#F6E2B3', z: 'scoop3', shade: SHADE_CREAM },
        { t: 'c', x: 50, y: 12, r: 6, fill: '#E63946', z: 'cherry', accent: true }
      ]
    },
    {
      id: 28, name: '왕관', diff: 1, targetLines: 150, seed: 22828,
      shape: [
        { t: 'p', pts: [[14,76],[10,32],[32,52],[50,22],[68,52],[90,32],[86,76]], fill: '#F2BE22', z: 'crown', shade: SHADE_YELLOW },
        { t: 'r', x: 14, y: 70, w: 72, h: 14, rx: 5, fill: '#D49812', z: 'band' },
        { t: 'c', x: 11, y: 30, r: 5.5, fill: '#FCD43C', z: 'tip1' },
        { t: 'c', x: 50, y: 19, r: 6, fill: '#FCD43C', z: 'tip2' },
        { t: 'c', x: 89, y: 30, r: 5.5, fill: '#FCD43C', z: 'tip3' },
        { t: 'c', x: 50, y: 58, r: 6.5, fill: '#E63946', z: 'gemM', accent: true },
        { t: 'c', x: 28, y: 64, r: 5, fill: '#3A7BD5', z: 'gemL', accent: true },
        { t: 'c', x: 72, y: 64, r: 5, fill: '#3A7BD5', z: 'gemR', accent: true }
      ]
    },
    {
      id: 29, name: '닻', diff: 1, targetLines: 152, seed: 22929,
      shape: [
        { t: 'c', x: 50, y: 18, r: 12, fill: '#3A5A8C', z: 'ring' },
        { t: 'c', x: 50, y: 18, r: 4.5, cut: true },
        { t: 'r', x: 43, y: 26, w: 14, h: 62, rx: 5, fill: '#3A5A8C', z: 'shank', shade: SHADE_BLUE },
        { t: 'r', x: 22, y: 34, w: 56, h: 11, rx: 4, fill: '#5D9CE6', z: 'bar' },
        { t: 'c', x: 50, y: 58, r: 35, fill: '#3A5A8C', z: 'fluke', shade: SHADE_BLUE },
        { t: 'c', x: 50, y: 53, r: 21, cut: true },
        { t: 'r', x: 10, y: 20, w: 80, h: 40, cut: true },
        { t: 'r', x: 43, y: 26, w: 14, h: 64, rx: 5, fill: '#3A5A8C', z: 'shank', shade: SHADE_BLUE },
        { t: 'r', x: 22, y: 34, w: 56, h: 11, rx: 4, fill: '#5D9CE6', z: 'bar' },
        { t: 'p', pts: [[14,54],[27,54],[20,70]], fill: '#2359A8', z: 'tipL' },
        { t: 'p', pts: [[86,54],[73,54],[80,70]], fill: '#2359A8', z: 'tipR' }
      ]
    },
    {
      id: 30, name: '공룡', diff: 1, boss: true, targetLines: 156, seed: 23030,
      shape: [
        { t: 'p', pts: [[10,64],[28,58],[34,74],[14,74]], fill: '#2D9C4A', z: 'tail', shade: SHADE_GREEN },
        { t: 'e', x: 48, y: 64, rx: 24, ry: 17, fill: '#2D9C4A', z: 'body', shade: SHADE_GREEN },
        { t: 'r', x: 32, y: 74, w: 12, h: 18, rx: 4, fill: '#1F7A38', z: 'leg1' },
        { t: 'r', x: 54, y: 74, w: 12, h: 18, rx: 4, fill: '#1F7A38', z: 'leg2' },
        { t: 'r', x: 58, y: 24, w: 16, h: 38, rx: 7, fill: '#2D9C4A', z: 'neck', shade: SHADE_GREEN },
        { t: 'r', x: 58, y: 16, w: 30, h: 18, rx: 8, fill: '#45B259', z: 'head', shade: SHADE_GREEN },
        { t: 'p', pts: [[52,20],[58,28],[52,32]], fill: '#F2BE22', z: 'sp1', accent: true },
        { t: 'p', pts: [[52,36],[58,44],[52,48]], fill: '#F2BE22', z: 'sp2', accent: true },
        { t: 'p', pts: [[34,44],[42,50],[36,54]], fill: '#F2BE22', z: 'sp3', accent: true },
        { t: 'e', x: 50, y: 70, rx: 14, ry: 8, fill: '#9EE08A', z: 'belly' },
        { t: 'c', x: 75, y: 22, r: 3.8, fill: '#222129', z: 'eye', accent: true }
      ]
    },

    // ==================== 매우 어려움 (31~42판 · 목표 160~240줄) ====================
    {
      id: 31, name: '사슴', diff: 2, targetLines: 172, seed: 33131,
      shape: [
        { t: 'l', x1: 38, y1: 36, x2: 24, y2: 12, w: 5.5, fill: '#6E4422', z: 'antL' },
        { t: 'l', x1: 30, y1: 24, x2: 16, y2: 22, w: 4.5, fill: '#6E4422', z: 'antL' },
        { t: 'l', x1: 34, y1: 28, x2: 36, y2: 14, w: 4.5, fill: '#6E4422', z: 'antL' },
        { t: 'l', x1: 62, y1: 36, x2: 76, y2: 12, w: 5.5, fill: '#6E4422', z: 'antR' },
        { t: 'l', x1: 70, y1: 24, x2: 84, y2: 22, w: 4.5, fill: '#6E4422', z: 'antR' },
        { t: 'l', x1: 66, y1: 28, x2: 64, y2: 14, w: 4.5, fill: '#6E4422', z: 'antR' },
        { t: 'e', x: 24, y: 46, rx: 11, ry: 6, rot: 18, fill: '#946138', z: 'earL' },
        { t: 'e', x: 76, y: 46, rx: 11, ry: 6, rot: -18, fill: '#946138', z: 'earR' },
        { t: 'r', x: 38, y: 74, w: 24, h: 20, rx: 6, fill: '#946138', z: 'neck', shade: SHADE_BROWN },
        { t: 'p', pts: [[30,40],[70,40],[72,62],[58,84],[42,84],[28,62]], fill: '#BA8456', z: 'face', shade: SHADE_BROWN },
        { t: 'e', x: 50, y: 74, rx: 12, ry: 9, fill: '#DEC59E', z: 'muzzle' },
        { t: 'c', x: 39, y: 56, r: 4, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 61, y: 56, r: 4, fill: '#222129', z: 'e2', accent: true },
        { t: 'e', x: 50, y: 74, rx: 5.5, ry: 4, fill: '#222129', z: 'nose', accent: true }
      ]
    },
    {
      id: 32, name: '문어', diff: 2, targetLines: 178, seed: 33232,
      shape: [
        { t: 'l', x1: 30, y1: 58, x2: 14, y2: 84, w: 10, fill: '#9B59B6', z: 't1', shade: SHADE_PURPLE },
        { t: 'l', x1: 42, y1: 60, x2: 34, y2: 90, w: 10, fill: '#8352B5', z: 't2', shade: SHADE_PURPLE },
        { t: 'l', x1: 58, y1: 60, x2: 66, y2: 90, w: 10, fill: '#8352B5', z: 't3', shade: SHADE_PURPLE },
        { t: 'l', x1: 70, y1: 58, x2: 86, y2: 84, w: 10, fill: '#9B59B6', z: 't4', shade: SHADE_PURPLE },
        { t: 'c', x: 50, y: 38, r: 28, fill: '#9B59B6', z: 'head', shade: SHADE_PURPLE },
        { t: 'c', x: 39, y: 42, r: 6, fill: '#FFFDF8', z: 'ew1' },
        { t: 'c', x: 61, y: 42, r: 6, fill: '#FFFDF8', z: 'ew2' },
        { t: 'c', x: 39, y: 42, r: 3.4, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 61, y: 42, r: 3.4, fill: '#222129', z: 'e2', accent: true }
      ]
    },
    {
      id: 33, name: '펭귄', diff: 2, targetLines: 184, seed: 33333,
      shape: [
        { t: 'e', x: 36, y: 88, rx: 10, ry: 5, fill: '#F07427', z: 'f1' },
        { t: 'e', x: 64, y: 88, rx: 10, ry: 5, fill: '#F07427', z: 'f2' },
        { t: 'e', x: 20, y: 58, rx: 8, ry: 18, rot: 18, fill: '#2D3440', z: 'wL' },
        { t: 'e', x: 80, y: 58, rx: 8, ry: 18, rot: -18, fill: '#2D3440', z: 'wR' },
        { t: 'e', x: 50, y: 56, rx: 28, ry: 34, fill: '#2D3440', z: 'body', shade: ['#465061', '#2D3440', '#1E232B'] },
        { t: 'c', x: 50, y: 28, r: 20, fill: '#2D3440', z: 'head' },
        { t: 'e', x: 50, y: 62, rx: 19, ry: 24, fill: '#EAE3D5', z: 'belly' },
        { t: 'c', x: 42, y: 27, r: 3.6, fill: '#FFFDF8', z: 'e1', accent: true },
        { t: 'c', x: 58, y: 27, r: 3.6, fill: '#FFFDF8', z: 'e2', accent: true },
        { t: 'p', pts: [[44,33],[56,33],[50,42]], fill: '#F07427', z: 'beak', accent: true }
      ]
    },
    {
      id: 34, name: '열쇠', diff: 2, targetLines: 188, seed: 33434,
      shape: [
        { t: 'c', x: 30, y: 50, r: 22, fill: '#E8A825', z: 'bow', shade: SHADE_YELLOW },
        { t: 'c', x: 30, y: 50, r: 10, cut: true },
        { t: 'r', x: 48, y: 44, w: 44, h: 12, rx: 4, fill: '#E8A825', z: 'shaft', shade: SHADE_YELLOW },
        { t: 'r', x: 66, y: 54, w: 9, h: 16, rx: 3, fill: '#D49812', z: 'tooth1' },
        { t: 'r', x: 80, y: 54, w: 9, h: 20, rx: 3, fill: '#D49812', z: 'tooth2' }
      ]
    },
    {
      id: 35, name: '로켓', diff: 2, targetLines: 194, seed: 33535,
      shape: [
        { t: 'p', pts: [[40,76],[60,76],[50,96]], fill: '#F4A236', z: 'flame', shade: SHADE_ORANGE },
        { t: 'p', pts: [[34,54],[14,76],[36,74]], fill: '#E63946', z: 'finL', shade: SHADE_RED },
        { t: 'p', pts: [[66,54],[86,76],[64,74]], fill: '#E63946', z: 'finR', shade: SHADE_RED },
        { t: 'e', x: 50, y: 46, rx: 19, ry: 34, fill: '#D9D5CE', z: 'body', shade: SHADE_GRAY },
        { t: 'p', pts: [[35,28],[50,6],[65,28]], fill: '#E63946', z: 'nose', shade: SHADE_RED },
        { t: 'c', x: 50, y: 42, r: 9.5, fill: '#3A7BD5', z: 'win', shade: SHADE_BLUE }
      ]
    },
    {
      id: 36, name: '등대', diff: 2, targetLines: 200, seed: 33636,
      shape: [
        { t: 'p', pts: [[16,92],[84,92],[78,80],[22,80]], fill: '#6E7A85', z: 'rock', shade: SHADE_GRAY },
        { t: 'p', pts: [[36,34],[64,34],[70,82],[30,82]], fill: '#E8E2D5', z: 'tower' },
        { t: 'r', x: 35, y: 46, w: 30, h: 11, fill: '#E63946', z: 'st1', shade: SHADE_RED },
        { t: 'r', x: 32, y: 66, w: 36, h: 11, fill: '#E63946', z: 'st2', shade: SHADE_RED },
        { t: 'r', x: 38, y: 20, w: 24, h: 15, rx: 3, fill: '#FCD43C', z: 'lamp', shade: SHADE_YELLOW },
        { t: 'p', pts: [[34,22],[50,8],[66,22]], fill: '#E63946', z: 'roof' },
        { t: 'r', x: 32, y: 33, w: 36, h: 5, rx: 2, fill: '#2D3440', z: 'deck' }
      ]
    },
    {
      id: 37, name: '피아노', diff: 2, targetLines: 206, seed: 33737,
      shape: [
        { t: 'p', pts: [[18,46],[62,14],[70,20],[28,50]], fill: '#3A3E4A', z: 'lid' },
        { t: 'l', x1: 58, y1: 24, x2: 58, y2: 48, w: 5, fill: '#6E4422', z: 'prop' },
        { t: 'r', x: 18, y: 68, w: 9, h: 24, rx: 2, fill: '#2A2C34', z: 'leg1' },
        { t: 'r', x: 46, y: 68, w: 9, h: 24, rx: 2, fill: '#2A2C34', z: 'leg2' },
        { t: 'r', x: 74, y: 68, w: 9, h: 24, rx: 2, fill: '#2A2C34', z: 'leg3' },
        { t: 'r', x: 14, y: 44, w: 72, h: 26, rx: 4, fill: '#2A2C34', z: 'case', shade: ['#454854', '#2A2C34', '#18191F'] },
        { t: 'r', x: 14, y: 54, w: 74, h: 12, rx: 2, fill: '#ECE6DA', z: 'keys' },
        { t: 'r', x: 22, y: 54, w: 5.5, h: 7.5, fill: '#18191F', z: 'k1', accent: true },
        { t: 'r', x: 33, y: 54, w: 5.5, h: 7.5, fill: '#18191F', z: 'k2', accent: true },
        { t: 'r', x: 49, y: 54, w: 5.5, h: 7.5, fill: '#18191F', z: 'k3', accent: true },
        { t: 'r', x: 60, y: 54, w: 5.5, h: 7.5, fill: '#18191F', z: 'k4', accent: true },
        { t: 'r', x: 71, y: 54, w: 5.5, h: 7.5, fill: '#18191F', z: 'k5', accent: true }
      ]
    },
    {
      id: 38, name: '자전거', diff: 2, targetLines: 212, seed: 33838,
      shape: [
        { t: 'c', x: 24, y: 68, r: 20, fill: '#3A404A', z: 'wL' },
        { t: 'c', x: 24, y: 68, r: 8, cut: true },
        { t: 'c', x: 76, y: 68, r: 20, fill: '#3A404A', z: 'wR' },
        { t: 'c', x: 76, y: 68, r: 8, cut: true },
        { t: 'l', x1: 24, y1: 68, x2: 48, y2: 66, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'l', x1: 24, y1: 68, x2: 40, y2: 40, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'l', x1: 48, y1: 66, x2: 40, y2: 40, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'l', x1: 48, y1: 66, x2: 66, y2: 40, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'l', x1: 40, y1: 40, x2: 66, y2: 40, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'l', x1: 64, y1: 28, x2: 76, y2: 68, w: 8, fill: '#E63946', z: 'frame' },
        { t: 'r', x: 30, y: 30, w: 20, h: 8, rx: 3, fill: '#6E4422', z: 'seat' },
        { t: 'l', x1: 56, y1: 25, x2: 75, y2: 25, w: 7, fill: '#2D3440', z: 'handle' }
      ]
    },
    {
      id: 39, name: '여우', diff: 2, targetLines: 218, seed: 33939,
      shape: [
        { t: 'p', pts: [[16,44],[14,12],[42,30]], fill: '#E86E26', z: 'earL', shade: SHADE_ORANGE },
        { t: 'p', pts: [[84,44],[86,12],[58,30]], fill: '#E86E26', z: 'earR', shade: SHADE_ORANGE },
        { t: 'p', pts: [[20,38],[19,20],[34,31]], fill: '#3B302A', z: 'inL' },
        { t: 'p', pts: [[80,38],[81,20],[66,31]], fill: '#3B302A', z: 'inR' },
        { t: 'p', pts: [[12,50],[30,30],[70,30],[88,50],[50,88]], fill: '#E86E26', z: 'head', shade: SHADE_ORANGE },
        { t: 'p', pts: [[18,56],[44,64],[50,86]], fill: '#F0E6D6', z: 'cheekL' },
        { t: 'p', pts: [[82,56],[56,64],[50,86]], fill: '#F0E6D6', z: 'cheekR' },
        { t: 'c', x: 37, y: 52, r: 4, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 63, y: 52, r: 4, fill: '#222129', z: 'e2', accent: true },
        { t: 'c', x: 50, y: 82, r: 5.5, fill: '#222129', z: 'nose', accent: true }
      ]
    },
    {
      id: 40, name: '산과 해', diff: 2, boss: true, targetLines: 230, seed: 34040,
      shape: [
        { t: 'c', x: 72, y: 26, r: 15, fill: '#F4A236', z: 'sun', shade: SHADE_YELLOW },
        { t: 'p', pts: [[8,86],[40,26],[72,86]], fill: '#2D7D5F', z: 'm1', shade: SHADE_TEAL },
        { t: 'p', pts: [[34,86],[64,38],[94,86]], fill: '#23634B', z: 'm2', shade: SHADE_GREEN },
        { t: 'p', pts: [[31,43],[40,26],[49,43],[43,40],[40,45],[36,40]], fill: '#EFECE6', z: 'snow1' },
        { t: 'p', pts: [[56,51],[64,38],[72,51],[67,49],[64,53],[60,49]], fill: '#EFECE6', z: 'snow2' },
        { t: 'r', x: 10, y: 80, w: 80, h: 12, rx: 5, fill: '#3A7BD5', z: 'lake', shade: SHADE_BLUE }
      ]
    },
    {
      id: 41, name: '꽃병', diff: 2, targetLines: 224, seed: 34141,
      shape: [
        { t: 'l', x1: 50, y1: 24, x2: 50, y2: 46, w: 5, fill: '#2D9C4A', z: 'stem' },
        { t: 'l', x1: 36, y1: 28, x2: 46, y2: 46, w: 5, fill: '#2D9C4A', z: 'stem' },
        { t: 'l', x1: 64, y1: 28, x2: 54, y2: 46, w: 5, fill: '#2D9C4A', z: 'stem' },
        { t: 'c', x: 50, y: 18, r: 10, fill: '#E5466E', z: 'fl1', shade: SHADE_PINK },
        { t: 'c', x: 33, y: 24, r: 9, fill: '#F2BE22', z: 'fl2', shade: SHADE_YELLOW },
        { t: 'c', x: 67, y: 24, r: 9, fill: '#8352B5', z: 'fl3', shade: SHADE_PURPLE },
        { t: 'r', x: 38, y: 40, w: 24, h: 12, rx: 4, fill: '#2B9E8F', z: 'neck' },
        { t: 'e', x: 50, y: 70, rx: 25, ry: 24, fill: '#2B9E8F', z: 'vase', shade: SHADE_TEAL },
        { t: 'r', x: 28, y: 66, w: 44, h: 8, rx: 3, fill: '#F4C430', z: 'stripe' }
      ]
    },
    {
      id: 42, name: '백조', diff: 2, targetLines: 234, seed: 34242,
      shape: [
        { t: 'r', x: 12, y: 80, w: 76, h: 10, rx: 5, fill: '#5D9CE6', z: 'water', shade: SHADE_BLUE },
        { t: 'e', x: 46, y: 66, rx: 30, ry: 17, fill: '#DBD6CC', z: 'body', shade: SHADE_GRAY },
        { t: 'e', x: 42, y: 60, rx: 19, ry: 11, rot: -12, fill: '#EFECE6', z: 'wing' },
        { t: 'l', x1: 68, y1: 62, x2: 72, y2: 34, w: 11, fill: '#DBD6CC', z: 'neck' },
        { t: 'c', x: 70, y: 26, r: 10, fill: '#DBD6CC', z: 'head' },
        { t: 'p', pts: [[76,24],[90,28],[78,33]], fill: '#F07427', z: 'bill', accent: true },
        { t: 'c', x: 74, y: 24, r: 3, fill: '#222129', z: 'eye', accent: true }
      ]
    },

    // ==================== 극한 (43~50판 · 목표 240~320줄 · NEW) ====================
    {
      id: 43, name: '사자 얼굴', diff: 3, targetLines: 252, seed: 44343,
      shape: [
        { t: 'p', pts: starPts(50, 52, 45, 35, 14, 0), fill: '#B85D19', z: 'mane', shade: SHADE_BROWN },
        { t: 'c', x: 30, y: 30, r: 8, fill: '#E8A849', z: 'earL' },
        { t: 'c', x: 70, y: 30, r: 8, fill: '#E8A849', z: 'earR' },
        { t: 'c', x: 50, y: 52, r: 27, fill: '#F2B449', z: 'face', shade: SHADE_YELLOW },
        { t: 'e', x: 50, y: 62, rx: 14, ry: 10, fill: '#F6E0B5', z: 'muzzle' },
        { t: 'c', x: 39, y: 48, r: 4, fill: '#222129', z: 'e1', accent: true },
        { t: 'c', x: 61, y: 48, r: 4, fill: '#222129', z: 'e2', accent: true },
        { t: 'p', pts: [[44,56],[56,56],[50,64]], fill: '#5A3218', z: 'nose', accent: true }
      ]
    },
    {
      id: 44, name: '용', diff: 3, targetLines: 262, seed: 44444,
      shape: [
        { t: 'p', pts: [[44,44],[14,18],[22,52],[46,56]], fill: '#E63946', z: 'wing', shade: SHADE_RED },
        { t: 'p', pts: [[14,76],[36,70],[34,84],[10,86]], fill: '#2D9C4A', z: 'tail', shade: SHADE_GREEN },
        { t: 'e', x: 48, y: 68, rx: 24, ry: 17, fill: '#2D9C4A', z: 'body', shade: SHADE_GREEN },
        { t: 'r', x: 58, y: 26, w: 16, h: 38, rx: 7, fill: '#2D9C4A', z: 'neck', shade: SHADE_GREEN },
        { t: 'r', x: 56, y: 18, w: 28, h: 17, rx: 7, fill: '#45B259', z: 'head', shade: SHADE_GREEN },
        { t: 'l', x1: 60, y1: 18, x2: 52, y2: 8, w: 5, fill: '#F4C430', z: 'horn' },
        { t: 'p', pts: [[82,24],[96,20],[92,32]], fill: '#F07427', z: 'fire', shade: SHADE_ORANGE },
        { t: 'e', x: 50, y: 74, rx: 14, ry: 8, fill: '#F4C430', z: 'belly' },
        { t: 'c', x: 72, y: 24, r: 3.5, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 45, name: '성', diff: 3, targetLines: 270, seed: 44545,
      shape: [
        { t: 'r', x: 16, y: 40, w: 18, h: 50, rx: 2, fill: '#A8A4A0', z: 'tL', shade: SHADE_GRAY },
        { t: 'r', x: 66, y: 40, w: 18, h: 50, rx: 2, fill: '#A8A4A0', z: 'tR', shade: SHADE_GRAY },
        { t: 'r', x: 38, y: 28, w: 24, h: 62, rx: 2, fill: '#B8B3AD', z: 'tM', shade: SHADE_GRAY },
        { t: 'r', x: 24, y: 56, w: 52, h: 34, rx: 2, fill: '#A8A4A0', z: 'wall', shade: SHADE_GRAY },
        { t: 'p', pts: [[13,42],[25,20],[37,42]], fill: '#3A7BD5', z: 'rL', shade: SHADE_BLUE },
        { t: 'p', pts: [[63,42],[75,20],[87,42]], fill: '#3A7BD5', z: 'rR', shade: SHADE_BLUE },
        { t: 'p', pts: [[35,30],[50,8],[65,30]], fill: '#E63946', z: 'rM', shade: SHADE_RED },
        { t: 'r', x: 42, y: 68, w: 16, h: 22, rx: 8, fill: '#6E4422', z: 'gate' }
      ]
    },
    {
      id: 46, name: '기차', diff: 3, targetLines: 278, seed: 44646,
      shape: [
        { t: 'c', x: 72, y: 18, r: 8, fill: '#B8B4AE', z: 'sm1' },
        { t: 'c', x: 60, y: 14, r: 7, fill: '#C8C4BE', z: 'sm2' },
        { t: 'r', x: 66, y: 26, w: 12, h: 22, rx: 3, fill: '#2D3440', z: 'stack' },
        { t: 'r', x: 14, y: 26, w: 32, h: 48, rx: 4, fill: '#E63946', z: 'cab', shade: SHADE_RED },
        { t: 'r', x: 10, y: 22, w: 40, h: 7, rx: 3, fill: '#2D3440', z: 'roof' },
        { t: 'r', x: 44, y: 42, w: 42, h: 32, rx: 6, fill: '#3A7BD5', z: 'boiler', shade: SHADE_BLUE },
        { t: 'p', pts: [[84,60],[94,74],[84,74]], fill: '#F2BE22', z: 'cow' },
        { t: 'r', x: 20, y: 34, w: 18, h: 16, rx: 3, fill: '#FCD43C', z: 'win' },
        { t: 'c', x: 28, y: 78, r: 12, fill: '#2D3440', z: 'wh1' },
        { t: 'c', x: 56, y: 80, r: 10, fill: '#2D3440', z: 'wh2' },
        { t: 'c', x: 76, y: 80, r: 10, fill: '#2D3440', z: 'wh3' }
      ]
    },
    {
      id: 47, name: '공작새', diff: 3, targetLines: 286, seed: 44747,
      shape: [
        { t: 'p', pts: starPts(50, 58, 44, 34, 12, -90), fill: '#2B9E8F', z: 'fan', shade: SHADE_TEAL },
        { t: 'r', x: 4, y: 66, w: 92, h: 34, cut: true },
        { t: 'c', x: 20, y: 46, r: 5.5, fill: '#F4C430', z: 'sp1', accent: true },
        { t: 'c', x: 33, y: 29, r: 5.5, fill: '#F4C430', z: 'sp2', accent: true },
        { t: 'c', x: 50, y: 22, r: 5.5, fill: '#F4C430', z: 'sp3', accent: true },
        { t: 'c', x: 67, y: 29, r: 5.5, fill: '#F4C430', z: 'sp4', accent: true },
        { t: 'c', x: 80, y: 46, r: 5.5, fill: '#F4C430', z: 'sp5', accent: true },
        { t: 'e', x: 50, y: 74, rx: 14, ry: 17, fill: '#2359A8', z: 'body', shade: SHADE_BLUE },
        { t: 'r', x: 43, y: 84, w: 5, h: 10, rx: 2, fill: '#F07427', z: 'legL' },
        { t: 'r', x: 52, y: 84, w: 5, h: 10, rx: 2, fill: '#F07427', z: 'legR' },
        { t: 'r', x: 45, y: 42, w: 10, h: 28, rx: 5, fill: '#2359A8', z: 'neck', shade: SHADE_BLUE },
        { t: 'c', x: 50, y: 39, r: 8.5, fill: '#3A7BD5', z: 'head' },
        { t: 'p', pts: [[56,37],[69,41],[56,44]], fill: '#F07427', z: 'beak', accent: true }
      ]
    },
    {
      id: 48, name: '범선', diff: 3, targetLines: 294, seed: 44848,
      shape: [
        { t: 'r', x: 47, y: 12, w: 6, h: 56, rx: 2, fill: '#6E4422', z: 'mast' },
        { t: 'p', pts: [[52,12],[68,17],[52,22]], fill: '#E63946', z: 'flag' },
        { t: 'p', pts: [[46,20],[18,60],[46,60]], fill: '#E8DEC8', z: 'sailL', shade: SHADE_CREAM },
        { t: 'p', pts: [[54,24],[84,60],[54,60]], fill: '#F2E7D3', z: 'sailR', shade: SHADE_CREAM },
        { t: 'r', x: 26, y: 46, w: 20, h: 6, fill: '#E63946', z: 'stL' },
        { t: 'r', x: 54, y: 46, w: 22, h: 6, fill: '#3A7BD5', z: 'stR' },
        { t: 'p', pts: [[12,66],[88,66],[76,88],[24,88]], fill: '#946138', z: 'hull', shade: SHADE_BROWN },
        { t: 'r', x: 10, y: 84, w: 80, h: 9, rx: 4, fill: '#3A7BD5', z: 'sea', shade: SHADE_BLUE }
      ]
    },
    {
      id: 49, name: '코끼리', diff: 3, targetLines: 304, seed: 44949,
      shape: [
        { t: 'r', x: 24, y: 66, w: 14, h: 24, rx: 5, fill: '#7B8794', z: 'leg1', shade: SHADE_GRAY },
        { t: 'r', x: 52, y: 66, w: 14, h: 24, rx: 5, fill: '#7B8794', z: 'leg2', shade: SHADE_GRAY },
        { t: 'e', x: 44, y: 54, rx: 28, ry: 22, fill: '#8E9AA8', z: 'body', shade: SHADE_GRAY },
        { t: 'c', x: 70, y: 44, r: 17, fill: '#8E9AA8', z: 'head', shade: SHADE_GRAY },
        { t: 'e', x: 58, y: 46, rx: 14, ry: 18, fill: '#A8B3BF', z: 'ear' },
        { t: 'l', x1: 82, y1: 48, x2: 88, y2: 72, w: 11, fill: '#8E9AA8', z: 'trunk' },
        { t: 'l', x1: 88, y1: 72, x2: 94, y2: 64, w: 9, fill: '#8E9AA8', z: 'trunk' },
        { t: 'l', x1: 78, y1: 58, x2: 88, y2: 62, w: 5, fill: '#F5EFE2', z: 'tusk', accent: true },
        { t: 'c', x: 76, y: 40, r: 3.5, fill: '#222129', z: 'eye', accent: true }
      ]
    },
    {
      id: 50, name: '지구본', diff: 3, boss: true, targetLines: 312, seed: 45050,
      shape: [
        { t: 'r', x: 26, y: 84, w: 48, h: 10, rx: 5, fill: '#946138', z: 'base', shade: SHADE_BROWN },
        { t: 'r', x: 45, y: 70, w: 10, h: 16, rx: 3, fill: '#BA8456', z: 'stand' },
        { t: 'c', x: 50, y: 44, r: 35, fill: '#D49812', z: 'arc' },
        { t: 'c', x: 50, y: 44, r: 30, cut: true },
        { t: 'r', x: 48, y: 6, w: 44, h: 74, cut: true },
        { t: 'c', x: 50, y: 44, r: 28, fill: '#3A7BD5', z: 'ocean', shade: SHADE_BLUE },
        { t: 'p', pts: [[28,34],[42,26],[48,38],[40,54],[28,48]], fill: '#3BA854', z: 'land1', shade: SHADE_GREEN },
        { t: 'p', pts: [[54,28],[70,32],[74,46],[62,56],[54,44]], fill: '#2D9C4A', z: 'land2', shade: SHADE_GREEN },
        { t: 'p', pts: [[44,58],[56,56],[52,68],[42,66]], fill: '#45B259', z: 'land3', shade: SHADE_GREEN }
      ]
    },
    {
      id: 51, name: '별꽃 51', diff: 0, targetLines: 85, seed: 705151, boss: false,
      shape: [{"t":"p","pts":[[85.07,79.77],[65.07,79.36],[53.75,95.85],[39.9,81.42],[20.23,85.07],[20.64,65.07],[4.15,53.75],[18.58,39.9],[14.93,20.23],[34.93,20.64],[46.25,4.15],[60.1,18.58],[79.77,14.93],[79.36,34.93],[95.85,46.25],[81.42,60.1]],"fill":"#2D9C4A","z":"petals"},{"t":"c","x":50,"y":50,"r":12,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 52, name: '별꽃 52', diff: 0, targetLines: 85, seed: 705252, boss: false,
      shape: [{"t":"p","pts":[[80.68,84.28],[62.64,81.56],[51.46,95.98],[39.39,82.3],[21.57,86.16],[21.11,67.93],[4.98,59.43],[16.35,45.17],[9.45,28.28],[27.33,24.66],[32.9,7.3],[48.92,16.02],[64.35,6.3],[71.01,23.27],[89.08,25.74],[83.28,43.03],[95.53,56.54],[79.97,66.05]],"fill":"#3A7BD5","z":"petals"},{"t":"c","x":50,"y":50,"r":13,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 53, name: '별꽃 53', diff: 0, targetLines: 85, seed: 705353, boss: false,
      shape: [{"t":"p","pts":[[75.71,88.15],[59.63,83.65],[48.37,95.97],[38.02,82.88],[21.66,86.24],[20.98,69.56],[5.78,62.66],[15.02,48.76],[6.78,34.25],[22.43,28.44],[24.29,11.85],[40.37,16.35],[51.63,4.03],[61.98,17.12],[78.34,13.76],[79.02,30.44],[94.22,37.34],[84.98,51.24],[93.22,65.75],[77.57,71.56]],"fill":"#8352B5","z":"petals"},{"t":"c","x":50,"y":50,"r":14,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 54, name: '별꽃 54', diff: 1, targetLines: 135, seed: 705454, boss: false,
      shape: [{"t":"p","pts":[[70.26,91.3],[54.58,76.61],[44.71,95.7],[39.47,74.86],[20.85,85.58],[27.7,65.22],[6.24,64.17],[23.01,50.74],[5.52,38.26],[26.89,36.03],[18.93,16.08],[38.11,25.76],[42.2,4.67],[53.1,23.18],[67.95,7.65],[67.11,29.11],[88,24.07],[75.69,41.68],[95.98,48.73],[76.11,56.89],[89.37,73.79],[68.24,69.91]],"fill":"#E63946","z":"petals"},{"t":"c","x":50,"y":50,"r":15,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 55, name: '별꽃 55', diff: 1, targetLines: 135, seed: 705555, boss: false,
      shape: [{"t":"p","pts":[[64.43,93.68],[51.6,77.95],[40.65,95.04],[37.41,75.01],[19.39,84.33],[26.59,65.36],[6.32,64.43],[22.05,51.6],[4.96,40.65],[24.99,37.41],[15.67,19.39],[34.64,26.59],[35.57,6.32],[48.4,22.05],[59.35,4.96],[62.59,24.99],[80.61,15.67],[73.41,34.64],[93.68,35.57],[77.95,48.4],[95.04,59.35],[75.01,62.59],[84.33,80.61],[65.36,73.41]],"fill":"#E87E26","z":"petals"},{"t":"c","x":50,"y":50,"r":16,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 56, name: '별꽃 56', diff: 1, targetLines: 135, seed: 705656, boss: false,
      shape: [{"t":"p","pts":[[58.33,95.24],[37.48,76.16],[9.55,71.9],[21.25,46.18],[16.67,18.29],[44.75,21.48],[69.86,8.51],[75.5,36.19],[95.6,56.06],[71.01,69.99]],"fill":"#F2BE22","z":"petals"},{"t":"c","x":50,"y":50,"r":10,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 57, name: '별꽃 57', diff: 2, targetLines: 210, seed: 705757, boss: false,
      shape: [{"t":"p","pts":[[52.07,95.95],[36.18,76.63],[11.24,74.77],[20.03,51.35],[9.17,28.81],[33.85,24.72],[47.93,4.05],[63.82,23.37],[88.76,25.23],[79.97,48.65],[90.83,71.19],[66.15,75.28]],"fill":"#2D9C4A","z":"petals"},{"t":"c","x":50,"y":50,"r":11,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 58, name: '별꽃 58', diff: 2, targetLines: 210, seed: 705858, boss: false,
      shape: [{"t":"p","pts":[[45.77,95.81],[34.04,76.58],[11.55,75.25],[19.27,54.09],[6.28,35.69],[27.64,28.53],[33.93,6.9],[52.85,19.13],[73.68,10.56],[75.91,32.98],[95.6,43.93],[79.46,59.65],[83.18,81.86],[60.83,79.05]],"fill":"#3A7BD5","z":"petals"},{"t":"c","x":50,"y":50,"r":12,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 59, name: '별꽃 59', diff: 3, targetLines: 290, seed: 705959, boss: false,
      shape: [{"t":"p","pts":[[39.56,94.8],[31.36,76.01],[10.94,74.29],[18.43,55.21],[5.2,39.56],[23.99,31.36],[25.71,10.94],[44.79,18.43],[60.44,5.2],[68.64,23.99],[89.06,25.71],[81.57,44.79],[94.8,60.44],[76.01,68.64],[74.29,89.06],[55.21,81.57]],"fill":"#8352B5","z":"petals"},{"t":"c","x":50,"y":50,"r":13,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 60, name: '별꽃 60', diff: 3, targetLines: 290, seed: 706060, boss: true,
      shape: [{"t":"p","pts":[[33.54,92.95],[28.36,74.92],[9.78,72.32],[17.41,55.18],[4.84,41.25],[21.7,33.02],[21.03,14.27],[39.24,18.8],[50.78,4.01],[61.81,19.19],[80.16,15.27],[78.85,33.99],[95.43,42.78],[82.4,56.28],[89.44,73.67],[70.78,75.64],[65,93.49],[49.44,83]],"fill":"#E63946","z":"petals"},{"t":"c","x":50,"y":50,"r":14,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 61, name: '별꽃 61', diff: 0, targetLines: 85, seed: 706161, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[27.82,90.3],[25.21,73.27],[8.37,69.57],[16.27,54.25],[4.82,41.36],[20.21,33.61],[18.52,16.46],[35.53,19.23],[44.25,4.36],[56.38,16.6],[72.18,9.7],[74.79,26.73],[91.63,30.43],[83.73,45.75],[95.18,58.64],[79.79,66.39],[81.48,83.54],[64.47,80.77],[55.75,95.64],[43.62,83.4]],"fill":"#E87E26","z":"petals"},{"t":"c","x":50,"y":50,"r":15,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 62, name: '별꽃 62', diff: 0, targetLines: 85, seed: 706262, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[22.53,86.9],[22.04,71.05],[6.94,66.19],[15.1,52.59],[5.03,40.34],[19.24,33.31],[17.39,17.56],[33.15,19.32],[40.11,5.08],[52.41,15.08],[65.96,6.86],[70.9,21.93],[86.75,22.34],[82.76,37.68],[95.87,46.6],[84.22,57.35],[90.43,71.94],[74.81,74.68],[72.15,90.32],[57.53,84.18],[46.84,95.89],[37.85,82.82]],"fill":"#F2BE22","z":"petals"},{"t":"c","x":50,"y":50,"r":16,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 63, name: '별꽃 63', diff: 0, targetLines: 85, seed: 706363, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[17.75,82.8],[26.73,63.7],[5.67,62.28],[23,50.23],[5.47,38.47],[26.51,36.7],[17.2,17.75],[36.3,26.73],[37.72,5.67],[49.77,23],[61.53,5.47],[63.3,26.51],[82.25,17.2],[73.27,36.3],[94.33,37.72],[77,49.77],[94.53,61.53],[73.49,63.3],[82.8,82.25],[63.7,73.27],[62.28,94.33],[50.23,77],[38.47,94.53],[36.7,73.49]],"fill":"#2D9C4A","z":"petals"},{"t":"c","x":50,"y":50,"r":10,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 64, name: '별꽃 64', diff: 1, targetLines: 135, seed: 706464, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[13.57,78.09],[22.01,50.8],[12.03,24.03],[40.59,23.63],[62.96,5.86],[72.17,32.9],[95.98,48.69],[73.11,65.81],[65.45,93.33],[42.11,76.87]],"fill":"#3A7BD5","z":"petals"},{"t":"c","x":50,"y":50,"r":11,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 65, name: '별꽃 65', diff: 1, targetLines: 135, seed: 706565, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[10.08,72.85],[21,49.89],[10.25,26.85],[35.6,24.83],[50.18,4],[64.6,24.94],[89.92,27.15],[79,50.11],[89.75,73.15],[64.4,75.17],[49.82,96],[35.4,75.06]],"fill":"#8352B5","z":"petals"},{"t":"c","x":50,"y":50,"r":12,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 66, name: '별꽃 66', diff: 1, targetLines: 135, seed: 706666, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[7.33,67.18],[20.07,48.02],[9.96,27.35],[32.88,25.36],[42.75,4.58],[58.59,21.26],[80.99,16.01],[77.83,38.8],[95.9,53.03],[76.11,64.77],[76.25,87.78],[54.73,79.62],[36.83,94.07],[29.79,72.17]],"fill":"#E63946","z":"petals"},{"t":"c","x":50,"y":50,"r":13,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 67, name: '별꽃 67', diff: 2, targetLines: 210, seed: 706767, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[5.38,61.19],[19.33,45.46],[10.54,26.36],[31.52,25.11],[38.81,5.38],[54.54,19.33],[73.64,10.54],[74.89,31.52],[94.62,38.81],[80.67,54.54],[89.46,73.64],[68.48,74.89],[61.19,94.62],[45.46,80.67],[26.36,89.46],[25.11,68.48]],"fill":"#E87E26","z":"petals"},{"t":"c","x":50,"y":50,"r":14,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 68, name: '별꽃 68', diff: 2, targetLines: 210, seed: 706868, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[4.27,54.99],[18.92,42.38],[11.76,24.43],[31.09,24.19],[37.14,5.83],[52.1,18.07],[68.54,7.9],[72.14,26.89],[91.26,29.67],[81.81,46.53],[94.68,60.95],[76.6,67.79],[77.19,87.1],[58.95,80.72],[46.98,95.9],[37.1,79.29],[18.18,83.22],[21.3,64.14]],"fill":"#F2BE22","z":"petals"},{"t":"c","x":50,"y":50,"r":15,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 69, name: '별꽃 69', diff: 3, targetLines: 290, seed: 706969, isNew: true, boss: false,
      shape: [{"t":"p","pts":[[4.02,48.7],[18.92,38.92],[13.56,21.92],[31.36,22.77],[37.03,5.87],[50.93,17.01],[65.44,6.67],[70.14,23.86],[87.96,24.02],[81.66,40.69],[95.98,51.3],[81.08,61.08],[86.44,78.08],[68.64,77.23],[62.97,94.13],[49.07,82.99],[34.56,93.33],[29.86,76.14],[12.04,75.98],[18.34,59.31]],"fill":"#2D9C4A","z":"petals"},{"t":"c","x":50,"y":50,"r":16,"fill":"#FCD43C","z":"center"}]
    },
    {
      id: 70, name: '별꽃 70', diff: 3, targetLines: 290, seed: 707070, isNew: true, boss: true,
      shape: [{"t":"p","pts":[[4.63,42.43],[19.4,35.19],[15.92,19.1],[32.26,20.99],[38.03,5.58],[50.76,16.01],[63.95,6.16],[69.02,21.82],[85.43,20.66],[81.24,36.57],[95.67,44.48],[83.54,55.59],[91.4,70.04],[75.19,72.84],[74,89.25],[58.85,82.83],[48.97,95.99],[39.69,82.4],[24.27,88.13],[23.81,71.68],[7.74,68.17],[16.25,54.08]],"fill":"#3A7BD5","z":"petals"},{"t":"c","x":50,"y":50,"r":10,"fill":"#FCD43C","z":"center"}]
    }
  ];

  /* =========================================================
     2. 벡터 도형 → SVG 문자열 생성 (실루엣 & 완성 컬러 아트)
  ========================================================= */
  function primToSvgTag(p, fillOverride, strokeAttr) {
    const fill = fillOverride || p.fill;
    const st = strokeAttr || '';
    if (p.t === 'c') {
      return `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${fill}"${st}/>`;
    }
    if (p.t === 'e') {
      const tr = p.rot ? ` transform="rotate(${p.rot} ${p.x} ${p.y})"` : '';
      return `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${fill}"${tr}${st}/>`;
    }
    if (p.t === 'r') {
      const rx = p.rx ? ` rx="${p.rx}"` : '';
      return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"${rx} fill="${fill}"${st}/>`;
    }
    if (p.t === 'p') {
      const pts = p.pts.map(pt => pt[0] + ',' + pt[1]).join(' ');
      return `<polygon points="${pts}" fill="${fill}"${st}/>`;
    }
    if (p.t === 'l') {
      return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="${fill}" stroke-width="${p.w || 5}" stroke-linecap="round"/>`;
    }
    return '';
  }

  function buildShapeSvg(stageDef, mode) {
    const maskId = `m_${mode}_${stageDef.id}`;
    const hasCut = stageDef.shape.some(p => p.cut);
    let body = '';

    if (mode === 'silhouette') {
      if (hasCut) {
        // 순차적으로 cut을 반영하는 SVG mask
        let maskEls = '';
        for (const p of stageDef.shape) {
          maskEls += primToSvgTag(p, p.cut ? '#000' : '#fff', '');
        }
        body = `<defs><mask id="${maskId}">${maskEls}</mask></defs>` +
          `<rect x="0" y="0" width="100" height="100" fill="currentColor" mask="url(#${maskId})"/>`;
      } else {
        for (const p of stageDef.shape) {
          body += primToSvgTag(p, 'currentColor', '');
        }
      }
    } else {
      // 컬러 완성 일러스트 (깔끔한 플랫 2D + 잉크 윤곽선)
      const stroke = ' stroke="#242329" stroke-width="2.1" stroke-linejoin="round"';
      if (hasCut) {
        let maskEls = '';
        let artEls = '';
        for (const p of stageDef.shape) {
          maskEls += primToSvgTag(p, p.cut ? '#000' : '#fff', '');
          if (!p.cut) artEls += primToSvgTag(p, p.fill, p.accent ? '' : stroke);
        }
        body = `<defs><mask id="${maskId}">${maskEls}</mask></defs>` +
          `<g mask="url(#${maskId})">${artEls}</g>`;
      } else {
        for (const p of stageDef.shape) {
          body += primToSvgTag(p, p.fill, p.accent ? '' : stroke);
        }
      }
    }
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  /* =========================================================
     3. 순수 JS 벡터 → 그리드 래스터라이저 (+ 가장자리까지 꽉 차게 자르기)
  ========================================================= */
  const DX = [1, -1, 0, 0];
  const DY = [0, 0, 1, -1];

  function ptInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function distToSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy;
    if (l2 < 1e-9) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2));
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  }

  function hitPrimitive(px, py, p) {
    if (p.t === 'c') {
      const dx = px - p.x, dy = py - p.y;
      return dx * dx + dy * dy <= p.r * p.r;
    }
    if (p.t === 'e') {
      let dx = px - p.x, dy = py - p.y;
      if (p.rot) {
        const a = (-p.rot * Math.PI) / 180;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = dx * ca - dy * sa;
        dy = dx * sa + dy * ca;
        dx = nx;
      }
      return (dx * dx) / (p.rx * p.rx) + (dy * dy) / (p.ry * p.ry) <= 1;
    }
    if (p.t === 'r') {
      const rx = p.rx || 0;
      if (px < p.x || px > p.x + p.w || py < p.y || py > p.y + p.h) return false;
      if (rx <= 0) return true;
      const cx = Math.max(p.x + rx, Math.min(p.x + p.w - rx, px));
      const cy = Math.max(p.y + rx, Math.min(p.y + p.h - rx, py));
      return Math.hypot(px - cx, py - cy) <= rx;
    }
    if (p.t === 'p') return ptInPoly(px, py, p.pts);
    if (p.t === 'l') return distToSeg(px, py, p.x1, p.y1, p.x2, p.y2) <= (p.w || 4) / 2;
    return false;
  }

  /**
   * 도형 → 칸 마스크. 음영(shade)이 있는 도형은 위치에 따라 밝은/기본/진한 3개 띠로 나눠
   * 같은 줄이 한 가지 색을 유지하면서도 입체감이 나도록 구역(zone)을 분리합니다.
   */
  function rasterizeShape(shape, gridW, gridH) {
    const grid = Array.from({ length: gridH }, () => new Array(gridW).fill(null));
    let count = 0;
    for (let y = 0; y < gridH; y++) {
      const py = ((y + 0.5) / gridH) * 100;
      for (let x = 0; x < gridW; x++) {
        const px = ((x + 0.5) / gridW) * 100;
        let hit = null;
        for (let i = 0; i < shape.length; i++) {
          const pr = shape[i];
          if (!hitPrimitive(px, py, pr)) continue;
          if (pr.cut) {
            hit = null;
          } else if (pr.shade) {
            const t = (px / 100) * 0.45 + (py / 100) * 0.55;
            const band = t < 0.41 ? 0 : t > 0.61 ? 2 : 1;
            hit = { zone: (pr.z || pr.fill) + ':' + band, color: pr.shade[band], accent: !!pr.accent };
          } else {
            hit = { zone: pr.z || pr.fill, color: pr.fill, accent: !!pr.accent };
          }
        }
        if (hit) {
          grid[y][x] = hit;
          count++;
        }
      }
    }
    // 고립된 1칸 점 정리
    let pruned = true;
    while (pruned) {
      pruned = false;
      for (let y = 0; y < gridH; y++) {
        for (let x = 0; x < gridW; x++) {
          if (!grid[y][x]) continue;
          let n = 0;
          for (let d = 0; d < 4; d++) {
            const nx = x + DX[d], ny = y + DY[d];
            if (nx >= 0 && nx < gridW && ny >= 0 && ny < gridH && grid[ny][nx]) n++;
          }
          if (n === 0) {
            grid[y][x] = null;
            count--;
            pruned = true;
          }
        }
      }
    }
    return { grid, count };
  }

  /** 모양이 있는 부분만 남기고 가장자리까지 딱 맞게 자르기 */
  function cropGrid(grid, W, H) {
    let minX = W, minY = H, maxX = -1, maxY = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (grid[y][x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const out = [];
    for (let y = minY; y <= maxY; y++) out.push(grid[y].slice(minX, maxX + 1));
    return { grid: out, W: maxX - minX + 1, H: maxY - minY + 1 };
  }

  /* =========================================================
     4. 시드 기반 '거꾸로 채우기' 자동 생성기
        (1) 빈 판에서 시작해 '밖으로 빠질 수 있는 줄'을 하나씩 거꾸로 채움 → 항상 풀 수 있음
        (2) 길고 구불구불한 줄로 모양 안을 빈틈없이 채움
        (3) 줄의 머리 방향을 뒤집어 보며(의존 그래프가 순환만 안 되게)
            '처음부터 빠지는 줄 2~4개' + '난이도별 의존 깊이'를 맞춤
  ========================================================= */
  function makeRng(seed0) {
    let s = (seed0 >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildPuzzle(grid, W, H, seed, targetLines, diffIdx) {
    const cfg = DIFFICULTIES[diffIdx];
    const rand = makeRng(seed);
    const N = W * H;

    const inMask = new Uint8Array(N);
    const zoneInt = new Int16Array(N).fill(-1);
    const accentArr = new Uint8Array(N);
    const zoneMap = new Map();
    const maskFlat = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = grid[y][x];
        if (!c) continue;
        const idx = y * W + x;
        inMask[idx] = 1;
        maskFlat.push(idx);
        let z = zoneMap.get(c.zone);
        if (z === undefined) {
          z = zoneMap.size;
          zoneMap.set(c.zone, z);
        }
        zoneInt[idx] = z;
        if (c.accent) accentArr[idx] = 1;
      }
    }
    const total = maskFlat.length;

    // 바깥 윤곽으로부터의 깊이 (중심부터 시작하도록)
    const depthArr = new Int16Array(N).fill(-1);
    const q = [];
    for (let i = 0; i < maskFlat.length; i++) {
      const idx = maskFlat[i];
      const x = idx % W, y = (idx / W) | 0;
      let edge = false;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H || !inMask[ny * W + nx]) {
          edge = true;
          break;
        }
      }
      if (edge) {
        depthArr[idx] = 0;
        q.push(idx);
      }
    }
    for (let h = 0; h < q.length; h++) {
      const idx = q[h];
      const x = idx % W, y = (idx / W) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const nIdx = ny * W + nx;
        if (inMask[nIdx] && depthArr[nIdx] === -1) {
          depthArr[nIdx] = depthArr[idx] + 1;
          q.push(nIdx);
        }
      }
    }

    // 문(door): 가장자리 칸 하나를 시드로 고르고, 거기서 먼 곳부터 채움
    const edgeCells = maskFlat.filter(idx => depthArr[idx] === 0);
    const doorIdx = edgeCells[Math.floor(rand() * edgeCells.length)];
    const doorDist = new Int16Array(N).fill(-1);
    let maxDoorDist = 1;
    {
      const dq = [doorIdx];
      doorDist[doorIdx] = 0;
      for (let h = 0; h < dq.length; h++) {
        const idx = dq[h];
        const x = idx % W, y = (idx / W) | 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d], ny = y + DY[d];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (inMask[nIdx] && doorDist[nIdx] === -1) {
            doorDist[nIdx] = doorDist[idx] + 1;
            if (doorDist[nIdx] > maxDoorDist) maxDoorDist = doorDist[nIdx];
            dq.push(nIdx);
          }
        }
      }
      for (let i = 0; i < maskFlat.length; i++) if (doorDist[maskFlat[i]] < 0) doorDist[maskFlat[i]] = 0;
    }

    const placedId = new Int16Array(N).fill(-1);
    const own = new Int32Array(N);
    let stamp = 0;
    const unfilledDeg = new Int8Array(N);
    const placedAdj = new Int8Array(N);
    for (let i = 0; i < maskFlat.length; i++) {
      const idx = maskFlat[i];
      const x = idx % W, y = (idx / W) | 0;
      let deg = 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx >= 0 && nx < W && ny >= 0 && ny < H && inMask[ny * W + nx]) deg++;
      }
      unfilledDeg[idx] = deg;
    }

    // 머리에서 직선으로 나가는 길: 이미 놓인 줄/자기 몸에 막히면 -1, 아니면 지나는 '앞으로 채워질 칸' 수
    function rayCross(hx, hy, dx, dy) {
      let x = hx + dx, y = hy + dy, crossed = 0;
      while (x >= 0 && x < W && y >= 0 && y < H) {
        const idx = y * W + x;
        if (placedId[idx] !== -1 || own[idx] === stamp) return -1;
        if (inMask[idx]) crossed++;
        x += dx;
        y += dy;
      }
      return crossed;
    }

    // 구불구불 걷는 줄 후보 만들기
    /* 줄 모양(style) — 판이 한 가지 무늬로 보이지 않도록 줄마다 다르게 고릅니다.
       zig: 한 칸마다 꺾이는 계단 / meander: 몇 칸 곧게 가다 크게 꺾이는 미로형
       straight: 거의 꺾이지 않고 길게 뻗는 직선 */
    function walk(sIdx, maxL, crossZone, minCross, style) {
      style = style || 'zig';
      stamp++;
      const path = [sIdx];
      own[sIdx] = stamp;
      const zone0 = zoneInt[sIdx];
      const limit = accentArr[sIdx] ? Math.min(maxL, 4) : maxL;
      let cur = sIdx, pdx = 0, pdy = 0, bends = 0, run = 0;
      let runGoal = 2 + Math.floor(rand() * 5);
      let best = null, bestScore = -1e9;

      for (let step = 1; step < limit; step++) {
        const cx = cur % W, cy = (cur / W) | 0;
        let pick = -1, pickScore = -1e9, pickDx = 0, pickDy = 0;
        for (let d = 0; d < 4; d++) {
          const nx = cx + DX[d], ny = cy + DY[d];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (!inMask[nIdx] || placedId[nIdx] !== -1 || own[nIdx] === stamp) continue;
          if (!crossZone && zoneInt[nIdx] !== zone0) continue;
          let fn = 0;
          for (let e = 0; e < 4; e++) {
            const mx = nx + DX[e], my = ny + DY[e];
            if (mx < 0 || mx >= W || my < 0 || my >= H) continue;
            const m = my * W + mx;
            if (inMask[m] && placedId[m] === -1 && own[m] !== stamp) fn++;
          }
          const turn = step > 1 && (DX[d] !== pdx || DY[d] !== pdy) ? 1 : 0;
          const wall = fn === 0 ? 1.0 : (3 - fn) * 1.1;
          let shapeSc;
          if (style === 'straight') shapeSc = turn ? -6 : 4;
          else if (style === 'meander') shapeSc = step === 1 ? 0 : run < runGoal ? (turn ? -5 : 4) : turn ? 4 : -2;
          else shapeSc = turn * cfg.bendW;
          const sc = shapeSc + wall + placedAdj[nIdx] * 0.5 + rand() * 1.6;
          if (sc > pickScore) {
            pickScore = sc;
            pick = nIdx;
            pickDx = DX[d];
            pickDy = DY[d];
          }
        }
        if (pick < 0) break;
        if (step > 1 && (pickDx !== pdx || pickDy !== pdy)) {
          bends++;
          run = 1;
          runGoal = 2 + Math.floor(rand() * 5);
        } else run++;
        pdx = pickDx;
        pdy = pickDy;
        path.push(pick);
        own[pick] = stamp;
        cur = pick;

        const n = path.length;
        const hF = path[n - 1], pF = path[n - 2];
        const hx = hF % W, hy = (hF / W) | 0;
        const crossedF = rayCross(hx, hy, hx - (pF % W), hy - ((pF / W) | 0));
        const hR = path[0], pR = path[1];
        const rx = hR % W, ry = (hR / W) | 0;
        const crossedR = rayCross(rx, ry, rx - (pR % W), ry - ((pR / W) | 0));
        const base = n * 1.7 + (style === 'zig' ? bends * cfg.bendW * 0.35 : 0) - (n < 3 ? 4 : 0);
        if (crossedF >= minCross) {
          const sc = base + Math.min(crossedF, 10) * 0.3;
          if (sc > bestScore) {
            bestScore = sc;
            best = { path: path.slice(), score: sc };
          }
        }
        if (crossedR >= minCross) {
          const sc = base + Math.min(crossedR, 10) * 0.3;
          if (sc > bestScore) {
            bestScore = sc;
            best = { path: path.slice().reverse(), score: sc };
          }
        }
      }
      return best;
    }

    // 후보 줄을 놓았을 때, 아직 안 채운 칸이 전부 판 바깥과 (안 채운 칸을 통해) 이어져 있는지 검사
    // → 이어져 있어야 나중에 그 칸에도 '밖으로 빠지는 줄'을 놓을 수 있어 구멍이 안 생김
    const floodSeen = new Int32Array(N);
    let floodStamp = 0;
    const floodQ = new Int32Array(N);
    function enclosedCount(path) {
      for (let i = 0; i < path.length; i++) placedId[path[i]] = -3;
      floodStamp++;
      let qh = 0, qt = 0;
      for (let x = 0; x < W; x++) {
        const a = x, b = (H - 1) * W + x;
        if (placedId[a] === -1 && floodSeen[a] !== floodStamp) {
          floodSeen[a] = floodStamp;
          floodQ[qt++] = a;
        }
        if (placedId[b] === -1 && floodSeen[b] !== floodStamp) {
          floodSeen[b] = floodStamp;
          floodQ[qt++] = b;
        }
      }
      for (let y = 0; y < H; y++) {
        const a = y * W, b = y * W + (W - 1);
        if (placedId[a] === -1 && floodSeen[a] !== floodStamp) {
          floodSeen[a] = floodStamp;
          floodQ[qt++] = a;
        }
        if (placedId[b] === -1 && floodSeen[b] !== floodStamp) {
          floodSeen[b] = floodStamp;
          floodQ[qt++] = b;
        }
      }
      while (qh < qt) {
        const idx = floodQ[qh++];
        const x = idx % W, y = (idx / W) | 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d], ny = y + DY[d];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (placedId[nIdx] === -1 && floodSeen[nIdx] !== floodStamp) {
            floodSeen[nIdx] = floodStamp;
            floodQ[qt++] = nIdx;
          }
        }
      }
      let enclosed = 0;
      for (let i = 0; i < maskFlat.length; i++) {
        const idx = maskFlat[i];
        if (placedId[idx] === -1 && floodSeen[idx] !== floodStamp) enclosed++;
      }
      for (let i = 0; i < path.length; i++) placedId[path[i]] = -1;
      return enclosed;
    }

    const snakes = []; // 각 줄 = 칸 인덱스 배열 [꼬리 … 머리]
    let unfilled = total;

    function commit(path) {
      const id = snakes.length;
      snakes.push(path);
      for (let i = 0; i < path.length; i++) {
        const idx = path[i];
        placedId[idx] = id;
        unfilled--;
        const x = idx % W, y = (idx / W) | 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d], ny = y + DY[d];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (inMask[nIdx] && placedId[nIdx] === -1) {
            unfilledDeg[nIdx]--;
            placedAdj[nIdx]++;
          }
        }
      }
    }

    let guard = 0;
    while (unfilled > 0 && guard++ < total * 2) {
      const linesLeft = Math.max(1, targetLines - snakes.length);
      const avg = unfilled / linesLeft;
      // 길이와 모양 섞기: 짧은 줄 · 긴 직선 · 크게 휘어 도는 긴 줄 · 계단형을 골고루
      let desired, style;
      const roll = rand();
      if (cfg.longProb && snakes.length > 6 && roll < cfg.longProb) {
        desired = 20 + Math.floor(rand() * 12);
        style = 'meander';
      } else if (roll < 0.2) {
        desired = 2 + Math.floor(rand() * 3);
        style = rand() < 0.5 ? 'straight' : 'zig';
      } else if (roll < 0.36) {
        desired = Math.round(avg * (1.1 + rand() * 0.9));
        style = 'straight';
      } else if (roll < 0.72) {
        desired = Math.round(avg * (1.2 + rand() * 1.1));
        style = 'meander';
      } else {
        desired = Math.round(avg * (0.6 + rand() * 0.6));
        style = 'zig';
      }
      desired = Math.max(2, Math.min(cfg.maxLen, desired));

      // 앵커 후보 상위 K개 (이미 놓인 줄에 붙은 곳 우선 → 가운데서 바깥으로 결정처럼 자람)
      const K = 6;
      const top = [];
      for (let i = 0; i < maskFlat.length; i++) {
        const idx = maskFlat[i];
        if (placedId[idx] !== -1 || unfilledDeg[idx] <= 0) continue;
        let sc;
        if (snakes.length === 0) {
          sc = doorDist[idx] + rand();
        } else {
          sc =
            (doorDist[idx] / maxDoorDist) * 70 +
            (placedAdj[idx] > 0 ? 14 + placedAdj[idx] * 2 : 0) +
            (unfilledDeg[idx] <= 1 ? 10 : 0) +
            rand() * 5;
        }
        if (top.length < K || sc > top[top.length - 1][0]) {
          let p = top.length;
          while (p > 0 && top[p - 1][0] < sc) p--;
          top.splice(p, 0, [sc, idx]);
          if (top.length > K) top.pop();
        }
      }
      if (top.length === 0) break;

      let chosen = null;
      const cands = [];
      for (let t = 0; t < top.length; t++) {
        // 가장자리 근처의 짧은 줄은 처음부터 빠져 버리기 쉬우므로 보통 길이로 바꿈
        const rim = desired <= 4 && depthArr[top[t][1]] <= 2;
        const cand = rim
          ? walk(top[t][1], Math.max(5, Math.round(avg)), false, 1, 'meander')
          : walk(top[t][1], desired, false, 1, style);
        if (cand) cands.push(cand);
      }
      if (cands.length === 0) {
        for (let t = 0; t < top.length; t++) {
          const cand = walk(top[t][1], Math.max(3, Math.floor(desired / 2)), false, 1, style);
          if (cand) cands.push(cand);
        }
      }
      if (cands.length) {
        cands.sort((x, y) => y.score - x.score);
        const baseEnclosed = enclosedCount([]);
        let bestDelta = 1e9;
        for (let c = 0; c < cands.length; c++) {
          const delta = enclosedCount(cands[c].path) - baseEnclosed;
          if (delta <= 0) {
            chosen = cands[c];
            break;
          }
          if (delta < bestDelta) {
            bestDelta = delta;
            chosen = cands[c];
          }
        }
      }
      if (chosen) {
        commit(chosen.path);
      } else {
        placedId[top[0][1]] = -2; // 어떻게도 못 놓는 칸은 비워 둠
        unfilled--;
      }
    }

    // 남은 외톨이 칸을 인접한 줄의 '꼬리'에 붙여 흡수 (풀이 가능성이 깨지지 않는 경우만)
    function blocksLaterOrSelf(cellIdx, sId) {
      const x = cellIdx % W, y = (cellIdx / W) | 0;
      for (let j = sId; j < snakes.length; j++) {
        const p = snakes[j];
        const h = p[p.length - 1], pv = p[p.length - 2];
        const hx = h % W, hy = (h / W) | 0;
        const dx = hx - (pv % W), dy = hy - ((pv / W) | 0);
        if (dx !== 0 && y === hy && (x - hx) * dx > 0) return true;
        if (dy !== 0 && x === hx && (y - hy) * dy > 0) return true;
      }
      return false;
    }

    let absorbed = true;
    while (absorbed) {
      absorbed = false;
      for (let i = 0; i < maskFlat.length; i++) {
        const idx = maskFlat[i];
        if (placedId[idx] >= 0) continue;
        const x = idx % W, y = (idx / W) | 0;
        let bestS = -1, bestSc = -1;
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d], ny = y + DY[d];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const nIdx = ny * W + nx;
          const sId = placedId[nIdx];
          if (sId < 0 || snakes[sId][0] !== nIdx) continue;
          if (blocksLaterOrSelf(idx, sId)) continue;
          const sc = (zoneInt[nIdx] === zoneInt[idx] ? 10 : 1) + Math.max(0, 40 - snakes[sId].length) * 0.2;
          if (sc > bestSc) {
            bestSc = sc;
            bestS = sId;
          }
        }
        if (bestS !== -1) {
          snakes[bestS].unshift(idx);
          placedId[idx] = bestS;
          absorbed = true;
        }
      }
    }

    let leftovers = 0;
    for (let i = 0; i < maskFlat.length; i++) if (placedId[maskFlat[i]] < 0) leftovers++;

    // 객체로 변환
    const out = snakes.map(p => {
      const cells = p.map(idx => [idx % W, (idx / W) | 0]);
      const n = cells.length;
      const first = grid[cells[0][1]][cells[0][0]];
      return {
        cells,
        dir: [cells[n - 1][0] - cells[n - 2][0], cells[n - 1][1] - cells[n - 2][1]],
        color: first.color
      };
    });

    const finalLeft = refineBoard(out, grid, W, H, cfg, rand);
    return { snakes: out, leftovers: finalLeft, total };
  }

  /**
   * 의존 그래프(어떤 줄이 어떤 줄에 막혀 있는지)를 만들고 다듬습니다.
   *  1) 남은 빈 칸: 꼬리에 붙이거나 새 짧은 줄로 채움 (순환이 안 생기는 경우만)
   *  2) 처음부터 빠지는 줄이 4개 넘으면: 같은 색 줄끼리 합치거나 머리 방향을 뒤집어 줄임
   *  3) 연쇄 깊이가 난이도 기준에 못 미치면: 머리 방향을 뒤집어 늘림
   * 모든 변경은 '순환(서로 먼저 빼라고 막는 상태)'이 생기지 않을 때만 받아들이므로 항상 풀 수 있습니다.
   * 반환: 끝내 못 채운 빈 칸 수
   */
  function refineBoard(snakes, grid, W, H, cfg, rand) {
    const N = W * H;
    const owner = new Int16Array(N).fill(-1);
    let out = [];
    let depth = new Int16Array(snakes.length + 256);
    let seen = new Int32Array(snakes.length + 256);
    let seenStamp = 0;

    const maskIdx = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x]) maskIdx.push(y * W + x);
    const colorAt = idx => grid[(idx / W) | 0][idx % W].color;

    function computeOut(i) {
      const s = snakes[i];
      const c = s.cells;
      const hx = c[c.length - 1][0], hy = c[c.length - 1][1];
      const dx = s.dir[0], dy = s.dir[1];
      const res = [];
      let x = hx + dx, y = hy + dy;
      while (x >= 0 && x < W && y >= 0 && y < H) {
        const o = owner[y * W + x];
        if (o === i) return null; // 자기 몸에 막힘
        if (o !== -1 && res.indexOf(o) < 0) res.push(o);
        x += dx;
        y += dy;
      }
      return res;
    }

    function rebuild() {
      owner.fill(-1);
      for (let i = 0; i < snakes.length; i++) {
        const c = snakes[i].cells;
        for (let k = 0; k < c.length; k++) owner[c[k][1] * W + c[k][0]] = i;
      }
      out = new Array(snakes.length);
      for (let i = 0; i < snakes.length; i++) {
        const o = computeOut(i);
        out[i] = o || [];
        if (!o) out[i].selfBlocked = true;
      }
    }

    function evalGraph() {
      const n = snakes.length;
      if (depth.length < n) depth = new Int16Array(n + 256);
      const state = new Uint8Array(n);
      depth.fill(0);
      let cyc = false;
      function dfs(i) {
        if (state[i] === 2) return depth[i];
        if (state[i] === 1) {
          cyc = true;
          return 0;
        }
        state[i] = 1;
        let m = 0;
        const o = out[i];
        for (let k = 0; k < o.length; k++) {
          const v = dfs(o[k]);
          if (v > m) m = v;
        }
        state[i] = 2;
        depth[i] = m + 1;
        return depth[i];
      }
      let maxD = 0, free = 0;
      for (let i = 0; i < n; i++) {
        const v = dfs(i);
        if (v > maxD) maxD = v;
        if (out[i].length === 0) free++;
        if (out[i].selfBlocked) cyc = true;
      }
      if (cyc) return null;
      return { maxD, free };
    }

    function reaches(from, target) {
      if (seen.length < snakes.length) seen = new Int32Array(snakes.length + 256);
      seenStamp++;
      const stack = [from];
      seen[from] = seenStamp;
      while (stack.length) {
        const u = stack.pop();
        if (u === target) return true;
        const o = out[u];
        for (let k = 0; k < o.length; k++) {
          const v = o[k];
          if (seen[v] !== seenStamp) {
            seen[v] = seenStamp;
            stack.push(v);
          }
        }
      }
      return false;
    }

    // 이 칸을 지나가는 머리 직선을 가진 줄들
    function raysCrossing(cellIdx) {
      const x0 = cellIdx % W, y0 = (cellIdx / W) | 0;
      const res = [];
      for (let d = 0; d < 4; d++) {
        let cx = x0 + DX[d], cy = y0 + DY[d];
        while (cx >= 0 && cx < W && cy >= 0 && cy < H) {
          const o = owner[cy * W + cx];
          if (o >= 0) {
            const s = snakes[o];
            const h = s.cells[s.cells.length - 1];
            if (h[0] === cx && h[1] === cy && s.dir[0] === -DX[d] && s.dir[1] === -DY[d] && res.indexOf(o) < 0) {
              res.push(o);
            }
          }
          cx += DX[d];
          cy += DY[d];
        }
      }
      return res;
    }

    function setDirFromCells(s) {
      const c = s.cells;
      const m = c.length;
      s.dir = [c[m - 1][0] - c[m - 2][0], c[m - 1][1] - c[m - 2][1]];
    }

    // 새 줄을 의존 그래프에 넣어 보기: 순환이 안 생기면 채택 (requireBlocked면 '막힌 줄'일 때만)
    function tryInsert(cells, col, requireBlocked) {
      const id = snakes.length;
      const ns = { cells, dir: [0, 0], color: col };
      setDirFromCells(ns);
      snakes.push(ns);
      for (let k = 0; k < cells.length; k++) owner[cells[k][1] * W + cells[k][0]] = id;
      const o = computeOut(id);
      let ok = o !== null && !(requireBlocked && o.length === 0);
      const As = [];
      if (ok) {
        out[id] = o;
        for (let k = 0; k < cells.length; k++) {
          const part = raysCrossing(cells[k][1] * W + cells[k][0]);
          for (let q = 0; q < part.length; q++) if (part[q] !== id && As.indexOf(part[q]) < 0) As.push(part[q]);
        }
        for (let a2 = 0; a2 < As.length && ok; a2++) {
          for (let b2 = 0; b2 < o.length; b2++) {
            if (reaches(o[b2], As[a2])) {
              ok = false;
              break;
            }
          }
        }
      }
      if (ok) {
        for (let a2 = 0; a2 < As.length; a2++) if (out[As[a2]].indexOf(id) < 0) out[As[a2]].push(id);
        return true;
      }
      snakes.pop();
      out.length = snakes.length;
      for (let k = 0; k < cells.length; k++) owner[cells[k][1] * W + cells[k][0]] = -1;
      return false;
    }

    /* ---------- 1) 남은 빈 칸 채우기 ---------- */
    function fillLeftovers() {
      for (let round = 0; round < 8; round++) {
        let progress = false;

        // (a) 인접 줄의 꼬리에 붙이기
        for (let m = 0; m < maskIdx.length; m++) {
          const cell = maskIdx[m];
          if (owner[cell] >= 0) continue;
          const x = cell % W, y = (cell / W) | 0;
          for (let d = 0; d < 4; d++) {
            const nx = x + DX[d], ny = y + DY[d];
            if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
            const nb = ny * W + nx;
            const o = owner[nb];
            if (o < 0) continue;
            const s = snakes[o];
            if (s.cells[0][0] !== nx || s.cells[0][1] !== ny) continue;
            if (s.color !== colorAt(cell)) continue;
            const As = raysCrossing(cell);
            if (As.indexOf(o) >= 0) continue;
            let cyc = false;
            for (let k = 0; k < As.length; k++) {
              if (reaches(o, As[k])) {
                cyc = true;
                break;
              }
            }
            if (cyc) continue;
            s.cells.unshift([x, y]);
            owner[cell] = o;
            for (let k = 0; k < As.length; k++) if (out[As[k]].indexOf(o) < 0) out[As[k]].push(o);
            progress = true;
            break;
          }
        }

        // (b) 남은 칸끼리 이어 새 줄 만들기 (같은 색끼리, 가능하면 '막힌 상태'가 되는 방향 우선)
        for (let m = 0; m < maskIdx.length; m++) {
          const start = maskIdx[m];
          if (owner[start] >= 0) continue;
          const col = colorAt(start);
          const path = [start];
          const used = new Set([start]);
          let cur = start;
          while (path.length < 14) {
            const cx = cur % W, cy = (cur / W) | 0;
            let nxt = -1;
            for (let d = 0; d < 4; d++) {
              const nx = cx + DX[d], ny = cy + DY[d];
              if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
              const nb = ny * W + nx;
              if (owner[nb] >= 0 || used.has(nb) || !grid[ny][nx] || grid[ny][nx].color !== col) continue;
              nxt = nb;
              break;
            }
            if (nxt < 0) break;
            path.push(nxt);
            used.add(nxt);
            cur = nxt;
          }
          if (path.length < 2) continue;
          const cellsF = path.map(idx => [idx % W, (idx / W) | 0]);
          const cellsR = cellsF.slice().reverse();
          if (
            tryInsert(cellsF, col, true) ||
            tryInsert(cellsR, col, true) ||
            tryInsert(cellsF, col, false) ||
            tryInsert(cellsR, col, false)
          ) {
            progress = true;
          }
        }
        if (!progress) break;
      }
    }

    /* ---------- 2) 머리 방향 뒤집기 ---------- */
    function penalty(e) {
      let p = 0;
      if (e.free < 2) p += (2 - e.free) * 40;
      else if (e.free > 4) p += (e.free - 4) * 40;
      if (e.maxD < cfg.minDepth) p += (cfg.minDepth - e.maxD) * 25;
      return p - Math.min(e.maxD, cfg.minDepth * 2) * 0.4;
    }

    function flipSnake(i) {
      const s = snakes[i];
      s.cells = s.cells.slice().reverse();
      setDirFromCells(s);
    }

    function flipPass(iters) {
      let cur = evalGraph();
      if (!cur) return null;
      let curP = penalty(cur);
      for (let t = 0; t < iters; t++) {
        if (cur.free >= 2 && cur.free <= 4 && cur.maxD >= cfg.minDepth + 4) break;
        const n = snakes.length;
        let i;
        if (cur.free > 4 && rand() < 0.85) {
          const frees = [];
          for (let k = 0; k < n; k++) if (out[k].length === 0) frees.push(k);
          i = frees[Math.floor(rand() * frees.length)];
        } else {
          i = Math.floor(rand() * n);
        }
        const s = snakes[i];
        const oldCells = s.cells, oldDir = s.dir, oldOut = out[i];
        flipSnake(i);
        const newOut = computeOut(i);
        if (newOut === null) {
          s.cells = oldCells;
          s.dir = oldDir;
          continue;
        }
        const blockers = [];
        for (let k = 0; k < newOut.length; k++) if (reaches(newOut[k], i)) blockers.push(newOut[k]);

        if (blockers.length === 0) {
          // 단독 뒤집기
          out[i] = newOut;
          const e = evalGraph();
          const p = e ? penalty(e) : 1e9;
          if (e && p <= curP) {
            cur = e;
            curP = p;
          } else {
            s.cells = oldCells;
            s.dir = oldDir;
            out[i] = oldOut;
          }
          continue;
        }

        // 서로를 막는 쌍(순환)이면: 막는 줄 하나도 같이 뒤집어서 순환을 풀어 봄
        let done = false;
        for (let bi = 0; bi < blockers.length && bi < 3 && !done; bi++) {
          const x = blockers[bi];
          const sx = snakes[x];
          const xCells = sx.cells, xDir = sx.dir, xOut = out[x];
          flipSnake(x);
          const xNew = computeOut(x);
          const iNew = computeOut(i);
          if (xNew !== null && iNew !== null) {
            out[x] = xNew;
            out[i] = iNew;
            const e = evalGraph();
            const p = e ? penalty(e) : 1e9;
            if (e && p <= curP) {
              cur = e;
              curP = p;
              done = true;
              continue;
            }
          }
          sx.cells = xCells;
          sx.dir = xDir;
          out[x] = xOut;
          out[i] = oldOut;
        }
        if (!done) {
          s.cells = oldCells;
          s.dir = oldDir;
          out[i] = oldOut;
        }
      }
      return cur;
    }

    /* ---------- 3) 즉시 빠지는 줄을 같은 색 이웃 줄과 합쳐 줄이기 ---------- */
    function tryMergeOne() {
      if (snakes.length - 1 < cfg.minLines) return false;
      const before = evalGraph();
      if (!before) return false;
      const frees = [];
      for (let i = 0; i < snakes.length; i++) if (out[i].length === 0) frees.push(i);
      for (let i = frees.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const t = frees[i];
        frees[i] = frees[j];
        frees[j] = t;
      }
      for (let fi = 0; fi < frees.length; fi++) {
        const F = frees[fi];
        const sF = snakes[F];
        const lastF = sF.cells.length - 1;
        const cands = [];
        [0, lastF].forEach(endF => {
          const cx = sF.cells[endF][0], cy = sF.cells[endF][1];
          for (let d = 0; d < 4; d++) {
            const nx = cx + DX[d], ny = cy + DY[d];
            if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
            const o = owner[ny * W + nx];
            if (o < 0 || o === F) continue;
            const sQ = snakes[o];
            if (sQ.color !== sF.color) continue;
            const lastQ = sQ.cells.length - 1;
            let endQ = -1;
            if (sQ.cells[0][0] === nx && sQ.cells[0][1] === ny) endQ = 0;
            else if (sQ.cells[lastQ][0] === nx && sQ.cells[lastQ][1] === ny) endQ = lastQ;
            if (endQ < 0) continue;
            cands.push({ o, endF, endQ });
          }
        });
        for (let ci = 0; ci < cands.length; ci++) {
          const { o, endF, endQ } = cands[ci];
          const sQ = snakes[o];
          const A = endF === 0 ? sF.cells.slice().reverse() : sF.cells.slice();
          const B = endQ === 0 ? sQ.cells.slice() : sQ.cells.slice().reverse();
          const C = A.concat(B);
          for (let hs = 0; hs < 2; hs++) {
            const cells = hs === 0 ? C : C.slice().reverse();
            const merged = { cells, dir: [0, 0], color: sF.color };
            setDirFromCells(merged);
            const backup = snakes.slice();
            const keep = snakes.filter((_, idx) => idx !== F && idx !== o);
            snakes.length = 0;
            keep.forEach(s => snakes.push(s));
            snakes.push(merged);
            rebuild();
            const e = evalGraph();
            if (e && e.free < before.free) return true;
            snakes.length = 0;
            backup.forEach(s => snakes.push(s));
            rebuild();
          }
        }
      }
      return false;
    }

    /* ---------- 4) 이웃 줄의 끝 칸 하나를 가져와 머리를 꺾어 '막힌 줄'로 만들기 ---------- */
    function trySteal() {
      const before = evalGraph();
      if (!before) return false;
      const baseP = penalty(before);
      const frees = [];
      for (let i = 0; i < snakes.length; i++) if (out[i].length === 0) frees.push(i);
      for (let i = frees.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const t = frees[i];
        frees[i] = frees[j];
        frees[j] = t;
      }
      for (let fi = 0; fi < frees.length; fi++) {
        const F = frees[fi];
        const sF = snakes[F];
        const lastF = sF.cells.length - 1;
        for (let ei = 0; ei < 2; ei++) {
          const endF = ei === 0 ? 0 : lastF;
          const ex = sF.cells[endF][0], ey = sF.cells[endF][1];
          for (let d = 0; d < 4; d++) {
            const nx = ex + DX[d], ny = ey + DY[d];
            if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
            const o = owner[ny * W + nx];
            if (o < 0 || o === F) continue;
            const sX = snakes[o];
            if (sX.color !== sF.color || sX.cells.length < 3) continue;
            const lastX = sX.cells.length - 1;
            const isTail = sX.cells[0][0] === nx && sX.cells[0][1] === ny;
            const isHead = sX.cells[lastX][0] === nx && sX.cells[lastX][1] === ny;
            if (!isTail && !isHead) continue;

            const oldF = sF.cells, oldFDir = sF.dir;
            const oldX = sX.cells, oldXDir = sX.dir;
            const A = endF === 0 ? oldF.slice().reverse() : oldF.slice();
            A.push([nx, ny]);
            sF.cells = A;
            setDirFromCells(sF);
            sX.cells = isTail ? oldX.slice(1) : oldX.slice(0, lastX);
            setDirFromCells(sX);
            rebuild();
            const e = evalGraph();
            if (e && penalty(e) < baseP - 1e-9) return true;
            sF.cells = oldF;
            sF.dir = oldFDir;
            sX.cells = oldX;
            sX.dir = oldXDir;
            rebuild();
          }
        }
      }
      return false;
    }

    /* ---------- 5) 처음부터 빠지는 짧은 줄을 풀어서 이웃 줄 꼬리·새 줄로 다시 채우기 ---------- */
    function tryDissolve() {
      const before = evalGraph();
      if (!before) return false;
      const baseLeft = maskIdx.filter(m => owner[m] < 0).length;
      const frees = [];
      for (let i = 0; i < snakes.length; i++) if (out[i].length === 0 && snakes[i].cells.length <= 6) frees.push(i);
      for (let fi = 0; fi < frees.length; fi++) {
        const F = frees[fi];
        const backup = snakes.map(s => ({ cells: s.cells.slice(), dir: s.dir.slice(), color: s.color }));
        const keep = snakes.filter((_, idx) => idx !== F);
        snakes.length = 0;
        keep.forEach(s => snakes.push(s));
        rebuild();
        fillLeftovers();
        const e = evalGraph();
        const left = maskIdx.filter(m => owner[m] < 0).length;
        if (e && e.free < before.free && left <= baseLeft) return true;
        snakes.length = 0;
        backup.forEach(s => snakes.push(s));
        rebuild();
      }
      return false;
    }

    /* ---------- 실행 ---------- */
    rebuild();
    fillLeftovers();
    let e = flipPass(snakes.length * 6);
    let stuck = 0;
    for (let round = 0; round < 30; round++) {
      if (!e) break;
      if (e.free >= 2 && e.free <= 4 && e.maxD >= cfg.minDepth) break;
      let acted = false;
      if (e.free > 4) {
        acted = tryMergeOne() || trySteal() || tryDissolve();
      }
      const e2 = flipPass(snakes.length * (acted ? 2 : 4));
      if (e2) e = e2;
      if (!acted) {
        stuck++;
        if (stuck >= 2) break;
      }
    }

    let leftovers = 0;
    for (let m = 0; m < maskIdx.length; m++) if (owner[maskIdx[m]] < 0) leftovers++;
    return leftovers;
  }

  /** 줄의 색: 그 줄이 놓인 자리의 색(이미 칸마다 정해져 있음) */
  const LINE_MULT = 1.5;

  function assessStage(v, cfg, leftovers, totalCells) {
    const fill = totalCells > 0 ? 1 - leftovers / (totalCells + leftovers) : 0;
    const lineOk = v.lineCount >= cfg.minLines && v.lineCount <= cfg.maxLines;
    const freeOk = v.firstWave >= 2 && v.firstWave <= 4;
    const depthOk = v.waves >= cfg.minDepth;
    const lenOk = v.avgLen >= 6;
    const fillOk = leftovers / Math.max(1, totalCells + leftovers) <= 0.03;
    let penalty = 0;
    if (!lineOk) penalty += 20;
    if (!freeOk) penalty += 12 + Math.abs(v.firstWave - 3);
    if (!depthOk) penalty += (cfg.minDepth - v.waves) * 3;
    if (!lenOk) penalty += (6 - v.avgLen) * 6;
    if (!fillOk) penalty += (leftovers / Math.max(1, totalCells)) * 300;
    return { pass: lineOk && freeOk && depthOk && lenOk && fillOk, penalty, fill, lineOk, freeOk, depthOk, lenOk, fillOk };
  }

  /**
   * 한 판 생성: 크기·시드를 조금씩 바꿔 가며 기준(줄 수, 즉시 빠지는 줄 2~4개,
   * 의존 깊이, 평균 길이, 채움률)을 모두 만족하는 첫 결과를 채택. 같은 번호는 항상 같은 결과.
   */
  const MAX_GRID_DIM = 98;
  const SCALE_CYCLE = [1, 0.95, 1.06, 0.9, 1.1, 0.97, 1.03, 0.92, 1.08, 0.88, 1.12, 0.94];

  /** 판 정의(모양·시드·목표 줄 수·난이도)가 바뀌면 달라지는 서명 → 미리 만든 데이터가 낡았는지 확인 */
  function stageSig(stageObj) {
    const str = JSON.stringify([stageObj.seed, stageObj.targetLines, stageObj.diff, stageObj.shape]);
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function encodeStage(st) {
    const pal = [];
    const rows = st.snakes.map(sn => {
      const c = sn.cells;
      let dirs = '';
      for (let k = 1; k < c.length; k++) {
        const dx = c[k][0] - c[k - 1][0];
        const dy = c[k][1] - c[k - 1][1];
        dirs += dx === 1 ? 'R' : dx === -1 ? 'L' : dy === 1 ? 'D' : 'U';
      }
      let pi = pal.indexOf(sn.color);
      if (pi < 0) {
        pal.push(sn.color);
        pi = pal.length - 1;
      }
      return c[0][0] + ',' + c[0][1] + ',' + dirs + ',' + pi.toString(36);
    });
    return { sig: stageSig(st), w: st.gridW, h: st.gridH, left: st.leftovers, pal, s: rows };
  }

  function decodeStage(pre) {
    return pre.s.map(row => {
      const parts = row.split(',');
      let x = Number(parts[0]);
      let y = Number(parts[1]);
      const cells = [[x, y]];
      const dirs = parts[2];
      for (let k = 0; k < dirs.length; k++) {
        const ch = dirs[k];
        if (ch === 'R') x++;
        else if (ch === 'L') x--;
        else if (ch === 'D') y++;
        else y--;
        cells.push([x, y]);
      }
      const n = cells.length;
      return {
        cells,
        dir: [cells[n - 1][0] - cells[n - 2][0], cells[n - 1][1] - cells[n - 2][1]],
        color: pre.pal[parseInt(parts[3], 36)]
      };
    });
  }

  function applyResult(stageObj, entry) {
    stageObj.gridW = entry.cand.gridW;
    stageObj.gridH = entry.cand.gridH;
    stageObj.snakes = entry.cand.snakes;
    stageObj.leftovers = entry.cand.leftovers;
    stageObj.validation = entry.v;
    stageObj.assessment = entry.a;
    stageObj._generated = true;
    return stageObj;
  }

  function loadPrecomputed(stageObj) {
    const pre = PRECOMPUTED[stageObj.preKey || stageObj.id];
    if (!pre || pre.sig !== stageSig(stageObj)) return null;
    const cfg = DIFFICULTIES[stageObj.diff];
    const cand = { gridW: pre.w, gridH: pre.h, snakes: decodeStage(pre), leftovers: pre.left };
    const v = validateStage({ id: stageObj.id, name: stageObj.name, ...cand });
    if (!v.solvable) return null; // 검사를 통과 못 하면 쓰지 않고 새로 생성
    return { cand, v, a: assessStage(v, cfg, pre.left, v.totalCells) };
  }

  /**
   * 한 판 생성 (같은 번호는 항상 같은 결과).
   * - 미리 만들어 둔 데이터가 있고 검사를 통과하면 그것을 사용 (빠름)
   * - 없으면 크기·시드를 바꿔 가며 기준을 모두 만족하는 첫 결과를 채택
   * 기준: 줄 수 범위 / 즉시 빠지는 줄 2~4개 / 의존 깊이 / 평균 길이 6칸 이상 / 채움률 97% 이상
   */
  function generateStageData(stageObj, opts) {
    opts = opts || {};
    if (stageObj._generated) return stageObj;

    if (!opts.noCache) {
      const pre = loadPrecomputed(stageObj);
      if (pre) return applyResult(stageObj, pre);
    }

    const cfg = DIFFICULTIES[stageObj.diff];
    const lines = stageObj.targetLines;
    const targetCells = lines * cfg.avgLen;
    const maxAttempts = opts.maxAttempts || 5;

    const probe = rasterizeShape(stageObj.shape, 28, 28);
    const fillRatio = Math.max(0.15, probe.count / (28 * 28));
    let baseSz = Math.max(24, Math.min(120, Math.round(Math.sqrt(targetCells / fillRatio))));
    const real = rasterizeShape(stageObj.shape, baseSz, baseSz);
    baseSz = Math.max(24, Math.min(120, Math.round(baseSz * Math.sqrt(targetCells / Math.max(1, real.count)))));

    let best = null;
    let lineBoost = 1;
    for (let ai = 0; ai < maxAttempts; ai++) {
      const scale = SCALE_CYCLE[ai % SCALE_CYCLE.length] * (1 + Math.floor(ai / SCALE_CYCLE.length) * 0.015);
      let sz = Math.max(22, Math.round(baseSz * scale));
      let raw = rasterizeShape(stageObj.shape, sz, sz);
      let cropped = cropGrid(raw.grid, sz, sz);
      const maxDim = Math.max(cropped.W, cropped.H);
      if (maxDim > MAX_GRID_DIM) {
        sz = Math.max(22, Math.floor((sz * MAX_GRID_DIM) / maxDim));
        raw = rasterizeShape(stageObj.shape, sz, sz);
        cropped = cropGrid(raw.grid, sz, sz);
      }
      const res = buildPuzzle(
        cropped.grid, cropped.W, cropped.H,
        stageObj.seed + ai * 131, Math.round(lines * lineBoost), stageObj.diff
      );
      const cand = { gridW: cropped.W, gridH: cropped.H, snakes: res.snakes, leftovers: res.leftovers };
      const v = validateStage({ id: stageObj.id, name: stageObj.name, ...cand });
      if (!v.solvable) continue;
      const a = assessStage(v, cfg, res.leftovers, v.totalCells);
      const entry = { cand, v, a };
      if (!best || a.penalty < best.a.penalty) best = entry;
      if (a.pass) break;
      if (v.lineCount < cfg.minLines) lineBoost *= 1.15;
      else if (v.lineCount > cfg.maxLines) lineBoost *= 0.87;
    }
    return applyResult(stageObj, best);
  }

  /* =========================================================
     5. 풀이 가능 여부 수학적 검증기 (StageValidator)
  ========================================================= */
  function cellKey(x, y) {
    return x + ',' + y;
  }

  function getBlockingDistance(snake, occupiedMap, gridW, gridH) {
    const cells = snake.cells;
    const [hx, hy] = cells[cells.length - 1];
    const [dx, dy] = snake.dir;
    let step = 1;
    let x = hx + dx;
    let y = hy + dy;
    while (x >= 0 && x < gridW && y >= 0 && y < gridH) {
      if (occupiedMap.has(cellKey(x, y))) return step;
      x += dx;
      y += dy;
      step++;
    }
    return 0;
  }

  function validateStage(stage) {
    const { id, name, gridW, gridH, snakes } = stage;
    const occupied = new Map();

    for (let i = 0; i < snakes.length; i++) {
      const s = snakes[i];
      if (!s.cells || s.cells.length < 2) {
        return { id, name, solvable: false, reason: '줄 길이 부족 (' + i + ')' };
      }
      const n = s.cells.length;
      const edx = s.cells[n - 1][0] - s.cells[n - 2][0];
      const edy = s.cells[n - 1][1] - s.cells[n - 2][1];
      if (!s.dir || s.dir[0] !== edx || s.dir[1] !== edy) {
        return { id, name, solvable: false, reason: '머리 방향 불일치 (' + i + ')' };
      }
      for (let j = 0; j < n; j++) {
        const [x, y] = s.cells[j];
        if (x < 0 || x >= gridW || y < 0 || y >= gridH) {
          return { id, name, solvable: false, reason: '좌표 범위 초과' };
        }
        if (j > 0) {
          const d = Math.abs(x - s.cells[j - 1][0]) + Math.abs(y - s.cells[j - 1][1]);
          if (d !== 1) return { id, name, solvable: false, reason: '비인접 좌표' };
        }
        const k = cellKey(x, y);
        if (occupied.has(k)) return { id, name, solvable: false, reason: '칸 중복 (' + k + ')' };
        occupied.set(k, i);
      }
    }

    const totalCells = occupied.size;
    const remaining = new Set(snakes.map((_, idx) => idx));
    let waves = 0;
    let firstWave = 0;
    let bends = 0;
    for (let i = 0; i < snakes.length; i++) {
      const c = snakes[i].cells;
      for (let j = 1; j < c.length - 1; j++) {
        if (c[j][0] - c[j - 1][0] !== c[j + 1][0] - c[j][0] || c[j][1] - c[j - 1][1] !== c[j + 1][1] - c[j][1]) {
          bends++;
        }
      }
    }

    const solveOrder = [];
    while (remaining.size > 0) {
      const freeNow = [];
      for (const idx of remaining) {
        if (getBlockingDistance(snakes[idx], occupied, gridW, gridH) === 0) {
          freeNow.push(idx);
        }
      }
      if (freeNow.length === 0) {
        return { id, name, solvable: false, reason: '교착 상태 (남은 줄 ' + remaining.size + ')' };
      }
      waves++;
      if (waves === 1) firstWave = freeNow.length;
      for (const idx of freeNow) {
        remaining.delete(idx);
        solveOrder.push(idx);
        snakes[idx].cells.forEach(([x, y]) => occupied.delete(cellKey(x, y)));
      }
    }

    return {
      id,
      name,
      solvable: true,
      lineCount: snakes.length,
      totalCells,
      avgLen: +(totalCells / snakes.length).toFixed(2),
      maxLen: snakes.reduce((m, s) => Math.max(m, s.cells.length), 0),
      longCount: snakes.filter(s => s.cells.length >= 20).length,
      waves,
      firstWave,
      bendsPerLine: +(bends / snakes.length).toFixed(2),
      solveOrder
    };
  }

  /* =========================================================
     6. 최종 STAGES 배열 구성 (난이도 랜덤 섞기 · 보스는 10/20/30/40/50 고정 · 순차 해금)
  ========================================================= */
  function shuffleWithSeed(arr, seed) {
    const rand = makeRng(seed);
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function buildMixedOrder(defs) {
    const base = defs.slice(0, 50);
    const extra = defs.slice(50);

    const bosses = shuffleWithSeed(base.filter(d => d.boss), 20261218 + 7);
    const regulars = shuffleWithSeed(base.filter(d => !d.boss), 20261218);

    // 같은 난이도가 3판 이상 연속되지 않도록 가볍게 분산
    for (let i = 2; i < regulars.length; i++) {
      if (regulars[i].diff === regulars[i - 1].diff && regulars[i].diff === regulars[i - 2].diff) {
        for (let j = i + 1; j < regulars.length; j++) {
          if (regulars[j].diff !== regulars[i].diff) {
            const tmp = regulars[i];
            regulars[i] = regulars[j];
            regulars[j] = tmp;
            break;
          }
        }
      }
    }

    const ordered = [];
    let bi = 0;
    let ri = 0;
    for (let slot = 1; slot <= base.length; slot++) {
      if (slot % 10 === 0 && bi < bosses.length) {
        ordered.push(bosses[bi++]);
      } else if (ri < regulars.length) {
        ordered.push(regulars[ri++]);
      } else if (bi < bosses.length) {
        ordered.push(bosses[bi++]);
      }
    }

    // 추후 주간 추가 판(51판 이후)은 10판 단위로 기존 순서를 건드리지 않고 섞어서 뒤에 연결
    for (let offset = 0; offset < extra.length; offset += 10) {
      const chunk = extra.slice(offset, offset + 10);
      const cBoss = chunk.filter(d => d.boss);
      const cReg = shuffleWithSeed(chunk.filter(d => !d.boss), 20261218 + 100 + offset);
      let cbi = 0;
      let cri = 0;
      for (let k = 1; k <= chunk.length; k++) {
        if (k === chunk.length && cbi < cBoss.length) ordered.push(cBoss[cbi++]);
        else if (cri < cReg.length) ordered.push(cReg[cri++]);
        else if (cbi < cBoss.length) ordered.push(cBoss[cbi++]);
      }
    }

    return ordered;
  }

  const ORDERED_DEFS = buildMixedOrder(STAGE_DEFS);

  const STAGES = ORDERED_DEFS.map((def, idx) => {
    const diffMeta = DIFFICULTIES[def.diff];
    return {
      id: idx + 1,
      preKey: def.id,
      name: def.name,
      diff: def.diff,
      difficultyKey: diffMeta.key,
      difficultyLabel: diffMeta.label,
      boss: !!def.boss,
      isNew: !!def.isNew,
      seed: def.seed,
      targetLines: Math.round(def.targetLines * LINE_MULT),
      shape: def.shape,
      silhouetteSvg: buildShapeSvg(def, 'silhouette'),
      artSvg: buildShapeSvg(def, 'art'),
      gridW: 0,
      gridH: 0,
      snakes: null,
      _generated: false
    };
  });

  function getStageWithBoard(stageIndex) {
    const st = STAGES[stageIndex];
    if (!st) return null;
    return generateStageData(st);
  }

  function validateAllStages() {
    return STAGES.map((_, idx) => {
      const st = getStageWithBoard(idx);
      const v = st.validation || validateStage(st);
      const cfg = DIFFICULTIES[st.diff];
      const a = st.assessment || assessStage(v, cfg, st.leftovers || 0, v.totalCells);
      return {
        id: st.id,
        name: st.name,
        diff: st.difficultyLabel,
        boss: st.boss,
        grid: st.gridW + 'x' + st.gridH,
        lineCount: v.lineCount,
        inRange: a.lineOk,
        freeStart: v.firstWave,
        depth: v.waves,
        minDepth: cfg.minDepth,
        avgLen: v.avgLen,
        maxLen: v.maxLen,
        longCount: v.longCount,
        leftovers: st.leftovers,
        fillPct: +(a.fill * 100).toFixed(1),
        bendsPerLine: v.bendsPerLine,
        freeOk: a.freeOk,
        depthOk: a.depthOk,
        lenOk: a.lenOk,
        fillOk: a.fillOk,
        solvable: v.solvable,
        allPass: v.solvable && a.pass
      };
    });
  }

  /* =========================================================
     7. 미리 생성해 둔 판 데이터 (tools: 생성기로 만들고 검사 통과한 결과만 저장)
        - 서명(sig)이 맞고 풀이 검사를 통과할 때만 사용, 아니면 생성기로 새로 만듦
  ========================================================= */
  // PRECOMPUTED-BEGIN
  const PRECOMPUTED = {"1":{"sig":"1wbksaz","w":34,"h":42,"left":13,"pal":["#E63946","#C22334","#F4C430","#F25663","#F5B5C0","#56B856","#2D9C4A"],"s":["8,34,ULULULU,0","7,31,ULULLUR,0","9,33,DDRRUUU,0","10,23,DDDDDDDDDDD,0","10,36,RDRRRRRR,0","12,38,RRRRRRRRRUUUUU,1","8,30,DDRUU,0","2,26,RDR,0","12,36,U,1","6,28,ULULU,0","13,33,DDD,2","12,34,UU,0","14,36,UUU,2","7,29,UU,2","11,31,UUUUUUURRR,0","8,28,DR,2","2,22,DLDRDR,3","1,22,UUUURR,3","4,24,LUUULUURDR,3","15,36,RRUUUURRUU,1","22,37,URURURURU,1","9,28,U,2","23,27,LDDDDDDDD,1","5,25,URDDRU,0","8,27,U,2","9,26,UU,0","16,32,DDD,1","15,34,D,2","15,33,U,1","23,34,UURRU,1","12,31,UUUURRRUUUUUU,0","13,28,DDDDRURRU,0","4,21,DDRRULU,3","7,24,RUU,4","7,23,UUU,4","6,21,ULU,4","4,19,URU,4","9,23,UUU,4","8,21,UU,4","18,33,DDRRU,1","4,17,UUURR,3","17,30,DRU,0","10,22,UU,0","11,23,RU,2","11,22,UUR,2","6,17,DDRUU,4","19,34,URUUUUU,2","21,32,UUUU,1","16,29,RUU,2","14,28,DDRUURUUR,0","7,16,LL,4","11,16,LULDLULLL,3","18,26,DDDR,1","8,17,DR,4","9,17,RDRURURR,3","27,32,UU,1","26,31,UURULURU,1","28,31,UURULURRU,1","19,28,URRURULUR,0","12,21,RDDRUUULUUURRRR,2","31,26,UURUULLLURRRUU,1","3,13,RURRRRRRRRRRRRRRUUUU,3","11,13,LDLULDLULL,5","16,25,RRRDRUUUU,0","5,11,RU,3","31,23,LLDDDLU,1","22,16,LLLDDDDDDDDLLLURRUUUUUU,0","23,30,DRURUU,2","24,27,DLDR,2","25,27,URU,1","27,25,URU,2","11,15,URRRRR,5","12,13,RRRRR,5","12,15,RRR,5","15,16,RRRUUURRRRRRRRRRR,6","5,7,RDRDDRDRURDRU,5","17,9,DDLLLUULLLLLLUR,5","14,6,DDLUUURRDDDDDRUUUU,5","16,5,UUUU,6","17,8,UURR,5","17,5,UUUU,6","18,7,RRUULL,5","22,15,LLLURRRRRRR,6","20,11,LDRRRRRULU,5","19,10,RRULLUR,5","29,12,LLLLUUU,6","22,10,DL,6","17,0,L,6","28,7,L,6","26,10,U,6","12,11,RUL,5","28,11,LU,0","16,15,RU,6","27,14,RR,0","11,19,RU,0","15,18,RRDLLLU,0","26,19,RRRR,0","30,20,RU,1","15,20,RRDLDR,0","26,20,RRR,0","28,21,LL,0","26,22,RR,2","26,24,UR,2","23,25,UR,0","23,26,RURU,1","30,25,U,1","12,25,RRDLL,0","20,37,LLU,1","20,36,L,2","24,16,RRRRRDLLLLLDDDDDLUUUUUUURRRRRRRRULU,0","2,14,DDLDRRUUU,3","16,41,RULLURRRR,1","32,18,LURULLDDLLLLLDDDDDLLLLURUUUUULDDDDLUUUU,0","24,8,RRR,6","24,10,UL,6"]},"2":{"sig":"gw2c5l","w":35,"h":35,"left":12,"pal":["#E87E26","#C65E14","#F59E42","#84807D","#5F5B58","#222129","#F29DA8","#635D5B"],"s":["5,30,RDRRRRULLLUUUU,0","8,29,RULUUU,0","8,32,RRDRUR,0","1,24,RUUURRRRRRUL,0","12,33,RURDDR,1","0,24,URU,0","0,22,URULURULU,2","0,16,RRRRRRRUUUUUL,2","13,31,LLU,0","10,22,LLLLLLD,0","1,17,RRRR,2","10,29,URDRURULU,3","7,25,UR,0","9,23,LLLL,0","2,20,UURRR,2","15,33,URRRRRRRRRRRUUU,1","19,34,LLLU,1","20,33,LLL,1","23,33,LL,1","9,27,URDRU,3","15,30,DL,4","12,30,RRUURRRRRRRRR,4","7,19,LDLULDLU,2","12,22,LDLDRDLLU,0","15,29,RRRRRRRRRUUUUUU,4","14,27,RUUUUUURRRRR,3","13,26,RUUUUU,3","6,17,DRURURU,2","12,25,RULURU,3","8,15,UUU,2","10,20,DLU,5","1,15,URDRURDRU,2","6,15,UUULDLLUU,2","4,12,URU,6","2,13,U,2","8,19,RRU,5","16,22,DDDRUUURDDDRUUURDDDRUUUURDDDDDLLLLLLDRRRRRRRUUUUU,3","11,21,UUU,5","13,21,LUURR,3","8,18,RURR,0","13,20,RRUR,0","16,20,RRRRRRUUUURRRR,0","24,30,LLLDRRRRUUURRRRUUUU,1","30,28,RULURU,1","32,27,URULULURU,1","3,10,UUUUUUUURRDRRDDRRR,2","30,25,UUUUUULLLURRRRR,1","4,10,UR,6","31,22,UUURRRDDDD,1","30,29,LLLD,1","8,4,R,2","12,18,UU,0","26,14,LLLLLLLLLLLLLLLDDLU,0","12,15,R,0","10,14,LUURDRURU,2","18,11,LLDDLLLL,0","10,8,LLLLLLUUR,6","13,16,RURDDLLDRRRUUURRRRR,0","7,10,LUR,6","8,9,RRDLLDRRRUUUURR,6","33,18,RULU,1","7,6,LULUR,2","22,15,RRRRRRRUUU,0","32,17,UUU,1","31,17,U,1","14,12,LUULUUR,7","11,6,LLLDRR,2","12,6,RRRRDDRUURR,2","30,17,LURURU,1","30,14,URRU,0","17,13,URDRRRRU,0","15,12,ULUR,7","18,7,RDLDLLDR,2","31,12,U,0","30,12,UUU,6","32,11,UUUUUUUUUU,0","31,10,UUUUUUUU,0","19,11,DRUU,7","21,12,UUU,0","28,14,LUU,0","28,13,UULLDDLU,0","29,11,UU,6","24,12,DL,0","23,12,UUUULLU,0","30,8,UUU,6","18,10,RURUU,0","28,10,LUU,6","28,9,UUU,6","29,8,UU,6","24,11,RUU,0","24,10,U,0","26,10,UUU,0","27,7,U,6","29,2,DDRU,0","24,5,DDDRU,0","25,5,DRURURDR,6","30,2,UR,0","4,5,UU,6","27,3,R,0","20,6,RRR,0","5,7,RR,6","14,7,RDLDR,7","22,7,R,0","22,11,UU,0","33,15,U,1","20,18,LLLURRRRULLLL,0","27,16,R,0","23,17,RRDLLDRRR,5","26,18,UR,0","17,19,RRRR,0","23,21,RRULL,5","28,23,RULLLURRRULLL,1","32,21,RUL,1","24,22,RDRRDRDLLDRRD,1","33,22,DDR,1","25,24,R,1","25,27,UU,4","27,27,L,1","17,30,RRRDLLLLU,4","27,31,RUR,1","2,11,UUUUUUUUUURR,2","2,27,RRULLLURRRRDDDLDRRUUUUULLLUU,0"]},"3":{"sig":"fow4sz","w":49,"h":43,"left":17,"pal":["#F2BE22","#D49812","#FCD43C","#E87E26","#C65E14","#222129"],"s":["7,37,LUUUURRRRRUUUUUULLLDRRDLL,0","11,35,LULDLULDD,0","5,36,UULUUU,0","9,36,LDDRRRRRUUU,0","5,33,UUULUU,0","9,39,RRR,0","12,36,DLULDL,0","12,40,RU,1","3,32,U,0","6,32,UUUU,0","3,28,DDLULURU,0","1,27,URULLUUR,2","3,24,LL,2","5,26,DDD,0","16,37,RRRRRRDLLLLLLDDDLLU,1","15,40,UU,1","17,39,RRRRRRRRRRRRRR,1","4,26,DLUU,2","11,34,RD,0","14,39,UUUR,1","10,32,LLLU,0","8,31,RRULLLUUULURRRRRR,0","7,25,RRRRUURRRRRRDDDDRR,0","17,41,URDRURDRUR,1","13,34,RRRRRRRRRRRRRR,1","14,35,RRRR,1","16,36,RRRR,1","19,35,RRRRRRR,1","21,36,RR,1","12,33,UUUUURR,0","13,33,RRRRUURR,1","12,27,RURDRDR,0","13,29,DRURDDLLDRRRUUURRRRRR,0","17,30,RRRDR,1","22,42,URUR,1","28,41,LLLL,1","25,40,RRRR,1","21,30,R,1","30,40,RRUUUUUURRRRRRDDLLULLLD,1","19,32,LD,1","19,33,RURDRUURDDRU,1","23,37,DRRRRRRRRUUUUU,1","39,35,UUUURDDD,1","14,22,RRRRURDRUR,0","37,37,LDLUULDLD,1","27,35,DLLLDRRRRUUU,1","17,28,RRRRRRDDRRRR,0","24,31,RRRDLLDRRRUU,1","29,37,RUUU,1","18,26,RRDRRRRUUUUUU,0","29,36,UUURUUUUULLURR,1","21,26,RRULLLLLUURRRURRU,0","25,28,LDRRU,1","38,33,LURULU,1","40,29,D,1","36,33,LURULURURULUR,1","31,32,UUUUUU,1","39,30,LUUUULLU,1","39,27,DD,1","34,33,LLU,1","25,27,RU,0","25,26,UUUUU,0","33,30,DDR,1","32,31,U,1","34,26,RDLDRDLDD,1","26,25,UUR,0","29,22,DDLLDDDDDRRDDD,1","28,23,U,0","30,22,DDDLLDRR,1","32,29,RU,1","32,28,UUUURR,1","33,27,UURRU,1","23,20,URRRRRUUURRRDDDR,0","24,20,RRRRRR,0","27,22,LURRRRRUR,0","22,4,DDDDRRUUUU,2","23,7,UUUURURDR,2","21,6,DDDDRUR,2","28,5,LDLLURUL,2","29,1,DLLDDRUR,2","26,13,LLLLLUU,0","31,15,LLLLUUULLLLLU,0","23,10,DRRRURDR,0","28,6,R,0","25,8,RR,0","31,10,LDLULULLLDLU,0","25,7,RR,2","32,5,LDLULU,2","28,7,DRR,0","29,9,R,0","29,7,R,0","32,2,R,0","33,5,DDDDLDDDDDRUUUURUURDDDLDDDRUURDDRUUULUUUULLUUULLLLURR,0","33,3,RUURDRDLDRDLDR,0","37,3,DRDRDLDRDLDRRDLDR,0","37,16,LLLLLURRRRRRUUUUULUUUUU,0","24,14,RRDLLDLUL,0","32,23,LURRUUUULU,0","27,18,LL,0","25,17,RRULL,0","41,14,DDLLL,3","39,14,DRUULURRRRRR,0","48,15,UUULDDDDLUUUU,4","45,13,DD,4","44,15,U,4","44,13,LD,3","42,15,UUL,3","32,7,LDR,5","28,14,RRRULLLURRRU,0","22,14,R,0","43,15,DRR,4","24,18,U,0","30,19,LURUL,0","36,17,LLL,0","35,18,L,0","23,23,LDR,0","10,24,L,0","12,25,RRRRULLLL,0","19,24,RR,0","15,26,RD,0","33,39,R,1","25,1,RRRURRDDRUURDR,2","41,11,RRRRR,3"]},"4":{"sig":"1wnhfp7","w":38,"h":43,"left":22,"pal":["#E5466E","#F585A1","#C42852","#1F7A38","#24823E","#2D9C4A","#56B856"],"s":["32,3,LLLDDDDDDD,0","29,2,LLDDLLLDDL,1","31,7,LURULUR,0","32,4,DDDDDDDDDLL,0","26,1,DDL,1","28,6,DDD,0","26,7,RUURUU,1","31,12,L,0","27,9,U,0","25,5,RDLD,1","30,10,UURDDDLLLUL,0","19,2,RRDDRRDLDLDDD,0","20,1,LULDLD,2","18,2,DLDRD,2","16,2,DDDRDDDRRRD,2","26,8,DDDDDDLLLLLLDDD,0","15,3,DDDRD,2","25,8,DDDDDLLLLL,0","24,7,DDDDDLLLL,0","29,12,DDRRD,0","27,11,DRDLD,0","28,14,DLDRD,0","29,15,RDLD,0","22,11,RUUUULDDDLL,0","11,1,DDDDDDDDDDD,1","10,2,DDDDD,1","12,2,DDDDDRRRDDDD,1","9,3,ULDL,1","6,3,LDDDDD,1","9,4,LLLDDD,1","7,7,URRULL,1","9,17,UUUUUUUUUUL,1","10,8,DDDDDDD,1","7,16,UULD,1","16,8,DDRDDLLD,1","17,9,RD,2","19,9,DDLDDDD,2","19,12,DDD,2","12,12,UUUU,1","13,8,RDLD,1","14,10,D,1","13,11,DRD,1","11,13,RRD,1","26,17,ULUR,0","27,17,DD,0","28,18,D,0","24,15,DLULLD,0","22,16,DDRRRRDLLLDLL,0","19,19,RRR,0","21,17,DLL,0","12,16,LURUL,1","10,16,D,1","9,19,URD,0","13,15,DDRUUURDDDRUUUURD,1","36,24,LULULU,3","31,30,RRRUUUUUU,3","33,31,LLDDDL,3","33,23,DDDDDDLL,3","31,35,LLULDDL,3","32,22,DDDDDL,3","31,23,DDLLLDDDDDLL,3","35,28,UURUL,3","27,26,DLDRDLL,3","18,20,UUUULDDLLLLLLD,0","12,19,RRRD,0","24,29,DDDDDDD,3","25,30,D,3","23,30,DDLD,3","23,33,DDDDDLL,3","16,19,D,0","17,19,D,0","31,26,LDLDDDDDRDLLLLD,3","27,32,RULLDLDD,3","27,34,DLLD,3","18,21,LDD,4","18,22,DDDDL,4","20,26,UUUUULD,4","19,23,DDDDRD,4","22,37,LLDD,3","22,36,UULL,3","20,40,DDLL,4","17,42,URRUUL,4","18,27,L,4","19,28,LL,4","20,36,RUL,3","18,38,RUL,4","20,29,DLULL,4","17,31,RRR,4","18,30,L,4","18,40,LUUL,4","17,37,LURUL,3","20,32,DLLL,4","19,32,LL,4","18,35,DRUUL,4","17,34,LLDDLLL,3","16,33,L,3","15,32,LLLLLLLLL,5","14,34,DL,3","14,33,LDLDLLLLL,5","11,36,L,5","6,35,UULUULUU,5","3,30,UULUU,5","3,24,DDD,5","11,29,LDDRURDRRULULULLLLLLLLUU,5","11,27,LULULLLLLUU,5","7,24,LULUL,5","21,5,LLURUL,2","18,7,RRULL,2","21,11,L,0","19,16,D,0","25,17,LL,0","20,20,L,0","3,22,DLDLDL,6","17,24,D,4","9,27,LULLL,5","7,27,LL,5","30,28,RR,3","5,30,RRRRULLLL,5","30,29,DD,3","9,31,LLL,5","32,33,U,3","12,33,LLLLL,5","11,34,LLLL,5","12,37,RRRDL,3","25,37,L,3","5,9,DRDRUULURRDDDDLLLDRRRDDDD,1","13,4,DRDL,1"]},"5":{"sig":"1pfa4xm","w":34,"h":36,"left":7,"pal":["#E63946","#C22334","#F25663","#F7BBC4","#56B856","#8B5A2B","#2D9C4A"],"s":["3,28,ULULURU,0","9,31,LLUULLLUU,0","5,28,UULLUURRRRU,0","11,20,LLDDDDDLLLLL,0","12,26,LLLLLLDD,0","13,32,LLLLLDRR,1","9,34,RRRRRRUU,1","10,35,RRR,1","8,24,UULL,0","11,33,RRRUUU,1","16,27,LLLLLLLLLD,0","8,30,UURRRRRR,0","6,23,LU,0","10,31,RRRULLLLURRRRR,0","3,22,LDRRU,2","1,24,UUUUURR,0","0,21,UUUUUR,2","0,24,UU,2","1,15,RDRUU,2","4,21,LLURRUU,2","2,14,URR,2","3,18,LLURRR,2","20,28,URDDLDDLLLLLUURRRRUUURR,1","16,34,URDRUR,1","22,34,LDLUL,1","22,35,RUUUUUURRRR,1","24,34,URULUUR,1","10,25,RR,0","3,12,R,2","10,24,URDRUR,0","8,21,UUU,3","6,21,LUUUUR,0","21,32,LDRRU,1","7,21,UU,3","13,26,RRRULUR,0","25,31,RURRUUUU,1","13,24,DRU,0","6,20,UURU,3","4,16,RU,3","4,15,URR,3","15,22,LLLLLU,0","21,21,LLLLLLLLLL,0","14,23,RRRRRRRRUUUU,0","8,17,U,3","7,16,LURR,3","9,18,DRU,0","15,28,RRRULUUURRRR,0","11,19,UUU,0","29,29,UURRUU,1","32,26,UUURUUUUUU,1","5,11,RDLDRR,2","12,20,UU,0","10,17,LUUULUUU,0","13,20,UU,0","15,19,RDLLUU,0","10,16,UURRUUUUR,2","12,17,UURRRRUUURRURRR,0","7,12,U,2","22,31,LURUUUURRUUU,1","25,27,DLULD,1","18,26,URRRRRUU,0","14,17,LURRRRRR,0","9,13,RRUU,2","9,11,DRUUR,2","26,28,RU,1","26,24,DLDRD,1","27,26,UUUUUU,1","25,23,D,1","26,20,DLDRD,1","29,21,DDDDDR,1","30,25,UUURRUU,1","28,25,UU,1","28,22,UUURRRRUU,1","13,14,RRU,0","20,18,LLLLLURRRRRUUURR,0","15,12,LDLUU,2","20,19,LLLDRRRRUUUUURRR,0","18,14,RDLLUURRR,0","19,12,RRRRR,0","26,15,DDDDLLLDDDRUUR,0","21,13,RRRRUULLLU,0","27,19,UUUUUUUU,0","23,14,RRRUUUU,0","31,18,UU,1","29,18,RU,1","28,18,URURUUU,0","28,11,DRR,0","21,2,RDDDL,4","21,4,ULDDDDL,4","23,5,UUU,4","27,2,ULLLL,4","19,4,DDLU,4","16,8,RDRUU,5","16,6,DRUU,5","25,4,LUURR,4","16,5,UUUU,5","18,2,DDLUUU,5","22,7,LUR,6","17,0,L,5","7,10,RR,2","20,10,R,0","23,10,RR,0","14,11,R,2","28,13,RDLDR,0","32,15,LUU,0","22,18,RRRULLLURRRU,0","32,16,R,1","29,20,RR,1","30,21,R,1","21,22,LLLLL,0","31,24,U,1","5,30,R,0","16,30,RRR,1","19,32,LLL,1","26,3,L,4","23,6,RURRURU,6"]},"6":{"sig":"mbduif","w":39,"h":38,"left":21,"pal":["#E63946","#C22334","#F25663","#F8B8C4"],"s":["36,3,LULULD,0","34,3,LLLLLLLL,0","32,12,UURRRRRRUUULUUULL,0","35,5,RDDDDRU,0","34,5,ULLLLLLDDLLLL,0","31,2,RULULD,0","37,16,UULDDDLUUUURRRUU,1","29,9,UUUURRRRDRR,0","30,2,LL,0","29,0,DL,0","28,0,LDLLL,2","31,14,LUUUUUUUURR,0","33,14,UUURRRR,0","33,7,DRURDDLLLUULDDDDDD,0","32,13,DDLLLLUUUUUUL,0","27,2,LLLLDDLLDDLD,0","37,12,LLLD,1","34,14,DDDDDDLLLL,1","33,15,DL,1","24,4,URDRRDLLLLDD,0","28,8,ULLLLDDDDDD,0","27,8,LLDDDDDDDD,0","26,11,UU,0","27,10,DDDDD,0","26,12,DDDDDLL,0","33,21,LDLUL,1","21,10,RRUULUUU,2","22,9,LLLLDDDDDDDDD,0","21,7,DL,0","33,17,LDRDL,1","4,1,RDRURD,2","7,0,RRRDDDD,2","13,5,DDRUUULLDLLLUUUULD,2","5,3,RRRDDLLLLDDDDD,2","11,0,DDRRRRDDD,2","7,4,LLLLDDDDDDLLLD,2","0,7,RRDD,2","0,8,DRU,2","6,10,UUUUL,2","5,7,DDDDDDDDD,2","2,12,RRULLL,2","7,6,DDD,3","1,12,LDRRRRDDDD,2","16,3,DD,2","17,4,DDDDDLLLLDDD,2","8,6,DDD,3","9,6,RDD,3","9,7,DD,3","18,6,DD,2","6,11,DDDD,2","3,18,UUUULLDRDD,2","29,20,DDRDL,1","7,10,RD,3","7,11,DRD,2","30,18,UULLLD,1","11,6,RD,2","11,7,DDD,3","10,9,DDD,3","9,10,D,3","23,11,LLD,0","23,12,LDDDDDDDDDDD,0","23,13,DDDDDDDDD,0","15,7,URDDLLLLDDD,2","11,11,D,3","24,21,UUURRRRURD,1","20,10,LDRD,0","19,12,DRRD,0","8,14,DD,2","9,12,DDD,3","14,12,UU,2","10,15,UURRD,0","17,20,UUUUUUUUUU,0","20,14,LDDDD,0","27,26,LLLDD,1","16,10,LD,2","16,11,DDLLLDDDDD,0","25,19,DDDDRUUUURDDDDDLLLLL,0","7,19,URRULL,2","6,22,RRRRDD,0","7,23,RRD,0","11,14,DRDDDDDDDDD,2","20,18,UUURDDDDLLLDD,0","14,14,RRDDDD,0","14,19,UUU,0","16,19,DDDDDD,0","13,19,DDDDDDDD,0","14,25,UUUUU,0","17,27,UUUUUU,0","20,21,DDDRUUUULLDDDDD,0","18,22,DDDD,0","19,26,DL,1","14,28,UU,0","16,26,DD,0","24,29,LDLD,1","21,29,UUURRDDLD,1","14,1,LL,2","14,3,LLL,2","29,14,UUUU,0","24,14,DD,0","10,16,RDLDRDL,0","24,22,DL,1","26,27,L,1","20,31,RUL,1","19,36,UURUURR,1","31,16,DDDLLLDDDDDRDLLLLLLLLLDDDD,1","1,6,RULURURURD,2","9,25,RRUUUUULDLLURUL,0","7,13,DDDLDDLLDDRURDRDL,2","14,29,RUUUUUUUUUUUUUUL,0","12,25,DL,0","16,29,DDRUUU,1","18,29,DDDLDRRUUUUUL,1"]},"7":{"sig":"1jrectn","w":46,"h":42,"left":22,"pal":["#F2BE22","#FCD43C","#D49812","#FFE588"],"s":["9,38,DDDRUUUUR,0","11,38,DDRUUU,0","0,15,RDRDRDR,1","4,19,RRRRUU,1","2,15,RRRRRRURR,1","5,20,RDR,1","7,20,RDRUR,1","10,36,RRULU,0","10,35,UURRRR,0","12,34,RDRURUR,0","13,39,R,0","15,38,LL,0","16,38,UURRUUUUUUL,0","14,36,LDRRUURRUUUUL,0","3,16,R,1","5,16,RDLDRRUURR,1","9,15,RRRRR,1","11,14,RRRRDR,1","16,32,LULDL,0","7,22,RRRUR,1","12,32,LUUUURRR,0","8,23,R,1","10,16,RRRR,1","9,17,RRRRRRURR,1","9,24,RRRRR,0","10,25,RRDDR,0","13,30,DLUUR,0","10,19,LU,1","10,18,RRRRR,1","10,23,RRRRUUURRR,0","12,19,LDRRUR,1","15,19,RRRUU,0","18,16,UULLUR,1","17,12,URRRUUU,1","18,8,DDRUUUR,1","19,6,RUURUURD,1","22,1,URDDD,1","24,2,DDLLD,1","25,4,DDDDD,1","21,9,UUUU,1","26,6,DDD,1","22,6,DDDDDD,1","21,13,LURUU,1","23,5,RDD,1","23,6,DDD,1","24,8,DDD,1","23,10,D,1","18,13,URDDD,1","19,36,UUUUURRDDLD,2","20,35,RURRUR,2","16,30,LLURUR,0","16,29,RURDR,0","22,30,LLL,0","22,33,UURR,0","14,27,RRRR,0","13,26,URRRR,0","14,26,RRRR,0","23,12,RRR,0","22,13,RR,0","16,24,LUUU,0","20,14,DRURDR,1","23,14,R,0","24,34,DR,2","18,20,RRUURRRRR,3","27,8,DDLLDRRRDDDDD,1","27,12,DDDDDDDRRR,0","33,28,DDDDDLLLUULLLLLDDD,2","17,21,LDRRRRRRRDDDDD,3","29,13,DDRRR,0","30,14,RRRDRURD,0","19,28,UUURURDDLDDDRRRRRRRUUURRR,0","27,35,RRRRULLLLLDDRRRRRR,2","28,37,RRRDDRRR,2","33,40,RR,2","35,41,RUUULLLLURR,2","18,21,RRRRRRDDDR,3","22,20,LUR,3","18,25,URURRRDDDDLDRRRUUURRRUUUR,3","27,21,LDDD,3","25,23,UUULLURRRDR,3","23,30,RRRRRRRUUURR,0","29,16,RRRRRR,0","28,17,DRUR,0","30,18,RRRRRR,0","31,17,RRRRRRRRR,0","36,23,LDDLLDD,2","28,20,DRRRRR,0","29,20,R,0","31,19,DRRR,0","32,19,RRRRR,0","37,18,RDR,0","39,18,R,0","40,16,LLLUULDD,0","38,15,RRRRRR,0","44,16,LLLD,2","28,25,URDRURDDRUURRULLLLLURR,0","37,22,URRURURURUR,2","23,17,RRRULLURRULUR,0","19,16,RRRR,0","16,18,RU,0","19,18,URRR,0","35,20,RRR,0","13,21,LDR,0","34,21,RR,0","32,22,RRR,0","17,23,R,3","26,26,LD,3","28,28,UR,0","25,28,R,0","28,29,RU,2","31,28,RDLDRDLDR,2","29,33,LLLURRR,2","34,28,DDDDDR,2","29,38,R,2","35,37,ULLULURRDR,2"]},"8":{"sig":"1fdfbqj","w":54,"h":40,"left":26,"pal":["#3A7BD5","#2359A8","#222129","#F4A236","#5D9CE6","#4CC2B2","#1B756A","#2B9E8F"],"s":["47,9,DDDDDRRUURD,0","51,13,DLDLLD,1","52,14,DDDDRDLLLLLL,1","48,10,DDD,0","42,6,LLDRRRRDRRD,0","36,12,UUURRRRRRRRR,0","43,8,LLLLLLLUUULLLLLLLDD,0","45,10,RDLDRD,0","44,10,LLLDDDRUURRD,0","34,4,LLL,0","51,15,DDDLLLL,1","47,17,RRURD,1","45,16,RRU,2","38,6,RDLLUUR,0","44,14,RRD,2","42,14,RURR,2","45,15,LLD,2","44,16,DDL,2","42,17,R,2","52,20,LLDLUL,1","52,23,LLLURRRUL,1","51,24,LLLLLLDDDD,1","50,25,LLLLDDDDLLLLDDLLLL,1","39,32,LLULDLUL,1","33,12,RRUUUUUU,3","40,10,DDDDDDLLDDLL,0","33,7,DDDDRUUUUULLDDDDDDDDDD,3","41,30,LLUUULLLL,1","43,26,RDLLDRR,1","48,23,LLLLLL,1","37,12,DDRUUULURRDDDDDLLDDLL,0","48,21,DLLLLLLLL,1","45,18,URDDLL,2","47,20,DL,1","46,20,LLLL,1","45,21,LLLL,1","30,4,LLDLLLLLLDDDDD,4","30,3,LLLDLLLL,5","29,2,LLLL,5","26,3,L,5","27,1,L,5","31,6,LDDDDDDDDDDDDL,0","38,26,RRDRDLDR,1","31,10,UUU,0","31,11,DDDDDDRRRDDDLLL,3","44,25,ULDLDLUL,1","42,24,LULDLDLUL,1","35,18,DDDDDDDL,0","38,30,LLLL,1","38,29,ULLLL,1","37,29,LLLLDDD,1","34,32,DLLLL,1","31,34,LLLLLLDDD,6","29,35,LLLD,6","27,6,RDDRDDDLL,4","32,32,LLLDL,1","35,26,RURD,1","32,31,LLUUUUL,3","26,6,LLDDDDDL,3","32,30,LUUUUUL,3","32,29,UUURUUULLL,3","30,24,RRD,3","23,17,RRUULLUUURRUUUUURRDDRDLLDDRDDD,0","24,16,LL,3","27,17,URUUUURDDDDDLDL,0","27,33,L,6","32,19,RUL,3","28,32,LLLLLL,1","21,6,DDDDDLLUU,4","22,11,DLD,0","20,10,UUUULDDLLLDDDDDDD,4","18,7,L,4","22,13,DLD,0","31,18,DL,3","34,24,UUULLLLULULDDDDDDDDDDDDL,0","27,30,UUULLURRUUUUUL,0","26,31,LL,0","26,30,L,0","25,29,RUL,0","23,31,LL,3","24,30,LURULURUL,3","18,9,LDDDDD,4","18,13,UUU,4","20,12,LD,4","20,13,D,0","0,4,DDRRDDDDDD,4","3,7,DDDRRRDDDDDRRUURDD,4","1,7,DD,4","21,18,LDRRRRRRRDL,0","22,30,L,3","21,29,R,3","24,13,DRURDDDDDLLLL,3","25,24,UURDDDLLLLDDDL,3","20,26,UUURUUURDDDRUUURRDLDDDLLLDDDLDDDDLUUUUUUUUUUUUUUUUULDD,0","17,15,DLDRRDLDRDLDRD,0","7,11,DDD,4","5,15,UUUULL,4","15,9,LDRDLDRDLD,4","15,14,DDLLLLLL,4","3,15,UUURDDDDDDDDDDDDDLLDD,4","10,13,DD,4","18,30,L,0","12,26,RURRRRRDDDD,0","16,29,R,0","17,28,UULLLD,0","15,27,RDLL,0","2,28,LDDD,0","3,29,LD,0","15,17,DRDLDRDLDLUULDLULDLDRD,0","5,18,DDDRUUUULURRDDD,4","9,21,UUUURRRRRDDLULDLULDD,4","8,16,DDDDDDLLLDD,4","5,27,LULDD,0","7,25,URULLDD,0","26,0,LD,5","24,2,D,5","23,7,U,4","4,8,DR,4","23,10,UU,3","26,8,D,3","33,13,RDLDRDL,3","35,13,RDLDRDL,0","20,15,DRDL,0","41,15,RDL,2","42,19,LLLURRULL,0","41,20,LLLULL,0","7,20,D,4","20,20,DD,0","40,21,LLLUL,0","29,21,DDDDD,0","3,22,DD,4","13,24,RRRRRULLLLLULD,0","17,22,L,0","33,22,LLL,3","39,22,LLL,0","10,23,DRRDL,0","38,23,LL,0","6,26,L,0","33,27,D,3","29,28,DD,3","44,30,L,1","1,32,L,0","28,36,L,6","27,37,L,6","25,38,LD,6","11,12,DDDRUUUURDDDDR,4","25,33,LDDDD,7","49,26,LL,1","48,27,L,1"]},"9":{"sig":"1ivlmrc","w":37,"h":34,"left":16,"pal":["#E63946","#F25663","#C22334","#F7E7CE","#C2A378","#DEC59E"],"s":["27,7,LUUUUUURDDDRRRRR,0","21,0,RDRURDR,1","30,5,RRRDDDDDDLLDDLL,0","30,8,RRUUL,0","21,16,UUUUUUUURRRRUUUUUU,0","34,6,DDDDD,0","36,15,UUUUL,2","24,2,L,1","31,7,LULULLDRD,0","35,12,D,2","35,14,DDDDDLLLDD,2","32,12,DRURDDLLLDDDDDDL,0","22,7,RRUUUU,0","29,7,DLLD,0","26,11,UUU,3","29,10,DDRUURRULLLLD,3","27,10,DDD,3","15,1,RRRRRR,1","20,0,LLLLLL,1","22,2,LLLL,1","32,22,LLLLLLDD,2","29,21,RR,2","31,23,LLLLD,2","29,24,LDLLLL,2","18,3,RRR,3","30,14,LLLLLLDDDDDLLDDLLLL,0","23,6,UUULDLL,0","22,5,L,3","17,2,DDD,3","22,6,LLL,3","21,7,LLL,3","29,16,URDDLLDDDDLLLDDDLLD,2","16,2,LLLLLLLLLDDDDLLL,1","9,1,RRRURDR,1","16,6,UUU,3","20,5,LLDLD,3","18,8,RR,3","11,12,RURUURRUUUUUU,1","17,8,LU,1","20,9,LLLLD,0","14,3,LLLLLLDD,1","20,10,LLLDDDD,0","14,4,LLLLLD,1","13,7,UURDDDL,1","23,13,URDRRULULLLDDDRDDDDLLDDLL,0","18,11,DDDDRUUUURDDDDDLLLLLLUUUULDD,0","25,15,DDDDRUUUURRDLDDDDLLLDDDLLL,0","25,26,LLLUULLLDDDRR,2","24,31,UULDLULURUR,4","22,31,RDLDLULDLUL,4","21,31,ULDLULDLD,4","18,33,LLL,4","24,28,L,4","14,33,UUUURRRRULLLL,4","18,17,RDDRUURRUU,0","23,20,DDLL,0","17,27,R,2","8,6,RRD,3","11,7,UURDDDDDL,3","11,11,LLL,3","9,7,L,3","11,9,UL,3","6,3,LDRDLL,1","3,5,DLDRDLLD,1","7,10,RRRULULDL,3","18,24,DDL,0","20,22,LLLUURUULL,0","17,17,LLLDDDDDLLL,0","15,27,R,2","7,7,D,3","20,23,LLLDDLL,2","12,27,RR,5","12,13,DDRDDDLLLLUUURRUL,0","11,13,LULDDLUULUL,1","6,7,DLULDDRD,1","13,32,UUUUL,4","16,24,UULDDLDL,0","14,23,LLL,0","13,24,LLLLL,0","2,12,UUURDDDDLLUUULDDDD,1","4,10,DRDRDRDLD,1","4,12,DDDDDDLL,1","5,13,DDDRD,1","7,24,UUUUUULLDDD,0","6,19,DDD,0","6,23,LULUUL,0","0,17,URUURRDLDRDLLD,1","19,4,L,3","6,10,U,1","22,10,RRULL,0","25,9,D,3","17,15,LLURULURULU,0","28,11,DD,3","8,15,LD,1","32,15,RRDLLDRRDLL,2","8,16,DL,0","10,16,RRDLL,0","36,17,U,2","8,18,DRRRRRDLLLLLD,0","29,20,URUL,2","3,19,LL,1","17,19,LL,0","15,21,RUL,0","34,20,L,2","13,21,LLLL,0","8,22,RRDLL,0","20,25,RDL,2","11,28,U,5","24,27,RD,4","19,29,RUL,4","12,31,U,4","17,30,LL,4","15,32,RUL,4","16,26,LLLLULLL,0","31,3,LLUL,0","35,8,DD,0"]},"10":{"sig":"1gdzmmq","w":41,"h":41,"left":21,"pal":["#DEC59E","#C2A378","#F25663","#6E4422","#E63946","#F0DEC2","#5D9CE6","#946138","#C22334"],"s":["6,38,LDRDR,0","7,38,DRUULLUUUUUU,0","8,40,RRRRUUURRRU,1","5,37,UUUUU,0","5,31,URULUR,0","7,36,UUUUURRRRRR,0","8,36,UURRRRR,0","13,40,UURR,1","9,39,RRULLUUURRR,1","8,33,URRRRRRR,0","9,33,RRRRR,0","15,39,LDRRU,1","7,30,RRULLUUU,0","0,18,RRRRRUUUURRRDDDDRRUU,2","6,13,RRUURRRRUUURRRRRRUU,2","20,0,DRDDLLLLDDDDLLLL,2","3,16,DRUU,2","22,2,DDDRRRD,2","18,2,RR,2","9,17,UUURRRRRR,2","10,15,RRRR,2","23,3,DR,2","14,13,LLLLLU,2","17,12,LLLLLLL,2","10,9,RDLL,2","15,13,R,2","13,9,DDRRRRRR,2","18,9,LDLULDLU,2","18,10,RR,2","21,5,ULLDLU,2","24,7,LLLDDLLURUUU,2","15,35,LDLU,0","16,38,UUURRRR,3","21,39,ULDDRRUUULLLLLDD,3","17,36,RRRR,3","6,27,LUUUURR,0","6,26,UUR,0","26,6,DDDDDDDDDDDD,4","25,7,DDDDDD,4","17,40,RUURD,1","10,30,URRRRR,0","11,30,RRRR,0","14,31,R,0","5,22,UR,5","6,22,RURRURURDR,0","8,28,RRR,0","17,34,LURR,3","27,7,DDDRRRRDDD,4","11,27,LLL,6","18,34,RRULUR,3","11,26,LLL,6","9,22,L,6","7,25,RUUR,0","23,40,RRRR,1","12,28,UUR,6","9,25,URR,6","10,25,RR,6","23,39,UUR,3","13,25,UURDDDDLDR,6","18,24,LLLUULLLLLURRRRRRRRRRRRRRRRRRRR,0","28,8,DRR,4","24,38,DRRRRR,3","28,40,RRRRRUUUU,1","22,8,DDDLDDDDDDRUUUUURUUUURDDDDDLDDDDRUUURDDDDLLLLLLLLLLLLLDRDRURDR,2","16,32,UUUURRR,7","15,28,UUURRRRUULLLURR,0","21,35,UURRR,3","24,34,LLDD,3","17,32,UUURDRURUR,7","19,22,RRRRRRR,0","24,35,LDR,3","16,27,URRRRR,0","17,27,RRRRRR,7","34,40,URULURU,1","18,32,URRRRDRR,3","20,30,RRRR,3","21,29,RRR,3","23,31,R,3","25,38,UUUURRUUURRRRRRUUUU,1","26,38,RULUUR,1","27,36,RUR,1","16,19,RRRRRRRRRRRRRR,0","17,20,RRR,0","21,20,RRRRRRRRR,0","30,39,RRULLLLURRRRUUURR,1","29,36,RRUUURRR,1","30,35,UUURRRRUU,1","33,35,RRUUUUUULUUUU,1","27,11,RRRDDDDDDRRRUUUULUU,4","28,13,DDDDRUUUUULLDDDDDDRRRRRRRUUUUU,4","31,9,RRRRUUUUUUU,7","32,10,RR,7","34,8,LLLLURRRRUUUU,7","30,2,DDDD,7","35,1,LLDDDDDLLUUU,7","32,5,UUU,7","26,23,LLLLLLDD,0","27,28,LDLDDDDRUUURURDRRRULLULULLUULLLLLURRRRR,1","35,13,ULLUR,7","27,22,RRR,6","36,15,DLUU,4","37,16,D,8","30,28,ULULLUUUR,6","31,28,UULULLURR,6","29,23,RR,6","31,20,UR,0","33,19,R,1","31,22,R,6","31,21,RRR,1","32,20,RR,1","32,30,UUUUULUR,1","33,26,UUUR,1","33,22,R,1","32,1,L,7","19,7,U,2","21,6,RRR,2","35,11,U,7","17,15,LURRRRULLURRU,4","31,14,RDLDR,4","6,18,RULURUL,2","14,16,DRRRRRRULLLLLU,4","18,15,RR,4","11,17,URR,2","12,17,R,4","40,18,LLLLU,8","7,20,RUR,5","34,24,RUUUUU,1","10,23,RRD,6","35,28,UUU,1","22,26,RR,0","24,27,RD,1","22,28,RR,3","28,32,RDLDR,1","10,37,URR,0","16,4,DLDR,2","5,19,RR,5","5,20,R,5"]},"11":{"sig":"1g3uj4n","w":49,"h":52,"left":13,"pal":["#5D9CE6","#6E4422","#3A7BD5","#E5466E","#F585A1","#2359A8"],"s":["5,13,RRRUUUR,0","3,17,LURURUR,0","10,10,URRRRRD,0","12,8,RRRRRRRRRRDD,0","6,14,RDLLD,0","4,16,DDLLDDDDDDRRRR,0","15,7,RRRRRR,0","1,18,DDDLDD,0","19,6,RRRDRU,0","1,23,U,0","9,15,LUR,0","11,10,RD,0","9,13,UURRDDDD,0","10,12,DDDDDDDDDDD,0","9,18,UULLL,0","13,10,RDLD,0","12,12,DRDLDR,0","5,17,RRRDDDDDD,0","5,18,RRD,0","9,19,DDDDDRR,0","5,20,LURRDRD,0","18,14,LLUUUUU,0","15,11,DLD,0","15,13,DDDDD,0","14,14,DDDDDDDDD,0","18,10,DDRUUULLDDDDRRRUUUURDD,0","6,23,LUURDRD,0","11,16,RRD,0","11,17,RDDD,0","13,18,DDDD,0","11,18,DDDRDD,0","12,24,R,0","23,5,UURRDD,1","23,1,RRDL,1","24,5,U,1","14,24,RUR,2","16,24,RRRRRR,3","23,11,URULURUU,4","22,11,DRD,4","17,16,DRURDRURDRUULLLLLLDDDRR,0","25,6,DRURD,0","28,7,URDDLLDDDRUURR,0","33,8,RRRDDDD,2","35,9,LLLDDDD,2","33,12,UURR,2","37,9,RDLDRDLD,2","39,11,URDDDDDDDDDDDD,2","41,11,DDDDDDR,2","39,15,ULURU,2","42,12,DDDDRRDDDDRU,2","41,19,URRU,2","35,11,LDRDRDRD,2","38,18,URULU,2","39,23,UUUUU,2","48,22,DDLLUUUUU,2","47,19,DDDD,5","42,22,UUUR,2","41,23,UUU,2","45,21,LDD,5","43,21,U,2","43,22,D,5","45,22,D,5","35,14,DRDRD,2","34,14,ULDDD,2","35,18,UU,2","36,17,DDDDLLLDDD,2","37,18,DDD,2","38,19,DDDD,2","40,23,DLLLUULLLDD,2","34,15,DDLLLLUULD,2","26,8,DD,0","25,8,DDDDDD,4","24,11,DDDD,4","26,11,DD,4","28,13,URURDRUUU,0","34,18,LLLLD,2","33,20,RRULLLDD,2","31,19,DD,2","27,12,DDDDDDDDDDD,0","26,14,D,3","25,15,DRD,3","21,12,DRDRD,0","31,15,DRUULLLLDDDDDDDDDD,2","29,17,DDDRDLDRRD,3","32,22,D,2","29,24,URDRR,3","27,24,LUULD,3","23,18,UUR,3","18,20,DRURDRURDRDLLLLLLDRRRRRRD,3","15,19,RDLDDRURUURRURDRURDRDRUUURDRDLDRDLLD,0","24,23,D,3","24,25,RDLDRD,1","23,25,DDDR,1","25,29,DDDLLDDDDRRDDD,1","24,41,RULUUULDDDDDRRD,1","25,44,DDR,1","25,50,RRRR,1","26,51,RRRR,1","31,51,UUUURR,1","33,46,LURRDDD,1","34,49,LULD,1","29,10,R,0","7,11,DL,0","31,13,LL,2","19,14,R,0","3,19,DDRDLDR,0","11,22,D,0","36,24,LUR,2","42,23,DRRR,5","0,24,R,0","7,24,R,0","23,31,RULUR,1","25,35,LURUL,1","28,49,RRULLLLLURR,1","32,50,R,1","43,13,DDRRDDDRUU,2","32,7,LLDRR,0","23,46,UUURDDDDDDRRR,1"]},"12":{"sig":"81gsbf","w":38,"h":34,"left":20,"pal":["#4CC2B2","#2B9E8F","#1B756A","#FCD43C","#F2BE22"],"s":["2,1,RRRURRRDDDDRRRRD,0","2,2,LDDDDDDDDD,0","0,4,DDDDDDDD,0","2,3,DDDDDRRRRRRDD,0","7,7,LLLLUUUUURRDR,0","5,5,RULLDDRR,0","9,0,DDDRRRRRRR,0","2,11,UURRRRRDLLLLDDLLDD,0","0,13,DDRDLDR,0","6,2,URDDDDRRRRDDRR,0","7,6,RDRURD,0","12,6,RRRUURRUUU,0","11,1,RRRRULLLLLDDRRRRRRUURRRRR,0","18,1,DRURR,0","23,0,LDRRRDDDD,1","26,2,DRDDDDDD,1","26,4,DDLDRD,1","20,9,UUUUURRRRUU,1","22,3,RULLDLLDDDD,1","28,8,DDRRRRRR,1","32,11,RRRRDDLLLDR,1","36,14,LDDDDDDDDLL,1","33,21,RUUUUUU,1","37,14,DLDRD,1","36,19,UU,1","33,18,DDLDDDDLLL,1","24,10,UUUUU,1","25,8,DDDDDDDD,1","26,9,DDD,1","27,10,DDDDD,1","26,13,DDD,1","21,5,DRURDDLLDDD,1","27,16,DDDLLDDD,2","2,16,UUU,0","18,3,DDDDLLLDDD,0","4,11,DDDD,3","3,15,UU,3","23,8,LDD,1","23,9,D,1","12,16,URRRRRRUUUURRRRRR,4","5,11,RRD,3","9,10,UU,0","5,12,RDLD,3","19,17,UUUUURRRRR,4","10,8,DD,0","2,17,RDDRRRRRDDDLLLLLL,1","12,12,UUURDDDRRRRULLLUUULLLD,4","20,14,URRRDRU,4","7,13,RURDRUURD,4","8,17,ULLLURURDRURD,4","1,18,RDDRRRRDLLLL,1","1,19,LDRD,1","0,21,DDD,1","1,22,DDDDD,1","0,25,DDDR,1","24,15,DLULULDLD,4","26,18,ULDLDDDD,2","7,17,LLLDRRRRRRDDD,4","9,19,DDD,1","28,23,UURRRDDLULD,1","12,14,RRRRRULLLLLLDD,4","10,14,DDRD,4","21,17,URDRR,4","26,20,DDDD,2","27,20,DDDDDLDRD,2","0,29,RRRRDDRR,1","20,19,URDRUR,1","3,24,RDLDDRURDRURDRURDRUULLLLLUULLLDDDDDRRRRRRRRR,1","23,19,DLDRD,2","11,18,DDDRURD,1","26,27,LUUUULLD,2","19,18,DDD,1","17,17,LLLLURRRRRD,4","21,20,LD,1","21,21,DDDDDDDDDD,2","22,22,DDDDDDRRRRRDD,2","27,31,LDL,2","18,18,D,1","12,19,URRRRDDDD,1","14,20,UL,1","15,19,DDDDD,1","14,21,DDDD,1","17,18,D,1","13,26,UUUULLL,1","12,25,UULLLLLLDRRRRRDDD,1","2,31,LURRD,1","18,20,LDDDLD,1","18,21,D,1","25,29,RDLLULLDD,2","25,31,LDDL,2","23,30,DDL,2","20,22,LDDDDDD,2","18,23,DDDDDLLLDDD,2","20,23,DDDDDD,2","17,24,DDDLLULDDLLD,2","5,29,DRURDRURD,1","22,33,LUL,2","4,33,RRRULLLL,1","20,33,LLLUUULDD,2","11,29,DDD,2","10,29,DD,1","16,33,LLLLLLULULD,2","13,29,RDD,2","12,30,RDD,2","12,31,D,2","13,4,RDL,0","16,6,RU,1","16,8,RRRDLLLDRRRR,1","9,11,L,3","33,12,RR,1","9,16,DR,4","7,20,D,1","24,24,DLDRDL,2","16,25,D,2","12,26,D,1","19,29,LLL,2","20,30,LLDRR,2","15,32,L,2","19,32,L,2","9,33,L,2","30,7,LDDRURDRURDR,1"]},"13":{"sig":"r1xznt","w":40,"h":44,"left":29,"pal":["#2D9C4A","#56B856","#87D674","#1F7A38","#6E4422"],"s":["39,3,DDDLLL,0","36,2,RDRDL,0","35,2,ULLLDDDDLLLL,0","39,7,DDLUULD,0","34,2,LDD,0","27,3,URRRUR,1","34,4,URRDDRR,0","28,4,RRRUU,0","34,6,UL,2","36,7,DLD,0","37,9,LDDDDDDDDD,0","26,2,DDDLLLUULDDDDDL,1","35,4,DDDLD,0","32,7,URDDDLLLDDDLLL,2","34,9,DRDLDRD,0","37,14,UUUURDDDDDLDD,0","37,18,DDLLDD,3","33,10,DD,0","27,4,DDDDDL,1","24,10,RRRRUUUURRRDDR,2","31,11,UR,2","32,13,UU,0","30,16,URULURU,0","34,13,LD,0","32,14,DRD,0","36,21,DDDLLLD,3","30,20,RRRRUUUUUURDDDDDR,3","35,23,L,3","28,11,RUUURUL,0","27,11,LLDDLLLLLLU,0","24,6,LDDRURURDDLDL,1","21,4,DDDLLL,1","19,5,URDDLLLD,1","18,4,DLLLDDDDDDDDDL,1","14,7,DLDRDL,1","16,12,UUUUUU,1","12,9,DLDLD,1","9,12,DDDLL,1","6,15,DDDDD,1","5,17,DDDD,1","7,18,URUL,1","10,13,DDDDDLLDD,1","7,20,U,1","11,12,DDDD,1","12,11,DDDD,1","13,11,RDLD,1","13,14,DD,1","18,9,UL,1","17,9,D,1","28,14,UR,2","29,17,ULURU,0","17,11,D,1","19,11,RDRURDRRULULLLLLD,1","32,18,URDDLLLLLLLLLD,0","18,12,D,0","6,21,RRRRRRDDDD,1","7,22,LDRDLD,0","17,13,DDDDDD,0","32,16,LDDLLLULUUUULDDDLLLDDD,0","16,13,DDDD,1","8,22,DDDLDD,0","6,26,DDDDDDDDR,0","15,19,LLLLLLDRRRRRRDD,0","11,27,UUUUULL,0","16,19,ULULURUL,1","34,21,DLDLD,3","30,22,URRR,0","10,28,UUUUUL,0","9,24,DDLD,0","9,27,DDD,0","18,14,DDDDDDLLDD,0","19,16,UU,0","33,27,LLLUULDD,3","13,23,URUL,0","24,15,RULLDLULLD,2","7,33,UUUUURDDD,2","21,15,DDLLDD,0","32,28,LLLLLLLDDDDDD,3","29,20,LLLLDDDLLLDD,0","13,24,D,0","26,23,UURDDRUURDDDLLLLLDDD,0","23,24,DDLDRD,0","15,23,LD,0","29,30,LL,3","14,25,D,2","12,27,URDDDD,2","10,29,DDDD,2","9,31,DLD,2","9,33,D,2","11,28,RDLD,2","12,30,D,2","22,16,DDLD,0","22,19,DLD,2","11,31,D,2","20,18,DDDDLLLDDD,0","16,23,DDD,2","15,24,DDDLD,2","1,43,RUUURRRUUUUUR,4","4,36,DDDL,4","6,39,UUURRR,4","0,41,DRUUU,4","18,24,URDD,0","23,20,DRDLLLDDDDDD,0","22,28,DD,0","20,23,DDDDDDDD,0","21,29,D,0","19,29,UUULL,0","18,31,UUUULL,0","19,30,DD,0","8,34,DRR,2","10,34,RRRRRD,0","17,28,LDDDD,0","17,29,DD,0","15,28,DDDDLLLDRRRRDD,2","13,36,LLURRR,0","17,32,RDLD,0","14,36,RRRUR,0","24,28,DD,0","23,29,DDDD,0","24,31,DDD,3","20,32,RURD,3","19,33,DDRR,3","24,3,RDL,1","29,3,R,0","21,9,LUL,1","23,9,L,0","8,13,DL,1","9,17,U,1","14,18,LUL,0","24,18,UR,2","26,17,DR,0","12,18,L,0","19,20,DL,2","31,23,DL,3","28,25,LLL,0","31,25,RDL,3","35,25,LDL,3","27,26,LL,0","28,26,DLL,3","14,30,DL,0","3,37,DLD,4","8,37,L,4","4,41,L,4","26,33,URRULLUURRRRR,3","21,34,LURRDRDRR,3"]},"14":{"sig":"1pk9t8s","w":46,"h":47,"left":22,"pal":["#FCD43C","#F2BE22","#D49812","#F59E42"],"s":["19,5,RUUUUURRR,0","26,0,LLDLLLDDD,0","19,0,DDDDLLLL,0","18,0,DDDLLLLLLLDDDDDD,0","10,4,DDDDDDDDDDDDD,0","19,6,LLLLURRR,0","13,2,RRRRUL,0","8,8,URULUR,0","9,8,DDDLLLLDDDLLDDDD,0","12,4,DDDDDDLDDDRRRRRDDD,0","23,2,LD,0","6,10,RRULLLDLDDDLLDDDDLDD,0","2,18,DDDDRRRRRR,0","7,7,DLU,0","6,13,URRRDDDDDDRRR,0","7,18,UUUULDDDDDDDRR,0","14,4,LDDDDRRRRR,0","14,5,DDRRRR,0","10,20,LLLURUUUUUUL,0","1,20,LDRD,0","9,19,R,0","0,22,DDDRRRRR,0","0,26,RDRUR,0","14,10,LURRRRD,0","17,11,LULDLDR,0","1,23,DRRRRRR,0","2,23,RRRRRRRRRR,0","14,16,URULLLL,0","15,16,DDDD,0","16,17,DDD,0","11,17,RULURRDDD,0","14,17,DD,0","12,20,DDLLLURRUURRDDD,0","14,20,D,0","3,27,DDRR,0","2,29,ULDDRR,0","4,26,RRRRUURRR,0","4,28,URDRUR,0","6,29,RURURUR,1","14,22,DRUURDDRDDRDDDD,1","4,30,RRDLDR,1","4,31,LDDDRRR,1","4,32,DRRRDDDDDLDRRR,1","7,40,RDRURUR,1","13,26,URDDLDDDRUURDDRUUULUUULLLDDDD,1","9,25,RRDDDDDDRRRRRR,0","10,27,DDDDDDDDDDDRRR,1","19,27,DDRDDDDR,1","16,24,DDRDDDDRRD,1","18,31,DDDDDD,1","19,32,DDDDDRRD,1","5,35,R,1","5,37,RUL,1","10,41,DRDR,1","14,40,LULDLD,1","12,42,URRRRRDLLLLDDRUR,1","15,44,DRRRR,2","18,46,RRRRRR,2","16,44,URDRR,2","18,43,R,2","16,40,LUULD,1","20,39,LLLLUULLLLLUUUUURRRRRRDDDDDDRRR,1","19,40,LL,1","20,45,UURRR,2","19,41,LDRRUURRR,2","21,39,RRRRRUUURR,2","22,45,LURRDRRRR,2","25,46,RRRRRUUR,2","31,45,RRUUR,2","32,38,DDDDDD,2","28,37,LDDDDLLLLLLDRR,2","36,43,UUUUUUU,2","24,44,UURRRRRUUUU,2","28,45,RULLLLURRRRRU,2","31,37,DDDDDD,2","30,41,UUUULUUR,2","26,34,LLLLDDDDRRRUUURRR,2","39,41,LDLUURRRU,2","41,39,UUU,2","42,38,UUU,2","43,37,UUURRU,2","40,38,UUU,2","35,42,LLU,2","39,39,LLUUU,2","38,36,DDR,2","39,37,U,2","34,40,DR,2","35,40,UUU,2","33,40,UUU,2","34,37,DD,2","36,8,RRR,3","37,9,RRR,3","37,7,RRR,3","38,12,UUR,3","37,12,DR,3","41,9,RR,3","40,5,DR,3","41,12,LLU,3","44,9,UR,3","12,11,RDL,0","43,13,LURU,3","4,15,RDLDRDLDRDLLD,0","4,21,R,0","6,25,R,0","9,28,DLDRDLLDRRDLD,1","12,29,D,1","2,33,U,1","12,33,RRRRDLLLLDRRR,1","9,34,DLDRDLDR,1","20,34,RDLDR,1","4,36,U,1","23,35,RDLD,1","12,36,RRRR,1","30,36,RRRRR,2","28,41,UUU,2","24,40,RR,2","34,44,RU,2","21,30,DDRDRR,1","40,8,RURDR,3","41,10,LDRR,3"]},"15":{"sig":"1v03aru","w":47,"h":33,"left":23,"pal":["#2359A8","#3A7BD5","#5D9CE6","#A8CEF5"],"s":["44,13,DDDDDDRRDDDDDLLLLLL,0","43,15,DLULDL,0","41,13,RURDDLLLDLDD,0","45,15,DDDRU,0","45,25,LLLLLLLLLLLLLLLL,0","40,17,RRDDDDDLLLLL,0","37,11,RURDRRDLDLDLD,1","35,10,RR,1","31,12,DDDDRRRRRRUUUURR,1","34,9,RUURDD,1","26,5,RRRRRRRRRD,1","34,4,LLUULLL,1","24,0,LDRRRRRRR,1","32,8,RUURDD,1","30,4,RULLL,1","28,2,LLLLLLU,2","22,0,LLLDDDD,2","27,0,LL,2","43,17,DDDDDRRDLLLLL,0","30,6,RRD,1","28,15,UUUUURRRRRRDRRDDDD,1","33,9,LLL,1","27,3,LLLLDD,2","31,7,DLL,1","28,7,RR,1","27,6,RR,1","36,18,RRRRR,0","37,19,DRURDRURDDLLLLLL,0","29,4,LLLLLD,1","38,16,DL,0","36,17,LLLLDDDLLLLLL,1","32,12,DDDRUURDDRUUULLULLLLDDRDDDLLLLL,1","26,7,RDLLLLLLLLLLL,3","24,7,RUR,3","24,6,LDLULDLUL,3","28,8,DLLLLLLLLLLLLLUU,3","33,20,URURDRDLLDL,0","44,26,DLLLLLLLLL,0","43,26,LLLLLLLLLDDRRRRR,0","23,11,URRRR,3","43,28,LLLDLLLL,0","20,1,RDLDDRURDDLL,2","19,5,LLLL,2","39,23,DLULDLUUL,0","26,13,RULUR,1","39,30,LLLLULLLLLL,0","17,3,RD,2","17,4,LL,2","18,2,ULDLDLLDDD,2","13,5,DDD,2","14,7,DDLDRDLD,2","31,17,DDLUULDLUL,1","29,19,LLLLLLLLLLLLLLLLL,1","27,18,LL,1","26,17,LLDLULDL,1","27,14,DLLLDLLLLL,1","21,17,LDL,1","26,14,L,1","11,9,DDLLLLDRRRRRUUUUUU,2","20,15,RRRUUURRDLD,1","34,22,LL,0","19,17,LDLULDLUL,1","35,24,ULLLL,0","35,31,LLLLLLLLLLLLLLLL,0","34,24,LLLL,0","34,30,LLLLLL,0","33,32,LLLL,0","31,22,LDLDL,0","32,21,LL,0","22,12,DDL,1","29,21,DLDL,1","28,21,LLLLLL,1","27,22,LLLLLDDDDDLLL,1","25,20,LL,1","22,20,L,1","33,26,DDLLL,0","17,13,RRRRUUR,3","20,14,LL,1","19,15,LLLLL,1","17,14,LLL,1","18,16,LLL,1","14,16,LL,1","28,32,LLLLLLLLLL,0","27,24,LDDRURDRRRRDLLLLLLLLDDDL,1","22,10,LLLLLLLDDDLLLLLLDDDLLLL,3","14,18,LULDLDL,1","20,20,LL,1","21,21,DDDDLLLLLDDDDDLLL,1","20,21,DDDLLLUURRULLLLL,1","17,20,LLLLLLLLLLDDDDDDD,1","11,17,UURRULLLDDDLLLL,1","8,13,DDLLLUU,2","4,13,DDD,2","3,14,DD,2","2,15,DDLDRDLD,2","13,21,LDDRURDRURDDLLLLLLDDDDDLLL,1","21,26,LLLLDDD,1","6,19,ULULL,2","18,27,DDDDLLLL,1","17,32,LLL,1","3,18,RDDDD,2","3,19,DDD,2","2,20,DDD,2","5,19,DD,2","1,25,RURURDRRD,1","13,31,LDLUL,1","12,30,URUUURDDDRUUUULLLLDDDDDL,1","8,27,UUUUUURDDDDDDDL,1","5,27,RULULDDL,1","7,31,RRULL,1","16,6,L,2","19,7,LUL,3","16,7,R,3","16,12,U,2","20,11,LLL,3","24,11,R,3","20,12,LLL,1","29,14,D,1","9,18,LL,2","9,19,L,1","44,20,RDL,0","11,23,LURUL,1","5,22,RDL,1","19,23,L,1","26,23,LLL,1","25,26,LLURRULL,1","3,25,DLD,1","12,26,DD,1","22,28,LLL,1","23,28,DLDL,0","29,28,LLLL,0","21,29,LL,1","28,29,LLL,0","20,30,L,1","27,30,LL,0","7,28,LLLDRRD,1","0,20,DRDDD,2","5,12,RDDRU,2"]},"16":{"sig":"ekl8gn","w":34,"h":45,"left":17,"pal":["#F0DEC2","#DEC59E","#F29DA8","#C2A378","#E56674","#222129"],"s":["22,5,RRUUUUURRRD,0","23,1,DDDLLDDDDD,0","25,2,URDRD,0","26,3,LDRRD,0","20,6,DDDDD,0","28,2,DD,0","28,5,DDRD,1","25,5,RDRDDRDD,2","26,7,DDDDDLLDDD,2","27,9,DDDDDDD,1","28,11,DDD,1","23,8,RULULDD,2","23,11,URDRU,2","19,10,D,0","24,6,RDDDLLLDD,2","25,15,UURDDDDDLL,2","21,10,DDDDDDLLD,0","23,14,ULUR,2","22,14,DRDLD,2","20,12,LDRDL,1","20,15,L,1","25,17,ULDLD,1","22,18,LDDRURRDLD,1","24,21,D,1","25,19,DRDDDD,1","25,21,DDDDR,1","27,21,DDD,1","28,22,DDR,1","29,22,DRDDRDDD,1","32,26,DDDDD,3","33,30,DDLLLLDD,3","27,32,UUUUUUURR,3","29,27,DDDRUUUULLD,3","23,22,LLLLLLUUUULLLLDDDLLLLLDDD,1","31,29,DDLLLDDLLLLD,3","18,19,DDRRRR,1","24,23,DDL,1","25,27,RUL,3","23,23,DLULD,1","31,34,RULLDDD,3","26,28,DDDDLLLLLL,3","20,23,LLLDD,1","32,35,LDDLDL,3","29,39,LLLLDDDLL,3","23,43,LLLLLL,3","20,44,LLLL,3","28,38,LLLLL,3","20,24,LLDDDDLL,1","24,37,RRRRR,3","27,35,RRD,3","18,39,RRRRRRDD,3","21,40,RRD,3","28,36,LLLLLLL,3","23,37,LLLLLLLL,3","22,38,LLLL,3","25,28,DDDLLLLLL,3","14,20,URR,1","23,35,RRURRR,3","21,26,DDDDRUUURDDDRUUUULLULLDDDDDL,1","19,25,DDDDL,1","14,17,L,1","13,25,UUURRRUULDL,1","14,16,LL,0","14,15,LLUUU,0","13,12,DDRUUUL,0","12,11,UUUURULLLUUUUULL,0","11,3,DRDL,0","9,3,ULDL,0","9,10,UURDRUULLUUULLLLDDDD,2","4,6,DD,0","5,2,DRURU,0","7,0,RR,0","6,5,DDDDDD,0","5,9,DDDDD,0","7,6,U,0","7,7,DD,2","8,5,DDDDDLDD,2","6,12,DDDD,0","8,12,URDRUURDDDDDDDLL,2","22,42,ULLLLL,3","21,42,LLLL,3","20,40,LLL,3","7,16,UUURRRDDLULD,2","16,23,LLD,1","12,20,L,1","11,19,RUU,0","17,26,DLLLLL,1","16,26,UULDDLLLLL,1","23,33,DLLLL,3","22,35,LLDL,3","22,33,LL,3","14,43,ULDL,3","10,16,LLDLD,2","9,24,UURDDRUURDDDLLL,1","11,18,LDLDLLDLDLLDD,0","7,22,DDDD,1","8,25,D,1","18,30,DLLLLDL,1","14,38,RRRD,3","10,39,RRRRRRDD,3","15,41,ULDL,3","13,40,LLDD,3","17,29,DLLL,1","16,29,LUL,1","11,43,LUUULLD,3","14,29,L,1","3,23,DD,0","19,32,DLLL,3","18,36,LLLLLDDL,3","13,28,LLULL,1","18,34,DL,4","17,34,LL,4","16,35,L,4","18,32,LLLDL,4","6,23,DDDDDDD,1","11,32,RURU,1","5,23,DDDDD,0","4,25,DDDD,1","5,29,DDDDDD,1","8,27,LD,1","12,29,LLULLDLD,5","12,30,LDLLLLLD,5","5,39,RRRR,1","11,38,LLLL,3","14,35,LLDL,3","12,37,LLLLL,3","14,34,LLLDLDLLLLL,1","3,26,DDDD,1","4,36,L,1","1,27,DRUUU,0","2,32,RULUULDD,1","0,30,D,1","4,30,DDDLL,1","6,0,D,0","22,2,D,0","14,10,LUU,0","21,17,L,1","9,18,L,0","18,18,RRDLDR,1","28,28,DD,3","10,30,LU,5","2,34,LUUL,1","13,33,LLLULLL,1","10,34,LULLL,1","9,35,LULL,1","7,35,L,1","2,37,U,1","7,40,LL,1","28,40,LL,3","9,41,DL,3","12,41,D,3","27,41,L,3","2,35,RRUL,1","4,38,RRULLL,1","14,44,RURUL,3"]},"17":{"sig":"uqkskl","w":45,"h":33,"left":13,"pal":["#BA8456","#F0DEC2","#946138","#DEC59E","#222129","#C2A378","#E86A78","#6E4422"],"s":["6,5,RURDR,0","4,7,DRUURRR,0","9,6,RRRRRR,1","3,8,DRDLD,0","2,10,DDLDDR,0","5,12,ULDLDL,0","10,5,RRRRUUURRR,1","16,1,RRDDDDRRRR,1","9,7,LDDDDDDDDD,1","5,9,DRUUURD,0","4,13,RDDDDDLLLDD,0","7,9,DDLD,1","10,7,RRRRDLLLD,1","7,12,DLDRD,1","6,15,DDDD,1","3,14,RDDDLLL,0","1,15,RRDLLLDDDDD,0","7,16,DD,1","15,3,RRDDDDD,1","16,8,UUULUR,1","1,18,DDDRRR,0","15,8,U,1","9,10,UUR,1","9,11,DDDDD,1","21,1,LULD,1","10,9,D,1","12,9,RDLLDLD,2","21,0,RRRRDDD,1","22,1,RRDDD,1","14,9,RRRDDDRR,2","11,12,DLD,2","3,19,DR,0","4,19,RD,0","1,23,UR,0","0,22,DD,0","18,6,RRRR,1","19,4,RRRULLLURRRRDDD,1","13,12,ULDDDDDDDRR,2","11,14,DD,2","10,15,D,2","5,21,DLLDLD,2","15,11,LURRD,2","6,20,DRR,3","1,24,DLDRDR,2","1,28,RRUUUURRR,2","7,19,DRURDR,3","6,23,LL,2","19,7,L,1","2,29,RRRRRUUR,2","2,30,RRR,2","18,10,DRUULUR,2","17,23,UUULLLLLLUULLLURRR,2","12,19,RRRRRRDDDDRDD,3","13,13,DR,4","20,7,R,1","28,1,LLDR,1","20,8,RDLDRD,3","17,13,LLLURR,4","13,15,DDRRRRR,2","15,18,RR,2","18,18,RRRRRRRRRR,3","23,6,DDDDDDRRR,3","24,5,DDDRRRRRUUUU,3","5,27,RDLLUURRRR,2","16,15,LL,4","19,15,LLDLLL,2","15,14,RR,4","19,16,L,2","19,17,RUUR,3","25,4,DRURUR,3","9,21,RRRRDD,3","28,2,RDRDR,3","31,3,RDDDDDDR,3","19,13,LDR,2","33,4,DDDDRRRDDDD,3","6,22,RRRRRRDDDDDD,2","12,29,RURDR,3","7,23,RRRRDDD,3","22,7,DDDDDDRRR,3","14,30,R,3","20,11,DDDRRR,3","9,26,ULLURRRDD,3","24,11,RRRDDRUUULLLLURRRRRDD,3","31,5,LDDDD,3","31,6,DDDDLDRRRRUURD,3","14,21,RRD,3","21,16,DRR,3","22,15,DRUR,3","24,14,RR,3","13,24,DDDRUUUUURDDDDDDRRR,3","16,23,DDDDRR,3","35,11,DDDRURUUUU,3","15,31,RUUR,3","19,19,RRD,3","34,5,DDRR,3","20,20,LDR,4","19,22,RD,4","25,15,RR,3","18,29,D,5","17,30,DRR,5","18,32,RR,5","24,17,URDRUR,3","27,17,RRRRR,3","20,31,RRR,6","21,32,RR,6","35,6,RULUR,3","37,4,DDDDRR,2","38,5,DDRRDD,2","41,8,DDLLULD,2","42,10,DDRDDDDRD,7","22,19,RRD,4","24,21,LULDDRRRRRD,5","43,22,UUUUULLUUUUUU,7","44,18,DDDDD,7","17,24,RDLDRR,3","19,30,RRRR,5","40,11,DLD,7","40,13,DDD,7","19,29,RRR,6","19,27,DR,6","20,24,RRR,3","21,25,LDD,6","27,14,RRUURDDRUURDDDLLLLDRRRRRUUUURD,4","34,14,D,3","39,11,LD,2","38,13,DDDDD,5","39,14,DD,7","37,14,DDDDDRDDLLDD,5","21,28,RR,6","23,29,RUR,6","28,20,ULDLULDDRR,3","22,26,LD,6","22,27,R,6","22,25,RR,6","23,26,RDR,6","25,29,DDLDRRUUUUURRDDD,6","27,28,DDDRRUR,5","33,22,UURRRR,5","42,18,DD,7","26,23,LLDRRRRRRRRR,5","40,17,LDD,7","40,18,DDLD,7","40,21,D,7","40,24,URU,7","41,24,DLDRDR,7","43,27,DLLD,7","42,29,DLLLUUUUUUUULD,7","37,22,D,5","26,25,RRRRRRDDD,5","25,25,DRRRRRRDD,5","34,21,RDLD,5","35,23,DD,5","34,24,D,5","38,24,LDDDD,7","38,25,DDD,7","36,24,D,5","12,3,RDLL,1","26,6,LDRRRULURU,3","33,10,L,3","21,12,D,3","42,16,UUU,7","35,15,RDLLDRRDLLLLD,5","29,18,RR,3","29,19,R,3","31,19,DRDLLLLDRRRRD,5","33,19,RRR,5","29,20,R,5","21,21,DDRR,4","28,23,RRR,5","2,25,D,2","6,25,LL,2","33,25,DRR,5","36,26,DD,7","10,27,RD,3","29,27,RDLDRRR,5","33,28,UR,5","40,27,DD,7","44,24,LDRDLLUUUUULUUU,7"]},"18":{"sig":"1u3so07","w":44,"h":42,"left":21,"pal":["#6E4422","#BA8456","#946138","#F7EBD6","#222129","#DEC59E","#C2A378","#F2A326"],"s":["36,4,UUURRUL,0","35,9,ULURURU,0","35,1,DDDLLLLLDD,0","31,3,RRRUL,0","33,8,UURUR,0","29,4,DLL,0","33,5,LD,0","37,2,DD,0","26,5,LLLLLL,1","23,4,LLL,1","24,8,UURRR,1","31,7,UU,0","22,9,URULUR,1","17,6,URRDRR,1","18,8,UU,1","28,8,UURDDR,2","25,8,URD,2","28,9,RDLDRDR,3","32,10,LULDDRRDDDDDDR,2","31,12,DDDDLDDDR,3","27,7,D,2","31,17,DR,3","25,17,UUUUUUUURR,3","27,11,ULD,3","28,12,LDD,4","29,14,UL,4","30,13,DDLD,3","33,18,RURD,2","38,18,LULD,0","41,19,DDD,0","39,18,DLDRD,0","42,21,DDDDDDDDDD,0","41,23,DDDDDLLLL,0","43,23,DDDDDD,0","28,16,UU,4","39,22,DDDDDLLLDDDD,0","43,30,DDL,0","37,23,UURDDDLL,0","23,9,RDDDDLLDD,1","35,22,LDDDDRRRRULLLUURUUURULLDDLLDDDDDDRRDLLL,0","33,20,RULLDDLLLD,2","31,20,L,2","19,8,URDRU,1","40,32,LDR,0","26,12,DDD,3","21,9,LL,1","27,15,D,4","37,29,DDRUURDDRUURDDD,0","27,18,RRULLLDDRRRDLLL,3","23,12,UULLL,3","13,8,RRRRU,1","21,11,RDL,1","19,10,DRD,3","8,9,URULULU,0","14,4,DDLLDLLD,0","7,4,LUUUULD,0","10,5,RDLLULU,0","12,5,RULLLLULLU,0","24,14,LD,3","24,15,DDDRD,3","21,13,LDRDL,3","29,23,RURRDLDRDL,2","16,6,D,1","18,9,LLLLLDDDLLLDDD,3","18,14,UUUULDDLUULDDLUU,3","19,12,DDDDDDLLLLDDL,3","28,21,DD,2","14,7,RU,1","23,16,D,3","27,21,D,2","32,26,DLL,0","30,26,R,0","22,16,DD,2","23,18,DRDD,2","25,20,D,2","26,21,D,2","21,16,DD,2","20,16,D,3","9,13,DDDDL,1","27,23,LLLLLLDDDDLL,5","23,22,RR,5","35,30,ULDLLLDD,0","33,29,LL,0","32,31,RDLDLL,0","31,34,LLDDLL,0","29,33,UL,6","28,37,LL,0","27,38,LLDDDR,7","30,40,UULLDLLD,7","29,39,D,7","27,41,URDRR,7","25,33,RRRDD,6","24,34,RRRD,6","26,36,ULLL,6","25,37,ULLLLLLLL,6","24,37,LLLLLL,6","18,15,DDLLLLDDLL,3","24,38,LDLULDL,0","19,38,R,0","31,28,LDL,0","21,22,R,7","23,26,DRURDRURDRUUURRDLDDDLLLLL,5","24,24,RRRDLLLLULDDDDDL,5","21,28,LDLUL,5","30,30,DLUL,6","28,31,LLLLLLL,6","27,32,LL,6","12,14,DDDDRUUUURDDRUURDDRUUULLLLLLDDDDD,3","10,16,D,3","21,21,RURD,2","22,19,LDLDLL,7","20,22,DDDDLLLLL,5","18,27,L,5","19,22,LDRDL,5","19,25,LLULDL,5","28,29,LDLLLLL,6","21,30,LLLULL,5","17,28,LL,5","16,27,LLDDRDDDLUULD,5","18,38,DDDLLLL,7","13,41,UURDRURDRUULLL,7","17,37,LUL,0","14,36,UULL,2","17,30,LDDRURDRURDRRRRDLLLLLL,5","16,23,R,5","17,21,DLLLLL,2","20,18,DLDLLLDLLLULLDDDD,2","11,19,LULDL,1","23,34,LDLLLLLLLUUL,6","10,20,LLLDD,1","14,24,RULLLDRDL,2","8,26,UURRUUULDLU,1","7,17,DDLLL,0","8,15,DLULDDDLL,1","14,25,DLLLULLDDL,5","4,16,RDLLDDDDDDLL,0","2,22,ULD,0","0,23,DDDDDD,0","6,20,LLDDDD,0","13,33,ULLL,2","12,33,L,2","5,21,RDLD,0","11,27,LDDDRUURURDDLDDLL,2","9,23,LLLDD,2","5,24,DDD,0","7,24,DD,0","6,26,DDDDDDDL,0","7,27,D,0","3,24,LLDDDDD,0","4,25,LLDD,0","2,28,DDL,0","0,30,D,0","7,32,UURUURD,0","1,33,UL,0","12,3,LLULLUL,0","16,5,L,0","11,11,RU,3","33,12,DDDD,3","34,16,RULUU,2","2,19,D,0","18,19,LL,3","4,29,DD,0","26,29,LLL,6","17,33,L,5","21,34,LLLL,6","37,15,LDRRDRRDDDDDDDDDD,0","41,33,RDLLLLUULL,0","5,34,LLLUURDRURUUUULUULDDDDDLL,0"]},"19":{"sig":"pwaffy","w":54,"h":45,"left":18,"pal":["#5EC2E6","#5D9CE6","#222129","#3A7BD5","#B6D5F5","#2359A8"],"s":["17,6,LURRRRUUUULLLLLLD,0","21,1,DDDDDDDDDDDDDD,0","20,12,UUUUUULL,0","15,0,RR,0","17,2,RRDDLLL,0","18,3,L,0","15,2,RDLL,0","13,2,DDRRDD,0","26,5,RRRUUUULDDLLLLLLD,0","28,6,LLLUURRR,0","22,5,DDDDDDDDDDD,0","27,0,DDLULDLU,0","13,5,RD,0","24,5,UL,0","20,14,DLULDL,1","16,15,LDRRDLDR,1","14,16,ULDDRRDDDDLL,1","23,8,DDDDDRDDD,0","12,16,DDRRDDLLLLLDDDD,1","8,20,DLUL,1","6,21,LULDLD,1","2,22,DDLDDLD,1","9,19,RUUURDDDRR,1","5,19,RRRU,1","23,16,UU,0","10,25,LLUUULLLL,1","1,27,DLDR,1","3,23,RRRRDDD,1","3,24,RRRDLLLLDDD,1","3,26,DDDDDLL,1","4,26,DDDD,1","6,27,UL,1","5,27,DD,1","11,22,LURRDDLLDR,1","9,27,UL,2","19,18,URULLDDDLLDD,3","6,28,DRUURD,1","14,22,LD,1","9,28,DRURDDLLLLLLDLD,2","3,32,D,3","2,33,LDDRRR,3","2,34,RRRRRRRRRRR,3","9,33,LLLLL,3","2,36,R,3","5,32,RRRRRRRRRRRRRR,3","11,25,RUR,3","10,33,RRRRDRRRRRR,3","11,26,LDR,2","25,27,LLLLLDDDDDDLLLLL,3","14,26,LLDDDDDLLLLLL,3","20,18,DDDRR,3","19,25,LLLLLL,3","3,37,RRRRR,4","4,36,RRRRRRRR,4","5,35,RRRRRRRRDDD,4","4,40,RRUULLL,4","5,39,LLD,4","2,38,DDDRRRRRRRRRRR,4","8,43,LLLLLUR,4","20,22,LULURU,3","5,42,RRRRR,4","5,44,RRRRRRRRRRRR,4","9,43,RRURRRUUUUUURRR,4","26,43,LLLLLLLLLLLLLL,4","18,44,RRRRRRRRR,4","14,35,RRRRRRRRRRRR,4","14,24,RRR,3","15,23,L,3","17,23,LUL,3","17,20,DDRDDRRRRR,3","19,23,RRURDR,3","21,16,DDDDRRDDRRRRUUURRR,0","14,27,LDDDDRUUURDDDRUURDDRUUULLULUR,3","25,14,R,3","26,16,LURRU,3","26,18,LLLLDRRRRDDLULD,3","22,17,RRRRRRRRRR,3","27,16,RRRRRRD,3","27,18,RRRRRRRRRRR,3","32,15,LLLL,3","34,16,DRR,3","19,31,UUUULLURR,3","15,42,RRRR,4","15,41,RRRRRDRR,4","17,40,LULD,4","20,25,DRRRRRR,3","22,25,L,3","29,25,LLLLLL,3","24,23,DRUR,3","26,24,R,3","27,23,RRRRRRUURRRR,3","28,24,RR,3","29,20,L,3","34,36,LLDDLLLLLLLLLLLLLLLDRRR,5","21,40,LLL,4","21,41,RRRRRRRRRRR,4","23,42,RRRRRRRRR,4","31,43,LLLL,4","28,44,R,4","32,43,RUUUUUURRRRRUURRRRRDLLLLD,5","22,28,L,3","21,29,RDLDR,3","31,19,R,3","31,21,RDLLLLURRURR,3","33,19,DR,3","34,19,RDRURDR,3","38,19,RR,3","23,28,RRRURR,3","27,26,RRDRUUR,3","23,29,DR,3","24,29,RRRR,3","27,28,RRRRUURRRRRR,3","31,24,RRRRRR,3","32,25,RRR,3","36,25,RRRUUURRRR,3","38,24,UUURRRR,3","39,20,RR,3","21,32,RRRRRR,3","23,31,RRURRRRRUR,3","26,31,R,3","21,33,DRR,3","22,33,RRRDRRRUUUR,3","32,27,RRRRR,3","32,28,R,3","32,29,RRUR,3","31,30,RR,3","30,31,RR,3","31,32,LLD,3","43,26,LLUULURR,5","43,23,DLDR,5","36,28,RRRRRRRRRUU,5","34,30,RRRRRRRRRRR,5","35,29,RRRRRRR,5","33,31,RRRR,5","43,29,RR,5","34,42,UUUURRR,5","35,42,UUURRRRR,5","36,40,DRURR,5","38,38,RRR,5","40,37,RR,5","32,32,R,5","30,33,RRR,5","36,36,LULLLLLLURRRRRR,5","40,25,DLLDRRRRRRUU,5","35,32,LDRRURRRRRR,5","38,31,RRRRR,5","52,24,UUULUURRUU,5","50,20,DDDDDDDD,5","51,22,DDDDDDDDDD,5","49,21,DDD,5","48,22,DDDDRDDDD,5","50,29,DDDLLLLD,5","49,31,LUULDLU,5","37,36,ULUR,5","37,33,RRRRRRURRD,5","38,34,R,5","40,34,RRRR,5","46,27,DRRULULU,5","45,34,DRDR,5","46,34,RRRRURD,5","47,35,RRRRDDD,5","52,34,DDDD,5","51,39,R,5","50,36,D,5","48,37,URD,5","8,17,RD,1","35,22,RRDLLLU,3","44,24,RRRU,5","44,31,RRR,5","27,33,L,3","47,33,RR,5","25,37,RRRRRRULLLLUR,4","18,36,RRRRRRRR,4","9,37,RRRDLLLLLDRRR,4","15,37,RRRRRRRRR,4","16,38,L,4","49,38,R,5","11,39,RRDLLLLLL,4","21,39,RRRRRRRRRRR,4","53,40,U,5","32,40,LLLLLLLLLL,4","2,29,DLLDDRR,1","25,0,R,0"]},"20":{"sig":"1rptdhb","w":48,"h":42,"left":19,"pal":["#F59E42","#FCD43C","#2B2830","#A978D6","#E87E26","#8352B5","#C65E14","#5F348C"],"s":["3,18,RRUUULLLLUUUUR,0","2,10,RURURUR,0","15,10,LLLLLLLLLLL,0","0,13,DDDRRRRDLLL,0","2,14,RULURUR,0","4,12,DDRUUURRRRRRRDR,0","8,9,LULDL,0","0,19,RURDDLDRRUUR,0","9,9,RRRRRRRRRRRDD,0","19,8,LLLLLLLLLLL,0","2,22,RRUURRRRRR,0","8,7,LURR,0","16,6,LLLDRRRRR,0","13,11,RRRURRRDDDD,0","5,19,RRRRRRRR,0","3,23,RRRDD,0","9,7,RRRU,0","10,6,RUR,0","0,17,D,0","7,15,LUURRRRRRRRRRR,0","6,16,R,1","6,17,DR,0","7,17,RRR,1","8,18,RRR,1","10,21,LLLLLDRRRRRRUURRR,0","13,15,ULLLLLDDR,1","12,15,LLL,1","10,16,RDR,1","12,18,RRDRR,0","12,16,R,1","13,17,RRRRR,0","15,18,RR,0","14,12,RRRURDDDLLLLDDRRRR,0","18,15,LLL,0","7,23,DRURR,0","22,13,LDRRUULLUU,2","20,12,DDDLD,0","22,8,LDR,2","19,3,LDRRDDDRR,2","17,3,URUL,2","17,0,LD,2","8,25,L,3","9,24,R,3","22,10,DRRRULLUUR,2","13,21,LDRRRR,4","7,26,LD,3","10,25,L,5","14,21,RURDRD,4","24,9,RUURRUUURRUUUR,2","30,0,RD,2","30,3,U,2","28,5,D,2","14,26,LLLLLL,5","26,8,D,2","26,10,DDDDDDDDDDDDD,2","20,16,DD,4","19,17,DLDLDRD,4","21,15,DDDDDDDDDDDDD,2","7,27,RRRRDDDDLLL,5","24,12,RDLDRD,2","6,30,RRRRUULLLL,5","9,29,LLL,5","5,28,DD,3","4,30,DDRRRRRDDD,5","4,33,RRRRDD,5","11,23,DDRRRRDDD,3","17,23,LLLLLDRRRRDDDD,4","22,15,RRDDDDDDDDDDD,2","25,16,DDDDDDDDRDDDDD,2","27,10,U,0","23,16,LDDDDDD,2","25,25,DDDD,2","23,17,DDDDDDDDDDDD,2","22,23,DDDD,2","30,13,ULULDLU,4","28,10,RRRRRRR,4","28,9,URUR,0","29,9,RURDRUR,4","30,11,RDRUR,4","33,9,RRRRRRDD,4","20,19,LDDDLD,4","31,7,RRRRRRRR,4","34,8,RRRRR,4","20,20,D,4","31,6,R,0","33,6,RRRRRRRDDDDD,4","22,28,DDDRRRR,2","14,28,ULL,5","6,35,RULLDDRR,5","6,37,RRRRRRRRR,5","8,36,RRRRRRRRR,5","7,38,RRRRDDR,5","12,30,UURDDDDRRRR,5","24,27,DDDRR,2","11,32,LDDDRR,5","30,18,LLLUUUUURR,4","28,14,DRURDR,4","14,29,DDRUURDDRUUUUUUURDDDDDDD,5","19,25,DRD,5","19,27,DDDD,5","20,28,DDDDDD,5","21,29,DDDRR,2","31,13,DR,4","32,13,RUR,4","28,16,DRRRRRRDD,4","29,16,R,4","31,16,RR,4","32,15,R,4","27,19,DDR,4","28,22,RRRR,4","12,31,DDLDRRDR,5","19,33,ULDLLLLL,5","14,34,RDR,5","16,34,RDR,5","18,34,RDR,5","36,10,RRDLLLD,4","14,39,LULD,5","36,12,RRD,1","20,36,LLDDLLLL,5","13,40,DRURR,5","17,39,LL,5","30,19,LLDRR,4","29,21,RRUUURRDDD,4","41,7,RDDDDDDDDDDD,4","43,8,DDDDDRRRRD,4","41,13,UUUUU,4","44,9,DDDR,4","34,13,RRRD,4","46,15,LLDDLUUURRR,4","47,15,DLDRD,6","47,19,LLLLDDD,6","35,15,UR,1","33,14,RDDRD,4","39,15,UUUR,4","38,14,DD,1","36,15,RDD,1","36,18,UU,1","35,18,DDDDRRD,4","34,20,D,4","40,13,DDD,1","39,16,DD,1","41,14,DD,1","21,33,DDDDDRRRRR,2","25,39,LLL,2","38,17,D,1","22,33,RDLDR,2","27,26,DDDDD,5","24,32,RR,2","24,33,RR,2","28,26,URRRRRRUURR,5","29,26,RRDLLLDDD,5","22,36,DRRRR,2","37,20,RULLDDRRD,4","23,36,R,2","30,28,LD,5","45,22,URULLDD,6","44,23,LD,6","33,26,LD,5","40,17,RDD,1","42,19,D,6","28,31,RUR,7","40,18,DLD,4","26,34,LLD,2","40,29,LLLLLLLLLL,7","26,35,LDR,2","31,30,RRRRRDDDD,7","35,28,LULDLL,7","27,32,RRD,7","27,33,RD,7","27,34,DRD,7","27,36,DRRRRRRDDD,7","28,38,RRRRD,7","34,26,RDR,7","36,28,RR,7","33,41,RUR,7","39,21,DDDLLLLDRRRRR,4","36,26,RDRURDDR,7","40,24,UUUURDDDDD,6","42,21,DDD,6","29,34,DDRRR,7","31,35,LUUUURRRR,7","34,35,UUULLLDDRDRDR,7","35,31,DDDDDRRRRRR,7","36,35,RRRRUUUR,7","37,30,R,7","43,33,LLDRDD,7","37,31,DDDRRUULURR,7","39,30,RRRRDD,7","37,37,LLLDD,7","37,38,LLD,7","38,40,LLUR,7","19,6,U,2","45,10,DRD,4","7,12,L,0","11,12,LLL,1","45,17,DR,6","32,19,DD,4","33,22,R,4","29,23,R,4","33,24,LLURR,5","4,24,R,0","29,24,R,5","41,26,LDRDRDL,7","7,31,LL,5","41,31,RD,7","32,33,RD,7","16,37,R,5","8,39,RRDL,5","29,39,RRDR,7","40,38,LDLUURRR,7","35,5,R,4"]},"21":{"sig":"1d50ucp","w":48,"h":64,"left":20,"pal":["#FCD43C","#F2BE22","#946138","#BA8456","#D49812","#2D9C4A","#45B259"],"s":["35,3,DLDRD,0","33,4,DDRDDDDDL,0","33,7,DDDLLLLLLLL,0","44,11,LDLD,1","36,20,UUUUUUUURRRRRD,1","42,14,LLULLLDDDDDD,1","32,5,DLDRDL,0","41,15,LDLD,1","37,23,UUURUUUUUURD,1","32,11,LLLLLLL,0","33,12,RDDRDDDDDDD,1","32,9,LLLLLLUUULLLLDDDDDLL,0","26,5,LLLLL,0","18,10,RRRUUUU,0","3,11,RDRD,0","36,32,UUUUUUUUUUU,1","33,13,DDRDDD,1","11,16,UUUULLLLLD,0","24,1,DDR,0","5,14,RRURRRD,0","6,15,RRRRDDDD,0","7,16,RDRD,0","9,19,DDLLLLDD,0","4,24,ULURU,0","2,23,DR,0","12,3,DDRRRDDDDDD,0","16,6,DRDLD,0","12,6,RRDDLDDDD,0","14,9,DDDDLLD,0","18,7,DDLDDDD,0","16,10,DD,0","15,12,DDDLLLDDDDDD,0","16,13,D,0","11,26,UUUUUUUUU,0","10,20,DDLD,0","10,23,DDDDDD,0","32,12,LD,0","32,14,U,1","39,20,RDRDLD,1","44,22,LULD,1","45,24,LLLDLUURRR,1","39,26,UUUULUR,1","25,7,LLDDDD,0","38,23,DDD,1","37,24,DDDRDDDDDDLL,1","39,28,DDRD,1","39,31,DD,1","29,12,RD,0","24,8,RDLDD,0","34,19,DDDLLLLLUULLDD,2","28,21,DDDDDDDDDDDDL,2","7,24,URULL,0","6,23,DD,0","5,24,D,0","18,12,URD,0","28,12,LLLLLLLDDDRRRRDD,0","24,19,UUULLLLUUUU,3","30,15,LDDRURDRRULULULLULLLLDRRDDLD,2","14,16,LDD,0","19,14,ULDLDL,3","26,21,UUURRRRRRRDLDRDLLUULDD,2","8,24,RDLLDRRDDDD,0","8,28,DDLD,0","6,31,DDDL,0","5,32,DLD,0","18,15,RDDDDDDLLLDDD,3","14,17,D,3","35,22,DLLLLLLDDDD,1","13,19,D,3","35,24,DDDDLD,1","35,29,DDDD,1","16,20,UUURDDDRUUUULLLDDDDD,3","14,19,DDLD,3","31,26,UURRRDDD,2","30,24,DDDRRRDD,2","14,22,RDLD,3","15,24,DDLLD,3","23,17,DD,3","40,32,DD,1","43,33,DLUULDD,4","34,32,ULUR,1","23,20,LUUULL,3","20,18,RDD,3","20,19,DD,3","23,25,RUUURR,2","11,27,DDR,0","32,28,LLLDDDD,2","25,18,DDDLLDDD,3","14,25,LUULDDDDD,3","17,22,DDD,3","32,29,D,2","25,29,UUUUUURR,2","8,33,ULD,1","7,34,RRUURRRRRRRD,1","10,33,RRRRRDDDDLLDDDDD,1","12,40,DDD,1","27,32,UUUUUUUULDDDDDDDDDD,2","18,24,UU,3","32,31,DD,1","33,32,DDDDD,1","34,33,DDDD,1","30,32,URULUR,2","31,32,DDDD,1","32,34,DDDD,1","22,21,DDDDDRRDDDDDD,2","25,30,DDDLD,2","19,23,UR,3","18,26,U,2","16,25,DRDRD,3","19,24,DDDDDDDDD,2","20,23,DDDDDDDDDD,2","21,21,DDD,3","21,25,DDRRD,2","17,28,LLLDRRRDDD,2","18,29,DDD,2","34,38,DDRDLDRD,4","33,38,DDD,1","31,40,RD,4","30,33,LDDDDD,1","30,34,DDD,1","30,39,URDR,4","23,29,DDDDD,2","22,28,LDDDDDD,2","22,29,DDDDD,2","28,37,LURULUR,1","24,41,UUURRR,1","16,34,DDDDD,1","15,41,LURR,1","17,33,RDDDDD,1","17,34,DDDDD,1","26,35,DDLLLLLLDRRDDDDD,1","23,38,DDD,1","21,35,RRRRDLLLLLUULDDD,1","21,39,D,1","21,41,DDDRDLDR,5","5,50,DRDRDRDR,6","12,52,LLUUUULDLLLD,6","9,50,LLDRRDDRR,6","14,48,DLULDD,6","25,39,RDLDDD,1","26,41,DDDDDDLLDDDDDD,5","13,52,DDDRUUURDDDRUUUULLLURRRRDDD,6","18,51,DRD,6","18,53,DDDLLLLL,6","12,56,UL,6","19,56,UUR,6","24,45,DRUULUULDDDD,1","25,48,RDDDDDD,5","25,49,DDDD,5","22,58,LUUUURRRR,5","26,62,LLLLLUUUR,5","26,61,LLLLURRR,5","25,63,LLL,5","22,57,UURDDDDRR,5","25,58,LUR,5","26,60,UUUULLUR,5","43,46,LLLDD,5","39,49,RDLLLLLLDD,5","39,51,LLLLD,5","33,48,URDRURDRUURDDDLLLLLDDDDRRRUR,5","31,47,D,5","30,47,DDDDDD,5","31,49,DDDD,5","29,48,DDDD,5","28,49,DDD,5","30,54,R,5","22,3,D,0","14,4,L,0","29,7,RDLLL,0","19,9,RUL,0","22,13,RRDLL,3","9,14,L,0","14,14,L,0","28,14,DD,3","27,17,R,2","29,19,LL,2","7,20,R,0","0,23,R,0","32,25,RDL,2","16,27,L,2","37,28,DDDD,1","13,29,DRDR,1","11,30,RDR,1","15,30,RD,2","9,31,L,0","10,31,R,1","13,34,RDLDR,1","14,38,RDL,1","42,45,LULLLLL,5","35,45,LL,5","21,47,RRDLLDRRDLLDR,5","41,49,URUL,5","16,49,L,6","23,51,DLLDRR,5","12,53,DLLD,6","28,53,R,5","17,54,D,6","32,54,UUUUUUUURRRRURRRDDD,5","24,0,LDDDDRR,0","4,49,RURURDRURRRDDDDR,6","45,22,DRR,1","40,24,DD,1"]},"22":{"sig":"1oye6li","w":32,"h":63,"left":19,"pal":["#C65E14","#E87E26","#3B2616","#F59E42","#6E4422","#4A2E17"],"s":["26,58,LLLLUUURRU,0","25,59,LLLLUUULLLLL,0","25,55,UUUUUURR,0","23,57,URRRRRU,0","26,57,LL,0","23,60,LLLUUULL,0","28,54,RUUUUUUUUU,0","30,53,UUURU,0","21,61,LLUL,0","26,53,DDRUURU,0","19,58,DLUL,0","24,53,UUUUUUUU,0","17,57,LDLUU,0","18,61,LLLLLLLLUU,0","30,49,UUUU,0","31,48,UUUUL,0","17,62,LL,0","27,52,LUURDRU,0","21,55,LURRRU,0","28,49,ULLLU,0","19,55,LURURUL,0","11,60,URDRU,0","14,60,RRRULLLUU,0","9,60,LURURU,0","9,57,LDLLLUU,0","4,57,UUUURRRRRRUU,0","3,56,UU,0","2,54,UUUULLUU,1","3,53,UUU,1","1,52,U,1","22,53,LUU,0","28,47,UUUUUU,0","29,44,UUUULLLUUU,0","23,52,LURUUUUUUUU,0","4,52,URULU,1","5,52,RU,0","1,49,RRUUUUU,1","11,58,U,0","1,48,RUUUU,1","1,47,LUUUU,1","26,47,RUUUUUULLL,0","12,58,RULU,0","1,46,UUUUU,1","30,42,DRUULUULLLUU,0","7,52,U,0","6,56,DRURRULLLLURRRRRDDRUUU,0","18,53,U,0","17,55,UUUU,0","22,50,UU,2","21,50,U,2","16,55,U,0","14,56,LUUUUU,0","12,55,UUU,0","11,52,U,0","15,55,LURURU,0","14,53,URU,0","6,50,RUUUUUUU,1","4,48,URDDRUUULLUUUUUU,1","9,51,DLU,0","22,47,UU,0","21,48,LDLU,2","18,51,RRULLU,0","2,43,RULURU,1","17,50,UU,2","21,47,UUUUUU,0","22,44,UUUUUU,0","26,46,LURUUULLLUU,0","5,45,RU,1","5,44,UUU,1","6,43,URU,1","6,41,ULU,1","28,38,RULUL,0","20,47,UU,0","19,47,UUUU,0","20,44,UU,0","16,51,ULLLLLUU,0","10,50,LURU,2","8,50,UUUUUU,0","2,40,LURU,1","24,40,RUUUURU,0","16,49,U,2","18,48,ULURU,2","13,48,RRDLLLU,2","2,37,RRRRRRRRUU,1","16,47,UUUU,0","17,45,UUURRURU,0","21,40,U,0","27,34,DRUU,0","23,39,RUU,0","23,38,U,0","20,39,URURU,1","12,46,LLDLUURRRRUU,0","9,44,RRRUUU,1","11,47,RRRRUUU,0","25,35,LDLULU,1","13,46,RU,0","14,44,UUU,1","13,42,UU,1","15,43,UURRRU,1","8,43,RRRU,1","26,34,LURULU,1","27,33,UUU,1","28,32,UUULL,1","26,31,ULLLLLLLL,1","8,42,RRURU,1","10,38,LLDDDRUURRU,1","3,36,RRRUU,1","19,34,URURDRURDDRUUULLL,2","5,35,UUUU,1","19,40,ULLDLLLUUUU,1","4,35,LUUUU,1","4,34,UUUU,1","20,37,LLLLLUUUUUU,2","25,29,LURUL,1","7,36,UUUUUUU,1","6,33,UUUUUUL,1","8,36,RU,1","8,35,UUU,1","26,28,RULUULLLL,1","25,26,LL,1","25,24,LLL,1","24,23,LLLL,1","20,36,LLLLUUUUU,2","17,35,UUU,2","23,22,LLLLL,1","21,36,UULDLLUUUULU,1","13,39,LUUUUU,2","11,37,UUUUURRU,2","13,38,UUURUU,2","14,32,UU,2","21,21,LLULL,1","18,21,LDLU,1","10,34,LURU,1","9,32,UUUU,1","8,31,UUU,1","7,28,URU,1","4,27,DRDL,3","10,31,U,1","13,30,LDLU,1","10,29,U,1","19,29,RRUUUUULLLL,1","19,23,LLLLUUU,1","20,28,UUULL,1","9,27,UUU,1","7,26,LLURRU,1","18,29,LLLLLLLUU,1","10,27,UUUU,1","7,23,RRURRU,3","15,27,URDRRRDLLLLLUU,1","12,28,RU,1","12,27,U,1","11,26,URU,1","19,26,LLULLLUUU,1","11,24,URU,1","13,26,UUUUU,1","14,21,U,1","12,21,U,3","18,19,LLLLLUU,4","18,18,LLLLUUUU,4","13,16,UUU,4","18,17,LLLUUUU,4","14,13,UUUUU,4","13,12,UUUU,4","18,16,LLUUUU,4","15,12,UUUU,4","17,12,DDDRUUUULLUUU,4","18,10,LUU,4","18,9,U,4","18,7,LL,5","19,7,RUUL,5","19,6,LLLLL,5","15,7,LLL,5","11,7,UUUUUU,5","20,4,UUUULL,5","18,5,LLLU,5","13,4,RDLDLUU,5","19,3,DLLLUU,5","18,1,RDLDLUU,5","17,0,LLLL,5","16,1,LDDLLLUU,5","12,0,L,5","13,1,RDL,5","16,24,L,1","23,29,LURULU,1","3,30,U,1","16,30,L,2","19,32,U,2","13,34,UL,2","6,39,RULLLL,1","15,38,RRRR,2","3,39,R,1","15,39,R,2","0,42,U,1","18,44,U,0","24,43,RDL,0","6,59,R,0"]},"23":{"sig":"iv62vt","w":48,"h":51,"left":27,"pal":["#5F5B58","#84807D","#946138","#6E4422","#BA8456","#4E2E18","#B8B2A8"],"s":["45,47,LLLLLLLLL,0","40,45,RRRRRD,0","43,48,LLLLDLLL,0","35,44,DLLDDDRRRRR,0","35,49,LLLDLLLLUUUU,0","44,44,LLLLU,0","44,46,LLLLLUU,0","35,47,LURRRRUUU,0","31,49,LLUUUU,0","37,45,LUUULL,0","37,44,UU,0","0,47,UURRRRRUURRU,1","3,47,LLURRRDDL,1","1,44,RRRU,1","6,47,RULLDDRRRUU,1","6,49,RRRURDRU,1","30,45,DDDRR,0","10,45,DDL,1","9,46,U,1","19,48,UUULLLLLLDDLL,0","16,49,ULDDL,0","11,45,DRU,1","8,43,UUUULU,2","32,47,LUU,0","32,45,D,0","6,45,URDRURRU,1","9,43,UUUUULUU,2","7,37,UURU,2","10,42,UUUUUUUUU,2","9,37,UUUUUUUUUUUR,2","7,34,URU,2","11,44,UUUURRRR,2","6,33,UUUU,2","7,32,URU,2","18,48,UULLLLD,0","22,47,DDDLLLLLUUULL,0","7,30,URU,2","18,49,RRRUUU,0","20,48,UUURRRRRRD,0","22,46,RDRURD,0","34,44,LLLLLUUUUURRRR,0","27,48,UUU,0","35,43,LLLLLUUURRR,0","33,42,LLURRRUUU,3","13,43,DLUURRRRUUU,2","11,39,RU,2","11,38,UURRUUUUURR,2","13,37,L,2","14,44,RRRRRRRUUU,3","14,43,RRRRRRUU,2","27,44,RUUUUUU,3","33,38,LURR,3","26,44,LLUUUUU,3","31,38,UUUUUUR,3","27,43,UUUUU,3","26,43,LUUUUU,3","26,42,UUUUU,3","34,36,LLUUU,3","15,39,LLURRRRRRUUU,2","46,35,UURUU,2","43,35,RDRU,2","45,33,DLULUR,2","43,36,DLLLLLLUUU,2","36,37,ULU,2","36,35,UU,2","40,38,L,2","44,31,UUURDDDDRU,2","41,35,DRUUR,2","46,30,RULU,2","47,28,UULLLLLU,2","39,35,RDLLUU,2","41,25,URUL,2","35,34,UUUUUU,3","44,24,URDRDLLLUUULL,2","30,38,LUUU,3","30,37,UUULU,3","41,21,LL,2","34,35,LUUU,3","34,34,UUUUUU,3","30,32,D,3","20,39,LLDDLDRRUURRU,3","11,35,RULU,2","12,33,U,2","22,42,DRDL,3","23,42,ULU,3","23,40,UUURRUURRRU,3","22,39,U,3","11,28,DDDDLU,2","12,31,U,2","16,35,LDDLUUURRRUUU,2","17,35,DLDRRUUUUUU,2","33,31,UU,3","10,30,UUURU,2","16,33,LLURRUUUUU,2","32,31,U,3","40,24,LLDLU,2","40,23,ULLL,2","39,23,LL,2","32,29,URULU,2","12,29,U,2","21,38,LUUUULUUUUU,2","30,31,RU,3","8,27,UUULLUU,2","34,27,UUUUUU,2","33,26,ULURU,2","5,25,UUUUU,4","5,26,RDRUUL,4","13,30,RRUUUUUUUU,2","7,23,UU,4","31,29,UUUUUUURRU,2","9,25,URU,4","13,23,DDLLL,2","35,27,RU,3","35,26,URU,2","35,24,UUU,2","36,23,UUU,2","22,34,DLDRDL,2","21,34,UUUUUU,2","8,23,RUU,4","20,33,UU,2","8,22,U,4","20,30,UULU,2","24,36,LURU,3","23,34,U,2","22,33,UUUUURRRRUULLLUUUU,2","25,27,LLLUUUU,2","13,29,RU,2","13,28,URU,2","14,25,UUU,2","30,30,UU,2","23,29,RRRDLLLDRRRRRRU,2","29,29,ULDDLU,2","27,28,UU,2","4,19,RRRRRRRUU,4","12,23,DLUUL,4","6,21,URRRRDRRUUU,4","17,29,DRUULUUU,2","18,27,UUUUU,2","16,26,UUUU,2","17,24,U,2","30,27,LLU,2","30,26,LUUUU,2","35,20,LURU,5","30,25,UUU,2","37,20,ULU,2","5,17,RRDLL,5","28,25,UU,2","33,20,UUUULL,5","9,17,RDLLU,5","8,16,RRRRRURRRRRR,5","32,21,UUUULLLLLLUU,5","30,16,LLU,5","27,25,LLLUU,2","27,16,U,5","20,27,RUUU,2","28,22,LDDLLU,2","19,23,DDDRUUU,2","31,21,LLLLLLLUUUUU,5","31,18,DDLLLLLLU,5","26,19,RRRRULLLLLUU,5","17,22,URUUURDDDDRU,2","23,21,UUUUU,5","21,21,DRUUUU,5","21,20,LU,5","21,19,ULU,5","12,22,RURUUURUURDDDLDDRURUUUURDRURURDDRU,4","25,11,UULUUR,6","26,10,UUURUUU,6","25,3,DDDRU,6","26,4,UUUUR,6","28,1,DLU,6","17,6,UUU,6","15,4,DDRUUU,6","18,4,UUL,6","17,7,L,6","15,9,RRULLU,6","16,12,UUL,6","15,12,ULU,6","16,2,UR,6","22,15,RRR,5","14,16,DLL,5","36,17,LL,5","13,18,DD,5","26,23,ULL,2","12,27,UR,2","43,27,RRR,2","6,28,R,2","28,32,LLLLL,2","27,33,LLL,2","25,34,R,2","27,37,RULL,3","17,40,U,2","12,41,RRR,2","42,43,L,0","26,47,DLLLDRDRURDRU,0","14,49,ULDDLUU,0"]},"24":{"sig":"mm5w5","w":37,"h":54,"left":17,"pal":["#6E4422","#E63946","#F25663","#3A7BD5","#F2BE22","#C22334","#FCD43C"],"s":["15,52,LDLULU,0","15,53,RRRRU,0","16,44,LLLDDDDDDDRR,0","17,51,LDRRUUUUU,0","19,47,RULLLDDDDLLLUUUUURRRRRR,0","17,44,RRRRDD,0","12,50,UUUUU,0","20,53,URDR,0","23,53,UUUUU,0","22,52,ULURU,0","24,52,UUUUU,0","21,49,LDDLUUURRRUU,0","23,47,UUU,0","22,45,U,0","24,46,U,0","14,42,UUULLDRDDDR,0","8,35,UURRRDDDDDR,1","13,38,RRRU,1","10,37,UUL,1","10,34,L,1","12,32,DDDDRRRDLLL,1","7,33,LUUUUUULDDL,1","5,31,ULD,1","3,29,U,1","2,28,U,2","7,32,RRRRUUUUU,1","0,24,UURDDDDR,2","7,31,RRRUU,1","8,29,LDRRUUU,1","2,25,UUURRRRRRRR,3","14,35,L,1","13,33,D,1","4,28,ULUUUURR,1","4,24,RDLDRRUUURRRRRRUU,3","14,34,UUURRRRR,4","13,32,UUUUU,4","11,22,UL,3","15,35,UR,4","16,36,URRRRRUUUU,4","0,21,RRRUUUUU,2","2,20,UUUUUUUU,2","22,43,RUUUU,0","22,42,UUU,0","19,37,LLU,4","20,36,LL,4","24,40,U,0","0,17,DDDR,2","1,19,UUUUUUU,2","0,14,DD,2","17,38,R,1","19,38,RRRRRRU,5","26,37,UUUURRRUU,5","30,33,UUUURRRUU,5","20,37,RRRRU,5","25,36,ULURU,5","35,25,DLDD,5","17,34,RRRULLLLLURRRRRUUU,4","7,28,RULUUURRRRRRU,1","1,11,RRRUU,2","14,30,UUU,4","15,30,UUU,4","13,25,LLLLLDRRRRRRU,3","9,21,LLLLLUURDR,3","4,18,RRRRRRUUUU,2","6,19,RDR,2","10,19,LL,2","16,30,UU,4","17,30,RRUUU,4","32,21,DRRDDD,3","4,16,DRRRRRUUU,2","17,29,RUU,4","33,26,UUULLUU,3","36,23,UUULDDDD,1","23,35,DLU,1","17,28,U,4","4,15,LUUURRRRRUU,2","23,34,URUURRRUUUU,1","22,34,UUU,4","23,32,UURULU,4","25,32,RRRUURUURURDRUUUULLLLUU,1","15,26,U,3","26,30,LUUU,1","26,27,DD,1","24,28,U,4","7,15,ULLLUR,2","14,24,UUU,3","13,22,U,3","33,19,DDR,1","34,14,DDDDDD,1","16,27,UUUU,4","15,24,UURU,3","6,15,LDRRRUUURR,2","17,26,UUUUU,3","22,30,LURU,4","28,25,RRRDLLLLUU,3","36,16,DDDL,1","36,14,DLDDD,1","35,14,UUULLLLLLUUU,1","9,20,RRRUUU,2","11,19,UUURRRUU,6","3,10,LURUUR,2","4,6,RRRRRRRRR,2","4,8,RUR,2","21,27,DLU,4","18,26,RRRRRRUUUUU,3","5,5,RRRRU,2","18,25,RRRRRU,3","13,20,RRU,4","27,19,RRRRRDLLLLLLU,1","16,20,UULLDLUURRRUU,4","15,16,UUUUUUUUU,6","18,24,RRU,3","29,22,DRUULLLDDLDDDLUUUUU,3","33,18,UULLLLLUUU,1","18,23,RUU,3","18,22,U,3","21,24,RU,3","21,23,ULU,3","23,23,UU,3","22,22,U,3","26,17,DRRRRRRU,1","31,17,LLLLUUUUU,1","17,18,DDR,4","18,19,UUU,4","19,20,UU,4","9,2,RRRRR,2","20,20,UUUUU,4","19,17,UU,4","17,17,UU,4","18,15,UUUUUU,6","25,20,UUUUU,4","26,16,UUUUUU,1","30,14,UURDDRUURRDLDDLLLLUUULUU,1","27,11,UURU,1","16,14,RU,6","16,13,UUUUU,6","17,12,UUUUUU,6","16,7,UUU,6","11,1,RRRR,2","24,20,UU,4","21,21,UU,3","22,20,RUUURU,4","22,19,UUUUUU,4","21,18,U,4","23,16,URU,4","21,16,UU,4","23,14,URU,4","19,14,RUUUU,6","21,13,URU,6","21,11,UUUURR,6","19,13,UUUURUU,6","30,10,RRRUU,1","32,9,LLUU,1","11,15,UUUURUUUURDDDDDLDDDRUURUUUUUUUULLLLUURR,6","14,0,RRRRR,2","33,7,LDLUU,1","25,14,UUUU,4","15,6,UULLURRUR,6","16,3,RR,6","17,2,RRRR,2","27,8,LLLUU,2","19,4,LLDRRRRRRR,2","25,5,DDRRRR,1","19,3,R,6","26,6,UU,2","31,5,LDLU,2","27,4,U,2","27,2,LLU,2","22,2,RRDRR,2","6,4,RRUR,2","21,3,RRDRR,2","12,4,L,2","20,4,R,6","29,4,R,2","18,6,RRRR,6","7,7,RRRRDLLLLLDRR,2","19,7,LDR,6","22,10,RRULLUR,6","5,11,RRULLU,2","11,10,LLURR,2","25,9,R,2","34,9,D,1","9,12,RUL,2","6,13,R,2","26,22,U,3","10,28,U,1","12,30,UUU,4","22,27,R,4","28,27,R,1","28,28,D,1","31,32,URUL,5","27,34,RDLD,5","15,46,RDLDRDL,0","28,4,DLDR,2","16,1,RRRRURDRRR,2"]},"25":{"sig":"usu5yv","w":48,"h":64,"left":28,"pal":["#2D9C4A","#1F7A38","#E5466E","#56B856","#B0532A","#E87E26","#C65E14"],"s":["44,15,LLLLDDDRRRRDD,0","38,15,DDLDRDL,0","43,13,LL,0","44,17,LURRD,0","45,18,DDDRRDDLLLL,0","46,22,LLLLLLDDRR,0","42,21,RR,0","42,20,RUL,0","47,24,LDRDLLUL,0","45,24,LLDDDDR,0","44,26,DR,0","39,20,RURDDLLLULDDDD,0","45,28,DDDLLLLDD,1","39,22,LDRD,0","38,24,DDDDDDDDDLLLLLL,0","42,25,LLLDDDDDDD,0","42,26,LLD,0","40,28,DRUURDDDLLD,0","40,32,D,1","21,0,RRR,2","21,1,LDD,2","24,2,ULL,2","23,2,LLD,2","19,3,DDR,2","22,8,UULLLDDDDDRRR,2","18,7,DDDDDRR,3","17,8,DDDDDDDDDD,3","25,0,RDD,2","20,4,RDR,2","22,4,URD,2","27,1,DDD,2","25,4,UUU,2","26,3,DD,2","24,3,DDD,2","25,5,DRD,2","28,3,DD,2","23,5,DDD,2","27,5,DD,2","28,6,DDDDDD,3","29,7,DRDLD,3","30,10,DDD,3","29,11,DDLD,3","25,8,ULD,2","18,15,URUL,3","26,8,RDLLLLLLUULDDDRRRRRRRDDD,3","20,13,DDLDDDDDDLL,3","18,16,DDDL,3","18,20,L,3","21,12,RDLD,3","23,11,RRRDDDDD,3","27,14,D,3","23,12,DRURDD,3","22,14,RRDDD,3","25,15,DD,3","20,16,DDD,3","21,15,DD,3","30,14,LDDDDDD,0","30,15,DDDDDD,0","28,15,DDLLDDDDD,0","22,17,UURDDDLLDDLD,3","2,19,RRDDRRRRDDDDLLLLDD,3","2,33,UUUUUULLUUUUURUURRD,3","7,18,LDDL,3","4,18,RD,3","10,23,ULUULULD,3","9,26,URULU,3","2,24,RRRRRULLLLLLDDRRDDDRRRRRDDD,3","10,26,DLDRDLD,3","2,35,R,3","3,36,RRUURRRR,0","11,32,ULURRDDRRRUUU,0","10,32,LLLLDRRRRRRDDDR,0","44,32,DLULD,1","36,26,DDDDRUUUUULLLLLLD,0","28,18,LDRDLD,0","19,22,LLD,3","6,35,D,0","7,35,D,0","23,23,UULL,0","17,24,DDDD,0","25,18,LDDD,0","25,19,DDDD,0","24,22,DDDD,0","18,23,DRURURD,0","18,25,RRRRDDD,0","22,22,DDRDDD,0","8,35,D,0","11,28,DRURDRURRD,3","18,26,RRRDDD,0","10,36,UUR,0","9,35,D,0","11,36,U,0","29,21,LDDDDDDDD,0","27,22,DDDD,0","26,23,DDDDDDDDDDDDDD,0","25,24,D,0","25,26,DDDDD,0","27,27,DDDDDRRDDDDDD,0","28,30,DRUUUUUUUUURDDDDD,0","24,27,DLDLDRD,0","24,29,DDDDDDDDDDDDDD,0","25,32,DDDDDD,0","18,27,DDDD,0","17,29,DLDRDLD,0","31,28,URURDRDDLULD,0","13,33,DDRD,0","20,31,UUUUL,0","19,30,UU,0","19,31,DDDDDDDDDDDDDDRR,0","18,32,DLD,0","21,30,DRD,0","23,32,DDDDDD,0","18,34,DLDRDLD,0","18,38,DDDDDD,0","17,39,DDD,0","34,26,RDDDDLLLLLDDDDDDD,0","32,32,RRRRRULLLLLLDD,0","15,33,LDRRDD,0","15,36,U,0","30,38,DLLLLLD,0","20,32,RDRD,0","20,33,DDDDDDRRRD,0","20,42,DDRUUULURRDDDDDDL,0","23,41,DDDD,0","18,45,LDRD,4","5,48,UURDDDDRRRUUUUURRRRRDDRRR,4","7,46,DDDRUUUUL,4","11,46,LDDDDRRRR,4","11,49,RRRRRRRRRRRRR,4","13,46,LDLDR,4","13,47,DRRRRRRRR,4","10,52,DRUULLDDDRRRUUURRRDLLD,5","15,50,RRRRRRRRRR,4","19,47,URDRRRRRRDD,4","23,46,RRRUURR,1","24,44,DRUURRRULLUURDRUR,0","30,40,DD,1","29,41,DDD,1","10,57,UUR,6","12,55,DDD,6","13,54,DRURUR,6","11,56,DDDDRR,6","12,59,RRRR,6","16,51,DRRR,5","13,56,R,6","17,51,RRRRDDLLLLD,6","16,54,DLDR,6","27,45,R,1","29,45,RRDDDRRRD,4","35,48,DRURD,4","34,45,LLDDRRRRR,4","33,46,RRURDR,4","42,46,DDDLUUUULLLDD,4","40,49,UUULDDDDR,4","38,48,DD,4","37,50,LLLLULD,4","30,48,ULUR,4","32,56,UULDDDRRRUUUUUURR,6","38,52,ULDDRDLLUULDDDD,6","33,51,LLLLDDDDDD,6","28,48,ULUR,4","27,48,DD,4","29,50,RRULLLD,4","13,58,URDR,6","17,55,DDDDRRRDDDDLLLUURRULLLDD,6","16,63,LLL,6","36,56,URDDLLDD,6","36,58,D,6","36,60,LD,6","33,56,UUUULLDLDDDDD,6","22,51,DDD,6","21,57,UUULLLDRRDD,6","23,51,DRURD,6","26,54,UUURR,6","14,60,RDDLL,6","14,61,L,6","34,58,DDDD,6","27,52,RDDDDLLLLDDD,6","27,53,DDLLLLLDD,6","23,56,D,6","33,58,LLDD,6","18,56,RDLDRRRRRDDDD,6","32,59,RD,6","32,60,DD,6","33,61,D,6","22,62,UUULDDDDRRRRRR,6","29,58,DDDD,6","30,59,DDRD,6","30,62,DRRRR,6","26,57,LDDDDRUUURURD,6","24,60,DDRRRUUURDDD,6","41,16,RDL,0","23,19,DL,0","7,22,LLL,3","42,23,L,0","20,24,R,0","1,26,R,3","5,26,RRRDLLL,3","44,29,DL,1","7,29,LLLLDRRRRDLLLLDRRD,3","13,30,RDL,0","27,33,RDLDRDLDRDLL,0","21,34,DRDLDRDL,0","25,41,D,0","15,45,RDL,4","22,48,RRRD,4","25,54,LLURR,6","15,57,RD,6","12,61,DD,6","18,62,R,6","35,62,D,6","28,63,R,6","0,32,UUUURDDDDDDRRR,3","47,29,UULDDDDDL,1","47,18,DDLUUUUULULLLLLLDDDDD,0"]},"26":{"sig":"3qsusc","w":59,"h":37,"left":18,"pal":["#56B856","#2D9C4A","#946138","#1F7A38","#2B9E8F","#222129"],"s":["9,35,UUUUU,0","8,34,UUUUU,0","12,35,LDLU,0","10,34,URDR,0","12,36,RURDRU,0","16,36,UUUUUU,0","13,34,RRUUUU,0","10,30,DDRRDRRU,0","13,32,URULUR,0","17,35,UUUU,0","11,31,RULURU,0","9,26,DDDR,0","13,28,RU,1","11,26,DRR,1","11,28,LU,0","9,25,UUUURRUUUUR,2","8,28,UUUUUUUUUU,0","7,25,UUUUUUULD,2","6,22,UULU,2","5,18,UURRUURRRUUU,0","1,22,RRUURDDDDR,0","15,29,RULU,1","12,26,RR,1","10,22,RRRRRDDRR,2","17,30,UR,1","18,30,RRRRUUU,1","10,26,UR,1","12,25,RULLLURRRRDDRRRRR,2","15,26,R,1","16,27,RRRRU,1","17,28,RRRDRUU,1","12,21,UURR,2","12,18,RRRRRRU,2","13,21,URRRRR,2","14,21,RRDDR,2","15,19,R,2","17,19,RRRDDDR,2","19,20,DDDRR,2","5,15,RUUU,0","5,14,UUURRRUU,0","9,15,L,0","9,18,DDRUUULLURRR,2","10,15,RUR,1","21,31,RRRRUURRRR,1","23,30,RU,3","23,29,UURRRU,1","24,28,R,1","26,28,RRR,3","17,22,URDDDRR,2","20,25,RURDRUR,2","9,9,DDDLLDRR,0","26,30,DRURRRR,3","12,16,URDRUR,1","7,10,LURUR,0","8,7,RDR,0","11,13,UUUUURR,0","9,6,RRRRRRUUU,0","14,7,LLLL,0","17,17,LLURRRR,2","10,5,RRRRU,0","13,14,R,1","12,13,RR,1","12,12,UR,0","14,12,L,1","25,26,LURUR,1","26,25,RRRRRUUUUURRRR,2","22,23,UUUU,2","21,21,UUU,2","23,23,RULURU,2","23,17,DDD,2","22,18,U,2","16,15,R,1","27,26,DRRRRRRDD,1","21,17,LDLU,2","11,4,RRURURRRR,0","16,14,LU,1","28,26,RRRRRRDDD,3","25,23,UUUUU,2","24,19,UURRRRRRRR,2","31,29,LURRD,3","18,15,RR,4","20,16,RRRRRRR,4","14,10,LLU,0","17,14,RRRRRR,4","21,15,RRRRRRUUUUU,4","14,9,L,0","16,1,RRR,0","27,24,RRRUUUUUR,2","15,12,UUUURRRR,4","18,7,LULDL,4","28,23,RULLDLUUUUURRRRR,2","32,30,RRRRRR,3","35,32,RRDLLLULUR,0","33,33,DDRR,0","34,34,RRRRRRD,0","42,34,UULDDD,0","34,36,RR,0","40,26,DDDDDDD,0","41,30,DRUULUUU,0","42,28,UU,0","39,31,DLDR,0","39,27,DDD,0","17,12,DLUURRRRRUUUU,4","21,12,LLLDRRRRUU,4","18,10,LLURRRDRU,4","20,8,UURRRRR,4","38,28,D,0","19,7,ULURUR,4","35,29,RRU,0","20,5,RURDR,4","39,26,LDLU,3","41,25,RUUUURR,2","43,24,UUR,2","36,26,DDLUU,3","45,22,UUUUU,0","46,22,UUUUU,0","47,22,U,0","48,22,DRUR,3","50,23,RUUUUU,3","49,21,RUUUURRDDD,3","48,18,DLDRD,0","54,22,LLURRRUUUUUU,3","56,20,UUUUUR,3","57,19,UUURU,3","47,18,UULLUUR,0","54,18,DLDR,3","58,14,LLLUU,3","54,16,DLD,3","53,16,LLLU,3","49,17,DDD,0","48,16,D,0","54,15,UUU,5","57,12,DLUULLU,3","52,14,RDLLU,5","54,9,LDLU,3","41,24,UULDLU,2","44,20,LLU,2","38,24,DRURD,2","52,12,URDDLLU,5","32,25,RRRRRUUUU,2","38,23,UUUUU,2","49,16,UU,0","38,17,RDDDDRR,2","43,18,DR,0","23,13,URUUURDDDDLDRRUUUUUULLLLUR,4","24,7,RRRRRRRRRU,4","32,22,URDRURDDLLLDRRRRUUUU,2","37,20,UUU,2","44,18,U,3","44,16,UUU,3","41,20,LUU,2","41,19,U,2","20,3,LLLLDDRUR,0","19,2,RUURDR,0","22,0,RDR,0","27,0,LLL,0","50,12,URULU,3","50,14,ULUUUU,3","48,10,DDDDLDR,0","42,15,DDR,3","47,11,DLLDRR,3","43,16,UU,3","46,11,URU,3","34,17,DDLLURU,2","35,19,RULU,2","31,15,LDRRRRRU,4","42,14,UU,1","43,13,U,1","21,2,RRR,0","28,3,LLLLLLL,4","23,4,RRRDDRRRUU,4","34,11,LDDDLLLLLUUUUULURRRRRRDDRUU,4","36,13,DDDRRR,1","41,15,UUU,1","40,17,RULUUU,2","39,15,LLUUUUUU,1","44,12,ULLLUU,1","38,12,UU,1","25,2,RRRR,1","29,3,RU,1","38,9,UUUU,1","25,1,R,0","27,1,RRRR,1","45,11,ULLLU,1","32,15,RRUUURRUU,1","38,4,LLLU,1","35,11,UURURULLLUUUU,1","32,1,DDDLDDRURUU,1","29,0,L,1","31,2,D,1","33,2,RR,1","28,4,LDR,4","30,4,DD,4","24,5,R,4","36,5,RDLLU,1","47,8,RR,1","50,8,RR,3","10,10,U,0","23,9,LDRD,4","30,12,LURRRULLLURRR,4","45,9,R,1","32,13,LUR,4","29,13,R,4","35,14,U,1","29,16,LUR,4","13,17,R,2","27,19,RRDLLDRR,2","17,26,RR,1","21,26,RR,1","35,31,RRR,0","36,35,RRRDR,0","37,36,R,0","40,12,UUUUURDR,1","39,5,DDDDDDDDLDR,1","6,24,ULUU,2","0,21,RR,0"]},"27":{"sig":"cv4d7z","w":43,"h":67,"left":21,"pal":["#C2A378","#DEC59E","#2B9E8F","#1B756A","#E5466E","#F585A1","#F0DEC2","#E63946"],"s":["21,66,UUUURRUURUUUUU,0","23,58,DLDLDR,0","25,58,UURU,0","25,55,URURUL,0","25,53,UURRRUUU,0","23,57,UUUUUUUUUURR,0","29,49,UUUURRUUUUU,0","24,54,UUUURRRUUURUU,0","21,56,DDD,0","32,43,UUU,0","22,58,UUULU,0","22,54,UL,0","18,59,ULURRDDD,0","24,49,URDRUUU,0","27,46,ULURRU,0","20,54,UL,0","29,42,RDLDR,0","19,54,DDLLLUUU,0","17,55,RUUURRRRUUU,0","17,54,UU,0","22,48,UURRRU,0","21,51,UULDDLL,0","27,42,R,1","27,43,LLL,1","25,44,LLLLLLLLLLLLL,1","16,50,RRUURRRUUURRR,1","17,51,L,1","14,51,UUUUUUL,1","28,35,DLUURRDDDDDRRR,2","30,41,UL,0","29,41,LLLLLLDDLLUU,1","22,42,UU,1","11,45,UUUUU,1","10,43,UUU,1","28,40,LLLLU,1","33,40,URURRUURRRU,0","23,40,UU,1","39,34,RURU,3","40,26,DDDDDD,2","39,33,UULLUU,2","42,31,LUUUUU,3","33,38,LURU,2","38,35,LURUULLUUUUUU,3","32,35,DLDLDR,2","30,36,UU,2","31,35,UUU,2","42,30,UUUUUULLLLLL,2","42,23,LLLUUUULLLL,2","41,25,LLLDDLUULLLLLDDDDLLLLUU,2","28,39,UULDDLU,2","35,37,LURUUUUUULLLL,3","32,34,UURDDDRUUUULLLLLLL,2","30,30,LLLUULLDDDDDL,2","39,18,LLULLL,2","34,18,RR,2","23,37,RRRUUUURRRRULLLLUUU,2","20,43,ULDLU,1","21,40,UUU,1","22,39,UU,1","20,41,LURU,1","17,43,LLUU,1","38,23,ULDLUL,2","24,36,R,2","16,40,DDR,1","25,35,ULLLLLUUUU,2","24,35,LL,2","22,36,R,2","38,21,ULL,2","37,21,LLUL,2","31,28,UUUUU,2","36,16,LL,2","18,41,LUU,1","14,40,DDDLL,1","18,40,URU,1","30,28,LU,2","30,27,UULDL,2","13,40,DDL,1","12,41,U,1","34,24,RULLDLUU,2","34,21,DLUU,2","24,32,UUUULLLLLL,2","22,32,UUURDDDDLLUUUULL,2","10,39,RRRRUU,4","9,40,ULULURU,1","20,38,ULLDLLDLUUUUU,1","6,38,ULUUU,4","9,38,UUUUUUL,4","3,36,RU,4","10,38,RRRUUUUU,4","14,36,UUURRRUUULLLU,4","3,30,DDDDD,5","4,34,URULU,5","7,36,LUUU,4","2,34,UU,5","1,33,UUUUUUUU,5","0,31,UUUUUUU,5","0,23,RDRDRU,5","10,37,RRUUUUU,4","7,33,DDRUU,4","5,31,RDRURRULLLLLUU,5","31,22,URU,1","10,35,DRUUUU,4","2,31,UUUUURRRRRRDDRRRRUUU,5","28,25,LLLLLLU,1","30,24,UUUUURRRUUU,1","29,24,U,1","29,22,UUU,1","28,24,LURULU,1","28,21,ULURU,1","27,27,LLLLLLLLLLU,2","10,34,UUUURRRUU,4","26,24,UUUUUUU,1","27,18,U,1","32,18,LLLUUURRU,1","28,17,UU,1","27,26,LLLLLLLLLU,1","10,23,DDLLLLLL,5","30,17,URDRU,1","25,24,UUUULL,1","6,21,RRRDDDLLLLL,5","32,15,RULURU,1","11,27,LLURRUUU,5","5,19,DDDRRRDLLL,5","4,20,U,5","21,25,LLUU,1","25,18,DLU,6","21,24,LUU,1","15,27,DDRRU,4","14,28,U,4","13,27,U,5","16,28,U,4","21,23,UU,1","23,24,RULLUUU,1","14,26,URDRURU,5","21,20,LLDDLLLUU,6","9,20,LLLUUU,5","5,17,DL,5","25,17,LLDDLLLUUU,6","28,12,RDLDRR,1","6,16,RDRU,5","28,6,RRDDDDDDDR,1","21,16,DRDL,6","12,24,U,6","31,10,DDR,1","28,5,LL,6","27,4,L,6","27,15,UUUUUL,6","27,16,LLU,1","26,15,UUUULL,6","24,16,LLU,6","26,9,RRDDR,6","18,24,ULLLUUUUU,1","29,10,UUULLLL,6","28,8,LLL,6","26,6,R,6","16,24,LLLUU,6","21,12,RRRRDDL,6","14,23,UU,6","18,21,LU,6","18,20,UUUUUU,6","19,19,UUUU,6","33,11,LU,1","10,22,UUULUUUU,5","12,22,LUUUUU,6","10,18,UURU,6","10,15,UUU,6","9,14,UU,6","17,19,LUUUUUUUU,6","17,18,UUUUU,6","24,13,LLLLUU,6","24,15,LULLLLU,6","12,21,RU,6","12,20,URU,6","12,18,U,6","18,13,UUUUULL,6","14,20,UU,6","17,12,UUL,6","19,12,UURU,6","17,9,LLLLLUU,6","9,11,RRRRULL,6","23,11,LLURRRUU,6","24,7,URU,7","12,6,RRRU,6","25,4,ULL,7","24,2,LLL,7","24,5,ULL,7","22,3,LLL,7","23,8,UUULLULL,7","15,8,LLURRRUU,6","23,9,LUUULLULDLLU,6","18,5,ULURU,7","16,4,L,6","18,7,RRRDLL,7","10,10,URU,6","32,9,LU,6","25,10,U,6","13,14,LLURRRRULURUL,6","13,12,LL,6","13,17,RRULLLURRRUL,6","21,15,L,6","3,19,U,5","7,19,RUL,5","40,20,DRDL,2","23,21,RDL,1","33,26,RRDLLDRRDLL,2","39,26,DDLL,2","10,29,LLLLLURRULLLL,5","3,28,D,5","12,29,L,4","18,31,RULU,2","38,29,RDL,2","13,32,RRRULLLLL,4","17,37,LURRRRULULUU,4","19,33,U,2","36,33,R,2","18,35,LUL,4","36,35,U,2","21,36,U,2","24,38,R,2","24,42,RR,1","16,47,LURRRRRULLLLL,1","12,47,RULU,1","30,47,U,0","20,47,LLL,1","13,49,U,1","15,50,URRULL,1","16,52,LU,1","22,64,U,0","23,1,LLLDL,7","1,21,RURDDLDRRUU,5","20,64,UULURUUUUUU,0"]},"28":{"sig":"1ag5g8o","w":56,"h":46,"left":32,"pal":["#FCD43C","#F2BE22","#D49812","#3A7BD5","#E63946"],"s":["1,9,LDDDRRRRRDLL,0","2,11,LURRRR,0","0,13,RRDR,0","4,8,LLDRRR,0","3,15,DDDDDRR,0","4,14,DDDDRRRRDDDR,0","4,19,RRRDDDDDRRR,0","5,15,DDRR,0","6,11,LLL,0","6,23,ULURU,0","49,11,RRUUURRRDDRDD,0","52,12,UUUR,0","53,10,DDD,0","54,12,U,0","53,14,LULULD,0","51,14,DRDLD,1","50,15,DLDLD,1","52,17,DDLLLDD,2","4,23,ULUR,0","5,23,DDDDDD,0","4,32,UUUUUUUULU,0","6,24,DDDDRRR,0","4,33,DDRRR,1","9,34,LULDLULD,1","8,36,URD,1","5,37,URRDRRRD,2","10,40,ULULLLLDDDDDRRRRR,2","6,44,RDRRRRRRUUUUU,2","8,44,RRRRUUUU,2","8,42,RRULLLDLUUURR,2","11,37,DDDDDD,2","14,45,UUURDRUR,2","15,44,DRRRRRRUUR,2","16,44,RRRRUU,2","9,19,DRDRDR,0","17,43,RRUUU,2","18,42,UUUUURRRRRR,2","10,29,LLDDDLLLURRUULDL,0","14,41,RULU,2","12,37,DDRUU,2","16,41,RUUUU,2","16,40,UUU,2","15,39,UU,2","14,38,U,2","11,35,LDRRRRR,1","10,34,ULUR,1","47,18,DDLLDLDLDLLDD,1","12,35,R,3","10,31,LURR,1","22,44,DRURDR,2","11,34,RRU,3","15,34,LDR,3","21,42,R,2","20,41,RRRR,2","17,35,DLU,1","19,39,URRRRR,2","11,32,URR,3","23,43,URDRDRDR,2","7,25,RRRRUURDDDLLLLLDR,0","11,33,RUR,3","20,39,DRRRRRRDDDRRRRR,2","27,44,RDRURDR,2","21,39,RRRRUURRRR,2","31,44,RRRRRR,2","32,45,RRRRRRUUUUU,2","39,45,UURRRR,2","39,37,DDDDDRRRR,2","46,45,LULUUUUUUURRRR,2","43,44,LLLDRRRR,2","48,43,DDLUUUULLDD,2","46,42,DD,2","49,41,LDRRDLD,2","45,40,RRRR,2","45,39,URDR,2","47,38,R,2","48,39,R,2","41,37,DDDRUUURDDDDLLLU,2","40,35,RRRULLLLLLLLDRRRRDRRRRRRRRR,3","45,34,DRURDR,2","49,35,DRUULLUUUURR,2","51,34,ULL,2","51,32,LLUR,2","51,31,UULLUR,2","51,28,UUUURUUULLUR,2","18,36,UULUUUUUU,1","16,34,U,3","14,33,RUU,3","14,32,UU,3","16,32,U,3","11,29,RRRUUUURRRRRRUU,1","37,43,LLLLLUUUUUU,2","12,27,LLDRRRUU,1","48,19,DDDDDDDRUUUURRDLDDDDLLDDLDDDDLLUUUULLLLLUU,1","19,36,URDRU,1","33,39,DDDRRRR,2","34,40,DRRR,2","19,32,UURDDDLDRRUUUU,1","38,39,LDLLUULLU,2","22,36,RULURU,1","22,33,URULURU,1","18,33,UUUURRRU,1","22,29,URULU,1","17,24,RRUUU,1","27,42,UURDDRUURDDRUUULLLLLURRRRRU,2","36,39,UURDRUULLLLUUU,2","24,36,UU,1","24,31,DRDDDD,1","26,34,DD,1","40,24,DDLLLUUUULLUU,1","27,36,UURRRUU,1","19,20,RRDDDDRRRRUUUUUU,1","30,35,LLDRRRUU,2","32,33,DDDR,2","33,35,UUU,2","31,33,UURRUUUUUU,1","29,33,LLLUUUU,1","44,35,UULLLLLLLLLULU,2","27,32,URU,4","27,30,URU,4","28,32,RUU,4","30,31,U,4","36,32,URDRURDRURDRURDRUULLLLLLLLLLUUUUUU,2","29,29,UUU,4","22,23,UUUU,1","27,28,LU,4","32,30,UUUUUUUUU,1","31,30,ULU,4","31,28,U,4","33,24,UU,1","30,27,U,4","31,26,UUUUU,1","23,23,RUUU,1","23,22,UUU,1","27,27,RUU,4","24,19,U,1","26,21,DDDDDRU,1","35,19,LLLDLLLLLLU,1","22,18,RU,1","20,19,RUURU,0","22,15,RRRUUU,0","23,14,RUU,0","27,19,RRRUU,1","31,19,UUUU,1","26,18,RRU,1","29,18,UU,1","30,16,ULU,1","24,17,RRRU,1","28,16,U,1","23,16,RRRU,0","27,15,URU,1","26,14,UURRU,0","32,14,LLUU,1","29,13,U,1","31,13,U,1","25,11,RRUU,0","25,10,RU,0","29,11,RULLUU,0","27,8,URRUUU,0","30,6,URUULL,0","30,2,ULLL,0","26,2,RRR,0","26,5,RRUUL,0","27,4,LLUU,0","28,0,L,0","26,1,L,0","50,9,D,0","55,13,L,0","50,18,R,2","36,20,D,1","20,22,U,1","30,21,LLLDRRRDLLLDR,1","34,20,LDRDDRRDLDRDLDR,1","44,25,LURRRRULLURRU,2","8,22,RRDLL,0","18,22,D,1","14,23,LDR,0","29,24,R,1","38,24,DR,1","21,25,RRRR,1","45,25,RRDLLLLLLDRRR,2","21,26,LLLLLLDRRRRRR,1","23,26,R,1","25,26,DLDRDLDRD,4","37,27,R,1","39,27,DLDR,2","47,28,LLURR,2","16,30,ULUR,1","18,28,RR,1","35,28,RR,1","41,28,RRR,2","35,29,R,1","46,29,DDD,2","12,30,R,3","34,37,R,2","40,39,UU,2","50,37,LDRDDD,2","9,40,LL,2","25,41,D,2","33,16,DRDLLUUU,1","24,4,DRDRRR,0"]},"29":{"sig":"1wxa9ek","w":52,"h":63,"left":11,"pal":["#2359A8","#5D9CE6","#3A7BD5","#3A5A8C"],"s":["0,35,RDDDRRRRRRUUUR,0","3,36,RRULLLDDRRRRUU,0","1,39,RRRRRDDLLLDD,1","5,40,LL,0","1,43,UUURDDDDRDDDDRRR,2","7,39,DRURD,2","8,42,UL,2","7,42,LDRD,2","6,44,LDRRD,2","5,47,LURRDRRR,2","9,45,URDRUULLLDDDRRRRUUUULLLURRR,2","16,46,LULULU,2","13,45,DRDRD,2","11,40,LUR,2","4,49,RRRRRR,2","4,50,RDRURDR,2","7,48,RRRURD,2","51,35,LLLLLD,0","20,49,DLLLLLLLLLLLL,2","50,36,LLLDDDDDD,0","48,37,RRDLLDDDDD,0","46,37,DDDDDD,0","47,43,DD,0","49,40,U,0","50,43,UUUU,0","49,46,UUUUU,0","48,44,DDLD,0","7,52,LDRDRDR,2","9,56,RDRUR,2","48,47,DLLLLLUUUUUU,0","43,36,URDDDRUUU,0","10,55,RRRRUURR,2","9,52,LDRRDL,2","14,59,LULU,0","9,51,RDR,2","11,51,RDRURDR,2","15,51,RDRURD,2","16,57,LLLUR,0","14,58,RRRUULLURR,0","15,59,DRURDR,0","18,61,RRRRRR,0","21,62,RRRRRRUR,0","28,62,RRUUURRRRR,0","33,61,LLURRRRRU,0","19,60,RULLUR,0","29,60,D,0","19,55,LDD,0","45,41,UULLLLLDD,0","40,44,LLURRULU,0","15,54,RRRRR,2","17,53,RRR,0","22,60,LU,0","44,40,LLLDDDD,0","20,58,ULUR,0","44,47,UURDDRUUULUULULLDDDDD,0","23,60,RRRRRUURRUUU,0","22,59,RRRRRUUUU,0","21,56,DDRRRRUUUURR,0","14,48,LULDDRRRRRRUU,2","20,48,LD,2","24,57,UUUUUUUUU,0","22,56,DRUULLUU,0","47,49,DLULD,0","37,59,RURUR,0","37,58,LLLUUR,0","41,57,UUUURR,0","35,57,RU,0","42,56,UURR,0","38,50,UUUURRDLDDDRUURDDRRDLLLLLDDDDDDLUUUUUUUUUUU,0","40,53,DDDLUUUURRRR,0","17,47,DLU,2","22,54,RUUUUUU,0","22,53,UUU,0","19,52,URDRUU,0","36,55,U,0","33,57,DLULD,0","36,53,UUUUUU,0","34,54,DR,0","35,54,UUUUULLLLURRRRUURU,0","28,57,RUUUUUUUUU,0","28,49,DDDDDDD,0","46,51,LLUULLUULUULLLLU,0","21,49,UUU,2","25,53,RRUUUUUUUU,0","28,47,D,0","25,52,RUUUUU,0","25,47,DDDD,0","22,49,UUU,0","29,44,DDDRDDDDDDDRRRDDLULD,0","28,46,UU,0","30,46,UUU,0","23,47,RUUUUU,2","23,46,ULURU,2","21,45,UUUUUUU,2","22,43,UUUU,2","23,42,UUU,2","25,46,UUUUUULUUURRRRUU,2","26,46,UUUUURRDDRUUUU,0","30,42,UUUU,2","22,38,RUUUU,2","22,36,DLUURUUUU,2","21,34,UUUUUURRRR,2","26,40,UURDDRUURUUUU,2","30,37,UUUUUUUUU,2","25,35,LDRRUUU,2","27,36,UUUU,2","28,34,UUUUUU,2","29,33,UUUUU,2","22,30,URRRRU,2","27,31,LDLDDLUUULURRRRUU,2","24,26,LLLDRRRRU,1","18,23,ULDDDDDRRR,1","16,26,DLLLU,1","10,27,URDRU,1","6,26,UURDDDRRU,1","8,21,DDDDD,1","13,25,ULDLULDLU,1","8,20,RRRRRR,1","14,26,RURU,1","12,21,LLLDDRRRRR,1","14,25,URU,1","16,23,UU,1","10,22,RRRRRUURRR,1","17,21,RRRRR,1","19,20,RRRR,1","18,26,UURRRUURR,1","23,21,RRRRRRRRRR,1","20,26,LURRRRRR,1","22,24,URRRR,1","23,24,RRRDR,1","24,22,RRR,1","26,27,URRR,1","27,27,RRRRRUUR,1","30,26,RULULLLURR,1","28,22,RRRDDRR,1","21,19,RULU,1","23,19,URDRU,1","22,17,RRRU,1","24,20,RRR,1","22,15,RRDLLL,1","26,16,DRURUL,1","30,16,LU,1","33,26,DRRUUU,1","34,22,DDDD,1","26,19,UR,1","29,19,LL,2","28,20,R,1","30,17,LLDR,2","30,18,DDRRRRDRRR,2","35,20,RRRDR,1","39,20,RRR,1","35,23,URDDDRUUURRDLDDRURUURURDDLDDLDLLLLDRRRR,1","43,20,DDDDLDDLDRRRU,1","45,26,UUU,1","17,9,RRRU,3","18,7,LDRR,3","18,6,URRRR,3","21,4,LLUR,3","20,7,LURR,3","22,8,LURUR,3","23,5,RRRR,3","21,3,URDDRR,3","23,3,RRRR,3","22,1,RRRR,3","23,2,RRRR,3","25,4,RRRR,3","31,6,LLLU,3","29,5,RRR,3","24,0,RR,3","27,0,DR,3","21,9,R,3","29,9,UURR,3","30,8,DRR,3","31,8,R,3","28,2,DRRR,3","34,8,DLU,3","30,2,LU,3","30,4,R,3","33,5,DLDRR,3","32,3,D,3","26,15,L,1","13,21,R,1","20,22,LDR,1","33,23,LUR,1","28,25,R,1","23,33,U,2","25,39,U,2","4,45,UURUL,0","27,44,UU,2","44,44,U,0","2,46,U,2","33,47,R,0","32,53,LURRRULLLURRR,0","45,53,ULD,0","11,54,RRULL,2","33,53,R,0","26,55,DDD,0","25,61,R,0","7,21,DLDR,1","45,22,LU,1","43,26,URUU,1"]},"30":{"sig":"ozekt8","w":61,"h":60,"left":26,"pal":["#2D9C4A","#1F7A38","#9EE08A","#F2BE22","#222129","#56B856"],"s":["3,45,RURDRURDR,0","3,37,RRRRRRRDDDDDDLLLL,0","6,42,RRUUUURDDDD,0","6,40,LLLLLURRRRRRDDLLL,0","4,36,RRRRRR,0","8,44,RRRRDR,0","6,38,R,0","1,38,RRRR,0","7,35,RRR,0","13,44,RDRDR,0","11,42,D,0","13,32,LDDDDDDDDDDD,0","11,35,DDDDDD,0","14,41,LDRDL,0","13,31,RURURUR,0","16,41,LDRDLDRD,0","17,42,RDLDRDLD,0","18,46,DLDRDLDR,1","17,51,DDDDDDRRRRRRRR,1","25,52,LDDDDLLLLLL,1","18,58,RDRURDRUR,1","18,54,DRURDRU,1","24,58,R,1","20,48,DDDDDLL,1","22,55,RULURULU,1","19,52,LURUUUUURRDDDRRRR,1","21,53,UUURRDRR,1","24,50,R,1","19,45,RULUUU,0","22,48,URDRR,1","13,40,UUUUUUURRRRRRRR,0","14,32,RURURUR,0","16,32,RURURUULUR,0","21,45,UUUUURRRRRRUU,2","18,32,RRRRRRRRRRRRRRR,0","30,47,LLLLLL,2","22,31,LLL,0","14,40,RULURULUR,0","22,46,URDRURDR,2","17,41,RUUUURRUURRRRRR,0","22,42,URDRURDRURDDLLLLLDRRRRRRUUUUUUR,2","26,48,DDRRRRRR,1","26,45,RRR,2","27,46,RRRUULUURRRRRRDDDDD,2","30,43,RRRRDDD,2","17,35,RRDLLDDDDLUUUUUURRRRR,0","27,49,RRRRRR,1","27,48,RRRR,2","20,43,UUULURRUUURRRRR,2","22,37,RRRDLLLDRRRRUURRRURRRDDDDRR,0","33,48,LULUUURRDDDRD,2","35,53,UUUULDDDDDRRRRRRUUUUUU,1","41,59,LLLLLUUUURRRR,1","39,58,LLUURRRRRUUUU,1","41,55,UUUUUU,1","42,51,UUUU,1","41,48,UU,1","38,57,RRD,1","35,58,UUULD,1","36,48,DDDDDRRR,1","39,51,D,1","37,52,RUUUUURRU,1","37,49,DD,1","42,46,RURURULU,1","22,34,URR,0","23,34,RRUR,0","26,34,RRRR,0","27,33,RRRRRRDDDRRU,0","29,39,RUURDDDLLDRRRRRR,2","34,35,U,0","41,44,DRUUURDD,1","39,46,LURRU,2","37,46,DL,2","36,46,URULURU,2","36,41,D,2","21,30,L,0","20,29,URU,3","21,29,RRURRRR,0","22,30,RDRUUR,0","20,27,UU,3","19,26,UUR,3","22,28,UR,3","38,42,DDRUURDRUULLLLUUU,2","45,38,UU,1","44,38,LURU,1","25,31,URRRRRRRR,0","26,29,RRURDRUR,0","26,31,RRR,0","31,29,RURDR,0","30,31,RRRRRRUUUUU,0","34,30,RUULUUUR,0","42,36,DLDR,1","42,41,RRULLLLLU,1","38,38,DD,2","39,38,UU,1","47,35,LLURRURU,1","21,26,URDRURRRDLLDRRRUURRRRRDDRUU,3","47,32,URRULU,1","49,27,DD,1","47,29,DLDDLLLDRRR,1","43,34,RDLLUU,1","34,33,URDDRDRU,0","33,24,UUR,3","38,36,DLULDDDDLUUULDDLUU,2","39,26,LLDDDDDDRRRRR,0","42,27,DDRRRR,0","45,31,ULDLULDLUU,1","49,26,ULDDLDLU,0","45,28,LLURRU,0","47,26,LURURRULU,0","49,22,ULURULU,0","49,18,UUULLLLLLDDLLLLL,0","47,23,UUUULLLLL,0","46,24,UUULLL,0","46,20,LLLLDLUL,0","37,25,UUURRDLDDRURURDDLDDLDDDDRUUURUURUUURRDLDDRURUUULLLLLULLL,0","45,18,URDRURULLLLDDLLLLLL,0","41,19,LLLLUUUUUURR,0","39,20,LL,0","34,21,LU,3","33,19,UU,3","35,21,ULU,3","35,22,RU,3","49,14,RRUUUUURRRRRDDD,0","54,7,RRRDDDD,0","49,11,DDRUUULLLDDLLL,0","47,8,RRRRRRRRR,0","37,9,RRRRRRRRRRRRR,0","57,13,URUUUUU,0","59,11,UUUUULLLLLUUU,0","60,8,UUULLL,0","55,11,ULLLDD,0","53,13,UUR,0","52,13,DRRUURDR,0","56,4,DLU,0","57,4,RUULL,0","57,1,LLLLLL,0","54,0,LLLLL,0","57,3,LLULLL,0","51,2,LL,4","50,1,LLL,0","52,7,RUUUU,0","48,11,DDDLLLLLUUUULLL,0","50,3,RR,4","52,4,LLL,4","49,3,L,4","48,2,LLL,0","49,7,RR,4","52,6,ULL,4","51,6,LLL,4","45,8,RUURDR,0","49,5,L,4","48,0,LLLLLDDDLLLL,0","36,9,LL,3","39,2,RRRUL,5","35,10,LLU,3","34,7,DR,3","33,8,UU,3","38,3,DDDDLU,5","40,13,DLDDRURDRUULURUULDL,0","46,1,LL,5","47,5,LLLLURRRRULLL,0","59,3,D,0","42,4,LLL,5","41,5,LL,5","40,8,LURRRRRRULLLU,0","41,6,L,0","41,8,RRR,0","40,11,LUL,0","44,10,RRDLL,0","34,11,L,3","39,12,LUL,0","44,13,RRR,0","38,16,UU,0","28,27,RRRULLL,0","35,27,U,0","38,31,UUUU,0","36,32,DRRRRR,0","10,34,R,0","15,34,LDR,0","31,34,RDLLLLLDR,0","38,34,RR,0","40,35,RU,1","38,35,R,0","1,37,R,5","19,38,R,0","9,45,RR,0","32,45,D,2","39,48,DD,1","25,56,UUU,1","42,58,ULD,1","47,39,UUULDDDDDDLUUULLLLLUUU,1","1,41,RRDLDDRURURD,0"]},"31":{"sig":"bljycb","w":63,"h":72,"left":27,"pal":["#6E4422","#DEC59E","#946138","#222129","#BA8456"],"s":["24,71,RULU,0","23,70,UUUUUU,0","22,69,UULURU,0","24,68,UUURRR,0","30,66,LLLLLDDD,0","21,65,UUUUUR,0","32,69,DDLLLLLL,0","26,67,RR,0","29,69,RRDLLLLLUURDRUR,0","22,64,UURDRRRRR,0","24,64,RRRRRRRR,0","28,65,RRRRRRRRR,0","29,67,RDR,0","25,61,DL,0","33,71,UR,0","34,71,RRR,0","24,60,DLU,0","38,71,UURRUU,0","26,62,R,0","26,61,RRRUUURRR,1","28,62,R,0","29,63,RRRRDRU,0","25,60,RRRUULL,1","27,59,LLLLUUU,1","41,67,ULURU,0","24,58,RULURU,1","21,59,RUUUUUUUURR,2","20,52,DDDDRD,2","19,54,ULURU,2","21,53,DD,1","21,52,UUUUURRUUUUL,2","15,47,UURRRRRDDDDDD,2","14,46,UUUUUU,2","15,48,RDRD,2","13,45,UUUUUURRRR,2","30,62,RR,1","30,61,RRRRUUU,1","33,62,RR,0","31,67,URDRRRRRRDRUUU,0","26,53,LDRDDDR,1","33,66,RRRRRUUURRRUU,0","15,44,UUURRRUU,2","23,55,RULURUR,1","22,50,UURRRUUUUUUR,2","24,47,UUUUU,2","31,60,LURRDRUU,1","36,63,LDRRU,0","28,57,RRR,3","24,50,LURRRU,1","27,56,UUU,3","35,61,UURRRRUU,1","29,55,LD,3","31,55,LDL,3","32,56,L,3","20,43,DLLLLUU,2","32,57,RRU,3","25,51,URDDRUUUU,1","33,56,ULU,3","28,54,UUR,3","35,58,U,1","21,45,DRUULU,2","37,61,LUR,0","36,62,RRUUR,0","29,54,UR,3","30,54,RUU,3","17,43,URDRU,2","19,33,LLLDDDDDLLLU,2","28,51,RRUUUUR,1","39,61,DRUURU,0","36,58,URDRU,1","28,50,RUUU,1","14,35,DDRUUUL,2","28,48,D,1","35,56,UUU,3","34,55,UUU,3","33,54,UU,3","32,53,U,3","19,41,UUR,3","20,42,UUR,3","23,41,LLDRR,3","18,36,LDRDL,2","36,56,RULU,1","6,33,RRRRDDDRRRUU,2","7,35,RRULLLLU,2","4,33,LUUUUURRRRR,2","2,32,UUUUUU,2","1,31,UULURU,2","4,30,URDR,2","10,29,DDDLLLLLLURRRRRU,2","6,29,RDRURU,2","6,25,DDLLL,2","5,25,DLL,2","12,31,DDDDL,2","11,34,UUUURR,2","9,27,ULDLU,2","19,38,URR,3","23,38,LLL,3","21,39,RRR,3","22,40,RR,3","10,28,UURDDDR,2","28,47,LLUUUURRRRRR,2","27,46,UUR,2","28,46,URRRR,2","29,46,RRRRRDRUUUUURR,2","36,47,DLLLLLDR,0","17,35,URR,2","29,44,RRRRDRUUUUUURRUUUUUU,2","33,43,ULURU,2","20,35,DLUL,2","35,52,RRRRR,1","39,50,LLLLLLLLDR,1","36,53,RRRRDDRUU,1","15,31,DLDR,4","33,51,RRR,1","37,51,RRR,1","37,54,RRDLDRR,1","13,33,UURUUUUURRRRR,2","13,29,UU,2","12,28,U,2","33,49,RRRRR,1","24,37,DRURDDLDDRURUUURDDDRUUURDDDDLLLDRRRRUUUUU,3","32,40,UUUUUULLLLLLUUUUULLUUURRR,2","33,39,URRU,2","40,59,UURURUUURRUUU,0","45,51,UURUUUUUU,0","20,34,UUUU,2","16,31,DRURDRUULLLLUUURRRRRRU,4","23,36,DLU,3","41,52,UUUUUUUUU,0","40,50,UUUUU,0","39,49,UUUU,0","47,48,UURU,0","47,45,UUUURRUUUU,0","21,36,UURDRU,3","38,46,DLDR,0","42,52,RUUUU,0","44,49,UUUUUUU,0","42,43,DDDDDDDD,0","45,40,DDDDDDDD,0","43,47,UUUU,0","22,30,DDDRRDDDRRRRRRRULLLLLLUUUUULDDLUU,2","46,42,UURRU,0","21,33,UUUURRUU,2","37,46,LURRU,2","36,43,DRURU,2","16,29,URDRURDRURRUU,4","40,44,LU,0","29,28,LLLLU,2","26,27,RRRRRRRRR,2","28,26,RRRRRRRR,2","36,40,LDRRU,2","39,42,UUU,3","38,41,UUU,3","35,36,LDLUUUUUUR,2","27,30,URR,2","27,33,UURUR,2","37,39,UUUUUUUUUU,3","29,31,RUUURDDDDLLLDRRRRUUUUUR,2","40,43,UU,2","40,40,UUU,3","39,38,UUR,3","41,42,UUU,3","38,37,UU,3","43,40,UUURDRDLDDLDLUUU,3","35,33,DDLUUURRUUUUURRRRRU,2","37,28,RRRRRUURRR,2","42,36,ULLL,2","38,34,RR,2","38,33,RRRRR,2","41,34,RR,2","38,32,UUURRRRRR,2","46,38,DRURULLLULLURUR,2","46,32,LLLLLLL,2","44,33,R,2","39,31,UR,2","40,31,RRURRRRRDDDLDDDRR,2","48,34,LDR,2","49,36,RRRUU,2","46,28,LLLU,2","44,27,RRRRU,2","45,29,RR,2","47,28,R,2","51,35,UURR,2","50,35,LUUUUUURRRRRRUUU,2","50,34,UURRR,2","54,34,LDR,2","55,35,UUUURRRD,2","54,33,UULLLLURRRRRR,2","49,28,U,2","53,28,LLLU,2","54,28,UU,2","52,26,LDRRU,2","59,26,DDDDD,2","60,30,UUUU,2","61,31,UUUU,2","57,30,RU,2","56,29,RUUUU,2","56,28,UUU,2","58,28,UU,2","43,23,ULLLL,0","42,23,DLUL,0","42,20,LLDR,0","42,21,RU,0","44,21,UUUULL,0","45,20,UUUULLU,0","46,18,UUUUULL,0","47,16,UUUUUUU,0","49,8,DLUL,0","46,12,UULLLLU,0","45,12,ULL,0","43,13,UR,0","43,9,RRUU,0","48,10,RRU,0","43,19,ULL,0","41,19,R,0","49,11,L,0","44,8,UUUR,0","53,11,LLL,0","48,12,R,0","48,15,UURRRR,0","50,12,RRRRRRR,0","57,10,LLLLLLU,0","53,6,UUUU,0","58,11,LLLL,0","59,9,LLLL,0","54,4,URUL,0","58,10,RR,0","58,12,RRURU,0","50,4,DRUUL,0","43,8,LUUUUU,0","43,7,UUU,0","44,4,UULL,0","43,14,RDRU,0","23,22,LLL,0","20,24,ULUUU,0","18,21,UUUUU,0","19,19,UUUUUULLLL,0","21,24,RUL,0","18,15,ULLL,0","17,20,UUUUUL,0","14,15,UULL,0","14,10,DDLL,0","12,11,RUUULL,0","10,8,UUU,0","9,6,UUUUU,0","15,12,U,0","10,3,UUUL,0","12,3,DDRDL,0","11,1,DDDL,0","18,12,LUUU,0","19,12,UUU,0","18,11,UUULUU,0","20,10,UULU,0","18,7,UUUU,0","20,7,UULU,0","20,4,U,0","12,10,UL,0","9,13,RRUUU,0","8,12,RRUU,0","8,11,RULL,0","7,9,LLLL,0","6,10,LLLL,0","6,11,LLLL,0","1,11,U,0","7,3,RULUR,0","20,2,LL,0","48,6,DRRR,0","2,9,L,0","61,9,L,0","16,18,UULU,0","37,26,RRR,2","46,26,R,2","33,29,DRRULUR,2","62,28,D,2","48,33,UUUU,2","43,31,RRR,2","41,38,RULU,3","15,40,RR,2","48,42,RDLDRD,0","16,46,RRRDLLL,2","32,47,R,1","17,48,RRDLDR,2","17,51,R,2","39,64,R,0","32,68,RRRRR,0","35,70,RRULLLL,0","50,8,RRUUUUUULURRRULL,0","57,34,LUURDRRURU,2","21,18,DDRDLLUUU,0","16,12,UULULUULLLUU,0","2,12,RRRRRU,0","49,5,DRR,0"]},"32":{"sig":"twxi4o","w":59,"h":60,"left":25,"pal":["#5F348C","#A978D6","#8352B5","#FFFDF8","#222129"],"s":["58,53,ULDLUL,0","55,53,LLLLUULUULU,0","57,54,LDLULDL,0","54,48,DDDDLL,0","53,51,LULURU,0","56,48,DDRDLLUUUULLDDD,0","53,46,RULLLL,0","52,47,ULLLLLUUL,0","48,48,URRDRU,0","43,40,RDRRRRRDDDDL,0","50,42,DRRRDLLL,0","41,4,LLLUULDDDRRRRR,1","32,2,LURRRRRD,1","37,7,RURDRUR,1","34,7,URDRUR,1","32,0,LLLLDD,1","42,6,RDDDDDDDDDD,2","42,19,UUUUUUUUUUUUL,2","44,7,DDDDDR,2","37,18,RUUUUURRRUUUUU,2","52,54,R,0","36,3,DDLLLLL,1","47,20,RUUUUULUUULDD,2","48,44,UL,0","35,2,DDLLLLLLL,1","40,8,DDDDLLLLLD,2","31,3,RRRUL,1","31,8,RRRRRRRR,1","39,9,DDLLL,2","48,42,LLL,0","45,14,ULDDDDLDDDDRR,2","46,43,L,0","31,9,RRRRRRR,1","38,10,L,2","36,10,LDL,1","34,10,LLDDDLLLDDDL,1","33,11,D,1","30,3,UULDDLLDDD,1","39,15,URR,2","40,19,UUUUR,2","41,21,UUUUU,2","42,20,DDDDDDRRRRDDL,2","45,27,LLLDDD,2","39,16,DD,2","28,5,DRURDRRRDLLLLLLLL,1","46,15,LDRDDDDDR,2","37,17,UUUULDDDDDLLLL,2","23,1,RRDDLULDLU,1","48,21,DLLLDDDR,2","49,37,LLLLLLDD,0","48,23,LLDR,2","31,10,DL,1","17,4,DDDDD,1","40,20,DDDDDLL,3","25,12,RRRRRR,1","41,22,D,3","41,24,DDDDDLLDDDL,2","39,21,UULLLLD,3","18,6,URRRRRRRRD,1","25,6,LLLLLLDD,1","18,7,DDDDDDD,1","34,12,DLDDDRUURDDDLLLLLLDDDDD,1","25,11,URDRURDRURULLLLLLDDDDDD,1","30,8,LLLLLLULLDDD,1","23,11,UUU,1","16,5,DDDDLL,1","15,6,DDLLDDDDDD,1","46,35,LLLLDDD,0","36,20,DDRUURDDRDLL,3","28,13,LLLDDDD,1","34,19,LLDDDDLL,2","39,26,R,2","21,7,LDDDDD,1","19,9,DDDDDDLL,1","21,8,DD,1","33,24,UUUURDDDDDRRRD,3","28,15,ULD,1","26,14,DDRD,1","26,17,DLDL,1","40,27,DLL,2","39,27,LLDDRDDLLLLDD,2","37,30,LUL,2","24,30,RRRRRRRRRRR,2","22,11,LDDDDD,1","20,13,DDDD,1","12,10,DDDDLLDDD,1","40,33,UUUR,2","42,59,LLLL,0","43,54,DDDDL,0","42,54,DDDLLLL,0","43,53,LULDL,0","37,57,UUUUUL,0","41,58,LLL,0","40,55,LDLUUUUUULL,0","37,51,L,0","38,48,RDDDDDDRRDDL,0","35,49,RURDR,0","35,48,UUUUUULL,0","34,43,DD,0","33,41,RUURRRDDDRRRDLLLLDDDDRRRURRDDDRDDLULDD,0","23,12,LDRD,1","22,14,DDD,1","21,17,DLLLLLLD,1","23,15,D,1","35,26,R,3","42,31,LD,2","42,32,DRUR,0","36,27,DLUL,2","34,26,LLLLLLLLLL,2","41,33,DDLL,0","33,25,L,2","27,20,ULDL,2","32,24,LLLL,2","29,23,LUL,2","31,25,LLLLL,2","28,17,DDDDLL,1","17,14,UUUULLLDDDD,1","35,32,DRURDRRDLLLLLL,2","38,39,DDRUUULL,0","34,28,DL,2","33,27,DLDL,2","32,27,LLLLLDDLLLL,2","26,22,DRDL,2","25,21,DDDLLDDLLLULLUUULD,3","38,35,DDLL,0","36,38,L,0","15,14,UUURDDDDDRRRDLLLLUULLLLDDDDLDD,1","31,31,DRURDDLLLUULL,2","35,37,URRULLLLL,2","32,34,LLLLLLLL,2","34,38,UULLLLL,2","31,35,L,2","29,35,LLLLLL,2","12,18,DDDRUUUULURRDDDDD,1","26,27,DLUL,2","24,28,LLLLLLD,2","23,27,LLL,2","33,37,DL,2","32,37,LLLLUL,2","22,20,LDDDDDRUUUURDDRUUULULLLLLLLDDDD,3","15,20,DDDLLL,1","14,22,LLLDDRRD,1","10,22,DDDRRDDDD,1","11,26,D,1","28,32,RDLLUULLLL,2","23,30,LLLL,2","31,38,DL,2","30,38,LLLL,2","27,37,LLLL,2","29,39,LLL,2","26,36,LLLLL,2","26,32,DLLL,2","23,34,LLLLLDD,2","22,35,LLLDRDRRD,2","25,32,LLLLL,2","22,33,LLLLL,2","22,31,LLLDLLLDD,2","17,34,D,2","14,25,URDRURDDLLLLD,1","15,58,RRDL,0","17,57,L,0","18,57,D,0","18,52,RRDLLLL,0","20,56,DD,0","21,57,UUULD,0","21,52,DRUUL,0","20,51,LLLDLUURRRUUUUULDDDDLL,0","20,48,RULUUUUL,2","19,44,L,2","17,36,LLLL,2","23,47,UUULDDD,2","16,35,LLLL,2","25,40,DDLLL,2","23,38,RRDLLLLL,2","24,40,DLLL,2","23,40,LLLL,2","21,42,LL,2","21,38,LL,2","20,41,L,2","18,30,DL,2","13,28,DRUURRRDDDL,1","16,29,ULDDL,2","16,31,LL,2","14,32,RD,2","22,50,LLURRURD,0","15,34,L,2","14,33,L,2","13,34,LLDD,2","12,36,DDDD,2","10,35,DDDD,2","11,37,DDDL,2","9,37,DD,2","8,38,DDDD,2","9,40,DDDD,2","7,40,DDDD,2","6,42,DDDD,2","5,43,DDLD,2","5,50,UUUU,2","6,47,DDDDLLUUUULD,2","2,48,DDLD,2","3,49,DDD,2","8,43,DDD,2","2,55,UUUU,2","1,54,UULD,2","4,52,RRDLLLD,2","6,54,LLDL,2","7,45,DDD,2","9,49,UULDD,2","13,39,DDD,2","13,43,LLLD,2","10,48,UUULD,2","40,3,L,1","45,8,D,2","11,12,D,1","31,14,LD,1","32,16,LURU,2","47,19,UUU,2","23,17,RDLL,1","45,17,DLDRDL,2","31,22,LURULURUL,2","11,20,D,1","17,20,D,1","20,20,LL,3","19,21,L,3","20,21,DLDRD,4","35,21,DDRDRR,4","43,22,RDLDRDL,2","48,24,DLDD,2","18,27,RUL,2","31,28,LLL,2","43,28,RDL,2","22,29,LLL,2","30,29,LL,2","13,30,DDLD,2","42,34,R,0","48,36,U,0","41,36,LL,0","44,38,DRRRRRDLLLL,0","15,39,D,2","33,39,D,0","35,40,RDL,0","10,42,RRULL,2","18,42,D,2","38,46,LURRRULLL,0","17,46,DD,2","40,47,DD,0","7,49,DRDLDD,2","20,59,LL,0","19,3,LDRRUURDDRRRRRUUUURDD,1","14,41,UUURRULLLD,2","24,46,UUULLLDDD,2","15,57,UUURRDLDRRUURDDDD,0","52,42,LULUUULLLLL,0","45,10,RDL,2","11,46,URUL,2","46,29,LDLLDRRDRDLLDRRRDDLLLL,0"]},"33":{"sig":"17cqz8w","w":49,"h":54,"left":24,"pal":["#2D3440","#FFFDF8","#1E232B","#F07427","#EAE3D5","#465061"],"s":["31,2,LDRDL,0","23,2,UURRRRDRRDLDDD,0","29,3,DDDLLDDDDLLL,0","32,3,DRDRD,0","35,6,DDDDDDDD,0","36,9,DDDDDDLLL,0","34,9,DDDDLLLDDD,0","34,14,LLDD,0","22,5,DDRRUUUUUURR,0","34,7,DLLLLD,0","30,5,DRURDRDLLLLD,0","32,11,UURDDDL,0","23,6,UUULLLL,0","22,4,LLLLLLLDDD,0","14,5,DDDD,0","28,7,DD,0","13,6,DDDLD,0","16,3,RRURRRRU,0","19,1,RRUR,0","28,10,RRD,1","34,25,RRRRRRUUUULLLUUUUUL,0","35,19,RUU,0","26,3,DDRUUULLDDDDRDDDLLLD,0","25,7,DLLLDD,0","31,9,DDDLL,0","29,11,LDL,1","33,16,DRURDDLLLUL,0","28,13,RR,1","41,22,URDDD,0","43,22,DRDRD,0","41,24,U,0","43,24,DDDDD,0","44,25,DDDDDDDDD,0","39,22,DDLLL,0","46,29,UUUL,0","47,28,DDDRD,0","42,25,DDDDDRD,0","41,28,ULURU,2","45,27,DDDRD,0","45,31,DDDDDDD,0","30,14,DLUL,0","36,20,L,0","21,5,LLLLLDDDDD,0","15,8,DDLD,0","13,10,DLD,0","37,22,RDLLUULLLDD,0","27,13,DDRDDDLL,0","47,32,LDDDDDD,0","48,38,UUUUUL,0","47,34,DDDDD,0","48,39,DLLLLL,0","46,39,LLL,0","44,41,RRR,0","34,19,LLLLLL,0","21,6,D,0","21,8,D,0","19,8,UURDDDLLUUULDD,0","17,9,D,0","34,20,LLLL,0","27,11,LLD,1","26,12,DLD,0","26,14,DLLLLLLD,0","24,11,DDDLLLLLD,0","35,22,LDRDL,0","17,11,DRUURDDRUURDDRURDDL,1","41,29,DL,2","39,26,L,0","40,28,DLLLLDD,2","39,27,DL,2","38,27,LUL,0","42,39,UUUL,0","26,17,RULLD,3","42,31,DRDL,0","13,12,RD,0","13,13,LDRD,0","32,22,UL,0","41,31,LLULLDD,2","38,40,UUUUUUUUU,2","18,17,UUULLUUUL,0","15,12,DDDDDD,0","19,16,DRDLD,0","14,14,DDDDD,0","29,20,LD,4","35,26,D,0","41,32,LLDDDDD,2","33,24,DLUL,4","30,21,LDDLLLDD,4","28,22,LLLLDD,4","25,23,DDLLLLLD,4","27,19,DDLL,4","34,26,LLDDDDD,4","39,39,DDLLLLDD,2","32,23,LULDD,4","41,33,LDRDLD,2","13,16,DD,0","34,27,LDRD,4","33,29,DDDDDD,4","25,20,RULULUULDD,3","12,15,DDDDDD,0","13,19,DRDLDL,5","11,16,DDDDDDD,5","10,17,DDDDDDDDDD,5","9,19,DDD,5","37,28,LLDDLD,2","31,25,DDDDDD,4","29,24,LLDDDDDDD,4","8,21,DDRDL,5","17,19,UUUUL,0","18,18,DDLD,0","16,16,DDDDD,0","5,22,RURDDLL,0","4,23,DDDDD,0","3,24,DDDDD,0","2,26,DDDLDDDDD,0","7,24,LLDDDDDLD,0","15,19,D,0","15,21,DD,5","14,22,DLLD,5","11,24,DD,5","30,25,LDRDLD,4","28,25,DDDDDDDDDD,4","30,28,DLD,4","30,30,DDD,4","29,31,DDDRD,4","29,35,DLDRDL,4","36,39,UUUUUURDDDDDDDL,2","2,31,URDDLDDD,0","0,40,UUUU,0","38,42,LLDD,2","6,25,DDDDDLDD,0","4,31,DD,0","3,33,DDDDLDDD,0","9,27,UULL,5","37,43,D,2","7,26,RDD,5","7,27,DD,5","20,19,DRUUUURDDDDRURDDLLLLLLDDD,0","34,32,D,4","26,26,D,4","35,31,DDDLDDDD,4","19,22,DRURDRURDDLLLLDDD,4","32,33,ULDDRDDD,4","31,35,DLDRD,4","33,36,DDLD,4","30,38,DDD,4","31,39,DD,4","35,35,DDDDLLDDDDL,4","32,40,DDLD,4","25,26,DDDDD,4","26,28,DDD,4","13,39,UUUUUUUUUULLLLLDDDDDRRRRDDDDDDRDDDDDDRUURD,4","7,30,DDDDD,0","6,31,DDDLLDDDD,0","3,38,DRD,0","7,37,ULLDDDD,0","7,38,LU,0","36,45,LLLLDDDL,2","24,26,D,4","16,24,URUL,5","17,24,DDDDDD,4","18,25,DDDDDDDD,4","23,26,LLDDDD,4","20,27,DLD,4","20,29,DD,4","19,30,DDDRRDD,4","22,27,RDDD,4","24,28,DDD,4","22,28,DDDDD,4","23,31,DDDDDDDD,4","22,34,DDDDD,4","15,24,LDDRURDDDDD,4","27,32,D,4","26,32,DDDDDRDD,4","25,32,LDDD,4","25,33,D,4","25,35,DDDDDDDD,4","26,38,DD,4","24,36,DDD,4","14,31,UUUURDDDDRRD,4","11,37,UULLL,0","8,36,RRD,0","9,37,LDRRRD,0","29,39,LDDDDDDLLDDDLLLLL,4","29,40,DDDDDDD,4","30,42,DDDD,4","14,38,UUUUUURRDDDDD,4","17,33,DRD,4","17,35,DDDDD,4","35,46,LLDD,2","10,39,LDD,0","12,45,UULD,0","15,33,DDDDDDRDDRRRD,4","34,47,RDDDD,2","36,51,UUURDDDDLLLDLL,3","39,50,LU,3","34,48,DDDL,3","29,52,RRRR,3","11,42,RULULDD,0","32,49,RDLL,3","32,51,LLLLL,3","21,41,DDDDDRUUUUURDDDDDRUUUUUULLLLD,4","27,40,DDDDLLDDDLLLLL,4","31,49,L,2","35,44,LLLLDDDLDLDL,2","30,50,LLLUL,3","14,39,DDRDDRRRRDDDD,4","25,49,LLLL,2","26,50,DLLL,2","25,50,LLL,2","17,45,LURRD,4","13,47,DDD,3","14,47,RRD,2","15,46,RRDD,2","12,48,LDDD,3","12,49,DD,3","14,48,DDD,3","15,48,DD,2","18,46,DD,4","20,48,LD,2","18,49,LLD,2","20,49,D,2","17,50,D,3","13,51,DRRURDDL,3","22,51,LLLULD,2","20,13,LL,1","31,18,LLURUL,0","38,17,DDRDL,0","12,26,RDLL,0","12,28,LLL,0","9,30,RRRDLLLDRRRDL,0","21,31,DL,4","10,33,L,0","27,34,DD,4","43,38,RULURULULD,0","6,35,L,0","20,34,LDRDRDLLLDRRRDL,4","19,36,L,4","40,37,DL,2","41,38,U,0","18,40,RUL,4","34,40,D,4","1,41,RRR,0","26,41,DD,4","14,42,D,0","16,42,RR,4","20,42,DDDD,4","34,42,D,2","27,46,RDLD,4","11,52,R,3","17,52,RR,3","0,31,DDDDRDDDDD,0","10,49,DL,3"]},"34":{"sig":"489drc","w":81,"h":45,"left":23,"pal":["#FCD43C","#F2BE22","#D49812"],"s":["0,16,DDDDDRR,0","1,20,RRDDDDRRRRDDD,0","5,19,LLLLU,0","5,18,LULDL,0","2,15,LDRDL,0","8,14,DDLLLLLU,0","4,20,DDDRRRRRRRD,0","7,10,DDDDDLLL,0","3,14,RRRUU,0","8,17,LDLUL,0","3,10,URRUURDDDDLDDL,0","6,6,RRUUR,0","9,5,DRURDR,0","12,4,LULD,0","12,5,RDRU,0","11,2,RRRURRRR,0","17,0,RRDDDRRRRUUURDDDDLLDDDRR,0","6,19,RDLDR,0","5,20,DDRRRRR,0","0,26,UUUURR,0","1,27,UUUURDDDDDLDRRR,0","5,10,L,0","1,13,DRUU,0","8,9,LURUL,0","3,13,URULL,0","9,9,RULURRDDRRR,0","8,13,UUURRR,0","8,18,DDDRRUURUUUUR,0","9,20,UUUUUURR,0","18,10,UUUUUUUULLL,0","14,4,LURRDD,0","3,25,DDDRRDDD,0","11,12,LULDD,0","10,13,RRRRR,0","12,14,R,0","11,11,RDR,0","12,10,RDR,0","14,12,RR,0","14,10,RDR,0","16,3,RDDD,0","16,4,DDDDDDRDRR,0","6,26,ULL,0","19,4,DDDDDRRR,0","19,10,RRRR,0","20,11,RRRR,0","4,27,URDRDDDDDLL,0","21,1,ULDDRRU,0","10,24,LLDRD,0","8,26,DDDDD,0","7,28,DDDD,0","25,6,DDLLLLUUUULDDDD,0","23,9,RRDDDRRD,0","10,25,RDDDR,0","10,26,DLD,0","13,28,DDDDLLDDDD,1","10,28,DLD,0","6,33,RRRRDDLL,1","9,34,LLD,1","4,34,RRDDRRRD,0","7,37,RDRRRRRRRRR,1","10,39,RRRR,1","11,40,RRRRRRRRRRR,1","10,36,DRRUR,1","13,37,RURDR,1","15,39,RRRRUUUURRRR,1","14,41,RRRRRRRRRRR,1","17,42,RRRRRR,1","18,31,LLDDDDDRRDD,1","23,5,DRURRRRRRR,0","16,30,LLUR,1","25,1,RR,0","26,3,ULDDRRRRRRR,0","28,1,DLDR,0","32,3,LLULD,0","33,4,DLDRD,0","27,11,LUUUUU,0","34,5,DDDDD,0","35,6,DDD,0","27,6,RRRRDD,0","32,7,DDDDLLUUUULLLDDDRRD,0","28,11,DDDR,0","33,8,DD,0","21,38,LD,1","21,39,RRRR,1","23,40,RRR,1","26,41,RUR,1","36,7,D,0","26,36,LLLLLLD,1","21,37,RRRRRR,1","22,38,RRRRRRR,1","26,39,RRRDRUURR,1","18,35,LUUURRRRR,1","19,31,RRRR,1","31,39,R,1","18,34,URRRRRUR,1","25,34,LLLLLL,1","24,35,RRRRDDRRRUURRRRDLLLDRR,1","24,33,RRRRRRRR,1","24,31,RRR,1","25,32,RRRRRR,1","30,34,LLLL,1","37,8,DLD,1","31,34,RRRRRR,1","35,10,DDDDRRRR,1","25,30,RRRRRRRRRR,1","28,31,RRRRRR,1","32,32,R,1","27,29,RRRUUUUURRRR,1","33,33,RRUURRRR,1","38,9,DDRDDRDD,1","34,12,ULDDDDDRR,1","31,16,ULLDRDR,1","30,18,RRRR,1","29,13,URDDRUURDDDDDRRRR,0","34,13,DDRRDRRR,1","31,19,DDDDRRR,1","32,19,DDDRRRRRR,1","33,19,RDLDR,1","35,18,RRR,1","37,17,R,1","35,19,R,1","36,33,URR,1","35,20,DRRR,1","37,33,R,1","40,16,RRRD,1","36,20,RR,1","37,19,R,1","31,29,RRRR,1","31,25,DRUR,1","37,27,LLLLLLD,1","32,28,RRRRDDRR,1","33,26,RRRRR,1","34,25,RRR,1","40,29,LD,1","39,17,DR,1","40,17,RRDDDD,1","41,18,DDDDRRRRRUUUUU,1","36,23,LDRRUR,1","38,28,LDR,1","38,27,RRR,1","39,28,R,1","40,21,DDRRR,1","43,18,DDDRRUUUU,1","44,20,UUUURRR,1","39,19,RDLDDDDR,1","76,44,LURU,2","77,43,UUUULLUUUU,2","76,41,ULLU,2","77,38,LUUUULLLUU,2","77,33,DDDD,2","74,43,DLLLUUU,2","70,43,UUUU,2","72,36,DDDDDDDR,2","71,40,UUU,2","70,38,UUUU,2","71,36,UUU,2","70,33,URU,2","70,31,UUUURRRR,2","73,42,RRULLUUUUURULLUUUURR,2","76,33,LLURRRUU,2","75,31,RUUUUU,2","77,29,UUU,2","71,30,UURDDRUURDDRUUUU,2","78,26,RUUU,2","78,23,DDLLUUUURR,2","80,25,UUUUU,2","77,24,UURRUU,2","76,20,RRURRU,2","74,23,UUULDDDDRRUUUUURRU,2","75,16,DDRUUR,2","74,19,LU,2","74,18,U,2","68,19,DDRRRRUUUURUR,2","70,16,DLDDDRRUU,2","63,17,URRRRRR,1","64,19,UURRRR,1","47,21,UUUU,1","65,19,URD,1","66,21,URUUR,2","67,25,UUUU,2","71,23,LULD,2","68,25,UUU,2","71,22,RDDLLLD,2","49,16,LDDRRRU,1","42,25,ULDDLULD,1","63,18,DDD,1","49,17,RURRDDDDDRRRRUU,1","66,22,DLD,2","66,24,D,2","43,24,D,1","44,25,UU,1","48,20,U,1","61,16,RDDDDDLLLLLUUUUULLLDDLU,1","49,19,RRDD,1","45,25,UU,1","49,20,RD,1","48,25,UUUUR,1","47,22,DDD,1","46,23,DD,1","64,21,URDDLLDD,2","64,23,DDR,2","61,20,LU,1","61,19,UU,1","49,22,RD,1","49,25,UU,1","59,19,DLUURRU,1","51,22,RRDDD,1","58,24,UURRRR,1","62,24,U,2","50,24,D,1","60,24,RULLD,1","51,23,RD,1","51,24,D,1","54,23,U,1","63,25,LLLLLD,2","57,25,UUU,1","55,22,RD,1","55,25,UU,1","56,24,DD,1","56,29,URUU,2","54,25,U,1","62,26,RD,2","61,26,LLDD,2","60,29,UURR,2","58,27,DDDD,2","57,29,DDDD,2","56,30,DDDDDDRRDD,2","64,31,UUUUURRRRRRRRRRUR,2","59,29,DDD,2","63,28,LLDD,2","60,31,U,2","63,29,LDDD,2","63,30,DDRD,2","61,31,DDD,2","60,32,D,2","62,35,UUR,2","59,33,LDDRURDRDD,2","63,38,UULDD,2","61,38,D,2","15,6,DLLLDRRRD,0","17,7,DD,0","29,9,LUR,0","31,9,D,0","36,13,RRULLUR,1","10,15,DDD,0","37,15,RR,1","58,16,RR,1","71,17,UR,2","56,18,LUR,1","58,17,R,1","70,19,U,2","54,19,RDLLU,1","38,25,U,1","70,25,RRR,2","12,26,D,0","42,26,RRRRRRRRRRRRR,1","28,28,R,1","11,29,RDLLDRR,1","9,31,DR,1","14,31,RDLDRDLLLDRRR,1","12,33,R,1","57,34,D,2","30,35,LDR,1","74,38,U,2","29,26,D,1","64,38,UUUULD,2","2,31,URRDLDDRR,0","56,38,URDDDRURUUURDDDDRRUR,2","78,16,RDR,2","77,17,RDR,2"]},"35":{"sig":"1rg0jrp","w":67,"h":83,"left":42,"pal":["#F25663","#A8A4A0","#5D9CE6","#84807D","#3A7BD5","#E63946","#C65E14","#5F5B58","#C22334"],"s":["32,1,DDDDDDLLLLDDDDLL,0","30,4,RDLDR,0","33,0,DRDLD,0","29,8,DRUR,0","33,4,DDDRRRRRDDDDD,0","27,7,DDDL,1","26,8,DLDLDDLLDD,1","27,16,ULLUUUU,0","21,14,DD,1","20,15,DDLDDDDD,1","18,20,DDDLDDRRRRRRDD,1","25,21,ULLLLLDDDDLL,1","30,14,LLLLUU,0","33,17,LLLLLLLLLLLL,0","31,9,DDRUUURDDDRUUURDDDRUUURDDDDLLLLLLLLLLDRRRRRRRRRR,0","37,5,DLLLUU,0","36,4,DLUUL,0","22,18,LDLU,1","25,19,LLL,0","23,18,RRRDRURD,0","32,16,LULDLULD,0","31,14,RDRURDR,0","33,16,RDRUR,0","35,14,RDRUR,0","38,13,RDRUR,0","21,21,DR,1","22,21,RRDDDDDRRR,1","26,20,R,1","16,28,DDRUUUU,1","18,26,RRRRDDD,1","31,19,LLURRRD,0","18,27,RRRDD,1","26,21,RDLLDR,1","18,28,DDDDRRR,1","16,31,RDDDD,1","16,32,DDDDRRR,1","25,24,DRUR,1","27,25,RUUUUURRRRRDDDR,1","19,28,RDLDR,1","26,27,LLDDLDDLLLL,1","39,7,DDDDRR,1","41,12,LL,0","19,33,L,1","33,18,DRUR,0","29,21,DDDRUUURRDD,1","31,22,D,1","18,34,DRURURD,1","40,8,DRDRD,1","36,17,DRUURURD,0","43,11,DD,1","44,12,DDD,1","35,19,RRRUURRRRUUURDD,0","24,30,DDLLD,1","29,25,RDLDR,2","28,26,DLD,2","34,20,DDRD,1","35,20,DRUR,1","25,28,RDD,1","25,29,DD,2","16,40,UUURR,3","19,37,RRRRDDDRRR,3","29,28,L,2","31,24,RR,2","21,35,LDRRRRDDDRR,3","31,26,UR,2","25,32,DDLLLDR,4","30,28,RRRRRRRRRRDDD,4","29,35,UUUULLLDDDDDDRRR,4","31,27,RRRRRUURDDRR,4","17,38,RDLDRD,3","19,40,URUL,3","39,18,RR,0","39,19,R,0","32,26,RURUR,4","17,41,DR,3","16,41,DDRDRUR,3","29,30,LLURRRDDDDDD,4","22,38,LDDDDD,3","22,39,DDDRRR,3","26,41,LLL,3","20,40,DLDRD,3","31,29,DDDDDRR,4","45,17,ULDLDLD,5","36,24,R,3","36,22,DRRRRR,1","28,35,UUULDDDDRRRRRRRRR,4","31,35,RRR,4","0,64,RURRUURRR,5","4,60,RURDRDR,5","4,63,URDRUR,5","7,63,RRRUUUUUURRRRR,5","6,58,RRUUURR,5","9,54,RURURUR,5","13,50,RRRRDDDRD,5","14,49,RR,5","15,48,R,5","7,59,RRUUURR,5","32,29,DDDDRRRR,4","34,34,RDRUR,4","44,18,R,5","38,24,RRRRRDDDD,3","38,20,RRRRR,1","43,19,RRR,5","37,21,DRURDRURDR,1","42,21,RDRUURD,3","42,23,RRRRRRRDDDDDD,3","45,22,RRRU,3","33,29,RDLDDR,4","34,31,RRRRUURDDDRR,4","35,32,RRRDDDDDD,4","37,35,D,4","19,44,RRRRR,3","22,43,RRRRURRRRR,3","42,30,UUUUULLLLDRRRDDDDD,4","46,18,RULU,3","18,45,LDRDD,3","19,45,RRDD,3","11,63,UUUUURR,5","12,63,URULUR,5","12,59,RRUR,5","13,56,LULU,5","19,46,RDLD,3","16,47,RDDRRRRRDDDDLLLDD,5","50,28,DDDLLLLDDDDRRR,3","20,48,RRURD,3","49,30,LLUUUUURULLLLDD,3","15,52,LURRD,5","12,53,DRDRDR,5","13,52,DRRRD,5","17,54,DDD,5","14,54,RDRDDD,5","18,55,DDDDDDDR,5","17,58,DDD,5","14,62,UURDDRR,5","22,45,DR,3","23,45,RD,3","30,37,RDLDR,4","32,42,ULLLLUUURDDRRRRD,3","32,37,RRRRRDDD,4","25,44,DDDDDRRRR,3","24,47,DDDDDDDD,3","23,49,DDD,3","23,53,DDDDDDDDDRR,3","22,61,UUUUUUULLDD,3","24,63,RRR,3","45,25,RDLD,3","44,27,DDD,3","43,29,DDDDDD,3","46,27,DLD,3","46,29,DLD,3","44,31,DDD,3","45,32,DDDDDDLLLLLDDDD,3","26,44,DR,3","33,39,LURRDD,4","27,43,DRRR,3","28,43,RRRRRRRR,3","26,46,DDRRRRRRDDD,3","27,46,DRRRRRRRRRRRR,3","28,45,DRRRRRRRRR,3","29,45,RRURRRR,3","32,45,RRRRR,3","36,44,RUR,3","25,50,DDDRRRRRRDDD,3","33,82,UUUUUULL,6","30,76,URULUR,6","29,74,UUUUUUR,6","27,70,UULURRDDDDD,6","33,75,LURRDDD,6","34,72,LLLL,6","36,71,LLLLLL,6","32,73,RRRR,6","32,80,UULUR,6","31,69,LD,6","35,69,LDLULDL,6","38,70,LULDL,6","39,70,ULUR,6","30,65,LDRDL,7","27,66,R,7","28,65,LUR,7","28,62,LLURRRRR,7","26,50,DDRR,3","28,63,RRRRUUURRR,7","29,64,RRRRUUURRRR,7","30,51,RULLLLDRRDRR,3","30,59,LLLUULLLDDDDR,3","47,32,R,3","48,33,LDRRUURDDD,3","25,54,DDRRRDDRR,3","41,39,DRURDR,3","44,39,RRR,3","30,56,UULLLLDRRRDDRRRRR,3","33,48,RR,3","31,65,DDRRRRRR,7","33,65,LD,7","33,66,RUR,7","35,66,RUR,7","37,66,RRUURR,7","38,63,LDRD,7","38,67,R,6","33,49,R,3","44,35,DDLLLLLDDDDLLLLDRRRRDDDLDRRRR,3","48,36,LDDLUU,3","41,41,RRRRRRRRRDDD,3","41,42,RRRRRRDDDDD,3","32,52,DDDDRRR,3","34,62,RDLDRRUURRRRR,7","39,63,RRRUR,7","25,60,UURDDRRRRRUURR,3","33,50,RRR,3","35,49,RURDR,3","40,43,DDRRRRRDDD,3","38,48,RRURRRURDDD,3","45,44,LLLLURRRRRDD,3","46,46,D,3","33,51,RRRRRR,3","33,52,DDRRRRR,3","37,50,RRR,3","33,55,RRR,3","34,52,DR,3","35,52,RDR,3","37,52,R,3","38,53,R,3","39,52,RR,3","40,51,RUR,3","32,59,RRRUURRRRR,3","48,42,RDDD,3","48,43,DDD,3","49,46,DDD,7","48,47,DDDDDLLDDD,7","50,47,DDRRDDRRDDDDD,8","38,61,RULUR,7","37,59,DLUURRRRR,7","42,59,UUUUULLURRRDDDDDDRR,7","40,61,R,7","40,60,URDR,7","42,61,RR,7","43,60,R,7","55,52,DDRRDDD,8","49,50,DDDLDDD,8","47,53,DD,7","50,50,RDDDDDDD,8","50,51,DDDDDD,8","49,54,DDD,8","46,57,LLDR,7","52,52,RDDDDD,8","52,55,UU,8","52,56,DDDDDLLDR,8","52,62,RRRR,8","58,55,DDDD,8","59,56,DDRDDD,8","59,59,DDD,8","45,49,DRUURDDDLLDDDDDRRDDDD,7","48,57,DDD,8","54,63,RRR,8","50,59,DRUULLDDD,8","61,59,DDR,8","63,61,D,8","58,62,UULUULLLLDDDRRRRD,8","58,63,RRRR,8","63,63,R,8","29,5,D,0","29,11,RUL,0","26,16,LLULURU,0","41,14,DLDR,0","45,15,R,3","23,16,L,0","48,20,LU,3","46,20,DR,3","23,22,DLLDRR,1","34,26,R,4","48,29,UUU,3","37,30,LLURR,4","21,30,R,1","42,31,DDDDDR,3","24,33,L,3","41,36,LLURRULLURR,4","25,35,D,4","25,37,DR,3","27,38,D,4","35,38,RDLDR,4","27,40,D,3","33,42,R,3","43,48,LLDRRD,3","30,49,R,3","39,49,R,3","18,50,RRRDLLLDRRR,3","44,50,DLDRDDDD,7","41,57,ULLLURRR,7","55,55,RDLDR,8","7,56,D,5","19,56,DDDDD,5","15,59,RDD,5","56,59,LLDRR,8","9,60,L,5","47,62,URDR,8","8,62,R,5","29,62,RR,7","60,62,RR,8","66,64,LU,8","26,64,L,3","41,65,DLDD,6","25,66,R,6","31,68,RRRRRR,6","38,72,UL,6","45,40,RRRUUURDRDLDR,3","34,80,UURUURULUR,6","20,57,RDD,3","21,55,D,3","37,74,UULL,6","49,36,RD,3"]},"36":{"sig":"1m2ra0w","w":58,"h":72,"left":14,"pal":["#E63946","#FCD43C","#2D3440","#E8E2D5","#F2BE22","#84807D","#5F5B58","#C22334"],"s":["16,11,RRRRUUUURRRDD,0","22,8,LDDDRR,0","21,6,RRURRRRR,0","22,9,DRRD,0","24,4,RRRRRDDLLDDDDD,0","25,3,RRRRR,0","26,2,RURDR,0","32,3,DDDDDDD,0","33,4,DDRRRDDRRD,0","24,7,URRDDDDD,0","25,7,D,0","25,11,UULU,0","19,12,RRDDDDDDRRRRRRDDLLL,1","20,15,ULUR,1","19,15,DRDLD,1","26,19,LLLLLD,1","31,6,UUL,0","20,18,DD,1","30,5,D,0","19,19,D,1","39,9,DD,0","40,10,D,0","28,9,RRULLURRRDDDLLLD,0","22,12,RRRDDRRRDD,1","23,15,URULLDDDDRR,1","26,12,DRRRRRDDD,1","27,12,RRRRRRRR,1","15,23,UURRRR,2","14,22,DDDRRR,2","25,24,LLLLLLLLLL,2","16,22,DRRRRR,2","28,22,LLLLLLLLLLL,2","22,23,RRRRDD,2","20,21,RRRRRRRRRR,2","26,17,LUR,1","37,11,LLLUUULURRDDDRRRD,0","23,16,RURRRDDRRRRR,1","16,26,DDDRRUULURRRRRRDDDDLL,3","32,13,DDDRRR,1","33,13,RRRRURD,1","29,18,LDRDL,1","19,27,DDDDDLL,3","37,14,LLLLDRRRRDDDDD,4","38,14,DDDDDD,4","20,27,D,3","17,31,RULLDD,3","31,19,ULDD,1","21,27,RDLDLD,3","29,22,RRRRDDRRRR,2","27,23,RD,2","27,24,DRRUURRRD,2","20,32,URD,3","16,33,RDLDRD,0","15,34,DDDDDDDDLDDD,3","16,36,DDDDRR,0","36,16,DDDDLLLLLDRRRRRRRRRRRD,4","43,22,DDD,2","18,33,DDDDDLDRRRRR,0","19,33,RR,0","24,28,DDDD,3","25,27,LUUR,2","25,26,RRRDDDDD,3","26,27,RDDDD,3","26,30,UUL,3","25,29,DDD,3","26,31,DRRRR,3","22,32,URD,3","19,34,RRRURRRRRDDD,0","29,26,DDDDDRRR,3","20,37,LURUL,0","26,38,LLLLLLL,0","23,37,LLURUL,0","23,41,LLLLLLL,0","19,40,RRRRRR,0","23,39,RRRDR,0","15,43,DRDLDLD,3","23,36,RDRUULLURRRDDDRRR,0","35,22,LDRRURRRD,2","16,42,DRRRRR,3","17,42,RRRRRDR,3","23,42,RRRRRRRRRRRR,3","32,37,DLLLLLDRDDLLLL,0","35,29,LLLLLUUUURRRRRRR,2","30,30,RRRR,3","37,23,RDD,2","32,28,L,3","31,26,DRRRRRRRRR,3","33,28,RRRDR,3","32,26,R,3","37,28,RRR,3","15,47,DD,3","14,48,D,3","19,44,LL,3","34,26,RRRRRR,3","28,33,DDDR,0","29,33,DDRDDR,0","17,45,RRR,3","20,44,RDRURD,3","40,30,RUUUUUUURDD,3","30,33,DRRRRRDDRRRR,0","31,32,RR,3","31,33,RRRRRDDRR,0","33,31,RDRURDR,3","24,49,LLLLUUULLLL,3","35,30,RRRR,3","37,31,RRRRD,3","38,29,RR,3","16,47,RRRDD,3","17,49,LURRD,3","25,48,UULLLLDRRRDLLL,3","24,43,DDRUUR,3","15,52,LURUL,0","13,50,DDDDDDDD,3","12,58,DRDLDR,3","30,40,RRRRRULLLLLLDDR,0","15,55,LURUL,0","35,38,LLUULLURRRDDRRDDDD,0","26,44,DRUUR,3","18,50,RDLD,0","17,53,ULURUL,0","16,53,DRDLD,0","16,58,LLURUL,0","18,57,LL,0","24,56,LLLLLLL,0","20,50,DDDDRRR,0","37,33,DRUR,0","19,52,DDDRR,0","22,55,R,0","26,46,DDD,3","28,44,DRUURD,3","21,53,URDRUULLURRRDDDDR,0","24,55,R,0","39,34,DRRDDDDDDLLLUUUULDDDD,0","41,33,LDR,0","42,34,DDDDDDDDLLDD,3","42,46,LLLLLLLLLLUULURRDDRR,3","43,42,DDDD,3","14,59,RRDDDDR,3","28,47,DRURDRUULLLLDDDRRRRRUURRRRRRDDRRUURR,3","15,61,ULDDRDLLL,3","13,62,L,3","11,62,LLLLDDDDLLLLURRRUU,5","1,69,DRUUUR,5","10,64,ULDLU,5","6,71,LULLUU,5","12,66,LURULU,5","9,67,ULURRDDR,5","7,69,LLLUU,5","0,71,RRRR,5","4,63,DRU,5","7,70,L,5","7,71,RRRR,6","8,67,LLLDRRRR,5","20,58,RULLDLL,0","17,59,DDDRRRR,3","43,47,DD,3","14,64,LDRRRRRRR,6","25,49,DRRRRDD,3","18,59,DDR,3","25,51,RRRDD,0","11,70,LULDLU,5","10,68,RRR,6","17,70,ULLLLLL,6","12,67,RRRRRRR,6","25,53,URRDLD,0","14,68,RRR,6","20,59,LD,3","15,64,RRRRRRDDD,6","18,63,RRRRR,3","20,60,DRRDRRRR,3","21,59,DRRRR,3","23,61,RRR,3","30,52,UURDD,7","27,54,RRRRR,7","29,53,RRRUUURRRRR,7","27,58,ULLURR,7","26,55,RRDDD,7","26,58,LLLLDRRRRDRR,7","13,66,RRRRRRRD,6","12,70,RRRR,6","12,71,RRRRRRUUUR,6","33,57,UUUUUU,7","30,57,URDRUULLLDDDRRRRR,7","34,51,RRRRR,7","38,50,RRRRRDD,7","44,50,DDDDDDD,3","28,59,L,3","22,64,RDLD,6","34,52,RD,7","34,53,DDDRRRRDDRRRR,7","34,57,RRRD,7","20,68,RRRDD,6","22,67,RRDDD,6","23,66,RRRRRRRR,6","24,63,RRRRRR,3","24,64,DRRR,6","25,64,RRRRRR,6","28,65,RRRRRRR,6","30,59,L,3","19,71,RRULLURRRDDRRRUUUURRDDD,6","26,68,DD,6","27,61,DRRR,3","26,71,RRRR,6","28,61,RRRR,3","29,60,RRRR,3","31,59,RRRDDDDRR,3","40,51,RRDLDLDDDRUURURD,7","28,67,DDDRR,6","33,61,DDLDRRRRDDDDDD,3","40,52,LDDDDDRRRUURDDD,7","32,66,RRRDD,6","35,62,R,3","35,61,R,3","44,58,RDDDDD,3","37,59,RD,3","35,60,URDRD,3","29,67,RRRRRD,6","39,59,D,3","40,59,RD,3","40,60,D,3","30,69,LURRDD,6","44,59,DDDD,3","31,71,RRRR,6","36,71,RR,6","41,63,RUUUUR,3","43,60,DDD,3","39,63,UULDDDDDD,6","41,61,D,3","40,62,D,3","46,62,RRRD,6","50,62,DDDDDD,6","49,64,DDDDDR,6","52,64,UULD,6","53,63,DDRD,6","51,64,DDDD,6","46,65,UURR,6","53,68,LUUU,6","47,67,UUUR,6","53,66,DRRD,6","48,68,UUU,6","53,69,D,6","51,71,LURURDDR,6","45,64,D,6","37,62,DDDDDDRRUUUURRRRRDDDDD,3","48,70,U,6","40,65,D,6","46,68,U,6","47,70,UU,6","46,70,U,6","43,65,DD,6","41,65,RDD,6","41,66,D,6","40,67,DD,6","41,68,DD,6","38,70,LURRD,6","28,0,RD,0","30,1,DRD,0","29,11,RRRRUU,0","37,9,L,0","29,14,RDLDR,1","34,17,RDLLDRR,4","23,20,L,1","41,22,L,2","40,23,DLDR,2","31,24,L,2","18,25,RRRRR,2","38,32,RR,3","40,36,DLDRDLDR,0","31,41,RRRR,0","36,42,RRRDLLLLLDRRR,3","41,43,RDLDR,3","38,44,RDR,3","30,45,R,3","36,45,RR,3","39,47,D,3","37,49,LLLLURRRR,3","42,48,LDR,3","38,52,LLDRRDLLLDRRR,7","18,53,DD,0","22,57,R,0","35,58,R,7","6,62,L,5","31,63,UR,3","35,70,LLLURRR,6","32,68,R,6","43,71,LURULUR,6","54,68,DDDRRULUR,6","48,71,LLLLURUUUUR,6","19,8,DLDR,0","40,70,DR,6","49,70,D,6"]},"37":{"sig":"hqlrsz","w":62,"h":65,"left":16,"pal":["#2A2C34","#ECE6DA","#454854","#18191F","#3A3E4A","#6E4422"],"s":["3,64,UUUUUUUUUU,0","9,58,LLLDDDDDDLL,0","4,62,DRUUUUUU,0","4,61,UUUUURRR,0","10,61,LDDDLL,0","8,63,LUUUUR,0","9,59,RUUUUU,0","6,57,RRRUUUUUU,0","10,53,UUUULL,0","8,56,UUULLLUULLUU,0","8,62,UURR,0","9,50,LLUUURRR,0","10,48,LL,0","4,50,U,0","6,52,RRULLUUUULL,0","5,50,UULLU,0","0,45,RULURRDDDRR,0","7,45,LLDRR,0","3,45,UURRRRR,0","4,45,URRRRDDRRRUU,0","9,40,LLLDDLLL,1","0,42,RRURULU,1","1,39,DLDR,1","0,39,UUUUURRRRR,1","8,41,LD,1","8,42,RRRRRRUUURDDRRRU,1","9,41,RURDRU,1","13,41,UULU,1","1,38,UR,1","2,38,RRUUUR,1","10,44,DLUURRRRR,0","14,44,LDDLUU,0","17,46,LULDLU,0","0,30,DRDLD,2","1,33,RRRR,1","2,32,UUURRRR,2","1,30,UUUUURR,2","0,26,DDD,2","16,44,L,0","8,39,RRU,3","11,39,UURRRR,1","13,38,RR,1","6,38,DRUU,3","9,38,LU,3","9,37,RUU,3","3,32,URDRUR,2","3,30,RRR,2","15,43,RRRRDD,0","15,42,RRRRRUUURRRRD,1","19,41,U,1","17,45,URDDRR,0","3,39,RDDRUUUURURRRU,1","2,28,UURRRRRR,2","4,25,RRRRR,2","6,24,RRRRRRRRRRRR,4","7,23,RRRRRRRRRRR,4","9,22,RRRRR,4","6,35,UUR,3","6,32,RRR,2","10,21,RRUR,4","13,21,RRRRRRRRRUUU,4","15,22,RRRRDR,4","8,35,LURR,3","8,33,RR,3","13,19,RDRU,4","7,31,RRR,2","10,32,RRRRRR,0","20,22,R,4","14,18,RRURRR,4","3,28,URRRRRRRRRRR,2","4,28,RRRRRR,2","24,43,LLLLDD,0","17,16,RR,4","9,26,RRRRR,2","10,25,RRRRRR,2","15,36,LLLL,1","11,35,RRRR,1","18,15,RRR,4","21,44,RRRRRRR,0","20,14,RRRRRRR,4","7,30,URDR,2","9,29,RRRR,2","11,28,RRR,2","21,13,RRUR,4","21,45,DRRRRR,0","22,45,RRRRRRD,0","10,30,RR,2","24,13,RRRRRRDDRUUUUU,4","11,31,RRRRRRDRRR,0","13,30,RRRRRDRRRDRR,0","14,29,RUR,0","16,29,RRRRRR,0","19,30,RRRDRRR,0","24,11,RRRRRDRU,4","25,10,RRRUUR,4","11,33,DR,1","29,7,RRRRDDDDDD,4","12,33,RRR,1","31,6,RRRDDDDDDD,4","13,34,RR,1","17,37,LDDDR,1","21,42,RRR,1","22,41,LURRDRRRRR,1","16,36,RR,3","25,43,RRRR,0","25,42,RRRRRRRRRRR,1","16,35,R,3","18,37,R,3","24,20,LUUUURRUR,4","19,38,LLDRR,3","16,34,URR,3","17,34,RR,3","18,35,R,3","24,19,R,4","28,14,RDLLDLDLLDRR,4","27,18,URUR,4","29,48,DRUULLLDRDLDR,0","28,53,URDRUULLLDDDDDRRRRRUUURDDDDLLLLLLDDD,0","28,58,DDDLDDDRR,0","29,63,LURRDDRRR,0","29,60,DRRR,0","30,54,LLDRRRUUUUUUR,0","33,58,LLLLD,0","31,60,LURRR,0","33,63,LULD,0","32,60,R,0","32,50,DDRUUUULLUR,0","32,44,LLLDD,0","30,43,RRR,0","30,45,R,0","30,46,R,3","24,33,LLLLDDDDDR,1","24,32,RRRRRRR,0","21,37,UR,1","28,37,LLLLLLD,1","23,38,RRRRR,1","28,34,LLLLLLLD,1","22,35,R,1","23,36,R,1","25,40,URRR,1","24,35,RDR,1","26,40,RRRDRRR,1","25,33,RRR,1","26,35,RR,1","27,36,R,1","32,46,URRR,3","33,44,RRRRRR,3","34,43,RRRRRRR,3","33,47,URRR,0","36,45,RRRRRRRR,3","37,46,RRRRRRRRRR,3","40,44,RRRRU,3","15,27,UR,2","16,27,RRR,0","17,28,R,0","19,28,RRUURRRRR,0","27,25,LLLLLLLDD,0","30,38,LD,3","38,4,RRDLLLUURRRR,4","30,40,RRRRRRRRRRR,1","33,41,RRRRDRR,1","30,39,RR,3","38,41,RRRRURRU,1","40,42,RRRURRRRU,1","44,42,RRRRRUU,1","44,5,LDLDLU,4","48,40,D,1","23,30,RR,0","29,37,UR,3","30,37,RRR,3","31,38,RR,3","41,8,LUULLLLDDDRR,4","24,27,LLD,0","23,29,UR,0","24,29,RRDDRRRR,0","30,35,LURRRRRRRRRRRRRRRR,1","56,64,LLLLLLUUU,0","56,63,RULU,0","51,63,RRRRU,0","57,53,DDDDDDDD,0","56,60,UULLUUUU,0","54,62,LLLUUUULUU,0","56,57,LUUUU,0","56,56,UUUURUUU,0","55,61,UULLUUUUUU,0","54,53,URURU,0","53,60,RDLLUUUU,0","51,47,DDDRRRR,0","54,51,LLLDDLU,0","50,51,UUUU,0","56,49,LLLLUURRRR,0","53,48,RRR,0","57,48,U,0","57,46,LURU,3","55,46,LLUUU,3","57,43,RDDRUU,3","56,44,U,3","45,35,LLLLLLLLLLLLLLDRR,1","59,42,RRUUUUUU,1","54,45,RU,3","54,44,U,3","60,39,DLDR,1","60,33,LLLDDDRRRDD,1","50,44,DDRR,3","52,45,LURU,3","32,27,LLLLLLLD,0","26,28,RRRRRR,0","27,26,RURDR,0","30,25,RRRR,0","31,26,RRRRRRRR,0","33,29,LLLLLLD,0","28,30,RRR,0","31,31,RRRRRRRR,0","32,30,RR,0","59,39,UULLLLLUU,1","53,33,DDDDDDRRRRRDDD,1","53,40,DRURDRURDDLLLLLUU,1","48,46,RUUURR,3","45,43,RDLDRRUURDD,3","46,35,UULLLLLLLLLLLLLLURRR,1","58,35,URR,1","59,35,R,1","51,42,LU,1","51,40,D,1","56,36,LUUU,1","56,35,UU,1","54,34,U,1","52,39,UUUUUU,1","51,39,U,3","36,32,RRRR,0","34,36,DDDRUUURDDDRUUURDDDRUUURDDDRUUURRDLDDRURUURDDDDRUUUU,1","33,28,UR,0","36,27,LDLD,0","59,32,LLLLU,3","37,28,LDLD,0","36,30,RUR,0","38,30,RRRRR,0","37,27,RRRRUURR,0","38,28,RRR,0","39,29,RRRUUURRRR,0","51,37,U,3","59,31,LLLU,3","57,30,RRUU,3","58,29,LURU,3","47,39,UUUUUU,1","44,25,RRRRR,0","48,39,URDRU,3","54,32,U,3","48,37,URDRUUU,3","51,35,UU,3","53,32,UUU,3","54,30,RUUUURR,3","54,29,UU,3","52,32,UUUU,3","51,32,U,3","37,24,LLDRRRRRD,0","51,30,U,3","51,28,U,0","50,33,LURUU,3","48,35,RULUUURUURUU,3","43,2,L,4","45,4,D,4","37,8,RUL,5","39,7,DD,4","32,8,LLDRRDDDDD,4","29,9,DR,4","37,13,LLURRULL,5","25,12,RRR,4","22,15,RR,4","22,16,LLDRR,4","18,20,LLURRRRRULLLL,4","19,20,RR,4","17,25,R,2","17,26,RRU,0","59,27,ULU,3","47,26,RRDLLLLLLDRRR,0","56,27,R,3","47,28,RR,0","56,29,U,3","43,29,RRRRRDLLLLDRR,0","40,31,RRRDRRR,0","41,32,R,0","29,33,RR,3","61,35,U,1","1,35,RRDLL,1","54,38,RRRR,1","42,43,R,3","29,50,R,0","52,52,R,0","51,57,URULLURRU,0","4,53,DRRRDLLL,0","50,60,U,0","33,61,D,0","10,63,U,0","40,0,LDRRDLLLLLDDDLLLL,4","38,24,ULLLURRULL,5","41,4,DRUURDR,4","50,25,DRURDDRURURRR,0","36,17,RULURRDDDLLDRDLLUUUUUURRRUUUULLLUUUU,5","34,4,RU,4","38,22,UUU,5","3,53,UR,0"]},"38":{"sig":"fzfe60","w":81,"h":59,"left":26,"pal":["#3A404A","#2D3440","#E63946","#6E4422"],"s":["75,54,UUUUUUUUUUU,0","70,53,RURDRURD,0","73,55,RULLDDLLLLLL,0","76,53,UUUUUUUUUUU,0","77,52,UUUUUUUU,0","67,55,RURDRURD,0","70,57,LLLLLLDRRR,0","78,50,URULU,0","79,47,ULURULU,0","80,46,UUULURUL,0","77,43,URULU,0","70,47,DRDLDRDLD,0","65,56,LLLUUUU,0","72,51,RULURULU,0","72,45,DLD,0","74,37,DDDDDDDDDDDDDD,0","73,47,UU,0","60,57,DRURDRU,0","68,49,RDLDRDLDR,0","69,46,DDLLDDDDDD,0","66,51,DLDRDLDR,0","71,42,DLDRDLD,0","80,40,LLUUUR,0","80,39,LURUULLUU,0","75,42,UU,0","61,56,LLDDLUUUUUULLLLLLU,0","79,35,UULLLLLUUURRULLL,0","75,28,LULDLDL,0","76,41,UULUUULLLLL,0","61,55,LLUUUUUU,0","64,55,LURULU,0","77,39,UUUUULLLLL,0","72,44,RUUUUULLL,0","76,38,UUULLLLLL,0","72,43,UUL,0","64,52,UUU,0","78,32,LLLU,0","65,48,DDD,0","66,48,DD,0","72,40,L,0","63,51,UU,0","61,49,DDDDDL,0","60,53,UUUUUR,0","62,51,UU,0","57,56,DL,0","73,38,ULLL,0","70,38,RR,0","56,56,LLULUL,0","56,54,LDRRUULLLLL,0","69,36,UUUUUULLDDDDRDL,0","51,54,UUUUUUUUUUUU,0","50,53,UUUUULLLUUUULUUUUU,0","53,51,RUURDDRRRUUUUULLLUUU,0","59,48,U,0","57,45,LUUUUUUUUUUUU,0","49,51,UUL,0","64,1,DDDDLLL,1","63,1,ULDLUL,1","59,4,RRRRUU,1","62,2,DLULULUL,1","60,5,LLULDL,1","65,2,DD,1","60,3,LLLLLUU,1","56,4,LLLL,1","59,2,LLLU,1","58,1,LULLLL,1","48,3,RRRRRRUU,1","55,5,LLLLULLLLLLD,1","44,5,UUUULDDD,1","48,2,U,1","50,0,DRURDRDLLLLU,1","52,6,RDRURDRU,2","57,9,DDLUUUL,2","54,8,LLLLDRRRRRDDLLLL,2","51,10,RRR,2","50,7,RR,2","49,6,RR,2","65,26,RDRURDRR,0","65,27,LL,0","70,31,DDDRUUURDDRUUULLLULLLL,0","58,16,RULULURUL,2","56,12,LLDDDDDRR,2","56,16,LUUURDDRDDR,2","59,17,DDRDDLLLLLLDRR,2","57,20,RR,2","64,24,DDLUUL,0","52,24,RUUUUUUUUUUUU,2","52,12,LDRDL,2","62,25,DDDDRDDLLUUUUUULL,2","51,15,R,2","59,22,R,2","61,24,LLUR,2","52,44,UUUURUURDDDLDDDDLDDDDDRUURRRDDRUUULLLLURUUUURUUUUULL,0","61,43,UUUURURUUUURDDDDDLDLDDDDRUUURURDDLDDRURUUUULUUUUURUUL,2","46,23,RRRRRRUUUUUUU,2","3,52,URDRURDRU,0","5,50,ULDLLUUUU,0","1,49,UUULUUUUUURRRRRUUUUULLLLU,0","4,53,RRDDRRRUUUU,0","7,53,DRUUUULLUUUUUU,0","10,55,UUUUUUUUUUU,0","11,46,DRDLDDDRRRRDLLDLULD,0","9,50,UUUUUUUUUU,0","15,54,ULDLDLULD,0","22,56,LLLLLLLLLLL,0","8,56,RRDRRRDRRRRRRRRR,0","24,52,DDDDDLLLLLLLLLL,0","13,48,RDLLDRRRRDDDDDLL,0","23,56,UUU,0","3,49,UUURDDRUUULLLLUURRRRRUU,0","8,45,DDDDL,0","20,53,UUUUULDLLLLU,0","7,48,U,0","7,46,UURULU,0","8,42,UUURRUU,0","7,41,UUUU,0","1,33,RDRU,0","2,32,RURDRUU,0","0,39,U,0","17,55,RRRRRU,0","3,38,LLDRRRUULL,0","4,36,LL,0","21,49,DDDDDLLLLURRUUULDDLUU,0","22,53,UUUUUUU,0","23,52,URULURULU,0","21,48,U,0","52,25,LUL,2","65,33,LULLLLUUUUUUL,0","58,22,LDRDLDRDL,2","50,13,DLUL,2","50,15,LLLLLL,2","48,14,LLLL,2","47,13,LLLLLDD,2","43,14,DDDD,2","48,20,RRRUUUU,2","50,16,LLLLLLDDDLLLL,2","8,38,RULULURU,0","7,34,URU,0","7,32,URULU,0","27,52,DRDLDLDL,0","30,45,DDDDLLLLLDDDDDD,0","32,49,DLLLLLLDDDD,0","50,21,RDLLLLL,2","31,46,DRDLD,0","47,21,RR,2","10,35,LDRRUUUUUUUUU,0","31,51,LD,0","8,29,RDDDDDRUUUUUULLLURURDRU,0","10,25,RRRRRRULLLL,0","18,25,LDLLLLLL,0","46,19,URDRURDRUULLLLLDD,2","33,48,UUUU,0","32,46,UU,0","31,45,U,0","34,45,U,0","50,25,LLLLLLDDD,2","24,47,ULURU,0","25,48,URDRU,0","18,26,DLLLLLL,0","41,13,L,2","41,14,DDRDDL,2","41,17,LLLLLLLLLL,2","40,18,LLLLLDDDD,2","39,19,LLLDDDDD,2","43,27,DLDLDRD,2","40,14,DDLLLLLLLLLL,2","12,30,DDDDDRUUUUURDDDDRUUUURRDLDDRURUURRULLLLLLLLURRRRRRRRUU,0","19,27,UU,0","30,44,LDDLLLLURRRULUULDDL,0","36,15,RRRU,2","23,44,LURULU,2","39,13,LLL,3","39,12,LURU,3","38,10,U,3","39,9,ULLLLLLLLLL,3","30,12,RRRRRRRUUU,3","32,11,URDRURDRUULLLLLDDLL,3","25,9,DRURDRRRULLULLLLDDLU,3","23,13,UURRRRRDDDLLL,3","25,12,L,3","26,12,RDLLL,3","14,43,URDDRRRRRRUU,2","21,40,DLDDLLLLUULUUU,2","51,26,LLLLLDDDLLLD,2","23,41,RDDRUURRRDDRUUULLLLLLLUUU,2","21,39,U,2","51,27,LLLLDDDLLLD,2","43,31,DDDDLLDDDD,2","50,28,LLDDDLLLDDD,2","38,14,LLLDLLLLLLU,3","20,40,LURUURU,2","37,24,DDDRD,2","19,38,LURURURU,2","34,18,LLLLULULDDDDDDLL,2","26,20,RUUU,2","26,21,R,2","16,36,DDDDRDDRRULUULUUURURURURUL,2","44,36,DLULDDDDL,2","38,38,UULLLLLLLLLLLLLLLLUUUUUUUU,2","39,34,UUURDDDDDDDDD,2","38,34,LLLDRRRRDDDDD,2","17,35,URURUURRUUUU,2","21,26,U,0","28,30,LDDDDDRUUUURDDDDRUUURDDDRUUURDDDRUUURDRURDRUULLLLLLLLULULUULLLLLLUU,0","38,39,DD,2","29,37,LDDRURURDRURDRURDRURDDLDRD,2","32,43,RRULLLDLUUUURRRRRDDD,2","39,30,LULULUUULUULUUUULLLLLDDDDLLL,2","49,0,LL,1","50,5,LLLL,1","40,10,D,3","35,13,LLLLLLU,3","34,14,LLLL,3","26,19,U,2","54,18,RRRRDLLLLDRR,2","32,24,LLLLLLLULURUU,2","30,20,RRRDLLLDRRRDL,2","61,23,U,2","31,23,L,2","55,23,RDLDRDL,2","22,24,LLLLL,0","35,26,LULLLLLLLLLLUL,2","34,24,L,2","49,24,LLLL,2","29,26,LLLLLLU,2","36,29,LLLLURRRULLULL,2","45,26,DD,2","32,27,L,2","56,31,ULULLLURRRULL,0","58,30,RULLLURRRULLL,2","26,30,LLLURRRRULLLL,2","56,32,LULULLLU,0","64,30,DRRULUL,0","37,30,LLLLL,2","51,34,RRRRULULULLLU,0","57,32,RRULLU,2","77,30,DL,0","25,33,LLURRRULLL,2","53,33,LULLLU,0","68,33,UU,0","42,34,LURUL,2","47,32,L,2","51,33,LLLU,0","4,33,RDL,0","46,34,U,2","57,37,UUUU,0","63,33,LLLLL,2","23,35,RUL,2","25,34,RDL,0","52,36,RRRULLLLLULLL,0","61,36,LLLURRRRULLLL,2","47,35,RRDRRDRDLLLLL,0","0,36,DRU,0","50,37,LLUL,0","61,38,LLURRRU,2","27,39,LLLLURRRRULLLL,2","47,37,L,0","14,41,UU,2","52,39,LLLLL,0","60,42,UUUL,2","31,40,RRRDLLL,2","50,42,LLLURRRRULLLL,0","1,41,RRRRDLLLL,0","41,41,LL,2","40,42,LL,2","48,47,URRULLURRULLL,0","5,44,LLL,0","28,47,RDL,0","50,47,L,0","27,51,RRDL,0","30,53,L,0","6,40,UUUUUUUUUUUULDLDL,0","68,24,LLLDRRRRDRRRDLDLLLLLLLL,0","44,0,RDDRURDDLL,1","45,35,L,2","37,42,L,2","44,32,DD,2"]},"39":{"sig":"1ekh53u","w":56,"h":56,"left":46,"pal":["#E87E26","#3B302A","#C65E14","#F59E42","#222129","#F0E6D6"],"s":["54,0,DDDDDDLLL,0","54,12,UUUUUL,0","53,8,DDDDDDDDDD,0","53,0,DDDDLLLLLLD,0","52,1,DDLULDL,0","52,7,LDDDD,0","52,8,DDDDL,0","49,6,RDD,0","53,5,LLLLLD,0","50,9,DDDDDD,1","47,6,DLL,0","46,6,ULDL,0","48,7,RDDDDD,1","51,17,UUUURDDDDDL,0","44,7,LLDDLLLDD,0","48,8,D,1","47,8,DLD,1","46,8,LLLDDLLDDLLLLL,0","48,10,LDLD,1","48,11,DDDDDD,1","47,12,DLD,1","47,14,DD,1","49,13,DDDRD,1","38,10,DLL,0","44,13,UUURUL,0","45,11,DDD,1","53,19,DDLL,0","52,19,DLL,0","48,18,RDRR,0","42,12,URD,1","44,14,DRRDL,0","43,13,DDDDDLLDDDDRRRDDDLLLLL,0","49,20,DDDDD,0","50,21,DDD,0","48,20,ULLLLLLDDRRRDDD,0","48,21,DD,0","53,22,LLD,2","39,13,RRRD,0","42,15,DDLLLLLL,0","51,24,RRDDDDD,2","53,30,LLLLLLDDDLLLLLL,2","41,14,DDLLLL,0","55,27,ULU,2","46,23,UUURDDDDDDL,0","52,31,LLLLD,2","54,28,U,2","51,26,DDDRUUUULLDDDDLLL,2","37,13,R,0","40,14,DLLLLDLL,0","36,14,RRR,0","36,13,LLLLLDDDDD,0","49,26,DDLLLDDLL,2","40,18,DDLLDD,0","39,18,DLL,0","38,18,LLDL,0","35,14,DLULD,0","32,17,UUU,0","33,16,DRD,0","48,24,DDDL,0","46,27,LL,0","46,24,DLDLL,0","42,23,RD,0","40,24,RR,0","35,23,RRRRRR,0","29,24,RRRRRRRRRR,0","37,20,DDLLLDLLL,0","42,26,LLLLLL,0","38,25,LLLDDLLLLL,0","36,20,DLUL,0","45,28,LLLL,0","34,21,LLDLLLLL,0","30,23,LLLDDDLL,0","34,19,LLLLLL,0","33,20,LLLDLLL,0","29,20,LLLDDDLL,0","28,24,DD,0","45,29,LLLL,2","30,13,LLDL,3","27,13,LLL,3","46,31,DLL,2","29,14,RDDLLL,0","42,31,RRR,2","43,30,LL,0","43,32,LL,2","41,31,LDLDL,0","40,33,DR,2","29,15,L,0","27,15,LULDL,3","24,14,LULD,3","30,17,DLLLL,0","27,19,LLLLDD,0","1,1,URDDDD,3","1,6,UUUU,3","6,3,LLLDDLD,3","8,7,UUULLLL,3","29,17,LLL,0","26,16,LDL,3","3,6,DDDDDDD,3","1,7,RDDD,3","1,8,DDDD,3","2,11,DDDDD,3","24,16,LULD,3","4,5,RRRD,1","25,18,L,0","4,6,DDDDDDD,3","7,7,DRDLD,1","6,6,LD,3","6,7,D,1","5,8,DDDDDD,1","3,14,RDLD,3","6,9,DDDDDDLDDD,1","9,6,URDDDD,3","4,16,DDDD,3","9,8,U,3","9,9,DDDDDD,1","8,10,DDD,1","7,11,D,1","7,13,DDDD,1","8,14,DD,1","6,16,D,1","11,11,UL,1","10,11,DD,1","3,17,LDDD,3","3,18,DDDD,3","2,21,D,3","13,11,UL,3","11,13,URU,1","36,28,RUL,4","43,27,LLLDDDL,0","39,31,LUL,4","5,19,D,3","12,13,RDLD,3","51,32,LDLDLLLDRDL,2","46,37,LLL,5","45,38,LLLLLL,5","44,39,LLLDDDLL,5","45,34,LLLDLLLLLD,2","8,17,DLLD,3","38,28,URDDL,4","37,29,LDL,4","10,14,RDLD,1","9,16,DDDD,3","8,20,ULDL,3","39,37,RRURRRRULL,5","10,17,DD,3","17,11,ULUL,3","4,21,RRD,3","15,10,DD,3","16,11,D,3","21,13,DDDDDD,3","33,25,RDLLULLLDDD,0","14,13,DDDD,3","13,22,UUUUUUU,3","7,21,DD,3","18,16,UUULLL,3","9,25,LULLULULD,3","3,23,DLDLD,3","0,26,D,3","0,28,RRD,3","2,30,RRRRRDLLD,3","11,16,RDDD,3","11,17,DDD,3","10,20,DLD,3","12,20,DDDDD,3","11,21,DDDDD,3","8,21,DDRD,3","10,22,DDD,3","23,18,ULDD,3","40,43,LL,5","19,18,UUUUURULULDL,3","20,14,DDDDD,3","3,25,DDDRRRRRRDDLD,3","5,33,RDRRRDD,5","39,44,LLLLLLLL,5","15,14,RRDDDDDDD,3","16,15,LD,3","16,16,DLD,3","14,18,D,3","18,17,DDRD,3","18,20,DDLLLDDD,3","24,21,URDDLLLLLDD,0","38,45,LLDLLLL,5","32,45,RRR,5","34,30,UULLLLDD,0","40,39,DDL,5","31,29,DDDDDLDDDRUURUURDDRUUULLUUURDDRRDDDDDLLLDDLLLLDDDLLLL,0","21,24,URDRRRRD,0","25,25,LLLLDDDD,0","7,25,LLLDRRRRRRDD,3","15,21,RULLD,3","14,22,D,3","13,23,DDDLDLD,3","14,24,DD,3","24,26,LDDDDDRUUUURDDDDRUUUURRDLDDDRUURDDDLLLLLLDDDDDLLL,0","39,39,DLLLLDDDLLL,5","20,20,RRDLLLD,3","40,36,LLDDDLLLLDDDLL,5","19,23,D,0","9,37,RRRD,5","17,23,LD,3","19,26,URDD,0","18,23,DLD,0","16,25,DLDLLDDD,0","18,25,D,0","7,33,URDRRDDDRRRDDDRUUUULLLUUULLURRRRRRDD,0","12,40,RRRRRRD,5","36,47,LLLL,2","35,48,LLLLL,2","13,41,RRRRDD,5","32,40,DRUULLLLDD,5","34,49,LLL,2","30,49,LL,4","33,50,LLLLL,2","19,28,ULLDRDDDDDLUUUULDDDD,0","14,42,RRD,5","31,45,DDL,5","30,51,RDD,4","31,54,LLL,4","28,52,RRD,4","26,51,RRR,4","26,53,RRR,4","25,52,RR,4","20,28,DLD,4","29,48,LL,4","29,47,LLL,2","26,49,RDL,4","24,51,R,4","12,34,UURDDRRRRRRDD,0","30,44,DLLL,2","31,43,LLDL,5","30,41,URDDLLLDLDL,2","30,46,LL,5","27,46,LUL,2","15,35,DDDDRUUUURRDLDDDRUURDD,0","23,39,RRRRULLLLLD,5","25,46,DL,5","26,48,LLL,4","27,40,LLLLLLD,0","20,41,DD,5","19,43,D,5","22,49,RRRD,4","22,48,L,5","23,47,L,5","21,42,DDDRUUUURDDDDRDLLLDL,5","3,1,DRR,3","40,10,D,0","44,16,DRRRDLLL,0","35,17,D,0","16,18,DL,3","33,18,L,0","45,20,LL,0","39,22,RUL,0","5,24,L,3","2,26,DL,3","31,26,L,0","9,27,LLLLL,3","16,27,DLDD,4","14,28,DD,0","35,28,D,4","8,29,LLLLL,3","11,29,RDLL,0","22,28,DDLDRDLLLDRRRD,0","4,32,UL,3","30,31,DDLLLLLLDRRRR,0","36,31,RD,4","14,32,D,0","36,32,DRDR,0","20,35,DRRULUL,0","29,34,DLLLLLDRRRRRD,0","36,34,D,0","8,36,UL,5","28,37,LLLL,0","34,37,L,0","33,38,RRRRUL,5","10,38,RDR,5","43,40,L,5","37,43,LURRULL,5","27,42,LLL,0","24,43,D,5","26,43,L,0","19,46,RUL,5","24,53,R,4","25,55,R,4","22,26,D,0","16,44,RDRUUURUURUURD,5","25,54,RRDRRR,4","11,6,DDDRRURDDDD,3"]},"40":{"sig":"1nsapbm","w":60,"h":57,"left":24,"pal":["#F2BE22","#FCD43C","#EFECE6","#2B9E8F","#4CC2B2","#2D9C4A","#1F7A38","#3A7BD5","#2359A8"],"s":["54,5,DLULD,0","53,4,LLLLDDDD,0","51,6,ULDDRRRDDDDDL,0","52,3,LULDL,0","50,1,LLLDDDDDD,0","54,12,UUUUU,0","49,2,LDDDD,0","50,8,RRDDDLLLLL,0","51,9,DLLLLLLU,0","55,8,DDDD,0","48,0,LLLLLLLDDDD,0","46,1,LLLLD,1","45,2,LLDLD,1","45,5,RULURU,0","54,13,LLLLLLLLLL,0","51,12,LLLLLULLLDD,0","50,9,LLLLUUULL,0","45,7,DLLLDDDDDLL,0","44,7,LUL,0","42,7,LL,0","52,16,RURUL,0","52,17,LLLLL,0","51,18,LDLUL,0","44,5,ULDL,0","46,15,RRRRRRUL,0","47,16,RRRR,0","39,3,LURUR,1","50,14,LLL,0","46,14,LLLDDDDDDL,0","37,3,DDDDD,1","36,4,DDDD,1","35,6,DDDD,1","40,2,DDLLDDDD,1","40,6,RULLDD,1","39,8,RRDDDDLLLL,0","37,10,DRURDRUULLLLDDD,0","35,11,DDDRRURRDDD,0","38,14,DLD,0","38,16,DD,0","46,19,UUU,0","47,18,DD,0","48,19,D,0","36,15,D,0","45,15,LDDD,0","45,16,DDDLD,0","42,14,LLDDDD,0","39,17,D,0","41,19,UUUURDDDD,0","22,11,DDD,2","21,12,DDDDDD,2","23,13,DDLDD,2","24,14,DDDRDDDRRD,2","23,16,DDLD,2","20,20,DRRRUURU,2","24,20,DRRDL,3","22,20,LULLUUURU,2","18,18,DDLD,2","17,23,RRUUU,4","18,21,DLLDLD,4","18,24,LL,4","15,25,LDDLD,4","16,25,R,4","16,26,L,4","20,27,LLLLL,3","14,28,RRRRDDDDD,3","22,30,UUUULLLLL,3","21,27,DDDDDDRR,3","18,25,RRRR,3","21,23,LDL,3","23,24,LL,3","12,29,RRRRRDDDLLLLL,4","15,30,RDLLL,3","14,30,LLDLD,3","40,19,LDDRDRD,0","39,22,D,2","40,23,DDDD,2","38,20,DDLDRD,5","39,24,DDDDD,2","20,28,LDD,3","20,33,UUUU,3","19,31,DDDRRRDDD,3","43,25,LULDDRRD,5","11,33,LDDD,3","9,35,DDLDLD,3","10,37,DLDLD,3","11,34,DDDDDDDD,3","10,39,DDDDDLLLLU,3","12,38,UUUUU,3","23,23,LURRDDDDDD,3","23,25,DDDDRRRRDDD,3","17,36,UUULLLL,3","18,34,DRD,3","18,36,DRDLDR,3","7,43,URDRUULLULDDLDDDD,3","4,44,DDDDLLD,3","42,27,LDDDD,5","40,28,DDDD,5","36,26,LURUR,2","29,25,ULUUL,3","13,34,D,3","42,28,DD,5","38,25,LD,2","38,26,DD,2","14,34,DDDDDDDDD,3","13,36,DDD,3","12,45,UUUUUU,3","11,43,DDLD,3","16,41,UUUUUUUL,3","17,37,DDDR,3","13,40,DDDDR,3","15,35,DDDDDDDRRURR,3","19,40,RRRRRRUUR,3","44,27,DLD,2","44,29,RDDD,6","46,30,DDDDDDDRR,6","44,30,LDDD,6","47,32,DDDDRRDD,6","50,37,DDLLULLDDD,6","51,38,DDLLDDRRR,6","42,31,DLDRD,6","44,31,DDRDDDDLLLLD,6","50,41,RRRDDDDRRDD,6","56,46,DDD,6","47,39,DDD,6","48,40,DDDDDDDD,6","57,48,DRDL,6","9,47,UULLLDRRD,3","9,50,ULLLLLL,7","7,47,LLDRRRRRURRRRRD,3","28,26,ULUULLDRDDRDL,3","11,46,RRRRRDD,3","25,25,DDDRRRRRRDD,3","39,30,D,5","52,43,DLULD,6","49,43,DDDDD,6","54,46,D,6","30,32,UUULDDDDLLDDDLUUUUUULLLDRRDDDDDDRR,3","43,34,RDDLLLLDDLLLLDD,6","53,46,DD,6","45,38,DD,6","52,45,D,6","38,29,DDLLLLLLU,5","3,52,DRURDRUULLL,7","2,51,LDRD,7","7,51,DDDLLLL,7","7,55,LLLL,7","1,53,DRD,7","43,35,LLLLDDLLLLDD,6","31,33,URRRRRRRR,5","30,35,UU,5","44,38,LD,6","44,39,DDDDD,6","42,38,DDDDD,6","45,41,DDDDD,6","43,40,DDDDLLLLLDD,6","46,42,DDDDDLLLD,6","47,43,DDDD,6","51,45,LDDDR,6","51,46,DRD,6","56,50,LULD,8","59,51,LLLLLLLLUULLD,6","50,50,DDD,8","40,33,LLLLLLLLDD,6","31,34,DD,5","10,49,D,7","18,42,RDLD,3","59,52,LLLLLLLDDDRR,6","15,43,DRURD,3","51,52,DDDDRRR,8","17,46,ULLLL,3","9,51,DDDD,7","10,51,D,7","20,41,RDLD,3","38,40,DDDRUUURDDDRUUUULLLLDDDD,6","55,53,R,8","54,53,LDR,8","33,37,UUU,5","32,36,D,5","55,56,RULUR,8","34,35,U,5","14,48,LLLDDDD,3","34,37,URUURRRRRR,6","29,34,LD,3","29,35,DDDDD,5","28,36,D,5","30,36,DDDD,5","31,37,DD,5","12,55,LURRULLL,7","10,54,D,7","23,43,UULDDL,3","19,44,RRRDLLLLD,3","48,49,D,8","17,47,D,3","49,51,LD,8","49,52,DDD,8","50,54,D,8","41,45,RRRDLLLLULDD,6","12,49,DDRRDD,7","14,50,LURRDDD,7","18,47,D,3","24,41,D,3","19,46,DD,3","16,49,DD,7","33,42,UUUUR,6","34,44,UUUUU,6","35,40,D,6","36,41,D,6","35,42,DDDD,6","36,43,D,6","37,44,DLD,6","37,46,DD,6","38,47,D,6","47,49,DDDDDD,8","48,53,DD,8","17,49,RD,7","17,50,D,7","28,38,DDDD,5","25,41,DDDLLDD,5","27,38,DDLD,5","27,41,DLD,5","47,48,LDDDDDDD,6","41,48,RULLD,6","20,46,DD,3","21,47,UR,5","17,53,UL,8","42,50,RRURD,8","44,52,UR,8","45,52,DDLLD,8","44,53,LULD,8","14,54,D,8","15,55,URUL,8","32,38,DD,5","31,40,DDDDD,6","18,51,DRURD,8","32,41,DDDDRRD,6","19,49,DRRDD,7","27,43,RD,6","20,49,RRRRD,8","27,44,LD,6","24,46,URDRD,6","17,54,D,8","36,48,ULD,6","25,48,ULLLDL,6","30,41,DDDD,6","21,55,UULLL,8","22,50,RDLD,8","18,54,DRURD,8","29,41,DDDD,5","27,45,RDDD,6","27,46,DD,6","43,49,LLLLD,8","41,50,LDDDDD,8","41,55,RULUUURR,8","38,49,DDDDDD,8","39,51,DDD,8","22,53,DD,8","25,49,D,8","33,46,LD,6","29,46,RRDD,6","33,48,URD,6","37,49,DDD,8","26,51,DLUL,8","23,52,RDLD,8","36,49,DDDLLLLD,8","30,48,ULD,6","26,48,DD,6","25,55,RUULDLD,8","27,50,DDDDD,8","35,49,LLLLD,8","29,49,RD,8","29,50,DD,8","36,54,D,8","30,51,DD,8","34,56,UURDDR,8","32,50,RRRDLLLLD,8","30,54,D,8","48,7,DL,0","43,10,RUL,0","45,12,L,0","20,18,U,2","26,18,D,2","46,20,L,0","30,26,LDR,3","28,29,DDD,3","22,31,DRRDDLDRDLDRD,3","48,33,DDR,6","20,35,RDLDRDRRDR,3","37,35,RDLL,6","20,38,DRR,3","33,44,U,6","54,43,D,6","3,46,D,3","24,48,L,6","44,48,R,6","54,48,R,6","52,49,RDL,8","13,52,L,7","57,53,D,8","13,55,DRRRRRRRRRRRR,8","3,56,L,7","10,56,L,7","11,56,R,8","2,50,RRRRRRDDDDDDLLLL,7","29,53,DDLUUUUUUL,8","31,53,DRDRUURRRRDDDRRRRRRRURDRRRRR,8","31,55,DRR,8","26,56,RRRR,8","35,27,DRURDDLLLULDDRRRR,5"]},"41":{"sig":"1kc5zbi","w":44,"h":74,"left":20,"pal":["#1B756A","#F4C430","#2B9E8F","#A978D6","#8352B5","#F585A1","#2D9C4A","#FCD43C"],"s":["37,67,LURU,0","36,65,UUUUUU,0","38,65,ULURU,0","35,67,DLLLLLLLLL,0","37,62,UUUULLLLLLURR,0","34,69,LDLULDL,0","34,67,LLLLUUUUULLL,0","25,63,DDDDDDRRRRR,0","31,71,LLLLLLLL,0","29,70,LLLLLU,0","34,64,DDRUUUUUL,0","39,64,UUUUUUUU,0","40,63,UUUUURRU,0","32,65,UURDDDLLUUUUUUL,0","30,61,LUL,0","28,61,LLLLL,0","40,57,RURU,0","40,56,URUUUUUUUUU,0","42,54,UUUUUUU,0","38,61,UUUU,0","18,73,RRRRR,0","41,61,UU,0","35,51,RRRRRDDD,1","39,55,ULDDL,1","34,63,ULUURRULLLLLLU,0","30,58,ULLLLLL,0","27,63,DDDRUUURDDDDLLLUUUUULL,0","23,70,ULDDLU,0","41,45,LLLLLL,0","39,53,UL,1","38,53,LUL,1","20,71,UUUUU,0","21,69,UU,0","37,55,UL,1","33,53,RRR,1","35,52,LLLLLUU,1","36,55,DLLLLL,1","24,68,UUUUULL,0","23,62,LLLLLLLLLLL,0","23,66,DDLUUURULL,0","21,66,ULL,0","21,63,LL,0","20,64,LLLLLLLLL,0","18,63,LLLLLLLU,0","34,46,RRRRRRDDDD,0","19,71,LURUL,0","31,50,DRRRURRRRR,1","33,55,RURD,1","33,54,LLLLLL,1","32,53,LLLUUULL,1","32,55,LLLLL,1","30,56,LLLLLLUUU,1","13,66,RRRRRRDDL,0","18,65,LLLLLLLLL,0","8,68,RURUL,0","8,67,LLURRUURRUL,0","18,67,LDLLLLLLL,0","7,65,LLULU,0","3,63,UUUU,2","2,61,UUUUU,2","1,58,UUU,2","5,63,UUUUU,2","4,62,UUUULUUULUUUUUU,2","12,71,RRDRUULLLLLU,0","1,54,UUUUU,2","6,64,RUUUUUUU,2","6,63,UUUUUU,2","8,63,UUUUUU,2","17,70,ULLLLLL,0","16,71,U,0","39,49,UULLLL,0","33,47,DDRRRRRULLLLU,0","10,59,DLDRDL,2","9,57,RDLD,2","22,61,LLLLLUU,0","5,57,LU,2","27,60,LLLLLLUUU,0","3,54,U,1","28,59,ULDLLLLLUU,0","5,56,RU,1","26,58,LLLU,0","5,52,DRDLDL,1","4,54,UUUU,1","3,52,U,1","3,50,UUUUUUURRRR,2","12,52,DDDDLLLLL,1","26,55,LUUUUU,1","26,50,DDDD,1","1,47,DRUUU,2","40,44,U,0","37,41,DDDRR,0","39,43,LUUU,0","39,42,U,0","20,60,LLU,0","36,44,UUU,0","8,54,RRRDLLLLUURRRRU,1","20,59,LUU,0","20,58,U,0","33,50,LUUUUU,1","23,56,LLLLUUUU,1","33,46,UURRUU,0","31,49,ULDLU,0","23,55,UUUUU,1","11,61,RRRRRUUURRU,2","24,52,UU,1","14,59,LLDLUURRU,0","31,47,LURU,0","6,52,RULLURRRDDRRUU,1","15,59,DLL,0","9,51,U,1","22,55,LLUUUUU,1","37,40,ULLUULLLLLL,2","34,36,LLUL,2","36,40,LDL,2","31,36,LLLLLL,2","22,54,LURU,1","34,43,ULLLLLL,0","21,52,URU,1","6,48,LLDRRRRUU,2","34,40,UULDL,2","17,57,LLDLU,0","31,38,R,2","13,56,UUU,1","33,41,UL,2","32,41,LUUL,2","30,38,LDL,2","17,56,RUUU,1","15,55,RDLLU,1","27,49,RULLDLLLLLLUUUU,0","33,43,LDLULLLLUUUUURUL,2","11,51,U,1","30,45,ULLLLUUUULLLLU,2","10,48,UURDDDLLU,2","17,55,ULLLUUUU,1","13,52,U,1","12,51,U,1","38,7,RULLLLL,3","39,11,RULUR,4","34,8,RURDRU,3","39,14,RULUR,4","41,17,UUUUR,4","34,7,LDL,3","43,16,UUU,4","37,18,RRRRRUUUU,4","41,19,LLLLL,4","35,12,RURDRU,4","36,13,RDRU,4","31,9,RRRRR,3","38,10,ULDL,4","39,20,LLLL,4","39,16,RU,4","35,17,RRRRR,4","39,15,LDL,4","37,15,LDL,4","34,15,RUR,4","30,17,RRUUUURRR,4","35,11,UL,4","32,19,RUUUUUR,4","31,18,R,4","33,10,L,3","29,11,RRRRR,3","31,10,LU,3","34,12,LLLLL,4","31,8,LULLLLLL,3","29,6,LLLLL,5","19,0,RRRRRDDDDRRR,5","26,3,LURUL,5","23,1,DLUL,5","33,20,RURUR,4","31,13,LLLUUURUULLLLLLDDDDDRRRRDLLLLL,3","33,21,LLLL,6","23,3,DLLLLLL,5","22,3,LLLLLL,5","21,2,LLL,5","32,20,LL,6","15,3,DDDDDDL,5","14,10,RRUUUUUU,5","20,1,LL,5","31,19,L,6","14,4,DDDDL,5","26,15,LLLL,5","4,47,RRULLUURRRRUUU,2","7,48,UUURRRRRU,2","29,14,DRURDDLL,3","19,6,RRRULLLLDDDDDDL,5","24,16,LLL,5","17,13,RRRRRUUUUU,5","4,42,RRRUUUURRRU,2","4,41,RRUU,2","19,10,DRUULURRDDDDLLLLL,5","16,11,L,5","8,37,RU,2","9,42,UUURDDDDLDRRUUUUUU,2","30,35,LLLUULLLLL,2","31,34,LLL,2","32,22,DLLL,6","31,25,LLDLUUU,6","26,26,RUU,6","31,22,LL,6","28,33,RULUR,2","30,33,RUUUULL,2","30,32,UULLUUUR,2","17,15,RRDRURULLLLLULULUL,5","14,13,LULULLLLULLLLLL,7","1,9,DLDDD,7","2,8,DRRRRU,7","3,15,DRURDRURDRURDRURDRURDRUULLLLLLLLLLLLLLD,7","25,34,RDL,2","22,38,UUURDDDDRUUUUUL,2","26,32,R,2","29,47,UULLLLUUUULLLLLURUUUUUUUL,0","20,17,RRR,6","23,31,RRRR,2","23,32,RR,2","20,23,UUURRRUUL,6","22,19,LL,6","21,18,L,6","21,48,UUURUURDDDLDDRURDRURRRULLLLUUUULLLLLUUURUUUUULL,2","27,30,UL,2","25,30,R,2","27,28,ULLLL,2","26,28,LLLLL,2","25,29,LLLL,2","24,30,LLLL,2","22,32,ULLL,2","17,32,RRRR,2","19,33,LL,2","13,34,RDDDLLDRRRRRRRULLLLU,2","22,22,LURRDDLL,6","22,24,RDDLLL,6","22,27,LLLLL,2","22,25,LL,6","21,24,L,6","15,34,DRDRRRULLULUUURULLDDDLL,2","13,32,R,2","17,26,LLL,6","20,29,UL,2","14,31,L,2","18,31,URULLLL,2","18,28,LLLL,2","16,27,LL,2","1,18,UUURDDDDRRRRRDLL,7","13,28,UUURRRUL,2","15,23,LLL,6","11,23,URRRUL,6","14,24,L,6","11,21,RURULUUR,7","16,2,RU,5","17,10,UUUUU,5","28,9,LLLL,5","27,12,LLLURRRULLL,5","12,13,LULLLLULLLLLL,7","10,13,LLLLULLLLL,7","1,13,RRRR,7","34,18,UU,4","7,18,RRRRULLLLLLLL,7","6,18,LLL,7","11,19,LLL,7","10,20,LL,7","12,25,U,6","30,28,L,2","13,36,U,2","26,39,LURUL,2","8,40,U,2","12,39,RRRRRRDLLLLLL,2","28,40,RRDLL,2","12,42,RRRRRRULLLLLL,2","12,43,RRRRRRRRR,2","21,44,LLLLLLLL,2","6,45,L,2","13,46,RRRRRRULLLLLL,2","9,47,UL,2","12,46,DRRRRRRRDLLLL,2","19,49,LLLLLULL,2","13,49,L,2","18,52,LLLURRRRULLLL,1","28,53,LURUL,1","17,53,LL,1","12,57,L,2","34,57,RRR,0","32,60,DD,0","16,67,LLLLUL,0","16,72,RU,0","8,8,RRULLLDDRRRRURDRDLLLL,7","9,6,LLLLDDLLURU,7","27,2,DRDRDLLLLLLDDLLLL,5","12,29,RRDLLDDDDDDLL,2","29,72,LLLLDLULLLLLL,0","42,11,URDDLLUUUULLL,4","31,24,LL,6","30,27,U,6"]},"42":{"sig":"fd8uyq","w":77,"h":74,"left":39,"pal":["#DBD6CC","#F07427","#222129","#5F5B58","#84807D","#EFECE6","#2359A8","#3A7BD5"],"s":["65,3,DDDDRRDL,0","62,1,LLULDDRRRRRD,0","63,3,LLLLLLDD,0","64,5,ULLLLLLDDDDDDDDDD,0","58,2,UULLLDDDDD,0","56,1,RDLDDDDD,0","57,6,DDDDDDDDDDDDD,0","65,8,DDD,1","66,9,DDD,1","61,5,LDD,2","63,7,UUL,2","67,9,RDD,1","67,10,DDR,1","62,8,UUL,2","61,7,DDD,2","64,6,DDD,2","63,8,DDRDLDRDLD,2","69,12,UURR,1","65,12,DDR,1","64,14,DDDLLLLDD,0","66,13,RDR,1","72,10,DLLD,1","68,13,RD,1","70,13,D,1","71,12,RDLD,1","74,12,ULDD,1","75,11,D,1","59,5,DDD,0","55,6,DDD,0","54,3,DDDDDDLLDDDD,0","56,8,DDLDRDLDRD,0","54,2,ULDDLLLDD,0","51,6,UU,0","49,5,DDDDDDLUUU,0","50,6,DDDDDDDDDD,0","48,12,RDD,0","65,15,D,0","69,15,LLLD,1","52,8,RUUUULDDDLDDDDDDD,0","63,15,DLLLLDDD,0","58,16,URURDRURD,0","58,17,DD,0","54,12,UUL,0","53,11,DDRDRDRD,0","64,18,LDDDDDD,0","64,19,DDDDD,0","52,14,RD,0","54,15,DDRRDDLUL,0","54,19,DDDDDDLDDDRRRDDRRRRR,0","51,17,UUR,0","62,20,ULDDRDDD,0","53,18,UULD,0","62,30,UUUUURDDDDDDLLLLLLLLL,0","61,32,RDDDDDDLLLLLLLLLLD,0","55,29,DL,0","60,32,L,0","54,29,LDDDDDL,0","61,33,DDDDLLLL,0","60,33,DDLLLL,0","60,36,LLLLDLLL,0","57,33,URDRDLLLUULLDDDRDLLL,0","53,35,L,0","60,39,RDDDDDDLLLLLLLL,0","62,45,DDDDD,3","59,39,LDRRDL,0","63,47,DDDDLLLL,3","63,52,LLLLDDDDDDLLLLLL,3","60,53,RDLDRDLD,3","62,53,D,3","54,44,RUUUUURRDDDRRRDDLULDLULD,0","58,59,LLLLLL,3","51,36,DDLLL,4","54,39,LDRDLDRDL,0","53,44,LULDDRDL,0","61,46,DDDDLL,3","60,46,DDLLLLLLLLL,0","59,46,DLULDLULDL,0","51,39,DRDL,0","54,46,LDL,0","52,42,L,0","50,37,ULDLUL,4","50,39,LDRDL,4","57,60,LLDLULD,3","49,35,LLLLUL,4","47,37,LULLLLLLLLLLLL,4","44,35,LULDLUL,5","40,35,LLLL,5","40,33,LDLULDL,5","36,33,LDDLULDLUL,5","34,33,LLLLDDDDD,5","31,38,UUU,5","49,42,RDL,4","60,49,LLL,3","58,50,LLUL,0","58,51,LLLLLL,3","58,52,LLLLLLDDLLLLLLDDD,3","55,50,LUL,0","47,38,LLULLDDLLLLLDDDDDLLL,5","42,47,RRUULLLUUURRRUUUU,5","43,46,LLLLLLLLLLLLLLLL,5","46,40,RRULLLD,5","45,44,UUURRRDDDR,4","53,62,LUULDL,3","50,44,DDDDDRDDDLLL,3","41,57,RRRRUUUURRRRRR,3","38,38,RRRRULLLLLDDLLLLLL,5","53,53,RRRRRDDDDLLLLLLDLL,3","51,59,LLLLLLLLLLL,3","50,60,LLLLLDD,3","41,40,RRDLLLULDDDDDLLLLL,5","50,50,DLLLDLLLLLL,3","49,45,DDDDDLLLLLL,3","46,51,LLLLL,3","46,43,URDDDRDDDDLULDL,5","35,40,RR,5","53,54,RRRRDLLLLLLLLLLDDDLLL,3","43,58,LLL,3","37,41,LL,5","35,43,RURD,5","35,42,L,5","46,44,DDRDLLDLLLLULLLLDD,5","44,49,LLDLLLLLDDLL,3","33,40,RDLLULLLLLUU,5","30,39,LLUUU,5","29,38,UUUUUL,5","27,33,DDDDLLLL,5","44,53,LL,3","31,41,LDRDLDRDL,5","23,34,RRRDD,5","36,47,LLLLDDDDDD,5","49,61,LDRDLD,3","21,35,RDRURDRU,5","37,57,UUURRRRRRR,3","51,63,ULD,3","26,38,LDRDL,5","36,48,LLLDDD,5","29,41,LLLLLUUULLLLLDD,5","29,42,DLULDL,5","22,37,LLLLLDDDDDDDDDD,5","18,38,DDDRRUURRRDDDD,5","26,42,LLDDDDLLLLDDDDDL,5","21,36,LL,5","20,35,LLDLLDLDL,4","16,38,DDDDDLLL,5","25,43,DRDLDRD,5","35,50,DRUULLDDDD,5","33,52,D,5","47,61,LDRDLD,3","40,55,RRRRDLLLLLULDDD,3","40,57,LDDLD,3","31,47,LDRD,5","44,60,LLDDDDDLLLLL,3","44,62,ULDDRRDD,3","41,60,DDDDLLLLLLLLLLL,3","25,52,RRRRUUUUULLDRDDDL,5","30,49,DDDDDLLLL,5","29,53,LLLLLLLLLLLLL,5","49,64,RRRRRRDDD,3","54,65,DDDDDDLL,6","56,64,DRURD,6","59,64,DRUR,6","53,65,DDDDDLLL,6","66,65,LLLLLDLL,6","62,64,RRRRRDRUR,6","68,69,LURULUR,6","70,64,RDLLDRDLD,6","72,64,DDDDDDDDDLLLLLL,6","75,70,ULULD,6","73,72,UURDD,6","74,66,ULDDR,6","71,66,DDDDDDLLLUULLLLLDD,6","67,72,ULLLDDLLL,6","59,72,RRRUUURRRRUUULLLL,6","60,73,LLULDL,6","57,71,UUURDDDRUUURDDDRUUURRRRULLLLLLLULLDDDDDDL,6","55,73,LLLLLLLLLLLLLLL,6","54,72,LLLULDL,6","52,65,DDDDLLLLLL,6","50,66,DDRUUULLDDDLLL,6","48,67,LLLLLLLLLLLLLLL,6","47,66,RULLDLLLLL,6","40,66,LLLLUL,3","35,66,LLL,3","34,65,LLLDL,3","30,65,LUL,3","40,61,ULDDRDL,3","15,39,DDLL,5","15,42,LLLDDDDDD,5","11,40,URURDRD,5","45,68,DL,6","44,68,LDL,6","42,68,LLLLLLLLL,6","13,40,LDLLLDDDD,4","11,44,UUL,4","10,43,DDDLDLD,4","11,47,UU,5","10,47,DDDDDDRRRRDDD,4","9,48,DDDDLLUURULLL,4","49,70,DLLLLLL,6","48,72,LLLLLLLLLLL,6","48,70,LLLLL,6","39,73,LLLLLUUUULLLLDDDDLLLLL,6","41,53,LLLLLDLLLDDDLLLL,3","7,43,RDDDLDDLUU,4","6,43,DRDL,4","5,45,DDDLDDDD,4","37,58,DL,3","35,58,RULURULL,4","38,61,DDLLL,3","5,50,RDDDRRRDDD,4","8,58,UUUULLLUUU,4","6,56,URDD,4","34,56,DDDRDDLLLLLL,4","31,59,DRRR,3","37,60,LDRDLLL,3","34,63,LUL,3","32,63,LLLLLLDDL,3","31,62,LLL,3","33,58,DL,3","32,58,LLDL,4","29,58,LLDDDDLLDLLL,4","13,46,DDDDDDRUUUUUUULURRDDDDDD,5","27,56,DRURRRRULLLLLLDDDDLL,4","10,60,UUUUURDRRUULLL,4","9,57,DD,4","20,58,UURRRRRDD,4","19,54,RRRRRRDLLLLLLDDDDDD,5","32,67,DLLLLLLLLL,6","31,67,LLLLLULLL,6","25,67,LL,6","11,57,RDLD,4","25,60,LLUURULLLDDDD,4","14,60,LULDL,4","12,61,RRD,4","20,59,DDDDDLL,4","26,60,DLLLDLLDD,4","25,47,LDDDRUURDRDLDLLDLLLLLLLLLDDRD,5","33,70,DD,6","15,55,DDD,4","31,70,RDD,6","31,71,D,6","29,69,L,6","17,54,RDLD,4","16,56,D,4","18,56,DLD,4","16,58,DDDDD,4","18,58,DLD,4","13,58,URDDRDDD,4","29,70,DL,6","28,70,LLLLLLLLLL,6","27,69,LLLLL,6","29,72,LLLL,6","27,71,LLLDL,6","23,71,LLLL,6","24,73,LLULDL,6","20,72,LLLLLDL,6","18,71,L,6","25,64,LLDL,3","21,65,L,7","22,66,LDL,7","22,67,DLL,6","20,66,LUL,7","21,69,LL,6","18,66,LLL,7","17,65,ULDL,7","15,64,LDLULD,7","13,68,DRURDRURRRULLLLLLLLL,7","14,66,LLLLLLLLLL,7","4,65,RRRRRRRULLL,7","7,64,LLLLD,7","2,65,LDDDD,7","2,67,URDDD,7","4,67,RRRRRDD,7","2,71,RRUUURDDD,7","0,70,UUU,7","8,68,LLDDDD,7","10,68,DDDD,7","12,69,UL,7","11,69,DDD,7","8,72,UUUL,7","7,70,DD,7","9,70,DD,7","18,69,LDLLLLLDD,7","16,71,LLLD,7","51,2,R,0","66,5,D,0","60,8,DL,2","62,9,D,2","59,10,DRRRDLLLDRRR,0","62,18,L,0","56,22,LURRRRRULLLLL,0","56,24,LURRRRRRULLLL,0","56,26,LURRRRRRULLLL,0","54,26,DRRRRRRRDLLLL,0","57,26,RRRR,0","57,29,RRRR,0","52,32,D,0","55,33,D,0","28,35,U,5","32,37,DRRRRULLLUL,5","56,40,DD,0","21,44,LLLURRRRULLLL,5","33,45,LURRULUL,5","40,45,UUU,5","42,44,RRULL,5","17,50,LURRRULLLUUUU,5","22,44,RDLLLLLDRDL,5","27,45,RRULL,5","45,45,D,5","23,51,LLURRULLURRULL,5","41,49,LULL,5","39,49,L,5","12,52,LURUL,4","19,50,L,5","31,50,DDDDR,5","18,51,LL,5","40,51,LL,5","57,56,LLLLLLLLL,3","51,57,LLL,3","22,58,DDD,4","49,58,L,3","28,59,DR,4","18,60,DLDRRDLL,4","29,66,LULU,3","43,64,RDL,3","75,67,D,6","2,69,U,7","55,68,DDD,6","70,68,DLDRDL,6","38,71,RRRRULULLLLLL,6","40,70,LLLLL,6","37,71,LL,6","36,72,L,6","13,73,LLLLLLL,7","19,73,LLL,6","33,73,LL,6","21,41,RUL,5","11,49,U,4","3,70,LLDDRRRRDL,7","65,72,R,6"]},"43":{"sig":"1mtjbl1","w":60,"h":60,"left":26,"pal":["#BA8456","#E8A849","#FCD43C","#946138","#F2BE22","#222129","#F6E0B5","#5A3218","#6E4422","#D49812"],"s":["8,11,LLDRRRURDD,0","8,14,URDDD,0","11,12,DRRRR,0","10,14,DDDLD,0","12,12,RRRRRRRR,1","13,11,RURDR,1","8,15,DDDDRD,0","11,14,RRDDRR,1","16,13,RRRRDLLLDD,1","10,18,DDDD,0","12,16,ULDDRRRR,1","18,10,LL,1","22,7,LLLLLLDD,0","18,4,RDDRURDR,0","17,11,RR,1","17,5,RDLLUUR,0","7,13,DD,0","17,8,DRRDRRDDDR,0","18,8,RRDR,0","29,8,LLLLLLLL,0","23,7,RRURRRR,0","26,7,RRRRRRUURDD,0","26,5,RRRRDRUUU,0","31,2,LL,0","27,3,RU,0","11,18,DDDDDDR,0","10,23,LUULULDDDLLLD,0","5,21,RDLL,0","3,22,DDDDRR,0","4,25,RURD,0","4,27,RRRR,0","6,26,RRRRR,0","0,23,RRDD,0","16,17,UULLURR,1","10,24,LLLDRRRR,0","12,18,RRR,1","34,6,DDDDDLLLLLLUULLLLLDDD,0","12,19,DRD,0","13,19,R,1","15,28,UUUUUUUUU,2","24,10,RRD,0","27,10,D,0","17,17,RRRRRR,2","20,16,LLU,1","16,18,DDDDDRRDDDLLDD,2","19,15,RRR,2","21,16,RRRRRDDDD,2","21,14,RRRRRRRRR,2","23,15,RRRRRRRR,2","23,13,RRR,2","17,18,RRRRRDD,2","17,19,RRRRDDD,2","14,20,DDLD,0","14,27,UUUU,2","13,24,DDD,2","12,25,DDDDDD,2","25,11,LDR,0","26,12,RRRRRRD,2","7,28,LD,0","7,29,DLDLD,0","4,32,DDDDDR,0","3,33,DDDDDR,0","2,35,D,0","5,38,RRRDDDRRRRR,3","8,28,DDDDDDR,0","17,20,RRRDD,2","5,33,DDDR,0","6,37,RRRRR,3","9,27,DDDDDDR,0","24,17,RDD,2","11,31,UUUULDDDDDR,0","18,22,LURRDD,2","23,18,RDDDR,2","23,19,DD,2","22,21,DDLLDD,2","19,24,D,2","13,30,UURDD,2","7,31,DLDDDR,0","7,36,RR,3","8,35,RR,3","10,34,R,3","10,36,RRDDLLLDDR,3","10,39,RRR,3","11,40,RRRDDD,3","27,13,RRRRDRR,2","27,16,DR,2","28,16,RRR,2","19,26,DDD,4","12,32,DR,4","35,9,RRULLURRURRRRDLLLDDDLLLDD,0","38,5,RRUR,0","41,5,R,0","13,32,URRRR,4","27,20,RULUR,4","15,30,URDRUUURDDDDD,4","42,3,DRDD,0","42,6,D,0","43,7,DLD,3","34,13,LUR,0","12,34,DRRRRRR,4","13,34,RRRR,4","14,32,DR,4","15,32,RDR,4","39,9,URD,3","26,21,RRRUUURRRDDDDDDRRRR,4","29,17,RRR,2","20,26,DDR,5","22,27,ULD,5","21,24,DRRD,2","36,12,UR,0","34,14,DDRRRR,4","20,29,DDDDDDD,4","19,30,DDD,4","18,33,DRDDD,4","23,22,RRRRRDD,2","22,24,RURD,4","25,23,RRDD,4","35,13,DDRRR,4","39,10,R,3","32,16,URDDRR,4","23,28,LDL,5","23,27,RDD,5","31,19,LD,4","31,20,DDLLDD,4","25,24,RDDDD,4","41,8,D,3","38,11,R,3","13,36,RRRRRDDDD,4","38,14,LLU,4","13,38,URRRRDDD,3","29,29,LLLLUUUULD,5","8,42,RRRRRDDRRR,3","38,13,LUR,3","33,18,R,4","39,14,RULURUR,1","41,10,RRRRDDDDD,1","46,11,DDDD,1","33,19,RRRRR,4","35,18,RRRRR,4","36,17,RRR,4","21,30,RD,4","21,31,DD,4","33,20,DR,4","34,20,RRRDDD,4","8,43,RD,3","8,44,LDDRRR,3","8,45,RRRRRRR,3","30,23,RD,4","41,12,DDD,1","30,24,DRD,4","15,41,UULURRDDDDR,4","17,41,RDR,4","30,26,LLLDDRRRRRR,4","39,16,URDDRRD,4","41,18,DDDDD,4","43,12,DDDRUUUULLDDDDDRRR,1","21,34,DDDDDRR,6","23,29,DDRURRR,5","28,27,RRRRRRDDDRRRRDD,4","25,31,RD,6","15,42,DR,3","33,25,LDRRUR,4","7,47,RRRRRR,3","11,46,RRR,3","26,37,UUULUULLLD,6","26,33,RRR,7","24,36,UUULD,6","25,35,DDDRRRRDD,6","6,48,RR,3","9,48,RRRRRR,3","14,47,RRRDD,3","15,46,RRRRRDD,3","16,48,DDRRR,3","16,45,RR,3","40,19,LD,4","40,20,DDDDDD,4","38,20,DDDRDD,4","30,29,RRRD,4","28,30,RRRDD,6","43,17,RRRUR,1","29,32,LLURRRD,6","42,19,DR,4","22,34,DRDDRDD,6","18,43,LD,3","19,41,UURDDDRRRDDDDD,4","27,34,RRR,7","30,33,RRR,7","43,18,DRDDDDR,4","44,18,RRRURUUUU,1","47,15,UU,1","18,44,RRRURD,4","37,24,RDLDLLDR,4","37,27,DLLDRR,5","42,21,RDDDD,4","42,22,DD,4","41,24,DDDD,4","42,25,DDDDDD,4","47,12,RRRRRDDD,1","49,11,RRRRD,3","21,40,DR,4","49,13,RRDDDD,3","22,40,RRDDRRR,6","49,14,RD,3","49,15,DD,3","50,16,DDDDDD,3","51,18,DDDDDLLLLDRRRDLLDR,3","52,20,DDD,3","16,51,DD,3","16,54,DDRR,8","17,54,DRRR,8","21,53,LLLL,8","18,54,RRRR,8","18,51,LD,3","18,52,RRRRR,8","19,51,RUR,8","26,54,UUULLLLL,8","26,55,RRRR,8","27,56,RRRR,8","27,35,DDR,6","32,56,UUURR,8","34,49,LLLDDDDDD,8","29,35,LD,7","26,40,RRULLLDDRRRRRR,6","33,55,UR,8","31,36,LLDRRRRDD,6","30,35,RUR,7","33,32,LURRDDRRRDDDLLDDD,6","39,28,UULDDD,5","40,27,DDRDD,4","39,29,DDDDD,4","40,30,DDR,4","47,22,UURDDRUUULLLLDRD,3","45,21,DRDDDDD,4","47,27,UU,4","24,43,RR,4","24,44,RR,4","44,24,RDD,4","44,28,UUU,4","43,26,DDDDD,4","45,27,DR,4","24,46,UR,4","28,57,DRR,8","29,57,R,8","18,49,UURDDRRUUUURDDDRDLDRRRUUR,3","27,44,URUR,4","53,22,URD,3","55,22,RDDD,8","53,25,UURR,8","59,23,LLDD,8","54,24,RDDD,8","54,25,DDD,8","54,29,LLLDDDLLLDDDDDDLLDDDRRR,8","30,38,RRDLLDRRRDDRR,6","26,45,R,9","38,33,DDDDDD,4","29,43,RR,6","32,35,DRUURRRDLLDDDDDDRRUUURDD,6","25,46,RRRR,9","24,49,UURR,8","51,24,RDLDDRURDDLLLDLLLLLLD,3","28,45,URRR,9","29,45,RRRRR,9","42,32,RD,9","27,47,R,9","39,35,D,9","41,35,UUR,9","44,31,DD,9","26,49,DRDDDDRUUUURDDDDRUUUUULLLUR,8","40,33,DD,4","32,41,DDDRR,6","30,46,R,9","33,43,RRRRR,9","36,42,R,9","29,47,RRR,9","32,46,RR,9","43,35,LURRD,9","32,52,RR,8","46,31,RRRRULLLLLD,9","43,42,LLLLLUURRRDRR,9","34,50,LLD,8","47,37,UUUUULLDDDD,8","34,51,L,8","29,48,R,9","31,48,R,9","52,30,RDD,8","52,31,DDD,8","54,31,DDDD,8","55,32,DDDR,8","53,33,DD,8","57,35,D,8","35,44,RRRRR,9","39,43,RRR,9","39,39,URDRUULURRRRDDD,9","33,47,RRUURRRDLLD,9","33,48,R,8","35,53,RRRR,8","37,54,RRRR,8","39,55,RRR,8","41,56,R,8","35,52,RRRR,8","35,51,UUUR,8","39,51,LLL,8","46,33,DDDDLDD,9","51,41,ULLLLURRUUUURRRDRRRR,8","50,41,DD,8","51,42,DDDD,8","56,38,UR,8","36,50,UR,8","37,50,R,8","52,44,DDD,8","43,39,UULDDDRRD,9","45,40,DD,8","44,42,DD,8","40,53,UURR,8","45,43,DRUURDDDLLLLDDLLLLLLDR,8","38,49,R,8","39,50,R,8","42,52,LD,8","43,56,UULURUUURUUUURRRRUUUURDDD,8","50,44,DDD,8","51,47,DR,8","49,46,D,8","53,39,URRULLLDDLUUULDDD,8","29,1,URD,0","27,4,RRRUL,0","32,3,D,0","30,8,RRRDLLLLDRRRR,0","22,9,DDD,0","48,18,R,3","12,23,UU,0","35,21,RDLLLDRRR,4","39,21,D,4","8,22,D,0","17,25,LUR,2","28,25,R,4","50,26,DLLDR,8","5,28,D,0","35,31,RRD,4","35,32,R,6","7,33,D,0","51,33,LLDRR,8","56,33,D,8","1,36,DR,0","22,36,DDR,6","58,36,D,8","36,37,R,6","19,38,R,4","6,39,R,3","39,41,R,9","30,42,R,6","10,43,RRDLL,3","19,43,R,4","43,43,DLDLLDRR,8","45,47,RRRDRR,8","39,48,RRRR,8","45,48,RR,8","15,50,U,3","40,49,RRR,8","41,50,R,8","25,54,ULUR,8","22,53,R,8","31,57,D,8","29,59,R,8"]},"44":{"sig":"1k2wl5l","w":72,"h":68,"left":31,"pal":["#E87E26","#2D9C4A","#222129","#56B856","#F4C430","#F25663","#1F7A38","#E63946"],"s":["70,13,RDLLL,0","66,17,RRRRUULL,0","69,16,LLLL,0","69,13,LLDDLLL,0","67,18,LLULL,0","68,20,RUUL,0","68,19,LL,0","66,14,LL,0","60,12,DRDL,1","64,16,LLUL,0","57,11,RRDD,1","57,10,LLLLLLD,1","60,15,LLLL,1","61,16,LLLDDDLLLLDDDRRD,1","58,13,ULLLL,1","53,12,URRR,1","59,14,LLLL,1","54,13,RRR,1","61,17,LLDDDD,1","54,18,RRRUUL,1","53,13,LLL,2","55,16,ULULLL,1","60,19,URDDLD,1","54,16,LULLLULD,2","56,17,LL,1","52,11,DLLLLLDDD,1","49,13,LDDD,1","50,11,ULDL,1","48,10,LLLLDDD,3","47,11,LLDD,3","57,20,R,1","58,23,LURUL,1","57,24,LLUL,1","48,24,RRRRRR,1","46,19,UUUUUUU,3","47,16,DDD,1","49,18,DDRUURDDDDRUUUURDDDDDLL,1","53,17,LLLLLDDDDRRDDLLLLLL,2","49,22,LL,1","45,14,DL,1","44,14,LLLLUU,3","39,13,DDRRD,3","43,13,U,3","41,12,DRU,3","43,9,DDLLLUU,4","39,6,DDDD,4","37,7,UULLUU,4","36,0,LLDDD,4","39,4,LLLU,4","38,3,LU,4","33,1,D,4","35,1,DRU,4","42,10,LUR,4","45,16,DDDDRRDLLLLDDLL,1","44,16,DDDLLLL,1","44,20,L,1","41,18,RRUUU,1","41,17,RUU,3","40,18,UULDD,1","39,19,DD,1","53,25,DDDL,1","52,25,DDLL,1","51,25,DLLL,1","44,25,RRRRRR,1","43,24,RRRR,1","51,28,LLLLDDDDDDLLLLDDDRRRRRR,1","49,27,LL,1","47,26,LLLL,1","43,25,LLLDD,1","42,24,LL,1","40,20,DRURDDL,1","51,29,LLLDDDDDDDLULDLULD,1","52,29,RDDD,1","52,32,UULLL,1","46,27,DDLLLL,1","41,27,URDRRRDLLLLLDD,1","41,29,DDDD,1","40,31,DDDD,1","51,31,DDDDDD,1","52,33,RDDD,1","52,34,DDDD,1","50,34,UUULDDD,1","42,30,RRDDRUURDDDLLLUULD,1","42,33,DDDD,1","41,34,DDDD,1","40,36,DDDD,1","50,36,ULD,1","50,37,DD,1","51,38,D,1","3,11,DRDDDD,5","47,41,UUURRDDR,1","5,14,URDDD,5","5,19,UUUU,5","7,14,DDDD,5","6,17,DDDD,5","8,15,DDRRDD,5","11,18,DDDDDLLLL,5","8,22,URDRUULULLDDDLD,5","53,37,DDDDD,1","52,39,DDDD,6","53,43,DDLLL,6","52,46,LLLLLL,6","46,44,RRRRRR,6","49,45,LLLLLDDDL,6","45,46,DRD,6","51,47,LLD,6","51,40,DDDLL,6","50,42,ULDLDL,6","47,42,LLL,1","46,43,LL,1","45,44,LLLL,1","42,38,DDRUURDDRUURDDDLLLLLLDDD,1","6,24,D,5","7,24,RRRD,5","7,25,DDDD,5","8,25,RDDD,5","8,26,DDDD,5","12,23,UUUURDDDDDLLDDDLDDDDLLDDRRRRRDDD,5","14,20,DDDDD,5","15,21,DDDD,5","16,22,DDDDD,5","17,23,DDDD,5","18,24,DDDD,5","19,25,DDDD,5","47,48,URD,6","45,49,RRRR,6","50,48,DRDDDD,6","50,50,DDLLLL,6","49,51,ULLL,6","48,51,LLLULL,6","39,39,LLLDDDLLLLDD,1","39,40,LLDD,1","44,49,LLLL,6","50,53,LLLLL,6","45,52,L,6","44,51,L,6","39,45,UUUUL,1","38,42,D,1","15,26,DDDD,5","11,28,DDDDRRULUUUUURRDDD,5","42,46,LDDRURUULLLDDDL,1","13,27,DDDRDDDDRRRRRUUUURRUUURD,5","23,28,DDD,5","22,29,DDD,5","20,27,DD,5","24,29,D,5","25,30,DDDD,7","24,31,DDDDD,7","26,31,DDD,7","23,32,DDDDLLLLLDDDLLLL,7","27,32,DD,7","28,33,DDDD,7","51,54,LLLL,6","37,43,LLLLD,1","39,46,DLLLL,1","34,38,DRDDLL,1","30,40,RRRR,1","32,41,L,1","38,44,DDLL,1","27,35,DDD,7","37,44,DLL,1","35,46,L,1","36,44,LLDLLLUUULLLL,1","42,50,DL,6","41,50,LLD,6","39,49,LLL,1","38,48,LLLLL,1","34,47,LL,1","33,46,LL,1","30,41,LLL,1","9,34,RRRD,5","51,55,DLLL,6","50,55,LLLL,6","46,54,LD,6","26,35,LDDD,7","26,36,DD,7","11,35,LLDD,5","10,36,RRDD,5","10,38,URDD,5","46,57,RULLD,6","50,58,ULD,6","49,59,LLLL,6","48,60,LLLL,6","47,61,LLL,6","46,62,LLLL,6","45,63,LLL,6","48,57,DLLL,6","43,64,LLLLL,6","43,52,LL,6","44,59,UUUUUUL,4","41,65,LLLL,6","37,66,LLL,6","42,53,LL,4","24,37,D,7","30,43,D,1","33,38,DLLLLDLLLD,1","28,44,DDRRULUUL,1","32,38,LLLLDLLLDDDDDDLLLL,1","26,42,D,1","27,43,DD,1","26,44,DD,1","40,51,DLLLDDDDRRRUURRRDDDDDDLLLLL,6","43,61,LL,4","35,49,LLLLL,1","32,48,L,1","31,47,LLLL,1","30,48,LL,1","14,38,RRRULLLLDD,5","24,39,DDDL,1","38,51,ULLL,6","37,51,LLLDDDDDDLLLLLLDD,4","34,50,LL,1","22,38,DRUULLLDDD,7","19,37,DD,7","33,51,DL,4","32,51,L,4","31,50,LLL,1","29,49,LLL,1","27,48,L,1","26,47,LL,1","25,46,L,1","35,57,UUUUURDDDDDDLLLDDDDDLLLLLL,4","21,38,DDRRDLL,7","24,43,DL,1","23,43,LDL,1","22,42,L,1","21,43,LLL,1","33,53,DL,4","32,53,LLL,4","31,52,L,4","30,51,L,4","29,52,L,4","28,51,LLLD,1","27,50,L,1","17,40,RRDRDLL,7","17,42,DD,1","16,43,DD,1","15,44,DDDD,1","14,45,DD,1","13,46,DDRD,1","12,48,DDDD,1","13,49,DDD,1","11,51,DD,1","31,54,LLL,4","40,63,RULULLLLLLDDDLLL,6","33,56,ULL,4","32,56,L,4","23,46,D,1","22,46,DD,1","27,52,LD,4","21,46,D,1","20,44,LLD,1","17,45,D,1","16,46,DD,1","28,53,LDL,4","29,55,RD,4","29,56,L,4","28,55,LLL,4","20,45,LD,1","20,46,DD,1","21,48,D,1","18,46,D,1","19,47,D,1","17,47,DDD,1","18,48,D,1","24,49,UL,1","23,50,ULD,1","25,48,DDLD,1","35,64,URURRRDLLDLDLLLL,4","33,66,LLLL,6","31,65,LLLL,6","30,64,LLLL,6","28,66,LLL,6","26,65,LLLL,6","22,53,RRRDL,1","23,51,LLLDD,1","21,50,LULD,1","18,50,D,1","19,51,DDDDDD,1","24,52,LLLDD,1","20,54,D,1","32,62,L,4","32,61,LL,4","30,62,L,4","31,59,URDDL,4","29,61,L,4","28,62,LL,4","26,60,RRRUURDD,4","26,63,LDL,6","27,61,LL,4","16,49,LD,1","14,50,DDDD,1","16,50,D,1","17,51,D,1","15,51,D,1","18,52,D,1","16,52,DD,1","17,53,D,1","18,54,DDDLLDDLLUUUL,1","27,56,LLLULLLD,4","20,56,DD,1","21,59,UURRRRRRDLLLDLULD,4","27,59,LLDLL,4","15,58,UURRULLLLUULDDD,1","25,62,LUL,4","20,59,D,1","19,58,D,1","18,58,LD,1","18,59,D,1","19,60,D,1","20,61,DD,1","23,62,LUULD,1","24,63,LDLL,6","19,62,DLUULLUL,1","13,57,D,1","12,58,ULDDRRDDDDRRRRDD,1","10,59,ULLD,1","7,58,DDDD,1","6,59,DDDD,1","3,59,RRDD,1","9,59,DDDD,1","8,60,DDDLDDDLLLLLDRRR,1","10,60,RRDD,1","0,66,DRU,1","5,62,DL,1","2,61,RURDDL,1","3,63,DRRRDLLL,1","1,64,DRUU,1","11,62,UL,1","10,62,DDD,1","8,66,UURD,1","11,64,D,1","20,64,LLD,1","41,6,D,4","52,16,LLL,2","9,18,L,5","55,20,RDL,1","40,22,D,1","46,22,LL,1","60,22,L,1","12,25,R,5","21,26,L,5","16,29,URDRDLLDRRDLLL,5","9,29,D,5","20,31,RDLD,5","10,32,L,5","18,33,LLL,5","21,33,RDLLDRR,7","18,35,LLLL,5","17,36,LLL,5","41,39,D,1","48,39,DD,1","41,43,RRULL,1","15,53,D,1","39,55,LURUL,4","38,59,LURRRRRULURUL,4","23,56,L,4","37,57,RRR,4","37,60,LULL,4","42,59,LLL,4","35,60,L,4","17,62,LLUL,1","21,62,D,1","11,66,L,1","18,66,L,1","41,8,LUUULLDDD,4","16,65,ULLLDRRDLLLUUUL,1"]},"45":{"sig":"1r369r3","w":57,"h":65,"left":36,"pal":["#3A7BD5","#84807D","#5F5B58","#F25663","#E63946","#A8A4A0","#6E4422","#5D9CE6"],"s":["47,11,DDDD,0","46,13,DDLDDDDD,0","44,17,DDDD,0","47,16,LDRD,0","46,22,UUUU,0","50,14,DDDDDRRRDLLLLUUUUUU,0","43,19,DDDD,0","48,18,DDDDDDD,0","42,20,DDDDDDRR,0","47,24,DDRRUUUUURRR,0","39,26,RRUUUU,0","51,17,DR,0","53,21,RDLD,0","50,22,RRDDD,0","53,24,DDLLUUULD,0","56,25,DLUUULD,0","54,25,D,0","50,25,D,0","45,21,DDD,0","47,19,DDDDLDD,0","44,22,DDDRD,0","45,27,RRRRRR,1","54,27,LLDDLLLL,1","51,28,LLLLLL,1","53,29,URDDLLLDDDRRDD,2","54,31,LLDR,2","54,32,DDDDDDLLD,2","48,31,RUR,1","48,30,LUL,1","50,31,DDDDLLLLL,2","52,37,RULUULDDDDDD,2","28,0,DDDLLDD,3","29,2,DDDRRDDDDDDRRRRDDDLLLDDLLLLLL,3","25,5,DD,3","36,12,D,3","24,6,DDDDDDDD,3","37,17,UUUL,4","23,8,DDDDLL,3","38,15,DD,4","22,9,DDL,3","32,6,DDDR,3","28,8,URDRUULLUULDDDDLLDD,3","33,12,RDLLLLLDDLL,3","33,16,URDRURDDLLLL,4","20,12,DRDL,3","49,32,DDLL,2","41,33,UURRRRRR,1","46,30,LLL,1","45,29,LLLDL,1","44,27,DLLL,1","33,18,RRRR,1","43,27,LL,1","32,12,LLUUULLLLDDDDDDL,3","48,32,LLLLLLD,1","37,19,LLLDDDD,1","35,20,DDDDDD,1","33,19,DDDDDRDD,1","31,17,LLLL,3","36,21,URDDLDDDDD,1","37,23,DDDD,1","32,18,DDDDDDD,1","33,25,DDDDD,1","52,40,DDDRUUUURDDDDDLLL,2","19,14,DDDLL,3","18,15,DL,3","49,37,UR,2","50,37,DDDDDDD,2","48,33,LLLLLDD,2","46,34,LLD,1","31,18,DDLLDDDD,1","48,36,DDRDDD,2","24,18,RRRRRR,5","28,25,RRUUUUR,1","31,22,DDDDRDD,1","48,39,DDDDLLLLD,2","49,42,DDDR,2","24,19,RRRRRR,1","23,13,LDDDD,3","47,36,DLLLL,2","44,36,RR,2","43,36,LLD,1","23,17,UUU,3","47,38,DDDDL,2","46,38,LLLLDDDD,2","41,35,RUL,1","26,20,RR,5","27,22,RUL,1","34,28,URDDLDDDDD,1","20,24,UUUURRRRR,5","36,29,URDDLLDD,1","28,24,ULD,1","54,45,LLLD,2","52,46,RRDDDD,2","46,39,LLLDD,2","23,18,DLLLL,5","19,24,UUUU,5","19,18,RRR,5","53,47,DDLLDDDDLLDDRRRR,2","51,54,L,2","52,47,DLLDDL,2","51,47,LUL,2","48,44,DL,2","47,44,LLDDD,2","46,45,DDDDD,2","37,31,LDDDDDD,1","35,33,DDLL,1","37,32,DDDD,1","29,27,UR,1","44,40,RRDLLDLDDDDRDDDD,2","45,48,DDDDDDLLLDDRRRRRR,2","31,27,LDDDD,1","31,28,DDDDDDD,1","32,29,DD,1","41,38,LLLDDLLLDDDLLLLL,1","26,22,DDDDDDL,1","27,25,D,1","28,26,DDDDD,1","27,27,DDL,1","40,39,RDDDDD,2","29,28,DDDD,1","42,43,DDLD,2","26,21,LLLLLDD,5","53,50,LDR,2","54,51,DDDDDD,2","24,23,UR,5","54,58,DDDL,2","25,23,DDDDL,1","54,62,LLLL,2","54,63,DLLLL,2","49,63,RRRR,2","50,58,RRRDD,2","52,59,DDLL,2","48,63,DLLLL,2","43,63,RRRR,2","49,59,RRDLLDD,2","48,62,UUUL,2","43,64,LLLL,2","51,56,RRDLLL,2","41,60,RRRRRRDD,2","45,62,RULLDLLL,2","36,63,RRRRRR,2","43,61,LLLLL,2","38,64,LLLLLLL,2","40,62,LLLLL,2","23,22,LDDLDL,5","19,25,DD,5","33,63,RR,2","23,24,U,5","24,24,DDLLLDD,1","33,36,RR,1","46,59,LLLLL,2","32,33,URDDLDDL,1","32,38,RRRRRD,1","35,37,LLLLLUUUULLLLLLDDDL,1","30,39,RRRRRR,1","26,31,RDR,1","27,30,LL,1","31,38,LL,1","26,32,LLLL,1","19,31,RRRRRR,1","25,29,LLDL,1","40,40,DDDDDLL,2","24,28,LLDLLL,1","21,30,LL,1","20,26,DDL,5","39,39,DDDDDLLLL,1","50,56,LDDLUL,2","47,58,LLL,2","46,57,LLL,2","43,58,LLLLL,2","42,57,LL,2","29,34,LD,1","29,35,DDLLL,1","43,47,DDLLL,2","28,36,LLLDLLLL,1","40,60,ULLLLL,2","39,60,LLLL,2","37,61,LLL,2","44,51,DL,2","42,53,RR,2","43,50,DLLL,2","42,52,L,2","42,50,LLLLLL,2","40,46,L,2","41,47,RD,2","41,48,LLL,2","38,47,RR,2","38,46,LLLLLL,2","39,49,LLLLL,2","34,40,LLLLL,1","27,38,RDR,1","37,45,LLLL,2","34,41,DL,1","33,41,LLLL,1","32,42,LLLLUUL,1","25,38,RDR,1","41,56,L,2","39,57,LLLL,2","23,33,DDL,1","22,36,LLLD,1","37,58,LL,2","41,55,LLLLL,2","39,56,L,2","37,56,LL,2","34,44,LLLDDLLLLLLUUUULLLLLLUULL,2","21,32,LL,1","37,47,DL,2","36,47,LDL,2","34,47,LL,2","28,63,RRRR,6","30,64,LLLL,6","22,33,DLLL,1","19,33,RR,1","21,35,LL,1","8,10,DDD,7","7,12,DDDD,7","9,11,DDRD,7","6,14,DDLD,7","9,17,UUULDDDLL,7","10,15,RDDD,7","12,17,DDDDDDLLLLLLUULLLLDDDDD,7","13,19,DDDD,7","14,20,DDRDDD,7","14,26,UUU,7","16,24,DD,7","1,23,DD,7","11,19,DL,7","10,16,DDDLL,7","13,24,LLDD,7","4,18,RRRRR,7","40,54,RULLDLLLL,2","40,52,LLLLL,2","39,51,LL,2","35,53,RRR,2","36,51,LL,2","35,50,L,2","7,22,URDRRRULLULLL,7","7,19,LLL,7","5,20,L,7","33,59,RD,6","13,26,ULD,7","34,62,LUULL,2","32,61,DL,6","31,61,L,6","30,62,LLLLL,6","27,63,LLL,6","25,64,LLL,2","34,58,LLLLLUUUULLLLLLDDDDDDL,6","26,40,LUL,1","24,38,LLLLL,1","32,59,LLDLDLLLLL,6","24,62,L,6","23,63,LLLL,2","21,64,LLLL,2","10,24,DD,7","27,41,DDRDDLLUUUULLLLLLUUL,1","9,25,U,7","33,49,UL,2","34,57,LLLLUUURRDDRRUUUULLLL,6","32,53,RDD,6","31,53,LLLLUUUUULL,6","14,27,RDDD,5","13,31,RUUU,5","15,31,DDDD,1","13,27,DDDL,5","5,22,LLDDDD,7","12,27,LLL,5","12,28,DL,5","11,28,L,5","8,24,DD,7","5,23,LD,7","7,24,DD,7","12,31,LLLLL,5","11,30,LLL,5","5,26,UURDD,7","10,29,LL,5","9,28,LLL,5","4,25,D,7","8,27,LLLLLD,5","2,27,DD,5","24,43,LLLLL,1","14,36,UUUU,1","15,36,DLLL,1","13,32,LLLD,5","28,49,URRDLDLDDRURURDRRULULUULLLL,6","26,47,LLLLL,1","24,44,LLL,1","11,33,RRDDDL,5","14,38,RRRRD,1","17,39,LLLLL,1","13,38,LL,1","24,45,DL,1","23,45,LLLULLLDDDDLLLDDD,1","19,61,RRRD,2","21,62,LLLL,2","18,63,LLLLLLDLL,2","6,29,RDLL,5","11,34,RD,1","17,42,URDDLL,1","5,29,ULDDD,5","3,29,DDDD,5","2,30,DDDD,5","10,36,RULULD,5","9,32,D,5","16,42,UULLLL,1","11,37,LLLDLDDDLLLLDD,1","26,49,DDDL,6","24,53,RR,6","21,60,LLL,2","18,61,LLL,2","16,62,LLLL,2","21,50,UURDRURDRDDLLDDL,1","5,31,RDDRURDDDDLLLLL,5","7,37,LLLDDL,5","10,38,LD,1","8,39,D,1","3,34,RUURDDRRDLLLL,5","2,35,DDDD,5","16,44,DL,1","21,59,LL,2","11,42,RRRRULLLLUULDDDDRRRRRDLLLLLDDLLD,1","9,40,DDDDL,1","9,45,L,1","18,59,L,2","17,60,LL,2","21,58,L,2","19,51,UUUUURDDDDDDLL,1","19,58,L,2","21,57,LL,2","21,55,DL,2","19,56,LLLLLL,1","24,50,LLDLDDLL,6","16,47,LLLDDDDLLLLLD,1","22,59,UUUUULLL,6","20,55,L,1","18,55,LL,1","17,58,LLDLL,2","17,53,RD,1","9,62,URRRRRULLLLLLDD,1","17,54,LL,1","15,55,L,1","6,40,ULDL,1","3,40,LD,5","14,54,URRURURUULLLDDDLLDDDLLDDDLLL,1","2,42,DD,1","9,64,L,1","18,57,LLLLDLLDL,2","10,59,LL,1","8,63,RRURD,2","7,64,LLLL,1","7,63,UUUL,1","12,47,DL,1","16,46,LLULLDLDLLDDDL,1","5,63,ULL,1","4,63,L,1","3,45,RRRRUUULDDLUULDDL,1","7,46,DL,1","6,46,L,1","7,59,L,1","10,57,L,1","12,54,LLDDLL,1","11,52,RDL,1","7,58,LL,1","5,47,L,1","4,46,L,1","9,55,L,1","9,54,L,1","6,48,RRD,1","7,49,L,1","9,52,RDL,1","5,48,L,1","5,49,L,1","7,50,L,1","7,51,L,1","7,52,L,1","8,57,LL,1","7,56,UUULLLL,1","5,52,L,1","5,57,L,1","6,56,L,1","5,54,RD,1","5,55,L,1","4,54,L,1","30,3,D,3","26,6,D,3","34,9,DLL,3","29,12,LLURRULL,3","25,11,DDD,3","27,14,RUL,3","30,15,RUL,3","21,17,LURUL,3","26,17,LUL,3","39,16,D,4","3,19,D,7","40,24,D,0","43,24,D,0","0,25,DR,7","23,25,L,1","23,27,L,1","25,35,RRULL,1","3,37,D,5","6,38,L,5","24,40,LULL,1","22,40,L,1","8,41,DD,1","37,41,L,1","38,41,DLDR,2","51,41,DD,2","29,43,DRDL,1","19,45,L,1","18,46,DD,1","22,46,L,1","47,47,URDRDLLDRR,2","10,48,DRRDLL,1","17,50,L,1","47,50,RDRRDLLLLDRRD,2","4,56,LULUUURUL,1","46,51,R,2","53,54,LURUL,2","48,55,LUL,2","28,57,LLLLURRRRULLLL,6","31,55,D,6","46,55,LLL,2","13,57,L,1","29,59,LULLLL,6","28,60,LULLL,6","26,60,LL,6","2,62,DD,1","16,64,LLL,2","2,45,D,1","3,57,DRDRD,1","2,47,RDLDRDRRDL,1","48,10,DDRDLDDDD,0","2,56,DD,1","4,60,LULDDRRRRDD,1"]},"46":{"sig":"5k8hcz","w":64,"h":64,"left":32,"pal":["#2D3440","#F25663","#FCD43C","#E63946","#3A7BD5","#C8C4BE","#B8B4AE","#2359A8","#F2BE22"],"s":["1,12,RRDDD,0","1,14,LURRDDLLDRRRR,0","4,12,DRURD,0","4,14,DRURD,0","11,12,LLLLD,0","3,17,RDLDR,1","5,16,RRURD,0","5,17,RRRDD,1","13,14,LLLLLL,0","14,13,LLLLLL,0","12,12,RRRRR,0","5,18,DDDRR,1","4,20,LDDDD,1","4,29,UUUUUUUU,1","3,25,DDDDD,1","10,15,LDRRURRRURR,0","15,13,RRDDD,0","9,20,LLUULDD,1","9,19,UURRRDDRRD,1","12,16,RRRURD,0","5,29,UUUUUUU,1","12,22,LLLLLLDDDDDDD,2","13,17,DRRRRRRRRRR,1","14,17,RRR,1","10,18,RDD,1","10,19,D,1","7,23,DDDDRRRRDDDDDDL,2","8,21,RRRRRDDLLLLLDDDRRRRRRDD,1","19,12,LDDDRRRUUURRRRRDDDDRRUUU,0","27,15,UUURRDDDD,0","15,19,DRRRRRR,1","11,25,LULD,2","11,24,RDRUR,2","16,19,RRRRRRDDDD,1","14,25,RD,2","20,12,DDLU,0","18,16,RRRRUUURRRD,0","18,17,RRRRRRDDLD,1","14,21,RRRRDDDDR,2","7,28,RDLD,2","14,23,URRRDDDDDD,2","8,32,UURUUR,2","10,29,DDLD,2","5,35,LLDDD,1","15,24,URDDDDD,2","15,27,DDRRRRRDDD,2","7,31,DDDDDDDRUUR,2","12,27,RDDDDDD,2","14,29,DDDDRR,2","12,28,DDDDD,2","20,24,LUUU,2","24,16,LUURDRD,0","20,23,UURDDDRRUURRRDLLDDLLLDD,2","23,21,RRR,1","24,20,RRUULUR,1","6,36,DDDDLL,1","9,33,LDR,1","12,35,LLLL,1","10,34,RRR,1","13,37,DDDLLLLLLDLL,3","4,41,DRRRRRR,1","8,41,RRRRRR,3","4,37,URDDLDLDDD,1","3,43,DDDDDRRR,3","3,49,DRR,3","4,49,R,3","4,47,UUUUR,3","4,51,RDDDDD,3","8,55,LULD,0","5,57,DDRRDDR,0","10,60,LULD,0","8,62,RRRRR,0","9,61,RRRRRR,0","8,54,RDRURDDLLLLLDDRRRRRR,0","10,59,RRRUUUUUR,0","10,63,RRRR,0","18,55,LDDDDDLLLLLL,0","14,62,RRRR,0","16,61,RRR,0","4,55,UU,0","15,63,R,0","6,52,DRRRR,0","6,51,UURR,0","7,57,RRRRRUUUUULLUUUURRRDDDDRR,0","13,53,RRRRRR,0","14,59,UURDDRUUULLURRUR,0","18,54,RRRR,0","8,51,RDLLUURRUUURRR,0","20,53,URDR,0","6,47,LUR,3","18,60,UUUURRRR,0","19,55,RRR,0","21,57,LL,0","5,45,URRRRR,3","6,43,RRRRR,3","12,45,LLLLLL,3","11,44,RRDRRRRRR,3","11,42,RRRRRR,3","12,43,RRDR,3","15,43,RRR,3","16,44,RRRR,3","7,48,RULURR,0","10,46,RRRRRR,0","13,47,RR,0","19,48,LLLLLDDD,0","16,47,RR,0","17,46,RRDRR,3","16,52,RRRUURR,0","20,51,R,0","15,49,RRDLLDRRRUURR,0","20,48,RRRRR,3","21,49,RDR,3","22,51,RRR,3","23,49,RR,3","24,50,RR,3","19,27,RULLDDRR,2","16,31,RRDRUULLLLDDRRDR,2","14,34,R,3","21,28,DR,3","13,36,LDDDLLLLL,1","13,35,RDR,3","22,26,R,1","15,35,RRRR,3","16,34,RRRURRRRR,3","22,27,DRRRR,3","23,27,RUR,3","25,27,R,3","15,41,RRRRR,3","18,42,RRRRR,3","19,43,RRRRR,3","23,29,RRR,3","21,30,RRRR,3","26,24,LDR,3","14,37,DDDRRRRR,3","16,36,RRRRRRDDRRRUUULLLLLURRRRR,3","21,38,ULLLLLLDDRRRR,3","21,31,DR,3","22,31,RDR,3","25,31,L,3","20,46,UR,3","21,46,RRRR,3","21,44,RDR,3","22,47,RRR,3","23,44,R,3","24,45,R,3","26,30,DDDDRRRRRDDDDDRRRRRU,4","30,43,LLLLDDDDDD,4","33,3,DDDRRRRRRUUUUURDDDDDD,5","41,2,DDDD,5","42,3,DDDD,5","36,5,ULDLU,5","41,7,DDLL,5","36,10,RRRR,5","35,8,RRRRR,5","38,3,DLDR,5","34,7,RRRRR,5","38,9,LLL,5","25,44,UULUR,3","48,4,LLLLL,6","44,3,RRRRRDD,6","44,5,RRDDDRRR,6","43,5,D,5","44,6,RDDDRRRRR,6","48,5,LDDRR,6","43,7,RDDDDD,6","43,8,DDDDDRRR,6","52,6,DLLD,6","42,8,DDDD,5","45,10,RRRRRR,6","45,11,DRRDD,6","48,11,LL,6","16,38,RRRRDDRR,3","21,41,RRUR,3","52,8,LDRDD,6","53,8,D,6","27,28,RRRR,4","29,27,RRRR,4","27,29,DDDDRRRRRR,4","27,50,UUUUUURRRR,4","51,12,ULD,6","49,11,DDD,6","48,12,DD,6","28,51,UUUUUUR,7","28,29,DDDR,4","29,29,DDRR,4","30,29,DRUR,4","32,28,RRR,4","34,27,RR,4","30,32,RRUR,4","33,32,RRR,4","32,30,RRDRRRRRDDR,4","33,29,RRDRRRRUUR,4","30,45,RDLLDD,4","30,48,UR,4","29,49,RRURRR,4","30,50,RDLD,0","29,50,DD,7","28,55,RULUR,0","27,55,DDRUR,0","29,57,DLDDRRRRR,0","29,59,RRRRUUUUUURR,0","29,61,RRRR,0","30,62,RRRRR,0","32,63,RRRRUR,0","37,63,RUR,0","34,61,UR,0","35,61,RUR,0","37,61,RUR,0","39,61,RUUR,0","37,59,LLLUUUURRRR,0","34,54,RRUR,0","37,54,RRRRRDD,0","30,53,DDDDDRUUUUUURR,0","38,57,LLLURRRRRURDDR,0","35,58,RRRDRUURDRR,0","37,51,LLLLLUU,0","34,52,RRRRDRRR,0","33,50,URRRR,0","34,50,RRRR,0","38,51,RR,0","39,52,RR,0","26,35,DDDDDRUUUUURDDDDDRUUUUURDDDDDRRDLLLLLLDRRRRRRR,4","31,43,RRRRRUULLLURRRRUUUURRRRRRD,4","48,15,LLLLDD,0","45,16,DDDDDDD,0","44,18,DDDD,0","43,16,DDDDDDDRD,0","43,24,DRD,0","46,16,DDDDDDDD,0","45,24,DDRRRRR,0","46,25,RUR,0","47,16,DDDDDDRRR,0","47,23,RR,0","48,25,RR,0","49,24,RRDD,0","35,48,RRRRRRRR,7","38,49,RRR,7","37,27,DLDRRUURRR,4","32,47,RUR,7","32,46,UURR,4","34,47,RUR,7","36,47,RRRRR,7","33,45,R,4","48,16,DDDDDRR,0","43,58,DRR,0","44,54,DDRUURDDRUURDDRUURDDDLLLLLLDRRRR,0","43,57,UUUURRRRR,0","44,60,RRURRRRRUUUUUURRRRRU,0","45,61,RRUR,0","46,62,RRRRR,0","47,63,RRRRR,0","48,61,RRR,0","49,60,RRR,0","50,17,RULULDDDR,0","32,34,DR,4","33,34,RRRRR,4","53,63,ULUR,0","54,62,UUUURR,0","55,61,UURRU,0","56,57,LLUUULLDRDDDDD,0","57,57,UUU,0","35,44,DRRRRR,4","37,46,RR,7","40,46,RRRRR,7","42,47,RRRRRR,7","39,50,RRRR,0","42,49,RRRR,7","41,51,RRRUR,7","44,48,RRR,7","51,18,DLLDR,0","34,35,R,4","40,29,DDDRRRR,4","38,35,LLDLLLLDRRRR,4","41,28,DDDR,4","36,44,RRRRUUURR,7","42,27,DDDR,4","43,31,RRRRRR,4","43,26,DDDRRR,0","44,30,RRRRR,4","44,27,DRRRR,4","45,27,RRRR,4","47,29,RR,4","49,28,RUR,4","39,34,DRRRR,4","40,34,RRRRRR,4","41,33,RR,4","44,33,RRR,4","45,32,RRRRR,4","44,52,RURRR,0","46,50,RRRRRDDRRRRU,0","41,45,UUUR,7","45,43,LLLDD,7","44,44,LD,7","44,45,RRRRR,7","45,44,RUR,7","46,46,RRRRR,7","47,44,R,7","48,48,RRR,7","49,47,RRRRRRUULLLLLUURRRRRRUUUUU,7","51,44,RRRRR,7","49,44,UURRUUUUURRRDDDRUUUUUU,7","47,49,RRR,7","51,49,R,0","52,48,R,7","54,51,LLURR,0","53,49,R,7","54,48,RR,7","51,28,R,4","50,29,DDR,4","52,27,RD,4","51,29,DR,4","52,29,R,4","56,49,LDR,7","53,30,RRR,7","51,32,RRR,7","52,31,RRRR,7","56,28,LLDRR,7","53,33,LLLLLDRDRRRDLLDDDDDLUUUUULDDDDDDD,7","55,32,R,7","50,34,RRRDDRUUURR,7","57,49,UR,8","58,49,RR,8","59,46,DDRRD,8","58,50,LDRR,8","59,50,RR,8","60,51,RR,8","57,29,DDDDDDDDDDDDDDDDDDRUU,7","45,14,R,6","12,20,R,1","50,23,R,0","25,32,D,3","38,32,LDR,4","34,33,RR,4","56,37,UUU,7","44,35,RR,4","47,35,R,7","11,36,DLDR,3","24,37,LUR,3","44,36,R,4","47,36,LDRDLLLLDRRRR,7","38,37,RRRRDLLLLDRRR,4","44,37,R,7","32,38,RRR,4","52,42,RRRULLLURULUR,7","21,39,RRRRD,3","42,39,DRRRRRDLLLLDR,7","38,40,RR,4","37,42,URR,4","34,42,R,4","39,42,LDR,7","45,42,RR,7","56,47,UU,7","52,46,RR,7","11,49,RDLDR,0","62,49,D,8","49,53,RULUR,0","46,52,RR,0","32,58,UUUUU,0","55,54,RDLDR,0","52,56,DDD,0","49,58,R,0","51,20,DD,0","4,33,ULDDRRUUULURRDDDDD,1","21,59,ULLDRDL,0","51,4,LDRDLLL,6","36,1,RURDDLLLLDRRR,5"]},"47":{"sig":"13bplsw","w":73,"h":66,"left":32,"pal":["#4CC2B2","#F4C430","#2B9E8F","#3A7BD5","#F07427","#2359A8","#1B756A"],"s":["18,5,DDDRUURRR,0","25,7,LLLLL,0","20,8,RRD,1","5,18,RRRURRDDRR,0","9,18,DDDRRRR,0","11,18,RRRRRDDDDR,0","6,19,RRDDD,0","7,20,LDRDD,0","22,10,LUL,1","20,10,DRD,1","10,20,RRRURRDDD,0","19,16,LLLLDLLLL,0","14,20,DD,0","20,17,LLLL,0","23,8,DDD,1","22,11,DDD,1","9,22,RD,1","24,8,DDD,1","9,23,LDD,1","7,24,DDD,1","25,8,RRDDDDDDDD,0","18,12,RR,1","18,13,DDLUUU,1","18,11,RUULDL,0","20,5,L,0","11,22,D,1","20,16,UULURRDD,0","9,24,RD,1","9,25,DLD,1","12,22,RD,1","12,23,DDD,1","11,24,DD,1","10,26,DLD,1","8,28,DRR,1","13,28,LLL,1","14,27,LLL,1","26,9,LDRD,0","25,11,DRD,1","23,12,RDD,1","23,13,DD,1","17,18,RRRRRDDD,0","25,13,D,1","26,14,DLD,0","26,16,DRD,0","17,19,RRRRDDDRRR,0","14,25,RULLDDR,1","17,21,URRRDDDD,0","19,21,LDDDDDDDD,0","19,22,DD,0","31,8,RDLLLLD,0","34,13,UUULLLLL,0","14,23,RRRD,1","28,11,DDDDDDDDD,0","8,37,RDLLUUUUUUUUR,0","6,31,DDDDD,0","5,32,DDDDDRDDR,0","16,24,DDDDDDD,0","17,25,DDDDDR,0","6,40,RRRRRUUUUR,2","7,41,RRRRRRRRRR,2","30,8,UR,0","31,14,LLUUU,0","2,37,RUUUUR,0","3,38,RUUUU,0","24,15,DLLLDRRRRDDD,1","26,18,DDDDD,0","27,19,DDD,0","32,5,DDRDRDL,1","32,4,RRR,1","8,31,DDDRR,0","33,3,RUR,1","9,30,DDDRRRRR,0","35,3,RDRU,1","35,1,RU,0","36,2,RRD,1","39,3,DDD,1","38,4,DDD,1","40,4,DDD,1","39,7,DD,1","41,6,DDDDD,0","40,8,DDLLDDD,0","8,42,RRRRRR,2","30,13,RULURRDDD,0","33,11,D,0","34,6,LURRD,1","42,7,DDD,0","37,5,LDD,1","37,6,DD,1","24,20,UULDDDRRDDD,0","34,7,RDDD,1","36,8,DD,1","8,39,RRUUULLURRRR,2","21,23,RRRDD,0","19,25,RDLDR,0","29,18,UURUL,0","11,34,RR,0","21,24,RRDD,0","14,31,RULLLLLDRDR,0","12,31,RDR,0","15,42,RRRRR,2","31,15,DDD,3","30,17,DDDDRRRRRR,3","29,20,U,3","21,25,RDLD,0","36,12,LURRD,0","32,15,DDDRRRRRDDDDD,3","19,30,RULUR,2","13,35,DDLDDDRRR,2","21,28,DD,2","17,31,RRRRRUUURRR,2","22,27,RRRUURRRDDDDDDLLDD,2","14,34,DR,2","28,24,LL,2","27,23,RRDDDD,2","15,32,DDR,0","16,35,RR,2","33,13,DR,0","17,34,RULLURRRDDDDDDR,2","33,15,DDRRRRRR,3","36,16,LULD,3","36,15,UURDDDRRR,3","40,11,LDR,0","15,38,LLDR,2","15,37,LURRDDDDRRR,2","18,41,RRURDR,2","39,20,UURRUUULLLUR,3","38,18,DDDDRR,3","39,21,R,3","39,13,RRRRRRUUU,2","41,12,RRRUUURRUR,2","47,7,RRRRRRD,2","50,6,RRRRDD,2","43,10,DL,2","54,5,LL,2","21,42,RRRUUUUULLUURRRRRUUURRRRDDDD,2","23,36,RRDD,2","40,14,RRRRRRD,2","28,22,URDRRRRRRRDDDD,2","47,9,RR,1","48,8,RRD,1","47,11,UL,1","46,11,DR,1","46,13,RDR,1","45,15,LLLDRRRRR,2","30,23,RRRRRDD,3","30,24,DDDDDDLDR,2","31,24,RRRDD,3","48,10,RD,1","48,11,DDR,1","49,12,RRR,1","33,26,ULLDDDDDD,2","32,26,DRDLD,3","52,9,LUR,1","50,10,DRR,1","51,10,RRR,1","55,10,DDDDLDDD,2","55,20,UUUUU,2","42,17,D,3","40,20,URRRD,3","37,24,DRUR,3","47,17,LLLLDRRRRRRDDRRRDDDDD,2","38,23,RRDDLD,3","34,27,DDDDDRRDDDDDD,3","33,29,DDDDDD,3","27,37,ULDDRRUUUUURRDD,2","29,34,D,2","42,20,LD,4","44,19,RRRD,2","48,20,U,2","32,30,DDDD,3","32,35,DDDDDDR,3","41,22,DD,4","25,39,DD,2","42,21,D,4","35,26,DDDDDRR,3","44,20,RD,4","46,20,DD,4","43,21,RDD,4","45,22,D,4","43,22,D,4","36,27,DRUR,3","40,26,DLDLD,3","27,44,UUUUULDD,3","54,13,UULD,1","41,25,DDDDDDDD,2","40,28,DDDDDD,3","39,29,DD,3","37,29,LDRRDDLDDDDDRRRDDDD,3","39,32,DDDLDRR,3","30,36,LD,2","49,16,RRRRULLLLLDDRRDDRRRDD,2","36,63,ULUR,5","37,62,UUUUULLLLLLUUUUUULDDDLL,5","36,60,LLDDDDL,5","31,59,URRRRRDLLLLDLDDDDDRR,4","30,61,UUUUUULL,5","29,60,UUUUL,5","28,59,UULUUULDD,5","38,62,DDRR,4","39,65,R,4","29,52,DLL,5","29,51,LDLL,3","26,53,LUUUUURR,3","29,49,LLLDD,3","41,59,ULLLDDD,4","39,63,R,4","39,62,R,4","30,50,LLLD,3","38,56,LLLLLL,5","38,57,RRR,5","32,55,UUUUUURR,5","39,61,R,4","41,60,LULD,4","33,55,RRRRR,5","36,54,LLL,5","33,53,RRRRRRRR,5","25,47,RR,3","37,54,RR,5","28,48,RR,3","30,49,RUR,3","32,45,LLLLLLLD,3","30,46,LLLL,3","28,47,R,3","30,47,R,3","31,46,R,3","32,47,RR,3","33,52,UURRR,5","36,52,LULD,5","36,51,RRRRRRDDD,5","39,56,URRRRRR,5","40,56,R,5","29,38,RURDDLLLDDDDR,3","40,43,DLLLUULLLLLLUULDDDRRDLLLL,5","35,49,RRRR,5","37,50,RRRRR,5","48,25,UUURDDDRUUUULLLD,2","46,23,RDLD,2","42,23,DRRRDDRRRRR,4","46,56,LLLLDD,5","53,17,LLDRRRDDD,2","33,48,RRRRR,3","43,27,LUURR,2","43,26,RDR,2","42,28,R,2","40,42,LUUULLLLUUULLDDDDRRRRRDDDR,3","42,31,DDRUUULURR,2","44,28,RRRRR,2","46,27,RR,2","49,27,RRRRRRDDDLLDLLLLDDD,2","40,45,LLLLLLLDRR,5","35,47,RUR,5","37,47,RRRRRUUUUUURRR,5","39,48,RDR,5","41,48,RRUUURR,5","42,49,R,5","43,54,R,5","51,21,DDDDDRRRRRDDD,2","43,51,URDRURDDLLLDRRR,5","45,54,RD,5","47,53,UUUULLLUUURR,5","45,29,RRRD,2","42,35,LURR,2","57,19,UUULD,2","53,22,RRRRR,2","55,21,R,2","56,18,DDR,2","57,21,RUR,2","53,23,DDRR,2","41,36,R,2","58,17,RRDLLDRRRUURRRDDRRDD,2","62,18,RDDD,2","64,20,RDLD,2","62,21,UU,2","65,22,D,6","67,18,LL,2","56,25,ULLURRR,2","46,31,LDDDDRUUURDRUULULLLDDDDDLDDRRR,2","44,36,RRRUURD,2","61,21,ULD,2","64,23,DD,1","65,24,DDD,1","61,23,URR,1","62,25,UUR,1","63,24,DDD,1","64,26,DDD,1","60,22,LD,1","60,23,DD,1","61,27,UUU,1","62,29,UUU,1","63,28,D,1","41,37,DDR,3","42,37,DR,3","38,46,RRRUUUUUUR,5","47,48,LLUR,5","50,32,RR,2","43,39,R,3","43,40,RR,5","58,26,UUU,1","59,24,DDD,1","60,26,DDD,1","61,30,UU,1","44,38,R,2","45,39,R,6","46,38,RRR,6","47,37,RRRR,6","48,36,R,6","49,35,R,6","50,36,RUR,6","57,25,U,1","57,26,DD,1","58,27,DD,1","59,28,D,1","43,44,UURR,5","50,34,UR,2","51,34,RRDDDDLLDDRRRRRRDDRRR,6","52,33,R,6","52,39,RR,6","53,32,RRRR,6","54,31,RRR,6","50,38,D,6","47,47,UULULLUR,5","54,33,DR,6","55,33,RRR,6","63,30,RRDD,6","66,31,DDDR,6","67,32,DRRD,6","71,35,DLDLD,6","47,39,RRD,6","50,40,D,6","64,31,DDDD,6","46,43,URULURRD,5","63,31,DD,6","63,34,DD,6","62,30,DDD,1","57,34,LDLDDRURURURUURURD,6","54,35,DDDRRRURURURUURDD,6","62,34,D,6","64,39,URRR,6","65,33,DDDRURDDLLLLDDDD,6","64,40,D,6","62,36,DD,6","55,39,RRRURURURD,6","62,39,DD,6","58,40,RURURD,6","58,41,RRURD,6","38,8,DLD,1","35,13,D,3","53,13,LLLDRRR,1","31,19,RRRRRDLLLLL,3","26,26,RDLDRDLLLLDRR,2","37,26,R,3","11,29,RRRUR,1","29,28,D,2","50,28,RRRRDLLLLLDRR,2","57,29,DRRDLD,6","26,30,R,2","23,31,RRDLLLLLDRRRR,2","25,33,DR,2","34,33,RDLDR,3","38,33,D,3","20,34,RRRR,2","0,36,RURD,0","20,37,RULUR,2","22,40,RULLLLLLURULUR,2","52,36,D,6","34,37,DD,3","4,39,RU,0","21,38,RR,2","37,38,RR,3","29,40,DD,3","34,41,RRR,3","56,41,LLLLLDRRRRR,6","26,42,DD,3","48,42,RR,6","61,42,RRR,6","33,43,RRRDLLL,3","37,52,RRRR,5","40,54,R,5","33,60,DLDRDLD,4","41,61,DDDD,4","15,26,D,1","42,59,DRUUURDD,5","66,40,LURRRUUUUU,6","70,34,DLD,6"]},"48":{"sig":"180lch4","w":68,"h":70,"left":28,"pal":["#E63946","#6E4422","#F0DEC2","#DEC59E","#3A7BD5","#C2A378","#2359A8","#946138"],"s":["45,3,LDRD,0","43,4,ULLL,0","44,5,LLLLLDDLL,0","38,4,RRRR,0","39,3,LLLD,0","42,2,LLLLLUL,0","48,4,LLD,0","41,6,L,0","33,0,DRURD,1","32,0,DDDDDDDDD,1","31,2,DDDD,1","36,2,LLLDDDDRRDDDDDD,0","37,4,DRDLLDD,0","36,9,DDDDLLLLLDDDDDRRDDLL,1","37,15,UUUU,2","38,12,DD,2","32,19,L,1","34,8,ULDDRDDDLLL,1","33,10,DLL,1","31,10,R,1","40,20,UUUUUULU,2","36,14,DDDDDD,1","41,16,DDDRRRDDDD,3","45,20,DDRD,3","45,23,DRDL,3","48,25,ULU,3","49,25,DRDL,3","47,25,DD,3","48,26,DDDRRR,3","50,28,L,3","38,20,UUUUUR,3","42,22,RULUR,3","41,20,DLD,3","39,16,DDDDDDLL,3","41,22,DDD,3","38,21,L,3","44,24,DDDD,3","43,23,LDRD,3","42,25,DDDD,3","43,26,DDD,3","28,10,RDRU,2","28,11,DDDDDLL,2","27,12,DDDL,2","26,13,DLDD,2","35,14,DDDDDD,1","24,16,DDDDDD,2","30,18,UUUUUUL,2","29,20,UUUUUUU,2","23,17,DDLDDDDDD,2","21,20,DDDLLDD,2","23,20,DDDDDDDL,2","30,21,UU,2","30,8,DL,2","18,24,DDDDD,2","17,26,DD,2","16,27,DD,2","22,26,LLLDDD,2","26,18,RRULLLDDRRRDDD,2","46,26,LDDD,3","46,27,DRD,3","29,21,D,2","34,14,DD,1","51,30,LLLL,4","52,29,DRRRDDL,3","49,31,RRRRR,4","53,32,LLLLLL,4","55,33,LLLL,4","48,34,URRDRRRRR,4","56,34,DDDDD,5","57,35,DRDLD,5","59,37,DDDDLLLL,5","43,31,RRRRR,4","60,38,DDD,5","61,40,D,5","58,38,DDLLL,5","55,35,LLDDLL,5","55,39,UUULDDDDDLLLLLL,5","40,23,DD,3","33,16,UULDDDRRDD,1","34,20,DDDDDD,1","52,35,DL,5","51,35,LDL,3","39,23,LLDDDD,3","46,29,DLLLL,3","20,27,RDLD,2","27,20,D,2","26,20,LDDDDD,2","27,23,ULU,2","24,23,DDD,2","51,38,RDRU,5","53,40,LLLLLLDLL,5","47,33,DLLLLLL,4","49,34,DLLLDDLLLL,4","39,24,LDRD,3","38,26,DRD,3","46,32,DL,4","45,32,LLLLLLLL,4","44,33,LLLLDLL,4","42,31,LUL,4","51,39,LLLL,5","37,31,RRR,4","39,33,LLD,4","26,24,U,2","36,21,LD,1","36,22,DD,1","35,23,DD,1","36,25,DDDD,1","35,26,DLD,1","35,28,DLDRD,1","33,21,LD,1","33,22,DDDD,1","31,21,DDDDDDRRDD,1","30,22,DDLLLD,3","26,25,DDDD,3","25,26,DDD,3","24,27,DD,3","49,37,RDLL,3","21,29,RURD,3","21,33,UULDDDRRUUUULLLLLL,0","16,31,RRRDDLLL,0","18,32,LLLLLU,0","13,33,RRDLL,0","12,33,DDD,2","11,34,DDLD,2","14,30,RDL,0","11,37,RRRRDDDD,3","9,37,D,2","10,38,RRDDD,3","13,38,RDLD,3","14,40,D,3","13,35,DRRRDDDD,2","11,39,LLDD,3","20,37,UULLLLLL,3","16,41,RURD,3","29,26,UL,3","30,25,DDDD,3","11,41,ULD,3","47,36,RDLDLLDDLLLLLLD,3","8,39,DD,2","18,37,LURRD,3","27,26,RDDD,3","27,27,D,3","29,27,DD,3","24,34,UUURDDDRURRULLUULLLDDDD,0","29,41,UULLLUUUULLLLL,3","40,28,UURDDDLLDLLLDDDDD,3","18,39,LURRDDD,3","43,35,RDLLULLLLLDD,3","34,31,LLLDD,1","21,36,RRRRDDDDD,3","21,37,RRRDD,3","35,32,DDDDRD,1","37,41,UUURUURRRDLLD,3","41,39,RRRULLLLDLLDD,3","20,38,DDD,3","24,41,ULUULL,3","29,33,UULLURRRDDD,0","22,39,LDD,3","22,40,D,3","34,32,LD,1","32,32,DDDDD,1","34,33,DLD,1","34,35,DDD,1","33,36,DDD,1","35,37,DDLDDDDDD,1","36,38,DDDDDDD,1","35,40,DDDD,1","35,45,D,1","28,37,UURDDRUUULLLDDDDRRRD,3","26,40,D,3","31,34,DDDDRDDD,1","31,39,DDDDDD,1","33,40,DDLDDD,1","33,43,DDD,1","30,40,D,3","28,41,ULD,3","65,47,DLUL,1","62,47,LLLLL,1","63,51,UUUL,1","63,52,LLLL,1","62,53,LLLL,1","62,49,DDLUUUL,1","59,48,LLLLLLL,1","56,47,LLLLLDD,1","59,49,RDDL,1","52,50,URRRRRR,1","59,50,LLLLLD,1","61,54,DLLLLLDD,1","57,54,RRR,1","53,50,DL,1","55,52,RUL,1","58,57,UL,1","58,52,ULDDLL,1","52,54,RRRR,1","57,57,DRD,1","50,47,DDDDDDLLLLLLUUUUULLL,1","59,59,UUURD,1","55,55,DL,1","54,55,LD,1","64,49,D,1","51,50,D,1","56,58,DDDLL,1","57,59,DD,1","47,47,RRDDDDD,1","58,60,D,1","55,57,DL,1","54,57,LLLDD,1","52,55,DLLLLLL,1","53,58,LDDLLLD,1","52,53,RRULLLDDDLLLLLLDDD,1","50,54,LLLLLLDDDDLL,1","45,48,DDDDRUUURDDDRUUUULLULLLLLLDDDLLLLLLDDD,1","54,60,RULLDD,1","65,64,LLLLLLLUULLLLLDDDDDDLLLLLLDRRRRR,6","53,69,RRRRR,6","54,68,RRRR,6","43,49,LLDDD,1","54,65,UURDDRUURDDRDLLLLDRRRR,6","59,69,UUUURRR,6","63,65,RDLLDDLLDRRRR,6","65,65,DDLLDRRDRUUUUURDDD,6","67,63,LLLLLLLLURRRRR,6","52,67,LLUUL,6","42,52,UURDDDLLD,1","50,57,DDLL,1","49,64,RRDDR,6","46,66,RRRD,6","48,67,LLL,6","50,62,RRDDD,6","51,63,LLLDDLL,6","44,63,URRRRR,6","39,47,DDLLLURRUL,1","40,51,LLDD,1","49,58,ULLLDDL,1","36,46,DLLLL,1","48,60,DLLLLL,1","40,52,LDDDD,1","40,53,D,1","48,58,LDDL,1","45,60,LLLL,1","44,59,LLL,1","42,54,RDDDL,1","46,68,DLLL,6","40,68,RRRRR,6","42,69,LLLLLL,6","35,48,LLLL,7","32,50,RURR,1","32,49,LL,7","37,51,LLDD,1","45,66,UL,6","44,66,DLLLLL,6","39,68,LLLL,6","35,69,LLLL,6","41,66,RR,6","34,54,RRUURD,1","43,65,L,6","46,64,RULLDLLLLLUULLLLLL,6","41,65,L,6","36,66,RRRR,6","38,67,LLLL,6","34,68,LLLL,6","41,58,UURULLDDDLLLLLDDRRDLLLUULLLL,1","39,57,LLLLLL,1","34,58,LLLL,1","32,46,LDLLLL,1","30,48,LLLL,7","26,47,LLLL,7","30,69,LL,6","38,55,DLLLLL,1","36,55,RUR,1","30,55,RRRRR,1","33,51,DDDL,1","30,50,RDD,1","29,49,LLLD,7","31,54,L,1","39,65,LLLL,6","31,66,RRRR,6","33,67,LLL,6","32,51,DDL,1","29,54,URUULULLDD,1","35,63,RRRRD,6","25,48,DDDD,7","38,64,LLLL,6","26,51,DD,7","34,65,LLLLLL,6","30,66,L,6","30,63,RRRR,6","33,64,LL,6","32,56,DLLLL,1","31,56,LLLLLD,1","30,64,LLLLL,6","28,51,DDDLLLULLLDDD,7","24,48,LLLLD,7","21,47,LLLL,7","21,50,URRRD,7","33,60,L,1","24,52,UL,7","23,52,LLL,7","23,50,LDLLLL,7","20,50,LLLL,7","29,58,LL,1","29,59,LL,1","31,60,LLL,1","26,67,RRRD,6","28,68,LLLL,6","28,66,LLLLL,6","27,69,LLLL,6","25,67,LLLL,6","19,48,DLLL,7","18,48,LLLD,7","16,47,LLLD,7","27,65,LLLLL,6","14,48,DDRD,7","23,68,LLLL,6","22,69,LLLL,6","22,66,L,6","33,61,LLLL,1","33,62,LL,6","26,58,DDDL,1","30,62,L,6","28,63,R,6","21,53,L,7","20,54,RDDLULD,7","27,60,DRDLLLL,1","27,63,LLLLLLULLDDLLDDRRRDLLLLUULDD,6","18,68,LLLL,6","17,69,LLLL,6","23,56,UURDDDLLLLLLUUURUULLLLLULLL,7","18,53,L,7","29,55,LLLLDDDL,1","25,59,DL,1","24,61,L,1","24,59,LDL,1","23,58,LLL,7","22,59,L,7","13,49,DLL,7","16,53,LLL,7","13,52,L,7","12,47,DDLLLL,7","17,54,LLL,7","11,48,ULLL,7","10,48,LLL,7","7,47,LLLL,7","2,47,D,7","6,49,ULLL,7","7,52,UUU,7","5,49,LLD,7","4,52,UU,7","6,53,UUUL,7","5,53,UU,7","16,55,R,7","17,56,LL,7","15,55,LL,7","13,54,L,7","17,57,L,7","20,59,L,7","19,58,LL,7","23,62,LULL,6","11,52,D,7","10,50,DD,7","21,60,LL,1","8,50,RDDDDDD,7","8,51,D,7","10,53,D,7","11,54,DRD,7","10,55,D,7","11,56,D,7","19,61,LL,7","16,58,L,7","18,59,DL,7","17,59,L,7","8,53,LD,7","8,54,DDDD,7","6,54,DRDD,7","8,59,RRDD,7","9,60,D,7","17,62,RD,6","15,63,RR,4","16,64,L,4","13,68,LDLL,6","14,66,DL,6","11,68,LLLL,4","9,69,LLLL,4","16,62,L,4","13,66,LDLL,4","9,67,LLLL,4","6,68,LLLL,4","4,69,LLLU,4","0,68,UUUU,4","15,57,LDLDLDDDRUURURDRDLLDDL,7","2,64,DDRUURDDDLLLUU,4","35,5,LURUL,1","31,7,DD,1","37,20,UUUU,3","43,18,LU,3","28,23,R,3","32,23,DDD,1","20,25,RUL,2","33,30,LLURUL,1","37,29,RUL,3","19,34,LLL,0","45,35,D,3","44,41,LLLL,3","17,51,L,7","14,56,L,7","13,57,LDLLUL,7","11,59,DD,7","42,61,LLLLURRULLLL,1","52,61,LL,1","41,63,RRULL,6","1,64,UL,4","10,63,LLLL,4","6,65,RRRULLL,4","24,64,LLLL,6","21,65,LLL,6","61,67,LUR,6","12,63,LULLLLLLLLLDRRRDDDRRRRRUURRRRDLLLD,4"]},"49":{"sig":"1gzx61u","w":76,"h":58,"left":29,"pal":["#84807D","#5F5B58","#8E9AA8","#222129","#A8B3BF","#F5EFE2","#A8A4A0"],"s":["62,7,DDDDD,0","61,9,UUULL,0","59,11,URDRU,0","59,5,RULLLLLLDD,0","58,3,LULLLLUULLDDD,0","57,9,RRRUUL,0","52,6,UUUUU,0","53,5,UURRR,0","53,6,DDLLLDD,0","52,7,LLLD,0","63,9,DDD,0","58,5,LLLDD,0","54,7,D,0","64,11,DDDD,0","59,8,LUULLDD,0","63,13,DL,1","60,13,RR,0","61,12,LLD,0","47,1,URRRDDDDD,0","61,14,LLLDDDDDD,2","51,4,DDLLLUUULL,0","49,5,UUUULDLLLL,0","63,15,LLLLDD,2","56,9,LD,3","63,16,RDDDD,2","65,19,DDLDRD,2","66,23,DDLLLLLL,2","62,22,RDDRR,2","54,9,DDD,3","46,1,ULDLLL,0","56,10,RD,3","53,9,DDD,3","56,13,UUL,3","61,17,DDDRUUURDDDDLL,2","55,12,DD,3","62,16,LLDDLDDD,2","57,13,URD,0","47,5,U,0","52,9,LDDL,0","52,13,UUU,3","46,4,DDDDLLLDDLLLL,4","47,6,DRDLD,4","53,14,URD,3","57,14,DDDDDLL,0","43,2,LDRDL,4","49,13,DRUULUUULDDDDDDRRDDDLL,4","45,3,LDRDL,0","43,6,RDRU,4","43,5,LLUUUULLLLD,4","43,7,LLL,4","42,6,LLLLLLDDDDRRD,4","61,22,LL,2","62,23,DLLLLL,2","57,23,RRRR,2","52,21,UUUUUUU,0","51,12,DDD,0","51,16,DDDDDD,0","56,14,DLLLDDDD,3","38,5,RRUUU,4","66,26,LDRD,2","67,27,DDL,2","38,3,RUL,4","39,4,LLULL,4","37,5,LULDLU,4","46,9,LLDRD,4","54,19,UURUL,0","64,26,LLDRRD,2","47,10,LD,4","64,30,RRR,5","47,11,DDDLLLLLLDDD,4","57,20,LD,2","64,31,RRR,5","68,31,DDDDDLLLLDD,2","74,31,LULLLLDDDDDDD,2","70,37,UURRRRDLLLDDDDLLLL,2","70,39,ULLULLLDDDD,2","69,39,LLLDDDDDDLLL,2","67,41,RRRDLLLDD,2","64,44,R,2","63,43,DLUL,2","69,44,ULD,2","63,42,RRDL,2","70,34,RRRR,2","75,34,ULU,2","64,41,UULLLL,2","72,33,RULLDLUU,2","63,40,DLL,2","62,42,L,2","62,40,L,2","67,35,LLLLLLLL,2","61,33,RDRRRRR,2","61,34,LL,2","63,36,LLL,2","65,33,RRULL,5","63,37,DL,2","62,37,LDL,2","63,33,RUL,5","56,23,URURD,2","62,32,L,5","65,28,DLLL,2","55,20,DDDDD,1","56,24,D,1","62,30,RD,5","60,30,RDR,5","59,33,R,2","58,26,RRRD,2","47,15,LD,4","54,20,DDDDDLLDDD,1","46,13,ULLLL,4","44,11,LLLDL,4","40,11,LDL,4","45,13,LLLLLLDDD,4","40,14,DDDDDLLLLLUUUULLLUUUU,4","63,28,LLDL,2","60,31,LL,5","60,32,L,2","50,19,DL,4","49,19,LLLDDD,4","59,30,LLL,5","34,3,ULDDDLLL,4","31,3,RDLL,4","53,20,DDDDLLL,0","52,22,DLL,1","47,16,RRDLLLLLLDDD,4","47,18,LLLDDDD,4","45,19,DDD,4","42,15,RRRDLLLDDLDDLLLL,4","43,22,ULUU,4","60,28,LDLL,5","35,6,LLLLLL,4","35,7,DDLLL,4","53,26,RDLDDLLLL,1","53,30,LLLLLLL,1","49,31,LLLLDDRRDLLL,1","60,27,LLLULLDD,5","48,27,URUUUURULLULDDDDDDDDL,4","30,8,RRRRU,4","33,7,LLLL,4","37,11,DLULUL,4","49,27,RUURDDDLLLDL,1","46,29,LLLLUURRRRUULLL,4","45,30,LDLUL,4","45,26,LLLLDDDDL,4","36,18,UUUURDDDDRRULUUUULLLULULULL,4","31,9,LLULLDDD,4","28,9,DDDDDDDDD,4","45,23,RDLLULLLL,4","42,22,LLL,4","43,24,LDL,4","41,24,LLLLDDDDDLL,4","39,23,LLLDDDDDLLDDDDLUUUUL,4","41,21,L,4","39,21,LLLLLL,4","36,20,LLLLDDDDDDLLLLD,4","46,35,LLLLL,1","45,36,LLLLDDDDLL,1","24,5,RRRRD,6","26,4,LLLDDD,6","28,7,LULD,4","25,6,LDDDDLLD,6","25,9,UU,6","26,8,D,6","34,16,DDDL,4","32,17,LDLDDDDDDDRUUUUUURURUULLLLDDDDL,4","28,19,LLDDD,4","27,20,DDDDD,4","26,10,LDLD,0","26,11,DRDL,4","25,12,DDDLLLLLDDDLLUU,0","19,17,UU,0","23,8,DLU,6","22,5,DDLLL,6","40,25,LLDDD,4","18,10,UUUURRRULLLLDDDD,6","21,8,LLDDDLLLUUU,6","40,29,UUULDDDDLLLD,4","35,30,D,4","21,9,LDDDL,6","21,10,DDDLLLLLLD,6","18,12,LLLLLDDDDL,6","14,13,DDDDDLLLLLLUUUUURRRRU,6","44,32,LLULLDDLLLL,1","33,24,DDRUUULURRDDDDDLLLLDDRDD,4","44,33,LDLLLLLD,1","16,7,UL,6","14,6,DRDL,6","27,14,LDRDDDLUULD,4","24,16,LDRD,0","25,18,DDDDDDDDD,0","23,11,DDRDLLLLLLLDD,6","16,14,DDD,6","17,17,DLD,0","15,15,DDD,6","22,16,LDRD,0","21,21,ULURU,0","23,18,DD,0","42,39,URUL,1","24,19,DDLD,0","24,22,DDDDLLLDDLLLUUUUUULLLDDLLLL,0","14,10,URDDLLUUU,6","13,7,LDDDDLLLL,6","11,12,LLLL,6","5,12,DDDDLL,6","2,16,DDDD,6","1,17,DDDDDDD,6","39,35,RDDDDLL,1","44,37,DDDDDDDD,1","43,39,DDDL,1","45,39,DDDDDDD,1","42,40,DLLDDDDDDLL,1","41,42,DDDD,1","44,46,LDDDRUURDDDDDD,1","45,54,LLLL,1","42,53,RRUULLLLL,1","44,55,LLLDDLLLLL,1","36,52,RRRRRRR,1","41,53,LLLLLL,1","36,54,RRRRDDLL,1","39,55,LLDL,1","36,55,LLL,1","35,54,LL,1","35,56,L,1","44,50,LLLLUULLLLUUUUURRRUL,1","39,41,LUL,1","38,51,L,1","0,20,DDDD,6","34,53,L,1","39,49,DLLLDLLL,1","35,52,LL,1","39,36,DDLLLLL,1","37,39,LL,1","38,49,LLLL,1","35,50,LL,1","30,27,LDRD,4","36,36,UURDDRDLL,1","26,23,DDDDDDRRRDDRRDD,4","32,32,DDDD,0","11,10,LLL,6","8,9,RRURD,6","33,46,RRDD,1","33,48,R,1","34,47,L,1","28,30,LDRD,0","30,32,LD,0","30,33,DDDDDL,0","31,34,DDD,0","25,28,DDD,0","26,30,DDDL,0","25,32,L,0","24,27,LLDDD,0","27,32,DDDDD,0","28,33,D,0","36,40,L,1","23,29,URD,0","6,13,RDDDDDD,6","6,14,DD,6","37,31,RRDLLLLDDDDDLLDDRDDRRRDLLLLLDLLLL,4","30,44,LLL,1","33,43,DRURDDLL,1","17,24,UL,0","16,24,DDDD,0","17,25,DDDDRRD,0","3,17,RDLD,6","24,31,ULDDLL,0","22,31,LLLLUL,0","30,40,RRRD,1","32,41,LLDL,1","5,17,RDLD,6","4,19,DDDD,6","3,20,DDDDD,6","6,19,DDDDD,6","5,20,DDDDLD,6","2,21,DDDD,6","26,34,DL,0","25,34,LUL,0","32,37,DDLLL,0","26,36,D,0","23,34,DRD,0","25,36,DDD,0","15,25,DL,0","15,19,LLLLLLLDD,0","14,25,LD,0","18,21,LLLLDDLLLLD,0","7,20,DDD,6","29,40,LLL,0","29,41,LDLDLDL,1","27,41,LLLL,0","25,40,LLLL,0","26,42,LLLLL,0","25,43,LLL,0","24,44,LLLL,0","22,41,LLLLL,0","21,43,LLLL,0","20,42,LLLLL,0","21,23,LDLDDDRUURURDRUULULLULULLLLLLLLLLDD,0","8,22,D,6","22,33,DL,0","21,33,LLLLL,0","20,32,LLL,0","17,31,LLLL,0","16,32,LLLLL,0","3,28,RRRRRRRRRRRRULLLLL,0","9,23,DDRRRDL,6","22,37,DRUUL,0","22,35,LLLLL,0","20,34,LLL,0","24,37,DDLLLUUULLLDDLLLLLUUUUUL,0","15,30,RUL,0","10,26,LLLLLLLLDDLD,0","14,29,LLLLLLLLLLLLDDD,0","2,33,RRD,0","4,35,RRRRD,0","14,30,LLLLLLDDRRDDDDDD,0","11,33,DD,0","12,34,DDD,0","11,36,DD,0","12,38,DDDLUULLL,0","5,36,RRDD,0","7,39,DDDD,0","18,45,DDDDRUUUUULLDDDDDLLLLLDDDD,0","18,51,LLURRRDD,1","16,54,RRRULLL,1","16,55,RRDL,1","16,56,DLLL,1","12,57,L,1","18,52,LLLDDDDL,1","13,56,LLL,1","14,55,LLL,1","13,53,UUURRDLDDDL,0","12,54,L,0","11,53,UULL,0","9,52,RDDD,0","15,48,R,0","15,46,RD,0","15,47,LLL,0","12,48,RR,0","9,53,DD,0","16,45,UL,0","15,45,L,0","12,46,RR,0","10,49,RD,0","10,50,LUL,0","7,54,UUUURD,0","8,52,DDD,0","10,48,R,0","13,45,L,0","14,44,L,0","11,47,L,0","11,46,L,0","9,48,L,0","11,45,L,0","9,47,L,0","35,1,RDL,4","55,1,L,0","38,8,LDRRRRRULLLULL,4","57,8,U,0","7,10,DLD,6","29,11,URDRDLLDRRDLLD,4","58,10,D,0","35,14,LULU,4","4,15,LURU,6","13,17,LLULLURRRULLL,6","31,15,L,4","56,16,DDL,2","10,17,L,6","19,19,LL,0","22,19,DD,0","60,21,UU,2","11,21,L,6","11,22,RRUL,0","29,25,LURULURUL,4","19,23,U,0","38,22,LL,4","48,22,DDD,4","8,24,DL,0","6,25,L,6","59,25,LL,2","4,27,L,6","9,27,LLLL,0","56,27,DRR,5","28,28,L,0","45,28,LL,4","20,29,RDL,0","56,29,L,5","1,30,D,0","7,32,LLLLURRRRULLLL,0","12,31,LLL,0","48,33,ULL,1","5,34,RRRRULLLL,0","14,34,URDRDLLDRRRDLL,0","33,36,RULURUL,0","41,33,R,1","29,37,LURUL,0","8,37,RDL,0","13,40,RRRRRRRULURUL,0","73,37,L,2","26,39,RRULL,0","67,38,L,2","18,39,LLLLL,0","13,41,RDLLLLLLURRULL,0","16,41,L,0","11,43,LLL,0","43,45,LURUL,1","37,44,RRDLLDRR,1","68,45,L,2","42,46,DLDRDL,1","9,56,L,0","43,56,L,1","27,26,D,0","9,35,D,0","16,43,LLLLDLLLLDRDLLDDD,0","0,29,UUUURDD,6","71,31,R,2","7,44,D,0"]},"50":{"sig":"101nu79","w":55,"h":74,"left":33,"pal":["#D49812","#BA8456","#6E4422","#946138","#5D9CE6","#56B856","#3A7BD5","#2D9C4A","#2359A8"],"s":["28,0,LLDD,0","24,3,UUUR,0","23,2,ULLDD,0","24,4,RUUU,0","26,3,RUURDD,0","22,2,DRD,0","18,3,URRD,0","18,6,RUUU,0","21,5,LURR,0","16,7,UUUUR,0","18,5,ULDDD,0","14,7,UUUR,0","15,5,DDDL,0","11,10,RURR,0","7,11,RRRR,0","13,5,DDDL,0","7,10,RRRU,0","11,7,DD,0","7,13,RRRU,0","5,13,RURRR,0","5,15,LURRDDLLLDRRRRUUURR,0","2,20,UURRRR,0","4,21,UURR,0","1,22,URRUU,0","5,20,DD,0","2,22,RRDD,0","3,24,ULLD,0","2,24,DDRR,0","3,25,R,0","2,29,UURR,0","3,28,DDD,0","0,28,UUUR,0","1,26,DDDD,0","2,30,DDRDR,0","0,34,UUUUU,0","1,31,DDDD,0","2,33,DDDD,0","1,36,DDDR,0","2,38,RRRD,0","4,36,UULDDDR,0","3,39,RDDDD,0","5,40,DDDDDDRRR,0","5,47,RRRR,0","6,41,DDR,0","6,48,RRRR,0","7,49,RRRR,0","3,43,UULUR,0","8,50,RRRR,0","9,51,RRDD,0","8,44,LLD,0","7,45,R,0","12,51,DDDRRRRRURDDDLL,0","13,50,DDRR,0","17,55,LLD,0","17,57,RRDR,0","19,56,UUR,0","21,58,RRRR,0","22,59,RRRR,0","21,56,RRR,0","24,57,RRDR,0","25,56,RRRD,0","28,58,DD,0","27,59,D,0","26,60,DDDD,1","49,72,URUUUU,2","48,67,DDDD,2","46,66,RRRD,2","46,70,RUUULLLLLDDDDDDLLLLLL,2","46,68,D,2","37,72,RRRR,2","44,69,UR,2","45,72,URR,2","43,68,DD,2","45,69,DLDD,2","43,71,DDRR,2","37,71,RRRR,2","48,73,LLURR,2","40,70,R,2","36,69,DDD,2","39,70,LLU,2","39,69,LUULLLUU,2","37,68,LLLUULDDDDD,2","40,69,RUUUU,2","39,67,DR,2","40,65,DD,2","39,66,U,2","35,71,DDLL,2","34,69,RDLDDL,2","38,66,U,2","37,66,U,2","36,66,U,2","32,67,DDDD,2","32,73,ULLL,2","31,73,LLL,2","31,71,UUUU,2","26,71,RRRR,2","28,72,LLLL,2","27,73,LLLL,2","22,73,LL,2","28,69,LLLLLDDDLL,2","18,65,DDDDDRUUUUURDDDDDRUUUUURDDRUURDDRUURDDDLLLLDDDLLL,2","20,72,LLLL,2","19,73,LLLL,2","15,65,RRDDDLLDDDD,2","14,68,DD,2","14,73,UULL,2","12,69,LLD,2","12,73,RUL,2","16,66,DLLL,2","14,66,R,2","12,65,RR,3","11,66,RR,3","12,67,L,3","30,67,DDD,2","31,65,DR,1","24,70,DRURRRRUU,2","32,63,DDRR,1","30,66,UURUURR,1","33,63,DRUU,1","30,62,D,1","29,67,LURU,2","28,68,LUUURURUU,2","17,12,LLLD,4","15,11,RRRR,4","16,10,RRRR,4","18,9,RRURRRRRDDRRRR,4","13,13,DDRR,4","12,14,DDDR,4","22,7,RRR,4","14,14,RRRR,4","11,15,DDDR,4","15,13,RRRURRRRRR,4","10,16,DDDR,4","11,21,LDDLUUUUU,4","10,20,RRUR,4","25,6,RRRR,4","20,11,RR,4","14,16,L,4","13,18,RR,4","14,17,RRR,4","15,16,RRR,4","16,15,RRRR,4","8,20,DDDDDDLLDDDDDRRR,4","21,9,DRURRDLDRR,4","7,27,DDRRR,4","7,30,RRRDDLLLLDRRRDDDLLDRRR,4","20,13,LD,4","20,14,R,4","23,13,LL,4","10,33,DDDRUUR,4","26,11,R,4","23,14,LDRRRDRRRDRRDR,4","11,22,DR,5","10,24,L,4","26,7,RRRR,4","8,28,URR,4","9,28,R,4","12,21,DR,5","25,14,LU,4","26,8,DRRR,4","27,8,RRRR,4","35,6,LLLLDRRRR,4","37,9,LLLLLURRRRR,4","36,7,R,4","13,20,DRR,5","14,20,RR,5","12,37,LDRRRDDDDRRRRRDDDDRRDDDLUULDLUUUUULDLULDDDDDLUUUUULDDDD,6","25,13,UR,4","11,33,R,5","38,7,DDDR,4","13,23,RR,5","14,22,R,5","27,12,RRRR,4","25,36,LLULLLLLLLLLLLDRRRDDDDDRRRRRDDDDRR,6","28,11,R,4","12,32,L,5","10,25,LDR,4","14,19,RR,4","32,10,LULDDRR,4","26,13,RRR,4","16,40,R,6","18,40,R,6","36,22,UUUULLLLULULLULLLURRR,7","16,39,R,6","11,31,R,5","25,28,LLLLLLLLLLLLDLLDRR,7","32,12,RRR,4","37,10,LLLLDRR,4","17,23,LUURRRRRRRRRRRRRRRRRRRUULDLULDLULDLUULDDLUUULDDDLUUULDDDLUUUUR,4","21,39,LLLURR,6","20,40,R,6","13,31,DDRR,5","14,32,R,5","30,13,R,4","13,24,LLDRRDRDRRRRRRRRRRRRD,7","15,24,LDRDRRRRRRRRRRRRDRRRRDR,6","38,17,LLLLLULULLURR,7","32,13,RRR,4","17,38,LURRRRRRRRR,6","18,24,LLDRRRRRRRRRRRRDRRRRD,6","19,24,RRRRRRRRRULLLLLLLLLLUR,5","21,44,UUURRRRRUUUUUULLURRRRR,6","14,31,R,5","15,30,LURRRRRRRRRRRR,7","37,16,LLLULUR,6","27,35,DDDDRRRRDLLLLDRRR,6","22,44,UUR,6","28,35,RRR,6","30,34,R,6","33,44,ULULUR,7","28,38,R,6","32,40,UR,6","30,38,R,6","28,37,UR,6","29,37,RR,6","30,36,R,6","32,38,RR,6","38,16,ULLLUR,6","30,42,LLLLLLDLDR,7","33,40,RR,6","34,39,RR,6","23,45,R,6","36,43,LLULUR,6","36,40,RR,6","37,41,LLDRRDRR,6","32,37,RR,6","34,35,LLDRR,6","45,43,LLLLLULLURR,8","37,39,RR,6","35,38,RRRULLLUURDR,6","39,40,RR,6","40,39,R,7","38,36,RR,7","24,30,LDDLDDRURUURURDDLDRR,7","28,33,R,6","23,46,LDR,6","39,38,UR,7","40,38,R,7","41,37,U,7","30,31,RRDLLDRR,6","32,34,RRRULLUUULLLLDDLLUUUURR,6","46,43,ULLLLLUR,8","24,46,DR,7","37,35,R,7","39,35,RR,7","43,41,RRRULLLLU,6","42,36,DDRRRRRRRR,8","50,37,LUULLLLLLLUUU,8","28,31,UURRRRRUUUULLLLUUURRR,6","30,24,URR,6","31,24,R,6","41,34,UU,7","26,45,LD,7","28,44,LLLURRR,7","26,46,DDLLDRRRRRUUURRR,7","27,47,DRUULUR,7","40,34,UUU,7","22,49,URDDR,6","42,31,LURRRRRRRRR,7","25,50,RR,6","38,33,UUUURURRRRDLLLDLDDDDLLUUUUUULLUUUUURRRR,7","36,24,RR,7","50,29,LLLLLLUULLLLLLLLUURRRURRDDRRRRDDRRRRUUU,7","42,25,UUU,7","46,25,DD,7","40,23,RU,7","47,27,RU,7","47,25,D,7","48,25,UU,7","30,47,RR,7","43,25,U,7","43,23,UR,7","45,19,RDDDDLLDDRURR,7","45,22,UU,7","47,23,UUU,7","49,24,UU,6","30,48,RRDLLDR,7","29,45,R,7","31,43,LLDRRR,7","31,45,RR,7","47,19,RR,6","44,19,DD,7","48,20,DRRDDRRRULLUU,6","49,20,RU,6","50,24,RD,6","50,25,DR,6","51,19,ULLU,6","50,27,RR,6","52,26,UURD,6","39,19,LDDRURURDDLDLLLUUUURRRRRDDDRUU,7","50,28,R,6","48,18,UU,6","53,26,RDDD,6","53,27,DD,6","47,18,UULLUUUU,6","52,28,DDDD,6","46,12,DDDR,6","51,29,DD,6","52,33,D,6","53,37,UULDDDD,8","43,18,RRRULLLUUUU,6","44,16,UU,6","44,13,U,6","42,17,UU,6","50,36,UUUURD,6","42,14,U,6","52,40,LD,8","41,17,UU,6","41,14,UURRU,6","39,17,RUU,6","39,16,UURU,6","39,11,LDLDDRURURU,4","42,11,LU,6","40,10,U,4","41,9,RDR,4","22,50,DRRRR,6","24,52,LLLUULDLUULDLUUUUULDDDD,6","27,53,LLLL,6","25,52,RRR,6","27,51,RRRR,6","29,52,R,6","29,53,LDR,8","51,34,DDDDDLLLLDDDDDR,6","31,54,LURU,8","33,51,LDDD,8","33,52,DRR,8","34,52,R,8","50,43,LDDLLLDRR,8","34,51,RRRRR,8","39,52,LLDLU,8","32,50,RRRRRRR,6","33,49,R,6","35,49,R,8","34,48,R,6","33,48,UR,6","36,48,RR,8","33,46,RURURDRURRRRDLLLDLLLDR,7","37,49,R,8","40,49,LURRRR,8","37,47,R,8","45,48,LD,8","42,47,LLLURRRUU,8","45,47,LLUUURRR,8","11,6,RD,0","10,7,DLDL,0","39,9,UR,4","45,11,LU,6","36,11,R,4","36,13,U,4","50,17,ULULULU,6","22,16,LLDRRDLLLLLDR,5","22,20,LLLURRR,5","17,20,R,5","52,20,D,6","7,25,UUU,4","20,22,RRRRRR,5","27,22,R,4","34,23,UR,7","34,30,RRULLUUUUU,7","37,26,RRRU,7","11,26,RDR,5","11,27,DR,5","16,30,RR,5","19,30,RRRDLLLLDRRRD,7","16,32,UR,5","34,32,U,6","36,33,ULUR,7","43,31,RRRRRRR,7","17,32,DRRRDR,7","43,32,RRRRRRDLLLLLLD,7","16,33,DRRR,7","7,35,RUL,4","14,34,R,7","44,34,RRR,7","48,34,R,6","22,36,LLLLL,7","43,36,RR,7","48,36,LLDRR,6","13,37,R,6","43,37,R,7","8,39,DRRRRRULLLLUR,6","22,38,RRRDLLLDRRR,6","43,39,RRR,6","48,40,RRDLLDRRR,8","9,42,RRRRULLLL,6","10,43,RRDLDRD,6","4,44,D,0","45,46,LUR,8","47,47,LD,8","16,52,DLLL,0","13,55,R,0","27,61,RDLDR,1","10,67,D,3","18,71,LLURUL,2","23,55,LLLDDRRR,0","42,50,RULLDDLU,8","54,32,UULDDD,6","11,72,UURRUUL,2","33,24,UU,6","49,68,DD,2","48,65,LLLLLLDRRR,2"]},"51":{"sig":"oxho4z","w":43,"h":43,"left":15,"pal":["#2D9C4A","#FCD43C"],"s":["33,5,RDDDDDL,0","29,9,RRRRUUU,0","33,11,RDDDDDDLLL,0","32,10,LLLLLUUULLLL,0","28,7,RDLD,0","32,6,DDLU,0","30,8,U,0","21,2,DLL,0","31,11,RDDRU,0","17,3,DDDLLDDDDDD,0","35,15,RDDDDDLLLL,0","37,16,DDDDDDLLLLL,0","35,16,DDDLLL,0","31,21,RRRRR,0","34,18,LLL,0","30,11,LLLLLLDD,0","39,20,UUUL,0","40,18,DDDLLUUU,0","39,22,LDLLLDDDDDD,0","36,28,DDDDD,0","37,33,DLLULDL,0","31,12,LLLLD,0","32,15,URDDLLLLD,0","30,17,DLDRRDLD,0","28,24,UUUUUUUUUUURRRDDLULD,0","29,20,DDDDDDDD,0","26,8,DDLLLDD,0","35,32,LLLLLLLLLLL,0","33,33,LDLUL,0","30,34,LLLLL,0","29,33,LLLLLDD,0","20,9,UURRUU,0","35,30,DLULDLUL,0","21,31,RRRRRRRRRR,0","21,6,ULLLDDLLDDDDDDLL,0","20,6,LDDLLDDDD,0","24,9,RULLLLDDDDDLLLLD,0","31,28,RRRDLLL,0","23,9,LDDDDDLLLLDDLLL,0","17,15,LLLLLLDD,0","25,12,RDLDDRURDDDDDDDDDDL,0","12,11,DDDRRRR,0","31,22,LDDDDRUUURDDDRUUURDDDDLLLLDDDL,0","29,29,LLLLLLL,0","28,30,LLLLLLLUURRULLL,0","25,35,RRDLLLDD,0","26,37,LDDLLLL,0","20,39,UUUULL,0","19,38,UL,0","19,36,LL,0","18,32,RRRRRDLDDDDDL,0","15,34,RRRRRRDDD,0","17,35,LLLDLL,0","21,33,LLLL,0","13,13,UUULLLLU,0","14,12,UUU,0","14,8,LLLLLLLLLD,0","28,28,UUULLL,0","25,20,URDDLLUUULLLL,1","24,27,DRURDRUULL,0","26,22,DLLL,1","25,22,LLLDDDLL,1","25,24,LLDDLLLL,1","25,17,DRUULLDLLLLLLDDL,0","19,20,RULU,1","21,19,DRURDDLL,1","20,31,LLLLLLLLL,0","17,32,LLLLLLDDD,0","11,36,LUL,0","10,12,RU,0","10,11,LDLUL,0","6,12,UURRULL,0","7,12,DDDDDD,0","20,30,UULLLL,0","19,27,LLLL,0","6,14,U,0","18,29,RD,0","21,22,DDL,1","18,30,LULDL,0","18,20,LL,1","11,14,ULLLDDD,0","20,21,LDRDL,1","18,21,LL,1","18,22,LL,1","12,16,DRURDRRRDLLLLLLLUUUULDDDDDDL,0","8,17,DDLL,0","17,24,RRDL,1","18,23,LL,1","6,17,DLDD,0","14,30,LLLLLLDD,0","14,29,RULLDLL,0","16,19,LDDL,1","15,22,DL,0","14,22,L,0","18,26,LULUL,0","16,26,LLLLLL,0","10,34,UUULDDDLD,0","15,25,LLLLL,0","14,24,LUL,0","12,24,L,0","14,27,LL,0","12,28,LUL,0","14,19,DLDLDL,0","11,23,LLLLLL,0","10,24,LDL,0","8,24,LLLLUU,0","13,19,LDLDLL,0","9,28,RDL,0","5,25,RRDRRD,0","4,25,LUUU,0","4,19,DDL,0","1,22,DRUU,0","31,6,LLL,0","13,9,LLL,0","20,12,LLURRULUL,0","23,13,DRDLLLLL,0","23,16,LLLL,1","11,19,L,0","42,19,L,0","10,22,LLULUL,0","7,22,LUL,0","37,24,L,0","16,33,LLLL,0","14,34,LL,0","23,34,DDDD,0","13,35,L,0","8,37,RUL,0","25,6,LLUULLLLLUURRULU,0","24,40,LLDRD,0","5,26,RDRRDD,0"]},"52":{"sig":"hp0ayf","w":44,"h":44,"left":15,"pal":["#3A7BD5","#FCD43C"],"s":["2,11,DRRRRRRRRRRRRRR,0","3,11,URRRRRRRRRR,0","5,13,LDLU,0","19,11,LLLLLLLLLLLLLLL,0","5,14,DDDDDDLDDDL,0","8,9,RRRRRRDRRR,0","5,27,LLLUUUUURU,0","13,17,LLLDDLLLLUUUUUU,0","4,28,RRRRRRRRRRRRR,0","6,29,RRRRRRDD,0","11,8,RRRRDRRUURR,0","16,8,UUUUURDDDRRRR,0","16,2,LDLULUR,0","14,7,RULURULLU,0","12,3,DDDLDRRUU,0","10,14,LULDLU,0","16,13,LLLLLL,0","1,24,D,0","7,15,DRURDR,0","10,15,RRRRR,0","16,14,LLLLL,0","11,16,RRR,0","18,5,URDRRRURRRR,0","23,3,RRURDRURU,0","9,20,LLL,0","18,8,DDRUUR,0","20,7,RRURRRR,0","23,5,RRRRRRDD,0","27,4,R,0","5,21,RRRRRRRRR,0","15,18,LLDLULDDL,0","14,19,DLL,0","14,17,RURUR,0","8,23,LULDLU,0","8,22,RRR,0","9,24,LLLLLLDD,0","14,23,LLLLL,0","12,22,RR,0","7,27,LULULD,0","7,25,L,0","7,26,RR,0","10,27,LL,0","14,25,LULDLULDLL,0","7,30,RRRRDDRR,0","10,26,RDRURDRUR,0","10,31,DDDRRR,0","10,35,RRRRRRRRRRRRRR,0","9,37,LDRRURRR,0","11,36,RRRRR,0","11,33,RRRDRRRRRR,0","14,37,RRRDRRRR,0","17,36,RDRURDRURD,0","18,39,RDRUR,0","20,41,RURUUR,0","7,33,URDD,0","21,42,RURUUR,0","30,5,DDDDDD,0","16,25,LUL,0","20,9,DDDDLLLDRRR,0","21,8,RRRRRRRRDDDD,0","15,27,RRRDDDDDDRRR,0","21,34,RURDRURDR,0","21,12,DRURDRURDRUULLLLLUURRRRRRRDDDDDD,0","25,39,UUUURRRRRRRRR,0","16,26,R,0","26,38,UURRRRRDRRRR,0","22,10,RRRRRDDDDDDDDRR,0","32,36,RRRUUU,0","20,15,LDDDDDDDDDDDDRRR,1","20,16,DDDDDDRR,1","26,31,LLLUUULLLLDDDD,0","27,21,LLLLLLUUUUUUURRRRR,0","20,29,DRURDDLLDRR,0","23,32,RRR,0","26,18,UUULLLLDDRRRDDRR,1","23,19,RULLDDRRRRR,1","31,8,RDLDR,0","30,12,DDDDLLDRRR,0","31,11,RR,0","22,23,LL,1","28,33,LDRRUURR,0","33,10,URRRRDD,0","31,12,RRDLLDR,0","20,24,RRRRRRUUR,1","25,25,LLLLLD,1","21,26,RRR,1","34,10,DRURDD,0","27,31,DRUULLLLUUURRRRRDDDDRR,0","31,15,DRRRRRRDD,0","32,15,R,0","33,14,RRRRRD,0","28,19,RDLDR,0","35,12,LDRRRRUUUURDDD,0","30,18,RDLDR,0","32,17,DDDRRRRDDD,0","33,19,RRULLURRRDDRRDD,0","33,33,RDLLUUR,0","30,30,R,0","30,29,RRR,0","34,29,DLLD,0","33,31,R,0","30,28,RR,0","30,27,RR,0","27,23,DRUURDDRUUURDDDRUUURDDDDLLLLLLDRRRRRRDDRR,1","34,26,DRUULUUUURDDDRDDD,0","26,1,R,0","29,4,UL,0","28,6,LDR,0","23,7,RRR,0","17,12,RR,0","29,13,DD,0","4,17,UU,0","34,15,RRR,0","18,16,DLDRDLLLDRRRD,1","23,16,R,1","7,17,RRDLL,0","39,20,DR,0","16,24,RRULLLURRR,1","24,22,RDLLU,1","39,25,LURULUR,0","0,25,DR,0","17,25,RD,1","25,26,RU,0","42,25,L,0","25,28,RRRDLLL,0","17,31,LLLLURRRRULLLL,0","34,32,RUU,0","14,32,RRRDLL,0","31,34,LUR,0","7,35,U,0","24,36,LDRD,0","15,21,RR,1","37,20,DDDDDDRRRUURRULLU,0","36,28,RUR,0","7,31,RRDDDDLDRR,0"]},"53":{"sig":"12vp05d","w":40,"h":42,"left":10,"pal":["#8352B5","#FCD43C"],"s":["8,4,DDDDDDDDDDDD,0","7,9,DDDDDDDDDDDDD,0","9,5,URRDDDDDL,0","12,5,DDRRRRRRDDDD,0","6,11,DDDLLUULDDLLD,0","10,5,DLD,0","10,7,DLDD,0","5,17,UULLL,0","6,15,DDDLD,0","13,6,URDRRUR,0","23,9,DDLLLLUUUUULL,0","2,16,DRURDD,0","6,19,DLDRDL,0","12,8,RRRRRDDDDD,0","9,11,DDDDDDDDDDDD,0","3,18,DRDDDDD,0","3,21,DDLDDD,0","3,24,DDDDRRRRDDDRR,0","1,24,DD,0","10,12,URUL,0","20,0,DLDLDLD,0","14,15,UUUUUULL,0","21,1,DLDL,0","18,4,DRURDRUUR,0","14,16,LLLLUUURRRUUULDDL,0","23,3,DLDR,0","24,5,DDDDDRR,0","15,9,RDDD,0","15,11,U,0","15,12,DDDR,0","16,13,DRRUUR,0","8,17,DDDDDDLLLDDLDDR,0","5,26,RRR,0","6,27,RRDRURD,0","10,17,RRRR,0","10,23,UUUUURRRDDDDD,0","11,25,LLLLLU,0","8,24,L,0","9,26,RRRRRDDRRRULLUR,0","10,24,L,0","15,16,DDLDDDDDRR,1","12,23,UUUULDDDDDRRR,0","14,25,LL,0","20,12,RRRDLDRD,0","16,16,DDDDDLDRRR,1","19,13,DRURD,0","17,15,RRRDLDR,1","7,37,URRUL,0","26,7,ULDDRRUUURRDD,0","7,35,UUURRRRR,0","13,33,LLLLLD,0","28,10,UUUU,0","9,34,RDDR,0","12,36,ULURR,0","13,35,RRRUUUR,0","15,36,RRUUURR,0","25,9,RRD,0","18,18,LURUL,1","11,27,DRURDDLLLLLDRRRRRRURRRR,0","10,31,RRR,0","13,32,RUR,0","15,30,RRRRRRRRRRRRR,0","16,31,RRDRUR,0","24,11,RRRRRRRRUUU,0","21,15,RDLDR,1","24,12,DDDRRRRRRRRRR,0","17,19,RRRRRRRR,1","19,18,RRRRRR,1","17,20,DRRRRRRRR,1","18,20,RRRRRRR,1","25,12,RDLDR,0","29,8,DDRRUUURUU,0","30,6,DDD,0","18,36,RRR,0","27,12,DDRUUR,0","15,24,DRRR,1","16,24,RURDR,1","17,26,RRURRRRUURR,1","18,35,UR,0","19,35,RRRRR,0","22,36,R,0","24,16,LDR,1","20,34,UURRRRRRRRRR,0","21,31,RRRRRRRR,0","25,16,DRR,0","26,16,RRRR,0","29,13,DRUUR,0","21,34,URR,0","22,34,RRRRRRRRRD,0","24,33,RRRRRR,0","20,24,RRULLLUR,1","21,22,RRRR,1","26,18,RRURRRURRRRRUUR,0","35,14,D,0","38,14,DD,0","37,18,LURUU,0","26,19,R,0","26,20,RDLDR,0","18,28,URDDR,0","26,36,LU,0","26,35,RRRD,0","27,36,RDRR,0","20,26,RR,1","29,18,RRRRRURDDD,0","36,19,D,0","20,27,DRR,0","21,27,RRRRRRRRRRRRRRR,0","21,29,RRRRRRRRRR,0","23,28,RRRRRR,0","23,26,RRRRRRR,0","29,30,RDRURD,0","33,12,DDLLURU,0","28,19,DDDRR,0","31,26,UUUUURDDDDDRUUUUUULLLLURRRRRDDDDDDDRRR,0","35,21,DDDDR,0","30,28,R,0","37,27,DLLLLLD,0","36,29,LLLD,0","38,26,D,0","30,5,RD,0","23,8,LLLURRRULLL,0","20,10,RRULL,0","5,12,D,0","1,13,R,0","36,13,LLD,0","11,14,RRDLL,0","32,17,R,0","15,20,U,1","29,21,R,0","36,22,DDRD,0","26,23,RRRRDLLLLLDRR,0","24,25,U,1","28,25,RR,0","1,27,R,0","15,32,DLDR,0","32,32,LD,0","30,35,DRD,0","21,39,LLDLUULLURRRRRR,0","22,38,LLL,0"]},"54":{"sig":"16jbroz","w":56,"h":57,"left":25,"pal":["#E63946","#FCD43C"],"s":["8,7,DRRDDDD,0","10,13,RDRUR,0","11,15,RRRRRDDDDLLLDDDD,0","22,14,LLLLLLLLL,0","13,11,LUULDDD,0","49,14,LLDDDLLLUU,0","12,12,RRDRRRRRRUURRR,0","43,15,DDDLDRD,0","46,18,LLDD,0","9,10,U,0","44,21,LLULLLLLUU,0","13,10,R,0","38,2,DDDLL,0","35,5,DLD,0","33,7,DDDDLLLDDD,0","37,3,DL,0","38,6,LLDDDD,0","35,18,UUUUUUUUUUU,0","34,8,DDDDLLLDDDD,0","0,21,RD,0","8,25,UUUULLLLLLD,0","5,20,RRRRRRRDDDDDD,0","45,20,U,0","7,26,UUUULLLL,0","3,23,RDRURD,0","22,0,DDDDDRRRDDDD,0","26,7,DRD,0","26,14,UUUUU,0","23,2,DRDL,0","37,8,URDDLDDLDD,0","12,17,DRURDRUU,0","23,6,RDLDRD,0","23,9,LUUULDDDDRRRRDD,0","37,12,DDLD,0","24,11,DDDDDD,0","10,22,DDDDRUUUUULLDDDDDLDRRR,0","25,13,DDDDD,0","17,16,U,0","39,16,DDDRRUUUUL,0","38,19,UUUULDDLDD,0","40,16,DD,0","14,20,DRURD,0","22,13,LURRDDDDDDRD,0","17,17,DDDDDDR,0","22,18,UUULLLL,0","34,13,DDD,0","19,22,LUUUUUU,0","41,21,LDRR,0","43,22,DLDRDLD,0","21,19,UUULDDDDDLUUUUU,0","27,10,RDDDRDDDDD,0","30,15,DDRDLD,0","27,11,DDDDD,0","28,18,UUUU,0","26,15,DDRD,0","14,22,D,0","32,16,URULUR,0","15,22,RDDDDDDD,0","15,23,DDDDDDDD,0","39,21,DDDDDDLLD,0","33,18,UU,0","34,17,DD,0","32,17,DDRDRD,0","35,19,DDD,0","36,20,D,0","55,27,LLLLLLDDDLLLDLLD,0","51,26,LLLLLLUUL,0","53,28,LLDLU,0","48,25,LLU,0","44,25,DLDLDRD,0","14,24,LDDDD,0","12,27,D,0","14,25,DDDDDDDDDD,0","41,25,ULUR,0","40,25,DDDDRRDD,0","43,32,UURUUURRRRDDLULDLD,0","11,28,LDRDLLD,0","37,21,RDDDDDLUUUULDD,0","10,31,RDLLD,0","17,24,RDLDD,0","19,23,DDDLDD,1","17,28,DDLDRD,0","8,32,ULDDD,0","8,33,DDDRRDLLL,0","22,30,UUUUULLUUU,1","6,32,DDDRDLLLLL,0","3,35,RRUU,0","6,37,LLLL,0","12,29,RDLDRD,0","12,32,DDDDD,0","13,33,DDDDDDDDDDD,0","11,34,ULDLDRRDD,0","33,27,UUUUUU,1","34,22,DDDDDDDDDDDD,1","35,23,DDDDD,1","32,20,DDDDDDLLLDD,1","25,19,DLLLLDDDDRRRDDLDDDD,1","41,30,LDRD,0","42,32,DDDDDDDD,0","43,33,DDRRDD,0","46,39,UUU,0","48,41,UULUU,0","49,40,D,0","38,31,URULUR,0","39,31,DDRRDD,0","29,19,LLLDDD,1","22,21,RDLDRRUURDD,1","19,30,UUU,1","18,29,D,1","36,25,DDDDD,0","37,29,DDLD,0","35,29,DDDD,1","12,41,DDDLDDD,0","10,47,DDR,0","31,19,DLLLLDDDDDDDD,0","26,23,DDDDD,1","25,24,DDDDDD,1","24,27,DDDD,1","14,45,LLDRDLDL,0","20,26,RDDDDDD,1","20,27,DDDDDDD,1","14,47,URR,0","44,39,RULLDDRRRRDDRR,0","28,31,UUUUUUUUUURRRDDDDLUUULDDD,1","18,31,DDDDDDDDDD,0","17,34,ULULDDRDDDD,0","19,31,DD,1","19,34,DDDDDD,0","35,35,URURUR,0","38,33,DLD,0","36,35,DDD,0","38,35,DLD,0","41,36,DDDD,0","38,37,DLDRD,0","32,27,LLDDDDDDRRDDD,1","29,29,DD,1","15,38,UULDDDRRRDD,0","31,28,DDDDRUUUURDDDDDDD,1","34,35,DLDLD,0","35,36,DDDDDDD,0","36,39,DDDDDD,0","37,40,DDDDD,0","34,37,D,0","38,41,DDDD,0","33,38,DD,0","34,39,DDDDDD,0","22,31,RDDDDD,1","22,32,DLD,1","22,36,UU,1","26,30,URDDLLDDD,1","24,32,DDDRRRDD,1","21,35,LDD,1","35,44,DDRRRD,0","39,46,DDLD,0","39,49,DLDL,0","39,51,DL,0","21,36,DDD,0","20,38,DDRRRDDRRDDD,0","16,40,LDRDRD,0","35,49,RRDL,0","28,35,UUURDDDRURDDLLLD,1","19,41,RRRDDDD,0","24,36,RRD,1","36,48,RULLD,0","22,37,DDRRDDRRRDDD,0","26,42,DD,0","18,42,DD,0","19,44,UURRD,0","21,44,D,0","21,46,RRUUURDDD,0","31,37,D,0","25,37,LLDRRRRRRDDD,1","29,37,RDDDDDD,1","32,39,LDDDDD,0","32,40,D,0","33,41,DDDD,0","32,42,DD,0","30,44,LULDD,0","29,45,DLLLLDD,0","23,48,DDDD,0","26,51,DLULDDR,0","32,8,DLDR,0","14,11,RRDRR,0","12,16,RR,0","22,19,R,0","41,28,UU,0","27,34,LURUL,1","17,35,DDD,0","1,36,D,0","43,36,RDL,0","25,40,RRRULLL,0","14,40,DDRDRDRDR,0","28,41,DR,0","46,41,LLLLL,0","50,41,DR,0","14,43,DRDR,0","26,45,R,0","31,45,RDR,0","34,48,UL,0","25,49,D,0","23,53,DRDD,0","22,49,UURRDDD,0","50,12,DLLLLDDDLUULLLDDD,0","27,49,URULLDDD,0","40,39,UUUUULDDDDDD,0"]},"55":{"sig":"r01am4","w":51,"h":51,"left":23,"pal":["#E87E26","#FCD43C"],"s":["43,42,RULLLUU,0","40,41,UUURRU,0","41,37,LURUL,0","33,50,UUUUUULLLUUUU,0","32,48,UUULLLUUUU,0","39,40,LUUU,0","40,30,DDDDLDDDDD,0","28,44,UUUUULLLL,0","29,40,URULU,0","43,39,DLU,0","36,38,DRUUUUUUUUUUUU,0","27,42,UULLDDLLL,0","38,36,UUUUUUUUUUUU,0","50,30,LULDDLU,0","32,43,LURULU,0","33,35,DDDDDDDD,0","34,40,UUUUURRUUULLLL,0","43,26,DLLLLDDDDDD,0","32,40,UUUUUL,0","47,29,LLLUUU,0","47,28,LLU,0","31,47,UL,0","35,39,UUURD,0","31,39,UULU,0","31,33,RRRRD,0","28,34,RRRRRR,0","30,35,LLLLLL,0","29,36,LLLLL,0","36,31,UUULL,0","42,26,LLLUUUUULL,0","42,25,LLUUURR,0","33,31,RUURDD,0","22,43,RRDLLLUULLL,0","26,37,RDRU,0","26,38,LLLLLLLLLLL,0","25,37,LLLLLLLLLLLL,0","21,49,UUUU,0","19,48,URDD,0","36,27,LUUUUUU,0","24,40,DLLLLLL,0","37,22,RDLDDDLU,0","19,44,DDRUUUL,0","32,31,U,1","33,30,ULU,1","33,25,DRDLD,1","34,25,UULLLLL,1","33,24,L,1","23,40,ULDLUL,0","30,33,LLLDLLLLUUL,1","20,40,LLLLLLLL,0","15,41,LLLLUUUU,0","13,42,LLDLUUUUU,0","9,44,LURUUU,0","31,32,UUUULLLLL,1","43,22,RUUUULLL,0","45,21,UUUULL,0","42,17,LLLUUULLLL,0","48,17,LLDDD,0","41,19,RRDLDR,0","19,39,LLLLLULLUUUUUULLLL,0","11,36,UUULLLL,0","40,21,RULLLLLLL,0","30,32,UL,1","29,32,LUL,1","7,32,LLLLLDL,0","3,31,RU,0","5,31,UURRU,0","30,30,ULLLLLUUUUU,1","6,30,DRRRRUUUUU,0","7,30,RRUUU,0","8,27,DD,0","9,26,UUULLLL,0","4,23,UUU,0","2,21,RD,0","11,16,DDLLLDLLLLLDLLD,0","6,24,RRD,0","31,24,LDDRURDDLLLLUUUU,1","39,18,RDLLLLLLU,0","13,36,UUUUUUU,0","26,33,LLU,1","23,36,ULDLU,0","18,32,DDDDLLLL,0","22,34,LLLU,0","22,33,LLUUUUUU,1","21,32,UUU,1","19,32,ULU,1","19,30,UUUUUUU,1","14,35,RRRU,0","11,31,RU,0","29,30,LLLLLUUUU,1","11,30,URU,0","14,34,URDRU,0","11,28,URU,0","17,33,UU,0","11,26,UUUUURRU,0","25,32,RULLLLUURUU,1","27,25,DLDR,1","26,25,U,1","27,24,UUUUURRRRU,1","37,17,UURDDDLLUUULLLUU,0","34,14,URULUR,0","35,18,UULLLLLU,0","14,32,UUU,0","16,28,DDDDL,0","15,30,D,0","15,29,ULLURU,0","17,30,UURUUUUUU,1","10,17,UUUUUU,0","39,13,LLUUU,0","36,13,UU,0","22,28,LU,1","22,27,UUUUUU,1","38,12,RRUURUUU,0","23,26,UUUU,1","42,7,UL,0","24,25,UUUUUUUUU,1","23,21,UUU,1","40,9,UUL,0","38,9,DDRUUU,0","32,10,RRRURRUR,0","9,15,UUUUURRRDDLDDDRRRUUU,0","8,13,UUU,0","26,23,LU,1","26,22,UUUU,1","25,21,UUUU,1","15,27,UUUUUU,0","7,11,UU,0","34,17,LLLLDLU,0","32,11,RDLDDDLUUUUU,0","20,26,RUUU,1","20,25,UUULUUUU,1","21,22,UURUUU,1","20,21,UUUU,1","21,19,UU,1","23,17,U,1","17,27,LUUUU,1","17,26,UUUUU,1","16,22,UUUUU,0","28,17,DLUU,1","26,17,U,1","18,21,UU,1","29,16,LURU,0","30,14,UUU,0","29,13,UU,0","14,25,LURUUUURUU,0","10,25,UUUUUURDRUUURRRU,0","28,14,UUUU,0","27,15,UUU,0","26,15,U,0","32,8,DLU,0","29,1,DRUU,0","29,3,RRDDDDL,0","26,6,RRRRUU,0","27,5,RRU,0","28,3,DL,0","29,10,RUULULLL,0","13,12,DDLU,0","17,20,UU,1","18,18,UUUUU,0","19,17,URU,0","17,17,U,0","16,16,URU,0","19,15,UUU,0","15,15,UU,0","17,13,URU,0","25,16,UUUU,1","24,15,UUUUU,0","22,16,LUU,0","20,14,UUUUUU,0","19,11,UUU,0","22,12,UUUUU,0","18,10,UUUU,0","21,9,UUU,0","29,9,LLDDLLU,0","21,5,LLL,0","17,6,UUU,0","20,4,LLU,0","17,0,DDR,0","19,6,RDL,0","6,9,UR,0","25,8,RRR,0","10,9,LL,0","26,10,ULL,0","26,13,U,0","14,16,LL,0","50,17,L,0","13,18,RDL,0","33,19,UL,0","48,18,L,0","9,19,DLLLLDRRRRDLL,0","33,22,LLLLLURRRRRULU,1","31,20,LLL,1","34,22,U,0","36,24,UUU,0","6,22,L,0","12,25,UURUL,0","42,23,L,0","29,26,UU,1","40,28,RRRDLLL,0","42,32,LURRRRRULLLLL,0","6,33,LLL,0","19,35,RDL,0","13,39,L,0","23,8,DDDDDDDLUULUUU,0","16,14,UUURUUUU,0","13,11,RR,0","22,47,URUL,0"]},"56":{"sig":"ezmqqf","w":49,"h":50,"left":18,"pal":["#F2BE22","#FCD43C"],"s":["4,6,RRRRRDDDDD,0","6,8,URDRU,0","4,7,RDDDDDDDDDRR,0","10,7,URDDD,0","10,8,DDDDDD,0","6,10,URRDD,0","4,8,DD,0","6,11,DDDDR,0","18,10,UUULLLLLL,0","9,14,ULUR,0","12,8,DRURD,0","7,10,DDDDRDDDD,0","7,17,LDDDD,0","7,18,DDDDDDRRRR,0","10,16,RULLDDDDLDDDDRRR,0","15,8,DDDDDRRRRR,0","6,22,DDDDD,0","5,24,DDDDD,0","12,10,LDRD,0","14,10,LDDDDDD,0","14,11,DDDDDDDDDD,0","17,8,LDDDDRRRR,0","17,9,DDRRRRRRRRR,0","4,26,DDD,0","3,28,DDDDDL,0","2,30,DDLDD,0","11,14,URDDDDRDDDDDRRR,0","19,7,DDDRRRRRRUUUU,0","20,8,D,0","20,7,RDDRU,0","11,21,UULUURDRD,0","15,14,DDDRRRDD,0","16,14,DDRRRRRR,0","10,21,ULDDRRRDDD,0","23,8,DRUULLURRURRRRRDDD,0","26,4,RRRRRRR,0","28,3,RRRRRRDD,0","35,5,DDDD,0","30,2,RRRU,0","7,25,DDDLDDLLDDD,0","20,15,LLLU,0","21,14,LLL,0","8,25,RRRDDDD,0","26,6,RRDDDDD,0","21,15,RRRUUUR,0","26,8,URD,0","17,21,LLUUU,0","16,18,RDLDR,0","31,6,UL,0","31,8,ULU,0","30,8,DLD,0","19,17,DRURRRURRRRRDDDDDRRRRRR,0","8,26,D,0","7,30,U,0","10,26,LDDDLDDDDRR,0","7,34,LLLLL,0","13,23,DR,0","14,23,RRDDD,0","15,24,DDDDDDD,0","26,10,URDDDDDRRRR,0","19,26,ULLUURUUURRRDDDDD,1","18,24,RRDDRRR,1","12,29,UUURD,0","33,6,RDDDDRRDDDD,0","10,27,DDDLDDRR,0","2,35,LLDRRRURRRR,0","9,36,LLLLL,0","14,29,UUUUL,0","5,37,RRRRRRRRR,0","25,15,UURDDRRRR,0","38,17,DD,0","41,20,DD,0","42,21,DDDDD,0","43,22,DDDR,0","22,25,UUUUUULURRRDDDDDD,1","41,23,DDDDDDRR,0","47,26,D,0","25,18,UL,0","8,34,DRRRRRRR,0","14,36,LLLL,0","9,34,RRUR,0","12,34,RRRRRR,0","13,28,DDDDDRRR,0","14,30,DDRRRRRR,0","11,38,RRRRRDRRRRR,0","17,33,RR,0","34,12,DDDDRRDDD,0","17,29,RULULDDDRR,0","16,31,RRRRR,0","27,17,LDRD,0","25,19,RDDDD,1","25,20,DDDDD,1","27,20,DD,1","43,30,LLLLLD,0","23,19,DDDDDDRD,1","38,22,LURRDDDRDDDDD,0","31,15,DDDDDRUUUUUUUURDDDDDRRDD,0","17,26,RDRRRRD,0","42,27,DRUURDD,0","36,20,DDDDDD,0","33,20,UURDDRDD,0","27,23,DDDD,1","26,24,DD,1","25,26,DD,1","26,27,D,1","17,40,RRDDR,0","38,26,DDDRUUUULUULDDDDDDD,0","19,28,RRDRRUURDD,1","20,29,LDRRRRDDDD,0","22,31,D,0","20,43,RRRR,0","15,36,DRRRRR,0","17,38,RRRRRR,0","16,35,DR,0","17,35,RDR,0","28,22,D,1","29,22,DDD,0","28,24,D,1","32,23,URR,0","33,27,UUUURR,0","30,22,RDDRDD,0","30,27,UUUU,0","31,27,UU,0","32,27,DDDDD,0","27,48,ULLURR,0","27,28,DDRUUUURDDDD,0","21,32,DRDLLLDRRRR,0","20,36,RRR,0","21,37,RRR,0","35,24,LD,0","35,25,DDDD,0","34,26,DD,0","36,27,DD,0","33,28,DD,0","34,29,D,0","35,31,UR,0","22,40,LLD,0","30,28,RD,0","37,33,LUUR,0","30,34,UUUUU,0","31,30,DD,0","22,39,RRRRR,0","24,38,RRR,0","36,34,LLLD,0","25,35,UUURDDDRUUURDDRUUULLLLLDDDDDR,0","25,37,RUR,0","23,41,LLD,0","22,42,RRRRR,0","24,40,L,0","26,40,LDL,0","27,37,RRRRRDD,0","26,41,RRR,0","32,40,LLLLL,0","26,45,URRR,0","30,36,LLURR,0","30,44,ULLURR,0","33,32,URDRDLLLDDLDR,0","31,1,R,0","30,13,RULLURRRULURU,0","22,12,RDLLU,0","28,12,DR,0","22,14,R,0","29,16,RDLDRDLDR,0","20,19,L,1","12,20,D,0","19,21,RDLDR,1","47,28,LU,0","26,30,LUR,0","44,29,R,0","11,30,RDLL,0","5,31,RRDLLDRR,0","31,33,D,0","34,35,DLDD,0","31,38,LLLDRRR,0","30,41,RD,0","37,32,RRURR,0","28,48,UURULL,0","33,0,RDD,0","44,23,DRDRDLD,0","33,5,LDDRDDDDRRDDDDRRDDDDDRRURDDDD,0","22,44,RRDRUURR,0"]},"57":{"sig":"1a6w4ng","w":58,"h":66,"left":20,"pal":["#2D9C4A","#FCD43C"],"s":["0,18,DRUR,0","1,17,RRRRRRRURRRRR,0","3,18,RRRRRRURRDD,0","6,22,URRRRUUU,0","13,15,RRRRRR,0","2,21,URUL,0","3,21,DDDDRRRRRRR,0","4,19,DDDDDRRRR,0","2,23,U,0","1,21,U,0","7,19,RRDLLLULDDDDRRR,0","7,22,RRRRRDDDDDRRR,0","23,17,LLLLLLLLLLL,0","14,16,RRRRRRRRRR,0","11,20,DRRDDDRRRUURRRRRRDDDDD,0","12,18,RRRRRR,0","12,20,URDRUR,0","9,23,DRURDDD,0","18,14,URRR,0","19,12,RRRRR,0","19,14,RRRRRRUURRRR,0","20,15,RRRRRDDDD,0","24,17,DLDRD,0","4,26,RRRRRRD,0","4,27,RDRURD,0","11,27,DDDDDDDDDD,0","5,29,RRDDDD,0","6,31,U,0","20,11,URRRRR,0","21,11,RRRRRUUUURRRR,0","21,9,RRRRUU,0","24,4,DDDDL,0","27,2,RRDLLLLDRRRRRD,0","29,5,LLLLDRRRRR,0","31,5,DDDDDRRDDD,0","27,0,DLD,0","32,6,DDDR,0","33,7,DRDDRDDDDD,0","34,11,DDDDDDDD,0","9,27,LDDDD,0","27,11,URDRUULLURRRDDDRRDDD,0","33,14,DDDDDDDDD,0","14,21,DDRUURRULURRDDRRRRRRDD,0","23,22,DDDD,0","10,28,LDRD,0","9,30,DRDLLD,0","36,11,DRDLD,0","14,25,LDRRRRRD,0","26,13,RD,0","26,14,DRD,0","26,16,DRDLD,0","12,28,DDDDRRRDDDR,0","13,28,RR,0","18,24,LURRRRDDDDDD,0","28,13,RDLD,0","15,25,RRRRURDDD,0","19,26,DDRD,0","38,13,DDDDDDDDDDDD,0","37,14,DDDDD,0","36,15,DLD,0","9,33,RDDDLLLLDDRRR,0","7,37,RRRDDDRRRRR,0","30,12,RDDDDDDDDDD,0","30,13,DDDDDDDDD,0","13,29,DRURDR,0","29,15,DLD,0","29,17,DLDLD,0","15,31,LL,0","32,15,DDDDDDDDDD,0","29,19,DD,0","28,20,DLD,0","36,17,DD,0","35,18,DD,0","34,20,DD,0","7,34,RRDLL,0","18,28,LULDDRRRDDDR,0","25,25,UUUUUR,0","24,24,D,0","26,21,DDD,0","6,40,RRRULLLLDDRRRR,0","17,30,RD,0","17,33,ULUR,0","16,33,DRDRUR,0","18,32,DRR,0","12,35,DDDDRUUUUULURRDDDDDDR,0","27,23,D,0","6,42,RRRRRRRRRR,0","5,42,LDDD,0","3,44,DDRRR,0","6,45,LURUL,0","10,41,RRRRRRRR,0","28,22,RDLD,0","15,36,DDRRRRRRD,0","22,28,DRURD,1","23,27,RRRRRRDDDDD,1","26,26,LL,1","26,25,RRRRRD,1","27,26,RRRDDDD,1","7,43,DDDDDLLLL,0","6,47,LLLLDD,0","17,37,LU,0","17,36,RDR,0","8,43,DR,0","9,43,RRRRRRDDDDDRRRRRR,0","14,49,LLLLLLLLLLL,0","1,50,RRRRRRR,0","9,50,RDR,0","11,50,RRDRR,0","20,34,DLDRR,0","25,28,RD,1","14,50,RRRRR,0","25,29,DRD,1","20,31,URRRRDDDDRRD,0","19,49,LLLL,0","20,37,R,0","16,51,RRRDRRR,0","23,31,D,1","39,14,DDDDDDDDD,0","21,35,UUUURDDDDDDRRRRR,1","56,15,LLLDD,0","54,16,RDLD,0","52,15,DDDRD,0","54,19,DLD,0","51,15,DDDDD,0","28,34,UUUUUULDD,1","52,25,UUUUUU,0","53,22,D,0","52,26,LDLU,0","20,39,LLLLDRRRRR,0","36,20,RDLLDDD,0","34,23,DDRRUUURDDDD,0","50,15,DDDLLDDDD,0","33,24,D,0","46,21,UUUURRR,0","47,21,UUU,0","47,15,DRURD,0","47,14,LLLDDDDDD,0","40,14,DDDDDD,0","50,24,UUUUULDDDDD,0","43,20,UUULLUUURR,0","45,15,RDLDDDDD,0","32,26,RDLLDR,1","27,31,DDDDRRRRR,1","20,53,RRRRUURR,0","43,15,DLU,0","23,33,DDDRRRRRDDDD,1","21,54,RRRRR,0","23,52,UURRRRRDDD,0","22,55,RRRRRRRRR,0","41,18,RD,0","41,19,DRD,0","51,21,DDDDLLLLLDD,0","16,43,DRUUR,0","35,27,LURRD,0","31,29,DDDDDRRRD,1","33,35,DLDR,1","18,43,DDDDRRRRR,0","33,28,R,1","35,29,LLL,1","19,41,R,0","41,21,LDRD,0","40,23,DD,0","39,24,DDDDDD,0","38,26,DDD,0","37,27,DD,0","23,39,RRRRULLLLLDDDDRR,0","19,42,DDDDRRRRR,0","20,42,RDLDR,0","23,45,LLL,0","32,30,DDDRR,1","45,22,DRURDRDLLLDD,0","33,30,RDLDR,1","27,51,DDDRRRRRR,0","35,28,RD,1","43,21,RDDDDDDD,0","45,27,DDDDRR,0","42,22,RDDDDDD,0","42,23,DDDDDDRRDDDDDLLDDDDDLLLD,0","27,40,LLLLDRR,1","22,43,DRRRRR,0","25,43,LL,0","25,42,RDRUR,0","24,45,RDRUR,0","35,30,DDD,1","49,26,DDDD,0","50,28,RDLDD,0","36,30,DDDD,1","35,34,DDD,1","34,36,DD,1","37,30,RDDDD,0","37,31,DDDDD,0","48,26,LDRD,0","26,41,RRRRRR,0","25,56,LLDRRRUR,0","24,58,RRRRRRDD,0","29,63,UUUULLLL,0","28,63,UULUR,0","27,57,R,0","28,56,RDRUR,0","47,28,LDDRURDDDDD,0","49,31,DDDDDDDDD,0","50,32,DDDDDD,0","51,34,DDD,0","52,36,DDLD,0","50,39,DDDDDD,0","53,38,DDD,0","52,39,DDDDDDD,0","51,40,DD,0","54,40,DDDD,0","55,42,DDRDD,0","51,43,DDDDDRRRR,0","21,50,RDLLUURR,0","52,47,RRR,0","40,32,DDDDDDRUUUUUURDRUULLLLDDDDLDDD,0","36,35,DD,1","37,37,D,0","47,32,D,0","22,48,RDR,0","26,48,ULLDRDR,0","35,47,UUUUUUUUURD,0","28,47,DRURDRURRRULLLLLLLDDDRRRR,0","48,35,DDLLLD,0","47,34,LUULDDDLLD,0","33,56,LURRDR,0","36,56,UUUUUUR,0","37,55,UUUUR,0","48,38,D,0","47,36,ULDLLD,0","43,37,DDDD,0","44,38,DRD,0","44,40,DDDD,0","47,38,LDD,0","47,39,DRD,0","49,41,DDDD,0","37,39,RDLDDRRRRUURDDD,0","43,42,DDDDD,0","48,42,DD,0","38,47,LUUULURRRRRD,0","42,44,DDD,0","45,43,UURR,0","37,48,LLLLLDR,0","45,48,LLLLUUULULD,0","47,43,DDD,0","44,45,DD,0","48,45,DDD,0","47,47,DDRR,0","38,44,DDRD,0","35,55,UUUUUURRRURD,0","38,50,RD,0","23,6,DLD,0","22,13,RR,0","19,18,RRRDLLLDRRRR,0","31,23,LDR,0","41,24,DDLDRDLDRDRR,0","30,31,DDLDR,1","26,33,LUR,1","24,35,R,1","29,39,RRRRULLULLURR,1","39,36,DD,0","11,38,D,0","29,38,R,1","29,40,RR,1","32,40,RRDLDRDLLLLLLD,0","36,40,DD,0","38,41,RR,0","29,42,RRR,0","10,44,RRRRDLLLLLLDR,0","34,44,LLLLLDRRRRR,0","16,45,RDLDR,0","36,45,DD,0","55,45,LLDRR,0","10,46,RRRRDLLLLLLDR,0","40,46,DD,0","45,46,D,0","57,46,DLD,0","10,48,RRRR,0","34,49,DLLLLLDRRRRRD,0","25,52,RDL,0","29,52,RRRRDRD,0","39,52,LD,0","32,53,LLL,0","53,42,DD,0","50,48,UULD,0","30,61,DDDRUUUUUUURRRRDLLDD,0","44,50,LLLLURRRRRRUUUULURUUR,0","32,58,DDDR,0"]},"58":{"sig":"1ivocjv","w":61,"h":61,"left":21,"pal":["#3A7BD5","#FCD43C"],"s":["45,11,UUUUUL,0","46,11,DLLUUUUU,0","42,7,LLLLLLLLLDD,0","39,6,ULDLL,0","43,3,RDLL,0","43,10,ULDL,0","42,11,R,0","43,12,LLULLLDDLLLDDDDDRRRRRRDDDDD,0","46,13,LLLLDDD,0","46,14,LDRDLD,0","46,17,DDDDDDRRDDDLL,0","41,9,LDLL,0","40,8,LLLDDDLLLL,0","37,12,LLLDDLLDD,0","44,15,ULDDRDDDDD,0","45,18,DDDD,0","60,25,LLLLU,0","59,26,LLLLLLUUU,0","58,27,LLDDL,0","55,30,LLLLDDD,0","55,25,LUU,0","59,24,LLULLD,0","55,22,LLLLLDDLUUU,0","53,21,LLLU,0","55,27,DLLLLL,0","54,29,LLLLL,0","34,8,DRURDDLLLL,0","54,27,LLLLUULDDDL,0","40,24,RRRDDDRRRRR,0","51,34,LLLLLLLL,0","47,18,DDDDRU,0","50,19,LDLU,0","50,35,LDL,0","48,35,LLLLLLLLL,0","32,9,ULLLLUULLL,0","17,3,DDRRRRRRRRR,0","25,4,LLULL,0","22,4,LLUL,0","19,4,LUUU,0","40,19,LLLLLL,0","31,12,URDRDLLLUUURUL,0","40,20,LLLLLLLL,0","35,23,RRRRRUU,0","50,30,L,0","27,7,DDRRD,0","49,31,RDD,0","47,28,LLLLLLLLL,0","48,29,LLL,0","34,18,UUULDDDDLLLLLD,0","26,7,DDDDD,0","24,6,LDRRD,0","28,12,DDDDDDRUUURDDDRRULUUULLUUULULDDDDDDDDD,0","34,22,RRRRRU,0","37,21,R,0","36,21,LLLL,0","42,30,LDDDDRUUURDDRUURDDRUURDDRRULUULLLLLULLLDDLLDDDDLLLDDL,0","42,25,LLLULLL,0","24,8,LLLLDDDDD,0","22,6,DLL,0","21,6,LLLLLDDDD,0","25,9,DDDDDDDDDD,0","26,13,DDDDDDD,0","39,26,RRRDLLLLUUL,0","24,9,LD,0","24,10,DDLLLDD,0","15,10,DRD,0","15,12,DLDRD,0","34,23,DDRRDDDDLL,1","24,13,D,0","47,36,LLLLLLDDDDDR,0","17,7,D,0","19,7,LDRD,0","23,13,LDDDDDD,0","23,14,DRD,0","23,16,DD,0","24,17,DD,0","23,19,DDDDLL,0","33,22,DDD,1","37,26,DDDDLLDDDDLL,0","49,37,DDDDDD,0","50,40,DDDDDDRDDD,0","51,50,LULDL,0","43,40,UUURRRRR,0","19,10,DDDDDDDDDD,0","20,14,D,0","21,15,DLD,0","32,22,DLULD,1","21,17,DLD,0","29,20,RRDLLLLDDD,0","44,40,UURRRR,0","18,13,UUUUL,0","35,26,DLUL,1","35,28,LLLLDDDDDLL,1","17,10,DDDLD,0","48,39,DDDDLLL,0","33,27,LLLDDLLLLL,1","45,39,DDRUURDDDLLLLLLDD,0","32,24,DDL,1","25,22,RULULDD,1","28,24,UURDDRRDLLLL,1","30,26,LLLLLLLL,1","50,48,ULUUULLLLDDDDD,0","49,48,LUUULLDDDRDDLL,0","15,16,RURUR,0","18,15,DDDDDLL,0","17,16,DDDLLLLDDD,0","33,31,RULULDDDRRDLLDD,1","40,36,LDRD,0","40,39,DL,0","25,24,ULDL,1","28,27,RDLLULL,1","26,28,LLLL,1","38,36,LLD,0","24,27,LLLDDD,1","21,21,DRUULLDDDLLLLLD,0","44,43,LLDDDDD,0","39,38,DLDL,0","37,38,RUL,0","43,46,DDDLLLL,0","37,39,LLLLLLDDD,0","36,38,LLLLL,0","26,23,DDL,1","24,25,LL,1","22,24,LLLDD,0","30,30,DDL,1","28,30,RDL,1","16,17,DLLLLDDDD,0","8,17,LLDD,0","8,18,LDDDDDDD,0","3,19,URRD,0","1,22,UULURRDDDDRUUU,0","11,23,UUUUULL,0","5,20,RDDD,0","4,19,DDRD,0","8,19,RRDD,0","8,20,RDDDDD,0","10,22,DDRD,0","8,21,D,0","8,23,DD,0","10,25,DD,0","4,26,UUUU,0","5,23,DDDD,0","6,24,DDD,0","3,25,U,0","29,36,RRRRURD,0","33,37,L,0","31,37,LLL,1","31,34,DL,1","30,34,LLLL,1","29,35,L,1","28,36,LLL,1","27,35,LL,1","33,41,URRDRRRRR,0","34,41,DDDDDLLL,0","40,42,LLLD,0","39,44,DDRRULUULLDDDDLL,0","20,26,URD,0","14,21,URDRRRRDLLLLLDD,0","7,26,DDDD,0","28,32,DLLLDLL,1","6,28,D,0","25,32,RRUULL,1","26,31,L,1","23,30,DRUULLDDDRRDL,1","35,48,RRRRRRULL,0","38,49,LLLDLLL,0","34,51,LLL,0","33,52,LLLLL,0","8,26,RD,0","8,27,D,0","18,24,LLD,0","36,43,ULDDRRDDLLDLLLLDDDLLLL,0","30,51,LLLD,0","13,25,UUL,0","12,24,DDD,0","11,26,DDDDDD,0","20,27,D,0","30,38,DDDDLL,0","17,25,RDLD,0","19,28,ULDDRRDDDD,0","8,29,DDD,0","29,38,L,0","24,38,RRRDRR,0","32,40,DDRDL,0","15,31,UUUUUUL,0","16,26,DDDDDD,0","17,28,DDDDD,0","9,28,RD,0","9,29,DDDDD,0","8,33,DDLD,0","10,30,DD,0","19,30,LDD,0","19,31,DDDDDD,0","18,33,DLD,0","18,35,D,0","32,53,LLLLLL,0","32,54,LLLL,0","31,55,LLLD,0","27,56,UL,0","27,54,LL,0","33,44,DLLLLL,0","28,44,RRRR,0","31,43,LLLLLL,0","25,55,L,0","14,29,UUUL,0","13,27,DDDRDDD,0","12,28,DDDDD,0","15,32,DRD,0","13,31,DDDDDDD,0","27,37,LLLLD,1","23,55,UUUL,0","29,40,DLUL,0","21,31,DDD,1","20,34,DDDDD,0","20,49,ULURRDDDDD,0","24,39,RRDLL,0","27,41,DLLLLL,0","26,41,LLLL,0","28,49,RRUUULLL,0","11,33,LD,0","10,36,UL,0","9,38,UUL,0","27,44,DLL,0","23,43,RDRR,0","11,34,RDDD,0","11,35,DDDD,0","12,38,DDDL,0","10,37,DD,0","11,40,LLLL,0","8,39,R,0","6,37,RRDLLDDD,0","5,40,DDDD,0","4,43,DD,0","17,36,LLD,0","16,35,LULDD,0","14,37,DDD,0","13,39,DD,0","22,38,UURRULLLDDDDRRDLLLLLDDDDD,0","17,38,RULLD,0","15,38,D,0","19,38,DLLLD,0","15,40,D,0","17,40,DDDD,0","16,41,D,0","14,41,D,0","15,42,DDD,0","16,43,DDD,0","17,45,D,0","6,42,DDD,0","5,45,DL,0","10,42,ULLL,0","7,42,DDD,0","8,42,RDDD,0","8,43,DD,0","26,46,LDDRURRRDLLDLLLLUUULLLLLDLLL,0","15,46,LLLUUUULDDD,0","10,43,DD,0","23,11,LLURUL,0","38,9,R,0","46,9,D,0","39,13,URDRDLLLLLDRRR,0","40,15,RDLLLLLDRRRRR,0","42,17,RDLDRDLDRDRDR,0","42,22,DR,0","51,23,R,0","45,26,LURRRULLL,0","52,26,LURUL,0","38,29,RDL,0","37,31,L,1","36,32,D,1","37,32,DDL,0","40,34,LURUL,0","42,37,DDD,0","24,45,LULULLLURRULL,0","43,41,R,0","14,45,LURUL,0","22,45,LULL,0","3,45,D,0","20,45,L,0","35,45,R,0","11,46,LLLLL,0","24,46,DD,0","47,47,U,0","14,47,L,0","22,47,DDDRRRRDLLLL,0","32,48,RRDLL,0","26,52,LL,0","25,53,L,0","44,49,UUUULUR,0","18,0,RDDRRR,0","45,2,DDDLLLLULDDRRRDDLL,0","26,60,URULLURRRRUR,0","12,15,RRDLLLLLDRRRRRR,0","24,57,URR,0","54,31,LL,0","53,32,L,0"]},"59":{"sig":"11wzvu2","w":67,"h":67,"left":20,"pal":["#8352B5","#FCD43C"],"s":["51,62,UUUUUUULLL,0","50,61,UUUULLLLL,0","45,56,RRRRR,0","47,58,RDRU,0","43,57,DDRRRRDRRDL,0","46,58,LLUU,0","47,55,LURU,0","52,53,LDLLLU,0","49,48,DDDDDR,0","45,55,ULDL,0","43,56,LLLLLLUUUUUULLLLLLUUURRUUUULL,0","50,52,UUURRUUU,0","42,57,LLLL,0","48,52,LU,0","48,51,UUUUU,0","50,46,DDR,0","49,47,UUUUUULLLLUUUULLLDDDLL,0","51,47,UUUU,0","50,45,UUUR,0","51,52,UURDD,0","42,58,L,0","66,41,LLUUULLLLLUUUUULLDDRDDDDDD,0","63,37,LLLUU,0","62,36,LU,0","61,40,URRDD,0","62,40,D,0","63,42,LLLLLD,0","61,43,LLDLLLLLU,0","57,45,LLLLLUU,0","53,44,UUUUUU,0","52,42,UULLLLU,0","59,32,LLLLLL,0","58,31,LLUU,0","4,51,RU,0","6,51,RRRRRUUUU,0","6,50,RRUUU,0","9,50,RUUUUU,0","9,43,DDDDDD,0","7,49,LLURRU,0","6,47,URRUUU,0","7,45,UU,0","42,55,LLLLUUU,0","38,50,DRDDDRRRRURRR,0","55,43,UURDDRUUULURUUULL,0","12,51,UUUU,0","14,51,LDRRUULLUUUULLUUUULLLU,0","14,49,RRRRUUULLLUUUURRRRDDRRUU,0","20,43,UUULLL,0","16,52,UURD,0","15,47,RRDLLLU,0","14,46,UU,0","12,45,RU,0","19,41,LLLUUUUUU,0","12,44,UUUUUU,0","55,34,DRUUL,0","49,37,DDRRR,0","28,64,LLLURRRRUUUUL,0","24,63,UUUUU,0","25,60,DDRRRUU,0","30,62,UUUUUU,0","23,61,UULU,0","23,52,DDDDDD,0","26,61,RU,0","26,60,ULU,0","40,51,DDRUUUUULLUU,0","27,59,UUUUUU,0","22,53,DDDDLUU,0","26,58,ULLUURRUUUUU,0","9,41,RRUU,0","17,52,RRRD,0","20,54,RUURUU,0","52,38,LURU,0","50,38,UURU,0","55,37,RDLLUUUUUL,0","53,37,UUULLLL,0","13,43,RUUUUU,0","13,42,UUUUULL,0","15,41,UUUULUUUUUULLUUUUURRRR,0","36,55,UUUU,0","15,36,UUURRRRRRUUUUURRUUUUULLL,0","11,38,L,0","10,37,UUUUU,0","10,39,DLUU,0","9,36,UUUU,0","8,35,UU,0","7,34,UURU,0","6,32,UUUUU,0","7,31,UUUUUUU,0","5,31,UUUU,0","34,48,DRRRRRDRU,0","36,56,DLLD,0","2,26,DDRRDD,0","1,27,U,0","28,56,DRDL,0","29,56,U,0","28,55,UUUUU,0","27,52,UUU,0","24,54,RU,0","24,53,UU,0","25,52,UUUUU,0","24,49,DLD,0","26,49,UUUUU,0","47,40,LU,0","47,39,U,0","46,38,UUUUUU,0","48,38,UUUUUU,0","47,37,UU,0","47,34,UUU,0","55,31,UU,0","20,50,LDRRUUURRRUUUU,0","25,46,UU,0","38,48,U,0","34,55,LLLLU,0","29,54,U,0","35,45,DDDRR,0","34,44,DDD,0","42,53,UUUUURDDDDRUUUURDDDDRUUUUULLLLLLUUULLLDDDLUUULU,0","47,50,UUUULLLLLLUUULLUU,0","30,53,RDRRRUURULLLLLUUU,0","32,53,RULLLLUUU,0","28,49,ULU,0","29,48,U,0","28,47,U,0","30,47,UUUU,0","27,46,U,0","29,46,U,0","28,45,ULU,0","54,31,UUU,0","52,33,LU,0","52,32,URU,0","29,44,UU,0","11,36,UUU,0","28,43,U,0","16,43,DDRUURDDRDDDDRUUUURRRUURRRUUU,0","27,42,U,0","50,33,LU,0","50,32,UUUUUUU,0","55,28,RRUUUUU,0","58,25,UURU,0","51,31,URU,0","51,29,UU,0","53,29,UUUU,0","52,28,UU,0","51,26,UU,0","52,25,URU,0","56,27,UUU,0","54,24,DDDR,0","55,26,UUUUUU,0","54,23,UUULLLL,0","56,23,U,0","45,36,UUUU,0","3,27,RUU,0","3,25,D,0","0,25,RR,0","44,36,LU,0","44,35,UUUUUUU,0","12,33,DDDRUUUULLUUUUU,0","38,43,U,0","48,27,DDDDR,0","49,30,UUUUUU,0","8,30,UUUU,0","50,24,UURRRULL,0","50,21,LLLLLLU,0","58,22,LUUU,0","56,21,UU,0","9,31,RUUU,0","9,30,UUUUUU,0","8,25,UUULDL,0","10,27,UUUUU,0","11,26,UUUUUL,0","58,21,RUUU,0","58,20,UUUR,0","60,20,UUUU,0","61,18,UUULL,0","59,16,LLLL,0","58,15,LLLLLULLLLLDDDLLLL,0","39,40,UU,1","38,41,UU,1","42,36,UUU,1","43,34,UUU,0","37,42,DL,0","22,44,UURULLUUURRRDDDDRU,0","25,40,U,0","41,39,LU,0","41,38,UUUUU,1","36,42,LLLLUU,1","37,41,LLUUU,1","37,40,LU,1","37,39,UUU,1","38,38,UUU,1","36,38,UUUUUU,1","37,35,UUUU,1","39,37,RUUU,1","39,36,UUUUU,1","40,33,UUUU,1","38,34,UUU,1","34,41,LUUUU,1","34,40,UUUU,1","35,37,UU,1","42,32,LU,1","42,31,ULU,1","43,30,UU,0","42,29,UUUUU,0","54,19,R,0","56,18,RULLDLL,0","53,19,LLLL,0","49,20,LUL,0","47,30,LURUULLLLUUUUUULLLLUUUUULLL,0","13,30,RRDDRUURDDRUURDDRUUULLLLLLLUURRRRRRUUUUURRRRUUUULLLUUU,0","31,42,LUUU,1","31,41,UUUUU,1","32,39,UUU,1","33,36,URU,1","35,34,UUUUUU,1","12,25,UUU,0","25,38,U,1","50,18,URDRURRULLLLULDDDLLLLLLUURRRRUUL,0","46,15,LU,0","28,41,RUU,1","26,39,UUU,1","28,38,DDL,1","27,39,UUUUU,1","13,25,UUUU,0","25,36,LUUU,1","14,25,RU,0","14,24,U,0","26,32,DDDL,1","25,34,UUUU,1","29,38,RUUU,1","28,37,RU,1","28,36,UUUU,1","29,35,UUUUU,1","27,33,U,1","32,35,LU,1","30,34,UUUUULLDDLLUUUU,1","27,30,UUU,1","34,33,UU,1","33,34,LUU,1","33,33,UUURUUUUU,1","31,33,UURUU,1","17,26,RUUU,0","33,29,U,1","31,30,UU,1","32,28,U,1","33,27,U,1","14,22,U,0","24,37,LULURUUUUULURRUUUUUURRUUU,0","17,25,LUUU,0","15,23,UUUUU,0","17,24,UUUU,0","18,22,UUUUU,0","16,21,UU,0","17,19,U,0","16,18,UUUU,0","17,17,UU,0","36,31,URUURDDRUURULLLLLUUU,1","12,21,URRUUU,0","15,17,UUUU,0","14,16,UU,0","43,20,LLLU,0","47,20,LULLLLLU,0","42,18,UU,0","40,18,UU,0","41,17,UU,0","21,20,LLDRRRUULLLUUUUUULLLUULUU,0","41,28,UUULURUULLLUUUULLLLLDDDDDLLUUUUUU,1","38,17,LLLLUUUULLLLLLUUU,0","35,16,UUUR,0","44,15,LLU,0","45,13,RULLU,0","43,14,RULLUU,0","43,12,UU,0","43,6,ULLL,0","42,6,LLLL,0","24,22,RU,0","24,21,UU,0","25,20,U,0","36,4,RR,0","21,17,UUU,0","43,9,ULLL,0","40,7,L,0","20,14,UU,0","22,17,U,0","40,23,LLLLLLDLDLDLLLLLLLUURDRUUUUUULUUUUUURUUULLLU,0","17,12,RRUU,0","18,5,LLDDDLUUU,0","18,8,DDDL,0","37,10,RDLDDDDRUUURUURDDDLDDRURUUUURULLLLLLDDDLLLU,0","17,6,DDDDLU,0","23,16,DRRDL,0","19,9,UULU,0","39,8,LULUULLDDDDDDLUUU,0","32,11,DLLL,0","31,11,LLURRRRU,0","31,8,RDLL,0","39,1,R,0","34,6,DLL,0","37,8,LUU,0","28,9,LLLUL,0","21,13,URRRRRULLLLLL,0","24,16,RULLLURRRULLL,0","18,16,UUL,0","27,14,RRRRRRDLLLLLL,0","36,15,U,0","52,15,L,0","32,22,UUUUURULLLLLL,0","27,17,RRRDLLL,0","30,23,LLURRULLURRULL,0","34,19,RRRDLLLDRRRDL,0","35,22,L,0","42,23,U,0","45,24,LURRRRRULLLLL,0","6,26,LURULU,0","52,23,L,0","3,24,R,0","22,27,LLURRULLURR,0","28,24,R,0","30,24,RR,1","36,24,DRRDR,1","37,24,RR,0","46,24,RRDLLLLDRRRR,0","28,25,RRR,1","36,26,R,1","31,27,LLL,1","14,28,RRRRRR,0","25,29,U,1","28,28,RR,1","36,29,U,1","45,28,R,0","45,29,DDR,0","24,32,UU,1","22,31,DDDLLLLLL,0","20,37,LLLURRRRULLLL,0","49,36,UR,0","21,37,R,0","17,38,RRRDLLL,0","42,42,LLURRRRULURUL,0","22,40,RUL,0","59,39,RDLDRR,0","65,39,D,0","51,41,L,0","54,42,U,0","42,44,URRRRRRULLLLL,0","10,44,U,0","32,46,LURUL,0","48,45,LLLLLURRRRR,0","21,46,RRDLL,0","54,46,L,0","32,49,RUL,0","23,49,L,0","18,50,D,0","26,56,L,0","34,59,L,0","32,60,U,0","27,65,L,0","23,7,LLDDRURDDLLLUUUUL,0","41,0,DDLLLDRRRRDLLLDL,0","45,11,ULUUULLL,0","9,23,UU,0","54,39,RDL,0","38,46,UR,0","25,66,U,0","31,61,UUUUURDDRUURRUUU,0"]},"60":{"sig":"uz4j5l","w":73,"h":73,"left":24,"pal":["#E63946","#FCD43C"],"s":["67,56,ULLL,0","66,56,DLLLL,0","65,56,LLLL,0","61,57,LLLLLL,0","60,56,LLUUUUUL,0","63,55,LLLLUUUUU,0","64,53,DRURD,0","54,52,RRRDDDD,0","56,56,UUULLLLLLDDDDRRRDLLLLLLUUUULLL,0","60,52,URDDLDRRRUU,0","65,52,LUUU,0","64,48,LLLLLLLL,0","62,53,UURUULL,0","65,51,U,0","62,50,LLULL,0","58,50,LLLL,0","57,49,LLLUUUU,0","55,48,UUUULLLL,0","56,51,LLLDLLL,0","57,58,LLL,0","52,59,DLLL,0","45,59,RRRRRR,0","55,56,UULLLLDDRRRD,0","51,61,LLLLLL,0","51,62,DLUL,0","48,60,LLLLLL,0","50,64,DDLL,0","49,67,DDLLLL,0","44,63,RRRRRDD,0","48,62,LLLLLL,0","44,61,LLLUUU,0","47,70,RDDLULL,0","45,67,RRRD,0","43,68,RRRR,0","46,70,LLULL,0","48,64,DLLDLL,0","47,64,LLDL,0","44,67,LLLLLUU,0","42,68,L,0","38,66,UUU,0","44,64,LLLLLU,0","63,47,LURU,0","43,63,LLLUU,0","61,47,UUUUU,0","62,45,UUUUULLUU,0","59,41,DRUR,0","63,41,URU,0","65,39,UUULLLL,0","67,36,DLD,0","68,36,UUUL,0","69,35,UUUL,0","72,32,LULDDD,0","66,36,UUULLLL,0","69,31,ULLL,0","67,29,LLLLLLUUURDDRRRR,0","65,31,RRR,0","65,30,LLLLLUU,0","67,32,LLL,0","64,31,LLLLLLL,0","63,32,LLDL,0","60,32,LLL,0","60,47,UUUULL,0","49,54,DDDL,0","49,49,DDDDLDDD,0","59,44,DDDLLLUUUUUULLLUU,0","60,27,UULL,0","55,26,RRRR,0","46,58,LLDLU,0","42,54,DDDDD,0","50,46,DRRRDDD,0","59,24,LLLL,0","57,25,LLL,0","53,23,RRRR,0","53,22,RRRR,0","58,23,RUUUU,0","54,24,LLLLL,0","58,22,UULL,0","49,21,RRRRRRRR,0","58,19,LLLL,0","59,16,LDRDL,0","47,17,RRUURDDDLLLLUURRUURRRRRRDDDDRRRUU,0","54,13,LLLUURR,0","55,20,LLLL,0","55,14,DDRDL,0","58,12,LLLLLL,0","54,11,RRRRRRULLL,0","55,13,RRR,0","56,14,DRR,0","57,14,R,0","50,13,ULLL,0","46,14,RURR,0","42,13,RRRR,0","45,12,LLLLL,0","44,11,LLUUULL,0","47,15,LLL,0","41,14,RRRR,0","41,7,LLLU,0","40,6,LUULLL,0","38,3,LLLLDDDD,0","35,4,DRD,0","38,5,LDDDDDD,0","35,7,U,0","41,13,LDL,0","33,4,DDDD,0","36,7,DDDDD,0","51,15,DDRUURDDDDL,0","35,2,R,0","32,6,DDDDDD,0","31,7,DDLLDDDDD,0","59,27,LLL,0","63,39,URULLDDLUUL,0","52,28,RRRRRRR,0","55,27,L,0","52,26,RR,0","53,27,LLLLL,0","53,25,LLLL,0","51,26,LLLUUL,0","50,51,UURDDRUUULLLL,0","52,18,LDLLL,0","50,20,LLLL,0","65,34,DLLLL,0","64,34,LLL,0","44,55,DRURDDLLLUUUULL,0","48,52,UUULLL,0","37,65,L,0","39,62,LLLLLL,0","40,60,ULDL,0","39,61,LLLLLLUULLLLLLUULLLLLLDDDD,0","35,64,RRULLLDDLL,0","32,66,LLL,0","31,67,LLLL,0","29,68,LLLLL,0","27,69,LLLLL,0","26,70,LLLLD,0","37,12,RUUUURDDDDDLLLLLDDDDDDLLL,0","47,53,UUULL,0","52,22,DLLL,0","47,22,RRRR,0","48,21,LLLL,0","48,23,LLLLLL,0","45,22,R,0","43,22,R,0","59,29,DLL,0","56,29,RR,0","57,45,DRUULUUUULLUUULL,0","54,40,UULLLLLL,0","44,19,UUURDDDDL,0","44,51,RRDD,0","44,53,RULLLLLL,0","53,46,UL,0","52,46,LUL,0","59,40,UUUUURULL,0","59,33,LLLLLL,0","55,43,ULLLLL,0","54,43,LLL,0","21,69,UUUULUU,0","41,57,UUULL,0","40,53,LLL,0","30,56,RRRRRUURRRDRRDDDLUULDDDLDLUURUUULDDLDDDLUUULD,0","28,11,DDLL,0","58,42,UUUUUUULLLLLLUUUULLLLL,0","55,29,L,0","27,12,LLLL,0","56,32,UUL,0","48,47,R,0","56,37,DDRUUUL,0","55,36,LL,0","47,48,UL,0","46,48,LLDDLL,0","43,51,LL,0","48,45,RD,0","48,46,LL,0","53,31,DRRULUL,0","53,29,LLL,0","52,30,LLLLLLDDRRRRRDDDLLLL,0","51,28,LL,0","49,29,LLLLL,0","48,28,LLLLL,0","47,41,RRRRR,0","49,44,RU,0","52,39,DLLLLL,0","47,39,RRRR,0","46,24,LLLLL,0","43,49,LLDL,0","40,51,LLLLLL,0","38,52,LLLL,0","43,21,UL,0","36,53,LLLLL,0","49,43,UL,0","45,47,LLL,0","47,44,RU,0","47,45,LLDL,0","43,48,LL,0","47,25,LLLLLL,0","47,26,DLLL,0","44,26,RR,0","40,21,URDRDLLLUUL,0","41,23,LLLLDDDLLLLLUUUULLLDDDDDDLLDLL,0","34,10,DDRUUULLDDDDDDLLLLLLULLL,0","25,13,LLLLLL,0","34,55,UL,0","33,55,LLLLL,0","32,54,L,0","43,19,UUULLDDRDLLLLLLDDLLLL,0","28,60,LDDDLDDRURUUURURDDLDDRURUUURDDDRDLLDLLLDLLDLLLDLUUUULUUL,0","46,44,L,0","43,15,LLLLLULLLDDDDDDLLLLLL,0","31,21,LLL,0","50,37,RRULLLDLL,0","48,36,L,0","40,49,L,0","39,50,L,0","19,62,UUUULUU,0","47,42,DL,0","44,45,UL,1","45,41,RD,1","42,46,RULLDDLLLLL,1","40,48,LLLLL,1","38,49,LLLLL,0","37,50,LL,0","34,50,LLL,0","47,34,RRRU,0","49,33,LL,0","33,16,LLL,0","44,42,RD,1","44,43,L,1","40,46,LLL,1","28,57,DRRRRULLLULLLUULLL,0","33,52,ULLL,0","24,53,RRRDD,0","33,17,DL,0","32,52,L,0","32,17,LLLULLLLLL,0","26,15,LL,0","31,18,LLLLL,0","30,19,L,0","28,17,LL,0","45,39,RD,1","45,40,LL,1","44,41,LLLLLL,1","43,42,LLLLLLUUUULLLLLLDDDDDLL,1","40,43,RRDLLL,1","40,45,LLL,1","36,46,LDL,1","34,48,LLL,1","32,49,LL,0","30,54,LLUULL,0","30,50,LLLL,0","29,53,RULULL,0","26,51,LLLLUUUUUURRRUULLLL,0","25,52,L,0","41,31,URDDRURRULLULLLDDDDDLLL,1","24,44,LLLL,0","45,37,RDL,1","46,33,DDDLL,1","41,35,RRRRUUULDDLULDLUU,1","44,37,DLLLLDDLLUUUULLLL,1","37,37,LLLLL,1","24,56,RULLLL,0","20,61,UUUULUUULLUUUU,0","18,55,LLLL,0","39,39,UURRRRULLLULLLL,1","22,12,ULL,0","21,12,LLLL,0","19,11,LLUL,0","38,27,UUURRDLDDRURRRDLLDLLLLULLLLDDDDDDLLLLLL,1","20,15,RRRU,0","22,14,LLLLL,0","18,13,LLL,0","27,20,RU,0","27,19,L,0","25,17,L,0","25,18,DDDL,0","35,29,DDDRUURDDRUUULLULLDDDDDDLL,1","24,18,DL,0","24,20,LLL,0","23,56,LLLUUULLUUUULLLL,0","39,29,DDDDLLLLDDL,1","22,16,LLL,0","19,15,L,0","23,17,DL,0","22,19,L,0","22,17,LLL,0","21,18,LL,0","16,11,DLLL,0","16,56,LLLL,0","31,28,URDDDDLLLL,1","32,32,LLL,1","28,32,L,1","14,9,L,0","21,53,DRURULLLLUUUUURRUULLLLLUUUUUULLLLL,0","20,46,LLLLLL,0","26,20,DDL,0","27,23,RD,0","26,23,L,0","39,43,LDLLLLLLLLLLLUUUUURRUURRUUULLLL,1","28,25,DL,0","28,27,LL,0","26,28,LLLL,0","25,25,RRU,0","26,24,LLL,0","26,26,L,0","25,27,L,0","22,23,RRU,0","17,15,LLL,0","16,14,LLL,0","14,13,L,0","18,16,DL,0","17,16,LDL,0","15,16,L,0","21,22,RRU,0","22,21,L,0","31,29,DL,1","20,19,LLUL,0","16,53,DLLL,0","13,55,LLL,0","11,56,LLLU,0","9,51,DDDD,0","20,20,LL,0","20,21,L,0","24,25,DLL,0","23,25,L,0","22,24,LLLL,0","21,23,LLLLDDDLLLLLL,0","23,27,L,0","20,22,LL,0","18,21,L,0","17,22,LLL,0","30,25,UURDDDLDDDLDL,0","16,18,L,0","36,45,LLLLLLLLLLUUUUUUURRUUULLL,1","15,20,RRU,0","16,19,LL,0","16,21,L,0","18,48,UL,0","17,48,LLL,0","16,47,LLL,0","16,52,UUL,0","27,31,ULLLULL,1","13,11,LDDDDRDDDDDDDDRRRDDLLLLL,0","15,24,L,0","7,56,LLLU,0","7,55,LLUU,0","4,54,U,0","6,50,DDDD,0","8,54,LUUU,0","8,53,UU,0","5,52,U,0","21,25,LLDDDDLL,0","25,42,LURUUUURRULL,1","21,29,UUULDDDDDLLL,0","19,30,L,0","17,30,LL,0","10,25,DL,0","14,52,DRUULLLLUUUUUURRRRUUULL,0","10,54,URDRURULLLUUUUUULL,0","8,49,UURDDDLLUUUU,0","6,48,D,0","8,26,DDDDDRRRRDDDDDDLLLL,0","17,44,UUURURUUUURUUURDDDDLDDDDLDLDDRURURUUUURUUUUUURDDDDDDDLDDDRUURUUUUUUUURDDRUUULLLULLDDLLLDDDDLLLLLDDLLL,0","13,43,RD,0","13,44,L,0","10,45,L,0","14,40,RD,0","14,41,L,0","13,40,L,0","11,44,L,0","12,43,L,0","12,42,UL,0","11,40,L,0","10,39,L,0","9,38,L,0","11,42,L,0","8,45,URUUUULULUUUUUU,0","6,38,UUUULLLD,0","2,34,UU,0","1,33,UU,0","0,32,U,0","0,30,RRRRU,0","8,33,DDDRUUURDDDRUUUULLLLUUUU,0","6,30,DDD,0","36,0,DRD,0","35,8,L,0","41,11,LURUL,0","30,13,DRRULULURUL,0","60,12,L,0","59,15,UU,0","38,18,LLURRRRULLLUL,0","14,18,U,0","40,18,L,0","47,19,L,0","14,21,U,0","37,20,DRDLLLLLDRRRD,0","28,22,LU,0","13,24,L,0","36,25,LULL,0","34,25,L,0","9,27,RRRRRRRRRDLLL,0","64,27,L,0","16,29,LLULLLLL,0","3,29,L,0","9,29,RRRRDRDRRDRDL,0","12,30,LLL,0","13,31,DRRDLLDRRRRDL,0","19,35,UU,0","57,34,LLLL,0","67,35,U,0","4,36,RUL,0","15,35,LL,0","29,35,RDL,1","32,35,RDL,1","14,38,RRRRULLLL,0","30,38,DDLLDRRDLLD,1","18,39,L,0","36,41,LLLLURRRRULLLL,1","44,39,LLL,1","42,40,L,1","37,43,LULLLL,1","35,43,LLL,1","13,46,L,0","30,48,LULLULLLL,0","34,46,LLLLLL,1","14,50,LLURULU,0","29,49,LULLULLL,0","33,47,LLL,1","20,48,RDLDRDL,0","27,49,LLULL,0","25,50,LUL,0","54,55,LL,0","25,60,LLLURRRRULLLL,0","26,62,LLLLURRRRU,0","23,66,RRULLURRULLL,0","40,66,RRRULLL,0","24,71,L,0","23,72,L,0","18,26,U,0","7,27,LDD,0","4,28,RDDDDDLUULDD,0","12,57,RRRRRU,0","12,9,DRRRDL,0"]},"61":{"sig":"3n1va","w":44,"h":44,"left":14,"pal":["#E87E26","#FCD43C"],"s":["34,33,RRDDDDDRUU,0","31,36,RDRURDRU,0","31,37,LUUUUUUUUUUUU,0","31,30,DDDDDRRRRU,0","33,33,URRRUU,0","34,34,LLUUUUULUURRU,0","33,31,UURDDRUUURRRRU,0","32,28,RRUUUUUUUUUUUUU,0","37,26,UUURDDDDLLLURU,0","35,25,UUURRRUUUUUUR,0","40,27,RUR,0","43,26,ULLUU,0","40,22,DDDDLUUUUU,0","29,36,UULDLUL,0","26,39,RURULUR,0","21,35,DDDRUUUULLDDDDDRRDDRRDDRUUUU,0","24,40,LUUUU,0","24,39,U,0","26,35,DDDLUUUUUU,0","24,37,UULU,0","24,34,UULLLLLUUULLULLL,0","14,35,RRRRRUURRRR,0","28,30,DRDLDR,0","29,30,UUUUUUUUU,0","25,30,DRRDLDR,0","33,25,UUUUULL,0","37,21,LLUUUUU,0","27,30,LURRU,0","31,25,DRUULLUUU,0","37,15,DDDDDL,0","36,19,UUUULUUU,0","28,27,U,0","17,38,URDRUULLLDDDLLL,0","10,38,UUURDDDDDRRR,0","12,39,U,0","38,12,DDDR,0","39,14,UUULLLLLLUUUUU,0","26,28,RU,0","24,31,UU,0","23,31,UU,0","28,25,UU,1","22,31,LLURRU,0","14,37,URDDLLUUUU,0","12,37,UUULLUUULLLLLL,0","4,32,RRRRRD,0","27,26,UULDLULDLU,1","25,29,UURULLLDDLLLUUUUL,0","2,30,U,0","33,19,ULDLULDDL,0","5,23,DDDDDDLL,0","4,25,DDDLU,0","28,22,UUL,1","25,22,DRR,1","25,13,RRRDDDDRRRRR,0","18,34,ULDLULDLULU,0","6,25,DRDLDRDL,0","27,21,DLUULLLLLUUU,1","15,21,RRRRRRRRRR,1","30,15,UUUURUUUUURDDDDDDLDDDRUURURDDLDDLLLLUUUUUUUUUUUU,0","21,27,RUUUUULL,1","21,26,UUULLULL,1","11,33,RUUUUUU,0","11,32,UUUUULLUUUUURRRRRU,0","33,5,LLLUUL,0","25,15,DDDRUURDDRDLLLLUUUU,1","6,23,D,0","7,25,RULURUL,0","22,18,DR,1","23,18,ULURULL,1","21,16,LLLU,1","6,22,LLUULLUU,0","0,18,URDD,0","3,17,DRDL,0","2,17,URRDRU,0","4,15,RRURUURU,0","32,2,DDLU,0","27,14,DLULLU,0","10,18,DDDLLLLL,0","9,10,DDDDDDDDDDLLLLURRRUUUUUU,0","28,12,UUUUUUUUL,0","27,12,LLLURULU,0","20,20,UUULLLU,1","26,11,RULULUL,0","27,9,ULURUUL,0","26,6,LLLLLLUU,0","22,9,RUURR,0","7,11,UUUULU,0","8,10,UU,0","16,19,DRRRUU,1","16,17,DRRDL,1","13,16,DDDDDLL,0","23,14,UUULLLLLLUUUU,0","15,20,UU,1","14,20,UUUUUUUUU,0","15,17,UUUUUUUUUU,0","16,16,URULU,0","11,20,RU,0","11,19,URUU,0","18,14,URDDRUURDRUULLLLLLUUUUU,0","23,10,LLLLLUUUUUUUUU,0","18,0,RDDR,0","17,2,DDDDL,0","11,17,LUUUU,0","11,16,UUU,0","16,4,DL,0","25,5,LLLU,0","12,15,RU,0","12,14,UUUUULLLUU,0","13,13,UUUUU,0","14,10,UU,0","14,7,LLDLLU,0","22,3,LLL,0","21,9,LLURRRULLLUUU,0","21,5,U,0","13,6,LLLLLLUL,0","30,10,UUUU,0","10,10,RDLDR,0","36,12,RDLDR,0","40,16,UURU,0","5,18,RRULURU,0","39,18,U,0","29,19,U,0","31,21,RDLDR,0","19,25,LLLLURRRULLUL,1","23,22,RDL,1","13,25,LLLURRRRULLLL,0","36,24,U,0","16,27,LULU,0","14,27,LULLL,0","16,26,RRR,1","19,27,LL,1","24,28,U,1","10,30,LURUL,0","13,31,RRRRRULLULLLU,0","18,28,R,1","21,29,L,0","37,29,L,0","13,30,RR,0","18,32,LLLL,0","26,41,U,0","1,31,RRURRRRRUUUU,0","40,13,URR,0"]},"62":{"sig":"jg33j8","w":39,"h":39,"left":15,"pal":["#F2BE22","#FCD43C"],"s":["8,34,UUUUUULUUU,0","9,32,UURRRDDDRRUU,0","13,32,UURU,0","1,26,RRUUURRRRRUUUU,0","3,22,RRUUUUULL,0","11,32,ULDDDLU,0","9,29,URDRU,0","8,27,RULURU,0","5,13,RURDDLLLLLDDD,0","19,35,RRULLLLLLU,0","18,37,RULLLURR,0","15,32,UUUUUUU,0","16,33,UUUUUUUR,0","19,32,DLL,0","10,27,UUUUUUUUUU,0","11,27,UUUUUUUUUU,0","9,23,UUU,0","12,29,RUUUUUU,0","12,28,UUUUUUUU,0","9,19,UUUUUU,0","14,28,UUUU,0","18,30,DLDR,0","22,27,LLLLLDDD,0","7,17,LDDDDDRUUUURUULLLLLURRRRRUUUUUU,0","22,33,LLURR,0","34,25,DRDDR,0","34,28,ULULD,0","33,28,DLULDLU,0","28,36,ULLU,0","27,34,RURULU,0","29,31,UUUUUUUU,0","27,33,UUU,0","28,30,ULURULU,0","28,26,ULURU,0","26,33,UUULLLUUUUU,0","30,27,RUUUUU,0","30,26,UUUU,0","33,25,LUUU,0","33,24,RULUUUUUUUU,0","37,18,LLLDDD,0","37,17,LLLUU,0","19,30,DRUULLURRRDDDRRDD,0","25,34,UUULD,0","15,24,U,1","14,23,UU,1","13,22,UUUUUURRRU,1","12,19,UUU,0","24,28,DRR,0","16,25,RRUUU,1","26,24,DDDDLUUUUURRUU,0","24,26,D,0","24,25,U,0","17,23,DLU,1","31,20,UURDDDLLUUUURRU,0","10,16,RU,0","10,15,URULU,0","9,12,UURRR,0","12,12,LUL,0","20,11,LLLLLLLL,0","7,11,LUUUUUR,0","7,10,UUR,0","11,7,LLLL,0","15,22,UURRRRRRUUUU,1","29,22,LUUUUU,0","8,6,RRRRR,0","29,21,U,0","29,19,UUUUUUUUU,0","17,22,LURRRRRRUUU,1","22,26,LLLUUUURRRRUUUU,0","23,24,LDLLUURRRRU,1","26,22,UU,0","27,20,UUUURUU,0","25,22,ULURU,1","26,19,UU,0","24,19,UUUU,1","25,18,UU,1","26,16,UUU,0","25,15,UU,0","28,13,UUUUUUR,0","31,16,LURRU,0","33,14,UUUUU,0","34,10,U,0","32,13,UUUU,0","17,15,URDDLDDDRUURUUURRULLLLLLLLURRRRRRRRUUUU,1","9,9,URRRRRUUUU,0","30,11,DDDR,0","31,13,UUU,0","30,10,U,0","13,10,RRRRRRUUU,0","20,10,UUUU,0","10,9,RRRRRUUU,0","23,17,LU,1","23,16,U,1","20,19,LURUUURRUU,1","16,9,UUUULUU,0","14,3,URRR,0","16,1,LU,0","26,12,LU,0","26,11,UU,0","23,14,RULU,1","24,12,UU,0","25,10,UUUUUU,0","26,8,UU,0","22,12,U,0","23,11,ULU,0","17,9,RU,0","17,8,UURRU,0","23,8,DR,0","24,8,U,0","22,8,URU,0","24,6,UU,0","21,7,U,0","22,6,URU,0","26,1,L,0","13,5,U,0","12,7,R,0","30,7,DRRRR,0","29,9,U,0","14,14,LLU,0","15,14,R,1","0,15,RD,0","13,15,L,0","15,15,L,1","36,16,L,0","16,19,LLURRULL,1","3,18,RDDD,0","37,19,LL,0","36,20,L,0","2,24,D,0","22,28,DD,0","24,33,DL,0","27,15,UUUUUUUUUULUUU,0","16,4,URDDRURRDRURURRRU,0","5,27,RUULDLUURRRR,0"]},"63":{"sig":"m9ec3j","w":42,"h":42,"left":9,"pal":["#2D9C4A","#FCD43C"],"s":["6,35,RUURRRR,0","8,32,RRRRRUU,0","8,31,RRRRUUUUUUUU,0","15,41,UUUUUURRRRUUUR,0","3,24,DLDLL,0","8,22,DDDDLLLLL,0","8,30,RRRUUUUUUUUU,0","18,37,LDLUU,0","17,36,R,0","10,29,LURULURU,0","9,25,UUUUUU,0","10,24,UUUURRRRDDD,0","5,25,LU,0","6,25,RUUUURUUUR,0","5,23,DRUU,0","7,20,ULURURU,0","15,34,RRRUUUUUURR,0","17,24,DDDDDDDDD,0","15,33,RUUU,0","15,32,UUUUU,0","16,29,UUU,0","20,33,DRRRRUU,0","6,6,DRDR,0","22,35,RRRRDDDDL,0","7,9,RRRRRDDDDDDRR,0","9,8,RR,0","23,36,RRDD,0","16,25,ULUR,0","21,28,DDLLDRR,0","5,18,LUUULL,0","2,16,RD,0","11,10,LL,0","7,16,LDLU,0","16,12,DDDDLLLLDLLLUULLLL,0","21,32,DRRUURRRRRR,0","22,32,UUUUULLLLU,0","10,19,URDR,0","12,18,R,0","13,17,RRRRUUURRRRUUUUU,0","13,19,RR,0","15,15,UUUUUU,0","14,18,RR,0","15,0,DDDDDDRRRRDDRR,0","26,6,DLLLLLL,0","16,2,DDDRR,0","10,12,LDRRUULL,0","25,34,RULURRRR,0","26,5,UUU,0","19,26,RRRR,0","23,30,UUURUR,0","13,11,U,0","14,10,DDDDLUU,0","24,30,UURRRRUUURRRRRR,0","25,27,RRUUUUUU,0","25,30,URDRURDR,0","17,23,UUUUURRUURRR,1","18,25,RRRUUUUUURR,0","19,23,ULDDRRUUUUUURR,1","24,18,LULLL,1","22,25,UUUUURR,1","24,19,R,1","35,35,ULLULUR,0","25,20,DDDDLLDRRRUUUUURR,1","22,8,RRRR,0","29,29,UUURDDDDDDDRUUUUUUUR,0","23,9,L,0","33,26,RRRRR,0","26,9,LL,0","18,17,UURR,1","22,10,RR,0","21,15,RRR,0","23,16,RDRDR,0","26,19,RRR,0","22,11,RR,0","23,14,LUU,0","25,10,RRRR,0","28,9,RRDRU,0","30,8,RRRRU,0","24,13,LU,0","30,14,LLLLLL,0","31,12,LLLLLLL,0","25,11,RRRR,0","25,13,RRR,0","30,11,RR,0","29,13,RR,0","28,24,RRRRRR,0","38,24,LLU,0","31,19,LDLDLDD,0","32,12,DDDDR,0","31,14,DDDRRRRRRU,0","29,22,DRUUR,0","31,20,RR,0","33,15,RRR,0","29,17,LLDR,0","33,22,RDLLLURUR,0","29,16,LLLLURRRRRDDDRRDR,0","33,18,R,0","37,15,RRR,0","17,3,D,0","24,3,DLDR,0","34,6,R,0","16,7,RRDLLLU,0","32,7,R,0","14,9,L,0","19,11,LLLURRRRULLLL,0","33,9,LDRD,0","8,11,U,0","17,12,RRRDLLL,0","10,14,RDLDR,0","0,15,RD,0","34,16,RR,0","38,17,UR,0","16,22,UUU,1","18,19,RDLDR,1","15,22,UU,0","34,21,U,0","12,22,RUL,0","23,21,RDLDR,1","14,25,LUR,0","20,29,L,0","34,33,U,0","9,34,L,0","24,38,U,0","16,40,U,0","26,41,U,0","32,31,UUU,0","39,26,RULLLLLUUU,0","14,31,UULURULURRU,0","26,0,DLDDDDDLLL,0","34,19,RUR,0","33,30,D,0"]},"64":{"sig":"1dp1ck","w":49,"h":51,"left":14,"pal":["#3A7BD5","#FCD43C"],"s":["31,50,ULURU,0","32,47,ULURU,0","31,44,LDLU,0","30,46,DLLLUUUUU,0","29,43,LDDDR,0","31,43,LURU,0","32,43,RULURU,0","34,40,UUUUUU,0","35,36,UUULLLUUUUURR,0","36,34,UUUUU,0","32,40,LURRUL,0","28,42,RUUUUUULLUUUUURRUUU,0","30,41,UUUUUUU,0","26,46,LUUUUUU,0","24,45,ULURU,0","37,33,UUUUUUUUUUU,0","38,32,URULUR,0","27,37,RDDDDLLDDDD,0","22,44,UUULL,0","31,38,URULU,0","40,31,UURRUUUUU,0","23,42,UUULLLLUUUULLLLLUUL,0","21,43,UL,0","22,40,LLLLLLUULLL,0","24,41,UUUUUUUUU,0","19,42,UL,0","41,27,D,0","38,27,DRR,0","45,27,LDLUURR,0","33,37,UUULLUUUUUU,0","46,26,ULUU,0","45,22,LUL,0","38,25,DRDR,0","33,32,UUURDDDRUUUUUU,0","36,28,UUUUUULLU,0","44,23,DDLUULLLUUU,0","43,22,LLUUUL,0","27,38,DDLUUU,0","25,39,UU,0","40,24,RDDLULU,0","38,24,U,0","39,23,U,0","38,22,UUU,0","39,21,UUULLLLLL,0","38,17,LLLUULL,0","18,32,RRRRRDDDDDDL,0","26,34,DLDR,0","25,34,UUU,0","26,33,UU,0","29,32,LDDDRUURU,0","30,31,UUUULUUU,0","35,25,UUL,0","34,27,LLLUULUUU,0","28,30,L,0","32,26,U,0","37,21,LLUL,0","33,25,DRUULLLUUU,0","26,30,LLDLLLLUUUU,1","28,29,U,0","17,39,RUUULLLL,0","14,37,RRRD,0","33,20,DDDLUUULLL,0","30,21,L,0","37,19,DLUL,0","34,19,LLLLLLL,0","21,34,DDDDLUUUULLLLLUU,0","16,30,DDDRRRRRRDDDD,0","17,32,UU,0","24,28,DRRR,1","28,27,UUUULLLLLL,1","29,23,UL,0","15,40,ULDL,0","13,41,LULDL,0","13,39,LULDL,0","25,28,RRUUUULL,1","10,40,LLUUUUUU,0","9,41,LLLLL,0","9,39,UUUUU,0","10,38,UU,0","26,27,UUL,1","21,26,RRRRDLLDDDLUUULDDD,1","34,17,ULLLL,0","24,17,RRRRRRRRR,0","32,18,LLLLLL,0","3,41,LLURRUUU,0","2,39,UU,0","13,37,LLUUU,0","10,35,UULU,0","28,21,UL,0","19,31,LURUUULLLUU,0","24,25,ULLLLLUUU,1","13,36,LU,0","13,35,ULUURRUUU,0","11,33,ULULU,0","15,31,UUUUUUU,0","4,34,DDDDDD,0","32,15,LU,0","3,36,UU,0","24,21,RRRDLLLLUUU,1","7,40,LLUU,0","7,39,LUUUUUU,0","32,14,RRUUL,0","5,37,UUUU,0","28,13,RRRRR,0","7,29,DDDDDDDDD,0","8,33,UUUUUUUUU,0","4,31,DD,0","23,25,LLLLLDLU,1","30,15,ULLLLLLL,0","24,19,DRRULULLLLL,1","32,12,LLLL,0","29,16,UL,0","13,31,LURU,0","28,16,LLLLLLLLL,0","23,17,LLLLLLUULLL,0","27,15,LLLLLLUUUU,0","11,31,UUU,0","18,16,URRU,0","10,30,UUUUUU,0","9,29,UUUUUU,0","22,14,UUUUUUR,0","12,29,URU,0","22,22,UUULL,1","20,21,DDRUUULLL,1","30,11,RUUUU,0","32,6,LULU,0","31,4,ULLL,0","29,4,LLLLURRUR,0","30,0,DDLUU,0","29,5,L,0","30,10,UUUULL,0","24,4,DDL,0","26,6,DDDDDDDRUUUUURDDDRUUUULLUULLDDLL,0","18,24,LLURRUUL,1","14,28,UULU,0","12,27,LUUUUU,0","10,23,ULURU,0","12,26,UUUU,0","5,32,RUUU,0","5,31,UUURRUU,0","6,27,UUUUU,0","7,25,UUUU,0","8,23,UUURUUU,0","5,24,UUULUU,0","6,21,UUUU,0","7,20,UUUULL,0","13,22,DRDL,0","8,19,UUUUU,0","5,20,UUUL,0","14,19,UUURRDLDDRURRRDLLDLLLLDLLUUU,0","10,19,UUUU,0","22,7,ULDDDDLL,0","20,7,DDL,0","12,20,URU,0","9,16,UUUUUUL,0","12,18,U,0","11,17,UURRUUUU,0","4,18,LUUU,0","4,16,UUUU,0","20,13,LDLLU,0","16,14,U,0","2,16,UURUUL,0","2,13,LUU,0","15,14,LU,0","15,13,UU,0","14,12,U,0","18,13,URRULLLDLU,0","12,14,U,0","11,14,LUUU,0","11,13,URU,0","7,15,LLU,0","7,14,LU,0","5,13,U,0","7,11,DDRUU,0","7,10,LL,0","6,12,ULLUL,0","3,11,LUL,0","23,13,URRULLURRULUR,0","18,9,DLLLLLLLL,0","24,13,R,0","13,17,UL,0","42,21,U,0","14,22,RRULL,0","46,24,RRDL,0","20,26,L,1","16,28,D,0","17,28,RDL,1","29,49,UL,0","33,9,DDLUUUU,0","47,23,L,0"]},"65":{"sig":"13gs5wq","w":54,"h":62,"left":11,"pal":["#8352B5","#FCD43C"],"s":["53,46,LUUULLLUU,0","50,45,DRUULLDDLL,0","48,45,ULDLDLUL,0","50,42,RULUULLLLLLLLLLL,0","39,40,RRRRRRRRRR,0","45,41,RRRDD,0","46,44,LLLLLLDDDRRR,0","47,42,DL,0","40,42,RRRRRR,0","44,41,LLLLLDLU,0","45,43,LL,0","42,43,LLLLLLLLLLLL,0","49,38,ULDLULDLU,0","38,47,RUUULLLLDDDD,0","35,49,LLLLLDDD,0","34,50,LLLDDDDDLLDDDLLUU,0","28,59,LLLUUUUU,0","36,48,UUURRD,0","28,53,RRDLLDDD,0","26,53,DDDDD,0","27,55,UUURRUUUUUUL,0","24,58,UULURU,0","22,55,UULUUUUUURRRUUUUUULL,0","23,54,UUULUUURRRRUUU,0","25,47,UUURU,0","43,37,RD,0","40,37,DRURDR,0","48,36,ULLL,0","47,36,LLLULDLUL,0","41,36,LUL,0","25,43,URULUL,0","20,52,UU,0","37,42,ULDLULDLU,0","47,34,ULLLLL,0","46,34,LLLLLUUU,0","38,40,UU,0","19,51,UURULU,0","39,38,UULLLLLUURRDRRUUUU,0","38,37,L,0","20,47,UUUUUUUUUUUL,0","37,34,ULURULURR,0","28,51,LU,0","28,50,ULU,0","28,48,ULUUUUUUUU,0","26,40,U,0","36,37,LDDRURDDLLLLUUUU,0","29,42,DDRRRDDDDLULD,0","46,32,LLLLUUUUUUUUUUUU,0","46,31,LLLUUUUURRRRRUUU,0","49,24,UUUU,0","50,22,UUUUUURRRULLLL,0","31,45,DLULLUU,0","28,42,UUURRRRUU,0","18,49,UULLLUURRRDRUUUUUL,0","46,30,LLUR,0","40,34,LUUUUULLLL,0","40,33,UUUUUUUUUUU,0","41,30,UUUUU,0","41,24,UUUUUULLLLL,0","47,25,UUUUUUUUU,0","48,22,UUUUUUULLL,0","46,25,LLLUU,0","46,27,LLDR,0","22,45,URDDLLUUURRULLUUU,0","43,18,DDDDRDDRR,0","42,19,UUUUULLL,0","33,35,UUUUUUUUU,1","32,36,UUULLLLLUU,1","39,28,ULDLULDLU,0","44,20,DRRDLDR,0","31,38,LLLLLLLUUUUUULLUU,0","25,39,LLDLUULU,0","35,30,DDDLUUUUU,0","34,27,URRRUL,0","31,37,UUULLDDRDLLLLUUUU,1","25,37,UUUUURUUUULLLLLL,1","44,19,URDDRUUULLLU,0","38,24,RDLDR,0","28,32,UUUURDDDDRUUUURDDDDRUUUUULLLLLLUUUU,1","18,44,UULLLLLUUULLLLLUU,0","38,19,LDDDRUURURDDLDDLLDLLLLLUUUUURRRUU,0","19,40,LLDLLUU,0","17,44,ULLLLLUUUL,0","16,44,LLL,0","15,37,DLDDD,0","16,37,DRDLD,0","20,34,RRRDDDLUL,1","14,47,UULLLLL,0","23,33,LLUL,1","12,44,LULDLULD,0","20,33,LUU,1","11,47,URDRU,0","10,46,LLLLUUU,0","2,43,RDRURD,0","3,45,LULU,0","4,45,RDLLL,0","4,41,DLULD,0","0,45,DRU,0","8,45,LUU,0","5,37,DDLLD,0","4,38,U,0","6,41,LDRRUUUUU,0","4,40,RRUUUULU,0","19,39,LU,0","19,38,ULLURULU,0","41,17,LLLLLUU,0","32,26,ULDLU,1","37,15,DRRRRULLLULLLDDL,0","36,13,LLLLLLLLLLLLL,0","35,12,LULDLUL,0","31,12,LLLLUUUUUR,0","34,10,LULDLU,0","25,31,UUL,1","23,31,RULULLLL,1","13,34,DDDDLLLL,0","16,35,DLLD,0","22,35,LLLULUL,1","6,35,UU,0","25,27,LL,1","8,36,LUUURRRUUU,0","31,23,UUUUUUUUULLL,0","23,6,RRRRRR,0","25,4,LDL,0","11,36,LLDRRRUUUU,0","30,23,UUUUUUUULLL,0","27,14,LLLLL,0","25,26,LURUL,1","11,35,LLLURRRUURRRRRRUUU,0","18,32,UUUUUUUUUU,0","31,24,LLUUUUUUULL,1","29,16,LLLUL,0","23,26,UULDDDLLURU,1","9,32,LLUUUULUULUU,0","4,24,URUL,0","21,20,RRRRRRRDDLUL,0","3,18,DDDD,0","2,20,UULUU,0","9,20,DDDDDDDDDDDL,0","8,30,UUUUU,0","7,27,UULU,0","12,29,DRURDRURDDLLLLLUU,0","10,29,UURRRRRRUUUU,0","11,28,RRRRRRUUUUUU,0","19,28,UUURU,1","19,24,UUUUUUUUUUU,0","21,24,ULU,0","21,22,RDRUULLLUU,0","6,23,U,0","4,21,UUUUUULLL,0","15,26,UUUUUU,0","16,22,UUUU,0","8,18,DDDDDDL,0","7,23,UULLU,0","14,26,LURU,0","5,19,U,0","10,26,U,0","11,26,RUURUUUU,0","14,23,UUUUU,0","11,25,UUUUUUU,0","15,19,UULU,0","10,24,UUUUULUUU,0","12,23,U,0","12,21,UUUUUU,0","13,19,UUUU,0","10,18,UUU,0","11,17,UUUL,0","18,21,LUUUUUU,0","16,17,ULU,0","18,20,UUUUUU,0","20,18,U,0","7,19,DL,0","6,19,U,0","7,18,UU,0","8,17,U,0","25,2,DRRDL,0","29,3,D,0","21,8,DLDR,0","30,11,LLURRULLU,0","18,12,DLDLLLLL,0","22,13,U,0","9,14,DLLL,0","32,17,DRRULULURRULL,0","46,16,LLUL,0","2,16,RDL,0","25,18,LULUL,0","49,19,UUU,0","23,18,LU,0","51,17,RDLDD,0","33,23,URRRULLLURRRU,0","26,22,LUL,0","25,23,L,1","27,26,RRULLURUL,1","34,23,RR,0","35,25,LL,0","27,30,UU,1","46,29,URU,0","20,31,RULL,1","15,35,LURRULLL,0","28,36,LURUL,1","34,39,UU,0","9,41,LDRRRULULL,0","29,41,RRRULLL,0","30,42,RR,0","33,44,RDLDRDLDR,0","41,45,RRDRD,0","17,46,L,0","37,47,U,0","42,46,L,0","23,49,RRRDLLL,0","25,53,LURRULL,0","32,53,URUL,0","27,60,LD,0","19,11,RRDDDDRRRDRDRDRRDLLLLLLLUUULUUUUL,0","27,0,DLDRRDDDLLL,0","5,15,DRDL,0","32,8,LLLURRULUL,0","22,6,DRDLDRDLDRDRRRUUUUULDDDDLUUUU,0"]},"66":{"sig":"15yzr2w","w":50,"h":51,"left":16,"pal":["#E63946","#FCD43C"],"s":["38,47,UUUUUUU,0","37,45,DLUURUUUUURUUUU,0","33,44,RDRU,0","36,43,ULDLU,0","33,32,DDDDDDDDDDD,0","32,44,ULDLU,0","37,32,DDDDDDLDDD,0","32,42,LLLDLU,0","38,34,UUUUUUUUUU,0","34,35,DDDDDDRU,0","32,41,LURUL,0","39,33,RUUUUU,0","35,39,UUUUUUUUUUUUU,0","39,32,UUUUURRDDRRR,0","36,29,DDDDDDDD,0","43,31,LDLUURRR,0","34,34,UUU,0","37,23,DDDDDDDD,0","22,44,RRUUURRRRRR,0","45,30,UULLLU,0","20,45,RDRUR,0","20,46,DLLLLU,0","17,50,LURRULL,0","15,48,UUUULUU,0","16,45,UULUUULLUU,0","12,39,UUUUUUUUUUU,0","11,38,UUUUULLLL,0","17,46,UUUUUUUUU,0","16,42,UUULLUULU,0","21,37,DDDDLLLDDDDDR,0","22,42,DLDLLD,0","23,43,UUUU,0","22,41,UUU,0","7,35,RRDLLDRRRUUULLL,0","6,37,UUULLUUUULD,0","5,35,DLLLU,0","4,35,LUUULU,0","2,34,ULD,0","5,31,DRDL,0","36,28,UUULLLLUU,0","5,30,UUURRRRRUUU,0","4,28,D,0","11,29,DDDLLLL,0","6,29,URDRURDDLLLDRRRRUUURU,0","48,26,LULLLU,0","16,37,DL,0","15,37,UUUU,0","44,23,LLLLU,0","43,22,LLULL,0","14,36,ULURU,0","13,33,UUUURRRUU,0","32,38,UULLLLUU,0","45,27,ULDLUUULLLLUUL,0","18,40,RRU,0","19,38,DL,0","20,38,UUUUU,0","18,38,UUUUUU,0","19,36,D,0","19,35,UUU,0","25,35,DDRRRRRRDLLLLLL,0","25,39,RRRRRDLLLLLLUUU,0","23,38,UUU,0","22,37,UUUU,0","21,36,UUU,0","17,31,DDDDDLUU,0","6,26,RRRUUUU,0","24,36,UU,0","40,20,LLLLL,0","38,21,L,0","37,22,LUL,0","6,25,RRUUU,0","32,35,LLLUU,0","7,24,LUUUU,0","7,23,UUUUUUU,0","32,34,ULDLU,0","5,17,DDDDD,0","6,19,UUUUR,0","4,19,UUUU,0","5,16,UUULL,0","4,14,L,0","3,17,UULU,0","32,32,LU,0","11,26,U,0","13,28,RRULU,0","26,35,DR,0","12,26,UUUUUUUUU,0","11,24,ULU,0","11,22,ULURU,0","25,33,DRRD,0","34,30,LDLULU,0","30,32,UU,0","5,12,RRRRR,0","29,32,U,0","26,33,UURDDRU,0","20,32,RRUURRUUU,1","14,25,UUU,0","29,30,LLLLUUUUUU,1","30,29,LLLLUUU,1","32,29,RRULURULLDDLU,0","36,23,DLLLUUUU,0","16,33,UUURUUU,0","15,26,UUU,0","20,30,DLL,0","19,30,LUUUUUU,1","21,31,UU,1","20,21,DDDDDDDDL,1","19,28,UUUUUUUU,1","34,23,RULUUUUUURR,0","9,18,URRDLDLDLUUUURRRRUUU,0","16,25,DRUUUU,1","18,23,UU,1","30,28,LLUUUUU,1","27,28,UUUUUUUUU,1","26,25,UULU,1","26,22,UUU,1","30,27,LUUUUUULU,1","31,25,DLU,1","39,19,ULDLU,0","22,29,RULLU,1","16,24,UULU,0","14,21,URULU,0","8,15,RRRULLLLLURRRRRUR,0","36,18,DLUURRRRU,0","31,24,UURULU,0","32,20,URU,0","40,16,UUUUUU,0","37,15,DR,0","38,9,DDDDDDR,0","39,14,UUUUU,0","30,24,UU,1","30,21,ULU,0","28,19,UUUUUUUUU,0","22,27,RUUU,1","21,26,RULU,1","22,24,ULURU,1","24,26,UUULUU,1","21,21,UURRRU,1","20,20,U,1","24,22,URU,1","16,21,RU,0","16,20,UULUUUUU,0","18,20,U,0","17,19,URU,0","19,19,UUUUUU,0","14,17,UUUUU,0","37,14,U,0","35,14,DR,0","36,14,UUUUU,0","37,12,UUU,0","14,11,RRRUUU,0","15,12,RRDDRUU,0","31,19,LULU,0","32,18,LUUUU,0","30,17,UUUUUU,0","29,16,UUU,0","34,14,DLDLDR,0","32,15,UUU,0","31,13,UUU,0","29,12,UU,0","33,14,UUUUUURRRR,0","41,6,DLLLL,0","38,8,RR,0","32,11,U,0","20,18,UUU,0","21,17,DRUULUUUU,0","20,14,UUUUUUUU,0","19,12,ULU,0","25,16,DDRR,0","19,10,ULURU,0","26,14,DDDR,0","27,16,UU,0","15,9,DRUU,0","16,7,RRUULURRRRR,0","19,6,URRR,0","23,18,URU,1","23,16,U,0","22,3,LLL,0","18,3,URRRUL,0","27,13,UU,0","25,15,LUUU,0","25,14,UUUU,0","26,13,UUUU,0","27,10,U,0","27,8,LLLU,0","22,15,URU,0","22,13,UUUUURUU,0","19,1,UR,0","26,7,LULULU,0","21,11,UUUURUL,0","40,9,RU,0","23,9,RR,0","28,9,RRRR,0","34,9,RDLDRDLDR,0","23,12,URUL,0","2,13,L,0","17,17,LURRULLUU,0","24,20,LL,1","9,21,L,0","39,25,RRRDLLL,0","15,32,LURUL,0","25,32,LLURR,1","24,33,L,1","1,35,LU,0","13,41,R,0","21,42,LL,0","25,43,URR,0","19,43,R,0","13,13,DDDDDDDDDDDDDDL,0","48,27,LDDLUUU,0"]},"67":{"sig":"1ympgpb","w":58,"h":58,"left":19,"pal":["#E87E26","#FCD43C"],"s":["54,44,ULLLLLLLL,0","53,44,LLLLLLLL,0","51,42,RURD,0","46,41,DRRRR,0","52,40,ULLLLLLLLL,0","50,40,RDL,0","47,37,RRRRD,0","48,40,RDLLULLDDDLLLL,0","43,33,RRDDDDDRRRRR,0","44,44,LLLLLLLLLLL,0","40,43,LLLLLUUUUUL,0","41,40,DDRRR,0","40,45,DLULDL,0","49,33,DLLLDDD,0","37,45,LLLLLLLLL,0","47,35,DRUR,0","36,46,LLDDDDLLLLLDRRRRDDD,0","36,53,UULLDDD,0","32,54,UULL,0","35,52,DDRDL,0","37,53,UUUUUR,0","49,36,RU,0","33,55,RDR,0","38,47,LLDLU,0","44,41,ULDLU,0","48,33,LLU,0","40,42,U,0","28,48,RRRRRDLLLLLDLUU,0","26,49,UUUUUUUUUU,0","39,42,UURUUUULLLUUU,0","36,41,DRURD,0","41,39,RUUUUUUUU,0","41,34,DDDD,0","38,38,LDDRURUULL,0","48,29,DRDLDL,0","50,30,UUUUUULLLL,0","51,28,UURRU,0","49,29,UUUUL,0","54,25,UURRU,0","57,22,ULLDL,0","31,39,DRRRDDD,0","47,31,UULLU,0","34,39,LLULLL,0","33,38,URRRUUU,0","53,24,UUU,0","54,21,ULLLLLL,0","52,19,LLLLL,0","43,32,URDRURULLLLL,0","28,46,RRRRRDLLLLLLUUU,0","40,35,UUURULLL,0","48,28,UULLLLUU,0","51,25,RUUUULLLLLUL,0","51,24,UL,0","51,22,LLDL,0","48,22,LDL,0","47,25,LLUUL,0","46,28,RULLLLLLL,0","29,43,URDRURDDLLLLUU,0","49,18,LLLDLL,0","27,43,UURU,0","27,40,UU,0","33,43,UULLLUULLU,0","44,29,ULDL,0","42,28,LLLLUUUU,0","39,27,UUUUUUUUUU,0","41,29,LL,0","40,30,LL,0","38,33,DDRUUUL,0","35,36,L,0","25,48,ULDLUL,0","24,49,LLLLLD,0","22,50,LLDLLLLL,0","22,48,LLUU,0","22,45,DLD,0","18,52,LLL,0","16,53,LL,0","14,54,LUUU,0","14,46,DDDDDD,0","13,50,UUUUUUUU,0","25,46,LLUU,0","46,17,LLLLLUU,0","25,45,LURU,0","32,37,LU,1","45,18,LLLDDDLLUUU,0","33,33,DDDLUUUURRUUL,1","33,31,LLLLLLLLL,1","40,17,ULU,0","15,50,RULU,0","34,33,DDRUUUU,1","36,33,URULU,1","37,30,UUUUULLLLLL,1","18,50,LUU,0","16,47,D,0","18,49,UULUUUU,0","19,48,UULUUUULLLU,0","40,15,UUUUULLLLL,0","30,37,LLLUUUULL,1","24,43,URUUULLLL,0","29,35,URUURDDDLDLLUUUULLLL,1","22,44,LDLU,0","19,45,UUUULLLUUULLLUUUUU,0","36,29,LLLLL,1","32,30,LLLLLL,1","36,28,ULDL,1","36,26,LLLLLLLLL,1","34,27,LLLLDDL,1","21,40,DDRUURRDLDDLLLUUULLUUULLLLUU,0","15,47,URULLUUUUURULL,0","13,41,ULLU,0","12,39,ULURU,0","26,38,LLLLLUUUU,0","22,34,DRRRRDDLULDLULD,0","26,34,LLLUUU,1","38,23,UL,0","10,39,UUURUUU,0","12,35,UUUUUU,0","37,24,UL,0","36,24,LUL,1","34,24,LLLL,1","30,25,LLLLLL,1","9,39,LUU,0","9,38,UUUU,0","5,37,DRRUURUUURRDD,0","6,33,DDDD,0","5,36,UUUU,0","2,35,DRDRU,0","3,35,RUUU,0","4,31,RRRRRU,0","1,36,LURURRU,0","5,30,RRRU,0","6,29,RUU,0","11,28,DDDDLLLLL,0","10,31,UULU,0","10,28,UUUUUUU,0","8,28,UURU,0","38,21,UUUULL,0","20,39,LUUU,0","20,38,UUU,0","37,21,UL,0","42,16,UUUU,0","43,16,RUUUU,0","43,15,UUUURUUU,0","41,14,UU,0","36,22,ULLUULLU,0","35,20,UULLU,0","41,8,URDDLDDRURUUURUUU,0","44,3,LDDDLL,0","38,8,RUUURRRUL,0","35,9,RRRRRUUU,0","35,22,LLDLLUUU,1","22,33,LURU,1","25,30,LLLUUU,1","28,29,LLLLLU,1","15,36,UUUUU,0","14,34,UUUU,0","13,32,UU,0","18,36,LLU,0","33,16,RRRRR,0","19,35,LLUULU,0","30,22,D,1","33,15,RRRRR,0","38,7,UL,0","20,33,DLLUUURUUUUULLLLUUUUU,0","39,14,UUULL,0","24,28,RRRRULLLLLU,1","29,24,LU,1","29,23,U,1","37,14,R,0","21,31,U,1","38,13,ULLLLLL,0","36,11,LL,0","37,13,LL,0","34,8,RRRU,0","34,14,RR,0","36,7,L,0","34,13,LLLL,0","33,14,L,0","33,8,DDDL,0","19,33,URUUURUUUU,0","20,28,UUU,1","22,26,UUUU,1","23,25,UUU,1","14,28,DL,0","27,24,UUU,1","28,22,UULL,1","29,20,DRU,1","11,27,UUUU,0","32,17,UULLLU,0","30,18,RDL,0","26,21,DDDLU,1","13,27,DL,0","12,27,UUUUULUUULLLL,0","10,20,LDL,0","8,20,LLUU,0","5,18,UUUU,0","24,21,DDD,1","4,16,UU,0","16,27,DDRUURDDDLLLUUULUU,0","23,10,RRRDDDDRRDDRRRDL,0","13,26,UU,0","14,24,UU,0","13,23,UU,0","14,21,UU,0","12,21,UUUU,0","13,20,UUUUU,0","9,24,LURUL,0","7,18,RRUU,0","6,17,UUU,0","19,24,DLU,0","31,12,UURULL,0","31,8,LLLL,0","30,7,LLUL,0","27,7,LLLUU,0","7,17,RUUU,0","7,16,U,0","7,14,ULLL,0","21,24,UU,1","23,21,LU,0","29,19,LURULLLLLDDDLUUULLLUUUUULL,0","16,25,RUU,0","16,24,UUU,0","27,5,LDLUU,0","25,3,LLLL,0","24,2,LLLU,0","24,4,LLL,0","10,18,RUUU,0","10,17,UUU,0","12,16,UU,0","9,15,U,0","29,11,LDDRURUULULLLL,0","26,8,LL,0","24,9,LL,0","20,24,UUUUULLLUUUUU,0","17,22,URDDRUUULLLUULLUUUU,0","23,5,LL,0","23,6,LLL,0","23,7,DL,0","22,7,LL,0","15,17,RU,0","15,16,UU,0","16,15,U,0","21,16,UUUURDDDDRUUUURDDDDRRRULLUUUULL,0","21,8,L,0","21,10,UL,0","18,8,DDRUUUU,0","22,10,DL,0","21,0,RDR,0","19,5,RUU,0","34,10,U,0","28,10,L,0","27,13,UU,0","3,14,U,0","16,13,LLLLLLLL,0","31,14,L,0","35,17,L,0","21,21,UURULL,0","25,19,RRULL,0","36,18,RDL,0","41,18,DD,0","15,20,U,0","40,23,URRRRRRULULLU,0","25,22,UU,1","33,21,LU,1","7,22,U,0","43,21,R,0","41,26,RRULLLURRRULL,0","26,26,LL,1","29,28,U,1","33,28,LL,1","17,32,UL,0","29,33,U,1","7,33,DD,0","44,38,LURULURUL,0","17,40,UU,0","36,40,UU,0","29,40,D,0","15,43,RDL,0","35,49,RDL,0","36,56,DL,0","38,51,UURUU,0","18,18,RULURULURULLUURRRU,0"]},"68":{"sig":"1sh7t86","w":67,"h":67,"left":30,"pal":["#F2BE22","#FCD43C"],"s":["53,58,DLLUUUU,0","50,57,DLULUR,0","50,56,UUUULLL,0","52,58,URULU,0","53,55,UULDLUUUUURRUU,0","45,53,RRRRDDL,0","41,52,RRRRRURRRR,0","48,54,LLLLL,0","44,53,LLLLLLUU,0","47,57,LURULLLLLLLLLLLL,0","39,56,LDLULDL,0","42,54,LLLLLLLLL,0","35,56,LLLLLDDDLLLUUUU,0","44,42,RRDDDDDDRRRRRR,0","50,50,ULDL,0","42,45,DDDDRRRRRR,0","47,50,LLLLLLLLLLLL,0","34,55,LLLUU,0","52,47,LURRURU,0","32,54,U,0","50,47,ULDLULU,0","47,2,DDDDDLL,0","44,5,RDRU,0","44,4,LDDDDDL,0","42,5,DDDLLLLDDLLLLLUULLLL,0","41,7,ULDL,0","45,4,RUL,0","45,8,LUU,0","41,13,RRDLLLUURRRRRRUUUUR,0","39,9,DRURDRRRURDDLLLLLLLL,0","52,16,LLLLUUUUUU,0","49,12,DDD,0","53,16,RDDDLL,0","54,23,RRRUUUUUULL,0","59,21,RUUUULLDD,0","61,20,UURRDLDDLD,0","59,18,DDLDDDDLLL,0","60,22,LDDDDLL,0","58,25,LLLDDDD,0","56,26,DDDRUURD,0","60,24,U,0","47,22,RRRRRRRRRUUUUL,0","47,21,RRRRRRRRUU,0","32,7,LULDL,0","30,5,LDLDLULD,0","53,17,DLULDL,0","54,20,LLLLLL,0","50,17,LDLUL,0","47,16,LLLLL,0","51,19,LLLLDLLL,0","47,18,LLLL,0","46,19,LLLDL,0","46,17,LL,0","66,40,LULUL,0","43,17,LDDL,0","63,37,LLUULLUUL,0","65,41,LLLLLLLLLLL,0","61,42,LLLLLDDLUULLUURRR,0","54,43,LLLLLLUUULLLLL,0","57,44,URR,0","61,39,URDRDLLLUUULL,0","56,36,RURDRR,0","46,34,RRRRRRRRRRRR,0","56,35,LLLLLL,0","59,40,ULDLUL,0","59,38,LLLLLLLLL,0","57,37,LLLLLL,0","58,32,LLLLLL,0","57,33,LLLLLLLLLLLL,0","55,36,LLLLLLULLLL,0","53,44,LLLLLLUUULLLL,0","55,39,LLLLL,0","29,4,LDLUUL,0","50,37,LDL,0","34,60,UUULLLDRDDLLLL,0","33,61,UUU,0","45,15,UULDDLLLLL,0","24,1,DRR,0","53,23,LL,0","51,25,RURDRU,0","51,24,LUL,0","35,58,RRDLLDDLDL,0","44,47,URDDLLUUURRUULLLLL,0","43,42,LUL,0","44,44,LLL,0","40,42,R,0","49,41,DRURDRUULLLULL,0","30,64,RDRURUL,0","54,26,LL,0","39,12,DDL,0","51,28,RURDRU,0","26,57,UUUUULLLLLLU,0","36,46,DDDRUUURDDDRUUURDDDRUUUULLLLLLL,0","40,44,LL,0","38,12,DLLLLLLLLLLLL,0","33,12,RRRR,0","36,11,LLLLLDLLLL,0","33,46,RRDLLDDDDRRRRDD,0","46,21,LDRDL,0","46,28,URDRUURDDRURULULULULDDDLLLL,0","44,27,RDDRRRRRRRRR,0","25,55,UULLLL,0","57,30,DLLLLLLLLL,0","56,30,LLLLLLLLL,0","51,32,LLLLLL,0","47,31,LL,0","41,16,DDLLLLLL,0","46,30,L,0","24,54,LLLLULLLD,0","29,10,RRRU,0","31,9,LLLUL,0","30,11,L,0","40,16,DL,0","39,16,LULULDL,0","35,14,LDLULDL,0","38,17,LULDL,0","35,16,LDLUL,0","31,14,LDLUL,0","44,21,LL,0","25,3,L,0","33,53,RRRULLLLUUULLLLLLUUUUUULL,0","24,5,RRU,0","24,4,R,0","41,23,RURDRU,0","44,24,RDRU,0","44,25,LL,0","43,24,LL,0","47,38,LLL,0","46,39,LLL,0","41,20,DDL,0","40,19,LLLLLLLLLLL,0","34,18,LLLL,0","32,17,LLLLL,0","31,16,LLLULDL,0","27,14,LDL,0","29,18,LLLLLLUULLLL,0","48,37,UL,0","47,37,LL,0","46,36,L,0","26,17,LLUUUUULLL,0","39,21,RU,0","39,20,LLL,0","24,9,RDDDDD,0","21,10,DRUUURRRRDDDD,0","28,55,DDDRUUUUUUUULLLL,0","25,6,DLL,0","24,6,L,0","43,38,LLLLL,1","41,40,RULLLLLLUUUUL,1","39,22,LULLLULLLL,0","40,41,ULLLL,1","27,52,DDRUUULLLLLUUULLL,0","24,50,UUULLUULLL,0","24,44,RDDDDD,0","20,12,DDDLLLLLLLLL,0","40,32,RRRRUULLLUUUUU,1","43,31,LLLLLLLLLLLLL,1","39,42,UL,1","39,43,LULL,0","37,41,LLLUUUUUULLLLL,1","19,14,LLLLLL,0","37,22,LLLL,1","34,21,LLLLUL,0","33,45,LDDDLLLLLUUUUUUL,0","40,23,DDDDDDDL,0","39,23,LLLLLLDDDLL,1","44,37,UUUULLLLLLULLL,0","34,24,RDLDDDDRUUURUURDDRUURDDDLLLDDDLLLLLLUUUULLLLL,1","37,38,UUURDDRUURDDRUURDDRUUULLLLLLL,1","37,33,L,1","32,22,L,1","35,42,LLUUUUULLL,1","33,36,LLLLDL,1","37,43,LLLLLLLUUUUUL,1","12,14,LLLLLLD,0","19,55,ULDLLLLL,0","22,51,LURUL,0","32,23,DDLLL,1","28,19,DDRDLL,0","31,24,ULDL,1","29,23,LDDLL,1","27,19,DDLLLL,0","19,52,UL,0","18,52,LUL,0","26,19,DLLLLLL,0","25,19,LLLLLUUL,0","20,50,ULLLLLLL,0","19,50,LLLL,0","16,54,LLLL,0","23,46,RULUULLLL,0","22,44,LLLL,0","37,44,LLLLLLLLULURUL,0","29,40,ULL,1","28,38,LULDL,1","28,40,LLUL,1","34,33,RD,1","34,34,LLLLLLLLL,1","34,32,LDL,1","32,32,LLLLLL,1","31,33,LLLLLL,1","16,53,ULLL,0","15,53,LLL,0","15,51,LLL,0","21,47,UL,0","20,47,L,0","19,48,LULDL,0","19,46,LLLLL,0","18,45,LLLLL,0","16,47,LLL,0","15,48,LL,0","14,50,L,0","26,22,LL,0","26,24,RULLDDLLLLL,0","27,41,LLDL,1","25,40,LDL,0","23,42,LUL,0","21,42,LLLLDDLLL,0","13,44,UUUUL,0","18,16,DLUL,0","23,22,DRDLLUUULL,0","29,27,DDDDLLL,1","19,18,DLUL,0","28,27,LDRDL,1","28,30,LLUL,1","28,36,ULLLLL,1","27,36,LL,1","25,37,LUL,1","24,38,DLLLLL,1","7,16,U,0","26,27,DLL,1","25,27,L,1","24,26,LLLLLLL,0","21,22,LLLLLUUUUUL,0","8,15,RRDDDD,0","21,23,DLLLLLLLL,0","20,23,LLLL,0","19,25,LLLLL,0","9,23,UUUUUUUL,0","8,17,LDRDD,0","23,27,DL,0","22,27,LLLLLL,0","16,26,LLLL,0","13,25,LUL,0","21,37,UUUURRRDLLDDDRDLLLUUUULLL,0","15,16,LDLDDDDDRUUUURDDDDDLLLLLDDRDDDDLLDDDDD,0","14,43,UUURDDDRUUUULL,0","19,38,UUULLLLL,0","23,40,LLLDLLLUURUULLLLL,0","18,36,LLLLL,0","17,38,LLLLLL,0","13,39,LLDL,0","12,41,DLUL,0","24,29,LDDRURDDLLLLLLLDLLLLLLDDDLLL,1","12,37,LLDDLL,0","9,41,UL,0","7,40,UL,0","5,39,UULL,0","11,35,ULDLLDDDLLUUUUUULDDL,0","23,3,DD,0","22,6,D,0","37,8,DLLL,0","23,9,DRDL,0","27,9,DRDL,0","23,15,LLURRULL,0","13,16,LL,0","11,17,RDLDRDLLDRRDL,0","21,17,RDL,0","17,21,RRULLU,0","42,26,DRDLDRR,1","22,30,ULULLLLLLULLL,0","33,29,LLURRULL,1","22,31,LULULLLLLLULL,0","38,30,LURRULL,1","20,31,LULLLLLLUL,0","7,30,RDLL,0","18,31,LLLLLLULL,0","17,32,LLLLLLUL,0","8,34,LURUL,0","11,33,L,0","20,33,L,0","3,34,DRRDLL,0","16,34,LLL,0","7,35,DD,0","35,36,DDDD,1","9,37,D,0","32,42,LURULURUL,1","19,40,L,0","31,47,LLLURRRULLLU,0","13,46,LU,0","52,45,LLLL,0","12,47,DDD,0","34,50,URUL,0","31,52,LURUL,0","53,52,LURUL,0","12,52,LU,0","39,51,RRRRRR,0","40,52,L,0","30,55,UU,0","45,56,LL,0","29,62,U,0","2,37,ULL,0","48,7,DDLDDDDLDRDL,0","31,63,LUURDRU,0","15,56,LLLULUU,0"]},"69":{"sig":"nzusdm","w":65,"h":63,"left":30,"pal":["#2D9C4A","#FCD43C"],"s":["6,49,RRUUUUUURR,0","9,49,UUUURR,0","9,44,RRUU,0","10,46,RRRRRUUU,0","7,46,DLDR,0","8,42,RRUUUU,0","10,49,UURR,0","12,49,LURRR,0","13,47,RRDR,0","13,49,RRRRRDRRRRRRUUURRRRDDDDRRRUUU,0","11,41,UUUUULLLUUUUUULLUULLLDDDDLUU,0","12,45,RULU,0","14,45,UUUURR,0","13,43,UUUUU,0","17,42,DLUL,0","12,42,UU,0","12,39,UUUUUUU,0","2,29,LD,0","20,53,LUUR,0","24,52,LLLL,0","21,51,RRRRDDDR,0","21,53,RRRDDDD,0","16,47,UUURRRR,0","5,27,RRRR,0","19,54,RRRRD,0","20,55,RRDD,0","20,57,URDDR,0","23,56,DD,0","21,59,RRRURR,0","23,60,LLDR,0","18,45,LDDD,0","19,49,RRRRUUUU,0","6,26,RRRR,0","30,55,LLLLLDD,0","26,56,DRUR,0","9,35,RRUU,0","21,46,DDLLLURUU,0","22,48,UUU,0","27,54,RR,0","8,25,RRRR,0","14,40,UUULU,0","26,53,RRRRRRRR,0","30,54,RRRRRRR,0","35,55,LL,0","34,56,RDR,0","36,58,RRRR,0","40,60,LUL,0","40,59,RRUUUU,0","41,58,UUUU,0","41,61,U,0","18,43,RRRRRR,0","15,40,UUUU,0","14,36,UUUUUU,0","13,35,UUUU,0","9,24,RRRRRUUUU,0","5,33,UUUUL,0","4,32,UU,0","25,48,DDRUURDDDLDRRRRR,0","18,42,RRUUURRRULLLLLUUUU,0","20,47,UURURR,0","17,41,RULLU,0","13,29,LLLDDDDDL,0","9,33,UUUULLURRR,0","10,27,RRRRRRU,0","11,28,RRR,0","14,29,RRRR,0","11,26,RRURRRR,0","15,28,RRRRR,0","43,56,UUUUU,0","42,54,UUULLLLDDLLLUUUUUU,0","24,46,RU,0","24,45,URRRR,0","16,38,UUULUUUURRRRUUR,0","29,49,DR,0","21,42,UR,0","21,40,RRR,0","22,42,RUR,0","30,49,UUUUUUR,0","24,42,RRR,0","29,43,DDLLLDRRRDD,0","25,43,RRRUR,0","32,52,RULU,0","34,50,DD,0","33,49,D,0","34,49,UUUUUU,0","32,49,UUUU,0","33,48,UUUUU,0","19,41,UULLUUUUULUURRRR,0","17,33,RRR,0","44,54,UUU,0","19,37,RRR,0","19,36,R,0","19,35,URR,0","20,35,R,0","31,47,UUURU,0","25,40,DR,0","45,51,UUUU,0","36,52,RU,0","36,51,URU,0","36,49,UUUUU,0","35,46,UUUURR,0","36,43,RDR,0","24,39,UUUUUR,1","23,37,UUUU,1","21,36,RUUULUU,0","25,39,UR,1","26,39,DRRRR,1","27,41,RRRRR,1","30,42,RRRUUU,1","34,42,URU,1","34,40,UUUU,1","27,39,RULU,1","25,35,DDRUUURR,1","38,50,RRRRRUU,0","44,50,UUUU,0","37,48,UUURR,0","10,21,RDLDRRUU,0","13,23,UUULLL,0","9,20,UUU,0","8,17,UUUU,0","7,13,URRRRRRDDDDRR,0","29,39,U,1","21,27,LLLLU,0","30,35,DDDD,1","39,48,RDLLUUURRRU,0","40,45,UURRUU,0","39,44,ULU,0","41,44,RRR,0","22,32,UUUU,1","27,36,URDDRUUURR,1","23,32,UUUUULUR,1","24,33,UUUU,1","13,19,LLL,0","15,24,UR,0","16,24,RUR,0","18,26,RRRUUUU,0","32,39,DLUUUUUR,1","10,18,UR,0","15,18,LLLL,0","14,19,RRRRR,0","25,33,UUUU,1","26,33,UUUUUU,1","27,33,UUURRRRRRUUURRRRRRUUUUR,1","18,24,DRRU,0","9,16,UUURDDDRUUURDDDDRRRRRRR,0","19,24,URU,0","18,18,LL,0","26,19,DDLLLUUULLLL,0","39,47,RRDDRUURUURR,0","45,46,RUR,0","40,41,LLLLUR,0","35,39,UR,1","36,39,RUR,1","21,20,DLLLLLLURRRRRURRDDDRRR,0","28,33,UURRRR,1","31,33,LLURRRDDRR,1","32,38,RULURURR,1","39,42,RRUUURRR,0","42,40,RRRR,0","27,29,U,1","35,37,URRRRRR,1","36,37,RRR,1","46,50,UURR,0","46,47,RUR,0","48,47,RU,0","47,50,URRR,0","48,50,RRRUU,0","49,48,RUUR,0","51,47,RD,0","28,25,DDDD,1","27,27,UUU,1","18,15,LLLL,0","16,16,RRRRRR,0","20,17,RRRRR,0","45,44,RRR,0","48,45,RU,0","29,29,RRRUUUU,1","43,43,UR,0","44,43,RRRU,0","43,41,RR,0","33,33,UURRRRR,1","40,40,LLURRUUR,0","41,38,RRRR,0","17,14,LLL,0","45,39,RRRR,0","34,33,UR,1","36,35,RR,1","29,28,RRUUU,1","23,23,LDDRURURDDLDDDRUURUUUUR,0","14,13,URR,0","15,13,RRRR,0","17,12,RRRR,0","18,14,RRRR,0","19,15,RRRRDRRUUUU,0","24,15,ULU,0","19,11,RRR,0","24,13,ULU,0","35,34,URRRRR,1","36,34,RRRR,1","39,35,RRR,1","36,32,RR,1","29,27,RUU,1","29,26,UUUUU,1","28,24,UUU,1","52,49,DRRR,0","56,50,RU,0","53,48,DRRR,0","55,47,LDRRUUU,0","53,47,UULLLUUURRRR,0","51,44,URDRURDDDRUUUU,0","45,42,RURR,0","47,40,RRR,0","34,30,RRRR,1","43,36,DLU,1","34,29,UR,1","35,29,RR,1","36,28,RRRR,1","38,29,R,1","25,19,DLUUR,0","48,42,DRUURR,0","33,26,UUUUU,1","30,24,RRUU,1","39,32,R,1","30,23,RUU,1","32,21,U,1","20,10,RRRR,0","24,11,RU,0","30,22,UU,1","41,34,RUU,1","41,33,UUU,1","21,9,LURRDR,0","21,7,URRR,0","22,5,UURRU,0","26,7,LLLL,0","25,5,LLU,0","26,4,LL,0","25,2,DR,0","23,2,UR,0","28,8,LLLLL,0","24,9,RRDDDDDDRRRUUUUURRR,0","25,6,RRRR,0","27,7,RRR,0","29,5,LLL,0","28,4,L,0","46,38,RRRR,0","50,39,RRR,0","51,40,RR,0","52,41,RRUU,0","44,37,UULUR,0","38,26,LLLLUUUU,1","26,18,UURRRRRRUURRRRRRDDDDR,0","45,37,U,0","39,30,DRUURRR,1","45,35,UR,0","46,37,UR,0","47,37,RRRRDRRRRUUUUUULLLLLLUUUUU,0","56,37,UUR,0","59,35,UUUR,0","46,35,RU,0","27,11,DDDRUUUULURRRR,0","29,8,RRRDRRRR,0","36,8,LLL,0","34,7,RRURRRDDDDRRDDDRRRR,0","39,5,LL,0","42,4,LLLL,0","40,3,RR,0","42,2,L,0","60,33,DRUU,0","41,28,RULLUR,1","52,37,RRULLLLLLUUUU,0","34,21,RRR,1","33,20,R,1","36,23,DRURDDLLLUUURR,1","42,31,URDDDRRRRUUUU,1","48,31,UUU,0","27,21,URUR,1","30,19,RRR,0","58,34,UU,0","32,17,LLLLLDRRRRRRUUURRRRDDDDRRRRR,0","34,19,URUURDDDLDRRR,0","56,34,RU,0","56,33,UU,0","57,32,UUUU,0","41,25,LU,1","61,31,LLLU,0","46,32,LLUUUULUURRRR,0","40,21,LLDRR,0","39,20,R,0","41,24,UUUURRRRRDDDDRRRUUUUU,0","50,29,DD,0","41,8,LUUU,0","40,9,RRDDDRRUUUUUU,0","43,11,UUUU,0","37,8,URDDDDRRDDDRR,0","42,22,URDRURDDLLLDDRR,0","56,30,UU,0","43,24,RRDRRR,0","41,5,DDRUURUUU,0","51,29,DDR,0","46,27,LDDDDRUUURURURRRRR,0","49,25,R,0","55,31,UU,0","53,31,RU,0","44,16,LLLLLUUUULLUUU,0","39,17,R,0","40,18,R,0","40,15,R,0","42,15,R,0","41,17,R,0","42,18,RR,0","43,17,RR,0","43,14,RR,0","44,15,RR,0","46,14,RRRR,0","45,16,R,0","47,13,RRRR,0","52,30,RURU,0","55,28,U,0","56,26,DR,0","55,26,U,0","52,29,URURU,0","51,25,RRRUUUUUUR,0","43,19,RRUR,0","46,17,R,0","50,24,RRRUUUUU,0","50,23,RRU,0","47,20,DRUULURR,0","51,20,LDDRURU,0","48,17,R,0","50,16,LLLU,0","48,15,RRRR,0","55,23,UUURUU,0","51,14,RRRR,0","52,13,RRRR,0","51,17,LDRDR,0","51,16,R,0","53,17,LDRRR,0","57,14,DDDLUUU,0","58,15,U,0","42,1,R,0","45,8,DDDDRD,0","33,10,RRRDLLLLLLDRR,0","20,13,RRU,0","33,12,RRRDRR,0","30,13,RRRRR,0","57,13,R,0","31,14,LDR,0","54,15,RDLLU,0","34,17,U,0","54,17,R,0","15,22,RRRR,0","48,23,LUR,0","14,26,R,0","50,27,RR,0","50,28,R,0","21,30,U,1","13,30,LL,0","15,30,RRR,0","20,31,U,0","5,34,RRULURUL,0","11,32,UR,0","49,33,RRRRRDLLLLLDR,0","6,35,R,0","51,35,RRR,0","57,36,RU,0","9,37,R,0","9,39,DD,0","42,46,U,0","41,53,LLURR,0","38,54,RRDLLLLDRRRRD,0","37,57,RR,0","63,32,DLUU,0","62,30,LLLULUU,0"]},"70":{"sig":"c1rz0v","w":69,"h":70,"left":29,"pal":["#3A7BD5","#FCD43C"],"s":["61,12,LLDDDDDDLLLL,0","58,12,DDDLL,0","57,12,DDLLLLL,0","56,13,LLLLLDDD,0","58,16,DLLLLDDDDDLL,0","60,16,UUU,0","56,12,LLL,0","58,20,UL,0","59,20,U,0","56,19,LDDDRRDDDDDLLLLLDDDDRR,0","52,64,UULL,0","50,60,DRURD,0","57,20,LDRRDDDDDD,0","57,16,LLLLDDDLLLLLDDDLLLUU,0","55,15,LLLDDDLLLLL,0","51,50,LLLDDDRRRRRDDDLDDD,0","49,62,LUUUUUULL,0","51,17,LLLLLLLL,0","42,16,RRRRRRRRUU,0","50,13,LDDLU,0","48,13,UULLLL,0","43,11,URRRRUULL,0","47,12,LLLLLUUUUU,0","50,63,R,0","46,9,LLUURRUULL,0","44,4,RUULL,0","42,3,DRUR,0","43,5,LLLLDDDLL,0","40,4,R,0","38,6,DLLD,0","49,61,UUUUUULLLL,0","51,54,RDLDDDDLUUUUUL,0","48,54,LLLUUUUUL,0","40,7,URRRRR,0","40,10,RULURU,0","47,13,LLLLLLLL,0","46,15,RU,0","46,14,LLLL,0","45,15,LLL,0","44,57,RRRDD,0","56,23,DLUL,0","45,56,LULD,0","47,60,DLUL,0","59,25,RDDDDDDDD,0","59,34,UUUUUUUU,0","46,59,ULLLLLLLLL,0","45,59,LLLLLDLLL,0","43,57,LLLLLLL,0","39,61,LDL,0","32,61,RRRRR,0","39,59,LLLLLLLLL,0","34,63,RRRR,0","34,68,LUULLUURRRRRR,0","36,60,LLLLL,0","32,62,LUL,0","36,58,LLL,0","35,66,DLUULL,0","64,27,LLULD,0","64,28,RDDDDRUU,0","64,29,DLULD,0","63,28,LLDDDDD,0","66,29,RD,0","65,33,LDLDL,0","63,33,URULLDDD,0","62,36,LLLLLLL,0","61,37,LDLUL,0","56,25,DLLLLLLLLL,0","55,25,L,0","54,24,LLLLLLULL,0","53,25,LLLL,0","48,25,LLLLLL,0","47,24,LLLUULL,0","53,52,LLLLURRR,0","40,12,RU,0","40,11,LDLUL,0","39,9,DLLLLL,0","52,50,RDRRRUUUULLL,0","38,9,LLLUL,0","34,9,LLUUULLLDDLLLDDDDD,0","49,48,RRRRRRDDL,0","31,5,LLLLUU,0","57,50,RR,0","55,42,LDRRRDDDDDDRR,0","59,46,DLDR,0","56,42,RRDDDD,0","27,2,LULD,0","62,43,LLLDDRDDD,0","60,44,RRDLD,0","64,46,DLLLD,0","62,50,LLURRRR,0","62,48,RR,0","63,45,DL,0","55,41,LLDDDRRRDD,0","24,2,DD,0","49,45,RRRRRRD,0","54,46,LLLLL,0","52,47,LLLLLLLL,0","47,48,RDRRRRRR,0","59,42,R,0","57,29,URDDLLDDDLLLL,0","39,14,RDRU,0","46,18,LL,0","28,61,UUUUUULLLLLLDDDD,0","60,34,RDL,0","47,49,DDDDLUUUUULL,0","59,35,LLLLLL,0","46,21,RULUL,0","44,54,LLLLLL,0","53,34,RRRRUUURDDD,0","60,39,DLDR,0","56,39,RRR,0","53,38,RRRRR,0","57,37,LLLULLLL,0","53,37,LLLLL,0","43,18,LLLL,0","42,17,L,0","41,16,LLLLLL,0","40,17,LLDL,0","37,17,LLLLL,0","39,15,LLLL,0","35,14,RRRULLLU,0","43,52,RD,0","43,53,LLLLLLLLL,0","44,19,LDRDL,0","58,41,UL,0","57,41,LUL,0","54,39,R,0","41,56,RULLLLLULLL,0","54,40,LUL,0","52,38,LLDDDDDDLLLLLL,0","54,29,RRULLLDDRRDDLLL,0","51,27,LLLLL,0","46,26,LLL,0","37,12,LULLDDDDDLLL,0","27,60,UUUULLLDD,0","42,19,LL,0","44,51,ULLLLL,0","40,51,RDRUR,0","38,51,RDR,0","38,52,LL,0","48,28,RRR,0","45,45,RRRD,0","47,46,L,0","45,46,LLL,0","44,45,LUL,0","51,29,DDDDLLLL,0","42,45,L,0","24,5,RUURDD,0","31,11,RRULLUUULDDDDDRRRDDDLLL,0","28,6,DLUL,0","26,7,LL,0","25,6,L,0","42,20,DLL,0","41,20,LL,0","39,19,LLDDLLLLL,0","38,20,DDLLL,0","50,29,DDDLLLLLL,0","41,44,LDLDDDRUURDDRURDDL,0","27,15,RRUUUUUULDDDLUUU,0","40,56,LLLLULLLUUUUURRRRRUUUUUUL,0","30,54,RRDDRRRDLL,0","23,59,UUU,0","39,23,RRRRD,0","42,24,L,0","23,60,LLLLL,0","47,28,L,0","49,29,DDLLLLL,0","49,43,LLLLL,0","49,42,LLLLLLLL,0","43,43,LLLLLLL,0","36,18,LLLLLLLL,0","31,17,L,0","30,16,LLLLLDDLLLLL,0","48,29,DLLL,0","47,29,LLUULL,0","52,34,DLLLDLLL,0","48,34,RRR,0","48,35,LLLL,0","47,34,LUL,0","45,34,LLDDDL,0","44,33,LL,0","49,41,UUULLL,0","25,8,DDLLL,0","48,41,LLLLL,0","20,61,LLLL,0","41,25,LLLLLL,0","40,24,LLLL,0","38,23,LLLLL,0","34,22,LL,0","35,24,LL,0","36,19,DLLLLL,0","35,19,LLLLL,0","48,39,DL,0","47,39,LDL,0","43,29,RU,0","43,28,LDL,0","44,30,LLL,0","42,26,DLLL,0","41,26,LLLLLL,0","41,28,LL,0","31,58,RULLDLUUUULLLLL,0","23,5,DDDRDL,0","17,62,LLUUUU,0","36,45,RDDDD,0","36,44,LLLLLLL,0","25,11,L,0","32,53,ULDL,0","27,14,RUL,0","35,48,RD,0","35,49,LL,0","45,39,UUULDDDDL,0","23,11,L,0","25,12,LLLLL,0","25,13,LLLL,0","30,46,RRRRRRD,0","35,47,LDL,0","35,45,LLLLLL,0","33,47,LDL,0","31,47,LLULLL,0","42,31,RDL,0","26,14,DLLL,0","25,14,LL,0","26,58,ULD,0","41,38,RRD,0","29,53,LLLLL,0","32,23,DL,0","30,52,L,0","32,51,LLLLLLLL,0","28,52,LLLLL,0","42,41,UULL,0","34,25,LLLLL,0","30,20,LLL,0","29,19,LLLLL,0","40,42,LLLLLDL,0","41,40,DLLL,0","32,50,ULLL,0","31,50,LLL,0","30,48,LLLLLL,0","31,21,LLLLLUL,0","28,49,LDL,0","28,47,LL,0","26,49,LLLLLLDDLLLL,0","40,40,L,0","40,29,LL,0","31,22,DLLLLLL,0","30,22,LLLLL,0","30,24,LLLL,0","25,21,LLLLLL,0","24,20,LLLL,0","38,28,LLLLLLL,1","23,19,LLLLL,0","19,20,LLUUULLLLDDD,0","41,31,DDDDDLL,1","41,37,LLLLL,1","40,38,LLLL,1","38,27,LLLLLLL,0","39,39,LDL,1","34,26,LLLLL,0","37,41,LUL,1","37,39,LL,1","35,41,LLLLUULL,1","34,42,LLLLL,0","33,43,LLLLLDDLL,0","23,17,RULLL,0","22,14,DLL,0","21,14,LLLLLL,0","40,30,LLLUL,1","20,13,LLLL,0","19,12,LLLL,0","15,13,LL,0","40,31,LLLL,1","36,30,LUL,1","40,32,LL,1","16,59,DRURRRRUULLLL,0","40,33,DDLLLLL,1","38,36,LLLDDLL,1","39,34,UL,1","38,34,LUL,1","36,34,LLLLL,1","37,32,LLDLLLL,1","35,31,LLL,1","34,30,LUL,1","34,32,LLLLLL,1","32,30,LLLL,1","31,31,LLLL,1","31,29,L,1","21,56,LLLL,0","23,54,ULL,0","22,54,LLLLL,0","21,55,LLLL,0","25,50,LLDLDLLLLDL,0","17,52,LDL,0","24,22,DLUL,0","22,17,LLUL,0","19,17,DLUULL,0","19,15,LLLL,0","15,16,LLLLLDDDD,0","28,25,DDDDLLL,0","27,30,L,0","27,25,L,0","27,26,DDLLLLLUULLLDDDDDLLLL,0","25,24,DL,0","24,46,RD,0","24,47,L,0","23,48,LLLLL,0","24,24,L,0","14,12,LLLL,0","14,11,LLLLLD,0","20,58,LLLLUUUULLUUUULLUUUUUL,0","23,27,RRRULLLUL,0","34,35,DDLLL,1","32,40,RRULLULL,1","27,44,LLLL,0","10,15,RRRRU,0","13,14,LLL,0","12,13,LLLD,0","30,40,DLLL,1","28,42,L,0","27,43,L,0","19,22,RRDRDLDLUULDD,0","16,18,DDDDDLLLLLLDDDD,0","11,50,UULL,0","29,40,LLLLL,0","10,49,LLLUUUU,0","33,35,DLLLLL,1","32,35,LLUULL,1","30,37,LLL,1","29,38,L,1","28,39,LLLL,0","27,38,LLLLL,0","8,48,UUUU,0","26,42,UL,0","25,45,LLDLDLLUUUURRRRRULLLLUURRULLL,0","24,29,LLLUULDDDDDLLLLLL,0","17,23,UURDDDDDDLLLLDDLLDDDDLL,0","29,34,DLL,1","28,34,L,1","15,19,ULDDDLL,0","15,20,DDLLL,0","27,36,LDL,1","21,30,DDRRULURRDDDLLLLDDDDLLLLLL,0","19,42,RUL,0","20,40,L,0","11,24,DRURDRURDRURDDLLLLLLDDDLLUULLLLULDDDD,0","16,49,RRRDLLLLUUUULLUUUUULLLL,0","23,34,LDDRURURUUURDRDLDDLDLDLLLDLLDLLL,0","17,41,DRUUL,0","18,38,LL,0","14,42,URDDLDDRURRDLDDDRUURDRUULURULLLUUULLLLLLUUUUULLLLUULLUUL,0","2,27,RDDD,0","2,31,ULUL,0","9,24,DDLU,0","12,44,LURUL,0","10,46,UUUULL,0","8,41,L,0","9,40,L,0","8,38,UURDDDL,0","28,3,DR,0","33,7,D,0","43,9,UU,0","22,8,D,0","21,10,D,0","30,14,RRULL,0","11,22,UURULURUL,0","29,17,LLL,0","27,18,L,0","51,23,ULLURRRRULLLL,0","41,22,LLU,0","50,23,L,0","53,23,L,0","6,25,RDL,0","12,27,RDL,0","30,27,L,0","0,28,RRD,0","11,30,LLLLLLURRRULLL,0","18,30,LLLURRRULLL,0","13,30,RDLDDRRRRRRDL,0","5,31,RRRRRRDLLLLLL,0","18,35,LULLLLLLLLULL,0","8,34,L,0","21,34,DD,0","42,34,DD,0","19,35,DLLLULLLLL,0","15,36,LLLL,0","12,38,LDRRRRULLULL,0","47,37,L,0","7,40,U,0","51,39,DRDLDRDLDR,0","7,42,LU,0","24,41,LL,0","61,41,D,0","7,44,L,0","21,44,RDLD,0","6,45,D,0","14,49,LURUL,0","65,49,U,0","41,49,LL,0","22,50,L,0","15,52,U,0","37,51,LLL,0","35,52,L,0","20,53,L,0","14,55,RDL,0","30,56,RUL,0","25,59,L,0","44,60,L,0","4,44,D,0","36,62,LLLDLLLULUUU,0","11,46,DLLUUUULLLLDDDDRDLLLURUL,0","36,65,L,0"]}};
  // PRECOMPUTED-END

  global.STAGES = STAGES;
  global.DIFFICULTIES = DIFFICULTIES;
  global.StageGenerator = {
    generateStageData,
    getStageWithBoard,
    rasterizeShape,
    encodeStage,
    stageSig
  };
  global.StageValidator = {
    getBlockingDistance,
    validateStage,
    validateAllStages
  };
})(window);
