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
    { key: 'medium', label: '중간', minLines: 90, maxLines: 150, avgLen: 9, maxLen: 16, longProb: 0, bendW: 1.6, minDepth: 5 },
    { key: 'hard', label: '어려움', minLines: 150, maxLines: 240, avgLen: 8, maxLen: 18, longProb: 0.03, bendW: 2.2, minDepth: 8 },
    { key: 'very_hard', label: '매우 어려움', minLines: 240, maxLines: 360, avgLen: 7.5, maxLen: 20, longProb: 0.05, bendW: 2.8, minDepth: 12 },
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
      id: 41, name: '꽃병', diff: 2, isNew: true, targetLines: 224, seed: 34141,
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
      id: 42, name: '백조', diff: 2, isNew: true, targetLines: 234, seed: 34242,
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
      id: 43, name: '사자 얼굴', diff: 3, isNew: true, targetLines: 252, seed: 44343,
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
      id: 44, name: '용', diff: 3, isNew: true, targetLines: 262, seed: 44444,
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
      id: 45, name: '성', diff: 3, isNew: true, targetLines: 270, seed: 44545,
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
      id: 46, name: '기차', diff: 3, isNew: true, targetLines: 278, seed: 44646,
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
      id: 47, name: '공작새', diff: 3, isNew: true, targetLines: 286, seed: 44747,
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
      id: 48, name: '범선', diff: 3, isNew: true, targetLines: 294, seed: 44848,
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
      id: 49, name: '코끼리', diff: 3, isNew: true, targetLines: 304, seed: 44949,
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
      id: 50, name: '지구본', diff: 3, boss: true, isNew: true, targetLines: 312, seed: 45050,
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
    function walk(sIdx, maxL, crossZone, minCross) {
      stamp++;
      const path = [sIdx];
      own[sIdx] = stamp;
      const zone0 = zoneInt[sIdx];
      const limit = accentArr[sIdx] ? Math.min(maxL, 4) : maxL;
      let cur = sIdx, pdx = 0, pdy = 0, bends = 0;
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
          const sc = turn * cfg.bendW + wall + placedAdj[nIdx] * 0.5 + rand() * 1.6;
          if (sc > pickScore) {
            pickScore = sc;
            pick = nIdx;
            pickDx = DX[d];
            pickDy = DY[d];
          }
        }
        if (pick < 0) break;
        if (step > 1 && (pickDx !== pdx || pickDy !== pdy)) bends++;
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
        const base = n * 1.7 + bends * cfg.bendW * 0.35 - (n < 3 ? 4 : 0);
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
      let desired;
      if (cfg.longProb && snakes.length > 6 && rand() < cfg.longProb) {
        desired = 20 + Math.floor(rand() * 12);
      } else {
        desired = Math.round(avg * (0.7 + rand() * 0.75));
      }
      desired = Math.max(3, Math.min(cfg.maxLen, desired));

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
        const cand = walk(top[t][1], desired, false, 1);
        if (cand) cands.push(cand);
      }
      if (cands.length === 0) {
        for (let t = 0; t < top.length; t++) {
          const cand = walk(top[t][1], Math.max(3, Math.floor(desired / 2)), false, 1);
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
        acted = tryMergeOne() || trySteal();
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
  const PRECOMPUTED = {"1":{"sig":"1wbksaz","w":33,"h":43,"left":26,"pal":["#C22334","#F4C430","#E63946","#F25663","#F5B5C0","#56B856","#2D9C4A"],"s":["23,36,RURURURU,0","24,34,URURULURULU,0","18,40,RURURURU,0","27,31,RULURRULURU,0","30,28,UURUL,0","24,32,LDLULDL,0","18,41,LULDLU,0","19,38,LDLULDLUL,0","21,36,URRULL,0","28,26,LDDLULU,0","32,19,DLDRDLDRDL,0","14,41,UULU,0","12,39,ULU,0","23,31,RUL,1","20,37,UUL,0","18,37,RUL,1","29,25,URUL,0","17,37,LLURUL,0","17,36,UULLURRUL,0","23,29,RUL,1","20,32,URRU,0","30,22,LURU,0","28,25,LU,1","21,30,LURRUL,0","24,27,ULDL,0","20,34,LLURULURUL,0","28,24,ULU,1","31,19,LURRULUUL,2","26,26,UUU,0","25,25,L,0","12,37,RURU,0","22,26,LDLDLUL,2","11,36,RURU,0","11,35,LDLU,2","8,36,ULULULU,2","8,34,RRULURULURU,2","6,32,ULLURULLULU,2","4,28,RULLU,2","25,24,LURURURULU,2","6,30,UUUULLURU,2","7,33,RULU,2","28,22,UURULLURRURUL,0","11,34,RULURU,2","11,31,URULULURULU,2","23,25,ULDLULDDLUU,2","7,30,RU,1","7,29,URU,1","13,33,RULURULU,2","15,32,U,2","24,22,LDL,2","23,21,RRUULDLULURULU,2","4,24,ULDLULD,3","0,24,UURRULLU,3","3,22,UULLULURU,3","0,17,URURURDRU,3","6,25,RDRU,2","28,17,LURURU,2","9,29,UUUUU,1","26,18,LLURRULU,2","16,26,RRUULDLULU,1","6,24,RRU,4","5,23,RRU,4","21,23,U,1","22,22,ULU,1","20,23,LULDLLU,2","17,22,ULURULURU,2","20,22,UU,1","15,30,RDRUULLLULLURULU,2","4,22,RRU,4","4,21,RU,4","4,20,URU,4","30,14,UL,2","2,13,RRRDRURDRURDRU,5","19,29,LULULLLURULLURULURRULU,0","15,20,ULURU,2","19,21,LURULURU,2","28,12,DLDLU,2","21,19,LURULU,1","25,14,U,6","23,16,RUUULDDLUULU,2","27,12,LLULDLUL,6","27,11,LU,2","27,7,DLDLDLULDL,6","25,8,L,6","22,9,LDLDLULDLULDL,5","10,24,RURU,2","8,22,UURURDDLDDRURU,4","11,20,URDDRUU,1","21,16,ULLDLLLLLDLDLLLLLLULULURRDRDRURDRU,2","8,15,RRRURDRURULURUL,5","4,12,RRRRRULURULUL,3","5,11,RU,3","10,12,UU,5","11,13,RULURU,5","19,9,LLLURRRURUL,5","15,10,UU,5","20,4,DLLDDLULDLULUL,5","17,5,LLURRULLURRUL,6","14,9,DLUURULULU,5","7,11,UULULU,5","11,10,UL,5","15,12,RRR,5","21,14,LULUR,6","17,13,LL,5","19,14,LU,6","15,14,R,5","18,15,LU,6","15,15,L,5","27,15,L,2","4,16,LL,3","12,17,U,3","2,17,RDLDR,3","4,18,UR,4","8,19,LLU,4","7,21,UL,4","2,25,L,3","16,28,L,1"]},"2":{"sig":"gw2c5l","w":35,"h":34,"left":17,"pal":["#E87E26","#C65E14","#84807D","#5F5B58","#F59E42","#222129","#F29DA8","#E56674","#635D5B"],"s":["2,26,URDRURDR,0","9,31,LUULDLULULUR,0","6,28,URDRURDDDRU,0","1,22,RDLDR,0","3,23,DRURDR,0","10,31,DRURDR,1","13,33,RURDRURDRU,1","6,25,RDRUULU,0","6,23,URULU,0","11,29,ULURULLURUR,2","9,24,ULURULU,0","3,22,RRULURURUR,0","11,25,RDDRU,2","3,21,LLLUURDRU,0","13,31,RRRRRRD,1","7,20,URUUL,0","19,33,RUURDRUR,1","11,30,R,1","12,29,UR,2","13,30,URDRRRRULU,3","1,18,RULURU,4","23,32,RURU,1","14,28,RDRUU,3","3,20,URURURULURU,4","3,18,URULURURU,4","10,23,RURDDR,2","13,25,R,2","15,27,LURUR,3","16,26,RDRDRURDRU,3","3,14,LURRU,4","26,31,URU,1","28,30,URURU,1","31,27,URULURRU,1","19,30,URDRURU,3","22,30,RRURRU,1","23,29,URULLULU,3","9,20,UUU,5","25,28,URU,1","10,22,URU,0","10,20,URU,5","10,18,UR,5","7,16,URULULU,4","8,16,RRURDRDRUR,0","9,15,URULLULU,4","5,12,URU,6","17,25,ULU,7","12,21,URURDRURDRU,0","15,23,DLULUUR,7","14,22,RURDRURDRUR,2","18,26,URDRUURU,3","29,27,LDLUU,1","2,0,DRDLDR,4","2,4,DRURUURDRDRR,4","30,26,UULDDLULURU,1","5,4,DR,6","4,5,DLDRDLDR,4","32,23,LLLULURU,1","12,19,URRURDRURDR,5","33,22,LURRULU,1","3,12,URURUR,4","31,22,LURURULU,1","30,20,ULURU,1","5,6,R,6","11,14,RDRURDRDRURDR,0","18,17,RURDRUR,0","22,25,UURDRU,3","23,26,URDRU,3","26,25,ULURRULURU,1","9,12,RU,4","28,20,ULURURURU,1","5,8,UR,6","6,8,RUR,6","7,9,DR,6","8,11,RURUR,4","11,13,URULURUR,4","12,13,R,0","7,6,URDR,6","9,5,RDR,4","32,18,RULLURU,1","31,15,URU,1","9,9,LUR,6","14,13,RDRURDRDRURDRU,0","24,22,RU,1","26,20,UU,1","15,12,LUR,8","9,7,RRDRUR,4","24,21,URU,5","23,22,LURUU,3","24,19,URU,5","16,12,URDRDRRRUR,0","17,23,RDRURURUURUURU,7","31,13,ULDDLDLULDLU,0","13,12,UURRU,0","14,9,UR,8","16,10,RUR,0","16,9,URULURR,4","29,13,LULDLULDLU,0","29,12,ULU,6","28,16,LLLULLLUURUULLURULUR,1","19,12,RU,8","18,10,DRURU,0","19,9,URU,8","21,7,RRDDDRDRU,0","18,8,URUR,0","30,11,RULURULURULURRU,0","29,10,ULU,6","29,8,ULU,6","29,6,U,6","23,6,RURDRU,0","32,0,DLDRDLDLU,0","24,9,URDRDRU,0","24,7,RRDRU,0","26,4,RRUR,0","14,6,R,4","14,7,R,8","26,11,R,0","23,14,RR,0","33,16,U,1","23,16,R,0","19,18,RRDLLLDRR,0"]},"3":{"sig":"fow4sz","w":46,"h":40,"left":20,"pal":["#F2BE22","#D49812","#FCD43C","#E87E26","#C65E14","#222129"],"s":["4,33,URDDRDRURDR,0","6,29,RDLDRDLDR,0","9,34,ULURULURULU,0","5,30,DLULURRURRUR,0","7,26,LDLULDLDR,0","2,29,ULURURUR,0","5,25,RURDRDRDDRUR,0","7,23,RDRDRDRURDD,0","12,28,LDLDDDDDD,0","8,22,RDRDRURDR,0","8,36,RDRURUUR,0","12,36,URURR,0","15,35,LDLDDLUL,0","15,36,RURDR,1","19,38,LULDLULDLU,1","16,39,RRRRURDRUR,1","13,22,LULDL,0","13,23,RDRURDR,0","23,39,RURULU,1","19,37,RULU,1","3,24,RR,0","0,21,DRRDDLULDD,2","11,30,DDDR,0","13,33,RULLUR,1","12,30,URDRDRDDRDR,1","21,37,URDRUURURDDR,1","13,21,RDRURDRDR,0","13,28,RDRDR,1","17,33,ULURURDRUR,1","13,27,UURDRUR,0","14,27,RDRDRUR,1","18,29,RURDRDRURDRU,1","18,32,RDLDRRUR,1","14,20,RRRDR,0","23,31,LDLULD,1","18,22,RUU,0","26,30,LDLDLDLDR,1","24,33,RRDDRDRUR,1","26,37,DRURDRUUR,1","30,37,RURULLU,1","33,36,URRU,1","36,34,URULURRULU,1","38,29,ULULDLU,1","18,26,LDLU,0","17,25,RURURU,0","18,27,RURDRDRU,1","19,25,RURUUR,0","37,26,LULDLDLU,1","27,34,RRURU,1","27,33,RURURULU,1","23,28,RULU,1","28,30,DLDLU,1","34,32,UUURRDLDDDLDLLLURRULLURU,1","31,30,ULURURU,1","25,28,D,1","22,26,LURUURUR,1","35,24,LDLU,1","34,23,LLU,1","27,30,ULUU,1","23,25,URURU,0","25,27,ULURURUU,1","20,20,DRU,0","28,29,URURURURULU,1","27,28,URURU,1","30,25,ULURU,1","28,24,DLDLU,0","27,24,URURU,0","27,21,D,0","22,21,URDRURDRUR,0","25,19,LLLURULURUR,0","22,15,ULULURULUR,0","19,10,URULURURDR,2","25,17,DLUURURDRUR,0","28,17,LLDRDL,0","28,16,RURDRDLLDLDDR,0","29,19,R,0","25,0,DDLULDLDLDLDR,2","23,3,RRDLDR,2","22,4,RDLDR,2","32,17,URRULURU,0","26,0,DRURDRUR,2","22,13,UUURDRURDRURDR,0","23,14,UURDRUR,0","24,14,RRURUR,0","26,2,RR,2","27,14,RURDRURDDRUURU,0","21,8,DRURDRURDRUR,2","31,11,LDLUULUL,0","31,12,RURU,0","26,4,URR,2","28,6,LDLLURU,0","27,4,DRURURDRURDR,0","32,0,LDLDRRURRDLDRDRU,0","36,4,DLLDRDR,0","36,6,RDDLDRDLDR,0","38,9,DRRDLLDRRDLD,3","43,13,DLULDL,4","45,12,DDLU,4","43,11,LDLUUR,3","43,12,RU,4","29,6,URRRR,0","32,6,LLDRRRDLLLLU,5","28,8,U,0","33,9,RRULU,0","30,9,RR,5","30,10,RR,0","34,10,RDLDRRR,0","43,10,R,3","35,15,URUL,0","38,15,LURUL,3","31,19,UL,0","30,21,UR,0","31,22,U,1","0,26,R,0","33,29,LURR,1","33,30,D,1","22,35,LU,1"]},"4":{"sig":"1wnhfp7","w":39,"h":46,"left":22,"pal":["#56B856","#2D9C4A","#1F7A38","#24823E","#F585A1","#C42852","#E5466E"],"s":["0,27,URURURURD,0","5,24,DRDLDR,1","1,27,DDRDDRDRURD,1","2,26,DDR,1","3,25,RDLDRDRRD,0","3,29,DRURDRDRUR,1","8,27,RDLDLU,1","10,28,DLDRDLLDRRDLLDLL,1","13,34,URULULULU,1","12,35,ULURULU,1","6,32,RDLLLDRDDR,1","6,35,RRRURDRDDRURURURU,1","6,37,RURDDR,1","7,27,UR,1","10,37,ULD,1","10,39,UR,1","11,39,RURURDR,2","13,39,DRURDRDRU,2","35,23,LDLDLDRDLD,2","25,31,RURURURURURD,2","34,26,URURDRDLLD,2","34,27,DLDLDR,2","30,28,RDLLDLD,2","27,31,DRDLDRD,2","36,31,LURURUULDLDLD,2","33,31,RDLDRDLD,2","30,33,DDRUUULLURURDRD,2","33,36,LDLULD,2","30,38,LULD,2","28,39,LUULD,2","26,39,LDLULDLDLUU,2","23,35,DLDRDLD,2","16,39,RULULURU,2","17,42,DDRDRRU,3","19,41,DLDRD,3","18,41,URULURU,3","21,44,ULU,3","20,41,UUUUULU,3","25,38,LURULU,2","21,38,UU,2","17,36,DRUULURULU,2","29,33,DDDLLULUUULLDRDLLU,2","20,35,RULLU,3","18,32,RULLU,3","18,30,RULLURULU,3","20,33,RULURULU,3","21,29,ULLURRU,3","18,26,RRURULU,3","21,23,ULL,3","17,25,RRUULDLUU,3","5,4,RURDRURUR,4","6,5,LDRDLDRDLDLD,4","9,10,LULURULURUL,4","7,10,LDLDLDRDDR,4","9,6,DRURDRUR,4","6,16,RURDRURDRUR,4","11,2,DLDLDRRUR,4","6,12,DDRURDRUR,4","10,14,RURDRDR,4","9,9,URDRURDRUUR,4","7,11,DRURDR,4","13,11,LDLULU,4","11,10,RRRUURU,4","12,5,R,4","14,5,RURUR,5","17,2,RDRURDRRDR,5","19,1,L,5","17,4,RRDRURDR,5","14,6,RRURDR,4","16,10,LUR,4","9,20,ULULUR,4","10,20,DRURDRURDRUR,6","10,19,ULURR,4","16,21,RUR,6","16,7,R,5","15,18,LDLULDLU,4","15,19,RURDR,6","15,14,LULU,4","12,17,URR,4","13,17,RRURDRUR,6","19,6,RR,5","14,12,URDDR,4","16,8,RDRUURDRURDR,5","17,12,LURU,4","22,7,URUR,5","19,9,RR,5","18,10,RRDLLDRR,5","24,6,RUURURUR,4","28,3,R,4","18,22,URUUUUURDRDLDRDLDR,3","27,4,R,4","23,8,URR,4","26,6,UR,4","28,5,RURUR,6","32,3,DLDLDLDRDLDR,6","33,4,DLDLDRDLDR,6","33,6,DDDDLDR,6","24,8,RDLLDRDLDRDLDR,6","22,21,URDRURDRUR,6","27,21,RURURURULUR,6","22,9,DDDDDLLLLLLDR,4","22,19,RULURULLURRR,6","28,6,LDRDLDRDRRRDLDR,6","26,15,LURULURULURUUU,6","27,10,DRRDLLDRDLDR,6","34,10,DDLLDLLLDR,6","24,17,URDRURDDLLLDRRRRURULURURRUR,6","20,13,RUU,6","18,17,D,6","38,26,D,2","32,33,DD,2","32,16,URUUR,6"]},"5":{"sig":"1pfa4xm","w":42,"h":43,"left":17,"pal":["#E63946","#C22334","#F25663","#F7BBC4","#8B5A2B","#56B856","#2D9C4A"],"s":["4,33,RULULURULURU,0","11,39,UULULUULDLULU,0","6,32,ULURULU,0","12,39,URULULULURU,0","9,31,DRDLLULD,0","12,40,RURURDRU,1","13,42,URURDRURURDR,1","13,34,LDRDRD,0","6,27,DRRDLDRDL,0","5,27,URURDDRURDDR,0","9,30,URDDRDRDRUR,0","15,37,RURDDR,1","5,25,URULURU,2","3,27,LLURURDRU,0","15,36,ULUURDRDRURU,0","1,25,URRRULURU,2","0,24,URRULU,2","2,29,UL,2","12,31,RRULURULUR,0","21,32,DRDLDLULDLDD,1","11,30,RULURULLURU,0","5,21,ULURULU,2","20,40,RURDRUR,1","19,39,RULUURDR,1","24,40,RDRURDRU,1","21,36,RURDRURDR,1","21,38,RURDRUR,1","29,40,URULURU,1","31,37,URULURULU,1","33,34,DRURULLULULU,1","36,33,RULURRURULURU,1","32,27,DLDRDRDRDR,1","35,31,ULULURULULUR,1","28,39,ULDLLURURU,1","40,28,UULURU,1","28,37,URURULURULU,1","30,31,ULURULURRULU,1","36,30,RULLURRURULU,1","15,32,URDDRU,0","41,24,ULUUULDLU,1","38,25,URUULDLDLU,1","2,21,RULLURRU,2","2,18,URURUR,2","36,27,LURULU,1","34,26,UULURRURRULU,1","31,25,URU,1","37,20,URU,1","28,35,LLULLLU,1","16,28,DLDRRDRDRD,0","15,28,URULURULU,0","40,19,LU,1","10,25,URU,3","8,25,RULU,0","7,24,UURUUUUUUUURDDDDDDDDDRU,0","14,23,DLLDRRDLL,0","5,14,RURRURDR,2","27,31,DRDLDR,1","28,31,ULURULU,1","39,17,LULULULULDLU,0","18,30,ULURULURULURU,0","20,27,DLDRDLDRDD,1","19,27,URULURU,0","26,33,LLURRU,1","11,22,U,3","19,23,ULURULU,0","12,23,RULURU,0","15,12,LULDLULDL,2","22,32,RURRURU,1","21,31,RULURULU,0","24,30,LURULULULURU,1","21,24,URULLURULULU,0","16,23,RULURULURU,0","16,17,DLDLDRDLDR,0","37,18,ULULULDLULU,0","34,19,RRULULDLULULUU,0","18,18,ULURU,0","29,26,ULDLULDLU,1","31,23,LDLULDLULDLU,0","32,22,RULULDDLU,0","34,22,URULLULULULUU,1","31,19,LDLULDLU,0","30,18,LULDLULDLU,0","25,29,URULLULURULU,1","24,23,ULULU,0","29,22,ULDLULDLULU,0","23,20,ULLULULURULU,0","15,17,LURRURURU,2","33,12,LDLULULDLU,0","16,13,DLDLLDLDRDR,0","24,18,DRDRU,0","29,16,LLLLURULU,0","30,14,ULDDLLU,0","28,14,ULUU,0","21,17,URDDRURULU,0","26,13,U,0","24,15,ULURU,0","21,13,LDRDRUU,0","22,4,DDLLURULURR,4","21,10,DRURULULDLUURR,4","23,8,RRRULULDLU,4","26,6,R,5","19,1,RURDRDL,4","25,5,LURURDDRU,5","26,2,RDRDRU,5","31,2,LULDLU,5","33,2,LUL,5","28,6,UR,5","30,3,DRUR,5","20,2,L,4","32,5,URU,6","16,12,RR,2","11,13,RRRR,2","6,19,RULURULURU,3","10,14,RRRR,2","10,15,RR,2","5,17,U,2","10,16,DDRDLDR,3","11,17,U,2","12,19,U,2","7,21,U,3","27,8,URRURUR,6"]},"6":{"sig":"mbduif","w":42,"h":39,"left":22,"pal":["#E63946","#F25663","#C22334","#F8B8C4"],"s":["9,26,ULULULU,0","9,24,RDRURDRU,0","6,21,RDRDRUR,0","10,23,RURDRURDR,0","11,26,LDRDRDR,0","13,28,RDRURDRURDR,0","12,27,URDRURDRU,0","5,22,ULURRULU,0","1,15,RDLDRDRDRU,1","3,17,URDRUR,1","7,20,URULLURUR,1","13,30,RRDRUR,0","1,14,RULLURU,1","8,21,URDRURDR,0","17,31,RURDRUU,2","18,35,ULULUR,2","18,33,URDRURDRU,2","19,36,UURDRURD,2","23,35,URURULU,2","23,33,UULLURRU,2","21,38,LURUL,2","14,24,DRURDRU,0","4,15,LURULULUR,1","17,27,URDRDR,0","5,15,UURDDRURDRU,1","25,31,RURULURULU,2","28,28,DRURURURU,2","33,25,URURURU,2","31,25,LDLDLULULURU,2","37,21,ULURRURURULU,2","34,22,URULURULU,2","0,11,UURDRUR,1","3,10,RURDRUR,1","32,24,LLURU,2","32,23,RULURU,2","36,18,RURULURURUR,2","29,25,LURULU,2","25,30,LURULU,2","8,17,RURU,1","25,27,ULLDDLDLU,2","32,20,URU,2","41,13,U,2","9,18,DRURDRDRDRU,1","30,21,RU,2","30,22,LU,2","35,17,RU,2","15,22,UURDDDRU,0","35,16,LURRURURU,0","40,12,LULURULURUL,2","4,11,DRURDRDRU,1","20,27,RURURU,0","19,26,RURURU,0","41,11,LURULUUULUL,0","18,25,RULURULU,0","20,24,URULU,0","17,21,URULURULURU,0","19,21,URULURULU,0","38,4,LULULULDLUL,0","38,6,LULUL,0","12,18,RDRURDRUU,0","31,19,U,0","10,8,LLLLLLLLLURU,3","35,3,LDLULUL,0","2,5,RURDRURDRU,1","4,3,RURDRU,1","6,1,RRDRURUR,1","30,20,U,0","27,22,URURULU,0","26,23,U,0","12,16,LDRRU,0","36,13,LDLULDLULDLU,0","25,25,LURULLULU,2","21,21,URULURULULU,0","30,16,URDRURDDLLLDLULURU,0","26,21,LDLULU,0","27,20,ULDLLULU,0","25,19,ULULULULU,0","14,17,RURURURULU,0","14,16,URURU,0","19,15,URULU,0","27,18,LULULULULULU,0","27,17,ULULULULULU,0","14,14,URURURULU,1","13,14,U,3","13,15,LLURU,1","33,12,RULULDDLLU,0","31,11,ULU,0","28,15,LULULULULULU,0","37,12,LLURULLULLLULU,0","29,14,LURULURUU,0","27,13,ULURURULURRU,0","13,12,RU,3","15,11,ULURURULU,1","13,11,U,3","11,13,LUURDRU,3","35,9,RULULDLLULULLULDDLUU,0","9,13,UUURRRU,3","25,11,URULURUU,0","7,10,DRUURRRURU,1","13,9,URUULLLURU,3","11,7,LUUURURRDDRUU,3","20,12,URU,0","11,1,DRURRDRDDDRDRU,1","37,11,UUUULULULLDLULLU,0","32,4,LULU,0","24,10,ULURURU,0","30,0,RDLLDDDLU,1","19,11,LURULLURU,0","23,7,LDLLLUULU,0","27,4,UU,0","26,2,LDRDLDLDLU,1","10,2,DLLDRDLDLLLLL,1","18,4,LULU,1","24,3,DL,1","9,6,DL,3","7,7,LLLL,1","40,14,D,2"]},"7":{"sig":"1jrectn","w":47,"h":47,"left":19,"pal":["#F2BE22","#FCD43C","#D49812","#FFE588"],"s":["12,41,DRDLLDL,0","13,41,ULURULU,0","8,46,URUURURU,0","9,42,URURU,0","14,38,DRDLDRDL,0","10,39,URULU,0","10,35,RDRURULLUR,0","14,37,LURUURDRUR,0","16,39,DRURULUR,0","15,38,RULUR,0","17,36,URDRDR,0","15,31,ULDLULDLDR,0","13,33,URDRUR,0","16,31,URDDRURDR,0","16,33,RRDR,0","12,29,RULLULU,0","15,25,LDRDLDRDL,0","19,33,RDRURD,0","19,35,RDRUR,0","12,27,RULLUL,0","12,24,RDL,0","9,25,URRURUL,1","9,26,LULULU,0","8,24,ULULURUR,1","5,23,ULURU,1","6,20,URULUR,1","5,19,UULDLUL,1","20,39,LUR,2","9,23,RULLURU,1","21,37,DRURURDDR,0","10,21,RULULLUURDR,1","9,16,RDRURDRURDR,1","23,35,URULURUR,0","15,16,RURDRURDR,1","24,35,RDDRDDRURD,2","28,40,RURDDRDRU,2","16,28,DRUULUR,0","20,31,RDRU,0","23,31,ULURULU,3","38,46,ULULLU,2","36,43,RULURU,2","27,37,RULLURU,2","15,24,L,0","16,23,LULDL,0","13,22,ULURUUR,1","35,42,ULDLUU,2","27,32,DLDLUURUR,0","29,38,URDR,2","17,24,LDR,0","32,39,DLU,2","23,0,DDRDL,1","22,2,DDLDR,1","20,8,RULURR,1","22,7,DRUUUUR,1","25,4,DLDR,1","26,6,DLLDR,1","26,8,DRDLDR,1","18,29,DRURDRUULLLUURDRUR,0","32,36,LDRDRDRDRR,2","29,36,RURULURULUR,2","19,11,RULURRRRRR,1","18,11,DRRDLDL,1","28,35,RULU,2","29,33,U,2","14,21,UURURURDR,1","18,17,R,1","28,11,DLLDR,0","35,39,RULLULU,2","17,22,L,0","15,20,RUR,1","15,21,RRURURURUR,0","18,25,URDRURDR,3","22,26,RDRDRURDRUR,3","27,29,LDLULD,3","27,30,RURDRURULU,0","31,30,RURDRUURURU,2","20,14,DR,1","21,16,RDRUR,0","32,35,URDRDR,2","17,23,RRURDRUR,0","22,11,DDRUURDDRUUULLLLDDDDR,1","24,26,RRULUR,3","32,33,RULURR,2","23,25,RULLURURDR,3","19,20,RURURR,0","18,22,URRRURDRURDR,0","25,22,RDRDR,3","22,19,RRUURUR,0","28,25,LDR,3","28,28,RUURULUR,3","28,13,RDLDR,0","30,15,DRDLDR,0","26,21,R,3","31,27,UUUR,0","34,24,LDLDRDLDR,2","23,14,DRURDRURDDDRURDDLLLLDR,1","25,20,RRURDRURR,3","29,22,LUR,0","28,23,RRRULUURDRDDR,3","34,23,RDRUR,0","35,26,LURR,2","33,22,URDRURDRUR,0","32,20,RRULLU,0","32,16,DRDRUR,0","33,16,RRRDR,0","35,20,RRRU,0","38,24,LDDRURURU,2","41,23,U,2","42,22,URURURU,2","35,19,URDRURUR,0","39,23,LURURRURURU,2","44,18,UR,0","40,17,DLDDRURU,0","17,13,R,1","41,17,RR,0","46,18,U,2","12,18,LDR,1","34,34,RULURU,2","35,35,R,2","35,37,RU,2","33,43,R,2","3,21,URULLULUL,1"]},"8":{"sig":"1fdfbqj","w":51,"h":38,"left":27,"pal":["#2359A8","#1B756A","#2B9E8F","#3A7BD5","#222129","#F4A236","#4CC2B2","#5D9CE6"],"s":["47,24,DLDLULURUL,0","44,26,DLDLULDDLU,0","46,24,URULURUL,0","43,25,DLULDLDLDDL,0","45,21,DLULDDDL,0","40,25,URURULURU,0","38,30,LULDLULDDL,0","48,24,UURULURULLU,0","38,27,DLULDLULD,0","50,20,UULLULU,0","35,25,RDRURDRU,0","50,15,DDLULURUL,0","35,26,LULDDDDDL,0","45,20,LLULU,0","32,31,LULDLULDLU,0","29,32,LDLULDLULD,1","27,34,LLDLULU,1","44,18,DRURD,0","49,13,L,0","39,24,LURRULURURU,0","46,17,LURURUL,0","32,26,DDD,0","37,24,LURURU,0","23,32,U,2","48,12,ULULUL,3","47,12,DLUULUL,3","44,17,UL,4","44,9,ULULDL,3","43,9,LL,3","30,26,RDLLDLDRRURD,5","23,36,U,1","41,7,ULDDLUL,3","39,6,LULDLUL,3","44,11,LULDLUL,3","37,21,URULULDDLUL,3","40,9,LDLUULULDLUUL,3","43,18,ULUL,0","45,14,UULL,3","36,21,DLULULU,3","33,22,RDLDLD,3","43,15,RR,0","40,18,RUL,3","31,25,ULDLDL,5","44,14,L,4","41,15,R,4","27,29,ULDLUL,3","24,31,RRUL,2","40,19,LULURULURUL,0","44,13,LL,4","42,14,LUL,4","32,23,LURULURUL,5","34,7,LUURUL,5","42,12,LLULDDL,4","37,9,DLULDL,3","37,17,UUULDL,3","35,18,LL,3","24,29,DLLL,3","29,19,DRDLDRDLDLD,5","30,19,URRULURULURUL,5","26,24,LDLDDRURDRU,3","26,25,RUURULURULURU,3","32,4,LDLULDLDRDL,3","29,3,LULDLUUL,6","23,3,DRURULUUR,6","29,18,URUL,5","38,12,ULDDLUUL,3","28,4,LDL,7","36,17,ULDLLURUURUUL,3","33,15,UUUL,5","23,29,LURULU,5","23,26,ULURRUL,5","31,10,RULURULURU,5","20,29,RUL,5","25,23,RULURUL,3","34,9,ULDDDLL,3","31,12,L,5","21,27,LURUL,5","28,11,RULURULLUU,3","0,32,URUURURURU,3","2,26,D,3","2,25,RURULURURDRURU,7","19,29,LURUULDLDLULU,3","24,22,LURULURUL,5","26,19,LURRURUL,3","21,24,URULURULURULU,5","19,25,LURRULURULU,3","20,20,ULURULULDL,3","24,7,RDRUU,7","26,10,URDDL,3","26,4,LDDL,7","25,17,RUURUL,3","30,13,DDLLURUULDLUL,5","24,5,LLLDRDL,5","23,6,DDRDRDLDRDLDRDL,5","17,26,LURULU,3","18,23,LULURULU,3","22,10,URDDL,5","18,22,UUULULUL,3","15,25,ULDDLULULURU,3","13,24,URRULLULU,3","24,15,RDLDLLURULURUUL,5","22,8,LDLULDLULUL,7","19,6,RDLL,7","15,21,LULULURU,3","15,20,ULU,3","21,16,LURUL,3","4,20,URDRURULLURRUL,7","22,13,LUUULLLDRDLLULDLU,5","5,26,UUURD,3","8,22,LD,3","16,8,LDLLDLDLDRDLLD,7","4,9,L,7","6,13,RULULULDDLUULU,7","4,13,RU,7","19,15,UULDDL,3","17,10,ULDLLDLDRDLDLLDL,7","11,22,UULD,3","9,20,URULURULUU,7","30,7,U,3","30,11,UUU,5","20,13,U,3","17,13,LL,7","16,14,LL,7","40,16,UU,4","5,16,LU,7","15,15,LLL,7","17,16,LU,3","14,16,LLL,7","12,17,L,7","34,24,RU,0","0,3,DRDRDLDRDRURDRDRDRDRDRDLD,7","4,14,RDRURDRDDDDDD,7"]},"9":{"sig":"1ivlmrc","w":42,"h":39,"left":25,"pal":["#E63946","#F25663","#DEC59E","#C2A378","#F7E7CE","#C22334"],"s":["7,27,RULURULURU,0","6,26,ULULURU,0","3,23,URURULURUR,1","2,22,URULURURUR,1","9,26,DRURDRU,0","9,28,RRDRURURDRU,0","2,18,URULURULUR,1","1,21,UULURULU,1","9,25,RRULLUR,0","13,31,UURDRURURD,2","17,31,LLLDLDR,3","15,32,DDLDRDR,2","16,37,RURDDRUURD,3","20,38,RURDRU,3","16,35,URDRURDRUR,3","17,32,LDRRRRU,3","1,16,ULURU,1","1,12,UURURDRUR,1","3,7,DRRULUR,1","6,6,URURURDR,1","2,11,DRURDRUURUR,1","10,3,URDDRUUR,1","13,1,RDRURDRUR,1","6,7,DRUURURDR,1","10,5,RDRUR,1","18,0,RDRURDR,1","22,0,RDRD,1","21,36,URDRUR,3","13,3,DRURDR,1","16,3,RDR,1","8,8,UR,1","10,7,R,4","16,30,R,0","4,13,DRURDRURDR,1","7,22,LURRURURDR,0","12,25,URDDR,0","19,32,LUR,3","9,22,URDRDRURDR,0","11,21,RURDRDR,0","6,19,DRURULULUR,1","7,10,DLDR,1","24,36,DRURULU,3","21,33,UR,3","22,34,URDRURULLURRR,3","27,35,ULUURDRUU,3","8,9,DR,4","9,9,UR,4","4,15,DRURRRDDR,1","13,6,DRUUR,1","14,25,URURURDRURDR,0","15,26,URURDRUR,0","11,8,R,4","10,9,RR,4","23,2,LLLLLDR,1","16,27,URDRURURUR,0","18,30,RRDRURR,5","19,29,LURURURUR,0","8,12,UR,4","10,10,R,4","15,6,DRUURDDDLLDR,1","9,12,DR,4","10,11,DR,4","11,11,RUR,4","11,19,RRULUR,0","9,16,URURDR,1","11,13,RUR,4","20,28,DRR,0","13,11,R,4","12,14,R,1","14,20,URURDDLDRRRRULLUR,0","9,18,RRULUR,1","12,16,RRDRURDRDR,0","19,4,RUR,4","18,5,DDR,4","23,29,RDRURDRURRRURU,5","21,27,DRRURDRURDRU,0","19,5,DR,4","20,5,RUR,4","22,3,RDR,4","24,3,RDRURULLURRRDR,1","18,8,DLDLLDRRR,1","18,10,R,1","19,8,DR,4","22,24,RDRURULLLLULUR,0","22,27,URRRURDRUR,5","22,5,R,4","20,7,DR,4","21,6,DR,4","22,6,RDR,4","32,28,URULURULURULURU,5","14,12,RR,4","13,15,RUUR,1","25,5,LDR,4","15,14,DRUURURDRUURUR,0","21,9,RUR,4","20,20,RULLURULLULUUR,0","18,15,RURUURURURDR,0","19,16,RURUURURDRURUR,0","23,9,R,4","24,10,RURDRUR,0","30,21,LDDDDDLDDRURURULURULURU,5","22,22,UUURDRURDRUR,0","28,3,RDLLDLDR,0","23,21,DRURDRURURURDRU,0","34,27,URULURULURULUR,5","28,5,DRURDRURU,0","21,18,RULURUURRDLDR,0","30,2,DDRU,0","32,3,RDRDRDLDRDLDR,0","23,18,URDRUURDDRUR,0","28,18,RURDRUR,0","36,25,URULURULURU,5","26,12,R,0","25,13,DDRUURDDDR,0","38,23,URULURULULURULU,5","28,12,DR,4","28,10,DRDR,0","30,11,RDR,4","33,5,DDDDLLLLDRR,0","31,19,DRURURDRRULURU,0","30,16,LULUR,0","30,13,RR,4","30,15,UR,4","36,6,RDLDR,0","38,7,DDRDRD,0","40,21,UURULLURRU,5","33,12,DRUULURRDRUURDRDLDLLDR,4","31,15,RUR,4","31,16,RRURURR,0","38,12,R,0","37,14,UR,0","40,12,DLDLDRDRURU,5","32,6,DLLLLLLDRRRRR,0","14,8,LDRD,4","35,15,R,0","34,16,R,0","28,22,DLDR,5","6,23,D,0"]},"10":{"sig":"1gdzmmq","w":38,"h":38,"left":21,"pal":["#F25663","#E63946","#F0DEC2","#DEC59E","#5D9CE6","#C2A378","#6E4422","#946138","#C22334"],"s":["4,13,DLDLDLDR,0","8,9,DLDLDLD,0","4,15,RURURUR,0","8,11,RDRURDR,0","3,17,URDRURURUR,0","12,7,LDLDLDRR,0","11,9,RURUR,0","12,6,RURURURUR,0","8,13,RDRURDRUR,0","14,6,RURURUR,0","13,9,RURURURURUR,0","19,3,RDRURDRDLD,0","17,1,RDRURDR,0","13,10,LDRDRUUR,0","11,15,LDLULDL,0","15,9,RURUR,0","24,5,DLDRDLDR,1","4,18,RDLDR,2","21,6,ULLDL,0","20,6,DLDLDLD,0","16,10,DLD,0","6,17,RRR,0","11,16,RURURURDR,1","16,12,DRDRURDRUR,1","25,6,DRDLDRD,1","6,19,UR,2","7,19,RURDRURD,3","4,21,RDLDRDLD,2","10,17,RRRURURDR,1","16,15,RDRUR,1","6,21,UR,3","19,9,RDLLDLDR,1","8,22,LU,4","6,22,DDDLDLDRD,3","4,28,DRDLDRDLDRD,3","5,35,LDRDRUR,3","7,37,RRURDR,5","9,33,LDRDLD,3","6,35,RULURULUR,3","19,11,DRURDRUR,1","8,20,DR,4","9,20,RDR,4","7,23,DDR,4","21,7,RDLDRDRRDR,0","12,18,DRURDR,3","14,17,RRRRRURURUR,1","15,18,RDRURDR,3","12,32,LDLULULD,3","19,18,RDRDLDRDLDR,3","20,17,RURURURDR,1","22,13,RURDR,1","11,36,RDRURDR,5","25,12,RURURDRUR,1","25,14,RURURRDLDLD,1","21,18,RDRURDRUR,3","10,34,DRURUR,3","6,26,RDLDR,3","22,17,RURDR,1","12,35,RUR,5","15,21,DRURDDLLLLLLLLLDR,3","9,29,LDLULD,3","9,30,RDRURDR,3","13,32,R,5","11,20,RRDRURRRRRDLD,4","25,16,RDRURURURDR,1","19,22,DLDRRR,3","10,25,LDL,4","14,30,LULULDLULULD,3","15,36,URDDRURDR,6","10,26,RUR,4","10,27,RRURURDDLDR,3","27,8,DRR,1","28,8,RULURULURU,7","33,6,UULDLUULDD,7","30,6,RRDRDLDRD,7","28,3,URURDRUR,7","33,2,DLU,7","17,35,RULLLURULUR,6","30,7,RDLDRDRD,7","33,11,D,7","19,36,URDDRUR,6","22,37,RURDRUR,5","26,37,RURDR,5","21,33,LDLULULD,6","16,28,LDD,7","30,11,RDRDRD,1","30,12,DRDRD,1","22,20,DRUR,3","16,27,L,7","17,31,RURDDRURDR,6","22,34,LDR,6","17,24,LLDDRURDRUR,3","16,29,DRURURDRDR,7","17,28,URRUR,7","20,25,R,7","28,17,RURDRUR,1","26,19,RUR,3","24,21,DLLDR,3","23,35,URDRURDR,5","22,33,RRRRULLLUR,6","22,31,UULULURUR,6","22,25,RDR,5","22,24,RR,3","29,18,R,3","25,20,DDR,3","26,21,UR,4","30,21,LLLDR,4","28,33,LDRDRD,5","31,18,RDLD,5","32,17,RURDR,8","33,18,DDLDRDLDRD,5","29,20,LURRD,4","23,30,URDRDRURDDR,5","29,34,UURULLUR,5","24,23,RDDR,5","24,27,LLD,6","25,29,R,5","23,28,RR,5","25,26,DRDRDRURDRDRDDR,5","26,26,RUR,4","27,27,RRRDRDR,5","32,26,LDRDRDDLDRD,5","28,26,RUR,4","32,25,LUR,5","18,0,R,0","34,15,RD,8","37,17,LU,8","9,22,RRRU,4","31,21,DD,5","14,22,L,3","29,22,RDLLLLDRRRR,4","10,24,RR,4","13,24,R,3","31,37,LURULUURDRURDDLD,5"]},"11":{"sig":"1g3uj4n","w":52,"h":56,"left":18,"pal":["#6E4422","#5D9CE6","#F585A1","#E5466E","#3A7BD5","#2359A8"],"s":["32,54,RURDRUURURU,0","37,49,ULDDLDLDLU,0","32,53,ULULDLU,0","29,54,DRUURDDR,0","29,53,LDLULU,0","34,48,RDLDL,0","28,51,DLULURU,0","26,49,LDLUURULU,0","24,45,UURDRU,0","29,50,LU,0","9,10,DLDDLULDLD,1","5,18,URULURUR,1","8,14,RUURUUR,1","4,16,ULDDRDLDR,1","11,9,RDRUURD,1","14,10,DLDRDLD,1","7,15,DDRUURD,1","2,17,DLDRDLDLD,1","2,21,RURDRUUR,1","11,11,RDLDLD,1","6,18,RDRURURDRUR,1","12,13,DLDLDRRURDR,1","1,22,RDLLDRDLDR,1","15,9,URURDR,1","18,7,RURDRURDR,1","16,9,RRDLDR,1","15,10,RDLDRRD,1","2,24,DDRURDRURDR,1","6,20,DRURDR,1","3,22,RDLDRRUUR,1","15,13,RDLLDRDRUR,1","19,8,DRURDR,1","7,22,RRDRUURDR,1","6,23,DRDRDRURDR,1","22,8,RDDLLD,1","9,20,URDRURUR,1","13,17,RDRUR,1","19,10,RDLDLDRD,1","26,48,RULULURRUU,0","17,14,RDRDLLD,1","20,12,RDLDR,1","12,20,DRDRUR,1","13,19,DRURDR,1","7,23,RDRRR,1","11,23,RDRURDRUUR,1","16,21,RURD,1","24,8,UU,1","25,6,RRRRDLDR,1","24,5,RULURULUR,0","27,3,DDLUU,0","27,1,DLU,0","11,25,R,1","25,7,RDLDLDR,2","22,11,R,1","22,12,D,1","20,15,R,1","18,17,RD,1","23,12,DRUURDR,2","16,18,DRURDRD,1","24,42,RRRULLLUR,0","22,14,RRDLDRRUR,2","22,15,DLDRDLD,2","20,16,D,1","20,18,DD,2","27,10,ULDDR,2","13,25,R,1","28,9,RDLDRDRUR,1","25,13,DRUR,2","30,7,UR,1","32,6,DLDLDR,1","30,10,RRUURUR,1","26,40,RULLLUR,0","26,38,RULLLUR,0","21,20,DLDRDLDR,3","22,19,DDDDDRUR,3","15,25,R,4","12,26,RRRR,1","26,36,RULURUL,0","19,21,DDLDRDR,2","26,16,DLLDLDRDLDR,3","23,22,RRDRUR,3","18,22,LDD,4","25,35,LURULUR,0","17,26,URDRRRURDRUR,3","25,18,DRURURDR,3","24,24,RDRURURUR,3","32,11,DLDLDR,4","27,16,URDRDRDR,3","25,20,DRURUR,3","27,21,RURURDR,3","29,21,RDRUR,3","32,13,DRUURDRURDRUR,4","33,11,RRRU,4","34,8,DLDRRUR,1","35,7,DRRDDDRUR,1","38,8,DRRDRRDRD,4","26,32,RULL,0","24,31,URULUR,0","27,14,RURDDRRDDRDRUR,2","32,16,URDRUUR,4","35,15,DRUURDRUURD,4","26,30,RULURULL,0","24,27,URRRURUR,0","28,26,RURDRURDRUR,3","39,12,URRDRDLD,4","29,23,RDRUR,3","40,12,DDDLD,4","32,24,R,3","35,17,RDLLDLLDRDR,4","34,20,RURDRURDRURDR,4","38,16,LDDRURDRUUR,4","41,15,RURURURDRDRD,4","48,15,DLDRRDRDLDLD,4","50,20,DLDLDRDLD,5","51,21,DLDRDLD,5","44,16,RDRUULLLDLD,4","41,17,DDRDRURDRD,4","35,21,RDRURDRURD,4","49,25,DR,5","42,18,RURDRDRURRDLD,4","46,20,DRDLLD,4","33,23,URRDLDRDRUURDRURD,3","45,25,URURDDDR,5","41,21,DRURRDLDRDLD,4","40,23,DRURDD,4","26,0,L,0","27,8,U,1","27,12,R,2","44,14,R,4","37,25,RRRRDR,4","51,25,D,5","35,26,RRRRR,4","25,52,U,0"]},"12":{"sig":"81gsbf","w":41,"h":36,"left":25,"pal":["#4CC2B2","#FCD43C","#2B9E8F","#1B756A","#F2BE22"],"s":["4,0,LDLDLDR,0","4,1,RURDRURDRUR,0","0,9,RULURULURUR,0","3,3,URDRURDR,0","2,6,URURDR,0","7,2,RDRURURURD,0","5,4,RDRURDRURUR,0","0,10,RDLDRD,0","2,8,URURDRURDRUR,0","11,2,RDRURDR,0","13,0,DRURDDRDRUR,0","4,8,LDLDRDLD,0","0,13,DRDLDRDLD,0","9,6,RURURDRURD,0","4,9,DRUURDRURUR,0","5,11,DRURDR,1","6,10,RRURURURURDR,0","16,1,URDRUR,0","13,6,RDRUUURDRUR,0","18,3,RUURURDRUR,0","3,12,DLDDR,0","11,8,RDLLD,0","4,11,DDRRR,0","1,33,URDRUR,2","0,26,DRDLDRDLDR,2","2,34,RDRUUR,2","5,32,ULLLUR,2","2,29,URDRDRURDDR,2","5,34,DRUR,2","6,32,DRURUR,2","7,35,RURDRURDR,3","1,26,ULURULUR,2","2,27,RULURULUR,2","4,28,UURDDRUURDR,2","8,29,ULDDR,2","8,11,R,1","12,34,RDRUR,3","15,35,RURDRURDR,3","9,30,UUURDRUR,2","4,18,ULLUR,4","4,25,RRRULUR,2","11,31,LUURDRUURUR,2","9,32,DRURDRURDR,2","0,21,R,2","3,14,RR,0","5,18,UULUR,4","2,22,RULUL,2","12,31,RURDDRDRUR,3","17,33,RURDR,3","20,34,RDRURDRURDR,3","4,24,RULURULULUR,2","8,13,DLDR,4","6,14,DDRDLDRR,1","3,18,LDL,2","20,3,UR,0","8,26,RRRRR,2","13,9,URRDLDRRURDR,2","18,5,DLDR,2","16,6,DDRRDRDR,0","8,25,URDRURDRUR,2","13,25,RDRURDRUR,2","15,31,RR,3","19,4,DRURURUR,2","23,1,RURDRURD,2","9,12,DDDRURDRUR,1","6,22,URDRDRURDR,2","8,16,DRURDR,4","11,16,RDRUURDRURDR,4","10,13,R,4","10,11,DR,1","13,10,LLDRDDRUUR,2","19,6,RDLDRDR,2","5,20,R,2","5,19,RRDRURDR,2","9,18,RRRRRURDRUR,4","10,19,RDRURDRURDRUR,2","8,21,RRRDRDRUURDR,2","23,3,DLDLDR,2","15,30,R,3","27,35,ULURULURULUR,3","17,18,RUURDR,4","14,28,DRUR,2","15,27,R,2","14,12,DDRURDRDRURDR,4","24,2,DRURDRURURDD,2","28,3,DLDRD,2","15,21,RDRUURURDR,2","15,11,DRURDDR,4","18,31,RULLURULURUR,3","30,3,DLDRDLD,2","20,16,RDRURDR,4","23,5,DRUURRDLDRRDRD,2","21,33,RULLURULULUUR,3","20,28,RDRUR,3","14,24,URDRURDR,2","28,34,URULUR,3","27,8,LULLLLLDRDRURDR,2","18,11,DRDRDRDRR,4","19,11,RDRDRDRURDDDR,4","19,18,RRRRRRURUR,4","20,19,RDRURDRUR,2","21,11,RDRURDRDR,4","21,10,RRRRRUR,2","25,11,R,4","23,33,URDRUULLLURURUR,3","21,27,RRRRULUR,3","30,32,UULLUR,3","30,29,ULURULURULUR,3","21,22,RRDLLLLLUURDRUR,2","27,10,DRUURUR,2","30,9,DLDR,2","20,26,UURDDRRULURRRULUR,3","31,8,URDRURRDLD,2","36,8,DLDLDRDRUURURD,2","37,11,DRURDD,2","39,14,RDLDRDLDRDLD,2","36,14,URRDLDRDLD,2","33,9,DLULD,2","38,17,DLDRDLDR,2","39,21,DLDLULULD,2","37,24,LULD,2","36,25,LLUUULDLULDD,2","27,12,RRRDLLDRRDLLD,2","27,13,DLLDRR,4","30,16,DLDRDLLLLDRRR,3","36,19,D,2","25,20,DRRRRRDLLLLDR,3","22,21,R,2","28,23,DLLDRRDLLDRRD,3","33,24,LDR,2","26,28,R,3","24,30,RU,3"]},"13":{"sig":"r1xznt","w":44,"h":46,"left":27,"pal":["#56B856","#2D9C4A","#6E4422","#87D674","#1F7A38"],"s":["15,7,DLDRDLLD,0","12,11,DLDLDLD,0","8,15,DLDLDR,0","16,8,DRURDR,0","12,13,RURURDRUUR,0","18,6,ULDLDR,0","18,7,RDRDRURDRUR,0","9,16,RURURDR,0","8,17,DRURDRUURDR,0","19,5,DRDRURDRURDR,0","7,19,LDRDLDRRUR,0","13,14,RURDRURUUR,0","20,5,URDRURDRUUR,0","18,10,RDRURD,0","8,20,URDRUR,0","9,22,DLLDRDLD,1","26,3,RDLLDDRD,0","10,21,DRUURUR,1","13,16,RURD,0","26,5,RD,0","28,3,URDRUR,0","18,12,RR,0","12,18,R,0","30,4,LLD,0","0,44,URURUR,2","3,40,RURURUR,2","5,40,RURURURDR,2","1,44,DRUURURUR,2","18,13,R,0","21,12,RURURDRURDR,1","14,17,RDLDRDLLDLDRD,0","20,13,RRDLDRDLDRD,1","9,24,DRUURRDRDLDRD,1","42,3,LULDLULDLU,1","39,1,LLULDLDRDLD,1","40,4,RDLDRDLDRDLD,1","42,4,RDLDDDDDLDLD,1","36,4,RRRDDDDDDD,1","41,12,DLDRDLDRDLD,1","34,1,DLDRDLDRD,1","11,24,DDLDRRDR,1","33,1,LD,0","35,5,RRRDDLULLDRD,1","38,8,DDDLDRRD,1","16,15,DDRUURURRD,0","19,15,DLDRD,1","20,16,DDRDR,1","31,3,RDD,0","8,26,RDL,1","16,18,RRDLLDRDLDR,1","7,27,DRDLDR,1","29,5,DLD,1","27,7,DRD,1","14,21,RDLDRD,1","14,24,DRDLD,1","33,8,DRURD,3","34,7,LULD,3","37,8,DDLDLDRD,3","23,12,DDDRURD,1","35,10,LDLULD,3","24,9,RURDRDRDRURD,0","39,14,DDLULD,1","31,4,DLDRD,1","24,12,DRURDDD,1","9,28,DDRUURD,1","30,7,LDDRURD,1","18,20,DRUURDR,1","31,10,DDLDRDLD,3","37,13,RDLLD,1","7,31,RDLDR,1","8,36,LUUR,1","8,35,RDRUR,3","10,37,RURURDRURULURUR,1","27,12,DD,1","9,32,UR,1","23,16,RDLD,1","34,12,DRDLDRDRDRDLDR,1","16,25,UURD,1","39,17,LDRDLDLD,1","40,19,DLDLDR,4","19,23,RDRUULLLD,3","29,12,LD,1","29,13,DLDLDRDLDLULD,3","24,18,DLDLDRDLD,3","29,15,D,3","9,33,DRRULURUR,3","33,12,LD,3","33,13,DLDLDLDLDLDRD,1","33,15,DLDLDLDRDLDLD,1","34,16,DRDLDRDRDLD,1","33,17,DLDRDRDLDRDLD,1","12,38,URDRURURURDRUR,1","15,38,RUR,1","17,38,RURDRURRULURURD,4","14,28,RURURUR,3","18,24,RDR,3","32,20,DLDRDLDRDLDLULD,1","12,29,RRR,1","11,30,RRDRUR,1","24,20,D,3","16,28,DRUUR,3","30,22,DDLULULD,1","27,21,RULULLD,1","25,21,RDLLDLDLDRDLDR,1","32,26,DRURURURUURDRRDLD,4","38,26,LDLDLDLDLDLULD,4","24,24,DDRURD,1","21,25,DDLDLDRDLDRDLDR,3","26,23,LDRRRDLDRD,1","21,28,DDDRUUURDRUURD,1","37,24,DLDLDLDLDLULDLD,4","19,36,RUURUUR,1","23,36,DRURDRUR,4","28,36,ULUR,4","29,35,URULUR,4","40,21,D,4","18,26,RR,3","26,27,RDR,1","29,27,R,1","26,28,DR,1","29,28,R,4","18,29,DLDRDLDRDR,1","25,29,DR,1","28,29,RDLLDRRR,4","23,30,RDR,1","23,31,D,1","12,32,RR,3","28,32,LLLLDRRRR,4","31,33,UR,4","12,34,UR,3","16,33,DR,1","26,34,LLDRR,4","9,39,L,2","8,40,L,2","6,41,R,2","6,42,L,2","5,43,L,2","4,44,L,2"]},"14":{"sig":"1pk9t8s","w":51,"h":53,"left":20,"pal":["#FCD43C","#F2BE22","#D49812","#F59E42"],"s":["26,0,LDRDLDLDL,0","24,0,LDRDLDL,0","23,5,LULDLULDL,0","22,6,LDDLDDLULD,0","22,1,DLDLULDLDLD,0","22,0,LDLLLDL,0","17,3,LULDLLD,0","12,4,LDLDLDLDLD,0","6,9,DLDRDLDRDLD,0","10,7,DLDLDLD,0","4,12,DLDRDLLD,0","7,12,DDRURDRURD,0","3,16,RDLLDLDR,0","12,5,RDLLDRRD,0","6,15,RRRDLDR,0","14,4,RRDLLD,0","8,12,URDRUR,0","9,10,RURDRDRURDR,0","11,8,RDRRUURURD,0","11,12,RDRURDRURD,0","17,6,RRRDLDLULD,0","6,16,RDLDRDLDRDLD,0","5,16,DDLLDRRD,0","1,20,RDLDLDRD,0","0,24,DRDLDR,0","3,20,RDRDLDRDLD,0","3,21,DLDRDLD,0","3,25,DLDRDLDR,0","29,0,LLD,0","8,18,DRURURD,0","10,15,DRURURDR,0","14,14,RDRURURDDLD,0","18,16,DLDRD,0","15,10,UURDRDLDRDR,0","1,28,LDRDR,0","12,16,DRURDRURD,0","10,19,RDLDRD,0","8,20,RDLDLDLDRD,0","5,25,RDRDLDR,0","10,22,LDLDRDLD,0","4,26,RDLDRDLDLDR,0","14,20,RURULLDLULD,0","12,20,RDLDRDLDRDLD,0","17,19,DLDLLDRDLDRD,0","2,31,LDRRDLLDR,0","5,30,DRUURDRUUUR,0","18,20,DLDLD,0","18,11,RD,0","11,23,LDRDLDRDLDLD,0","3,34,RUURD,0","2,35,RRDLLDR,0","9,30,RDLDRDLDRD,1","7,31,RDLDRDLD,0","5,34,D,1","6,32,DDD,0","4,37,DLDRDR,1","5,36,RRD,1","17,25,RULLDDLLDRDLD,1","5,37,RDLDRDR,1","12,27,DLDDDDRURDR,0","8,35,RDLDRD,1","13,26,DDDLDRRDRDR,0","16,27,DRUURD,1","19,26,DDLDRDLDRD,1","20,28,DDRDLDRRD,1","5,41,DRURDR,1","11,33,DRURDRURDR,1","6,43,RDRURURDR,1","8,45,RURDRUR,1","9,46,RDRURURURDR,1","11,48,RURURDRUR,1","16,33,RDR,1","13,48,DRURDDRUR,1","7,39,URDRDLDRR,1","17,50,DRUURDDR,2","20,52,RURDRURDR,2","10,36,DRUURDRUR,1","16,48,URDRUR,1","19,48,RDDRURDR,2","15,30,URRDLDRDRDRDRURDR,1","12,43,RRULLLURUR,1","13,41,RURDRUR,1","12,37,RDLDRRURDR,1","15,44,UURDRUUR,1","16,45,URDDR,1","14,36,DRUURDRUR,1","23,33,DRDRDRDRDLD,1","19,46,ULUR,1","20,47,RDRUR,2","28,49,LLLLDRDRDRUR,2","28,52,RURDRUR,2","32,52,RURUR,2","20,46,UURDRURULUR,1","21,46,RRURDRUR,2","35,51,RURRULLURU,2","19,39,URDRURDRURDRUULLLLLLLLLDRDRDR,1","18,42,DRUUR,1","39,49,RULLURR,2","41,48,RURURURU,2","46,44,ULURULUR,2","41,47,URURURU,2","47,43,URULURU,2","49,41,UURU,2","41,45,URURURULU,2","40,46,LURULU,2","38,46,LURULU,2","38,43,U,2","35,49,LURURULURU,2","41,43,LU,2","39,42,URRDRU,2","33,50,LURULURRU,2","26,50,RRRRRUU,2","30,49,LURURU,2","32,43,DRURDRURU,2","23,49,URURDRRRURURURULURU,2","37,42,ULULDDLU,2","34,45,LDLU,2","34,40,LDLU,2","26,46,DRURURUUURURU,2","48,15,ULU,3","46,14,ULU,3","43,13,DRU,3","44,12,LUR,3","45,11,RDR,3","42,15,UUUU,3","42,10,LUR,3","43,9,DRU,3","46,9,DLU,3","41,8,RRR,3","44,6,DRDR,3","48,13,UULU,3","46,7,ULU,3","48,8,LDR,3","48,10,RU,3","19,35,RRRRDR,1","18,36,RRRR,1","28,37,DRDLLDR,1","10,38,RDLDR,1","30,39,RR,2","20,40,RRRRRRDR,1","29,40,R,2","21,41,RRRRDLD,1","28,41,R,2","21,42,LDR,1","26,42,RRDLLLDRRR,2","32,42,R,2"]},"15":{"sig":"1v03aru","w":49,"h":35,"left":19,"pal":["#2359A8","#3A7BD5","#5D9CE6","#A8CEF5"],"s":["47,19,ULURULULUL,0","48,19,DLDRDLDRDL,0","43,14,DRDRDLD,0","48,25,LDDLDLDL,0","44,13,LLULD,1","45,18,DRDLDRDLDRDL,0","43,16,DLULDLD,0","40,13,UULDL,1","40,16,LDLULDLULU,1","38,11,ULDDLULDLUL,1","36,10,LURRUL,1","36,7,ULULUL,1","33,5,DRDRDLDDLUL,1","33,3,LULDLDRRDLLD,1","30,2,ULDLULULDL,2","27,2,LLDRDLD,2","41,21,ULURURR,0","31,6,RDRDLL,1","25,0,LDDLUL,2","31,7,LDLUL,1","29,3,LLD,2","44,19,DDLD,0","44,22,DLDRDLD,0","42,15,UL,0","39,13,LL,1","29,4,LDRDLL,1","41,15,LULDLULDLUL,1","36,13,LLDDLULDLUL,1","32,10,DLUULDDLD,1","43,20,ULD,0","42,21,DLDRDDL,0","41,24,LDLULDL,0","24,3,DDLUUL,2","22,2,LULD,2","19,1,DLLDRD,2","38,18,RDDLULDL,0","27,7,LDRRDRDLDL,3","44,30,LDLUL,0","33,12,DLULDL,1","45,25,RDLDLDL,0","43,27,LULDLULDLULD,0","43,29,LULDL,0","40,28,LDLULDLULD,0","35,17,LULDLULDL,1","27,9,DLULULD,3","37,18,LDLULDLULDL,1","31,18,LDLULDL,1","40,21,DDLUULDDLDL,0","28,12,DRDLDRRDLDL,1","28,16,LDDLDL,1","22,4,DLUULD,2","19,3,DD,2","27,5,LDLLLLD,1","25,7,LLDLD,3","23,9,D,3","37,21,DLDLDLUL,0","35,20,LDLULDLULD,1","27,12,LULULDLDL,3","36,21,LDL,0","33,22,LLDLUL,1","20,5,DRDDDLUULDL,2","27,13,DDLUULDDLUL,1","32,23,DRDRDLD,0","17,4,LULDLD,2","13,5,DRDLLDRDLD,2","19,6,LULDLULD,2","18,7,LDLDRD,3","16,7,LDLDDLD,2","15,9,DRDRDRUUURD,3","22,10,DLULDLD,3","35,25,RDLDLD,0","25,12,LDLLLULD,3","41,31,DLUULLDRDLL,0","26,17,ULDDLDL,1","11,9,DDRDRDL,2","22,14,LDRRDRDLDLD,1","29,21,ULLDRDLDRRD,1","37,30,DLULDL,0","26,20,LDRDLDRDRRD,1","10,11,DRDLD,2","22,16,DLUL,1","30,24,RDRDLDRD,1","33,28,DRDLDLUULUL,0","36,33,ULD,0","35,34,LUULDDLUUL,0","17,13,DRURDRDLDLULDLULD,1","24,20,LDRDLDRDRD,1","15,11,LDRRDLLD,2","29,25,RDDLDLULDLD,1","29,26,LLULDLD,0","21,18,DLUULDLULDL,1","22,20,LDRDLDRDRDRD,1","16,17,LDL,1","30,29,LDRRDLDL,0","29,31,LUULDLD,0","27,31,DRDRDLL,0","27,33,LULDLULDL,0","26,34,LLLLLUL,0","20,20,DDDLULDLULD,1","19,19,LDRDLL,1","17,19,DLDLDLULD,1","16,19,LDLULDLDDLUL,1","14,15,LULLDLDRDL,2","20,34,L,0","25,28,LULULULULDL,1","19,24,LDLULDL,1","12,17,URRDLDLDLDL,2","25,29,DDL,0","23,28,LULULDLULDLUL,1","7,12,DRURD,2","9,14,DLULDLU,2","6,13,LDLDRDLDRDLD,2","3,15,DLDRDLDRD,2","1,17,DDLDRRDRDLD,2","24,30,ULDLULULL,0","9,16,LDRD,2","7,16,LDRDRD,2","6,18,DLDLDRDLDLD,2","7,19,DLD,2","15,23,DLULLLD,1","20,29,L,1","18,28,LDRD,1","23,31,LLULLDLDRDLDLUL,0","16,34,LULDLULDLULDL,1","15,26,LULULDL,1","16,27,LDRDL,1","13,26,LLDRDLDRDL,1","0,21,RDLDRDRD,2","0,24,DRD,2","10,22,DLUULDLLDLD,1","4,24,DLDLD,1","13,27,RDLDRDLDL,1","16,31,DRUULLDLDL,1","12,32,LULDLDL,1","10,24,DLULULDLD,1","5,25,DLDLDL,1","8,26,RRDLDRDL,1","10,30,LDLDLDLUL,1","8,25,LDLDLDLDLL,1","4,31,URURURRUL,1","22,0,R,2","1,29,UUL,1","7,31,LURRUL,1","2,30,RD,1","20,31,D,1","22,32,L,0","30,33,RDL,0"]},"16":{"sig":"ekl8gn","w":36,"h":49,"left":32,"pal":["#F0DEC2","#DEC59E","#F29DA8","#C2A378","#222129","#E56674"],"s":["30,2,DLULDL,0","29,1,LULDDLDLUL,0","26,4,RDLLULUL,0","24,7,LURULU,0","28,6,URRULL,0","30,6,LDRDLDRD,1","22,5,DDDL,0","26,0,DL,0","29,10,DRDLDRDLD,1","26,9,URULUR,2","28,7,D,1","27,12,URULUR,2","26,10,DLULDDRRD,2","28,12,DDDD,1","25,17,RURULURU,2","29,16,DLLDRDLD,1","24,9,RUUU,0","20,13,URURULUR,0","24,8,LDD,0","25,13,LDRDLD,2","20,14,RURU,1","23,11,DDDDDD,1","22,14,DLLD,1","22,16,LDLDRD,1","25,19,UR,2","26,19,DL,1","22,19,UU,1","24,17,D,2","27,21,LLDRDLDRD,1","27,22,RDLDRDLDL,1","29,25,URD,1","31,24,DRDLDRRDRD,1","29,28,RDRUR,3","32,31,LURUR,3","30,26,DL,3","33,30,RDLDLLD,3","29,26,LDLLDLULD,1","35,31,DLDRDLDRDL,3","24,22,DDLULDL,1","29,29,DRDLDRDLD,3","21,20,RRRDLLDR,1","25,25,DLULD,1","21,21,DDLDLULDL,1","28,32,ULURULUR,3","32,33,RDLD,3","20,22,LURULUL,1","22,25,DLULDL,1","19,25,LDLULDLULD,1","30,37,RULURUL,3","16,23,RURUU,1","16,24,LULDLDLULDLULDLUL,1","17,19,LDRDLDL,1","23,27,LDRDLDLULDLULDLUL,1","28,33,DL,3","27,32,DLDLDRDLD,3","23,31,URUR,1","29,35,LLDRD,3","29,36,DDLD,3","26,29,DDDL,3","28,40,RURUR,3","25,30,DLD,4","23,33,RR,4","31,39,DLDLD,3","21,27,DLULDLULDL,1","16,27,LDLULULDLULDLULDL,1","12,22,DRURURU,1","14,20,LDLU,1","14,19,LL,1","8,1,RULLDLD,0","5,2,DRDLDRD,0","5,6,DRDLDRD,0","5,10,DRDLDRDLD,0","12,11,UUUUULLLLLURRURDRU,0","10,12,LDDDRUURDDRUUULULLLLDDDDLD,2","12,16,LLLLLDLD,2","13,17,DRURULU,0","13,16,UURURULU,0","10,19,RURULLDLULDL,0","27,37,LDRDLD,3","27,40,DRDLD,3","24,34,DLULULD,3","11,20,LLUL,0","23,32,LULLD,4","24,36,DLULULDD,3","22,37,DLD,3","11,21,DDL,1","19,31,DLULDL,1","20,33,LDLULDLUL,1","20,34,D,3","10,22,ULDLDL,1","6,23,DLD,0","4,24,DLD,0","15,30,ULD,1","25,38,DLULD,3","22,39,DLDRDLDRD,3","29,44,ULD,3","28,45,L,3","27,44,LULD,3","16,30,DLDL,1","25,42,RULULLDRDLDRD,3","23,44,DLDRDRUR,3","18,46,RDRURDR,3","13,28,LDRD,1","20,36,DL,5","11,28,LDLULDL,1","7,28,LDLULDL,1","11,29,DRD,4","19,35,DL,5","18,35,LDL,5","6,25,RDLDL,1","14,33,L,1","1,28,DDRU,0","20,38,DLDRDL,3","19,38,LUL,5","16,35,LULLDRDLD,5","4,34,URULURULL,1","11,31,DRD,4","3,31,DDLUUL,1","15,36,DRD,5","10,31,U,4","18,39,DLULDL,3","9,32,UU,4","10,32,D,4","6,33,UURDRUULL,1","20,42,DLULULDLUL,3","12,34,D,1","2,35,LD,1","17,43,RDRDRURD,3","18,45,LULULUL,3","14,37,DLDL,1","12,36,DDLULDL,1","9,33,LLDLLDLD,1","15,38,DLDLD,3","18,47,DLUL,3","14,44,RDRDR,3","14,43,LULDLUL,3","11,33,DDDLUULLD,4","5,43,RULULDL,1","5,36,DRUURDRD,1","7,37,DRDRDLD,1","4,39,RURDRD,1","11,39,LDRDLLDLD,1","15,46,DLUUL,3","13,44,LDLULULD,3","13,46,DLUL,3","9,46,RUL,3","7,8,U,0","8,7,RRDLLDRRRDLLL,2","11,7,D,0","7,10,U,2","8,15,UUU,2","15,15,U,0","7,19,DRD,0","3,27,L,0","0,36,U,1","9,37,UU,1","8,44,DL,3","24,45,RRD,3","6,44,RUUULULL,1","13,13,UUURULUUUULU,0","33,35,DLDRRDLLDRDLDDLDL,3","1,37,DRUURDRDLDLDRD,1","12,3,LULDLULDDLUU,0","0,31,DRDLDRRRD,1"]},"17":{"sig":"uqkskl","w":48,"h":34,"left":31,"pal":["#946138","#6E4422","#DEC59E","#F0DEC2","#C2A378","#222129","#BA8456","#E86A78"],"s":["42,6,LULDL,0","41,10,DRURULURUL,0","44,9,DDLDLD,0","45,11,DLDLDRD,1","41,7,DDLUUL,0","40,10,DLULDL,2","45,13,DRDLDRDRD,1","39,9,ULDLDLD,2","38,6,DLDLDLUL,0","37,6,LDLULDLDL,2","46,18,DRDLD,1","36,5,LULDLDLDLULDLULDL,2","47,21,DLDRDL,1","34,3,LDLDLULDL,2","33,2,LDLULDLDL,2","45,17,DLUULUL,1","28,5,LDLU,2","30,1,LLULD,3","38,4,LDRR,0","41,12,DDDL,0","45,19,LDRDLDRD,1","34,9,LDLULULDL,2","29,8,LDLULUL,2","42,16,DRDLDRDLD,1","43,21,DLDRRD,1","45,24,DLDRDL,1","41,16,LDRDLD,4","41,19,DLDL,4","41,21,DDDRRDL,1","40,13,ULDLULDLUL,2","34,10,RDLDLULL,2","31,10,LDLULDLULULULULDL,2","26,0,DLULDLULDL,3","21,0,LDL,3","29,2,LL,2","40,14,LLLDLULULDD,4","39,15,LDRDLD,4","35,15,DLD,2","28,3,LLULDLULDL,2","22,2,LDLULDLU,3","18,1,LDL,3","46,25,RDLD,1","32,12,LD,5","27,4,LLDLULDL,2","22,4,LDLULDLUL,3","17,3,LDLU,3","25,6,L,2","23,6,LDLULDLULD,3","15,2,LDLDLDRDLD,3","14,4,DRDLDLDLD,3","33,13,LDLD,2","39,18,DDLULUL,4","40,22,DLUL,4","38,21,LULULDLULDLDLDRDL,4","43,26,LDRDRR,1","46,28,DLDLULDL,1","45,31,LL,1","42,31,LUL,1","39,30,URUL,1","38,29,UURURDRUUL,1","33,14,DDL,5","30,12,DLD,5","29,12,LDLULUL,2","25,10,LULDLULDL,2","30,14,DL,5","36,21,LDRRDRDRDL,4","38,26,LDDLDLULDDLDLULDL,4","36,16,RDLLDLLULDDLDL,2","31,32,LLDLUL,4","28,14,DLUL,2","26,13,LULULDLULD,2","37,24,DLDDLULDL,4","27,33,L,4","31,16,L,5","34,21,LDRDLDL,4","31,18,ULDDLDL,2","35,23,RDLDL,4","29,18,UULDLULUL,2","25,14,LULDL,2","17,5,LDRDLLD,3","20,9,ULD,3","28,18,DLULULULUL,2","33,25,DLULULUL,4","19,10,LULDLULD,0","30,22,ULDL,4","20,11,LDRD,0","24,17,DRD,2","18,12,ULLLLUULDL,0","23,16,DDLULDL,2","22,13,LDL,2","22,15,DL,2","32,27,DRDLLUL,4","21,15,LDDLDL,0","30,25,DRDLLULDLUL,4","19,13,DDDLDLDL,0","11,5,DDLU,3","28,23,L,2","26,21,RD,5","10,5,ULDL,6","29,24,DLULDL,4","26,22,DL,5","24,19,LD,5","30,30,ULULDL,4","29,30,DLUL,4","22,19,LLDL,2","19,19,LDLDRDLD,2","17,19,LLULD,0","18,15,UL,5","26,19,DLLD,2","25,21,DLD,5","11,8,LDRDLDLULD,3","18,13,LUL,5","13,13,RRRDL,0","9,6,LDLUULD,6","9,7,DL,3","9,9,L,3","5,6,DRDRDLDL,6","7,10,DDRDLDL,3","4,7,DRDLD,6","15,12,LLULLDRDLDRDL,5","21,20,RD,5","23,21,DLD,5","26,32,LDL,7","23,23,DL,5","13,15,URDRRRDL,0","16,17,LULDLULD,0","3,9,DDLDRDLDLD,6","24,32,LDL,7","20,23,UURD,2","22,32,L,7","21,33,LUL,4","26,27,DL,7","19,21,DDLDLDRD,2","26,29,L,7","27,31,LUL,4","25,31,LUL,7","23,31,LUL,7","10,12,LDRDLLDLDRDLD,3","26,24,LDLLLLULLDRDLDL,2","16,20,LDRDLDRDL,2","24,29,L,7","10,15,LDRDLDLDL,3","24,26,RDLDL,7","6,11,LLD,6","21,29,RUL,7","14,20,DLULDLULDLUL,2","6,13,ULDLDRDLDRDL,3","3,14,DLDLDLDRDLDRDLD,6","3,16,DLDRDLDRDLD,6","6,15,DDDDD,3","7,20,DRDLDRDRUURD,2","21,26,RRDLLLDL,2","20,30,DL,4","17,26,DLUULDLULDLULDL,2","20,29,LDLUULDLULULDL,2","18,31,LULDLUULDLULUL,2","13,27,LLL,2","19,33,LULL,4","11,22,RDLDLDLD,2","1,22,DLD,6","5,18,LDRDLD,6","1,24,RURURRURD,6","9,27,DDLDLDLULDLUL,0","6,23,DRDLDRDRDLDLULDL,0","6,27,LULDDLDLD,0","5,25,L,0","1,29,URURUL,0","5,24,ULDLDL,0","18,8,LL,3","13,19,LLLURU,2","13,18,L,0","14,24,LURUL,2","0,26,RDL,0","41,28,RDL,1","3,31,L,0"]},"18":{"sig":"1u3so07","w":43,"h":41,"left":33,"pal":["#6E4422","#946138","#DEC59E","#F2A326","#C2A378","#BA8456","#F7EBD6","#222129"],"s":["1,32,DRURDR,0","5,33,ULUR,0","3,31,LURURDRU,0","6,32,URULURULU,0","5,26,LDRDL,0","1,31,LURURURU,0","6,24,UUULDLDRDLDR,0","0,29,URURURU,0","0,27,URURU,0","3,24,ULURURUR,0","8,28,RULURULU,1","8,29,RDRURDRU,0","1,21,DLDRDLD,0","2,21,URULUR,0","13,33,ULULDLU,1","3,17,RURUR,0","16,33,ULDLU,2","13,31,RULURU,2","11,33,RDRD,1","15,35,ULDDR,0","14,39,RULUR,3","13,37,DLDRDRRR,3","17,40,ULURU,3","7,27,U,0","16,37,UR,3","18,37,RDRU,0","18,36,RURDRUR,4","21,38,URDRUR,0","22,36,RUR,4","18,35,LLURURDR,4","15,31,URDR,2","10,28,RULU,1","6,26,URUURUR,0","12,28,UULU,1","10,25,ULURUR,1","13,28,URU,2","4,19,URDR,0","5,17,RURU,0","7,22,URULURU,5","20,34,RURDRUR,4","24,34,RDRURUR,4","12,25,RULLURU,1","16,27,LDRDL,2","19,33,RU,4","17,32,RRURR,2","21,32,RURDRU,4","18,27,LDRDLDRD,2","9,21,RURDRUR,1","9,17,DRDLD,5","14,25,URDRURU,2","18,25,LDLL,2","24,36,RRRURURURD,4","18,26,RURDRU,2","25,37,RDLDR,3","25,40,RRURDR,3","28,37,LDRRDRD,3","31,33,ULURULUR,0","32,32,UURULU,0","13,23,RULURUR,1","20,30,LURULUR,2","22,29,DL,4","21,29,URU,2","10,17,URDRURDR,6","25,33,RULU,4","39,34,ULUR,0","40,33,RULULURU,0","37,33,ULULU,0","36,29,DRDRUUR,0","41,31,RULURU,0","41,26,DLDR,0","36,25,DRDLDRD,0","38,28,RULURRU,0","42,27,UULURU,0","6,18,RURURULURUU,0","23,30,URDRU,4","42,22,LDLDLDLLU,0","38,24,URURURULU,0","15,21,DRUU,1","18,24,URDRUULU,2","23,28,RU,4","22,25,DRD,2","10,15,RULURU,6","10,12,URURDRURDRURDRUR,6","40,18,LULULU,0","28,29,DLULDD,4","34,29,RUUUU,0","34,28,LURULU,0","34,25,URULURU,0","36,23,D,0","37,23,ULU,0","27,31,DRURU,4","29,29,ULURU,4","38,22,ULULU,0","12,15,UUUR,6","25,28,URDRUU,4","28,26,U,4","13,15,UUR,7","24,26,ULURULU,2","14,12,RDR,7","21,24,RUU,2","21,23,UU,3","20,21,URU,3","31,28,LURRULU,0","32,25,URULURU,0","30,26,ULURRULU,0","34,21,URU,0","17,22,RULUUUULULLUUR,2","24,22,ULLUU,2","18,16,LULUR,6","19,18,DRURR,3","36,17,DRDRDRU,0","25,24,DDR,4","26,24,DR,4","19,20,LUUURU,1","17,9,LLLLLL,5","12,8,RURDRURDR,5","26,23,LU,2","20,17,RUUUU,1","20,16,ULURULUR,6","26,22,ULU,1","29,23,LDLU,0","23,19,U,3","27,22,URDRURU,1","23,20,RU,1","25,19,ULURU,6","23,17,URULU,6","36,16,U,0","22,17,UU,1","22,14,URU,6","32,21,LURU,0","18,15,UULURURU,6","35,18,UUU,0","33,18,DR,0","34,18,ULURULU,1","22,12,LURU,6","20,11,URULUR,5","13,6,LURURDR,0","14,6,RRURDRUR,5","19,4,RDRUR,5","9,8,LURURDRU,0","8,6,LURULLUR,0","6,2,RURDR,0","8,3,RDDRU,0","10,2,DR,0","17,7,R,5","6,0,LDR,0","24,14,UURULUR,6","23,11,U,6","29,20,LLLUURDRU,1","26,16,RU,7","26,17,RRRDDRU,6","25,15,RU,7","25,14,URU,7","30,17,U,6","32,18,LURULURU,1","22,9,RU,5","22,8,URULUR,5","27,14,UUR,7","29,16,LURU,6","28,14,UR,7","30,15,URULULURU,6","30,9,LDLDLULULL,6","25,8,RURDRURDR,1","24,8,URULURR,5","33,13,U,1","32,13,ULU,6","28,6,LL,5","27,5,RURDDRURDR,0","31,7,RRDRUULU,0","32,5,U,0","35,6,ULULULURRDRDRUU,0","11,5,URU,0","31,3,LDR,0","18,8,RURRULL,5","27,9,R,6","14,18,LLDRRRRULU,6","15,23,R,2","35,2,URUR,0"]},"19":{"sig":"pwaffy","w":54,"h":45,"left":26,"pal":["#5EC2E6","#5D9CE6","#3A7BD5","#222129","#B6D5F5","#2359A8"],"s":["17,0,DLULDLD,0","13,2,DRDLDRD,0","20,2,LULDLDLULD,0","17,4,DLULD,0","15,6,RRRURULUR,0","20,0,DRDDLD,0","29,1,DLULULDLD,0","25,3,RURDRRDLLD,0","24,1,DLDRD,0","22,3,DLDLDLDRDR,0","22,5,DLDRD,0","24,5,RURDD,0","20,9,RDLDRD,0","23,8,DLDRD,0","22,11,DRDRDLDR,0","22,13,LDRDLD,0","18,14,DRURD,1","17,15,LDRDLDRDLD,1","15,15,DLULDLDRD,1","12,18,DRDLDRD,1","11,16,LDRDD,1","11,20,DLULDLU,1","6,19,LDRDRU,1","4,20,DRDRDL,1","3,21,DLDLD,1","4,22,DLDLDLDLDR,1","4,24,RDLLD,1","2,26,DRDLD,1","29,5,LD,0","7,22,RDLDLDRD,1","1,28,LDRDLD,1","9,19,RUL,1","4,26,DRURDDLLD,1","3,29,DLDLD,1","7,18,DRU,1","9,23,URDRURD,1","14,17,RDLDRDLD,1","18,16,RRDLLDR,1","8,24,RRR,1","8,25,RR,1","17,20,RDLDRDLD,2","7,27,DR,3","8,26,DR,3","9,26,RDR,3","0,32,DRDDRDRUR,1","2,34,URDRURDR,2","11,26,URURDRURD,3","3,37,RURURDR,4","3,38,LDRDLDR,4","3,42,DRUR,4","5,43,DRURDRUR,4","9,44,RURDR,4","4,41,RULUR,4","4,38,RURDR,4","7,37,RDRURDRURDRDRURDR,4","6,42,RULUR,4","6,39,RRDDDRUR,4","10,42,RURDDRDR,4","15,21,RDLDRDDR,1","9,28,R,3","4,30,DDRUUURRDLDRDLDR,1","20,18,RURDR,2","22,16,RR,0","23,17,RDRUR,2","8,29,R,3","10,29,R,3","12,26,DRURDRURDR,2","17,26,RUURURDR,2","9,40,URDR,4","18,19,RRDLDDRURUUR,1","11,39,RDRDDR,4","14,43,RDRUR,4","17,44,RURDRURDR,4","25,14,DDRUURDR,2","7,34,RURDRURDRUR,2","7,35,RDRURDR,4","11,35,RDRDRURDR,4","16,38,RURDRUR,4","8,30,RR,3","8,32,URDRURUR,2","11,32,RURDRUR,2","22,20,DRDLLDRDR,2","23,23,RDRURDRURD,2","13,28,LDRDRURDRDR,2","14,28,RRDRURURUUR,2","17,30,RURUR,2","14,41,URDDRUUR,4","17,39,RDRURURUR,4","27,16,DRUR,2","29,15,RDRURDRD,2","23,20,URDDDR,2","34,16,DRRDLD,2","17,42,URDRURDR,4","20,40,RDRDDRDR,4","21,39,RDRDRUR,4","23,42,RDRDRURDRUR,4","22,38,RDRURDRDR,4","26,18,RDLLDR,2","21,25,RDLLDRDR,2","22,27,RUURDRURDR,2","27,25,RDRURDRURD,2","25,21,RDRUURDRUR,2","29,44,RURULLUR,4","28,22,RDDRURDRUR,2","13,34,RURURDR,2","28,18,DRUURDDRDR,2","17,32,RURURURDR,2","22,29,RURUR,2","13,35,RRRDR,4","32,17,LDRDRURD,2","15,34,RRRURURUR,2","17,35,RDRUR,4","19,34,RURUR,2","20,36,RURDRDR,4","22,31,RURURURUR,2","21,34,RURURURUR,2","26,29,RURURDRUR,2","30,22,URDRURUR,2","33,22,RURURUR,2","37,18,RDRRDRD,2","42,21,DR,2","24,33,RURURURUR,2","25,41,DRURDRUUR,4","37,20,RRDRDRDR,2","34,23,RURURD,2","38,21,DRDRD,2","23,35,RDRDR,4","26,38,RDRURDR,4","30,40,RDRUULULUR,4","23,34,RRRURURUR,2","29,30,RURURUR,2","33,24,RDLDRDRUR,2","25,35,RDR,4","43,23,DLLDLDLD,5","36,23,RRDRDLD,2","27,37,RUR,4","35,24,DRURDDD,2","38,27,DLDRD,5","29,32,RUR,2","31,30,RURURD,2","27,34,RUR,2","27,35,RRRDR,4","29,34,RURDDRUR,5","32,42,DRURRURULUR,4","37,41,URULULLUR,5","39,40,URURUR,5","32,33,URDRDRUR,5","34,32,R,5","36,27,DDLDLDRR,2","36,30,RDR,5","36,32,RDRURUR,5","33,41,RULURULURUR,5","40,27,RURURDR,5","32,38,UURURRR,4","36,34,RDRUR,5","39,33,RURURDRURDR,5","39,28,DDRURDR,5","36,36,RDRURURUR,5","38,38,RURURURDR,5","40,28,RRDRDRUR,5","41,33,RDRDR,5","42,27,RDRUR,5","43,33,R,5","53,17,DLDLDLD,5","52,20,DLDRDLD,5","49,21,DRDLDRDRDLD,5","48,22,DLDRDRD,5","51,27,DLDRDLDRD,5","46,24,LDRRDRD,5","49,27,DLDRDLD,5","49,31,DRDRDRDLD,5","52,36,DLD,5","51,39,R,5","45,26,RDRDLD,5","47,29,DLDRDRDRDRDLD,5","46,32,DRDRD,5","50,36,D,5","45,35,URD,5","9,17,L,1","44,24,D,5","45,30,D,5","47,35,DRDRDR,5","53,39,D,5"]},"20":{"sig":"1rptdhb","w":51,"h":44,"left":27,"pal":["#E87E26","#FCD43C","#C65E14","#F59E42","#5F348C","#2B2830","#8352B5"],"s":["48,11,LULULULD,0","46,11,LULDL,0","43,9,DLULDLULD,0","47,14,LURUL,0","49,12,LDRDLDL,0","46,15,LULDDRD,0","50,15,LDLLLDRDLDLUL,0","43,7,DLULDL,0","45,13,ULDLUL,0","39,8,URULLDLULD,0","42,11,LDLULDL,0","35,6,DLDRDL,0","38,8,DLULDDLD,0","42,13,LD,1","49,17,LDDLDLDRDRDL,2","49,22,ULUR,2","47,24,LDLDLULDL,2","50,20,ULURU,2","37,10,RDLLD,0","37,12,DLDLUULDL,0","42,14,RDL,1","41,15,L,1","43,16,L,1","43,19,RDL,0","45,20,DLDRRDLDL,2","44,23,LDLDL,2","40,13,DLD,1","39,13,LD,1","37,14,DRD,1","41,16,LLD,1","34,10,DLDLDLUL,0","44,17,LDL,0","42,17,LDL,1","42,19,LLD,1","41,22,RRULULDLD,0","33,8,DDLDLULDLD,0","33,7,LDLDL,3","37,16,DRD,1","39,18,DLL,1","36,15,DD,1","35,15,DLUULDLUL,0","39,20,LDRDLDRD,0","30,13,LDRDRDLD,0","37,18,LDLUL,1","35,17,LLULDLDLDRD,0","41,26,DRRDLDRDLDR,4","37,20,LLDRDLDRDL,0","44,29,DDRDLDRDL,4","31,1,DRURUL,5","29,4,DDRURULUR,5","28,6,DRDLDL,5","37,21,DDD,0","33,18,LDRRDLLDLD,0","28,11,DLULDL,5","27,10,L,5","42,23,LDLDDL,2","28,13,DLULD,5","24,11,RU,5","41,28,DLUULD,4","29,15,DDDDDRDL,0","25,13,DLULDL,5","33,21,RDLLDL,0","28,15,DLULDLULDLULDDRDL,5","24,12,LU,5","17,0,RDRDLDRDD,5","20,3,DRDLDRDD,5","17,1,D,5","23,7,DLU,5","26,9,LLDLUL,5","34,24,ULD,0","38,24,DL,0","43,32,DLUL,4","28,17,DLULD,5","41,30,DLULUL,4","38,26,DDLDL,4","33,27,RRRRULULDLULDL,6","39,31,LULDLULULDL,4","28,19,LDRDLDRDLD,5","28,24,DLDRDL,5","32,25,ULD,6","30,22,LDRD,0","31,26,DRDLD,6","43,34,LDRDLDRD,4","41,33,DLUULDLULD,4","44,35,RDLDDDLDLDLDLULDL,4","42,39,ULDDLULDLDL,4","39,43,LLULULDLUL,4","36,43,LLLUL,4","31,42,URURUL,4","25,17,LDRDRDLD,5","26,21,DLDRDLDRDLD,5","26,27,DRDLDRD,5","30,41,URULUL,4","41,35,DDL,4","38,39,LDLULDLUULURUL,4","21,14,DLULDLULDL,3","40,35,DLUL,4","22,11,DDLLURUL,5","39,34,LLDLUL,4","21,10,LLDDDLULDLDLDD,3","18,11,LURUL,3","20,9,LULULDLULULD,3","15,8,LDRRDLDRDL,3","15,13,LULD,3","21,17,ULD,3","24,19,DLULDDRRDLD,5","24,23,DLDRD,5","13,6,DLULDL,3","36,28,LLLDLDLDLDL,4","13,8,DLULDLUL,3","9,7,LDL,3","19,16,LDRD,3","14,10,DLULDL,3","11,10,LDLUUL,3","36,33,ULDLDLULDL,4","35,31,LDLULDLDLDL,4","20,18,RDLDRDLDRD,3","17,16,LDRDRDL,3","19,19,DLDRD,0","22,22,DDDDRD,5","24,27,DRDLDRD,5","26,31,DRDLD,5","35,37,DRRRRULULDLULUL,4","33,35,LDDDLUL,4","29,31,URUULLDDDDDD,6","27,34,DLDRDL,5","6,8,LDLDLDLDLDRDLDLD,3","3,12,DRUURURURD,3","8,10,DLLDLD,3","12,12,LLLLLDLDLD,3","12,13,LD,1","15,17,DRDLD,3","3,16,DDLDDDRUURDDRUUULUUULLDLDLDRDLDRD,3","17,20,LDLDL,3","17,21,DLDLD,0","18,22,DLD,0","1,22,RDRDRURD,3","10,13,D,1","19,23,RDLD,0","14,14,LLD,3","14,15,LD,1","14,16,DLD,1","14,18,DDDLDLULDLD,3","9,13,LD,1","7,14,DRD,1","6,15,DLDRD,3","7,16,DRD,1","9,14,D,1","22,27,DRDLD,5","23,30,DRDRDLDRDLD,5","25,36,DLDRDL,5","4,25,RDRURD,3","29,37,URRULLLDDDLLDRDL,4","27,41,LDLUULDLUUL,5","10,21,UUUURDDDRRULUUULLLD,3","22,32,RDL,5","21,27,DLUL,6","19,26,LULDLULD,6","19,28,LULDLULDLULD,6","21,29,DLULDLULDL,6","16,29,LDLULDL,6","14,23,LLLDLLULD,3","22,34,RDL,5","22,38,RUUL,5","20,31,LLDRDLDRD,6","22,31,LDLDRDLDRDLD,5","12,24,RRDDLULDDL,3","22,37,LDLD,5","17,31,LDRDLDRD,6","18,35,DRDLDRDLD,6","21,39,DLLDLLULDL,6","19,42,L,4","11,26,ULDLDLLD,6","17,43,ULDLULDL,4","10,27,DLDRDLDRDLD,6","8,28,DLDRDLDRD,6","11,28,RDLDDRD,6","11,32,DLDRDLDRDL,6","17,39,ULDL,6","15,40,LDLDLDLUL,6","9,42,URUL,6","8,41,ULULURUL,6","5,37,URRUL,6","5,35,URRUL,6","27,7,D,5","4,14,L,3","11,15,L,1","9,18,DL,1","9,22,LLLURRRULLUL,3","5,22,LL,3","6,23,RDL,3","9,25,L,3","29,27,R,6","5,33,URUL,6","13,31,RRDLLDRRDLLLD,6","13,38,LLLLLURULURUL,6","16,35,LLLDRRRRDLLLL,6","12,36,D,6","15,38,L,6","14,39,LLLLLL,6","29,39,D,4","13,40,LL,6","12,41,L,6"]},"21":{"sig":"1d50ucp","w":42,"h":58,"left":23,"pal":["#2D9C4A","#45B259","#F2BE22","#D49812","#946138","#FCD43C","#BA8456"],"s":["38,41,DDLDLDLDL,0","34,47,LULDLDLU,0","33,45,RURURURU,0","37,40,LDLU,0","31,41,RURDRU,0","35,42,LDLDLDLDL,0","33,42,LDLDLDLDL,0","29,47,DLUL,0","30,43,LDLDLDLD,0","31,42,LULDLDL,0","27,44,LDLDL,0","27,48,DLULUL,0","23,47,ULDLULD,0","22,45,RULURU,0","5,48,ULULU,1","9,49,LULDLU,1","8,50,RRDR,1","3,44,RDRDRDRU,1","6,45,RULU,1","7,43,RDDRURU,1","5,44,U,1","11,50,RDRUR,1","8,47,URDDRDRU,1","10,47,RULURU,1","12,49,URDRUULLURULU,1","16,49,LURULULU,1","14,51,RUR,1","23,48,LLD,0","22,49,RDLLDRD,0","23,51,DDLDRD,0","23,56,LULULDLU,0","19,57,ULUUURU,0","18,52,URU,0","21,57,LUR,0","20,53,RULUUULU,0","18,50,UUURU,0","18,46,URU,0","18,44,URULURU,0","18,40,UUU,0","17,50,U,1","20,45,RULURURU,0","23,41,U,0","21,41,LURULLUR,2","39,31,LULU,3","37,31,LUL,3","36,29,LURULU,2","34,30,LURULURU,2","31,39,ULURULUL,3","28,37,RUL,3","27,36,URURU,2","26,35,URU,2","28,33,ULURU,2","30,34,UULURU,3","29,30,ULLDLDL,2","31,30,RULURULU,2","30,29,ULURU,2","23,39,UU,0","22,40,UULURURULU,0","26,32,DLUL,2","33,26,LULUR,2","24,33,DLULURU,2","34,25,LURURUL,2","36,23,URULUR,2","38,22,RULU,2","39,20,R,2","38,19,LLUL,2","33,23,ULDLU,2","35,21,UULU,2","28,28,LURURURU,4","21,36,UL,2","20,36,DLULU,2","19,35,URRU,2","26,29,ULDLU,4","25,30,LLUUL,4","27,26,LDLULDL,4","21,32,LDLULDDL,2","29,24,LDLULDLU,4","34,21,ULDLUURU,2","31,21,ULDL,4","30,22,DLUL,4","28,23,LULDL,4","22,31,UULUL,4","21,30,DLUULUL,4","17,33,ULDDLDLDLDLULURRU,2","10,39,URULU,2","14,34,URULURULU,2","31,19,URURURURU,2","36,14,URULUL,2","39,10,LDLUL,2","23,26,URULURU,4","25,22,URULU,4","33,15,LDL,2","29,20,URUL,4","19,31,ULULU,4","28,21,LURU,4","22,27,LURUL,4","34,14,LURRULUL,2","33,12,LDDLDLU,2","32,11,LDDLU,2","24,21,ULDDLDDL,4","18,31,LULULU,2","16,28,URULURUL,4","20,27,LLURRU,4","27,19,LURRU,4","12,34,LURRU,2","30,16,DLULU,4","27,17,ULDL,4","25,18,LDLUL,4","21,23,UL,4","12,32,LURRU,2","31,2,DLDLDLDR,5","27,5,DLDLDR,5","15,27,ULDLULU,4","19,25,LURRULU,4","31,4,DLDDLLLDR,5","14,28,L,4","13,29,LDLULDLU,2","29,8,RDL,5","22,21,LURULU,4","24,17,LU,4","27,15,L,4","20,21,ULDLDDLUL,4","16,23,LDDLLU,4","25,15,DLU,4","12,28,ULDLU,2","28,9,LDRDL,5","29,10,RDLDL,5","29,15,UUL,4","28,14,L,4","20,19,L,4","15,22,URULU,6","26,9,LDRDL,5","20,18,LURULU,6","12,23,DL,6","2,31,RURU,5","5,30,U,5","9,28,LDDLU,2","4,31,RRU,5","6,29,URURRU,5","5,28,URURRU,5","7,25,URULU,5","22,17,LURURURULU,4","21,15,LULUL,6","22,14,LURUL,6","20,13,ULU,6","24,9,ULDLUL,5","11,25,DLULURU,6","23,7,LURULULDLU,5","22,3,ULDLULDDDL,5","9,23,ULULURULU,5","21,6,DLULDL,5","25,13,DRURULLLUULLLULULDL,6","18,8,LDLULDLUL,5","16,7,LULDLUL,5","14,5,LLUL,5","11,3,LDDRDDRDLDRRDRDL,5","18,20,LULULURUL,4","18,19,ULURULURUL,6","13,23,RULURULURULURUL,6","6,23,LURULURU,5","6,18,LDLDDDLU,5","0,21,URDRURU,5","16,15,ULDLUL,6","13,15,L,6","12,22,ULURULURUL,6","12,16,L,6","18,12,ULDDL,6","11,23,ULULUURULLU,6","15,13,L,6","23,11,LLLULLLLDDL,6","14,12,LDLDLDL,5","9,17,RUL,5","8,16,LULU,5","5,14,ULURUL,5","9,15,LU,5","11,13,URUUL,5","7,14,ULU,5","5,10,LL,5","11,11,LDDDLULU,5","20,0,RDL,5","15,11,U,5","9,12,ULLL,5","40,21,RU,2","29,49,L,0"]},"22":{"sig":"1oye6li","w":34,"h":67,"left":34,"pal":["#4A2E17","#6E4422","#E87E26","#C65E14","#3B2616","#F59E42"],"s":["22,1,LDRDLDRD,0","20,4,ULDLULDL,0","20,5,RDRDL,0","16,3,LDLULD,0","18,0,RDRDL,0","21,8,LUULULDL,0","19,7,DLULD,0","18,2,ULDLULDLUL,0","13,2,LULDDRD,0","11,4,DRDLD,0","17,5,LDD,0","15,8,ULURULL,0","13,6,DLD,0","14,0,RRR,0","20,9,LDRDLD,1","14,12,RURDRURD,1","20,12,DLDRDLDRD,1","18,9,DLULDL,1","17,16,URULUR,1","18,16,DRDRDLD,1","16,13,DLULD,1","14,11,ULDDDD,1","20,20,D,1","17,17,LUULDLULD,1","18,18,DLULDLUUL,1","13,17,DRDLD,1","14,9,R,1","19,21,DRDLDRDLD,2","21,22,RDLDDRURURDRD,2","23,25,RDRD,2","26,25,DRDLD,2","28,27,DLDLDRDL,2","28,29,RDLDRD,2","24,27,DRDLDRDLD,2","28,32,LDRRD,2","30,33,D,2","23,26,LDRDLD,2","23,29,DLD,2","23,31,DLDRD,2","18,20,DDLULDL,1","26,37,RURULUR,2","20,29,URULUR,2","21,29,DLDRDLLULURULURUL,2","18,23,DLULDLUL,2","23,36,URRULURUR,2","26,33,DDDLDL,2","29,35,RDLDLDLD,2","18,25,DLULD,2","30,42,URULUULDL,3","15,25,DLUUL,2","31,44,URUL,3","30,44,ULLURULUR,3","17,27,DLULD,2","17,29,LDRDLLUUL,2","22,34,D,2","13,25,DLULD,2","32,44,RDLDRD,3","14,28,ULDLULDLU,2","23,37,DRDLDL,2","17,35,URULUR,4","27,40,DLULLD,3","25,41,DRRDLD,3","22,36,DLUL,4","19,34,URR,2","21,35,ULDLDL,4","13,23,LLDLULDLD,2","29,44,LLDLDRDLD,3","7,25,DLDLD,5","31,45,D,3","13,29,LLDRD,2","32,47,LDRDLD,3","16,32,LDRDLD,4","16,35,DRDRDLD,4","33,48,DDLDRDLD,3","14,30,LDRDLLDL,2","30,45,LLDRDLDLD,3","30,46,DDLDLDRD,3","30,49,DDRD,3","21,39,URD,2","9,25,RDLDD,5","24,42,DRDLD,3","25,45,DLDRDLD,3","20,37,LDRDLLDRD,4","23,41,DDL,3","10,29,LDRD,2","11,31,DLDL,2","21,40,LD,4","14,33,LDRDLD,4","8,26,DDDDLULDLDLU,5","6,33,URUL,2","5,32,LDRD,2","3,33,DRDLDRD,2","23,44,LDRDL,3","8,31,RDLDLDLDLDRDLDLD,2","3,38,DDRDLD,2","2,40,DDLDRD,2","30,55,LURULUR,3","31,53,DRDLDLD,3","31,57,DLDLDLDL,3","27,50,LULDLDRD,3","22,42,ULDLDLLD,3","21,43,DLLDLDL,3","15,36,LDLDRD,4","16,37,LDRD,4","19,42,LULULDLD,4","15,39,DLD,4","12,34,DDLDRD,4","9,35,LLDDRURD,2","28,51,DLULD,3","9,39,URUUURULLL,2","20,45,RDLLD,3","28,53,DLULDLUL,3","5,39,DRUURD,2","8,38,DDLD,2","28,55,LLDRDLD,3","23,47,LDRDLD,3","13,39,LDRD,4","1,44,LDRD,2","27,62,LDLULDL,3","20,47,RDLDRDLL,3","0,46,DRDLD,2","3,43,D,2","16,42,RDDDLD,4","4,42,DRUURD,2","15,44,URD,2","26,60,RURURULUR,3","26,61,LULDL,3","21,59,RDRURURDR,3","23,62,LULUL,3","2,45,DRURURD,2","23,55,RRDDLUL,3","18,47,LDRRDLD,3","12,41,DRDRDLD,2","10,39,RDLLDLD,2","7,42,DLDRD,2","6,45,DLLDLLDRDLDRDLDRD,2","1,49,DLDRD,2","0,52,DRRDLD,2","17,20,LLDLLDL,1","11,41,LDLDLDRD,2","11,42,DLDRDLD,2","12,43,DDDLD,2","1,56,RURURURD,2","15,45,LDLD,2","8,45,DRDRD,2","7,46,DRDRDRD,2","12,47,DLD,2","15,46,D,2","16,47,DLDRRD,3","23,50,DLDRDLLULULDLULD,3","24,64,LLULUL,3","20,61,LULDL,3","22,65,LULUL,3","19,62,LDL,3","20,65,LULDLULUL,3","17,62,LULDLDLUL,3","23,57,DLULDL,3","20,59,LULDL,3","17,60,LULDLDL,3","5,47,RDRD,2","8,49,DRDLD,2","4,51,DRUULUURDRDRDLDRDLD,2","19,57,RURURD,3","24,54,LLLLDLDLDLDLULDLDLDL,3","12,61,LULD,3","11,62,LDL,3","10,64,RDR,3","5,55,LD,2","20,53,LDLDLDLLLDLDLDL,4","7,56,URDRURULULDL,3","6,55,DLD,3","4,57,LD,3","5,60,RULULDL,3","6,58,URD,3","18,53,LDLDLLLDLDLLLLD,4","7,59,D,3","11,58,LDLLDRDLD,3","5,61,RRD,3","14,8,L,0","5,29,L,5","25,38,R,2","26,39,L,3","16,50,LLUL,3","13,50,L,3","10,52,RRRRRRULLLLLL,4","16,53,LLLLLL,4","11,54,RRRR,3","11,55,R,3","11,56,L,3","8,63,L,3","17,66,LULULDLULUL,3"]},"23":{"sig":"iv62vt","w":53,"h":56,"left":27,"pal":["#946138","#4E2E18","#6E4422","#BA8456","#5F5B58","#84807D","#B8B2A8"],"s":["50,28,LURUL,0","49,25,LDLULDLULD,0","51,28,DLDRDRDLD,0","49,29,DLDRDL,0","50,31,DDLDL,0","52,33,DLLDLDRD,0","50,38,LULUULDD,0","47,30,URUULDL,0","46,27,LLLULDLU,0","49,39,LULDL,0","47,24,LLL,0","41,20,LULDLULULD,1","40,21,LDLUL,1","37,20,LDLULDLU,1","40,22,DLDRDLDRDL,0","37,23,RDL,0","35,18,DLULDLDL,1","33,17,LDLDLULU,1","52,35,LD,0","48,40,LDLUL,0","45,41,LULDL,0","38,25,LDRDLDRD,0","37,22,LLLD,1","32,21,LDRRD,1","30,20,DLUUL,1","28,17,DLULDLULDL,1","23,17,LDLULDLUL,1","39,37,URDRDRRDLDLD,0","36,24,DDLUL,0","41,39,LULDD,0","36,23,LDLLDLULDLD,1","32,23,LLULDLUL,1","30,24,LLLULUL,1","36,27,LDRDRDLDL,0","28,20,DLULDLUL,1","27,19,LLLLDLULD,1","34,26,LDRDLDRRDL,0","40,28,LDDLDLDLDRD,0","39,31,DLDRDLDLD,2","31,26,RDLLDRRDL,0","33,30,LDLULUL,0","29,25,LDRDLD,0","35,32,LULDL,0","27,25,DLULD,0","26,24,LULUULDL,1","22,21,LDLULURULL,1","18,18,LULDLUL,1","38,36,DLDRD,2","13,17,DRDRDL,1","35,33,DRDLDRDL,2","34,33,LLDLDL,0","27,27,DLULDLULDL,0","29,30,LULDLULDLULDLULDL,0","31,32,DLDLDL,0","23,23,L,1","33,34,RDLLD,2","36,38,LDRRDRDL,2","30,31,DLDLDLULDL,0","29,31,LDLULDLDLDLULDLUL,0","25,31,LDLULDL,0","21,31,LDLULD,0","18,20,DL,1","24,24,LLL,1","24,25,DLULDDLDL,0","20,29,LDLULDLUL,0","21,23,LDLUUL,1","33,36,RDLDRDLD,2","16,19,RDLDL,1","36,40,LDRDRD,2","34,40,DLDRRDRD,2","18,23,DLUULDL,1","37,44,DLDRDL,2","15,22,LULUUL,1","12,18,LDLULDLDRD,1","5,20,RURD,1","10,20,DRURDDRD,1","21,25,DLDLDL,0","20,25,LDLDLDLUL,0","18,25,LDLUL,0","15,26,LDL,0","15,28,LDLUL,0","32,37,DL,2","31,36,DLDLD,2","30,36,LDLUL,0","27,35,LDLULDLUL,0","5,21,RRD,3","6,22,DRDLD,3","32,39,DLULDL,2","8,21,DRRRD,1","7,25,DLDRD,3","34,43,LDRRD,2","8,23,D,3","10,23,LDRRDLDRDLD,1","11,28,DRDRRRDRRDLDRDLDL,0","32,41,DDL,2","8,25,RDLDRDLDLD,3","31,41,DLULDL,2","28,38,DLDRDLDL,2","38,46,DRURDRURD,4","43,46,DRDLDRDL,4","49,48,LDLULULD,4","49,49,RDLDL,4","48,50,LDL,4","42,48,DLULDLULD,4","48,52,LLLDLULDLULDLDLUL,4","45,49,RDLDLLLUL,4","41,51,LDLUL,4","40,50,LLLDLULD,4","38,52,LDLULDLUL,4","37,48,LLUUL,2","34,45,LDLUULDLD,2","31,46,DLD,2","38,54,LLLLLULDLULDDLUL,4","37,49,LLLDDLUL,4","27,38,ULDL,0","25,37,LDLUL,0","22,36,LULULULDDLDRDLDRD,0","19,35,DRD,0","21,37,DRDRDLD,0","19,37,DRDRDLD,0","19,39,DLDRDLD,0","21,41,DLDLDLD,0","26,39,LD,0","26,40,DLDLDRD,2","24,39,DDLD,0","29,43,RDLDLUULLDRDLDRDL,2","8,30,RDLLDRD,0","7,33,DRD,0","29,46,LDRDLLLL,2","9,29,RDRDLDLD,3","28,55,LULDLUL,4","14,31,LLDLDLD,0","9,34,DRDLLDRD,0","8,38,DRDLD,0","15,32,DDLD,0","14,33,ULD,0","12,33,DRDLD,0","11,34,DDDLDRDLD,0","31,48,RURRDLDLLDLULDL,2","28,49,LDLUL,4","32,51,DLULDLDLULDLULDL,4","29,51,LLLL,4","25,50,LULDL,4","16,36,LDRD,0","24,44,LULDLD,2","8,42,RURD,0","25,45,LLLDLD,2","24,55,LULDL,4","25,46,DLDL,2","13,36,RDLLDRD,0","12,39,DLDRDLD,0","24,46,LDLDL,2","22,49,LDL,4","17,39,LDRDLDRD,0","15,38,LDRDLLD,0","15,41,LDLDLDRD,0","20,55,URUL,4","15,42,DRDRDLD,0","14,43,DRDLDRD,0","24,52,ULDDLUL,4","22,51,LLDLDDL,4","20,44,DDDDL,0","20,49,LDDLULDL,4","10,43,LDRRDRD,0","19,45,DDLDL,0","13,46,DRDL,0","18,49,LLDLDL,4","10,45,LD,0","8,46,LDRD,5","7,48,DRDL,5","10,46,RDRD,0","4,47,DRURD,5","3,48,LDRDLDLU,5","4,49,DRURDDLD,5","5,53,RURURD,5","11,48,LULD,0","18,52,DLDL,4","17,52,LDLDL,4","15,52,LDLDL,4","9,49,DRURD,5","7,53,RRUURD,5","12,53,URULLDD,4","30,0,DLDLDR,6","30,2,RDLDLL,6","30,5,LDRDL,6","30,8,LDLUL,6","27,9,DRRDLDL,6","28,5,DDL,6","19,2,RD,6","19,3,DRDL,6","18,3,DDLDRDLDDL,6","20,6,LDDL,6","17,10,DRURUL,6","17,12,RDLLUUU,6","30,17,R,1","15,24,LLL,3","41,24,RRDLL,0","14,25,LL,3","45,39,LURRUL,0","18,46,L,0","0,50,URU,5","14,49,LL,5","13,50,L,5","2,52,RRUL,5","11,54,L,4"]},"24":{"sig":"mm5w5","w":41,"h":57,"left":38,"pal":["#F25663","#FCD43C","#E63946","#3A7BD5","#F2BE22","#C22334","#6E4422"],"s":["7,5,DLDLD,0","8,5,URDRUUR,0","4,8,DRDLD,0","11,2,RDRURURD,0","7,7,DLDRD,0","6,10,DLDLDRDLD,0","8,6,DRURDRD,0","3,10,DDLDRD,0","11,4,DDRDRUR,0","12,5,URDRUURD,0","7,11,DLDRDLDLD,0","8,8,DRURDR,0","12,10,DLULDLULD,0","8,12,RDLDRD,0","2,14,LDRDLDR,0","16,2,URDRURDRURDRDRURD,0","3,15,DRDLDRD,0","18,0,RRRRDRR,0","1,18,RDRDRD,0","0,18,DRDRDRDRR,0","18,3,LLDDLD,0","18,4,LDRDLLD,1","19,3,DRURDR,1","0,20,DRDRDR,0","10,12,RDLDRDLDR,0","19,5,DRURDRUR,1","1,23,DRDLDR,0","15,7,DRDLDRD,1","17,7,RDLD,1","6,16,RURDRDLD,0","7,17,DLULDDRD,0","5,20,DRDRUR,0","19,7,DRURDRUR,1","14,7,DLLDRD,0","26,3,RULULD,0","23,6,RDRDLLD,1","29,4,RULULD,0","30,5,LDRDRURD,0","14,9,DDRDRDLD,1","13,11,DLDDDDD,0","14,12,DLDRDLDRD,1","13,17,DRDLDRD,1","31,5,URDRD,0","29,7,LUUULD,0","34,6,DLDRDLD,2","35,7,DRDLD,2","36,10,RDLD,2","34,10,DRDLDR,2","32,8,DLDRD,2","33,11,DLDRD,2","37,12,RDLLDRD,2","38,14,RDLDRDLD,2","37,16,DLUULULD,2","18,9,RDLLDRD,1","39,18,RDLD,2","40,20,DLDLULD,2","31,8,LLLD,0","17,12,DRDLLD,1","15,15,DRDLDRD,1","25,3,DRD,0","38,19,DLUULD,2","15,19,D,1","31,11,D,2","3,24,DRUURDR,3","6,23,RDRUR,3","8,22,RURD,0","28,10,RURDDD,0","20,9,RRDRDLD,1","32,14,LULD,2","7,20,URDRUURURDRDLLDRD,0","12,20,DRD,1","33,15,LLDRDLDRD,2","20,10,RD,1","23,4,RDRDRD,1","19,11,RDLDRD,1","21,12,DRDLDLD,1","35,16,DLULDDRRD,2","19,14,DLLDRRD,1","30,15,DLULDD,2","27,6,DD,0","3,26,RDL,3","5,25,RDLDRDL,3","34,19,LDRDLD,2","2,27,DRDDR,0","27,9,D,0","36,20,LDRD,2","39,23,LDRDLD,2","7,25,DDDRURD,3","24,9,DRURD,1","4,28,DR,3","9,24,DLDRRDR,3","30,17,LDRDRDRD,2","17,17,RDLD,1","29,14,UUULLLLLD,2","10,23,DDRDRDR,3","23,12,D,1","37,23,DDLULD,2","36,23,LLDLULD,3","26,12,LDDRURURDDLDDLULDLULDLDRDLDRD,1","18,19,DLDRD,4","37,26,LDR,3","38,27,DLDLD,5","20,19,RULLD,4","6,29,RDLLDLDR,2","5,33,RDRDRDR,2","27,17,LLLDRD,4","24,19,DRDLD,4","30,20,D,2","11,22,DDRDRDRURD,0","31,21,D,2","28,18,DRDDD,2","35,26,DLUULDLULUULDLULD,3","19,20,DRURRD,4","23,21,D,4","21,21,D,4","10,28,RRRRURD,3","8,29,DRURD,2","12,22,DRDRURDRD,1","27,18,LDRDLDRD,4","6,32,URDDRDRDR,2","9,37,RDRDDRDR,2","10,36,RDRDDR,2","8,31,DRDRDR,2","9,31,RDRDRUR,2","11,35,RUR,2","12,36,RUR,2","17,22,LDRDRURD,4","17,25,RDLLDRD,3","31,26,LULD,3","12,30,RRRRULLLLLDDR,2","36,28,LLLULLD,3","19,25,DRURD,3","13,40,RURDRUR,2","27,23,DLDRRDLD,3","35,29,LLD,2","34,33,ULURURDRDLD,5","30,27,DLULD,3","20,24,URDRURD,3","18,27,DRURD,3","25,22,RDLD,4","24,23,DDRDRDLD,3","33,33,DLULD,5","33,35,LDLULD,5","31,37,LDLD,5","23,25,LDRRDLD,3","18,29,LDRDLDRD,4","21,28,URD,3","32,28,DDLULDLULDDRDLD,3","19,29,D,4","20,29,DRURD,4","19,31,RRD,4","14,36,DDRUURDDRUUULUURDRD,2","19,32,RDLDRD,4","19,35,DLDRDLD,4","26,28,RDDLULD,3","29,40,LDLULDLULDLULD,5","20,36,D,4","30,31,RRDLLDDLLLULLLLLLD,2","28,36,LDDDRUURUULLLLLLLLDD,5","14,41,RRRURD,2","20,38,RD,4","19,39,RD,4","19,40,D,2","25,42,RDLDRD,6","24,42,DDDRD,6","26,46,D,6","25,47,LDR,6","26,48,DRDL,6","25,49,DLUL,6","23,47,DLDL,6","22,47,LDLUL,6","18,47,LDRRD,6","13,49,RURURD,6","20,49,DLD,6","15,49,RDLD,6","15,45,RDLLD,6","15,42,RDLDR,6","14,50,LDRDLD,6","17,49,RDLDLD,6","15,52,DLDLDR,6","18,51,DLDLD,6","15,54,DRDL,6","20,51,RURDR,6","18,53,RURDR,6","21,52,RDRUR,6","24,51,RDRURD,6","17,54,DDRUUR,6","27,53,D,6","26,53,D,6","25,53,LDRD,6","19,55,DR,6","20,54,DRDR,6","21,54,RRD,6","24,55,DR,6","28,20,DD,4","14,22,R,4","19,22,R,4","34,22,R,2","14,31,RRDLLDRDD,4","26,31,LLLLDRRRR,4","27,31,D,2","22,34,RRR,4","22,36,RRDLLDR,4","25,37,UR,2","13,37,D,2","26,37,DLDR,5","23,39,R,5","26,56,UR,6","24,29,LDR,4"]},"25":{"sig":"usu5yv","w":48,"h":64,"left":32,"pal":["#56B856","#2D9C4A","#1F7A38","#E5466E","#B0532A","#E87E26","#C65E14"],"s":["2,19,RURDRUR,0","3,22,RULUR,0","7,18,DLDLDR,0","8,19,DLDRDLD,0","2,20,LDRDLD,0","2,23,RDLDR,0","5,22,RDLLDRDLD,0","9,20,DDRDLLD,0","5,26,DLDRD,0","6,24,RDLDR,0","2,26,RDLDRDRD,0","0,22,DDRDLD,0","1,26,DLDRDRDRDRDLDRDLD,0","3,36,RURDRURDRUR,1","0,29,DRDRD,0","9,36,RURDRURD,1","9,24,RDLLDR,0","7,27,LDRDLDLDR,0","10,26,DLLDR,0","46,16,ULULDLUULD,1","47,22,ULURULURUL,1","43,16,RRDLDRD,1","43,17,DLULDLUL,1","42,15,DLULDLULD,1","45,20,DLDRRDRDLD,1","44,20,ULDLULD,1","47,25,DLLULD,1","43,21,LDRD,1","0,31,DRDRD,0","45,24,ULDLDD,1","39,18,LULDD,1","40,19,LLDLD,1","40,20,LDLDLDRDLD,1","40,21,RDLDRRD,1","39,22,DDRRD,1","42,25,DLDRDLDRD,1","45,30,UUURRDLDRDLD,2","46,32,LULD,2","44,33,LULDLULD,2","40,25,LLDLDLU,1","41,13,DLL,1","36,25,LDDLU,1","34,25,LDLULDLU,1","21,0,RD,3","23,1,URD,3","25,1,URD,3","27,1,DLD,3","27,3,RDL,3","26,4,DRD,3","23,2,RRD,3","25,4,LUL,3","20,1,RDRD,3","25,5,LDL,3","23,5,ULD,3","20,2,DRD,3","28,5,DDRDRDLD,3","30,10,DLDRDLLUL,0","19,3,DRD,3","21,5,DRD,3","23,7,RDL,3","27,7,LULD,3","23,9,RDLDRDLDRDL,0","22,9,DLDRD,0","17,9,DRURDRUR,0","22,8,LLLL,3","20,7,R,3","21,12,DRDLDRDLD,0","18,11,LDRDLD,0","19,11,RDLDRD,0","18,14,RDRDLD,0","20,17,DLDRD,0","17,15,RDLDRD,0","17,18,DRDRDLD,0","17,20,DDD,0","28,8,DDDLULD,0","27,9,ULDLDDDRDRD,0","25,13,DRD,0","30,14,LD,1","22,17,RUURD,0","30,15,DLDRDLD,1","30,19,DLD,1","30,21,DLD,1","40,27,ULDLDRD,1","25,15,D,0","30,23,DLD,1","21,18,RDLD,0","6,32,LDDRURDR,0","28,14,DDLDRD,0","8,29,RDLDLDRDRDR,0","22,20,RURDRURDRD,1","9,32,URDRURDRU,1","10,33,RDR,1","12,33,RDRDR,1","18,23,RDLLDRD,1","17,26,DRDLDRDLD,1","14,36,RRURDRURDRURDRURD,1","38,29,LULD,1","26,16,DDRDRDDDLD,0","28,23,DLDRD,1","29,26,DLDRDLD,1","10,28,DDRURDRU,0","11,28,RRRDDDRU,0","40,28,DDLLLDRD,1","43,29,UURDDDLDLLLLD,1","20,23,URURDRURD,1","35,28,LDRDRDLD,1","33,27,DLULLDRDLD,1","29,30,DLDRD,1","14,32,DRDRU,1","15,32,RUUU,1","19,25,DRUURURDRURDRURDD,1","21,25,DRURDRURD,1","33,29,LDLDLD,1","39,33,LLULD,2","33,33,URDR,1","34,31,ULDLDLD,1","30,33,DLDRDLDRDL,1","23,32,UUUULLURRRD,1","18,31,RUUUURDDDDRUURDDDLLLLLDDRURDRURDRURDRD,1","26,26,RDLLD,1","27,28,LDRDLDRDLD,1","24,31,UURDDDLDRDRD,1","25,35,DLDLD,1","17,37,DRURDRURRD,1","21,38,DLLDRDLD,1","28,33,LDRDLD,1","28,36,DLDRD,1","26,36,DLDLDLLDLDR,1","26,38,DLDRDLDRDL,1","27,39,DRDLD,1","17,39,RDLDRD,1","23,40,RDLDRDLDRR,1","21,42,RDLDRDR,1","20,42,DLLDRRDRD,1","19,45,LLDRDLDRDL,1","16,45,DLULDL,4","13,45,LDLULDL,4","9,45,LDL,4","7,45,LDLDRDLDRDR,4","7,47,RD,4","7,48,DRDRURDRURD,4","9,47,DRURDRURD,4","14,47,DRURDDLDR,4","9,51,RDLDRD,5","30,39,LD,1","30,40,DLDLD,2","27,43,DLDLLD,2","29,43,DLD,2","11,51,DRURDR,5","13,50,URDDRD,4","11,53,DRURR,5","20,46,LDRDLD,4","13,54,RDLDRD,6","12,55,DLD,6","10,56,UR,5","29,45,RDLDRD,4","34,45,LDLULD,4","34,46,DLDRD,4","39,45,DLULDLULD,4","41,49,DLULDLULDLLURULUR,4","37,48,URDRURDR,4","41,45,LDRDRD,4","32,47,LDRDRD,4","21,47,DRURDRURDRURURDD,4","29,48,DRRD,4","27,48,DRD,4","38,51,DLULDLULDLULDLULD,6","17,50,RRRURD,4","15,53,DRURDRUR,6","38,54,ULD,6","16,51,DRURDRURDD,5","13,57,LDLDRD,6","36,53,DLULDLULD,6","15,55,DDRUUR,6","13,58,RDLDRDLDR,6","12,61,DDRRRURDR,6","23,50,LURRD,4","21,51,DRURD,6","37,55,LDRDLDDDLDLULD,6","19,54,RD,6","18,55,RDRDLDRD,6","31,53,LDRDLDRD,6","27,50,LULD,4","17,56,RDLDRD,6","19,59,DRDLDR,6","35,55,DLULLDRDLD,6","24,51,RDLDLD,6","16,58,LDRRDRD,6","21,53,RDLD,6","34,59,RUULDLDLD,6","30,50,LDLDRD,4","27,51,LDRD,6","28,53,DRDLD,6","16,60,LDRRDRDRR,6","21,56,DRUURD,6","29,56,DRDRDLD,6","25,53,RDRDLD,6","25,54,LDRDLD,6","27,56,DRDRDLD,6","23,57,DRDLDRD,6","21,58,RDLDRDRDR,6","21,61,DRDRRRURDR,6","31,60,DRDR,6","29,60,DRDRDRRR,6","28,62,ULD,6","18,7,RU,0","26,21,LDR,1","15,29,UR,1","25,46,R,2","25,58,URDRDLLDRR,6","25,61,R,6","29,62,DR,6","34,62,RD,6"]},"26":{"sig":"3qsusc","w":61,"h":40,"left":38,"pal":["#56B856","#946138","#1F7A38","#222129","#2D9C4A","#2B9E8F"],"s":["44,36,ULDLUL,0","44,34,LURULURUL,0","42,34,ULDLDLUL,0","40,37,DDRURULUL,0","39,37,ULULDLUL,0","35,37,RDRURDDRU,0","40,32,URDRU,0","40,33,LULDL,0","43,29,RULLDDLUL,0","37,34,LULDL,0","37,31,DLLLD,0","40,30,LDLU,0","42,23,DRDLDRDL,1","44,25,DRUULULU,1","46,24,ULULU,1","46,22,ULULU,1","47,24,URDRU,0","50,19,LDRDLDRD,0","50,24,RURDRUR,2","52,22,RULURULUR,2","50,17,DRDDDD,0","54,24,RURRU,2","56,22,LLURU,2","57,21,LURU,2","58,19,DDRURULU,2","54,20,URRURRUR,2","60,18,UULU,2","57,17,LLDLU,2","59,12,DDLDDL,2","56,16,LU,3","57,15,LU,3","57,14,ULU,3","56,11,RDRD,2","57,10,LLULDLUL,2","53,15,RDL,3","35,36,L,0","48,22,LURULURU,0","46,20,ULULU,2","49,18,ULU,0","55,14,L,3","60,14,D,2","41,28,LLDLU,0","55,13,UL,3","55,11,LLDLUUL,2","51,9,LDLULDL,4","53,13,R,3","41,27,ULDLU,1","53,17,LULURUULDLULDL,2","35,30,RURD,2","41,25,ULDLULDLU,1","33,32,LURU,2","36,31,LLUU,0","43,21,ULDDLDLU,1","35,29,ULLDL,2","32,30,LDLUL,2","31,32,LLULULD,2","46,18,ULUL,2","35,25,RDRDRU,1","37,28,LULULDL,2","49,16,RULLL,0","43,19,LLDDLUUL,1","39,23,ULDLU,1","43,17,DLU,2","51,12,ULDLL,2","49,11,LLDL,4","48,13,L,2","47,18,UULUL,0","36,24,ULDLDL,1","28,26,RURDRURDR,1","39,21,ULDLU,1","47,14,LULDLDL,2","32,28,LDLULDL,2","32,27,LLLLLULDLU,1","28,28,LDLULDL,4","34,23,LDLUL,1","31,24,LULDLDL,1","28,32,DLULDL,2","38,19,LLDLULDL,1","36,22,ULDLUL,1","33,22,LUL,1","31,22,LULDLDL,1","27,24,LDLUL,1","43,16,LULDLULDLU,4","41,18,ULDLUL,2","38,18,LULDLULDL,4","33,19,LDLUL,1","30,20,LULDDLDLDL,1","45,12,ULUULULUL,4","40,13,DRURDRURU,4","11,39,RULURULU,0","10,38,UUULDLUU,0","13,38,DRRULU,0","13,37,URULLU,0","10,34,LULURU,0","11,34,ULURULU,0","8,31,URULU,0","18,34,DLDLULDDRRDL,0","13,34,RULLURRU,0","17,33,DLL,0","11,30,U,0","16,32,DLU,0","8,27,RULURULU,1","7,26,ULD,1","5,26,UURRULULDLU,0","1,23,DRRDRU,0","2,22,RDL,0","13,31,LU,0","12,29,U,4","13,30,URDRDRU,4","10,26,DRURDRURU,1","18,28,DLULDLULL,4","14,27,RURDRU,1","9,20,DRDLDRDRDL,1","4,21,RURDRDRUU,0","7,20,URRRDRU,1","20,30,DLULDLU,4","6,19,LURULU,1","22,32,ULDLLLL,0","12,23,DRDL,1","11,23,URU,1","25,30,RDLDLLURULULDLU,4","43,12,LURUL,4","42,9,LULULDL,4","41,6,LULDL,4","38,7,LULU,4","15,25,RULLULURU,1","13,21,ULU,1","11,17,DLULDLL,4","7,17,RURUL,0","41,12,UULULDLUL,4","37,8,LULULURUL,4","40,12,ULDLUL,4","37,10,L,4","39,14,ULDL,4","37,15,DLUUL,4","18,27,URDRU,1","7,16,LULURU,0","7,15,URRULLUL,0","31,17,DRURURRULLUU,5","15,23,URDRU,1","39,4,LDLULULUL,4","17,25,URDRU,1","24,25,DLUU,1","24,27,LLU,1","13,19,RDRDRURDRDDRURDRU,1","24,28,LLLUUURU,4","12,18,RULURULU,4","27,19,D,1","11,15,DL,4","10,15,URULURULU,0","34,3,LDLUL,4","25,22,LDLLURU,1","9,9,DLDRDL,0","26,21,ULDLU,1","14,18,U,4","6,10,DRU,0","26,19,LLLDLDLU,1","15,19,RRRDRDRUU,1","15,18,URDRU,4","14,14,DRDL,4","13,14,U,4","12,13,URULULULU,0","30,17,LURULURU,5","31,16,RULURULULU,5","35,8,DLUUL,5","30,18,LLLLLLURULU,4","35,10,DLULUULUL,5","28,15,DDLLURU,5","18,18,U,4","34,14,URRRULLLLLULURULULU,5","29,13,UULDLU,5","23,18,LLLLU,4","28,14,ULDLDLULU,5","15,14,U,4","23,17,UU,5","27,9,DRURDRU,5","11,7,DRDRRRUU,0","17,16,LU,4","10,5,RDRDRDRU,0","26,13,LURU,5","20,17,RRULURURU,5","16,14,URDRU,5","21,13,DLLDRDLLUL,5","22,13,ULURU,5","28,5,DRURDRURDRU,4","24,7,DRURDRURDRU,5","14,13,URRULURU,4","21,9,DLDLDRDL,5","18,12,LURURURU,5","17,10,URURU,5","26,10,ULDDLDLU,5","13,6,URDRURU,0","24,9,DLULULU,5","23,8,ULULURU,5","33,2,ULDLUL,4","20,7,ULURU,5","27,6,ULDLU,5","29,2,DRU,4","29,1,LDL,4","28,0,LDLDL,0","26,0,LDLDLUL,0","17,8,LURRU,5","18,5,LURRURU,5","22,2,DLU,0","23,0,R,0","21,1,LLL,0","30,4,LLLULLL,5","26,4,LLL,5","23,6,RUL,5","14,11,UL,0","5,13,U,0","4,17,U,0","21,24,L,1","11,28,L,4","19,29,RUL,4","24,33,L,2","7,8,DRURURU,0","12,5,URURDRURURDRU,0"]},"27":{"sig":"cv4d7z","w":47,"h":72,"left":36,"pal":["#C2A378","#DEC59E","#E5466E","#F585A1","#F0DEC2","#E63946","#2B9E8F","#1B756A"],"s":["21,67,URDRURDRUURUL,0","21,65,LURULU,0","19,62,URULURURUL,0","18,60,UURULUR,0","24,65,LLURULU,0","21,62,URULURUR,0","24,64,URRURULURULU,0","28,60,UULULURULUR,0","23,62,URDRUULLURU,0","25,59,UULURULURURR,0","17,58,UULURULU,0","15,54,UURULU,1","14,52,UUULURULLUR,1","23,71,UURUL,0","23,57,LURULURURU,0","29,58,ULURRULLURU,0","18,55,URULLURU,1","17,51,ULULURULULU,1","28,53,ULURULU,0","19,55,RDRUU,0","19,52,URDRU,1","10,42,DRRDLDRR,1","18,50,RULLURU,1","17,47,ULULULLURRRDR,1","17,45,RDRDDR,1","5,39,RDRRDRR,2","4,38,R,2","4,37,LULURULURUR,3","1,34,UURURRU,3","0,32,URULURU,3","0,28,URULURUUR,3","6,38,RDRURDDRUR,2","11,42,UURURDRURDRU,2","5,36,LUR,3","12,42,URDRURDRUR,2","5,37,RURDRURDR,2","10,38,RURDRURDRUR,2","16,38,RURDRU,2","6,35,ULLURUR,3","20,49,DRURULULURU,1","6,33,RURDRUR,3","8,34,LDRRURUR,3","2,30,RULURULUR,3","23,52,LURU,0","18,44,ULURRDRUR,1","23,49,URDRURULURU,1","5,31,RULULURULUR,3","20,45,LURRURURDRUR,1","7,31,RULULURULUR,3","13,32,DLDLDLD,2","11,36,RURDRU,2","13,34,RURDRDLDR,2","30,54,RULULURULULU,0","2,25,URDRURDR,3","17,40,URDRURUR,2","18,41,R,2","24,47,ULDLUUUR,1","9,31,URDRURU,3","11,32,RURURDDRUR,2","23,45,RURURDRDR,1","8,29,RRRURULURULU,3","3,23,RULLURUR,3","4,19,RURURDRUUR,3","4,21,RURURDRUR,3","31,52,RULURURULU,0","20,40,DRRU,2","17,36,URDRUR,2","30,49,RULLURRU,0","5,23,URURDRUR,3","27,46,DRURURU,1","8,28,URDRUU,3","23,41,RULU,1","6,24,UR,3","16,33,URURDRUU,2","21,40,URU,1","7,24,DRDRURU,3","28,44,RULLULU,1","25,41,U,1","17,33,DRURDR,2","12,21,LLUUUUUURDRUR,4","10,14,UURURDRURDRU,4","18,3,DDLULDLDLDLDLDLDR,4","11,13,DRURDRUR,4","13,9,DRURDRUR,4","14,8,RURUR,4","16,8,RUR,4","19,4,UUR,5","20,1,RUR,5","20,3,DR,5","22,1,RUR,5","21,2,DR,5","22,2,RDR,5","19,7,DLDR,4","19,5,RR,5","16,11,DRUURDRUR,4","21,37,LUR,2","25,1,DLU,5","8,23,DRUR,3","9,22,R,3","18,6,RRDR,4","21,6,R,5","22,5,UR,5","14,29,LUR,3","16,13,R,4","13,16,DLLDRDLDR,4","25,3,R,5","14,15,DRUURDRUR,4","15,30,UR,2","16,30,RUR,2","22,7,R,5","23,5,DR,5","20,9,RDR,4","24,4,DR,5","25,4,RDR,5","20,8,RRR,5","23,38,ULURULLUR,6","26,40,ULLURULUR,6","18,12,DRURURDRUR,4","31,45,RDRDRUU,0","35,45,ULURRU,0","15,28,ULLUR,3","33,45,U,0","35,42,LLDLDLU,7","14,17,RDLLDRR,4","27,41,URDRURDR,6","20,33,RULUR,6","27,4,U,5","28,3,DRDLDR,4","30,4,DRDLDRDLDR,4","32,6,DRDLDR,4","16,28,R,2","16,16,RDLDRDLDR,4","26,38,UURDRURDRURDRUR,6","27,39,URDRURDRDRDRURDRU,6","31,38,RDRUURURURDRUR,6","34,10,LLLLLULLLLLLDRDRURDR,4","23,34,RDRURDRURDRUR,6","13,25,RULUR,4","30,35,RURDRRU,6","33,34,ULURURDDRDRURDR,6","19,14,RURDRURURDRURDR,4","27,12,RDRURDRURDRURURU,4","15,26,UR,4","19,29,RDRRDRUR,6","22,33,URDRUURURDRURDRUR,6","18,28,RRULURURDRURDRUR,1","18,15,RDLDRDLDRDLDLLDR,4","18,26,DLLURURRUR,1","12,24,UURUURRDLDRDR,3","15,24,RRURURURDRUR,4","19,23,RR,4","21,24,RURDRURDRUR,1","20,15,RDLDRDLDR,4","20,20,RRURDRUR,4","23,14,RDRURDRUR,4","22,15,RDLDR,4","22,18,RRUURDDR,4","21,29,RULURRDRUR,1","23,29,RRURURDRUR,1","25,26,RURURURDRURDRUR,1","26,29,RRRURDRDR,6","27,26,RURDR,1","30,25,R,1","34,39,URURDRURURURDRURU,6","35,39,R,6","38,40,LDLU,6","26,16,DRURURURDRUR,4","38,38,RUR,6","37,39,RR,6","28,17,DDDDDRUUUUUUR,4","40,38,DRURURURU,7","32,29,RDRURDRURDRURDRUR,6","31,28,URDRURDRURDRURDRU,6","33,14,DLDLDLDRDLDRDLDRR,1","35,32,URDRURDRURDRUURUR,6","34,13,DRUURDDDLDR,1","34,15,DLDLDRDLDR,1","32,21,RDR,1","38,33,RDRUR,6","34,17,RDLDRDLDR,1","32,25,R,1","31,26,RRRURDRURDRURDR,1","42,33,UURURURDRUULURU,6","42,25,DRURDRUR,6","37,16,RDLDRDLDRDLDRDLDR,6","44,34,LUU,6","44,33,RULUR,6","40,17,LDDDRUURDRDLDRDLDR,6","43,20,DRDLDR,6","42,27,RRDLLLLURUULURR,6","43,24,R,6","27,2,LU,5","25,6,RR,5","25,7,RDLLU,5","28,7,RDLLU,4","34,8,DR,4","27,10,RDRRRRR,4","9,17,D,3","36,20,UUU,1","23,22,RRRRULURU,1","24,21,R,1","36,21,DDLDR,6","39,21,RDLDR,6","45,23,D,6","30,31,RR,6","46,32,U,6","26,32,RRRRRDLLLLLLU,6","40,40,L,7","28,42,R,1","26,49,DLDRDL,0","21,53,R,0","22,69,U,0"]},"28":{"sig":"1ag5g8o","w":59,"h":47,"left":40,"pal":["#FCD43C","#F2BE22","#D49812","#3A7BD5","#E63946"],"s":["1,13,ULURULUR,0","1,8,RDRURDR,0","6,9,DLDRDLDLD,0","3,12,ULURRDD,0","8,19,ULULULUL,0","9,19,DLDRDLD,0","3,13,DDDRDRD,0","6,23,URULURULU,0","3,17,DRDRDLDRD,0","7,26,URULU,0","4,22,DRDRD,0","4,24,DRDRD,0","4,26,DRDRDLD,0","4,28,DDDRD,0","2,13,U,0","6,30,DRUR,0","6,32,RDLLDRD,1","5,35,DRDLDR,1","7,36,DRURDRURD,1","7,38,RDLLDLDR,2","7,41,URDRUUUR,2","5,42,RDLDRDR,2","7,46,RURDRUR,2","11,46,RURDRURDR,2","7,42,RDLDRRUUR,2","11,44,LURUR,2","12,43,DRUR,2","14,44,RURDDRDRU,2","10,39,DDRURDRDR,2","10,35,LUULDDLU,1","12,38,LDRRD,2","17,44,URDR,2","14,40,DRDRU,2","22,45,DLULDLU,2","8,31,DRURDR,1","20,44,RULLURU,2","18,42,LURU,2","13,38,RDRDRRU,2","19,41,URULLU,2","16,39,U,2","12,36,DRRRRRU,1","9,26,LDLDRDL,0","23,46,RULULUR,2","24,44,URDR,2","16,36,LUR,3","9,30,RUR,1","21,42,URDRURDR,2","13,35,DR,3","14,35,ULU,3","9,29,URU,0","12,34,DL,1","10,33,DRURU,1","11,26,LULUU,0","14,33,RDR,3","11,31,URURDRUR,1","18,37,URDR,1","19,38,RRDDRUU,2","12,31,RDR,3","28,45,DLULDLU,2","10,21,URDRDR,0","10,22,RDLDRDR,0","23,40,RULURRDR,2","14,31,RDR,3","15,30,RURDRUR,1","16,33,R,3","11,27,DRURDRU,0","12,26,RUR,0","27,44,RULLURU,2","12,23,DRURDR,0","14,26,RURDR,1","20,36,RDRURDRUR,1","25,37,RURDRU,1","26,38,RDRURDRUR,2","28,42,UR,2","30,41,ULLLLDLU,2","19,35,RU,1","17,34,DRURULUR,3","21,35,URDRU,1","17,32,URRURURDRU,3","20,33,UURDDR,1","29,44,DDRUR,2","31,46,RURDRUR,2","35,46,RURDRU,2","29,43,URDDRUR,2","32,44,RURDR,2","15,28,URDR,1","17,27,RDRURDRUR,1","22,28,RURULURU,1","25,3,RURDRUR,0","26,1,RURDRUR,0","31,0,DLDR,0","29,3,RDLDR,0","32,1,DDLDRDLDL,0","27,11,RULURUR,0","24,35,URDRUR,1","27,35,RURDRUR,1","27,14,LURULU,0","25,15,LURUU,0","30,7,DDR,0","30,12,LDLU,0","23,33,RULLUR,1","29,9,DRR,0","29,11,RR,0","28,14,R,1","31,42,URDRUR,2","34,42,RDRDRURDR,2","31,14,LURURU,1","33,12,DLDRDLDR,1","18,26,RULURUR,1","19,22,RURDRDLDLDRDRUURU,1","34,14,DDRDR,1","21,19,DRDRDRDRDR,0","23,20,RDRDRDRDR,1","24,17,LLDDRURDRDR,0","26,21,RDRDRDR,1","34,39,LDLULD,2","34,40,RDRDRURDR,2","39,43,RDRURDRU,2","26,17,LDRDRDRDR,1","29,22,RDRURDR,1","24,31,ULUR,1","26,33,LU,1","27,18,RDRDR,1","30,21,RURDRDRDR,1","32,38,RRR,2","35,39,RDRU,2","29,37,UR,1","30,37,RURDR,2","27,33,R,4","41,45,LDLU,2","41,46,RURDRUUR,2","23,16,RRRURRDLDRRDR,0","30,19,RURDRDR,1","34,21,RDRDRUR,1","26,32,RR,4","30,17,UURDDRRDRDRDRDRR,1","35,18,RDR,1","34,37,R,2","26,31,R,4","38,40,URDDRDR,2","29,33,RR,4","33,36,R,2","29,25,LLLDLU,1","25,29,UR,4","39,22,DLDRR,1","29,32,RUR,4","31,32,RUR,4","25,31,UR,4","36,38,RRRRDDRDR,2","42,42,RURDDRU,2","35,36,RDRURDR,2","26,29,RDR,4","28,31,RUR,4","28,29,R,4","45,45,DRURDR,2","25,27,RRDR,1","31,35,RRRUR,1","35,35,RURDRUR,2","27,26,RDR,4","29,26,RDR,4","30,25,RURDR,1","29,28,RDR,4","31,30,RUR,4","33,24,RDR,1","31,28,R,4","35,24,RRDLDLDR,1","33,34,LURUR,1","41,39,URDDRU,2","34,33,RRURDRURDR,1","46,44,URDRDR,2","49,46,RU,2","51,46,URURULU,2","53,42,ULU,2","35,30,LDRD,1","40,37,RU,2","44,40,URDDRDRU,2","48,43,URDDRRULU,2","51,42,ULLU,2","47,38,DLDRRD,2","40,36,LUR,2","42,37,RRRRU,2","41,35,UR,3","33,28,UURDDDRURDR,4","42,35,DRU,3","36,31,URRUR,1","37,31,RRURURUR,2","41,33,R,3","48,39,URDR,2","50,40,RU,2","44,36,RU,3","44,35,ULU,3","37,28,UURURDR,1","40,32,URURURURDRURDRUR,2","38,28,URDRURUR,1","42,27,RURDRUR,2","46,27,RURDRUR,2","47,37,RULURUR,2","41,32,RUR,3","43,30,RRRRDRUUR,2","49,28,RURURULURULU,2","43,32,RDR,3","44,31,RDR,3","45,34,RUR,3","42,25,RURURURUR,1","47,32,RDRUUURURURUR,2","49,35,DDRURDR,2","50,38,R,2","50,35,RULURULURUR,2","52,29,RURUULURULU,2","47,20,RDRUURUR,1","53,40,ULURUULURULURULUR,2","54,30,U,2","54,23,ULLULURUR,2","51,17,R,1","52,16,R,1","53,15,RDRU,1","54,21,LUR,2","57,8,LDLULLDRDLDRDLDRDR,0","56,14,ULURULURRURDDLD,0","52,12,UU,0","29,15,D,1","3,20,U,0","50,21,DLLDRRDLLLLDR,2","48,25,RR,2","43,38,RRR,2","55,20,ULULURR,2","26,4,RRDLDRDR,0"]},"29":{"sig":"1wxa9ek","w":54,"h":66,"left":31,"pal":["#2359A8","#3A7BD5","#5D9CE6","#3A5A8C"],"s":["0,36,DRURDRURD,0","1,38,RDLDRDRUR,0","3,39,URDRDRURD,0","5,37,URDRURD,0","3,47,UUURULURUR,1","6,41,DLDD,0","1,44,UURDDDLDRDDRD,1","7,38,LL,0","4,45,DD,0","7,41,RRD,1","5,45,DRURDRUR,1","6,43,DR,1","8,42,LDRDRURUUR,1","5,47,RDLLD,1","11,42,RDLDLD,1","5,53,URULURUL,1","5,54,RURURD,1","6,55,RURDRUR,1","7,56,RDRURUR,1","9,58,RURURDR,1","10,59,RUR,1","7,47,RDLDRDLDR,1","3,51,URD,1","12,44,RDRDRD,1","16,52,URULURULU,1","11,48,LDDDLDDRURUUURDDDRUUUULULUURDRDRDRDLDRDLDRD,1","50,36,RRRDLDLDRD,0","47,43,UURDDRUUULLLURURDRURD,0","46,38,ULU,0","52,41,DDDLD,0","51,40,LD,0","52,45,DLD,0","51,41,DLD,0","51,48,LDLULULDLULDLULD,0","51,37,LLULDLU,0","50,51,ULD,0","49,52,LULD,0","14,53,LLLDRDRDRDR,1","46,50,URDRU,0","45,49,LDRDRDLDR,0","49,47,UULLDLLLURULU,0","50,47,UUULLLLULULU,0","43,41,DLU,0","41,42,DRRDLDR,0","40,47,URDRUR,0","47,53,RDLDLULD,0","40,44,DRU,0","38,49,URULURU,0","37,47,DLDRDRD,0","13,58,RRDLLD,1","13,61,RURDR,0","16,60,URDRURDR,0","41,54,URDRURDD,0","14,62,RRDR,0","17,61,DRURDR,0","18,63,RDRURDR,0","20,61,RDRDR,0","23,64,RDRUR,0","43,55,LDRD,0","26,65,RURDRUR,0","45,57,ULD,0","39,55,URDRDDR,0","44,58,LDLULD,0","42,60,LLDLDLULD,0","36,62,ULDLU,0","37,63,LLLDLU,0","16,58,RRU,0","33,62,ULDLD,0","39,60,LLLLU,0","35,57,DRDRRRR,0","19,58,U,0","16,57,RURU,0","40,58,LLLULULURULU,0","34,60,ULDLUU,0","22,61,RDRU,0","21,60,ULURULU,0","16,56,LURRURU,1","19,56,URU,0","38,57,RRULLLURULULULU,0","14,55,URRURURU,1","22,60,RULU,0","42,48,LDDDRUURDDRDLLLLDLLULULULU,0","33,52,RULURU,0","31,61,ULDLU,0","24,60,URDRU,0","31,57,DLDR,0","26,61,LDDRURDRRRULLULU,0","28,57,DRDLD,0","27,59,ULLURRU,0","34,57,DLULU,0","23,58,RU,0","21,56,UUU,0","22,57,RULURU,0","22,54,URU,0","34,55,DLULU,0","31,56,U,0","29,57,RULLURU,0","30,50,DRDLDRDLD,0","32,52,DRDRU,0","32,51,U,0","31,50,ULURU,0","19,50,DRDLDR,1","18,50,U,1","24,56,URDRU,0","27,55,URURU,0","21,50,DDR,0","26,54,LLURULU,0","26,53,RURU,0","26,52,ULU,0","29,51,ULU,0","29,49,ULURRURU,0","27,51,ULURU,0","23,51,LURULU,0","26,48,URULU,1","23,48,U,1","22,47,URULU,1","24,48,DR,0","24,47,U,1","25,48,UUU,1","24,45,ULULU,1","25,44,RULLULU,1","22,41,URULURU,1","22,37,URULURU,1","27,44,DRDRU,1","31,44,U,1","22,33,URU,1","22,31,URU,1","28,44,ULULLU,1","24,41,URULURU,1","24,37,URULU,1","30,45,ULURU,0","31,42,ULURULU,1","31,38,ULURU,1","28,42,RULU,1","29,40,ULURULU,1","29,36,URURULU,1","31,32,ULURU,1","26,41,RULU,1","27,39,ULURU,1","26,36,URRURU,1","27,34,LLULURU,1","24,31,URU,1","28,33,LLURU,1","26,31,URU,1","29,32,LURU,1","28,30,U,1","32,25,DLDRDL,2","37,27,LDLULDLU,2","37,28,RURDRU,2","41,28,URDRU,2","44,28,URDRU,2","43,24,RDLDR,2","45,26,RULURU,2","47,27,UUUUULUL,2","45,23,ULULDL,2","39,24,RURDRURR,2","42,21,LDLUL,2","40,26,RRULLLDLU,2","37,26,LURU,2","38,24,URULUL,2","36,24,URULULDLULDLULDLU,2","35,26,LLURRUL,2","35,23,LLDL,2","32,23,LDDLDLU,2","7,28,RULLURU,2","11,26,LULDLU,2","6,23,URDRDL,2","13,25,DLUL,2","9,27,RRDLL,2","9,24,URDRU,2","12,27,DRURDRU,2","14,26,RULU,2","8,21,RDL,2","16,28,URDRU,2","16,26,URDRU,2","12,22,DRDL,2","13,22,URRDLDRDRU,2","17,24,URDRU,2","19,28,UUURU,2","20,26,DDRURDRURDRURDRU,2","16,22,URDRU,2","19,22,U,2","24,26,LULDLU,2","29,29,RUULDLUU,1","23,23,DLL,2","22,23,LLU,2","20,21,RDRU,2","24,25,U,2","25,26,U,2","24,23,ULU,2","24,21,RDRU,2","25,23,DRURU,2","29,23,DRU,2","26,25,DRURU,2","22,20,RULUR,2","29,20,RRULU,1","24,20,URDRU,2","28,23,URU,2","22,17,URURDRUR,2","26,17,LDLUL,2","26,16,RURDR,2","31,18,U,1","31,16,LU,2","19,4,DLDRDRU,3","19,3,RUR,3","20,5,URURDRURDDRURULUR,3","18,7,DRDRUR,3","21,1,RDRRUR,3","21,5,DDRDR,3","23,1,URRR,3","23,5,LDR,3","30,4,LDLULUU,3","26,1,RUR,3","28,1,DDR,3","31,6,LURU,3","30,9,RULUR,3","32,8,DRUR,3","32,7,RULUR,3","34,9,RUULU,3","35,6,ULU,3","31,2,DLU,3","29,2,U,3","23,9,LL,3","30,17,LLL,2","26,18,RRR,2","28,19,R,1","27,20,R,1","12,21,LL,2","28,21,L,2","11,22,L,2","45,41,RD,0","9,46,RDLDDD,1","40,48,DLDRDLD,0","29,0,RDRRDRDLDR,3"]},"30":{"sig":"ozekt8","w":62,"h":61,"left":25,"pal":["#1F7A38","#2D9C4A","#9EE08A","#F2BE22","#222129","#56B856"],"s":["18,59,RULUR,0","20,60,RULUURDRURDR,0","18,56,RULURULUR,0","20,56,RULURULUR,0","23,59,LDRRURURU,0","24,57,RURULURU,0","18,49,RDLDR,0","22,56,RRULLURU,0","24,54,URURULU,0","22,51,ULDLU,0","22,53,URRULU,0","24,50,URULL,0","23,49,LULDLULLURU,0","17,47,LULULURUL,1","13,45,LULDLULDL,1","8,44,LDLULDLU,1","5,43,RULUR,1","13,44,UURULURU,1","3,45,UURULURUL,1","2,40,DLUURURDRU,1","7,43,URDRU,1","5,40,RULURULURR,1","3,37,R,1","7,41,RRULLURULURUURDR,1","10,35,R,1","17,46,RURULURULU,1","9,37,R,1","10,42,DRUULUULUR,1","16,45,RULURU,1","15,42,RURULURU,1","15,41,UUURURULUR,1","12,43,UUU,1","11,40,URRURU,1","21,47,LURRDR,0","15,37,ULURUR,1","11,36,DDRURULURU,1","11,34,RURURURDRU,1","14,34,URRRDRDRU,1","24,47,RULLULU,2","15,30,RURUR,1","18,40,URDDR,1","26,50,U,0","23,44,RDRURDRU,2","31,49,LLLLDDRURDRURDRU,0","33,51,URU,0","26,46,RDLDRRU,2","21,45,LURURULU,1","18,38,RULURR,1","20,40,RU,1","20,39,URU,1","22,41,URDRUR,2","28,46,URDRURDR,2","23,43,URDRUURUR,2","22,39,URULULU,1","20,35,URULLLULUR,1","23,39,RURDRURDR,2","17,30,RURUU,1","29,47,DRURDRURU,2","26,42,DRUURURDR,2","28,44,UURDDRURDR,2","32,45,RURDRU,2","30,42,RURDDRU,2","32,49,RURUURD,0","23,36,RDRURUR,1","26,37,RRDRDRDRUR,2","27,36,RURDR,1","29,37,RDRURDRDRU,2","32,40,RDRURU,2","22,35,RULURU,1","20,32,LUURDRDRUR,1","35,48,RUURDRUR,2","35,49,DRURDRURDR,0","35,51,RDLDRD,0","35,54,DRDLDRD,0","37,55,UURURURDDLDLDDLDDRURDR,0","36,59,RRDRURDRURRU,0","44,58,ULURULU,0","44,54,ULURULURULU,0","42,58,LU,0","42,57,ULURU,0","40,57,ULURURURULURULURU,0","40,49,URU,0","43,47,LU,0","43,46,RU,0","45,46,URULURRU,0","48,42,ULURURULU,0","46,42,LURULURU,0","47,39,UULLDLDDLU,0","24,35,RULUR,1","36,45,URDRU,2","34,43,URURU,2","35,43,RURDRU,2","26,34,URDRUR,1","29,34,RDRDR,1","21,30,RURDRDR,1","24,32,RRURDRUR,1","29,32,RDRDRDRDRU,1","33,37,RRDRDRDDRU,2","20,29,RURU,1","41,46,LULURULURU,0","39,41,URU,2","20,28,URU,3","20,26,UR,3","19,23,RDR,3","43,45,LLU,0","41,43,U,2","43,43,UURDDDLLUUULU,0","42,40,ULURRU,0","25,30,RULLU,1","45,32,RDLDRDLDR,0","22,26,UR,3","47,34,DRURU,0","50,33,ULURULURU,0","25,28,RULUR,1","47,33,RULU,0","23,26,DRU,3","24,25,RRRDR,1","28,25,RDRUR,1","48,31,U,0","43,36,RULURU,0","27,30,UUURDRUR,1","39,38,DLULU,2","42,37,U,0","28,29,DRURURDRU,1","40,38,URU,0","46,31,LLDLDLU,0","33,34,RU,1","31,32,RDRURURDRU,1","30,30,DRURDRU,1","49,28,LURRULU,1","50,25,ULURULURU,1","35,36,UUURDRU,1","39,37,LU,0","48,26,ULDLULDLULDLULDLU,1","36,35,DRURU,1","40,34,DDLU,1","48,24,LURULU,1","48,21,URURULU,1","50,17,ULURULL,1","34,30,RULLU,1","31,26,DRU,1","32,25,RDDRDRU,1","38,33,ULUULU,1","41,35,RULUULDLUULURU,0","48,29,LDLLLLLDLLURULULU,0","46,24,UULDDLULDLU,1","37,29,ULURULU,1","34,25,DRU,1","46,21,LURRU,1","48,19,ULURUULUL,1","47,16,LULUL,1","44,22,LLURU,1","44,21,UURRUL,1","46,17,LULULUL,1","39,26,U,1","41,24,LURULU,1","41,21,URURURUL,1","43,16,LULULDL,1","38,29,UUUUURULU,1","39,22,ULU,1","61,3,DLUULULULDLULDLUL,1","60,9,URULURUL,1","61,9,DLDLDL,1","58,13,LULDLUL,1","58,5,URULUL,1","59,5,DLDRDLDRDL,1","54,13,LULDLULDLUL,1","57,6,ULURULUL,1","58,11,LULDL,1","57,7,DDLULDDLDLUL,1","52,11,LULDLUL,1","48,13,LULDLULDLU,1","56,6,DLULDDL,1","54,9,LLULDLUL,1","49,9,LULDDLUL,1","53,1,LULDLULDL,1","54,2,LL,1","55,5,UULLLLUL,1","48,11,LLLUL,1","49,2,LDLULDL,1","49,3,RDL,4","54,5,LDL,4","54,4,LLDL,4","53,7,LLUL,1","50,7,LULDLUL,1","50,5,L,4","44,11,LULDLUL,1","48,4,DLULDLULDL,1","41,4,DRURURURURULLDLULDL,5","40,1,DRDLLDRDL,5","38,5,DRDL,5","40,17,DDDLULURUL,1","46,7,DL,1","36,22,RULU,3","35,20,DLU,3","34,24,URUL,3","34,19,RU,3","34,18,U,3","41,19,URULUL,1","39,16,LUURULURUL,1","45,6,DLULDLULDLDL,1","44,9,ULDLULDLL,1","34,11,U,3","35,10,RU,3","35,9,LU,3","35,7,RDL,3","35,6,LU,3","43,2,L,5","37,9,U,3","40,11,DRRDLL,1","42,27,RRRRRDLLLLLLU,1","42,29,RRRR,1","47,36,R,0","0,38,R,5","2,43,U,1","20,43,U,1","38,48,R,0","37,52,UR,0"]},"31":{"sig":"bljycb","w":59,"h":69,"left":31,"pal":["#6E4422","#DEC59E","#222129","#946138","#BA8456"],"s":["38,66,ULDLULDL,0","37,67,LDLULDL,0","38,64,ULDL,0","38,62,LURUL,0","29,68,RURDRURU,0","35,64,URUL,0","34,65,LURU,0","34,62,LDLDLUL,0","32,65,DLULUL,0","32,62,LURRRRRU,0","30,66,LULULDLU,0","29,63,LURRU,0","35,60,LURRURU,0","25,66,RDRURDR,0","33,60,LLLLLL,0","35,58,LURRURU,1","28,68,LLLULDLU,0","22,68,ULULURU,0","20,64,URU,0","25,65,ULDDLU,0","22,66,UURULU,0","29,61,LLDDLU,0","33,59,ULDLU,1","37,59,RUUUUULULURULU,0","39,55,UURULURU,0","38,53,UUULUL,1","39,50,ULURULURU,0","41,48,DRDLD,0","40,49,UURULUR,0","35,53,DRDLLDR,1","20,62,URULU,0","42,48,RULURULUL,0","44,47,UURURULU,0","46,42,ULURU,0","33,57,ULDLU,1","33,54,DL,1","30,59,ULDLUL,1","27,59,LULURULU,1","24,63,RULLULU,0","43,42,RDLDR,0","34,54,UURULURULURULLDLUL,1","30,57,ULDLU,1","27,56,D,1","31,55,LU,2","40,43,RURD,0","40,44,LULDDLUL,0","24,61,RRULLLULULU,0","20,58,U,0","33,53,UL,2","44,41,ULDLUL,0","41,41,LDLL,0","31,53,RDL,2","33,51,UUL,1","58,29,LURUL,3","56,28,ULDLULDLULDLULDLULU,3","54,31,RDRURU,3","57,26,LULDLULDLU,3","53,30,URDRURD,3","48,29,RDRURDRU,3","50,25,DLL,3","54,32,DLUULD,3","52,33,DLULDL,3","51,31,DLULDDL,3","48,32,UULLURULU,3","45,39,LURRULL,0","51,26,U,3","31,52,LDL,2","30,50,RDRU,1","42,29,URURDRU,3","44,31,RULUR,3","30,51,LDL,2","45,26,ULDLUL,3","42,26,DLDL,3","43,29,DLDRDL,3","41,25,DLDLDLU,3","40,25,LDLULDL,3","36,25,LDLULDL,3","32,25,LDLUL,3","47,31,LDRD,3","29,55,UL,2","28,53,LUL,2","28,55,LUL,2","26,53,LU,2","25,54,LULDLUL,1","36,48,RULUL,1","47,34,RDL,3","36,45,L,0","43,38,DL,0","45,34,DRUULULDLDRDL,3","23,58,RULLUL,1","31,49,ULDLULDL,1","29,50,LDL,2","40,40,UL,2","39,29,RDRU,3","23,55,RDL,1","22,55,LULUU,1","44,36,LDLD,3","35,44,LDL,3","37,27,DLUL,3","41,31,DLUL,3","39,30,LULDLUL,3","35,28,LULDLULDL,3","30,27,LULULDLUL,3","41,35,RDL,3","34,46,LLLLDLUL,0","28,47,LDLULDLUL,1","37,39,RDRDL,2","39,34,RURDRU,3","41,37,DL,2","37,43,LLURRULLUL,0","37,40,LUL,2","33,44,URUL,3","34,41,LULDDLUL,3","32,45,UULDLUUL,3","31,45,LLUULULDL,3","40,37,UL,2","24,52,LURUL,1","38,38,RU,2","38,31,LDRRDLDL,3","37,33,LUULUL,3","34,29,LDLULDL,3","30,29,LULUL,3","38,37,UL,2","26,51,LURULL,2","35,37,URDRDL,2","22,52,LURUL,1","27,46,LL,1","40,35,LLL,3","28,45,ULDLUL,3","25,45,LDLULDLUL,3","34,39,LURULURUL,3","23,49,ULDL,1","22,47,LDL,3","20,56,ULUULURULURU,3","17,51,ULURRU,3","19,48,URULULDDL,3","17,48,LU,3","36,34,DLUL,3","32,39,ULDDL,3","34,31,L,3","35,33,ULDLDL,3","33,32,LDLDL,3","32,31,LDLUL,3","29,30,LULULUL,3","30,33,LULULULULULDLULDLUL,3","29,41,LURURUL,3","15,48,ULURULLU,3","25,26,LDLULDL,3","24,25,L,3","22,25,LDLDLUL,4","24,44,LURUL,3","20,25,LLLDLUL,4","25,43,URURUL,3","32,37,L,3","22,44,ULDLUL,3","19,44,LUL,3","28,39,ULDL,3","30,37,L,3","32,35,DLULDLUUL,3","28,33,LULUL,3","25,30,LDLULDL,3","21,30,LUL,3","28,37,LURUL,3","27,34,LULULDLUL,3","25,41,ULDL,3","26,38,ULDDL,3","22,42,L,3","23,40,LDL,3","12,44,URULURU,3","24,38,UURRULUL,3","24,35,LULULUL,3","12,40,URULURU,3","20,31,LUL,3","17,46,LURULULDLU,3","18,27,L,4","12,36,URUL,3","16,27,LULUL,4","19,28,LL,3","16,28,L,4","20,33,LULUL,3","21,34,LLLULUL,3","13,26,DRDL,4","18,29,LL,3","15,29,LDRDLDL,4","22,35,LLLLLULUL,3","18,37,LDDDDDRUUUURURDDLDDDRUURUUURDDRUUULLLLLLLULULUL,2","12,28,ULULDLUL,3","8,25,LDLULDLU,3","0,29,RULURURURD,3","7,32,RULLUULLULULD,3","5,31,ULLLLDRDRURD,3","4,27,RDRURD,3","8,27,DRDLD,3","4,33,RURD,3","6,34,RURDRURD,3","9,30,DDRUUUURD,3","13,31,UULDLDRDLD,4","8,0,DRDRDL,0","7,1,DRDLDR,0","10,6,DLULURUR,0","9,8,RDRURDR,0","14,9,DLDR,0","11,7,URDR,0","10,10,RDRU,0","14,12,LDRDLDR,0","10,11,LULDLULDL,0","10,5,R,0","8,12,RDRURDRU,0","15,15,URDRURU,0","15,11,URURURDDLDLDLDRRUR,0","17,7,RURU,0","16,8,UURURUR,0","5,10,ULDLUL,0","16,5,URURR,0","2,12,RURDRRR,0","1,9,DRDL,0","15,18,ULURR,0","18,17,LDLU,0","17,16,R,0","19,17,DLDLLDR,0","18,20,RURDDRDL,0","18,23,ULURRDDRR,0","50,0,DLDLDR,0","48,4,LDLDR,0","47,7,LDRDLDRDRURDRURDRUR,0","53,9,RDR,0","48,9,URULUR,0","51,1,DLDR,0","48,5,RUR,0","45,7,DDLDRDRDR,0","55,9,RDR,0","48,12,R,0","45,12,LULULU,0","50,13,URRRURDR,0","55,11,R,0","44,13,LU,0","45,15,UURRRR,0","41,9,DLDRDRU,0","40,9,URULU,0","43,14,LULLU,0","42,8,UULU,0","40,14,RDRDLDR,0","40,18,LURU,0","39,7,UURU,0","41,18,R,0","43,18,URULUR,0","41,19,L,0","39,19,LDR,0","40,23,URULUR,0","39,22,ULDLDRR,0","6,2,D,0","52,3,U,0","39,4,URR,0","41,4,R,0","50,6,URU,0","0,10,D,0","56,12,RURU,0","42,20,U,0","7,29,D,3","11,34,DL,3","14,40,RRULLURRULULU,3","14,41,RRDLL,3","20,51,U,1"]},"32":{"sig":"twxi4o","w":62,"h":64,"left":41,"pal":["#8352B5","#5F348C","#A978D6","#FFFDF8","#222129"],"s":["0,57,RDRURDR,0","5,58,ULULURULUR,0","6,57,ULURULU,0","7,56,UURURU,0","2,53,DLDRDL,0","1,53,URURDRUR,0","2,50,RURDRURDRU,0","3,59,R,0","0,55,D,0","4,48,URDR,0","5,46,RDRDRDRURU,0","5,52,RUR,0","8,47,RULLULUR,0","6,53,RURUR,0","10,46,RDRURULURU,0","14,44,URULURULU,0","16,41,URULL,0","8,50,RRURUR,0","8,44,DRURDRUU,0","12,43,URULURULURU,0","10,43,LURRU,0","58,57,RDRURU,1","57,56,DLDRDRU,1","61,55,ULDDLU,1","55,57,URURU,1","54,56,URURURULU,1","54,54,LULU,1","54,53,RULLU,1","58,56,UURURULU,1","58,53,UULULU,1","55,51,LURULURULU,1","52,51,LURRU,1","8,43,LURURRURU,0","9,40,URURU,0","12,37,URULURU,0","59,50,LULULU,1","51,49,RURULURU,1","50,49,URULURU,1","50,45,URULUR,1","49,48,UULURULU,1","49,43,ULURU,1","47,44,ULURULLU,1","44,40,URULURURU,1","52,45,URULURULULDLUURULU,1","50,36,LDLU,1","56,46,LULU,1","17,63,RULUR,1","18,55,DLDRDLDRDL,1","19,62,DRURU,1","19,61,RULURULU,1","16,60,ULURU,1","16,56,URURU,0","22,60,LURULU,1","20,57,ULURURDRU,1","19,54,URULURU,0","21,56,RDRUUUURU,1","17,53,URU,0","21,53,RURU,1","21,52,URULULURU,0","19,46,DLDRDLDR,0","20,47,URULLU,0","23,43,DLULDLUL,0","22,49,URDDRURULU,0","25,47,ULURULU,0","26,45,UULULU,0","14,38,URDRU,0","49,39,ULDDLU,1","46,40,UURU,1","47,36,U,1","20,42,RULU,0","14,36,U,0","18,38,LU,0","16,36,LU,0","40,62,URULURULURULURULURU,1","39,60,UUULURULURU,1","43,57,DLDRDLDR,1","43,53,DLDRDLD,1","42,53,URU,1","46,60,UU,1","40,50,DLDR,1","41,51,RULURULURU,1","43,50,UUU,1","38,51,DLDR,1","37,51,URRURULURU,1","41,46,URULU,1","38,49,LLURULURU,1","38,48,UURU,1","40,45,ULURURULU,1","38,45,ULURU,1","39,42,ULLDLU,1","41,40,U,1","22,40,DRDL,0","23,40,RULURULURU,0","18,37,ULULULU,0","14,34,UU,0","15,32,UL,0","18,35,ULULU,0","22,39,U,0","18,33,ULULURUL,0","13,32,UULURULLURULURURDRUR,0","10,26,UURULURULUR,2","22,34,DLDRDLLDRDL,0","23,35,URULURULUR,0","48,33,DRDL,1","19,38,UURULURU,0","21,34,URULU,0","35,42,DRDLDR,1","19,33,URULLURU,0","22,31,ULURU,0","18,29,URU,0","20,30,UU,0","13,27,URDRUR,2","15,25,RURDDR,2","43,37,URURU,1","40,39,LURU,1","43,38,LLU,1","27,42,LUULUURDRURDRURDRDLDRRU,0","29,40,DLULD,0","25,37,RULURULU,0","39,37,URULURULURULURULURR,0","42,37,ULURULURULURULURURDRU,1","47,33,URU,1","47,34,LU,1","12,23,URDRURDR,2","45,33,URURURULU,1","33,38,DRDLDRR,0","32,39,ULULURULURULURULURU,0","48,28,ULURULURU,0","46,30,U,0","12,21,URDRU,2","27,37,URDRUU,0","37,40,RU,1","38,38,U,0","35,40,U,0","44,34,LURULURURU,1","36,40,URULURURU,0","49,30,UURULURU,1","51,26,UULURU,0","49,25,UUURURU,0","45,28,RULURULU,0","46,24,URURURURU,0","51,19,ULURUL,0","19,26,ULURU,3","51,15,LULDLULDLU,0","10,19,RULURU,2","10,16,URURDRURDRU,2","28,35,LURRULU,0","29,32,ULURURURU,0","26,33,RULLURULU,0","27,31,UURURU,0","26,29,URURULURU,0","30,27,ULURULU,0","12,19,URDRURDRU,2","38,34,ULDLULURU,0","12,17,URDRURDRU,2","23,28,DRURU,0","26,27,U,0","34,37,DR,0","35,37,URULULDLU,0","34,36,LDLUUUURRU,0","15,21,URDRU,2","20,27,URDRRRU,3","25,26,URULURULU,3","27,24,URULU,0","16,22,RDRURURU,2","18,21,URURULU,2","44,23,DDDLDR,0","45,23,U,0","21,24,DRDR,3","17,19,RULURULULU,2","38,28,DLDRDLDR,0","21,22,DLU,4","43,25,U,3","23,24,DR,4","22,24,URU,4","24,24,UU,4","22,22,U,4","21,21,URU,3","21,19,URULU,2","20,17,ULULU,2","36,30,ULDDLU,0","17,14,URULURUL,2","33,32,LURULURRU,0","37,28,LLULU,0","42,27,UU,0","49,19,ULDLULDLU,0","49,17,ULDLULDLU,0","43,23,U,3","41,24,RUUULU,4","44,22,ULULULURULU,0","47,21,ULDLULULU,0","44,18,ULULULURU,0","44,16,ULURULULURU,0","45,15,UURULLURULU,0","16,13,LURULU,2","16,10,ULULURUR,2","14,13,LLLURU,2","13,12,RULU,2","40,26,DRUU,3","16,5,RURDRUURDR,2","39,27,LU,3","39,26,URU,4","40,22,DRU,4","37,24,DR,4","38,24,RU,4","23,21,RU,4","36,27,RULULURU,0","37,22,DR,4","31,26,URULULULULU,0","40,21,ULU,3","40,19,ULURULU,0","40,15,ULURRULU,0","41,11,URURURU,0","32,28,RULURURULULULULULU,0","47,13,RULULUR,0","23,20,U,3","39,21,DLU,4","24,19,ULURU,2","19,14,URDDRURDDRU,2","20,2,RDRDRUR,2","49,13,RULULU,0","48,9,LU,0","24,15,UUURURRDLDLDDRURURUUULLLLULLLLULLLLURURDRURURDR,2","22,5,RDRUURDRURDRU,2","38,20,U,3","37,21,U,3","34,23,ULULULULURU,0","35,23,URU,3","47,7,LDLUU,0","36,16,DRURDDLDLULDLU,0","28,19,URURURU,2","45,5,LDLULDLULDLU,2","44,4,LLULDLULDLDDLU,2","36,20,LDLULULURU,3","27,20,LLUURDRUURURURU,0","32,17,URRDRUURU,0","26,17,LURRURURURULU,2","41,2,LLUL,2","20,7,RDRURDRURURDRURDRU,2","31,14,URDDRURU,2","33,13,ULLULU,2","25,8,DRURDRURDRU,2","34,12,ULLULU,2","37,14,DRUULLLURULU,0","43,7,LDLDLDLLLLULURU,0","22,1,DRURDRDRURDRU,2","33,10,RULLULULU,2","31,6,RDRDRURU,2","37,4,URULULUL,2","34,6,LULURULU,2","31,5,ULDLUU,2","29,2,U,2","30,3,RULURULLL,2","28,1,LUL,2","34,5,U,2","35,5,RULULULU,2","26,1,LU,2","36,3,ULULULL,2","41,7,LLLL,2","40,8,LLL,2","14,10,UL,2","17,9,RRDRRRRDR,2","39,9,LL,2","46,9,L,0","19,12,RRDRRULULLL,2","38,11,RDLL,0","16,27,RR,2","14,28,RRR,2","15,29,L,2","54,43,U,1","22,45,RDLDR,0","44,53,UU,1","16,62,ULU,1","44,57,UUURDDDDLDRDLDRDLDLULDLU,1"]},"33":{"sig":"17cqz8w","w":53,"h":57,"left":34,"pal":["#F07427","#1E232B","#2D3440","#EAE3D5","#465061","#FFFDF8"],"s":["13,55,ULDLU,0","13,56,RURDRUR,0","17,56,RURDRU,0","10,53,RURDRU,0","18,54,ULDLULDLU,0","20,51,LDRDL,1","13,51,RDRU,0","19,50,LDLDR,1","15,50,ULULULURULLURURDRDR,2","16,48,LULU,2","19,54,RRDR,0","25,54,LULDLUULD,1","15,46,R,2","11,34,LDRDLDRDLDRDLDRDLDR,2","18,49,LDLDD,0","20,50,ULULURU,3","9,39,ULURULUR,2","5,41,URURDRU,2","1,42,LURURDRURD,2","0,40,URULURU,2","1,43,DRURUL,2","0,36,URURDRU,2","3,44,RUURD,2","5,38,DLULDLU,2","6,42,URRRU,2","2,36,DRURDRU,2","7,38,LURULURU,2","4,35,RURURULUR,2","4,34,URULU,2","5,31,ULURU,2","1,32,DRU,2","14,43,ULLURULU,2","15,44,URDDR,3","3,33,UULURU,2","17,48,UURURU,2","4,28,LURURDR,2","5,25,RDRU,2","20,48,URDRU,3","6,24,RURUR,2","23,52,R,1","25,53,RDRURDR,1","11,23,LDLU,4","14,41,UR,3","10,22,URDRDRU,4","15,42,URDRDR,3","12,21,RULLURUR,4","12,17,R,4","13,16,URDRU,2","13,14,RULURUR,2","14,10,RULURUR,2","17,7,ULURUR,2","18,3,RURDR,2","19,7,ULURUR,2","19,10,LURULU,2","20,5,DRUUR,2","20,7,DRURUURUR,2","23,3,LULURRDR,2","18,14,LULDLUURRULURULUR,2","23,6,DRUURUR,2","24,3,RURDRDR,2","27,1,LULDL,2","23,8,LDLDLU,2","27,2,RURDRURD,2","28,3,RDRURD,2","14,17,DRUR,2","21,49,R,3","26,5,RDRURDRUR,2","23,9,RUR,2","18,15,LDLU,2","26,6,LDRDR,2","27,7,RDRUR,2","26,9,LDLDLUL,2","21,51,URDRURDR,1","25,52,RUR,3","22,11,LDR,5","20,46,RULUR,3","13,39,ULUR,2","7,29,LURU,2","18,16,RURDR,2","6,30,R,2","12,26,LURUL,4","23,49,RULUR,3","18,13,UURRDLDDRUR,2","16,18,RURDR,2","19,17,RDRURUR,2","8,34,RULUR,2","22,13,RURDR,5","17,19,LDLULL,4","15,21,LU,4","21,14,R,5","21,15,RRURDRURURDRUULUR,2","25,50,RULURULUR,3","22,46,URDRUR,3","28,9,LDLDDLU,2","28,10,RUR,2","30,8,RUURU,2","14,22,RDLDLDR,4","10,25,LDRDLDR,4","32,4,U,2","34,3,DLDRDLD,2","32,7,DRDLLD,2","8,24,DDDDDR,2","35,4,DRD,2","35,9,ULURU,2","35,13,ULURULU,2","19,43,R,3","16,40,RDRDR,3","37,6,DLDRD,2","10,33,URDRDR,2","36,9,DRDLDR,2","27,52,RRDRUR,3","28,51,RULLURULURULULULUR,3","16,39,L,3","13,36,LUR,2","14,39,URULUR,3","18,20,LDDLU,2","18,19,RDRUR,2","19,41,ULULULURULULLURULUR,3","13,33,ULULUR,2","20,42,UR,3","13,27,LDLU,4","13,26,RRUR,4","31,53,RURD,1","15,24,R,4","10,31,LLURRUR,2","12,29,RURUR,2","21,43,UR,3","20,40,RULUR,3","19,39,ULUR,3","19,21,L,2","29,49,URDR,3","38,8,DDDRDLD,2","30,54,DRURRDLDRR,1","34,55,URDDRUR,0","33,49,LDLLD,3","37,56,RUR,0","22,18,DR,2","23,17,DR,0","22,41,URDRUR,3","24,16,RRURDR,2","28,15,RDRDRUR,2","24,17,RDR,0","26,17,RDR,0","22,44,URDRUUR,3","25,41,RDRDDRDR,3","20,21,RURRR,2","29,47,URDRDRURDR,3","34,49,RURDR,1","24,19,RDR,0","38,47,LDRD,1","26,19,R,0","35,52,LDRRDRUR,1","38,54,RURURD,0","18,22,R,2","19,28,LDLULDLU,3","13,31,UR,2","14,31,RURDRURDR,3","17,35,RDRUR,3","16,23,RR,4","22,39,URDRUR,3","25,39,RDR,3","27,41,RURDR,3","20,22,RDLLDR,3","20,37,URDRURDR,3","17,24,RDLDR,4","22,21,DRURDR,3","26,21,L,0","16,34,RULURRDDR,3","16,26,DRRRURDR,2","19,25,RRDR,3","21,24,RDRDR,3","22,23,RDRDRDRUR,3","24,23,RDR,3","31,46,RULLULULUR,3","39,48,URU,1","32,10,RDLLLDLDRDR,2","30,15,RRRDRUR,2","33,13,ULLDRDR,5","20,34,RDRUR,3","23,35,RDRDR,3","26,38,RDRUR,3","29,39,RDRDR,3","28,37,LULULULULULDLULDLU,3","31,44,R,3","34,13,DRRURDR,2","33,46,UR,3","30,43,URDRURUR,3","32,17,RDLDRDLDR,2","23,31,LULDLULU,3","34,46,DRUURULUR,3","20,28,DRURUR,3","22,29,RURURDR,3","23,30,RURDR,3","26,29,RDRURDRUR,3","26,27,RDRUR,3","27,26,RURDR,3","36,47,URURDRURU,1","29,28,RURDRURDRURDR,3","26,22,DRDRUR,0","29,24,RDRDRURDR,3","41,45,UURULURU,1","24,32,UR,3","34,17,DRUURURDR,2","27,35,ULULURUR,3","28,22,LUU,0","29,37,ULUR,3","30,21,RULLLDRDRDRDRUR,3","33,24,RDR,3","30,38,URDRURDR,3","31,39,RDRUR,3","34,40,RURDRUR,3","36,17,DRUR,2","34,19,DRURDRUR,2","30,36,R,3","27,33,URURDRUR,3","31,30,RURDR,3","34,29,RDRUR,3","28,33,DRURDDR,3","31,22,R,3","33,22,RUR,2","34,23,RUR,2","35,24,RURUR,2","32,36,URDR,3","34,37,RDRURDR,3","39,44,LURRULURU,1","41,40,ULURULURU,1","31,34,RULURURDR,3","34,31,RDRUR,3","39,13,DDDDRDLDR,2","41,19,DLDR,2","42,21,DLDR,2","36,33,LDLULD,3","34,35,RDRUUR,3","37,44,UURUURUUUUURUR,3","37,24,R,2","38,23,RDR,2","38,31,URUULLUULUR,3","43,41,UULURULUR,1","37,35,DRUUULUR,3","39,34,URULURUR,1","38,25,RDLDR,2","40,25,DRUURDR,2","46,43,ULULUU,2","45,37,DRDLDRD,2","44,38,UUULLUR,1","47,41,DRURDRD,2","47,43,DRURDR,2","51,44,U,2","40,27,RDLDR,2","49,39,DLULD,2","51,42,RULLURU,2","50,39,ULUR,2","52,40,UULU,2","52,37,ULU,2","41,33,RULUR,1","43,24,U,2","43,22,RDRDLDRDR,2","45,36,URDRU,2","46,37,RDRUURRULLURULURULU,2","44,26,LLDR,2","46,24,DRDRDRDLDR,2","50,29,DDDDDRU,2","32,2,RD,2","28,17,RD,0","31,18,LDR,2","40,23,ULULUR,2","36,21,R,2","45,27,RRDLLDRRDLLDR,2","42,29,DRRULUR,1","43,33,RULUR,1","45,32,RRDLLDRR,2","35,41,RR,3","34,42,RR,3","34,43,LDR,3","17,44,R,3","38,52,R,0","41,54,LDR,0","31,51,RRURDRURDDRUR,1"]},"34":{"sig":"489drc","w":78,"h":42,"left":23,"pal":["#D49812","#F2BE22","#FCD43C"],"s":["73,41,LURULUL,0","70,38,URU,0","71,39,DLULULDL,0","67,36,RDLD,0","74,40,UULULU,0","73,35,DRD,0","74,35,ULURULU,0","74,31,ULURU,0","69,37,URU,0","71,34,RDL,0","71,31,RDLDR,0","69,35,LUL,0","70,34,LURULU,0","70,31,ULURULU,0","68,40,RDRR,0","73,27,DLDLDR,0","71,28,URURU,0","70,27,URURU,0","68,33,LURU,0","67,31,URUL,0","71,24,LDLDLDL,0","67,26,URU,0","74,27,UU,0","73,24,RRRULUR,0","77,22,ULURU,0","75,21,ULDLU,0","77,18,UL,0","73,19,RURDRU,0","68,28,L,0","74,23,ULDL,0","71,23,LULUL,0","71,22,RULLURU,0","72,20,UURU,0","71,18,LDLDL,0","75,17,LUR,0","76,16,ULLL,0","73,16,LDLULDL,0","67,19,RUR,0","73,14,LDLULDLDLDLDLDLULDL,0","69,14,LDLDL,0","66,17,L,0","66,25,LURULUL,0","67,14,LDLDLDL,1","66,22,UL,0","69,24,ULULUUL,0","1,26,URDRURD,2","2,24,LURULU,2","2,27,DRURD,2","4,29,LDRDRURD,2","4,21,DLDRDL,2","8,28,DLULDLU,2","5,26,DRU,2","0,21,URULURU,2","5,25,RU,2","7,27,RULU,2","5,24,URULURU,2","3,21,LURULU,2","6,33,UL,1","7,33,URD,1","12,32,LDLULD,1","13,33,LDLD,1","15,35,LULDLD,1","14,38,RDRU,1","17,37,ULDLULL,1","8,25,ULURU,2","7,22,URULURU,2","20,38,DLULDLU,1","9,29,UUU,1","7,30,DRURDRU,2","16,35,RU,1","12,29,DLDRRD,1","4,20,RURURU,2","9,25,URDRU,2","4,19,ULULULURULURURDRUR,2","5,18,URURU,2","10,28,DRURULLURRUU,1","14,29,LURULU,1","2,11,RUURUR,2","4,17,URURURU,2","15,30,DLUL,1","21,37,ULDLULD,1","14,33,URDDRU,1","65,20,LDLULU,0","5,7,RDRUR,2","9,22,DRRULULU,2","10,20,ULURULU,2","8,17,UURU,2","11,18,UULU,2","8,14,URULUR,2","21,38,DRU,1","4,15,LURRURURULLLURURDR,2","7,9,RURDR,2","19,34,DL,1","8,10,RRDR,2","18,34,ULULU,1","22,37,URDRU,1","23,38,DRURU,1","17,31,ULULU,1","17,29,RDRU,1","22,34,DLULD,1","23,33,DRDL,1","20,32,DL,1","19,32,LURRUU,1","21,33,RULU,1","62,23,RRDLDLULU,0","22,31,U,1","25,36,URDRURD,1","21,30,U,1","60,25,DRU,0","22,29,RDRU,1","6,6,URDR,2","8,5,UR,2","9,3,RDR,2","10,2,RDRDRU,2","61,30,ULURUL,0","59,29,DRDDRU,0","59,31,DLULDLU,0","61,33,DLULD,0","58,34,ULDLUL,0","61,35,DLULD,0","56,36,URDRU,0","60,37,LLLLLULU,0","55,35,ULUU,0","58,30,LURU,0","59,28,ULU,0","55,32,ULU,0","59,26,ULU,0","26,28,DLUL,1","12,2,URDRUR,2","9,5,DRURDR,2","12,5,RDRUR,2","55,28,DRDL,0","9,7,RDRUR,2","15,0,RDRUR,2","23,32,URDRUURDRURDRURDRU,1","54,29,UURU,0","65,14,LDLDLU,1","54,26,URU,0","63,14,LLDLULDLULDLULDLULD,1","26,27,RURU,1","10,14,UUR,2","12,13,LDRDL,2","14,4,URURDR,2","15,4,RDRUR,2","17,2,RURURDR,2","18,3,RURDR,2","13,13,ULUR,2","21,2,RURDR,2","21,0,RRRDR,2","14,12,URR,2","34,34,URURU,1","13,7,RDRURDR,2","15,6,RRDR,2","12,10,LU,2","15,9,LDLULUR,2","15,10,RUR,2","17,10,RURDR,2","18,8,RUR,2","62,17,DLDLULDLULDLULDLULD,1","32,30,DDLDDRURUUUULLLLLLURURURDRURDRURDRU,1","61,16,DLULDLULDLULDLULDLU,1","18,5,DRUUR,2","22,3,RDLDR,2","21,6,LURU,2","53,25,ULDLU,1","25,2,DLDR,2","50,25,U,1","20,8,DRDR,2","49,25,ULDLU,1","63,22,LLLLLLLLLLLDLU,0","34,32,URURU,1","37,30,UU,1","22,6,RDLLDRDRDRDRURDRUR,2","23,8,RDRUR,2","50,23,LURU,1","26,9,RURDR,2","52,21,LULU,1","26,1,RDLDR,2","28,1,DR,2","38,28,ULU,1","62,21,LULLLLLLLDLULULU,0","34,30,URURU,1","36,26,ULURULURULURULURULU,1","24,5,RDLDR,2","49,21,ULDLU,1","28,4,LDLU,2","28,3,R,2","48,23,ULDLU,1","26,12,RDRUR,2","29,25,URDRU,1","46,25,ULU,1","28,11,RUR,2","45,25,LU,1","30,13,LDL,1","32,25,RU,1","32,24,URU,1","34,22,DDD,1","49,19,LU,1","45,22,URU,1","26,7,UR,2","50,18,LU,1","27,7,RUR,2","28,5,RUR,2","51,17,LU,1","51,16,U,1","34,14,DLDRDLDRDLDRDLLDLDL,1","29,23,URURURU,1","30,20,URURU,1","30,18,URU,1","32,16,ULU,1","44,23,ULD,1","30,2,DRDR,2","43,24,DLU,1","47,19,LURU,1","48,17,URU,1","45,20,LDLU,1","30,5,R,2","41,24,DL,1","42,23,ULDLDLU,1","30,6,R,2","52,15,ULLLLDLDLDLDLULDLU,1","29,7,DR,2","30,7,RDR,2","30,9,R,2","37,25,UU,1","33,4,DLDR,2","32,7,RDR,2","39,25,DLU,1","38,24,UULU,1","42,20,DLU,1","40,22,LULU,1","40,21,ULULURULURU,1","37,20,UUU,1","45,19,LLLLU,1","40,17,DD,1","41,17,U,1","40,16,U,1","47,14,LDLDLU,1","34,6,DRU,2","31,10,DLDR,2","32,13,L,1","45,14,LLDDLU,1","37,16,LU,1","32,9,RR,2","35,15,URULURU,1","32,14,RUUULURR,1","38,15,LUU,1","36,7,DLDR,1","34,13,UURUR,1","39,13,DLU,1","37,12,RULUU,1","30,16,LURU,1","42,14,LL,1","59,21,LLLL,1","56,23,LLL,1","59,24,RULLL,0","67,23,D,0","57,28,LURULURUL,0","34,28,LLLLL,1","24,33,RRRRRRULLLL,1","30,34,LLLLL,1","26,38,URDRURUURDRURRU,1","14,37,LDLULUL,1","7,34,RDRURD,1"]},"35":{"sig":"1rg0jrp","w":62,"h":77,"left":42,"pal":["#C22334","#5F5B58","#C65E14","#84807D","#E63946","#3A7BD5","#F25663","#A8A4A0","#5D9CE6"],"s":["58,57,RDRD,0","61,60,LLULUL,0","57,59,LULDLULDL,0","58,56,LDLULDL,0","57,55,LULDLDL,0","53,57,LDLDLU,0","55,53,LDLDLDL,0","53,53,LDLDLDLU,0","54,52,LULUL,0","49,59,ULDLUL,0","52,52,LDLDL,0","51,51,LDLDL,0","51,49,LDLDLDLDL,0","51,57,LLLULDL,0","48,55,ULDLULU,0","46,52,LURULURU,0","49,49,URULUL,0","46,56,LULUUU,0","43,57,RDRU,0","44,51,ULDLUL,1","47,51,URULU,0","40,51,RDRDRU,1","41,53,LULDLU,1","41,54,RDLDLUL,1","40,54,LLDLUL,1","41,57,LDLDLULDL,1","32,57,ULURURDRURDRDRDRURD,1","35,61,DRURUL,1","38,60,DDLDDLUL,1","34,62,DLULDLUL,1","35,68,UURULUL,2","48,48,ULUL,0","34,70,UUULDLULDL,2","34,66,ULULDLU,2","30,63,LULDLU,1","31,69,RDLDRDRUUU,2","28,68,RURURRR,2","26,67,ULURURDRURDRU,2","30,73,LDRD,2","28,69,RR,2","48,45,LU,0","27,68,URUR,2","35,60,ULDDLUL,1","32,61,LULDLUL,1","28,61,LULDLU,1","40,50,URUL,1","43,48,DRUR,1","42,49,UURRU,1","36,58,ULDL,1","46,47,LUURUL,0","35,52,DRURD,1","39,51,ULDLU,1","33,59,ULDLULDL,1","31,57,LU,1","26,63,LDLU,2","26,62,L,1","42,46,RUR,1","29,58,U,1","39,49,L,1","44,44,LURULURUL,3","42,45,ULDLUL,3","41,47,ULDLDLUL,1","37,49,ULULDLU,3","46,43,LURU,1","45,41,URULURU,3","47,38,UULU,3","47,35,ULURULU,3","47,31,ULUL,3","28,59,ULDL,1","42,41,DLDR,3","39,46,ULDLU,3","36,49,DLULDL,3","30,55,LDLDLU,3","36,51,LLDLULDLULDLULDLULDL,1","34,53,LLLDL,1","30,53,LDLDL,3","28,53,LDLULDLU,3","38,44,LURRRUL,3","24,61,UURURUL,1","44,39,ULDL,3","42,40,LDLU,3","26,56,ULDL,3","24,55,LDLULDL,3","24,62,LUUULULUL,2","32,50,LURRULURURULURULURU,3","36,46,LURULURULURULURUL,3","44,33,RDLDRDLDR,3","30,50,ULDLUL,3","27,50,LULDDL,3","24,52,LULDLU,3","37,42,RURULU,3","37,41,UUURU,3","43,37,ULDLUL,3","8,58,DLULDLULDLDLULDL,4","3,58,LURURDRU,4","15,57,ULDLULDLULDLULDLULD,4","42,38,LDLULU,3","31,48,LURURULU,3","32,44,ULU,3","32,42,URURULLDLDLDLULDLUL,3","4,55,RURDRU,4","29,48,ULDLULDLULDLULDLUL,3","42,33,RDLDR,3","40,32,DRDLDR,3","45,32,LU,3","45,31,ULULDLUL,3","39,36,LURU,3","43,31,DLUL,3","39,31,RUR,3","30,46,ULDLULDL,3","8,55,URDRU,4","11,55,URDRU,4","37,35,DDL,5","24,49,DLULDLULULULDLULURU,3","30,44,ULDLUL,3","27,44,LDLDLU,3","23,54,ULDLULUL,3","35,35,RDLD,5","6,53,RURDRU,4","38,34,ULDLU,5","8,51,RURURURDRDRURDRD,4","19,53,D,3","34,38,ULDLUL,5","11,47,RURURU,4","46,28,LURULU,3","44,28,LURULURU,3","46,25,ULUL,3","18,50,URDRD,3","16,56,ULULD,4","19,51,LDD,3","31,39,LDL,3","31,38,LULDL,5","29,39,LDLULDLU,3","16,48,DRDDDDDDDD,3","42,28,LURULURURULURULURU,3","42,19,LDLUL,3","45,22,LURULU,3","34,36,ULDLUL,5","31,36,LULDL,5","44,18,ULUUL,3","40,16,RDRU,4","39,17,RDRRR,4","38,17,DR,4","28,37,L,5","39,16,LURULU,6","35,12,RDRUR,6","41,13,RDLDLUULU,7","40,12,RULUL,7","39,9,LUL,7","35,10,RDRRULU,6","35,11,LULDLUL,6","36,9,ULDLULDLULDLDLULDLU,6","36,6,DLULDLU,7","34,5,ULULU,6","29,4,RURDRDR,6","29,1,DDLDLDRRDL,6","32,1,LDLU,6","31,7,RU,6","36,16,RULUR,6","31,6,ULDDL,6","30,8,LLULDL,6","27,6,LDLDDRDLDRDLDRDL,6","25,44,LURRULULDLDLULDLUL,3","39,30,URUL,3","39,33,ULL,3","35,34,LURURUL,5","38,31,LUL,5","37,18,ULDLUL,4","38,30,ULURUL,5","38,19,L,3","35,13,LDRDL,6","35,16,LLUL,6","40,27,LURUL,3","40,23,RULUR,3","33,34,ULDL,5","41,24,LLUL,3","34,32,L,5","36,19,DRDL,3","23,46,LURULLDDLULDLUULURU,3","37,22,RRULUR,3","36,29,UL,5","34,31,L,5","30,15,RURURUR,6","28,15,RURURUR,6","35,30,ULDLUL,5","32,32,ULDDL,5","32,30,LUL,5","30,34,LUL,5","24,40,UL,3","32,16,L,6","34,18,LULDL,6","31,17,LULDL,6","23,41,ULDLUL,3","28,16,LDL,6","37,23,LULUUULDL,3","33,19,LDL,7","31,19,LDL,7","30,18,LLL,6","29,19,LDLULDLULDLDRDLDRDL,7","26,18,LUL,6","20,41,LULDL,3","17,42,L,3","24,18,LULDL,6","28,35,ULULDL,5","23,19,LDL,7","21,19,LDLU,7","13,48,URDRUU,4","27,36,ULDLUL,5","38,26,UL,3","34,26,RDRUR,5","24,37,RDRU,5","24,36,LULDL,3","24,38,LULDDLULDLULDLDL,3","16,41,LUU,3","16,39,URU,3","21,37,LULDLU,3","26,15,RURURURUR,6","26,16,LULUL,6","24,16,LUL,6","22,16,LDL,6","20,18,LUURURU,6","34,27,DLUL,5","32,28,LULDL,5","22,14,UL,6","24,7,DDDLDRDL,7","38,24,LLDL,3","32,26,R,5","30,32,UL,5","30,30,LUL,5","29,32,LULDL,5","28,30,LUL,5","35,23,DLDL,3","30,26,R,5","26,31,ULULDL,5","23,32,DRDL,5","21,35,LURRUL,3","20,11,DRURU,7","25,33,UL,5","25,31,LL,5","34,23,LDLDL,5","29,27,UL,5","28,27,DL,5","29,25,RURURURRU,3","26,28,L,5","18,34,DRU,3","27,26,DL,5","16,37,LDLU,3","16,35,DRU,3","20,14,ULDDLDDLDDRDLDRDL,7","20,32,DL,3","33,21,LLDLDLDLDL,7","16,20,DDDRDL,7","25,25,RDLDLDLD,8","21,31,RDL,3","18,33,LDL,7","22,30,LURUL,7","15,36,LURU,3","14,34,U,7","20,31,ULDL,7","19,32,LLUL,7","16,32,DLULURU,7","24,26,ULDLDL,8","20,29,ULDL,7","18,30,LUL,7","15,29,U,7","19,27,RURUUUU,7","17,27,RDLLULU,7","22,25,UUUULLLDRDLLDRDL,7","19,26,LLUL,7","31,0,L,6","23,8,DL,7","27,11,RR,6","27,12,R,6","23,13,R,6","30,21,LLLLL,7","25,22,RRRR,7","15,25,UU,7","26,23,L,7","28,23,L,8","20,24,D,7","27,24,L,8","16,45,LURULU,3","20,44,LU,3","15,51,LLLLLDRRRRRRD,4","15,53,LLLLL,4","20,54,DL,3","35,56,LL,1","23,58,RULL,3","34,57,L,1","18,57,DL,4","27,70,R,2","12,50,L,4","29,70,RDLLDRR,2","30,76,RUURULU,2"]},"36":{"sig":"1m2ra0w","w":62,"h":77,"left":23,"pal":["#E63946","#FCD43C","#F2BE22","#2D3440","#E8E2D5","#C22334","#5F5B58","#84807D"],"s":["44,11,LULDL,0","41,12,DLULDL,1","42,9,LDLDLULDLUL,0","38,12,LDLDRDLDRD,1","40,9,ULDLULDL,0","39,7,LULDLDLDL,0","35,7,LDLULD,0","33,9,LDRDLL,0","37,5,LDLULDLU,0","34,4,RULULDLULD,0","32,1,LULDLD,0","30,2,DLDRDLD,0","36,11,LULD,0","36,12,LDLULDLULD,1","41,14,DLDRDLDRD,2","40,14,LD,1","30,6,DLDRD,0","38,14,DD,1","39,16,DLDRDRDRD,2","26,5,LURURURD,0","27,4,RDLDLDRDLD,0","24,5,DRDLD,0","25,8,DLDRDLLULDL,0","28,6,DDDLDLD,0","33,19,RURULURULUR,1","23,6,DLDRDLLDL,0","29,9,DLD,0","33,4,LDDLDDDDLD,0","20,9,LDLD,0","30,16,RDLDRDRURULURULUR,1","38,19,LULDLDLDRRURDRURD,2","31,14,DLULDLUL,1","41,22,RDLDRDLDRRURDRURD,3","45,22,LLDRDRURDRD,3","30,12,DLULDL,1","40,21,DLDRDL,2","30,20,RDRURD,2","30,19,LULDLULDL,1","38,22,DLULDLULD,3","26,16,RDRURD,1","27,15,LULDLUL,1","26,17,LULDL,1","25,18,LDLUL,1","27,11,DLDLULDL,0","23,12,LDL,1","21,12,LDDRDLD,1","21,17,RURULU,1","20,17,DRDRDRDLL,1","20,19,D,1","40,26,ULD,3","38,24,DLULDLUL,3","41,27,RRDRDLDRDLDRDLLULDL,4","42,28,DLULULDLUL,4","38,26,LLLLUL,3","42,30,DLULULD,4","38,29,DLUULULD,4","30,21,LULD,1","40,31,DLULDL,4","37,31,LUULDLUL,4","33,24,UULDLULD,3","44,34,LDRDLD,0","45,36,DDDDDDD,4","44,37,DLDRDLDRD,0","32,24,LDRD,3","34,27,DLULDLULDL,4","42,34,DLULDL,0","31,26,LULDLUL,3","30,24,LULDLUL,3","29,27,LDLUL,4","27,26,LUULULDL,3","23,22,RRRRRR,3","23,23,LULDL,3","42,36,DLULDL,0","36,36,RURDR,0","39,33,LLLULULD,4","39,34,LLLDLDL,0","33,30,DDLULDL,4","42,38,DLULDL,0","36,38,RURDR,0","36,37,LDLULDL,0","40,43,URDRURDR,0","42,41,ULDLUL,0","32,29,DLULDDLDLULDLULDLUL,4","29,29,DLULDLUULULDLULDLUL,4","35,33,LLLLLL,4","35,34,LDLDLDLDL,0","33,34,LDLDLDLULDLULDLULDL,0","31,34,LDLULDLUL,0","26,35,LULDLDL,0","28,33,LLLLLULUL,4","23,34,LDLUL,0","22,33,LULDL,4","25,25,DLULDL,3","38,39,DLULDLULDLULDLULDL,0","22,24,DLDLULDL,3","21,24,LLULDDLDLU,3","16,22,DLDLDRD,3","17,22,DDL,3","46,44,DLUL,4","39,41,DLULDLULD,0","43,44,LDRRDRRDL,4","41,44,LDRDRRD,4","44,47,DLDRDL,4","42,47,DLULULD,4","45,48,RDLD,4","46,50,DLDLULDL,4","25,29,DLULDLUL,4","21,30,LDLDLD,4","42,49,LDRDL,4","37,45,RURD,4","37,44,LDLULDL,4","34,43,RRRRR,0","34,41,DLULD,0","40,48,DLULD,4","25,39,RURDRURD,0","25,38,LDLULUL,0","21,36,LULULD,0","20,28,DLDLDLDD,4","17,34,DDRRDRD,0","22,41,RULULU,0","16,36,DDDDDDDDLDRDLDRDLD,4","38,47,ULD,4","40,50,DLULDLULDL,4","30,42,URDDRR,0","33,44,LDLULDLULD,4","25,41,URDRURDRDDR,0","36,46,DLULDLULDLULDLULD,4","24,40,DDLD,0","41,52,LLLLLLL,4","18,27,RDL,4","42,55,DRURULUR,5","44,56,DLDRDL,5","42,53,DLULD,5","45,53,DRURDD,5","45,55,RDLDRD,5","45,58,DRDLDR,5","47,56,DDDDDDLLL,5","48,60,DDDLDRDLDR,4","41,59,URULULUR,5","42,59,DRRDL,5","37,48,DLULDDL,4","34,51,LDLULDL,4","34,48,DLDLULDL,4","30,51,LUL,4","28,42,DLULLD,0","39,53,DLULDLULD,5","39,55,LDRD,5","40,57,DLDRD,5","41,60,DRD,5","33,48,LLLDLULDLD,4","46,63,DLULD,4","37,55,DLULDL,5","27,44,DLULD,4","38,57,DLULDLULD,5","30,53,RDRURR,0","21,41,U,0","46,65,DLULDL,4","18,37,LDRRDRDLD,0","20,41,DLDRRURD,0","49,66,RDLDRDL,6","27,46,LDRDLD,4","40,61,LULULDLULD,5","51,69,URDRU,6","51,67,URDR,6","48,67,LDRDL,6","53,66,RDRURD,6","54,72,RULURULUR,6","51,70,RDDRUU,6","57,67,DLDRDLDR,6","58,69,DDRDLDRRDLDR,6","61,75,DLLL,6","58,74,DLDL,6","57,72,LDRDLDLDL,6","48,71,RURDDRU,6","51,73,RDRURDRU,6","48,70,LDLULDLULD,6","18,39,LDRDLDRD,0","54,75,LDLUL,6","46,72,RDRURDRDR,6","51,76,LULUL,6","49,76,LULUL,6","43,73,RURDR,6","43,72,LULDLULDL,6","47,76,LULULDLUL,6","42,73,LDLULDLULULDLULDLUL,6","45,76,LLLULDLUL,6","32,55,RURD,5","41,62,LLL,5","38,61,LDLULDLULDLULDLULDL,5","25,46,DLULD,4","21,45,URDRURD,4","46,67,LDRDLLUUL,6","43,65,UL,4","25,48,LDRDRD,4","39,76,LULULDL,6","33,56,LDRDL,5","35,74,LDLULULDL,6","43,62,DLLDLUL,5","21,54,RURDRURDRURDRURDRDR,0","29,52,LULDL,4","40,68,RURDRD,6","42,66,ULDLULUL,4","38,63,LDLULDLUL,4","31,56,DLDRDL,5","40,67,LDLUL,6","30,56,LUL,0","39,66,LULDL,4","36,65,LDLULUL,4","32,63,LDLULD,4","25,51,DL,4","34,59,DLULDLL,5","24,50,DLDLUL,4","21,48,RRDDLULDLDL,4","42,69,DLULDLUL,6","37,76,LLLLLULDL,6","30,75,LDLULDL,6","17,46,UURDRURD,4","18,46,RDLLD,4","22,46,DLULDDLLD,4","25,56,RURDRDR,0","25,55,LDLUL,0","20,49,LDLDL,4","21,52,LLLL,4","18,54,URDRUR,0","29,58,DDLDLDL,5","37,68,DLUULDLUL,6","33,66,LULDL,4","30,65,LDLULDL,4","38,70,DLULDLUL,6","35,69,LLULUL,6","34,71,LULDL,6","32,69,LDLULDLUL,6","31,68,LULDL,6","28,67,LDLULDL,6","31,72,LDLDLULDLDLDLULDLUL,6","30,71,LDLULUL,6","26,69,LDLULDLUL,6","27,72,LULDLUL,6","28,58,DLDL,5","27,57,DLDLDLUL,0","26,57,LDLULDL,0","26,61,LDL,5","26,73,LDLUL,6","24,61,LULUL,0","22,56,DLDLDL,0","23,72,LULUL,6","21,55,DLULDLUL,0","23,74,LULDLULDLULDLULDLUL,6","20,57,LDLULUL,0","16,50,RUL,4","15,53,R,0","28,64,ULDLDLDL,4","26,63,LDL,4","24,63,LDLUL,4","23,62,LULULD,0","21,62,LLLULD,0","24,67,LDLULDL,6","24,65,LDL,4","22,65,LUL,4","20,63,LDLUL,4","17,60,LUL,0","21,66,LULDLUL,4","14,60,RDRD,0","17,64,LULDL,4","15,62,L,0","20,69,LUL,6","20,67,LLLDL,6","14,63,LDDRDL,4","21,72,LULUL,6","18,69,LDL,6","16,69,LDL,6","13,61,D,4","19,72,LULDLUL,6","21,76,LULDLUL,6","15,72,LULDLDLU,6","17,76,LULDLULDL,6","13,74,LDLDLULDL,6","11,74,LU,6","17,66,LDLDL,4","14,67,LDLU,7","14,69,LDLDLU,7","12,69,LULDL,7","12,66,LDLULDDLDLULDLU,7","4,67,DDLD,7","9,71,RDLDDLDLDLL,7","10,70,LLDLULDL,7","5,70,LDLLDRD,7","2,73,LDRDL,7","4,72,D,7","5,72,RDLDLLD,7","7,72,RDLDLDLLDLLL,7","31,4,D,0","20,11,L,0","24,20,RRRDLLL,1","20,22,LL,3","18,29,LU,4","47,52,L,4","14,54,R,0","16,65,L,4","0,76,U,7","14,58,RURDRDRDRD,0","14,52,RURD,4","17,53,DLDLDL,0","8,66,DLULDL,7"]},"37":{"sig":"hqlrsz","w":63,"h":66,"left":34,"pal":["#3A3E4A","#6E4422","#18191F","#2A2C34","#ECE6DA","#454854"],"s":["43,2,DRDLDRDL,0","43,7,LDLULD,0","38,6,RURDRURD,0","42,3,DLUL,0","40,1,DRURD,0","39,1,DLLDLD,0","45,5,URD,0","39,9,UU,0","40,4,LULDLD,0","37,6,LDRD,1","38,7,DDLDRDL,1","36,5,LULDLDLD,0","31,7,LDLD,0","28,9,DLDRDLD,0","26,10,DLDRDLD,0","34,9,ULDLULDL,0","31,10,LLDRD,0","29,12,DLDRDL,0","36,8,LD,1","36,9,DLDRD,1","32,10,RRDLDRD,0","31,11,RDLD,0","30,13,DRDLDLDL,0","35,12,DRDLD,1","32,13,RDLD,0","28,16,LDLUL,0","28,18,LLDLDLULD,0","38,12,LDRDLD,1","36,15,DLDRDLDR,1","38,15,DLD,1","38,17,DLDRD,1","24,15,RRURD,0","23,13,RD,0","22,13,DRDLD,0","21,14,DLDRD,0","19,15,DLDLD,0","60,27,LULULD,2","60,28,LDRDLDRD,2","58,27,LDRD,2","59,32,LULDLULD,2","54,30,URDRURDR,2","56,25,LDLUL,3","53,26,LULDLULD,3","55,27,RU,2","54,28,RR,2","54,27,LDLULDLUL,3","60,33,LLLLL,2","52,30,RUL,2","61,37,URULUL,4","61,39,URU,4","62,39,DLD,4","62,41,DLDLULD,4","60,35,DLUUL,4","58,35,DLUULDLUL,4","60,37,DLULDL,4","55,37,URDR,4","48,25,DLULD,3","60,39,DDL,4","54,31,DLULDL,2","54,33,LLLLULDL,2","51,29,LDLUUL,3","48,27,LDLULD,3","51,30,DL,2","49,31,LDLDLULDL,3","59,39,DLULDL,4","45,26,ULDLULDL,3","41,25,LDLULDL,3","53,37,URULU,4","54,37,DLDRDL,4","58,41,DLULDL,4","48,29,DLDLULDL,3","47,29,LLLDLUL,3","44,32,LULULDL,3","55,38,RDLDDLDL,4","53,41,LULDLULD,4","52,34,DL,2","51,34,LDL,2","49,34,LDD,2","13,22,RDRURDRURDRURDRURUR,0","51,42,RDRRRRRR,4","44,28,ULDLUL,3","37,20,LDRDLD,1","38,21,DDLDL,1","37,25,LDLULDLUL,3","51,37,RU,2","60,45,ULD,2","59,46,LUULDLULD,2","51,36,LDL,2","51,39,RU,2","47,34,DLULDL,4","51,38,LDL,2","49,38,L,2","40,27,LDRRDLDL,3","39,29,LDLULDL,3","47,36,LDRDLDRD,4","56,47,URDRD,3","23,18,RRULLLDLDRDL,0","38,27,DLULDL,3","35,27,LDLULUL,3","31,25,LDLULDL,3","35,29,LDLULUL,3","31,27,LDLULDL,3","21,21,LULDLUL,0","17,21,LULDLULDL,0","11,21,DRDRD,0","10,22,DRD,0","10,24,LULD,0","27,27,LDLULDLUL,3","58,64,LDLULDL,3","58,60,DLDRDL,3","54,64,LDLUL,3","54,60,RDRUR,3","58,59,LURUL,3","56,63,ULDL,3","52,60,RDRDLDLL,3","51,58,RDLDDRDL,3","58,56,LURUL,3","56,59,LURULURUL,3","58,53,LURULURULULDLULDLUL,3","54,59,LURULURUL,3","56,54,LURUL,3","56,51,ULDLDLUL,3","52,54,RURD,3","54,50,LLUL,3","51,50,DDRDL,3","51,54,DRDL,3","52,57,L,3","27,25,LDLUL,3","8,25,LDRDRURD,5","6,25,DLULDL,5","7,32,DLULDLLURULURULURUL,5","0,27,DDRURDD,5","1,26,DRU,5","1,30,LDRDLD,5","2,31,DD,5","5,27,RRDRD,5","9,25,RRDRURD,5","43,33,LULD,3","7,31,LULUURDRDRD,5","55,46,DLULDLUL,2","0,34,DRURD,4","51,43,LULDL,4","54,44,DLULDLULD,2","24,26,LULDLULD,3","9,28,DRURURD,5","44,36,RDL,4","3,34,RDLDRDLDRDLDRDLDRDL,4","39,31,LDRRD,3","48,39,DDLD,2","9,30,DRURURD,5","45,38,D,4","0,36,RRDLD,4","2,38,DLDRD,4","0,37,DDDDRDRD,4","0,42,D,4","5,35,U,4","37,31,DLULD,3","13,27,D,5","43,36,U,2","44,34,LLD,4","42,36,DRD,2","6,34,DDLDRD,4","5,38,DRDLD,4","44,38,DDRRD,4","41,34,D,2","49,44,DLULDLULD,2","47,43,LULULD,4","19,24,LLLLLDDRURD,0","8,32,D,5","40,34,D,2","7,35,U,2","39,33,LLLLLUULD,3","39,34,DD,2","49,46,RDRD,3","49,47,LULDLULDL,2","14,27,D,5","9,33,URD,3","41,36,LD,2","41,37,DRD,2","39,37,DRD,2","8,34,D,2","38,34,LDRDLD,4","38,37,DLDRDLDRD,4","9,35,U,2","16,27,LD,5","19,25,LLD,5","32,30,DLULD,3","31,29,LLD,3","7,36,D,2","8,36,RD,2","8,37,DLD,2","36,34,DLULDDRRD,4","43,39,DLDRDLD,2","12,31,DRURD,3","14,29,LDRRD,5","11,31,DD,5","10,34,DDD,2","11,34,DRURD,4","18,30,ULDLUL,3","17,32,ULDLDLLL,3","33,33,LULD,3","19,29,ULULDL,3","0,44,DRDRURD,3","1,43,DRRRD,4","11,36,RDLDRDLD,4","7,40,RDLLDLD,4","18,26,RDRD,3","21,27,DRDLLDLD,3","18,31,DRD,3","8,39,RURD,2","44,46,ULDDL,2","41,39,DDLULDD,2","45,43,LDLLDDLDL,4","28,29,DLULD,3","14,34,RDLDLDRDLD,4","35,37,LDRRDLD,4","30,32,DLUULD,3","36,40,DLDRRD,4","33,34,D,2","5,44,DRDLLD,3","33,36,D,2","10,43,ULDLULDL,4","6,44,RDRURD,3","25,29,DLULDLDRDLDRRURURD,3","21,30,DLDRD,3","4,65,RUL,3","4,63,RULULD,3","6,63,D,3","8,62,URUUUUUUUUUURDDDDDDDDDDDLDRDDLULULD,3","5,61,UL,3","6,59,RDLDRDL,3","5,51,RDLDRDLDRDLDRDLDLLD,3","27,31,DD,3","10,40,LDRRD,4","41,45,ULDDLDLULDLULDLULD,2","32,34,LD,2","32,35,DLD,2","32,37,D,2","15,36,DDDLDRD,4","13,43,ULURUL,4","14,41,DRD,4","30,34,DDD,2","29,34,DLULD,4","16,35,D,2","18,33,LLDRD,3","16,37,D,2","29,36,LDRDLDRD,4","17,36,D,2","10,44,DRURD,3","31,39,ULD,2","18,35,URD,2","33,38,DRDDLULD,2","36,43,LLULLD,4","27,36,DLULD,4","18,36,D,2","31,40,LDRDLD,4","19,36,D,2","25,33,RDDLULD,3","17,39,URD,2","20,33,DDDD,3","23,34,LLDRRD,4","24,36,DLDRDLD,4","13,44,DRURD,3","19,39,URD,2","22,39,ULURUL,4","21,39,DRDLDRD,4","28,40,LUULLDRD,4","29,41,DLULD,4","17,46,ULDLDLULDLULDLULDLULDLL,3","19,46,ULDDLL,3","32,58,UUUUUUUUURDDDDDDDDDRUUUUUUUUUULLUUURRRRRRRULLLLLLLLD,3","16,39,DDRURDRURD,2","29,43,LLLULD,4","16,42,DRURDRURD,4","26,41,LULD,4","23,41,DRD,4","34,62,LLLLDLD,3","20,45,ULLLL,3","28,63,D,3","27,64,UURULUURRRRRRRDDLULDLULDLD,3","30,44,DLULDLULD,3","25,44,DLULD,3","22,44,LDRD,3","35,6,L,0","34,7,L,0","23,12,R,0","24,16,L,0","19,17,RDLLDRR,0","15,18,RDR,0","14,19,R,0","35,20,DDDD,1","3,25,L,5","40,42,RDLLL,4","12,43,L,4","31,48,LULLLLLLLLLUL,3","31,46,LLLLLLLL,3","29,51,LLURRRRULLULL,3","28,49,L,3","8,57,LURULURULURUL,3","30,51,RDLLLLDRRRRDL,3","4,58,LURULURUL,3","29,57,LLURRRRULLULL,3","28,55,L,3","30,57,RDLLLL,3","7,58,RDD,3","29,60,L,3","3,63,D,3","8,65,LL,3","29,65,LL,3","4,52,DLUURURULURRRRRRDDLULDLULD,3","31,65,LURURDRURD,3"]},"38":{"sig":"fzfe60","w":77,"h":55,"left":51,"pal":["#3A404A","#E63946","#6E4422","#2D3440"],"s":["4,48,RDRDRDRDR,0","10,50,DLULULUL,0","4,47,LULUR,0","9,49,RULUR,0","7,44,DRDLDRD,0","5,47,RULURULU,0","9,46,URDRDRUR,0","10,52,DRURDRDRU,0","12,49,LDRDL,0","15,54,URDRURDRU,0","2,44,LURU,0","20,54,URULU,0","4,46,UULURULULURULURULUR,0","11,48,RRURURU,0","4,41,URDRURDR,0","8,42,LDLUL,0","11,43,LDRDRURDR,0","1,38,DLDRDD,0","11,42,LULDDLDR,0","14,52,LURULUR,0","14,48,RURDRUR,0","4,39,URDRURDR,0","16,52,LURULUR,0","4,37,URDRUR,0","7,37,RDR,0","8,33,DLDRDRD,0","10,36,ULURULUL,0","17,52,UUURUR,0","9,29,RDLDRDRDD,0","18,52,RULURURDR,0","21,51,RURDRURDR,0","22,52,DRURR,0","1,36,DLD,0","16,46,URDRUR,0","21,49,RULU,0","20,48,ULURURDR,0","22,47,RDRUR,0","20,44,RURURDRURDRURDRURDR,0","6,31,DRDLLDRDL,0","23,49,RRURUR,0","1,35,URDRU,0","4,35,UULU,0","2,33,LURURU,0","4,28,DRDLDRDL,0","8,29,DDLULUUL,0","5,27,RURDRDLD,0","7,25,RDRURDRUR,0","12,28,LULDLU,0","8,24,RRURDRUR,0","12,22,RRDR,0","27,50,LURUR,0","15,22,RDRURDR,0","16,28,LULDLULU,0","13,24,DDRURDR,0","14,24,RRDRUR,0","16,27,RURURURUR,0","21,22,LL,0","22,45,URDDRUR,0","24,44,RRDRURDR,0","25,46,RRRDRUR,0","29,44,RDRUURU,0","11,29,DDRDRUR,0","15,30,LULDLU,0","15,29,RDRUUR,0","8,40,R,0","21,24,DLDRDRUR,1","22,25,RULUR,1","25,22,LULDL,1","18,29,DRURDR,1","25,19,LDRD,1","24,18,RURDRUR,1","27,21,LURUL,1","27,16,LURURDDRU,1","28,13,LURULURU,2","26,10,DLULDL,2","27,7,LLDRDL,2","27,9,URURDR,2","30,7,RDRURD,2","24,7,LDRDL,2","22,11,DRRDRURD,2","22,9,DR,2","29,9,DRURDRUR,2","29,14,RDRURDR,1","29,13,URDRURDR,2","33,14,RDRURDRUR,1","29,11,RRRRDR,2","33,10,RDRDRUR,2","29,17,DLDRDLDR,1","35,10,RULUR,2","34,7,RRRDDR,2","15,31,R,0","37,10,R,2","34,13,R,2","34,8,D,2","24,23,DRURUR,1","16,32,DRUURDRUR,1","17,34,LDRDLDRD,1","17,39,RURDR,1","15,40,LUURDRU,1","16,40,DRURDR,1","19,40,RRURDRUR,1","36,13,RRURDRUR,1","18,37,RULURULURRURURDRUR,1","23,41,RRRRRRR,0","24,40,RURDRURDR,1","30,42,RUR,0","20,38,URDRURDR,1","30,16,DRURDRURD,1","20,36,RULUR,1","27,26,ULURURURDRDRURDRDLDRDR,1","19,28,URDRDRDR,1","21,33,RDDDRUR,1","31,20,LURUL,1","25,38,RULLUR,1","22,28,R,1","23,27,RDR,1","24,29,L,1","27,38,URDRDR,1","30,40,RUR,1","35,16,DRURD,1","30,21,DRURDRDR,1","32,20,UR,1","32,18,RRDDLDR,1","35,18,RRRURDRUR,1","41,18,RURDRURDR,1","34,22,RDD,1","34,24,DRD,1","36,24,DDDLD,1","26,36,RULLURRR,1","28,36,URDDRDRUR,1","32,38,RDRURDR,1","39,14,RDLDRR,1","24,32,DRURDRUR,0","28,33,RURDR,0","29,34,RDDRURDRDRURDRDRDR,1","31,34,RURDRUR,1","33,35,RRUR,1","44,15,LDLULUU,1","44,16,RURDDR,1","25,27,URDDDR,1","42,12,DRURDRU,1","42,14,RRRRURUR,1","25,31,URDRUR,0","28,31,RURDR,0","27,28,URDRDR,0","47,14,DDRDRURDR,1","31,25,LDRDRDLDR,1","41,1,DRUUR,3","43,1,DRURUR,3","41,4,URDRUR,3","45,2,DRURDR,3","43,5,RURDRURDR,3","46,1,RURDR,3","48,2,RDRURDR,3","49,0,RDRURDDR,3","54,2,DLDRDR,3","31,30,RDDRUR,1","53,1,URDR,3","34,32,RURDRURDR,1","36,33,RDRURDR,1","55,0,RDRURD,3","59,1,URDRDLD,3","57,2,DRURD,3","61,3,DLLDLULD,3","55,2,RDLDRD,3","47,6,DRUR,1","49,7,RUR,1","52,5,ULDLULD,3","48,8,RDLDRDR,1","50,10,RDRUR,1","52,9,URDRDD,1","53,14,ULURU,1","34,29,LUR,1","33,30,RRURURDR,1","49,12,RRDLDRRD,1","36,30,RRRDRDDR,1","39,38,LULUULD,1","39,37,ULURR,1","42,33,ULUR,1","48,13,RDLDRRRDR,1","47,18,RDLDRDLD,1","43,28,RDLDRDLD,1","54,12,RDLD,1","55,14,DRD,1","48,22,RDLD,1","50,19,DLDRD,1","52,19,LULLD,1","47,24,ULDLDRDRUR,1","51,20,RDRURDR,1","53,15,RDRDRD,1","53,16,DLDRDR,1","54,17,DRDRD,1","57,18,DDD,1","56,21,DRDLD,1","40,30,RULULUR,1","42,27,LDRDD,1","40,26,RURDRDR,1","41,24,RURURURUURDDDLDLDLDRDRDRDLD,1","64,53,RRULURU,0","62,51,RDRU,0","67,51,DRURU,0","67,47,DLDRDR,0","65,49,DLULDLULD,0","68,49,RULURULU,0","66,47,LDLULDLU,0","69,45,ULURULUR,0","70,50,URURU,0","61,51,LULDLULD,0","70,48,URULURULURULURULURU,0","73,47,ULURULU,0","73,43,RDRU,0","72,42,URDRU,0","75,42,UURU,0","65,46,LURULU,0","61,47,LLUURDRURDRUU,0","72,37,DRDLDRR,0","66,46,RULURU,0","57,52,RDRURD,0","75,39,LURRULU,0","65,43,U,0","66,43,URULU,0","56,52,ULD,0","73,37,RULURU,0","75,35,UULU,0","71,37,URULU,0","53,51,URURDRURRRR,0","54,51,D,0","70,38,ULDLU,0","69,40,ULDLUU,0","67,37,URULURULURULURULURU,0","66,36,UULU,0","66,33,ULURULU,0","66,29,ULU,0","69,36,RULURU,0","69,33,URULU,0","72,34,RULLURU,0","71,31,ULULU,0","73,32,U,0","52,50,URURRRRRRRR,0","45,45,URDRDLDRDRDRDRURD,0","72,28,ULULDLULU,0","68,24,LDLU,0","66,23,LDLU,0","54,44,LDDDRUURDDRURDRUULLULULLLLLLLLLLURULULD,0","67,26,DLULULDLU,0","63,24,U,0","64,27,DLULU,0","59,22,LDDDDDDDDDDDLDDDDDDDRUUUUUURUUUUUUUUUUURURDDLDDDDDRDLDDDDDLDDDDDDRUUUUURDDDDRUUUUULUUUURURDDRUUULLULUUURU,0","38,16,U,1","52,22,RRRDLLLDRRRDR,1","62,23,URR,0","51,24,DRDLLLDRRRDRD,0","24,26,UR,1","53,27,RRRRULLLLUR,1","51,28,LLLLDRRRRRDRD,0","54,28,RRRDLLLDRRRDLLD,1","52,32,ULLLLLLURRRRR,0","74,31,U,0","51,32,LLLLLLDRRRRRR,0","53,32,RDLLDRR,0","56,32,R,1","56,33,LDRDDD,1","15,37,LURUU,1","41,35,U,1","49,35,LLLLLURRRRRRR,0","50,35,RRRDLLLLLLLLLD,0","45,37,RRRRRRRR,0","43,38,RRRRRRRRR,0","44,39,RRRRRRRRR,0","46,40,RRRRRRRDLLLLLLD,0","44,42,D,0","48,42,RRRRRR,0","47,44,RRRRRDLLLLDRR,0","74,46,U,0","50,47,LDRRRULUR,0","50,51,RRDRDRR,0","63,54,L,0","56,54,URDRRRRUURDR,0","70,28,RDRDR,0","52,6,RDLLDLDR,1"]},"39":{"sig":"1ekh53u","w":73,"h":72,"left":77,"pal":["#E87E26","#3B302A","#C65E14","#F0E6D6","#222129","#F59E42"],"s":["70,0,LDRDLDL,0","68,2,ULDLDRD,0","68,10,URULURULURUL,0","68,14,URULURU,0","67,5,DLUULULDLD,0","69,14,DLDRDL,0","67,7,LDRDLDRDLDRD,0","64,5,RDLDLULULDL,0","65,7,DLDRDLDRDL,1","69,18,LDLULDL,0","63,8,LULDLULDL,0","62,9,LLDLULDLULDL,0","63,9,DLLDLDRDLD,1","62,11,RDLDRDLLDLDRDLDRDLD,1","64,14,URRDRDDDL,0","64,17,UULDLU,1","63,17,LDRDLDLD,1","68,20,LDRDLDRD,0","59,11,LLDLULDLUL,0","52,11,DRDRDLDL,0","59,12,LDRDLDRDLDRDLDRD,1","54,10,L,0","66,20,D,0","65,14,DRDLDDLDDLDLD,1","67,27,URULULLURULUU,0","64,21,D,1","56,17,URULURU,1","55,14,UR,0","57,18,U,1","65,27,RULUR,0","72,35,LULUL,2","71,36,LULULULDLULDLULDL,2","70,37,LULULD,2","69,32,LULDLULDLL,2","69,38,LULDLULDLULD,2","63,35,RDRURD,2","68,39,LDLULDLULD,2","59,39,RDRURD,2","66,41,LLLLDLULDL,3","63,36,LULDL,2","65,42,LLDLDLULDL,3","67,30,L,2","62,45,LLDLULDL,2","60,47,LLDLULULDL,2","54,51,RURULUR,3","54,50,ULDLULU,3","55,52,LLULDLUULDLU,2","54,53,LLDLULULDLUL,2","54,48,LUL,3","46,57,RURDRURULUR,3","49,58,LDLDLDLDLDLDL,2","47,58,LDLDLDLDL,3","42,60,DLLDRDR,3","44,56,DRDLDLD,3","41,64,LUL,4","42,53,RDRURDRURDRD,3","47,55,LDLULLDL,3","42,65,LDL,2","38,64,RDR,4","38,65,LUL,4","39,66,LDL,4","37,66,LUL,4","40,68,ULDL,4","37,69,UL,4","36,67,LUL,4","56,45,R,3","33,68,RU,4","32,68,URU,4","38,63,LU,4","43,58,ULDLULURURULU,3","42,59,LDL,3","58,44,LL,3","39,62,LUL,4","39,59,DD,3","54,46,L,3","62,37,DLULDLULDDLUL,2","53,45,RR,3","50,49,ULDLDL,3","48,51,LLDLULDLULDLU,3","59,40,DLULDLULDL,2","34,65,LU,4","35,63,RUL,4","59,43,LULDLULDLULULDL,3","55,44,LLULDL,2","51,43,LDL,2","55,39,R,2","38,60,ULDLULDLUU,2","36,61,LL,4","52,46,LDL,3","52,45,LLLDLULDL,2","49,47,LDLDLDLULDLUL,3","47,47,LDLLL,3","32,66,LU,4","30,65,ULULU,2","32,65,U,4","64,31,LURRUR,0","35,64,LULU,4","40,59,ULLURULURURUL,3","52,13,DLDLUL,0","51,13,ULDL,0","37,58,LURULU,2","35,58,ULURU,2","37,55,URU,2","59,36,L,2","58,20,LULULUL,0","66,28,RRD,2","61,29,RURDRUR,0","33,61,ULDL,3","32,63,ULDLULURURU,4","64,27,LULDLDLDLUL,0","64,26,UULUL,0","63,25,LULDLULDL,0","61,26,LDLULDLDL,0","61,22,DLULDLDL,0","55,21,RULULU,0","48,44,LURULU,0","57,21,RDLDLULDL,0","62,30,LDRDLDLULDLUL,0","33,59,LULURULU,3","33,58,U,2","33,56,URURRURULU,0","61,34,LLDLULUL,2","53,37,RDRURURU,0","54,39,LUL,0","42,44,DRURDRURD,0","42,48,LDLULDLUL,0","55,36,LURRUL,0","45,47,ULDLULDLU,2","52,40,RR,2","55,16,ULDL,1","52,16,LDRRDLDRDRDL,0","54,22,LDLULDLULDLUL,0","46,43,LURULU,0","50,16,DLULDLULDLUL,0","49,15,LULDL,0","60,30,DLULUL,0","52,28,RURDRURURU,0","58,31,LULULDLUL,0","28,61,URURULURULU,3","30,55,URULURULULDL,3","52,37,UL,4","56,24,DLDLULDLDLULDLULDL,0","55,24,LLLDLUL,0","50,25,LULDLDLDL,0","52,35,RD,0","33,54,LURULU,0","52,20,DLULDLULDL,0","51,18,DLULDLULDDL,0","55,33,LDLUL,0","52,34,LULURUL,0","51,35,LUL,4","51,37,DL,4","50,39,RR,0","56,32,ULDLULUL,0","52,29,LULDLULDLUL,0","51,30,LLDLULDLUUL,0","42,50,LLDDLLULULU,3","45,28,LULDLULDL,0","34,53,RULULURU,0","35,51,UUURURULURULU,0","51,41,ULLUL,0","49,43,URULLULUL,0","50,37,UL,4","49,35,LUL,4","26,59,URURDDLD,3","41,45,ULDLU,0","40,46,DLULUUULU,0","49,37,DL,4","44,43,LURUL,0","48,37,UL,4","47,35,L,4","45,37,RRDL,4","42,43,LURULURULURULURUL,0","46,18,DLULULUL,0","28,56,ULDLDLD,3","27,62,ULULULU,2","40,43,LULULURULURU,0","29,54,LURULLUL,3","40,42,ULURULURULU,0","45,38,DLDLUURULURULUL,4","40,36,ULURRURULURUL,0","33,49,LDLUURUL,0","34,48,LURRULURU,0","24,55,URRRULULDLULDL,3","43,25,RDRURURULLURU,0","43,26,LULDLDLDLULDL,0","45,24,LULDLULDLDLDL,0","43,22,RURULULU,0","26,55,LDLDLULURULL,3","41,17,RDL,0","43,20,DLDLULDDLDLDLDLDLDL,0","42,19,DLULDLDDLDL,0","37,24,LDLDLDLDLULDL,0","46,36,LUULULURULURUL,4","42,29,LLDLULDLULDLUL,0","34,44,URURULURUL,0","30,49,LULDLDLULU,3","30,48,ULURULURUL,0","40,18,ULDDLDLU,0","38,21,LDLDLDL,0","34,25,LDLULDLDLDL,0","25,51,ULDLULURRULU,3","41,16,LLLDLDLUL,0","37,16,LLLDLULDLULDL,5","29,16,LDLULDLULDL,5","33,45,DLLURURULURRUL,0","31,44,UULURRURRUL,0","26,15,LULDLULDLULDLU,5","23,16,LDLULDLULD,5","23,13,LULDLULDLDLULU,5","20,11,LULDDLU,5","36,38,LURRURUL,0","18,15,LLULDLULDLULD,1","17,51,RURDRURDRD,3","24,47,RRDRURUULDLULDLUL,3","36,19,LULDLULDLUL,5","40,33,LURULLDL,0","37,31,LDLULULULDLULDLULDL,0","36,36,ULDLDLUL,0","38,34,ULDLULDL,0","34,35,LULDLDLULDLUL,0","36,20,DLDLDL,0","34,38,LLDLDLULDLUL,0","32,37,LDLULDL,0","35,20,LDLULDLUL,5","30,19,LULDLUL,5","28,44,LURURULL,0","27,42,LDDLUL,0","27,40,LDLDLULDLULDL,0","24,44,LULDLULDL,0","33,24,L,0","22,48,ULDDLULDLUL,3","34,33,ULULDLULDLULDLULUL,0","33,33,LLDLULDLUL,0","23,46,LLLDLUL,0","18,47,LULDLULDL,3","22,45,LL,0","19,45,LLLULD,3","17,49,DLULUL,3","26,19,DRDLDRDLDRDL,5","26,39,LDL,4","27,38,L,4","26,37,RU,4","17,10,ULDLULDLU,5","15,8,LULDLULDLULD,5","12,6,LULDLUUL,5","8,3,LDLDRRD,5","16,11,L,5","25,38,UL,4","25,18,LDRDLDRDL,5","23,39,RU,4","23,40,LUL,4","21,40,LDLDDLDLUL,0","26,36,L,4","26,35,L,4","24,36,UL,4","23,38,L,4","12,47,URUL,0","23,18,DLULDLUL,5","23,37,UL,4","22,37,L,4","33,22,LDLDLDLDLDLDDL,0","27,26,LDLULDL,5","15,37,RDLDRDLDRDLD,0","18,39,LDDDRUURURULULDLUUL,0","25,23,DLULULDLULDLULDLUL,5","25,25,LLULDLULDLUL,5","23,26,LDLULDLULULULUL,5","14,11,L,5","10,44,URDRURDRD,3","13,40,RDLDRD,0","20,21,RURDRU,5","20,20,LULUL,5","19,21,LULUL,5","17,21,LUL,5","6,3,ULULDLU,5","3,0,LDD,5","22,35,L,4","15,12,DLULDLUL,5","11,13,LULDLULDDRD,1","12,10,ULL,5","27,34,LLLL,0","8,7,LULDLULD,5","3,5,UURDRU,5","3,6,DDRDLDRD,5","3,11,DRDLDRDLDRD,5","26,33,ULUL,0","25,33,LULDLULDL,0","3,17,DRD,5","22,34,LLDLDLUL,4","5,8,D,5","12,11,LULLULULLDDLDRDLDRDLDRRDLLD,1","10,42,RURD,0","23,31,L,0","13,38,RDL,5","21,30,DLDLDLDLULDL,5","16,35,LDLDLULDLULDL,5","12,40,L,0","17,17,ULDLULDLULDLULDLULDD,5","5,40,RRD,5","19,29,RDLD,5","26,28,LLDLUL,0","24,30,LLULULLLULULULULULDL,0","18,32,ULDLULDDL,5","15,21,DLULDLDLDLDRDLDRDL,5","9,44,UUURULLD,0","9,18,DRURDRURRDLDLDLULDLUL,1","18,29,DL,5","8,35,LDDRURURRRRRULULDLULDLULDLUL,5","4,31,DRDL,5","7,17,LDLDRDL,5","7,18,DDDLDRDLDRDLDRDLDL,5","14,25,LLDRDLDRDL,5","17,29,ULULULDDRDRDLL,5","13,30,LLULDLULDLUL,5","5,5,L,5","10,11,LLUL,1","9,15,RUL,1","4,20,DRDLDRDLDRDLD,5","31,22,LULUL,5","30,23,LULU,5","10,22,LL,1","10,23,L,5","29,24,LU,5","9,28,LURULURUL,5","4,28,D,5","45,30,DDRRRRDLLLL,0","53,32,LU,0","3,32,DLDRRRRDLLLL,5","3,36,RRRDLL,5","21,36,L,4","8,42,L,3","39,51,UL,0","33,69,RDR,4","18,52,RDRURD,3","6,30,LDRDRURDRURDRURDRURD,5","39,69,LDLLULU,4","1,35,DRDRDRDRURDRURDRURDRURD,5"]},"40":{"sig":"1nsapbm","w":67,"h":64,"left":29,"pal":["#F2BE22","#FCD43C","#EFECE6","#4CC2B2","#2B9E8F","#3A7BD5","#2359A8","#2D9C4A","#1F7A38"],"s":["58,3,DLULD,0","55,3,DLULD,0","58,5,RDRDLD,0","60,8,DRDLDRDLD,0","59,9,DLULDL,0","59,11,DLULD,0","57,2,LLULDLULD,0","57,5,LDRRDL,0","54,6,URDDRDRR,0","53,0,LLDLULD,0","52,6,URDDRDR,0","50,3,URDRDLDLUL,0","56,9,LDLUL,0","53,8,LULUL,0","49,5,DLULDLD,0","56,11,DLULD,0","59,13,LDRDRDL,0","59,17,LUULDLULD,0","48,0,DLULDLD,1","57,13,DLULDL,0","44,1,DLDRD,1","54,13,LULDLULD,0","42,2,DLDLDRDLD,1","39,6,DDRDLD,1","51,11,RRULULU,0","51,10,LDLDL,0","46,2,RDLLD,1","38,8,DDD,1","48,2,RDLDLLDLD,1","50,9,UULDLULD,0","24,12,DRDLLDRD,2","27,17,DDRDLD,2","24,22,ULURUL,2","22,20,DLUULDD,2","19,21,DRRRRD,2","25,23,URULURUL,2","24,23,DR,2","57,17,LDRRDLD,0","18,23,RRRDLDRDL,2","19,24,LDRDLDR,3","17,25,DDLDRDLD,3","15,29,DLD,3","43,4,LDRRD,1","54,15,D,0","15,31,RDLDRDLD,4","13,32,RDLDRDLDR,3","12,34,DDLDRDLDR,4","10,38,DDLDR,4","20,27,RDLLDRD,4","46,8,DRD,0","17,30,DRURDRD,4","48,9,RDLDLD,0","41,7,DRUURD,1","53,14,DLULD,0","29,22,ULDL,2","17,32,DRURD,4","44,7,RDLDRD,1","46,10,DLDRDRDLD,0","28,24,ULDLU,4","55,17,LDRD,0","56,19,DLD,0","22,23,DD,2","53,16,DLULDLULD,0","22,26,DRURDRUR,4","13,37,RDLDRDLD,4","21,32,URULURRUL,4","19,35,LULDL,4","19,34,RURDR,4","23,24,DRRRRDR,2","53,21,URULLUR,0","15,36,DRURDRUR,4","28,25,RDRUR,4","48,14,URDRDL,0","29,24,RR,4","53,22,LULD,0","30,23,L,2","50,20,URDR,0","42,20,URURDRURDRURDRURR,0","44,10,DLUULDLD,0","42,11,DLDRDLD,0","11,40,RDLDLDRDL,4","9,42,LDRDLDRD,4","7,44,DLDRRDR,4","44,15,DDRRRRULLLUULLDLDRDLDLD,0","39,16,URDRDLD,0","15,38,DRURDR,4","20,37,LDL,4","24,28,DRURURD,4","23,30,RDLDLDRDR,4","12,45,LDLU,4","25,30,DR,4","12,42,DDRDRD,4","28,27,RDLD,4","24,32,DRURDRUR,4","6,49,ULURR,4","7,50,URUL,4","14,41,RURD,4","5,49,LDRRDR,4","13,42,DRDRDR,4","14,42,RDRDRDRUR,4","26,43,LULDLULDLULDLULDLUL,4","27,29,LDRDRURUR,4","20,35,DRURDR,4","23,35,RDRUR,4","17,40,DRUR,4","25,34,RRDRURDR,4","28,33,RUUR,4","19,39,RURURDRUR,4","30,30,RURD,4","19,41,RUR,4","21,39,RDRURUR,4","25,37,RURD,4","9,48,DRUURD,4","21,41,RRRUR,4","25,39,RURDR,4","25,41,RDRD,4","26,40,RDRURDR,4","3,52,DRRULUR,4","40,10,DDDDLULD,1","2,53,D,4","1,55,RDLDRDLDRD,4","7,58,DLULDLULD,5","1,60,DRDRUURD,5","5,60,RDLDLDR,5","7,57,LULDLULD,5","6,62,DRURDRUR,5","6,54,LDLULD,5","9,57,LULUL,5","7,61,URDRURDRDRURURULUR,5","13,55,LDRDLDDDLUULDLULD,5","10,63,RRRURUR,5","14,63,RURDRURDR,6","30,27,DRURDRDD,4","31,26,R,4","49,20,LDRD,0","34,30,DLDRD,4","46,21,URDDR,0","46,22,LUULD,0","50,21,D,0","9,53,LULDLU,4","8,54,L,5","8,50,DRDRDRUR,4","9,50,RDRUUR,4","12,46,RDR,4","12,47,DRDRUR,4","10,57,RULLUURDRUR,5","12,53,RURDRURDR,4","13,54,RDRURDR,5","17,54,RDRUR,5","16,61,R,6","15,46,DRUR,4","16,49,LDLDLULD,4","15,51,RURURDR,4","16,48,RURURUR,4","20,44,RDRUR,4","18,48,RURURDR,4","19,49,RURD,4","22,46,RURURD,4","31,31,RD,4","15,60,RURDRDRDR,6","20,63,RUR,6","22,63,RUR,6","15,59,URULLURR,5","24,63,RURDRUR,6","28,63,RURDRUR,6","30,32,RDLDRDR,4","32,63,RURDR,6","28,36,DDRDR,4","20,61,RURDR,6","29,36,DRDR,4","30,36,RDR,4","17,56,DRUR,5","32,36,RUR,4","32,34,URDR,4","19,60,RUR,6","43,20,DDDLDLD,0","44,23,DLD,2","42,25,DRDLDRD,2","45,24,DLDRDLD,2","17,51,DRDRUR,4","18,51,RRURDRUR,4","20,53,RUR,4","46,26,DRDLLD,2","21,58,LULDLDR,6","24,46,RDLLDLDRRUR,4","24,61,RRULUR,6","23,60,RULLUR,6","44,29,DLDR,2","41,28,ULUR,2","38,30,URUR,2","26,44,DRUR,4","20,55,DRDRURDR,5","24,58,RURDR,6","39,30,DLDRDLD,7","37,31,DLDRDLD,7","32,38,DRRULURURUU,4","40,29,RRD,2","29,42,LDR,4","29,60,LULDD,6","28,61,RRURDRUR,6","33,61,RURDRURDR,6","35,62,RDRUR,6","36,36,RURDRUURD,7","38,63,RURDRURDRURDRURDRUR,6","41,30,LDRDLDRDR,2","35,37,DRURDR,7","38,37,RDRUUR,7","41,35,RDR,7","30,42,RURDR,7","25,49,RUUUR,4","31,39,DR,4","28,45,DRURDRUR,7","29,44,RURDR,7","32,43,RDR,7","36,40,LDLULD,7","35,39,RRDRUR,7","21,54,DRURDR,5","24,56,RURDR,6","27,57,RDRDRUR,6","31,59,RURDRUR,6","35,59,RURDRDR,6","39,61,RURDRUR,6","43,61,RURDRUR,6","27,47,RDLDR,7","45,30,DR,7","34,42,DRUR,7","36,41,R,7","24,54,RRRDRDRDR,6","46,29,R,2","46,30,RDR,7","30,48,LUR,8","32,46,RUR,8","22,53,RUUR,4","48,63,RURDRURDR,6","47,61,RURDRUR,6","35,44,DRUURUR,8","38,41,RDRURUR,8","25,51,UR,7","26,51,RURDR,8","29,50,URDRUR,8","42,31,DDRURRDLDLDRR,2","45,34,RUR,7","46,32,RR,7","31,47,DR,8","32,47,RDRUUR,8","24,52,RR,7","27,52,R,8","24,53,RRRRR,8","28,54,RDRDR,6","31,57,RURDRUR,6","29,52,RURDRUR,8","35,57,RURDR,6","32,50,RURDR,8","38,58,RDRUR,6","41,59,RURDRURDR,6","39,40,RURRRULLUR,7","44,36,RDLDR,8","51,61,RURDDR,6","38,43,R,8","30,54,RDRURDR,6","30,53,RRRURUR,8","37,44,DRURDRUR,8","40,43,RURUR,8","35,47,DR,8","35,49,RDRUR,8","36,47,URDRURDR,8","37,48,RRDRURUR,8","40,46,RURDRDR,8","48,33,R,8","46,35,DRUUR,8","43,40,RURDR,8","46,37,RDLDRDRURDRURULUR,8","49,34,DLDR,8","43,42,DLDRDR,8","44,46,RURDR,8","35,55,R,6","49,31,DRDDRDLDR,7","54,63,RURDR,6","52,35,DDRDLDR,8","54,39,DRDLDR,8","34,54,RRRDRDRDRURDRURDRUR,6","45,57,RDRDRURDR,6","34,53,RURURDR,8","36,53,RRRURDR,8","38,54,RDRUR,6","41,55,RURDRUR,6","45,55,RDRDRURDRDRDRURDR,6","46,42,RRDRURDRUULLLLLLLDRDLDR,8","38,50,DRURDR,8","41,52,RDRURDR,8","56,42,DRDLDR,8","46,44,URDDRDR,8","41,49,DRDRUR,8","44,51,RDRUR,8","42,48,DRURDR,8","45,50,RURDRDRURDRURDRURDR,8","45,47,DRURDR,8","48,47,RDRURDR,8","48,49,RRRRR,8","49,45,URDDR,8","58,45,DLDRD,8","51,40,RRDLDRDLDLDRDDRDRDR,8","55,50,RDR,8","59,47,DRDLD,8","47,55,R,6","46,54,RRRDR,6","46,53,RUR,8","50,56,RDRUR,6","53,57,RDR,6","48,53,RURDR,8","50,54,RDR,6","51,52,RDR,8","52,54,RDR,6","54,56,RDRDR,6","53,52,RDRURDR,8","54,54,RDRURDR,6","56,56,RDR,6","58,56,RURD,6","57,52,RDRUR,8","58,54,RRRD,6","55,60,LD,6","55,61,RURDDR,6","55,59,RRRUR,6","59,57,RDR,6","58,63,RUR,6","60,53,R,8","58,60,DRUUR,6","60,60,DR,6","61,62,RURU,6","61,59,DRURU,6","62,57,D,6","61,57,URU,6","57,48,LDRDRDRR,8","64,58,RULU,8","63,57,U,6","64,55,LULU,8","43,13,URDR,0","48,15,L,0","48,29,D,2","35,33,U,4","49,37,LDR,8","54,47,RRULLLURRULUR,8","60,50,R,8","62,52,LUR,8","0,57,D,4","26,17,DLULDLUULDLDRD,2"]},"41":{"sig":"1kc5zbi","w":47,"h":79,"left":40,"pal":["#1B756A","#2B9E8F","#F4C430","#FCD43C","#F585A1","#8352B5","#A978D6","#2D9C4A"],"s":["8,72,ULURURDR,0","6,70,URURULURU,1","5,69,URULU,1","9,71,DRURUR,0","6,66,URURULU,1","9,73,RDRUR,0","11,72,RURURDRUR,0","9,68,RDRURDRU,0","5,65,URULURU,1","13,75,LURURUL,0","4,68,UULURULURU,1","14,75,URDRUR,0","2,64,UURURULU,1","2,61,LURULURU,1","14,76,RRRUR,0","17,77,RURDRU,0","1,57,URULURULU,1","15,73,URURDRURDRURDRURDRU,0","9,67,URULURULU,1","1,51,RDRURDR,1","16,73,RRDRUR,0","4,59,URDRURDR,2","10,67,RRUR,0","13,67,RDDRURDR,0","19,75,RURURDRUR,0","11,66,URULU,1","17,70,RURDRURDRU,0","21,77,UURDR,0","23,75,RURURDRU,0","22,78,URDRUR,0","24,76,RURDDRUUR,0","5,61,UR,1","8,62,ULURRDRDR,1","15,67,RULURULUR,0","28,76,DRURU,0","31,76,RULULU,0","29,75,ULURURULU,0","31,70,DRDLDRD,0","30,70,URULURU,0","34,75,LUURDRU,0","36,74,URURU,0","39,71,URURURULU,0","33,71,DRURDRUR,0","40,67,DLDLLDR,0","42,66,RULU,0","36,70,ULDLU,0","35,67,DRURDRUR,0","40,66,LURRULU,0","43,64,RULU,0","45,58,DLDRDLD,0","41,63,RULURRU,0","38,66,LURURULU,0","12,63,URULU,1","14,66,U,0","33,70,LURULU,0","34,68,ULULU,0","11,61,U,1","3,56,URDRURDR,2","3,58,UR,1","17,68,RULURU,0","17,65,URULU,0","5,57,RRRDRDRU,2","36,66,LLULU,0","3,54,UR,1","4,54,RURDRDR,2","8,56,RDRUR,2","35,65,RURULU,0","37,62,URULLDLU,0","43,59,URURULURU,0","40,60,DLDR,0","15,61,DLDLDR,0","19,68,RULURU,0","19,65,URULULU,0","14,61,U,1","25,72,URDRU,0","27,68,DLDRRDD,0","43,57,ULDLULDLU,2","21,68,RULURULU,0","35,64,LURULU,0","2,50,RULU,1","23,70,RRULURRU,0","44,54,LURRULU,0","43,55,LULDLU,2","23,69,UURRURU,0","11,59,UURU,2","8,54,RDRURDRU,2","5,51,ULURULLU,1","3,46,RDRURULUR,1","12,58,DRU,2","5,43,RURURURUR,1","41,60,RUULDLULDLU,0","27,66,DRRDLDR,0","37,59,ULDLULDLU,2","34,60,LDLULDLU,0","13,57,URDRU,2","32,64,LDLDLU,0","28,66,ULULU,0","15,60,RDRU,1","14,59,URDRURDRU,2","23,66,RULULU,0","6,52,URDRURDRURDRURDRU,1","22,61,DRDRDRD,0","25,63,ULULU,0","21,63,ULURU,0","19,60,D,0","6,50,UUURURDR,1","42,53,URU,0","33,63,ULDLULDDLU,0","28,64,ULULU,0","13,55,URDRU,2","7,53,RRRRRRRRRDRURDRURDRU,2","39,55,ULDLU,2","38,57,ULDLU,2","41,53,LLLLLDLULDLULDLU,2","9,48,LLDRDL,1","41,52,LURRURU,0","44,50,UULU,0","43,46,LULULU,0","39,52,ULDLU,0","9,50,URDRURDRU,1","7,45,UURURUR,1","25,61,U,0","10,40,RDRURDRU,1","19,59,URDRURDRU,2","32,59,ULDLULDLU,2","42,49,LDLLURULU,0","28,60,RDDLULU,0","8,45,URURUR,1","15,52,RULULURU,1","40,42,LULU,1","34,57,LULDLULDLULDLULDLU,2","36,52,ULDLULDLU,0","35,57,ULULLLLU,2","38,50,LU,0","38,49,ULURULU,0","17,52,RULU,1","16,50,URULULURU,1","27,59,ULDLULU,2","10,48,RRRRULLLLULURURURURDRURURULULU,1","36,50,ULDLU,0","23,57,LURRURU,2","11,45,DRUURDRURURURDRU,1","16,44,RDRURU,1","36,48,LURU,0","19,51,DRU,1","20,55,LDRRURU,2","23,55,URU,2","18,50,URDRURDRU,1","2,9,RURUR,3","4,9,RURURDR,3","8,7,RDRURDR,3","5,14,ULURULUR,3","6,9,DRUR,3","9,10,LDLDLU,3","9,9,RDRURDR,3","1,11,DLDR,3","0,14,RDLDR,3","0,17,RDDR,3","5,17,LURULU,3","2,20,RDRUR,3","3,17,LDRDRUR,3","5,19,RDRUR,3","10,11,LDLDLDLU,3","9,13,RURUR,3","9,14,LDLDLU,3","6,17,DRURDRDRURDRURDRUUR,3","8,16,RURUR,3","11,13,RURURU,3","9,17,RUR,3","11,15,RURURUR,3","11,17,RUR,3","13,15,RDR,3","14,14,R,3","29,53,DLDR,2","13,9,RURURDRU,3","15,6,URURURURURDRURURDR,4","16,6,RURUR,4","23,2,LDLDLUL,4","18,6,DRUUR,4","15,9,DRURDR,4","18,8,DRURUUR,4","21,5,RURURUR,4","25,1,RDR,4","5,21,DRURDR,3","31,52,LURU,0","39,43,LULU,1","33,49,DLU,0","22,7,URURURUR,4","22,8,LU,4","12,20,LDLULDLU,3","9,22,R,3","27,4,UR,4","29,3,DLDRDLDRDLDRDLDR,4","30,4,DRDLDR,4","30,8,DRUR,4","36,45,U,1","15,11,RRDLDR,3","16,14,RDRDR,4","34,48,UURU,0","24,12,LURULURULURURURU,4","41,48,RULULULULLULU,0","19,17,RURDR,4","19,14,LURULURURRRDDDRRRRULUUUUU,4","19,15,RURDRDRUR,4","31,10,LDDLDR,4","11,39,URDRUUR,1","28,14,LURULULURULURULURU,4","32,14,LURULURUU,4","33,20,UUUUURDDDDDRUUUUURDDDDDRUUUUUULLLLUUUUURURUR,5","38,18,UUUUULLLLUUURURUR,5","37,7,RDRURDR,6","37,9,RDLLDLDR,6","41,7,RDRDRDLDR,6","45,10,DDRD,5","41,17,UUURURDDLDDRURDRUULUURDRD,5","13,22,LDLU,7","35,44,UULDLULURULURURDR,1","15,38,UR,1","15,22,LULU,3","17,41,RULULURURDRURDRUR,1","14,36,LURULU,1","14,24,RULL,7","16,24,DLDRDR,7","19,35,LDLLL,1","23,35,LDLULDL,1","15,35,URDRURULURULURULLDL,1","15,29,LUURDRRR,1","13,27,URUL,7","40,20,LURULURULURULURULUURRRDDRR,5","39,21,RRUUUR,5","42,19,RUR,5","43,21,LUR,5","13,32,RDRURUL,1","31,47,LDLDLDDLDLDDDRUURURUURURURUULLULUUUULLLLULLULURUR,1","20,32,LDRDL,1","25,35,LDL,1","21,34,URDR,1","33,48,UUULLULUUUULLLLULLURUUR,1","20,31,L,1","21,32,UR,1","22,32,RDR,1","24,34,RUR,1","19,30,URDR,1","34,45,ULLULUUUULLLLULURUR,1","32,38,LLLLURUR,1","30,33,DLDR,1","30,37,RURDRUULLUR,1","31,33,RULUR,1","26,35,RRUURURULUR,1","21,29,R,1","21,28,R,7","21,27,R,7","21,26,R,7","21,24,DR,7","22,24,R,7","30,14,LDLDLDLLDDDDLLLLDDR,4","25,23,ULLDRDR,7","23,25,DR,7","24,25,R,7","23,27,DR,7","24,27,R,7","24,32,RULULURR,1","25,30,RUR,1","26,34,RUURUUURRR,1","28,28,RRR,7","30,27,R,7","29,27,UR,7","30,25,UR,7","31,30,RUUURULLUR,1","32,24,R,7","32,21,DLDR,7","34,22,RRULLLDDR,7","20,9,RR,4","39,9,R,6","41,9,R,5","20,11,RDLDR,4","40,11,R,5","37,12,R,5","41,13,U,5","22,14,RRRRDR,4","26,16,LU,4","31,16,UR,6","23,17,RU,4","31,17,RU,5","46,16,D,5","21,18,RRRDLLLDRRR,7","32,19,U,5","44,20,URU,5","12,24,R,7","33,25,RU,7","13,31,RU,1","26,32,URU,1","33,34,UUU,1","18,39,RRRDRDRRDRRRR,1","37,39,LDR,1","28,44,ULLLLLULLULUL,1","34,41,URDR,1","28,45,LULLLLLULLULU,1","29,47,ULLLULLLLLLUR,1","27,48,RULLLULLLLLLU,1","13,46,R,1","17,47,URDRRRRRRDRRDR,1","18,48,RRRRRDRRDRR,1","23,50,RDRR,1","21,51,RRDRR,1","21,52,R,1","22,53,R,2","16,55,RRDLLDRRRRR,2","35,55,R,2","41,22,LLLLURUU,5","2,10,RDLDRDLDRDLDR,3"]},"42":{"sig":"fd8uyq","w":77,"h":74,"left":26,"pal":["#F07427","#DBD6CC","#222129","#A8A4A0","#84807D","#EFECE6","#3A7BD5","#2359A8","#5F5B58"],"s":["76,12,LUL,0","65,3,DLULD,1","64,2,LLULDLU,1","59,2,DRDRURD,1","67,7,DLULURUL,1","60,0,LDLULD,1","59,4,DLULDL,1","58,3,ULDLDL,1","74,12,LDL,0","73,11,LDL,0","72,10,LDL,0","70,10,LDL,0","68,10,ULD,0","71,13,LUL,0","65,8,DRD,0","69,13,LUL,0","67,11,LDL,0","56,2,UULDLDRDLDL,1","53,1,DLLDLDRD,1","53,3,LDDRDLD,1","71,14,LLD,0","62,5,LD,2","50,5,LDRRDL,1","60,5,DLD,2","64,5,LDLD,1","61,7,LDL,2","67,13,LD,0","68,15,ULDL,0","64,6,DLD,2","58,6,LDRDLDRDL,1","64,8,DLD,2","59,10,URDRUURD,1","49,7,LDRDLD,1","50,8,DRURD,1","65,13,D,0","65,15,DLDLULDLULD,1","64,12,DLULDLUL,1","65,11,ULDLLLLLDLUL,0","56,6,D,1","64,15,ULDLULDLUUL,1","54,5,RDLD,1","55,7,DRDLDRDL,1","53,7,DRDLDRDL,1","59,14,DLULDLUL,1","58,13,LULDLULDL,1","53,12,LUULDLULDLDRDRURDRD,1","49,14,RRDLDRD,1","59,16,LDRDRDLL,1","58,18,LDLULD,1","61,18,R,1","63,18,RDLDRDLDRDL,1","64,24,LDLULDL,1","62,19,LDRDLDRDLL,1","60,24,LDLULDL,1","54,14,LDLDRD,1","55,15,LDRDLD,1","54,19,DRDLD,1","60,20,LDRDLDL,1","10,39,RDLDRD,3","9,40,DDRDRDLD,3","8,41,DDRDLDRDRD,3","7,42,DLDRDLDRRD,3","7,47,LDRDLD,4","11,45,DRURDRURDRURDRDLDRD,5","12,41,DRUULUURDRUR,4","9,47,DLDRDLDRD,4","5,45,DDLDRDLDRD,4","15,39,DLDRDLDR,5","14,37,RRURRURR,4","19,36,RDLDRDLD,5","7,50,DLDLDRD,4","16,38,DRDLDRDLDR,5","4,51,D,4","18,37,LDRDDDRD,5","21,35,DRURDRUR,5","13,43,LDR,5","14,44,RRRRDRDR,5","18,42,DRDR,5","20,45,RDRURDRURD,5","10,48,D,4","11,47,RDRURD,5","11,48,DDLDRDLDRD,4","22,34,RRRRDRURDR,4","27,33,RRDRDRUR,5","30,33,RRRDRURD,5","21,37,RR,5","24,37,RURDR,5","27,36,RDRURDRURURDRURDRUR,5","7,52,RDRDRD,4","20,40,DRURDR,5","7,53,DRDRDLD,4","7,55,LDRD,4","21,38,DRURDDRDR,5","8,58,RURURURURD,4","9,59,RURURURDRURDRURDRUR,4","20,42,DRDRURDRUR,5","25,44,RDRUR,5","21,42,RRRRRDRURDR,5","12,49,RDR,5","12,50,DDDRUR,4","13,51,RRDRURDR,5","14,49,RDRURDRDRDRURDRURDR,5","24,39,URDDRDRUR,5","28,41,RDRDRURDR,5","10,60,RURURDR,4","14,58,RDRURDR,4","18,58,RURURDR,4","58,20,DDLDL,1","56,24,LD,1","26,38,DRURDRURDR,5","31,38,RURDR,5","29,40,RDRURUR,5","34,37,RDRURURDRUR,5","32,41,RURURDR,5","33,42,RURDRUR,5","36,39,RURDRUR,5","19,47,RDLDR,5","19,50,RRURDRURDR,5","37,40,RDRURURDRURDRURDRUR,5","24,51,RDRURDR,5","40,37,RDRURDRUR,5","56,20,RDLDLDLD,1","14,53,RDLDRRURDR,4","63,26,DLULD,1","16,53,RRRDRURDR,5","22,53,RDRURDR,5","26,53,RDRURURD,5","19,55,RRRDRURD,4","21,48,URDRURDRUR,5","26,46,RDRUUR,5","29,44,RDRURDRUR,5","34,43,RDRURURDR,5","25,49,RURDRUR,5","26,50,RRDRUUR,5","36,34,URDRDR,5","38,33,RDRDRDRUR,5","41,34,RR,5","43,36,RU,5","63,28,LDRDLD,1","60,26,DLULDLULD,1","39,42,RURDRURDR,5","44,34,RDRRDRURD,4","61,28,LDRDL,1","45,38,R,5","59,28,LDRDLDRD,1","12,60,DRURDR,4","15,60,RDRURDR,4","14,62,RRDRURD,4","54,25,LDRRDLD,1","53,27,DDRDLD,1","61,31,LDRD,1","62,32,DDLDRD,1","44,41,RDRUR,5","47,40,RDDLDLDRDLDLULDLULD,5","57,28,LDRDLD,1","57,31,DRDRRD,1","55,28,DDDLD,1","29,46,DRDR,5","30,46,RDRDRURDR,5","1,72,RULULURU,6","0,68,URURDRUR,6","4,71,LDDRURDRURDR,6","8,72,RDRURDRUR,6","1,65,RRURDRUR,6","5,71,RRULURULUR,6","3,68,LDDRURDRUULURURURUR,6","7,66,RURURDR,6","11,64,RDRURDR,6","8,71,RULUR,6","10,71,URDR,6","32,46,RRURDDRDR,5","8,67,DRUUR,6","15,64,RDR,6","13,71,RD,6","12,70,RULUR,6","10,69,RULUR,6","11,66,RDRURDRURD,6","14,70,UURDR,6","16,68,RUURURD,6","13,73,RRURDRUR,6","18,73,RURDRUR,7","22,73,RURDR,7","16,71,LUR,6","17,71,RURDRURDR,7","17,70,URUUR,6","59,34,LDRRD,1","61,36,DRDLDLULD,1","60,37,LULDLULD,1","19,68,DRURDRDRDR,6","57,33,DDLULD,1","19,59,DRURURDR,4","55,32,RDLLD,1","25,55,DRURDRURDR,4","25,72,URDRUR,7","26,73,RRURDRUR,7","31,73,RURDRURDR,7","29,54,RRUR,5","30,55,RDRDRUR,4","21,67,LUR,6","23,57,DRURDR,4","26,57,RDR,4","28,57,RDRURDR,4","17,64,RRURDR,6","37,44,DLDRDRDRUR,5","19,62,RURUR,4","53,32,LDRDLDRRD,1","55,36,DLDRDLD,1","20,65,R,6","24,70,RULLULURURDRURDR,7","30,50,DRDRURDRUR,5","31,49,DRURDRURDR,5","36,49,RDRURDR,5","24,68,RRDRURUR,7","26,70,RRURURDR,7","58,38,LLDRDLD,1","58,39,DRDLLDRD,1","55,40,DLDRRD,1","57,43,DRDLDRDLD,1","24,59,RDLLDLDLDR,4","60,40,RDLDRDLD,1","59,42,DDDRDLDRD,1","61,44,D,1","62,45,DLDRDLD,8","63,47,DDLDRD,8","40,43,RD,5","22,64,DRURULUR,4","24,65,RURDRDR,8","24,61,R,4","40,46,LULURRDRD,5","29,71,URDRURDR,7","26,59,RDLDR,4","53,36,D,1","52,36,DDRDLDRD,1","33,53,RRURURDR,5","32,54,DRURDR,5","35,54,R,4","28,59,R,4","45,36,RDRRDRURURDDLD,5","48,39,RDRDLDRD,4","51,39,DDRDRD,1","51,42,DRDRDLD,1","28,61,UR,4","25,63,URR,4","55,43,LDRDLD,1","56,44,DDLDRD,1","26,63,RDRDRDRUR,8","30,67,RDRDR,7","31,66,RURDRURDRUR,8","33,70,RDRURDR,7","36,72,RDRUR,7","32,67,RDRURDRURDRURDRURDR,7","53,46,DRDRDRD,1","39,73,RURDRUR,7","37,66,RURDR,8","34,69,RRRDR,7","38,71,RURDRURDR,7","43,73,RURDRURDRUR,7","38,69,RRRRRDR,7","44,71,RURDRURDR,7","35,56,RURURDR,8","29,64,RULLURUR,8","30,62,RDRURDR,8","30,59,DRDRUR,4","33,61,RDRDR,8","31,64,RRRRRRURDR,8","34,57,R,8","33,58,R,8","62,51,D,8","61,50,D,8","31,59,RRRDRDRDRUR,8","38,62,RDR,8","59,49,ULDLD,1","36,53,RR,5","49,73,RURDRUR,7","60,49,DLDRD,8","61,52,DRDLDD,8","53,73,RURDRUR,7","57,73,RURDRURDR,7","37,56,RDLLDLDRDR,8","63,73,RULUR,7","65,73,URDRURDRUR,7","69,71,LURULUR,7","70,71,URDRURD,7","62,72,ULURULURULURUR,7","75,67,LUULDLDRDLDR,7","74,69,URDDLD,7","71,72,DRUR,7","70,68,DRUULURULUR,7","37,58,DRDRDRDRDR,8","38,58,RDRDRDRDRDRURDRURDR,8","39,56,DRDRDRDRDR,8","40,56,URDDRDRDRDRDRURDRDR,8","58,50,DLDDRURDRDLLLLLLLLLLLLLLLLLLDDRDR,1","44,58,RDRUR,8","47,59,RDRDRDR,8","43,55,RDRDRURDR,8","48,58,RDRDRDR,8","59,57,LURURD,8","52,62,RUR,8","55,61,ULUR,8","57,59,LULURURDDRR,8","50,63,LDLLLLDRRRRRRRRRRRRRRRRURRRRRRRRDDDLUULDDDDDDLUUUUUULDDDDDD,7","56,16,RDL,1","43,43,RRDLLLU,5","49,43,LDR,4","50,44,DLLDRRDLLLLDR,8","51,44,DDDRDRDRDR,1","15,47,RDL,5","41,47,RRRR,5","40,48,RRRR,5","45,48,DRRRRRRDRDRRR,8","48,48,RR,8","40,49,RRR,5","44,49,DRRRRRRDRDRRR,8","41,50,R,5","43,50,DRRRRRRDRDRRR,8","38,51,RR,5","41,51,RDRRRRRRDR,8","56,51,DLDR,8","40,52,RDRRRRRR,8","39,54,URDR,8","45,55,RRRRRRRRRRRRR,8","48,56,RRRRRRR,8","49,57,RRRRR,8","50,58,RRRR,8","51,59,RR,8","52,60,R,8","56,60,R,8","44,64,LLLLDRRRR,8","50,64,RRRRRRRRRR,7","72,64,D,7","41,66,RRRRRRRRRRRRR,7","59,68,RULLLLLURRRRR,7","63,66,RDLDRDLDR,7","42,67,RRRRRRRRRRRRD,7","43,68,RRRRRRRRRRDRR,7","55,68,RRR,7","44,69,RRRRRRRRDRRRR,7","56,69,RRRRDLLLDRRR,7","49,70,RRDRRRRR,7"]},"43":{"sig":"1mtjbl1","w":64,"h":65,"left":59,"pal":["#6E4422","#D49812","#F6E0B5","#946138","#E8A849","#BA8456","#F2BE22","#5A3218","#222129","#FCD43C"],"s":["57,52,ULDLUL,0","54,52,LULDL,0","54,50,LURULURU,0","51,51,URULU,0","52,48,ULURUL,0","50,51,DLULDLU,0","56,50,LURULU,0","55,46,ULURULU,0","48,50,RURD,0","50,48,LURULU,0","50,42,DRDLD,0","47,50,LDLULDL,0","46,52,LDRDRDLDLULDLULDLULDLU,0","46,61,LURULURUL,0","53,46,UULURULURULURULURULURULURULUR,0","45,54,LULDLUL,0","41,54,LULDLDLU,0","44,52,LLULDLU,0","42,57,RRDL,0","43,60,RULLULULDLULUL,0","37,57,LDLDLULDL,0","31,60,DRURDRUR,0","51,42,ULURUUU,0","48,49,LURULURUL,0","55,42,RULULUR,0","57,42,URULU,0","56,40,UURULURU,0","59,41,RULU,0","58,39,URULURU,0","62,40,LULURULUU,0","58,35,ULU,0","63,39,LU,0","45,47,RDLDR,0","32,62,LDLU,0","55,38,LURULU,0","49,42,DDLL,1","44,48,DLLDR,0","39,52,ULDL,0","38,53,LLDLUL,0","33,56,RDRUURD,0","33,57,LDLDL,0","43,48,LU,1","55,35,RULU,0","56,33,URURURURULURULULDLU,0","54,34,UURULU,0","56,31,URURUL,0","53,28,RURDRURR,0","62,25,DLD,0","62,24,LDLUL,0","55,30,ULLDLU,0","44,47,LURULURULURULURULURULU,1","60,23,L,0","29,61,RULUL,0","32,55,RURD,0","32,56,LDLDLUL,0","28,58,LULURULU,0","49,41,ULDLULU,1","46,46,LURULU,0","50,39,ULDLU,1","47,39,ULU,1","36,52,LLLDL,0","32,54,LDLDLU,0","28,56,UULURULL,0","26,53,LDLULDLDRDLD,0","37,51,LURULURU,1","47,42,RDLLULU,1","45,40,UUUU,1","41,50,UU,0","42,46,ULDLUL,1","40,50,ULDLUURULUL,1","50,37,LURRULU,1","51,34,ULURUL,1","49,35,ULDLU,1","48,36,DLULUL,1","35,51,LURUL,1","42,44,LURU,1","32,52,LDLDLUU,0","38,45,LURULURULURURDRU,2","36,47,LDLULDLUL,1","33,51,LURULL,1","31,48,LU,1","36,46,ULDLUL,2","33,46,LULDLUL,2","52,28,URURU,3","24,58,ULDL,0","20,60,LLULD,0","40,44,LURURU,1","42,41,UUUU,1","41,40,UULU,2","58,23,LULDL,3","55,22,ULDLUL,3","31,51,ULUL,1","30,52,ULULDLU,0","36,44,ULDLULDLULDLULDLULDLULURULULDL,2","58,24,LL,0","55,20,ULDLUL,3","56,14,DLDLDRDL,3","56,13,RULLDLUL,3","55,14,LDL,3","50,23,RULURUR,3","53,13,DLUUL,3","51,13,DLULDL,4","50,12,LULDLUL,4","48,13,LDLUL,4","46,12,LUL,4","52,15,LDLULDL,4","48,15,LDLULUL,4","53,16,DDL,3","49,20,RURUURU,4","47,10,L,4","47,9,LULDL,3","50,17,DLDL,4","49,17,LDL,4","46,17,R,4","46,7,LURULURUL,3","32,7,RDRURDRURDRURDRURDRURDRU,5","43,6,RULUR,5","42,6,ULDLL,5","42,14,RURU,4","55,26,RULUL,3","54,23,LDDLDL,3","51,24,RUU,3","45,10,LL,4","48,33,R,1","25,56,ULD,0","43,11,DL,4","42,36,LURULUL,6","43,9,LLDLUL,3","51,30,UULDLUL,1","40,12,RURU,3","40,11,LULUL,5","50,30,LLULULDL,6","48,32,RU,1","48,31,LULDLUL,6","38,37,UURDDDL,2","23,51,RRDL,3","44,15,L,4","47,33,ULDLUL,1","44,31,L,6","36,42,ULDLULDLULDLU,2","21,57,LURUL,0","46,34,LLULUL,1","36,6,ULDLU,5","35,4,LULUL,5","36,40,LURRULURULURULULDLULDL,2","33,1,L,5","32,3,LU,5","45,17,UL,4","32,0,LDLDDLDL,5","33,4,LDRDLLDL,5","28,49,L,1","37,10,LULDL,5","34,9,LDLUULDL,5","26,7,RDRURDR,5","29,6,RURUL,5","29,5,LDL,5","43,16,LULDLUL,6","22,53,LURUL,3","29,46,LUL,2","51,27,LULDLULDL,3","29,48,ULDLUL,1","38,11,L,5","39,12,L,5","26,48,DLULDL,6","28,40,RRRRRRUL,2","42,13,LLL,4","43,30,URURULURRULURULURUL,6","41,14,LLLDL,4","37,12,LULDLULDLULULDLUULDLUL,5","22,6,DRURDRDR,5","22,5,LDLUL,5","26,51,ULLL,1","44,17,LDRDL,6","46,18,LDRDLLDLULDLULDLULDLULDLULDL,4","25,47,L,6","20,4,LL,5","42,17,DLULDL,6","42,19,LLLLULDL,6","22,50,LULDL,3","22,49,URUL,6","34,38,RU,2","18,56,LULU,3","18,3,LDDRDRDL,5","41,32,LL,6","21,54,LUL,0","20,52,ULDLULDL,3","17,6,DDRDL,5","35,18,RURURDRU,6","35,19,LUL,6","40,36,UULULUL,2","30,35,LDDRURDRURRDLDL,7","26,45,LUL,2","43,28,ULURURUL,6","27,46,LLLULDLULDLDRDL,2","42,30,UL,8","42,28,LUL,8","29,42,ULDLUULURULURULURULLDL,2","42,31,LUL,6","40,31,LUL,8","40,29,UL,8","39,29,LUL,8","38,13,LLDLUL,5","41,23,RURDRU,6","41,22,LDLULDL,6","37,22,LDLUL,6","36,15,DLDL,6","35,15,LDLDLULDLULDLDRDL,9","34,14,LULDL,9","33,15,LLLUL,9","29,15,LDLDLDRDL,9","36,32,L,6","41,26,LUL,6","19,49,ULDL,3","18,50,LLDLDLU,3","31,12,LLL,5","28,11,LDLULDL,5","31,13,LLLDLDL,9","27,13,LDLDL,9","26,16,LDLUL,9","25,13,LLUL,5","24,14,LDL,9","26,10,L,5","34,32,LURURDRUULURURURUL,6","42,24,DLULLL,6","37,24,LDL,6","36,26,LDLDDLDLDLULDLULDL,6","35,24,LUL,6","33,22,LDLULDL,6","23,44,LULDLDLDLUL,6","23,43,RULL,2","16,49,LDLULDL,3","23,39,RURD,2","24,8,LDRDL,5","24,11,LLUL,5","23,40,L,2","32,33,ULDL,2","10,51,DRURDRU,3","17,48,LURULULDLULDLULDLULDLU,3","30,32,LLLL,6","15,48,ULDLUL,3","35,36,ULLLLULLUL,7","19,44,LURUL,6","20,43,URULURUL,6","31,21,RURU,6","25,37,ULDLDL,2","9,50,URDRURULULDL,3","9,47,LDLDRD,3","7,51,U,3","9,52,ULDLLU,3","32,29,L,6","33,28,ULDLUL,6","30,19,URRDLDLDL,9","29,20,LDLUL,9","29,22,LDLDRDL,6","27,22,LULULDL,9","21,9,RULULDLDRDL,5","21,38,LURUL,6","17,44,LURUL,6","34,26,ULDLULDL,6","30,29,ULDL,6","27,33,LLULDLULDLULDL,2","24,34,LDL,6","22,34,LDLUL,6","15,44,LULDLUL,3","11,44,LULDLUUL,3","15,41,DD,6","19,41,LURUL,6","17,41,LURUL,6","6,42,URUL,3","19,38,ULDL,6","14,42,LU,3","14,41,URULU,6","28,28,L,6","18,10,L,4","25,18,DLULULUL,9","29,27,ULDLUL,6","21,13,UULLDRDL,4","22,13,DL,5","16,38,LULU,6","18,11,LDRDL,4","12,42,U,3","17,37,LULU,6","19,36,ULDLULULULDL,6","14,35,LDLU,6","26,31,LL,6","20,14,L,4","23,31,L,8","13,40,LUL,3","25,29,RDL,8","26,27,DLUL,6","23,19,DLDLULDLULDLULDLDRDLDRDL,9","18,14,L,4","11,42,LURULU,3","9,42,ULURU,3","22,18,DLUUL,9","24,30,L,8","22,30,LDLULDL,8","23,28,RD,8","19,32,LDDLULUL,6","23,29,L,8","16,9,DDL,5","16,12,LDRDL,4","14,11,DLDRDL,4","21,15,LLDL,9","18,15,LDLULDLULDLUL,4","26,23,DDLDL,6","19,19,RU,9","24,25,LDDLDL,6","17,19,RURU,9","18,17,LDL,4","16,17,LDLULDL,4","16,19,LDLUL,4","12,17,L,4","23,22,RRDLDLULULDLULDLULDDRDLDL,9","13,39,UULDL,6","10,38,LURU,3","7,39,RUL,5","19,29,RU,6","12,14,U,4","13,33,URURUL,9","12,12,LDDLDLU,5","12,34,UUURULURUL,9","5,41,L,3","3,41,URRURU,5","6,37,LDLDL,5","2,40,LURURU,5","4,37,ULURU,5","22,24,LDRDLLDL,9","10,13,ULDLUL,5","19,24,RDLDLDL,9","19,28,LDLULUL,9","15,26,LUL,9","13,27,RDRDL,9","5,36,U,5","11,37,UULURUL,3","11,32,L,5","9,18,RDRU,5","11,31,LURUL,5","14,21,DLULDL,5","5,33,DRRDLDRDRUU,5","9,36,UULURUL,5","11,16,LDLUL,4","12,27,ULDL,5","9,31,UL,5","11,28,LLDLUL,5","8,31,LUL,5","7,29,LULDL,5","3,29,URU,5","12,25,L,5","12,19,DLDLUL,4","10,26,ULDL,5","9,27,LLUL,5","6,27,LULURUL,5","10,22,L,5","14,24,ULL,9","11,23,L,5","13,24,LLLLUL,5","8,17,DDDDDLDL,5","5,23,L,5","3,23,DL,5","7,16,URULULU,5","50,25,LLLURRULLURULU,6","49,22,U,3","6,24,RRDLL,5","33,24,LLLL,6","30,25,L,6","39,27,L,8","17,30,LU,9","27,30,U,6","37,30,U,8","6,33,RULULUL,5","17,31,D,6","44,35,LU,6","28,35,D,7","30,39,LUL,2","32,39,LUL,7","39,42,UR,2","41,47,L,1","18,61,L,0","17,53,RDRDL,3","31,64,RURU,0","3,27,LURULLU,5","22,59,LULDLULURU,0"]},"44":{"sig":"1k2wl5l","w":78,"h":73,"left":44,"pal":["#E87E26","#2D9C4A","#222129","#56B856","#F4C430","#1F7A38","#E63946","#F25663"],"s":["77,13,DDLUL,0","74,20,RDLDL,0","73,21,ULDL,0","73,19,LURUL,0","75,19,LURULU,0","76,18,UULUL,0","72,16,RUL,0","71,19,DLU,0","71,18,LURUL,0","69,19,ULURULLDL,0","66,14,LDRDLD,1","65,13,LUL,1","64,14,DLULD,1","64,16,LDRD,1","65,18,RDLDRD,1","63,13,LULUL,1","64,19,DLULDLULDLULDLDRDLDRDLDR,1","63,18,LULDL,1","60,12,DRDL,1","62,16,LUL,1","59,11,DLUL,1","59,15,UULL,1","57,12,LULDL,1","56,13,LLLU,1","65,21,LD,1","58,14,LLLD,2","55,17,URURRDRRD,1","66,23,ULDLD,1","64,25,LULD,1","62,26,L,1","54,14,DDL,2","53,14,DLD,1","52,14,ULDLD,1","51,15,DLDRD,1","54,11,LLDLUL,1","59,18,ULLLDLD,1","59,21,RD,1","59,22,DRDLD,1","50,12,DLU,3","49,11,LDDLD,3","61,21,DRURDDLLDDLDLL,1","53,17,RD,2","45,12,RURD,4","47,10,LUL,4","45,8,LDL,4","54,19,DRDL,1","45,10,DL,4","44,10,LD,4","43,8,LLDRD,4","40,5,DRDLD,4","38,4,DRD,4","36,2,DRD,4","36,1,RDRDR,4","37,0,RDR,4","40,3,DL,4","41,5,URDRDLDR,4","58,18,LDLDDDL,2","49,14,LDLDL,3","49,15,DLD,1","49,17,DRDRDLDRDLDRDLDRDLL,1","56,23,D,1","52,17,DRD,1","52,19,DRD,1","52,21,DRD,1","54,22,DRDLD,1","52,23,DRD,1","52,25,D,1","46,15,ULDLULDLDRDLDRDLD,3","44,19,RURDRRRDLD,1","49,21,DLD,1","49,23,DL,1","49,25,LDLUL,1","53,26,RRURD,1","48,18,LULLULD,1","56,27,RDL,1","47,22,UULLLLDL,1","46,22,ULDLDLUL,1","55,28,ULD,1","47,24,ULDLDLUL,1","57,29,LDRDL,1","52,27,RDLDRDLDRDLDRDLDRDLDRDL,1","51,27,DLUL,1","54,29,RD,1","54,30,DRDRRDLDRDLDRDLDRDLD,1","54,32,DRDLD,1","57,40,DL,1","55,35,DLD,1","55,37,DLDRD,1","49,28,DRD,1","51,29,DDLD,1","51,32,DL,1","48,27,LDRDLDRRDLDRDLDRDLDLULDLUL,1","44,36,DRDLD,1","51,34,LDRD,1","0,72,RUR,1","2,72,RUR,1","3,70,RULU,1","4,72,RUR,1","1,70,RUUUR,1","7,70,LULD,1","7,72,L,1","4,68,URDR,1","7,71,RUR,1","9,71,RURDR,1","5,66,RD,1","7,69,UR,1","7,67,RULU,1","8,69,RURDR,1","9,67,URDR,1","11,68,R,1","5,64,LDLDR,1","5,65,RURUR,1","8,65,UR,1","9,65,RU,1","9,63,RUR,1","46,26,LL,1","12,70,URU,1","53,39,LD,1","47,31,DLUL,1","46,28,UL,1","46,29,DLUL,1","45,28,L,1","47,33,DL,1","46,33,LDL,1","45,32,L,1","13,70,DRU,1","50,36,LDLDRDLDRDLDRDLDRDLDRDLD,1","54,40,LDLDR,1","51,37,LD,1","51,38,DLDRD,1","11,66,UR,1","50,41,DRDLDRDLD,1","14,69,UR,1","54,41,RDLDLD,1","52,43,DD,1","15,69,DRU,1","11,64,URUR,1","12,64,RUR,1","15,71,RRUR,1","18,71,RUR,1","53,47,UURUR,5","12,66,DRURDRURDDRDRURDRR,1","13,65,RUR,1","55,45,DLD,5","56,42,RD,5","55,43,RDRD,5","56,45,DRD,5","57,48,DLDL,5","55,51,LUL,5","55,52,DL,5","54,52,LUL,5","55,54,LD,5","53,53,DL,5","52,55,RDRDL,5","55,55,DRDLDDDDLULURUL,5","54,62,LUL,5","52,60,ULDL,5","50,59,URRUL,5","52,56,LULDLULDLULDLULD,5","49,60,UL,5","48,60,LULD,4","53,64,ULULUL,5","51,63,DR,5","50,57,L,5","49,58,L,5","48,57,L,5","15,65,R,1","48,65,RUUURD,5","52,65,LDLDLULD,5","48,68,LULD,5","46,69,LULD,5","45,67,LLDD,5","44,70,LLULD,5","41,71,LUULD,5","49,61,LL,5","46,61,LUL,4","44,61,L,4","39,71,LULDLULDLU,5","52,53,LDL,5","52,52,LUL,5","47,63,URDDLDDLLURULURULLDLULULDLULDLUL,4","55,47,RDLDL,5","49,54,L,5","47,58,LLDLUL,5","39,68,RRULULDLULDLULDLULDLULD,4","52,50,L,5","43,60,UL,4","42,60,L,4","50,52,LUL,5","50,53,LL,5","48,52,LUL,5","46,57,LLLUL,5","38,69,ULDLULDLULLLLULURULURULURULURULU,4","33,71,UULD,5","32,71,LUULD,5","54,48,LDL,5","42,58,ULUL,4","47,54,UL,5","46,54,L,5","46,52,L,5","45,53,LDL,5","43,55,L,5","49,48,RURURDDLDL,5","50,50,LUL,5","48,50,L,5","42,68,UUURDRUULLULLLLDRDLLULDLU,4","34,65,LURU,4","40,60,URULUL,4","29,68,D,5","31,65,RULU,4","30,71,LLULURULULDLDRDLLU,5","28,67,ULU,4","28,65,U,4","31,62,URDDRU,4","39,58,LUL,4","47,49,UL,1","39,60,ULDLUULULDLULDLUL,4","47,37,LDRDLLDLDRDLDRDLDRDLDRDLDRRDL,1","41,55,LLDL,5","18,67,LU,1","44,50,DLULDLULDLULDLULDLU,1","14,62,U,1","38,55,LDL,4","15,63,U,1","16,64,U,1","35,63,RULLULURULLDLUULULURRRURDRU,4","17,65,URDRURDRURDRUULURULURULU,1","44,52,LLDL,5","41,52,L,1","43,49,L,1","43,48,ULDL,1","41,49,LULDLULDLULDLULDLULDLULDLU,1","40,53,LUL,1","26,66,U,4","42,54,LLLL,5","38,53,LUL,1","17,63,RU,1","23,68,RURULU,1","25,65,U,4","24,64,URU,4","24,62,URU,4","18,66,RDRURDRURD,1","27,64,LU,4","28,63,LU,4","28,62,ULURULURUL,4","26,62,UUU,4","37,54,L,1","36,53,LULULDLULULDLULDLUL,1","16,62,RU,1","36,55,LUL,4","34,53,LDL,1","32,53,L,1","31,52,L,1","15,61,RU,1","43,46,UL,1","42,46,LDL,1","15,60,LU,1","13,61,UUU,1","20,63,LU,1","14,58,ULU,1","15,59,RU,1","15,58,U,1","40,46,L,1","39,47,LUL,1","37,47,LUL,1","35,47,LULDLULDLULDLULDLULDLULDLULDL,1","14,56,RUL,1","13,55,U,1","41,45,L,1","43,44,UL,1","42,44,LUL,1","42,42,LL,1","40,44,LDLULDLULDLULDLULDL,1","17,60,U,1","18,61,U,1","16,57,U,1","19,61,U,1","18,59,RU,1","18,58,LURULULULLURULURURDRU,1","15,49,RU,1","21,63,ULURULURULULURULURULURULU,1","18,55,U,1","39,43,UL,1","38,43,LULULDLULDL,1","36,43,LLLLLULDLULDLU,1","30,44,L,1","29,45,L,1","28,44,L,1","27,45,LUL,1","25,45,LU,1","16,53,URDRUUUULURURURURRU,1","23,45,U,1","31,40,DL,6","30,40,U,6","31,39,UL,6","29,41,UL,6","28,41,LU,6","29,39,UL,6","28,39,LU,6","26,43,LL,1","26,42,ULDLULDDLULDLULDLULU,6","26,40,LU,6","26,39,UL,6","24,40,LU,6","24,39,UL,6","30,37,LL,6","30,35,DL,6","29,35,UL,6","27,37,LU,6","22,41,LU,6","22,40,UL,6","28,33,L,6","27,32,L,7","26,31,L,7","25,30,L,7","24,29,L,7","25,37,UL,6","24,37,L,6","27,36,RUL,6","20,41,UL,6","19,41,LU,6","27,34,L,6","26,35,LL,6","26,33,LDLULDLULDLULDLULDLULDL,7","25,32,L,7","24,31,L,7","23,32,LU,7","23,30,LU,7","22,28,L,7","21,27,L,7","13,37,RRRRRRRRRDL,7","23,36,ULDLULDLULDLULDLULDLULDL,6","20,39,LLLDL,6","15,42,RUL,7","20,26,L,7","20,38,LLLLDLDL,7","11,37,RDLDLUUUURURULURULURUL,7","13,34,U,7","9,35,U,7","10,34,U,7","9,33,U,7","10,32,UL,7","14,33,U,7","13,32,U,7","8,31,URULURULULURULURULULURULULU,7","10,30,UURULULURULURULULURULULULULU,7","14,41,DL,7","12,42,URUL,7","5,13,DLU,7","6,14,DRDRDRDRDRDLDRDRU,7","13,30,U,7","21,32,ULDLULDLULDLU,7","14,31,U,7","20,28,DLDLULDLU,7","12,27,DRU,7","15,30,U,7","14,29,U,7","15,28,RU,7","14,27,RU,7","19,28,ULDLUURULU,7","16,26,U,7","14,26,LU,7","11,26,RULUURDRURDDRURU,7","16,22,LLLU,7","40,1,DL,4","44,6,D,4","71,15,L,0","13,20,LU,7","21,29,DL,7","44,30,D,1","15,38,LL,7","14,39,LL,7","11,41,U,7","46,40,RDLDRDLDRDLDR,1","46,47,R,1","19,48,RRRRRRRRDLLLL,1","29,52,LLLULULLLULLL,1","30,53,LLLLLULULLLUL,1","34,50,LL,1","31,55,ULLLLLLLULULL,1","30,55,LLLLLLLULUL,1","28,56,LLLLLLULU,1","26,57,LLLLLU,1","25,58,LL,1","36,61,LURUL,4","37,62,D,4","41,64,LDRD,4","50,64,D,5","20,68,RRD,1"]},"45":{"sig":"1r369r3","w":61,"h":68,"left":59,"pal":["#3A7BD5","#5F5B58","#84807D","#F25663","#E63946","#A8A4A0","#5D9CE6","#6E4422","#2359A8"],"s":["51,12,RDLDRDL,0","51,16,RDLDRDL,0","53,14,DDRDLD,0","55,17,DLD,0","53,19,DRD,0","49,16,URULURU,0","50,16,DLD,0","50,18,DLD,0","48,15,DLDRDLDRDLDLULDDLDR,0","51,10,DL,0","53,21,LULD,0","50,20,DLLDRD,0","54,22,LDRDL,0","55,19,RDLDR,0","57,21,DLLDRD,0","55,24,DLDRDLLULDLULDLULDL,0","53,25,LULDL,0","57,23,D,0","56,27,URUL,0","58,23,DDRDLD,0","52,23,ULDLDL,0","49,25,LUULULDDRDLD,0","58,28,DLD,1","58,30,DLDRDLD,1","58,34,DLDRD,1","57,27,DLDLUL,0","54,29,LULDL,2","51,28,LDLULD,2","56,30,DLDRDL,1","55,30,LLDL,2","54,31,DLDRD,1","52,30,LDLUL,2","56,36,ULUR,1","45,24,LDRD,0","43,24,DDRDL,0","57,37,LDRDL,1","58,38,DDL,1","30,0,DRDL,3","29,1,DDLD,3","27,4,DRDLDR,3","26,6,DLDLD,3","30,5,URUL,3","29,4,DDRD,3","29,7,DRD,3","32,3,DRDLD,3","31,5,DDRD,3","31,8,DRDLD,3","33,6,RDRD,3","33,7,DRDLDR,3","36,8,DLDR,3","37,10,DLD,3","38,11,DLD,3","42,26,DL,0","36,13,D,3","35,11,LDRDL,3","52,32,LDLULUL,2","48,30,LULD,2","52,33,DRDRD,1","55,36,DLDRDLDRDLDRDLDRDLDRD,1","56,40,DRD,1","56,42,DRDLD,1","58,41,DDDD,1","57,45,DRD,1","56,46,DRDRDL,1","47,28,LLDLDRDLDRDLDRDLDRDLD,2","33,11,LD,3","33,12,DLD,3","29,9,DRDLDRD,3","31,12,DDLD,3","33,14,RRD,3","26,8,RRD,3","28,10,DLDRDRDLDRDRDLLULDL,3","34,15,LDRD,3","53,36,D,1","50,34,RDRD,2","27,9,DLULDLD,3","23,10,DLD,3","49,33,D,2","47,31,LDRD,2","46,33,DRD,2","48,32,DDD,2","31,17,URUL,3","46,35,D,2","53,38,DL,1","26,11,LD,3","52,37,DLULD,1","26,12,DRDL,3","27,15,LDLDLUL,3","33,19,RUL,2","49,37,URUL,2","35,16,DRURD,3","40,17,LULD,4","40,15,DRDR,4","39,14,DLUU,3","37,18,RDLD,2","39,18,DD,2","38,20,DRDLD,2","39,23,DLDRDLDRDLDRDLDRDLDRD,2","35,18,RDLDRD,2","37,21,DLDRD,2","34,22,ULUR,2","35,21,DDLD,2","36,24,LDRD,2","37,25,DDLD,2","53,40,LDRDLDRDLDRDLDRRDRRD,1","37,28,DLD,2","37,30,DLD,2","37,32,DLDRDLDRDLDRRURD,2","33,17,LDLLD,3","47,36,RDLD,2","25,13,DL,3","25,15,LLUL,3","23,12,RDL,3","22,13,LDLD,3","31,21,URUL,5","32,21,DRDLD,2","33,24,DRDRDLD,2","35,28,DLD,2","35,30,DLDRD,2","29,18,DLULDLULDLULDLULDDRDLDRDLDRDLD,5","23,17,LUL,3","21,17,LULD,3","31,22,D,2","51,40,DLULDLUL,1","33,26,DLULD,2","30,20,LD,5","30,21,DLDRD,2","51,39,LLLL,1","28,20,LDRD,5","51,42,LD,1","51,43,DLDRDL,1","47,41,DRD,1","49,42,DDLDRD,1","55,49,LDRDLD,1","58,50,LDRDLD,1","58,53,DLD,1","58,55,DLDRDL,1","28,23,LDRD,2","56,50,DDLD,1","56,53,DLDRDLDRDLDRDLDRDLDLULDL,1","27,22,LULD,5","26,20,LLD,5","24,23,ULUU,5","23,23,DRDLD,5","29,24,DRDLD,2","30,27,DRD,2","33,28,LDRD,2","47,43,DLULDL,1","47,45,LDRD,1","51,47,LDRD,1","48,46,DRDLD,1","46,42,ULDLDL,1","46,40,L,1","46,37,DDL,2","44,39,LLDLUL,2","42,41,RURD,1","53,48,LDRDL,1","43,42,LDLD,1","27,25,DRDLD,2","32,30,LDRD,2","45,45,DLUL,1","43,44,LDLDRDLDRDLDRDLDRDLDRD,1","43,46,DRDLDRDLDRDLDRDLDRDLDRDLDRDLD,1","33,31,DDRDRDLDRDLD,2","26,23,LD,5","26,24,DLD,2","26,26,DLD,2","24,26,DLDRDRDLDRDLDRDLDRDL,2","26,28,DRDLDRDLDRDLDRDLDLD,2","50,49,LD,1","28,28,RDLD,2","30,29,DLDRD,2","28,31,DRDLD,2","50,50,RDLD,1","31,32,DRDRD,2","30,33,DLDLDRDLLD,2","31,34,DRDRD,2","30,35,DRD,2","32,37,D,2","30,37,D,2","39,39,LDRDLDRDLDLULDLULDLULDLULDL,2","54,53,LULLDLD,1","40,40,D,2","48,50,DRD,1","45,47,RDLDRD,1","45,50,DRDLD,1","47,48,DDDDRD,1","49,53,DLD,1","57,59,RDLD,1","58,61,DLD,1","58,63,DLD,1","56,63,DLD,1","56,65,DL,1","58,65,DLDLLL,1","37,39,L,2","52,57,UURDDRUUULLLDLLD,1","37,42,L,2","37,40,DLULUL,2","41,41,DLDDLD,2","40,45,DLDRD,1","52,65,RURDD,1","34,40,DRDLL,2","23,29,DLUL,2","21,30,DRRD,2","45,55,URUR,1","47,54,DLDLD,1","50,56,RDLD,1","37,45,RDL,1","52,66,RDL,1","54,61,UUULLLDLDRD,1","31,40,RURDD,2","49,57,DLDRD,1","22,26,DDL,5","48,57,ULDLDLDRDLDLDLDRDLDRDL,1","47,58,DDRD,1","31,38,DLDL,2","30,42,RURD,2","30,41,LDL,2","29,43,LDL,2","38,47,LDRDLD,1","39,48,DRD,1","28,38,RDLDL,2","27,39,LDL,2","28,41,LDDL,2","25,39,LDLDRDLDRDLDRDLDRDLDRDL,2","23,33,DL,2","21,32,RDLDD,2","39,50,LDRDRDLDRDRDRDLDRDLDRDLDRDLD,1","42,64,DLD,1","42,66,DL,1","52,60,URDDLDLLULD,1","34,45,RD,2","22,35,RDL,2","21,36,D,2","9,10,DRD,6","36,45,DDLDRDLDRDRDRDLDRDRDRDLD,2","40,58,DLDRD,1","10,13,RDLD,6","9,13,ULD,6","6,26,RDRRULURULURULURULURULURULURUL,6","10,17,URURDRDLDRDLDRDLDRDLD,6","11,17,DLDRDLDRDLDRDLDRDLDRRURDRURD,6","14,19,DRDL,6","16,23,UL,6","16,25,ULULU,6","17,24,DD,6","18,26,DLLU,6","33,45,LD,2","7,14,DDLDRDLDRDLDRDLDRDL,6","7,25,LLULDLULURURDRUULURU,6","52,64,LDD,1","34,47,UL,2","24,37,DL,2","23,37,LDL,2","23,39,LD,2","51,67,LUULD,1","32,48,URDDD,7","51,63,LLLULULD,1","45,62,DRDLDRD,1","34,48,D,1","31,45,DLULD,2","50,64,LLLDRD,1","25,41,RDLDD,2","26,44,DLDRD,2","25,47,D,2","16,28,LD,5","14,28,DLULD,5","16,29,DLD,5","31,47,DLULD,2","14,30,LD,5","14,31,D,5","11,28,DLULD,5","12,30,LD,5","12,31,DRD,5","27,45,RDLDRDLD,2","26,48,DLD,2","37,55,DRDL,1","22,41,DLULD,2","21,39,DLULDLULDLULDLULDLULDLDRDLDRDL,2","36,52,DDL,1","35,53,ULULDLULDLULDLUL,7","34,53,LDRD,7","37,58,RDL,1","35,55,RDLDRDLDRDLDRDLD,7","10,30,DLUL,5","8,28,DL,5","7,28,LDL,5","6,27,LUL,6","5,28,LDL,5","4,27,LUL,6","3,28,LDD,5","2,25,LD,6","2,27,L,6","11,32,L,5","22,43,D,2","21,43,D,2","32,53,DL,7","31,53,LDL,7","29,53,LDLULDLULDDRDLDRDRURD,7","27,52,L,7","32,56,UR,7","40,67,ULDLULDLULDL,1","39,64,RD,1","37,64,RDR,1","36,65,R,1","12,33,LDRDLLULDLULDLULDLUL,5","10,33,LUL,5","8,33,LUL,5","6,33,LUL,5","8,31,L,5","4,33,L,5","7,30,LDL,5","5,30,LDL,5","2,31,D,5","2,33,DD,5","3,35,D,5","2,36,DRDLDRDLDRDLD,5","34,56,LD,7","34,57,DLD,7","19,41,LDRD,2","20,43,DLDRDLDRDLDRDLDRDLDRDLDRDLD,2","34,59,DL,7","22,45,LDRD,2","21,47,DRD,2","21,49,D,2","22,50,DLD,2","31,55,D,7","17,41,D,2","18,43,LD,2","18,44,DLD,2","18,46,DLD,2","18,48,DLD,2","18,50,DL,2","16,41,D,2","15,41,DLULD,2","32,57,LD,7","32,58,DL,7","12,41,DD,2","29,56,UR,7","30,56,DLDRDLDRDLDRDLDRDLDRDL,7","16,43,LD,2","16,44,DLDRDLDRDLDRDLDRDLDRDLDRDLD,2","26,55,DRURD,7","34,61,LD,7","28,57,DDL,7","34,62,DLDRDLDLULD,7","16,38,UULLLLLLLD,2","15,38,ULDLULDLULDLDLDLDRDLDLULD,2","9,40,DD,2","28,49,RRRRDLLLLLLDLLLD,2","22,52,DLD,2","23,53,D,2","22,54,D,2","21,55,DRD,2","14,43,LDRDLDRDLDRDLDRDLDRDLDRDLDRD,2","12,44,DL,2","23,55,D,2","23,57,D,1","24,58,DRD,7","26,59,D,7","4,36,D,5","28,60,LDRDLDRDLDRDL,7","28,67,LL,1","12,46,DL,2","11,46,LUL,2","18,53,UL,2","17,53,D,2","18,54,DLD,2","18,56,D,2","17,57,D,2","16,58,DL,2","7,44,RURD,2","7,39,URUULLLDRDLLD,5","5,39,RDLLD,5","4,42,D,2","3,43,DLD,2","26,66,L,1","25,67,L,1","26,65,UL,7","25,65,LDLDLULDLULDLULDLULDL,1","26,61,DL,7","26,63,LL,7","25,61,L,7","24,64,L,1","23,65,LULDLULDLULDLULDLDLDL,1","12,48,LD,2","12,49,DL,2","23,59,DL,1","20,60,RURUL,1","21,57,LDLLDLDL,2","8,45,LDRDLDRDLDRDLDRDLDRDLDRDLD,2","9,46,D,2","6,44,LD,2","6,45,DL,2","4,44,D,2","10,47,D,2","9,48,D,2","3,45,D,2","4,46,DL,2","10,49,DLDRDLDRDLDRDLDRDLDRDLDRDLDRD,2","2,46,DD,2","8,58,DL,2","12,51,LD,2","5,47,RD,2","5,48,LD,2","6,49,LD,2","6,50,DL,2","3,48,D,2","2,49,D,2","12,52,DLD,2","11,55,D,2","4,50,LD,2","4,51,DL,2","2,51,DD,2","12,54,DDDRDRDLDRRDRDLLULDLULDD,2","5,62,URULURULURULURULURUL,2","4,53,LD,2","4,54,DL,2","2,54,DD,2","11,67,L,1","24,62,LDLLLLLLLLLLDLDLDLUL,7","4,56,LD,2","4,57,DL,2","8,60,LD,2","8,61,DLLDLDRDLDRDLLUL,2","2,57,DD,2","4,59,LDRDLDRDLDRDL,2","8,63,LD,2","7,65,D,2","9,64,LDD,2","22,15,L,3","5,18,U,6","46,18,D,0","15,25,LUL,6","13,25,L,6","32,25,L,2","46,27,L,0","60,27,L,8","16,32,DLDRDLLL,2","38,34,DRDL,2","48,38,R,1","6,41,L,2","52,51,R,1","12,60,LURUL,2","2,60,DDDDDD,2","31,60,RDLDRDLDR,7","38,62,LDRRRULULUL,1","23,61,LLLLL,1","22,62,LLLLL,1","9,66,DLL,2","33,67,L,1","49,67,LLLLLL,1"]},"46":{"sig":"5k8hcz","w":61,"h":61,"left":40,"pal":["#2D3440","#F25663","#FCD43C","#E63946","#C8C4BE","#B8B4AE","#3A7BD5","#2359A8","#F2BE22"],"s":["1,13,LURUR,0","4,12,LDLU,0","0,14,RDRURD,0","4,13,DRUR,0","3,16,DRURD,1","3,11,RRDRURD,0","6,14,DRRULURURURDR,0","9,13,RDLD,0","3,18,RDLD,1","11,11,RDRURDR,0","5,18,DRUR,1","11,13,RDLD,0","15,11,RDRURDRURDRURDRURDRURDR,0","5,22,LURUL,1","3,21,DDRD,1","3,24,DRDLDR,1","6,17,URDR,1","8,16,RDRURD,1","27,11,RDD,0","7,19,RURDR,1","10,18,RDRUR,1","13,13,DRURDRURDRURDRURDRURDRURDR,0","7,22,LURUL,1","12,15,RRRRRRR,0","26,13,RDRD,0","6,25,LURUL,1","12,16,DRURDR,1","8,20,DRUR,2","15,16,RDR,1","17,16,RDR,1","19,16,RDRD,1","10,21,DLLD,2","7,23,DDD,1","5,26,RDLD,1","13,19,RURDR,1","16,18,RDRURDR,1","11,20,DRURDR,2","14,20,RDR,2","16,20,RDR,2","18,20,RDR,2","20,20,RUR,1","8,24,DRUR,2","9,23,RR,2","14,23,ULDLUL,2","3,28,RDLD,1","4,30,DLDRD,1","3,33,DRDLDR,1","7,28,L,1","5,29,DRUR,1","8,26,RDLDRDLDRRURDRURDRUR,2","7,30,DRDLD,1","5,31,RDLD,1","6,33,DLDRD,1","5,36,DRRUR,1","10,25,DRUUR,2","23,17,LULURRRRRR,0","22,18,RDRURD,1","15,22,RDLDLDR,2","10,27,DRURDR,2","13,24,DLDRDR,2","14,26,RDRUR,2","14,28,RRDR,2","9,31,DRD,1","19,30,ULDLDLULDLLLLL,2","19,22,LDLU,2","23,16,RDR,1","22,20,RDLLDRD,1","20,22,DLDRD,2","25,16,RDD,1","26,19,DLLD,1","21,23,DR,1","10,34,LUL,1","16,24,DRURDRDLDLDRRUR,2","3,40,URULUR,1","7,35,URDR,1","10,35,DLDLDLDRDLDRDLDRDLDLULDL,3","5,41,RULURUL,1","4,40,DLD,3","13,32,LLD,1","26,22,LUR,3","24,23,ULD,1","9,38,DRURDR,3","10,37,RUR,3","11,35,R,3","11,34,RURDR,3","17,32,LDLULD,3","6,42,DLULDLD,3","3,45,DRD,3","20,28,D,2","32,2,RUR,4","32,3,RDLDR,4","36,2,ULDLD,4","35,0,RRRDLD,4","39,1,DLDLDRD,4","40,2,DLDRD,4","36,3,LDLDRDLDRDLDRRURDRURD,4","33,8,ULUR,4","41,3,DDD,4","36,4,DRDLDR,4","39,5,DLDR,4","48,3,DLULDLULDLULD,5","49,4,DLDRD,5","50,5,DDD,5","45,6,RURD,5","44,6,UR,5","40,6,DD,4","49,8,DRDLD,5","43,5,LDRDLD,5","48,9,ULUR,5","41,7,DDLDRDRURDRURD,5","42,12,RDRUR,5","45,2,L,5","48,10,DD,5","44,7,DDRUURD,5","46,9,RDLDRD,5","46,12,D,5","13,35,RDLD,3","12,37,DRDR,3","21,25,RRUR,1","15,34,RD,3","15,35,DRD,3","24,25,DLDR,3","21,27,UR,3","22,27,DLDR,3","9,40,RDLDRD,3","11,40,RDLDRR,3","26,25,LUR,3","20,30,RDLDRD,3","17,34,URURUL,2","25,23,R,3","14,38,URD,3","45,16,RULUR,0","44,14,LLDLDRDLDRDLDRDLDRDLD,0","43,16,UR,0","43,18,URU,0","47,13,DRDLD,5","49,15,DLDRDLDRDLDRDLDRDLD,0","46,20,URULUR,0","45,17,DLD,0","47,20,DLD,0","45,19,DLDRD,0","47,22,DLDRD,0","43,19,DDD,0","44,22,DRDLD,0","43,23,DLD,0","18,34,DLDRD,3","17,37,DLD,3","15,39,DLD,3","25,27,UR,3","22,30,DR,3","23,28,RDLDRDDLLDRDLDRDLDRDLDR,3","25,28,DRD,6","10,45,ULDL,0","25,30,DRDLDR,6","24,33,DDD,3","15,42,URURURURURULURULUR,3","21,34,DDDDLD,3","6,46,LD,3","19,39,DLD,3","21,39,DLDLD,3","4,48,RDRURDR,3","17,41,DLDRR,3","9,47,LULDL,0","9,46,RDRURD,0","8,48,RDRURD,0","6,52,ULUR,0","5,52,DRDLDRDRDRDRDRURDRDR,0","12,56,LDRDRD,0","7,55,URDRUR,0","14,60,UR,0","12,54,LDLDDLUL,0","12,55,RUR,0","9,53,LULD,0","14,58,RULLUR,0","14,55,RDRDRURDRUR,0","16,58,DRUR,0","9,52,RDRURDRURDRDRDRURDRUR,0","7,51,UR,0","8,51,RURDR,0","11,50,RDRURDRDRDRURDRURDRUULUR,0","26,27,DRD,6","11,43,DR,0","12,43,RDR,0","14,46,LULL,0","29,27,LULD,6","29,26,RDRURDRURDRURDRURDRURDRDLDRD,6","28,28,D,6","27,30,RDLD,6","14,47,LDLD,0","13,49,RURUR,0","16,46,LUL,0","14,42,DRDRDR,3","16,49,LD,0","17,48,L,0","29,28,RDLD,6","25,34,DRUR,6","27,33,RURUR,6","16,50,DRURDRUULUR,0","31,28,RDLD,6","33,28,DRURD,6","21,41,RUR,3","48,26,LDRD,6","49,25,DDR,0","50,26,RD,6","42,30,UURUURDRUURDDDRDRD,6","50,28,LD,6","53,26,LDR,7","54,27,DRDLD,7","55,30,DLD,7","55,32,DLDRD,7","53,29,ULD,7","53,30,DLULD,7","52,33,UR,7","53,33,D,7","54,35,LDRD,7","55,36,DD,7","30,32,DLDLD,6","27,35,DLD,6","25,36,DDRD,6","24,37,DDDD,3","25,39,DRD,6","23,41,DRDLD,3","25,41,DRD,6","25,43,DRD,6","24,44,DLDR,3","51,28,DLDLD,7","50,31,DRD,7","20,42,RRD,3","47,30,LULDLDRDLDLULDLULD,6","20,46,LLLDR,3","31,31,D,6","49,32,DRDLD,7","52,34,LDLD,7","52,35,DLDRDLDRDLDRDLDRDLDRD,7","32,30,RDLD,6","30,34,RURD,6","53,37,D,7","19,43,RRDRD,3","34,30,RDLDLD,6","48,31,D,7","27,37,D,6","46,31,RDLD,6","45,33,DLDRD,7","29,35,RDLLDRDLDLDRDLDRDLDRD,6","27,45,DLDR,6","46,35,URUR,7","48,34,DLDLD,7","36,28,RDLD,6","20,44,LDRRDRD,3","53,39,DDDD,7","38,28,RD,6","38,29,DLD,6","36,31,DLDLD,6","33,34,DRDLDRDLDRDLD,6","31,35,RD,6","31,36,DRDLD,6","30,37,DDLD,6","32,39,DLD,6","30,40,DLDRD,6","32,41,DLD,6","29,43,D,6","25,45,DDLDLLLLDR,6","50,37,D,7","54,38,DDRD,7","54,41,DRD,8","54,43,DRDLD,8","53,44,DD,7","56,42,DRD,8","56,44,DRD,8","58,45,DRD,8","48,37,UR,7","49,37,DLD,7","47,37,DLD,7","47,39,DRDLD,7","50,41,ULUR,7","49,41,DRD,7","48,42,DRD,7","50,44,D,7","56,48,UULD,8","37,32,D,6","36,33,DLD,6","58,47,LDRR,8","45,28,LDLDDLLLLLDRD,6","38,33,DLD,6","36,35,DLD,6","36,37,DLD,6","45,37,D,7","37,39,URULURURURDRURR,6","44,36,D,7","43,37,ULUR,7","51,46,LDDDDRUUURDRURD,7","44,38,LDRD,7","45,39,DRD,7","41,36,DRDLD,7","42,39,DRD,7","45,43,LDDDLDDDDRUUURUUURDDDDLDDRURUUUUURD,7","54,49,DLULD,0","53,51,LDR,0","53,53,LDR,0","54,52,URD,0","51,54,ULD,0","54,53,RDLD,0","51,55,RDLDR,0","50,55,DLULD,0","53,55,D,0","50,57,LDR,0","49,60,URRUR,0","47,56,DRD,0","47,58,LULD,0","48,60,LUR,0","42,54,URDRURDRURURDRDLLDLLDR,0","39,37,UR,6","40,37,DLD,7","38,39,DRD,7","44,56,LDRD,0","40,39,D,7","41,40,D,7","40,41,D,7","42,41,DLD,7","42,56,URR,0","36,41,UR,7","35,40,DDLD,6","36,42,RURD,7","39,42,DRD,7","47,43,LULULDLDLDLDRDLDRDLLULD,7","51,52,ULDLULULDLDLULDLULDLDD,0","35,43,RDLDRDRURD,7","30,44,RD,6","29,45,RD,6","31,46,DLD,0","34,44,D,7","32,43,DD,6","28,47,URD,7","32,46,D,0","33,42,DDD,6","40,50,LULUULLLULLD,0","31,48,RD,0","30,49,RD,0","29,48,LDRDRDLDLULDDRDLDRD,0","29,58,UUURD,0","31,56,URD,0","32,57,D,0","36,59,RULULD,0","29,53,DRURDRURDRURDRURDRURD,0","40,54,UUUR,0","38,58,UULURRD,0","43,8,DL,5","4,15,R,0","41,26,RD,6","39,30,R,6","13,40,D,3","38,43,LDRR,7","43,44,D,7","40,45,LDR,7","49,46,LDRDLDRD,0","19,47,R,0","60,48,U,8","34,47,DRRRDLLLLDRRRRRD,0","42,49,D,0","27,50,R,0","37,51,LLLLLLDRRRRRR,0","38,52,R,0","36,55,LLLDRRR,0","40,55,R,0","54,56,DLD,0","35,59,LDR,0","44,59,RR,0","30,58,URDDRDRUUURD,0"]},"47":{"sig":"13bplsw","w":79,"h":73,"left":57,"pal":["#4CC2B2","#2B9E8F","#F07427","#2359A8","#3A7BD5","#F4C430","#1B756A"],"s":["3,42,RDRDRUR,0","1,38,RURRDLDRDLDR,0","9,46,LULU,1","10,44,DRDL,1","9,45,ULURURDR,1","11,44,RURDRURD,1","6,42,LURU,0","4,36,RURDRURDRURDRURDRURDRURULURU,0","12,46,URDR,1","14,45,RDRURDRU,1","8,42,LURULUR,0","0,40,URDRU,0","6,34,RU,0","5,40,URULURRDR,0","8,37,RDRURDRUR,0","9,41,UURDRUR,0","10,41,RDRUURUR,1","16,44,URDRURU,1","13,42,URDRUR,1","16,42,RUR,1","14,40,RURDRUR,1","18,40,RDRDRURDR,1","35,72,URRUL,2","35,70,LDLU,2","33,69,URDR,2","36,69,RULLULURU,2","33,67,UURUL,2","32,66,ULULU,3","32,64,ULULU,3","29,63,UULURU,3","28,59,LURULU,4","37,65,DDLU,2","34,63,LULULU,2","30,60,URU,3","19,5,DRDLDR,0","36,65,ULU,2","19,9,R,0","22,6,L,0","22,7,LDR,0","21,9,RDL,5","19,10,RDR,0","23,7,R,0","30,58,LURU,3","24,8,LDR,5","20,12,LU,5","18,12,DDDDR,0","20,13,L,5","22,13,LU,5","22,11,DR,5","35,59,LDLULD,3","24,11,LU,5","24,10,RUR,5","40,69,ULDLU,3","38,67,RULURULU,3","36,61,LDLUL,3","35,60,RURDRUR,3","28,56,RURUL,4","28,55,LURULURU,4","5,20,RDRUR,0","7,19,RRDRUR,0","10,23,RULURU,0","27,51,URU,4","8,22,RUL,0","7,22,LDRDR,0","19,15,UR,5","40,61,DLDRDDDD,3","7,25,RDR,0","12,21,URDRURDRURDRURDRURDRUR,0","12,22,DRUR,0","12,19,RRUR,0","15,19,RURDR,0","35,55,LDLLDRDL,3","25,12,URURDR,5","24,13,U,5","18,18,URDR,0","19,19,RRURDRUR,0","25,8,RRDRDRDRURDRURDRURDRDLDR,0","23,13,DR,5","32,9,RUUR,0","9,25,RDR,5","20,15,DR,5","22,15,LUR,5","8,23,RDRRDR,0","12,24,RDR,5","41,69,URDR,2","19,46,UURURD,1","41,67,URDRDRD,2","42,70,LDRRURDRU,2","45,69,UULULU,2","27,13,RULLDLD,5","20,45,DRURDR,1","36,62,DRURURUR,3","34,58,URURUR,3","35,58,RURURUR,3","39,57,LDL,3","14,24,URURDRUR,5","42,59,DLULUL,3","43,57,LDLULUL,3","23,16,LDLL,0","23,15,RDR,5","25,15,RUR,5","31,57,UURULULUR,3","29,53,UURULURULURULURURDR,4","23,17,RRR,5","26,16,RUR,5","33,55,URULLUR,4","8,28,LUR,5","9,27,R,5","9,29,RUL,5","7,30,URDR,5","8,31,R,5","42,65,LURRURDDR,2","11,27,DR,5","12,27,UR,5","13,27,DR,5","41,63,RULUR,3","22,44,UR,1","19,22,RDLDR,0","18,25,LURU,0","16,37,LDLU,0","16,38,RURDRDR,1","16,36,RRURDRURDRURDRURDRURDRURDRUR,1","20,40,RUR,1","19,37,RDRUR,1","22,40,RDRURDR,1","22,38,RDRURDR,1","17,35,URULUR,0","26,40,RDRUR,1","23,37,RRRDR,1","27,37,RDRURDRUURURDRUULURULUR,1","23,45,URDRURD,1","27,39,RRR,1","14,26,DR,5","12,29,L,5","26,43,LULD,1","26,42,RDRURUR,1","14,29,L,5","30,40,RURDRUR,1","32,49,LDRDL,4","22,31,LLLLLLLLLLUR,0","16,25,ULDDR,0","21,22,RDLDRDLDRDLDRDLDR,0","25,18,RDR,0","37,53,LDLU,4","37,54,RURDR,3","40,55,RDRURDRU,3","43,62,RULUR,3","25,19,LDR,0","34,52,RUR,4","27,17,DRUURUR,0","29,12,RDLDRR,0","23,21,DRURDRUR,0","26,20,RRURDR,0","35,7,UR,5","35,5,UR,5","36,5,RUR,5","38,2,LDR,5","36,7,RUR,5","38,5,RDR,5","33,16,LURULULU,0","31,19,LULURURU,0","33,51,RULUR,4","38,1,R,0","40,2,L,5","32,12,RDRDR,0","39,4,UR,5","31,48,RULURRUR,4","40,4,DR,5","45,64,UURDRURULU,2","38,7,R,5","49,61,DDLDLDLU,3","50,61,ULURU,3","48,60,ULU,3","51,59,UULURULU,3","34,9,URDR,0","36,10,RDR,5","36,8,RDR,5","38,8,RDR,5","38,10,RDR,5","40,10,R,5","51,54,ULURULU,3","45,61,RULU,3","23,23,RDLDR,0","46,59,ULU,3","42,4,LUU,5","33,48,URDR,4","33,17,LDLU,0","35,47,URDRURDR,4","41,54,RRRULLLLULURRDRURDRURDRURULURULU,3","25,23,DRURUR,0","28,21,RDRUR,0","40,7,DR,5","37,12,DRURDRUR,0","41,9,R,5","23,26,RDLDR,0","51,50,ULU,3","36,14,RRRRRURUR,0","25,25,DRURURUR,0","34,16,UR,0","33,18,RURDRUR,4","30,42,DRURURDR,1","32,43,DRUR,4","32,19,RDLDR,4","35,16,RUR,4","37,16,RURDRUR,4","35,45,RULUR,4","23,30,UR,0","46,57,RULLURULURRURU,3","48,58,RU,3","48,57,URU,3","26,27,LD,0","30,23,R,0","34,19,DRURDRURDRURDRURDRURDRUR,4","37,18,RURDR,4","40,17,RDRUR,4","43,18,RU,4","41,16,R,4","29,24,R,0","48,55,LURURUUU,3","48,50,URULU,3","47,47,URULU,3","27,26,RUR,0","44,8,URDDRDR,0","43,9,RDRDR,5","19,34,UURDDRRULURRURURURURURDRURDRUR,1","24,34,LURURURUR,1","27,29,RDRUR,1","29,26,RURDR,1","41,11,RURDRDR,5","35,42,RULUR,4","37,45,RULUR,4","34,21,RDLDR,4","26,34,LURURURDRURURURURDR,1","31,22,RRDLDR,0","32,25,RDRUURDRURDRURDRURDRURDR,4","36,21,RDLDR,4","32,38,URDR,1","43,13,R,0","46,12,RURUR,1","49,9,R,1","37,42,URDRDRUR,4","45,13,RDLDR,1","39,44,DRURUR,4","35,39,RULUR,4","35,49,DRUURRDLDDDRUURUURDDRUURDDRUURDDRUUULLLLLURURURUULURULURULUR,4","38,21,DDRUR,4","39,21,RRDRURDR,4","40,23,RRRR,4","45,16,LULUR,1","49,12,LDDLU,1","35,26,R,4","35,36,URDR,4","45,17,RURUR,1","28,34,LURRDRURDRUULURURR,1","45,18,RRURUR,4","39,41,RRULLLLUURDRURDRUULURURDRUULUR,4","51,9,URR,1","37,26,RDLDR,4","52,9,RD,5","50,10,RRDR,1","35,34,RULUR,4","51,12,LUR,5","36,27,LDRDRRR,4","36,30,LU,4","35,31,RRUR,4","55,8,DLU,5","54,7,RRURDRURDDLDRD,1","54,10,RD,5","54,11,DRD,5","52,12,RD,5","54,13,DRD,5","44,44,UR,4","51,14,LLURRRD,5","44,42,URDR,4","53,14,DRD,5","46,45,DLLLURRURUR,3","40,26,LDDRURUR,4","37,37,RURURURULURUR,4","42,32,R,4","48,18,RUR,1","47,20,UR,1","57,8,LDD,1","57,9,DRD,5","59,11,DLD,5","60,12,DDDDLD,1","60,17,DLDRD,1","59,13,DLD,5","56,11,RD,5","56,12,DRD,5","56,14,DRD,5","39,32,DDLLUURURUR,4","40,29,RURURUR,4","41,30,RR,4","53,16,D,5","44,21,RDR,4","45,23,R,2","44,40,RR,4","49,21,LURURU,1","48,22,LULU,4","44,39,URDRURDR,1","44,37,RULUR,1","49,40,LDLU,1","49,15,RDRURD,1","47,23,R,2","50,20,DRDRURDR,1","47,42,RRURUR,4","52,17,LDRDLDRRURDDRURDR,5","48,44,URDRUR,3","50,42,RURDRURD,6","51,44,DLDRR,6","63,44,LULDLULDLULDLULDLULDLD,6","53,45,DRURDR,6","56,45,RDRURDR,6","60,45,RDRUR,6","63,46,RURDRURDRURDRURURULURULU,6","46,37,URDR,1","48,38,RDRURDR,1","52,40,RUR,6","54,40,RUR,6","45,25,UR,2","46,25,RUR,2","45,26,R,2","47,26,RDLDR,1","48,25,RUR,2","50,22,LDR,2","44,34,RULUR,1","46,35,URDRDRDRURDRDRURUR,1","54,38,RRUR,6","46,33,R,1","49,26,DRUR,1","50,25,RUR,2","51,23,RR,2","75,42,URULULURURDRD,6","46,27,LDRDR,1","49,35,R,1","45,31,LURULUU,4","46,32,RULURR,1","48,29,RUR,1","53,24,RR,2","54,23,RURDRUR,1","63,39,DLULDLULDLULDLDLDR,6","58,16,DDDLDRDR,5","48,34,URDR,1","52,25,RDLDLDRDLDRDLDRDLDR,1","51,35,RDRUR,1","54,25,R,1","56,24,R,1","58,42,LURRDRURDRURDRURDRU,6","59,22,RURUR,1","53,27,DRUR,1","54,26,RRURDR,1","53,29,RDLDR,1","62,18,LD,1","62,19,RURDR,1","63,43,RDRURDRURDRU,6","69,41,DRDD,6","70,38,DLDRD,6","55,33,LULDD,1","54,34,RDR,1","58,23,RDLDR,1","61,22,DLDR,1","56,27,RDLDR,1","55,28,DDRDLDR,1","63,20,R,1","65,22,LULDLU,1","58,32,LDLD,1","59,26,RUR,1","59,38,LURULURURDRURDRUR,6","56,36,RUURUR,1","60,38,URDRURDRDRURDRU,6","60,36,RRRR,6","64,37,RUR,6","66,37,RUR,6","64,35,RURDRUR,6","58,27,RDLDR,1","68,35,RDR,6","66,20,URDRUR,1","57,30,DRUR,1","63,24,LURRRRU,1","61,27,LDR,1","69,20,DRU,1","60,31,LDRDR,6","73,35,LDLULULUR,6","61,30,LUR,1","62,25,RR,1","64,24,RDR,5","62,28,DR,5","66,24,RDR,5","63,26,R,5","61,26,RDR,1","63,28,RUR,5","65,26,RDR,5","67,26,RDR,5","61,32,URURDR,1","65,28,R,5","64,29,DR,5","65,29,RDR,5","67,28,DR,5","68,28,RDR,5","65,31,R,5","71,30,UUULULURU,5","68,24,R,5","64,33,LLURRR,6","65,33,RUR,5","67,31,R,5","68,30,R,5","43,7,U,5","55,16,RDR,5","54,17,R,5","53,18,RRRR,1","55,19,R,1","70,19,R,1","19,29,RULLLURRRULUR,0","17,26,R,0","14,30,RRULURU,5","42,29,RU,4","17,30,URDRR,0","48,31,DRRULURU,1","67,33,RURURU,5","15,32,LLL,5","8,34,URDRRRRRU,0","10,33,RRR,5","72,34,LU,6","37,35,R,4","74,36,D,6","69,38,LURRR,6","71,39,U,6","64,40,RRRRU,6","77,40,RU,6","34,41,U,4","68,41,LDR,6","24,46,RRRRULURRU,1","50,47,LUU,3","28,48,U,4","44,59,LURU,3","43,5,LDLDRDR,5","72,20,LDRDLDLULDLLURULLLU,1","10,32,RULUR,5","73,44,URULURULLURULURU,6"]},"48":{"sig":"180lch4","w":77,"h":77,"left":50,"pal":["#F0DEC2","#DEC59E","#3A7BD5","#C2A378","#E63946","#2359A8","#6E4422","#946138"],"s":["42,12,DRDRDLD,0","44,16,RDRDRD,1","48,19,DRDL,1","42,14,DDDRRDRDRD,0","43,18,LDRDLDRD,1","45,23,ULURULU,1","42,22,DRDLDRD,1","47,20,DLDRDLDRDLDRDLDRDLDRDLDR,1","42,26,DRDL,1","48,26,URULURUL,1","44,26,URULU,1","44,29,RULURU,1","50,22,DRDRDRD,1","50,24,DRDRDRD,1","42,29,RDLDRDL,1","54,26,DDRDRD,1","48,27,DRUURDRDRDRRDRDRDLLULULD,1","50,28,DRDLDRD,1","45,32,ULUR,1","57,30,DRD,1","48,29,RDLD,1","43,35,ULUR,2","42,35,DRDL,2","49,31,D,1","44,32,DDRURDR,1","44,35,RDLDRR,2","46,35,DRURUR,2","42,38,RDLD,1","47,33,RR,2","44,38,DRURDRUR,1","43,40,RDLD,1","47,37,RURURUR,2","42,41,DDRDLD,1","43,45,RURDRUR,1","45,43,LURURUL,1","50,32,DR,1","49,37,RURURURDRURDRURDRURDRURD,2","59,32,DRRRDDDLD,1","60,36,D,2","47,45,RURDR,1","57,37,URDRU,2","49,38,R,1","61,41,LURULUR,3","63,37,LDDRURDD,3","65,40,DRDRD,3","68,43,DRD,3","64,41,LULDDRD,3","67,44,D,3","64,42,RDRD,3","64,43,DRD,3","52,37,URD,2","59,41,ULURU,3","56,40,URUR,1","57,40,DRDRD,3","56,36,DLULD,2","56,38,LDLULD,1","63,45,ULULULD,3","62,45,LULD,3","51,37,DRDLD,2","50,39,LDRDRD,1","55,40,DRDRDRD,1","52,40,DRURD,1","59,44,DLLULD,3","56,43,LDDLULD,3","49,41,LDDRURDRD,1","52,43,URRR,3","52,44,D,3","34,8,DDLD,0","34,11,DLD,0","30,25,ULURULURULURULURULURURURDR,0","28,17,DLDRDLDRDLDRDLDRDLDRDLDLU,0","34,13,DDLD,0","26,20,DLDRDL,0","34,16,DLD,0","34,18,DLD,0","24,23,DLDLDRDL,0","21,27,DLDRDLD,0","34,20,DLD,0","19,30,DLDRRRURURD,0","31,15,RDLDRD,0","31,18,DRDLDRDLDRDLD,0","34,22,DLD,0","34,24,DLDRDLD,1","34,28,DLDRDLD,1","29,26,U,0","26,27,ULD,0","26,25,ULDLD,0","24,27,DRDLDRD,0","28,29,RURD,1","30,31,DRURD,1","32,25,DDDDLDLLD,0","33,34,RULLLDRDL,4","30,33,DLUL,4","29,32,LUULD,1","28,34,LULDLUL,4","30,35,LDRDL,4","28,35,DLUL,4","33,37,LULD,4","24,34,DRDRDLLULDLULULDLD,4","33,36,URDD,4","22,35,RUL,4","21,34,L,4","27,32,LLLLDLLLLDLULD,1","16,33,DDRD,4","15,35,DDLD,0","13,38,DRDLLD,0","19,35,LDD,4","16,36,D,4","11,41,D,0","13,41,RD,1","25,39,URRRRRRRRR,1","25,41,URURRRRRRRRDD,1","12,42,RDLDRDLL,1","33,40,LLLLDLLLDLDRDLD,1","14,43,DRD,1","26,45,RURD,1","24,38,DLULD,1","24,40,DLULD,1","32,45,ULULDLULULD,1","15,43,URD,1","32,43,RD,1","16,44,DRURD,1","24,42,DLULD,1","19,44,ULULD,1","29,42,RURDRURDRDDD,1","19,45,RURD,1","22,44,DRURD,1","10,43,RDLDL,0","76,73,LUL,5","74,71,RULUL,5","74,73,LUL,5","73,70,DLULDLU,5","72,73,LUL,5","74,76,URUL,5","70,73,LULDL,5","73,74,DLULDL,5","70,74,LDL,5","68,74,LDLULDL,5","72,69,LLLDLUL,5","66,72,RURR,5","65,71,RUR,5","66,73,LUL,5","66,69,LDLDLDL,5","61,73,RDRURD,5","64,69,LDL,5","62,71,LDL,5","62,69,LDL,5","60,71,LDLUL,5","60,69,LDLUL,5","57,70,LDLULDLULDLULDLULDLULDLULDL,5","43,70,LDLDLUL,5","73,76,LLL,5","61,74,LULDLUL,5","42,74,URUL,5","69,76,LLLLLLUL,5","62,76,LUL,5","60,76,LULDL,5","39,72,LULD,5","57,72,LDLULD,5","41,73,LDRD,5","44,72,RDLDLD,5","42,75,DLL,5","40,75,LDLULDL,5","36,75,LDL,5","56,69,LLLL,5","45,75,URURUL,5","39,73,DLULDLU,5","53,66,LDRDL,6","56,75,URD,5","33,74,RURD,5","34,75,LDLULDLULDLULDLULDLULDL,5","51,69,LLL,5","51,68,LURUL,6","33,73,LDLUL,5","30,74,LULDL,5","53,72,DLULD,5","35,70,LLDDRURDRU,5","27,73,URUL,5","55,66,LDRDL,6","55,74,DLULD,5","48,72,RDLDLD,5","50,72,DDLD,5","47,69,LLLLL,5","22,75,LDLULDL,5","18,75,URUL,5","47,68,RURD,6","47,67,URRURULURULURULURULURUL,6","26,74,LURUL,5","57,66,LDRDL,6","56,76,LLLLUULD,5","46,68,ULDL,6","43,68,L,6","40,69,DRUU,6","58,68,URDRURDRURDRURURULURULURULUR,6","67,64,UURULUR,6","69,60,ULURRULURULURUR,6","71,56,URU,6","72,53,RUL,6","71,52,LLDL,6","68,52,LDL,6","66,52,LDLUL,6","67,54,R,6","48,65,LLDL,6","66,54,L,6","68,57,UULDLUL,6","67,57,DLULULULDLULDLULDLUL,6","64,54,LUL,6","62,54,LULDL,6","62,52,LLLDLDL,6","58,52,LDL,6","56,52,LDLUL,6","53,53,LUL,6","55,55,RDRDRRRRRRRDRDRR,6","56,54,LL,6","38,69,DRU,5","62,59,LDDDDDDDRUUUUUURDDDDDDRUUUUUUULULLLLLLLULULUL,6","53,54,LDL,6","26,71,LURUL,5","44,67,LURURUL,6","42,67,ULDLDL,6","51,53,DLDL,6","24,74,LURUL,5","50,53,ULDL,6","49,54,LDL,6","48,52,LDDLULDLULDLULDLDRDL,6","22,71,RURD,5","46,52,LLL,6","42,52,LLDLDLU,6","39,55,DL,6","38,55,LULDLU,7","22,70,LDL,5","43,65,ULDLUL,6","19,72,RRRDDLULD,5","35,52,RDRURRURUL,6","35,53,LULDLULDLULDLULDLULDLULDLUL,7","39,67,LDLUL,6","36,68,LUL,6","46,55,LDRDL,6","48,56,LDRDL,6","21,53,LULDL,7","18,52,LDLUL,7","37,56,DRDL,6","36,56,LDLUL,7","36,57,DLDRDL,6","34,55,ULDLUL,7","40,65,DLUL,6","38,66,LUL,6","36,66,LULDL,6","34,58,LUL,7","32,56,LULUL,7","34,68,LULULDL,6","30,56,LUL,7","28,54,LDL,7","26,54,LDLUL,7","34,59,DL,6","33,59,LULULDLULULDLULDLUL,7","23,55,LULDL,7","20,54,LDL,7","18,54,LDL,7","16,54,LULULDL,7","12,52,LDLULD,7","32,68,LLLUURURUL,6","14,54,LDRDLD,7","15,55,DRD,7","15,59,RULUL,7","12,54,LD,7","12,55,DLDRDRD,7","14,58,DDLDRDLDRDLDRDLDRDL,7","36,70,RULLLLLLLLLULLLLDLLL,5","17,56,D,7","12,59,DLUUL,7","18,56,RDLDLD,7","10,57,ULDLU,7","15,60,DRURD,7","10,59,DLUL,7","9,58,LLULD,7","7,59,DRDRD,7","46,64,URDRUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLD,6","10,54,DLUL,7","8,55,LDLULD,7","4,53,RDLD,7","7,52,RDLDLUULLLD,7","12,61,DLULDD,7","9,63,DRD,7","15,64,DRURD,7","12,63,LDRD,7","11,65,DRD,7","15,66,DRURD,7","17,75,DLULDL,5","17,73,DLL,5","19,71,LDLLDL,5","14,73,DL,2","15,72,LURUL,2","18,70,RRULLLDLULL,2","13,73,ULDL,2","11,70,RDLD,2","13,71,UULLL,2","7,71,LLLLDRRRRRDRURD,2","8,71,RURD,2","12,74,LDRDL,2","9,69,LDLULDLULDLULDLDRDLD,2","10,74,DL,2","9,74,LDL,2","10,76,LLLLULDLUL,2","3,74,RRRRULLLLLD,2","36,51,URDRU,6","36,49,RULUR,6","38,49,URDRU,6","38,47,RU,6","40,47,UULURULURULURULURULURULURULU,6","40,32,ULURULURULURULURULURULURU,6","38,46,LURU,6","36,46,UURURUUUUUUUUUULLUURDRU,6","39,19,U,6","40,18,ULU,6","40,16,ULU,6","40,14,ULURU,6","39,11,U,6","38,30,ULDLU,6","38,28,LURU,6","36,28,UURU,6","38,25,ULU,6","38,23,ULU,6","38,21,ULU,6","38,19,ULU,6","38,17,ULU,6","36,25,UUUUUUUUUUURULURULURULUR,6","38,15,UUUU,6","38,10,URU,6","37,6,LDR,6","38,8,URU,6","38,6,ULU,6","36,5,UURU,6","36,2,URUR,6","38,1,DRU,6","39,5,ULUR,6","40,10,URULU,6","41,7,RDRUR,4","40,6,RULU,4","40,3,URDR,4","39,0,RDRRDRDRURDR,6","42,4,L,4","42,6,URUR,4","43,6,RUR,4","45,4,RDR,4","45,6,DRUR,4","47,4,URDR,4","32,11,D,0","31,26,L,0","30,27,RD,1","22,28,RDL,0","52,33,RRRRRR,2","37,42,UULURULURULURUL,6","21,37,L,4","28,37,L,4","16,38,L,0","18,40,LLURRRRRULLLL,1","48,39,DLDDLDR,1","19,42,RRULLLLLLU,1","21,40,LL,1","28,40,L,1","21,43,L,1","53,43,R,3","31,45,LL,1","48,59,LLULLULLURRULL,6","30,59,LLULLLLLULULL,7","51,56,RRDRDRDRRRRRD,6","30,60,LLLULLLLLULUL,7","48,61,ULLLULLULLULL,6","60,61,LULLLLLULULUL,6","30,61,LLLLULLLLLULUL,7","47,61,LLLULLULLUL,6","51,58,DRDRDRRRRRDRR,6","25,61,LLLLLULUL,7","31,59,D,7","37,59,RRDRRDRR,6","40,61,LLUL,6","18,61,R,7","32,61,RRRRR,6","51,60,DRDRRRRRDRRRDL,6","28,63,LLLLLLLLLLLL,7","42,63,LLLLLLLLLLLLL,6","43,63,RR,6","26,64,LLLLLLLL,7","27,64,RRDLLLDRRDLLL,6","39,64,LLLLLLL,6","58,66,RRULLULLLLLLL,6","25,65,LLLLLLL,7","33,65,L,6","51,65,RRRRRR,6","24,66,LLLLLL,7","23,67,LLLLL,7","22,68,LLLLLLL,7","32,72,LLLURRRULLLLL,5","17,71,L,2","3,76,LUL,2","51,76,LLLLLLLL,5","36,43,UU,6","51,62,DRRRRR,6","48,5,DRURURDRUR,4"]},"49":{"sig":"1gzx61u","w":78,"h":60,"left":57,"pal":["#84807D","#5F5B58","#8E9AA8","#222129","#A8B3BF","#F5EFE2","#A8A4A0"],"s":["62,5,DLULD,0","61,7,RDLDLUL,0","60,7,LULDLULD,0","63,7,DRDLD,0","61,4,LLDLULDL,0","59,3,LULDLDLDL,0","62,9,DLDRDLDL,0","55,3,LDLDLUL,0","63,11,DRURD,0","56,1,DLULDLDL,0","53,1,LULDLULDLDRDLDRDL,0","53,7,URDRU,0","65,13,RDLDRD,1","59,9,LULLLLDL,0","53,8,LDL,0","63,14,DRUULLDLLLDL,0","52,2,LDLDD,0","51,5,DRDLDLUUL,0","59,10,RDD,0","65,16,LDLUL,2","57,9,LLD,3","65,17,RDLDRD,2","67,20,DLD,2","67,22,DLDR,2","68,24,DLDRDL,2","58,12,RU,3","59,13,LDL,3","60,18,RULURUL,2","62,17,DRDLDRDLDRDLDRDLDRDLDRRURDR,2","57,11,RU,3","57,10,LDL,3","57,12,DL,3","56,12,LDL,3","53,12,RUU,3","47,2,ULLDRDRD,0","47,5,DRD,4","49,7,DLDLULD,4","47,7,LULDLUL,4","58,16,RDL,2","46,4,DLUUL,4","57,15,LUL,3","50,9,LDL,4","53,11,ULDDDDRDRDLDRDLDRDLD,3","61,19,LDRDLDRD,2","59,18,DLULD,2","50,10,DLDRD,4","57,17,ULDLD,0","56,18,DLD,0","51,10,DDDDL,0","44,5,ULDLDL,4","43,3,ULDLUL,4","42,4,LDLDLUL,4","40,1,LDL,4","59,20,LDRDLD,2","58,26,RULURUR,2","67,28,RD,2","69,28,DDLLULL,2","61,24,LDRDLD,2","52,15,DLULDLULDLULDLULDLUL,4","47,10,LDRRDL,4","40,3,DLULDLD,4","56,20,RDD,0","49,13,DL,4","48,13,LDLULDL,4","46,12,LULDDLDL,4","45,8,LDRDLLDDLDLDLULDLDRDLDRDLDRDLD,4","40,9,RDRURUU,4","42,11,LDL,4","66,31,LUR,5","67,31,RDL,5","68,34,URUU,2","74,31,LDLULDLD,2","73,33,LDRDL,2","72,38,RULUR,2","73,39,LDRDL,2","71,33,DLDRDL,2","71,40,DLULDL,2","74,40,UURULURUL,2","71,39,ULDLUL,2","66,45,RURD,2","71,37,LLULDLDL,2","75,32,LDRDL,2","71,44,URUL,2","66,43,RURD,2","67,41,LDLDLULD,2","62,42,URULURUL,2","66,44,LDL,2","76,37,UURULU,2","66,46,LL,2","61,38,URUL,2","64,44,L,2","68,35,RU,5","68,39,DLULDLDLUURULULURULUL,2","62,35,LUL,2","64,34,RDDDRURULURUL,5","66,32,LDL,5","64,32,UL,5","42,7,DLULDL,4","39,7,LULDL,4","64,29,DL,5","63,29,LDL,5","52,17,LDRDLD,4","63,32,DL,5","35,3,RURD,4","61,33,L,2","61,31,RD,5","61,32,LUL,5","50,17,DLULD,4","56,21,DLD,1","57,25,ULUR,1","59,27,LDL,5","57,27,ULULUL,5","33,4,URDRDRU,4","36,6,LDLUL,4","34,5,LLDL,4","39,9,LULDLULD,4","50,19,DLULD,4","55,21,LDDLDLD,0","53,22,L,0","47,17,LDRDLDRD,4","38,11,RURD,4","38,10,LDLUL,4","39,12,LDLULDLUULULDLULDLULDLUURU,4","61,27,DDL,2","60,28,LDL,5","55,26,LULDLD,1","60,30,LL,5","58,31,LUL,5","45,17,DLULDLULD,4","42,16,LULDDDDRDLDLDLDRDLDRDL,4","57,29,L,5","48,21,RDLD,4","52,20,DLLDRDLLD,4","47,22,D,4","46,21,D,4","51,24,LDLDRD,4","51,25,DDDRDLD,1","56,28,ULDLULDDRDRDLLULDLLULDL,5","33,7,L,4","50,28,DL,1","37,14,DLULD,4","48,24,DLULULD,4","42,19,RDLD,4","41,21,DLDRD,4","40,24,DRDLDLD,4","43,21,DLD,4","45,19,LDRDLD,4","48,26,LD,4","32,13,URDRU,4","37,16,DLUL,4","48,27,RDLDL,4","48,30,LDLD,4","47,28,LDDLDL,4","34,8,DLULDLLURULU,4","29,12,RDRU,4","44,23,LDLD,4","44,24,DLD,4","42,26,DLDLD,4","28,8,LDLULDL,6","34,14,DLULD,4","31,5,LLDLUL,4","29,7,LLUL,4","26,7,LUL,6","36,20,RULUR,4","34,16,LDRDLD,4","46,25,LDLDLD,4","42,28,DLDL,4","35,17,DDLD,4","35,20,DRDLDRDLDRD,4","26,5,LLLD,6","37,21,DDDDDDRD,4","46,26,DLDLDLDLDLDRDLD,4","29,13,LULDD,4","32,16,DLULDLUL,4","24,7,DLULU,6","43,31,DRD,4","31,15,ULDL,4","29,14,LDLDLD,4","50,32,DLULD,1","47,32,DLDRD,1","20,6,LDRRD,6","22,8,DRDRDLD,6","32,18,LDRD,4","33,20,DRD,4","18,6,LDRD,6","16,7,LDRDLDRDLDRDLDRDLDRDLD,6","14,7,DLD,6","17,8,DRD,6","14,9,DLD,6","12,8,DLDRD,6","11,19,RUUUUUUULULULDLD,6","8,13,LULD,6","14,11,DLDRDLDRDLDRDLDRDLDLULDL,6","5,13,DLDRD,6","4,16,LDLDRD,6","2,19,LDRDLD,6","17,10,DRDLDRD,6","4,17,DRURURD,6","17,14,DRDLD,6","6,18,RDLD,6","6,14,DRURD,6","9,14,URUL,6","4,19,RDLDRD,6","3,20,DDRDRD,6","2,22,DRD,6","4,24,DRDLD,6","8,16,DRDLD,6","0,22,DRDRD,6","3,25,DLD,6","1,26,ULU,6","0,26,DRDRDLD,6","3,27,D,6","11,16,UULDLDRDRDLDLDLLD,6","6,21,DRDLDRD,6","6,25,D,6","19,10,URUL,6","21,9,DRDLDRD,6","19,12,URU,6","20,12,DRD,6","19,13,DRDLD,6","8,23,URUL,6","27,10,LLD,0","27,11,LDLD,4","48,34,RDLDLDL,1","46,38,LDL,1","26,13,DLD,0","31,20,DRDRDRDLDRDRDRDRDRD,4","39,29,DDRDLD,4","40,33,DLL,4","27,18,URDRDRU,4","46,35,DLDL,1","44,38,LDLULD,1","30,20,DLULULD,4","8,24,D,6","45,35,ULDL,1","44,36,LDLUL,1","41,37,LUL,1","25,16,D,0","10,22,DLD,6","31,22,LDRRDLDRDRDRDRDRDRDRDLD,4","26,18,DD,4","22,14,DLD,0","20,16,DLDRD,0","24,14,UU,6","23,13,DDRDLD,6","22,16,DLD,0","24,20,URULU,0","25,20,DRDLD,0","14,21,RURD,0","28,21,LDRRD,4","9,25,DLDRD,0","43,33,DLDLLL,4","32,27,DRDRDRD,4","9,30,ULULULL,6","36,31,DLDRD,4","7,29,DRD,0","6,28,LDRDLD,0","12,25,ULDLU,0","12,27,ULDLU,0","20,21,ULULUL,0","30,24,D,4","23,18,LD,0","21,19,DRDLDLD,0","23,19,DD,0","24,21,DLLD,0","21,23,DLDRDLDRDLDRDLDRDLD,0","28,23,LDRD,4","26,23,DLDRD,0","29,24,DD,4","27,25,DDLDRDLDRDLDRDLDRDLDRDLDRDLDRD,0","4,28,DDLD,6","4,31,DLD,0","3,34,DRUURURURDRDLDRDLDRDLD,0","6,33,DL,0","12,22,LDRRURD,6","7,39,RURURD,0","16,18,DRD,6","18,20,DRDLDRDLDRDLDRDLDRDLDRDLD,0","17,21,DLD,0","17,23,DLDRD,0","31,26,LDRD,4","15,22,DD,0","14,24,LDRRD,0","16,26,DRDLD,0","17,29,DLDRDLDRDRDLDRDLDLULDLULD,0","45,50,URULURULURULURULURUL,1","19,33,DRDLDRDLDLDLDRDLDRDLD,0","46,50,DLDRDL,1","45,54,RDL,1","46,56,LDLDL,1","43,57,LDLUL,1","42,56,RURD,1","43,53,RD,1","42,59,LLULUL,1","41,53,RURURD,1","43,54,LDL,1","39,59,LUL,1","41,56,LULDL,1","38,54,RURDR,1","38,55,LDLUL,1","37,57,L,1","35,57,UL,1","34,55,URUL,1","43,48,RDLDR,1","33,30,D,4","32,29,LDRD,4","11,29,UL,0","41,52,L,1","10,29,DRD,0","39,37,LULDLDRDLDLULDLD,1","12,28,D,0","41,50,RD,1","44,47,LURUL,1","39,50,RDR,1","24,23,LDRD,0","22,24,DRD,0","22,26,DRDLD,0","30,28,DD,4","11,33,ULULDDRDL,0","41,49,R,1","39,52,UL,1","37,52,RDLLDR,1","29,27,D,4","28,26,DDDRD,4","28,30,DRDLD,0","13,30,LDRDLD,0","42,48,ULDL,1","40,49,LUL,1","25,26,LD,0","25,27,DLD,0","25,29,DLD,0","23,29,DLDRDLDLDRDLDRDLDLDLDRD,0","25,31,DLD,0","25,33,DLD,0","25,35,DLD,0","25,37,DLDRD,0","23,33,DDDDD,0","22,38,DRDRD,0","31,31,LDRDLD,4","29,33,DLDRD,0","28,36,DRDLD,0","37,44,RURUURDRURDRURDDDLULDLULDLDRDL,1","9,36,URDRD,0","37,49,RD,1","40,47,LL,1","15,27,DLULDDRRDLDRDLDLDLD,0","35,52,RUURD,1","44,40,LLLLUULLDRDLLDLDRDLDLULDLULD,1","37,34,DLDLULULDLULDLDRDLDRDLD,4","29,39,D,0","28,40,D,0","21,39,DRD,0","19,41,DRD,0","35,51,L,1","9,39,RDLDRRURD,0","38,46,UL,1","23,41,DRD,0","36,49,L,1","34,50,R,1","34,49,URUL,1","19,43,D,0","21,41,DRDLD,0","23,43,D,0","20,44,D,0","37,48,LURUL,1","14,34,DRURDDLLLLDDLDRRDRURD,0","16,39,DDLD,0","36,45,LDL,1","16,42,DLD,0","8,40,DDRD,0","8,43,DRD,0","8,45,DRDLDRDLDRDLDRDLDRDLDRD,0","11,54,ULD,0","9,58,RUUURD,0","10,52,URDRDRURD,0","12,54,D,0","14,54,LD,0","11,57,DRUURD,0","15,57,ULD,1","13,58,RDLL,1","16,55,ULDL,1","16,56,DRURD,1","35,42,ULDLLULDLDRD,1","30,41,LD,0","29,43,D,1","26,41,LD,0","28,42,D,0","34,45,LLLLLLULUULD,1","25,43,D,0","19,45,LDLDDDDDDDDDRUUUUUUUURURD,0","20,49,ULDDD,1","20,50,D,1","19,57,UUUUURD,1","22,5,LD,6","65,10,L,0","64,18,DDRDLDRDLDRDR,2","64,25,DRRD,2","14,26,L,0","0,29,U,6","2,31,DL,0","34,31,DLL,4","33,33,L,0","11,34,D,0","35,37,LULL,0","34,38,LUL,0","33,39,L,0","13,41,RDLLLLDRRRRDL,0","38,41,D,1","17,45,LLLLLULL,0","10,45,RDRRRRRDLLLLL,0","25,45,LLLL,0","27,45,L,1","41,46,RUL,1","10,46,DDRRRRRRDLLLL,0","12,51,RRRRULLLLLULD,0","16,52,L,0","20,54,D,1","18,58,LLL,1","16,59,L,1","6,38,ULURUL,0","70,42,LDRDLDRDLDLULDL,2"]},"50":{"sig":"101nu79","w":57,"h":78,"left":53,"pal":["#3A7BD5","#5D9CE6","#2D9C4A","#56B856","#2359A8","#D49812","#BA8456","#6E4422","#946138"],"s":["51,16,DLUL,0","50,15,LULUL,0","47,12,LULDL,0","44,11,ULD,1","46,13,LDRDLD,0","46,17,URRULU,0","50,18,RDL,0","52,18,DRDLD,0","47,18,URDRU,0","50,23,URULUR,0","43,12,LUL,1","52,22,DLDRD,0","54,24,ULURUL,0","53,24,DRDLD,0","41,12,LUL,1","42,10,ULDL,1","39,10,LDLULDL,1","44,13,LDRD,0","43,15,LULDL,0","45,17,DRD,0","42,13,LLDLD,1","55,23,DDDDLD,0","56,27,DLD,0","49,19,DLULD,0","39,9,RUL,1","45,19,LUL,0","38,8,DLUL,1","56,29,DLDRDL,0","49,21,DLULDL,2","46,20,DLULDL,2","36,9,LDLDLULDLULDLULDLULDLULDLU,1","44,16,DLULD,0","39,13,ULD,1","37,7,LLDLDL,1","32,8,RUR,1","32,9,LULDL,1","37,12,DLUL,1","50,24,LUL,2","53,28,DRD,0","32,7,LLLDLDLULDLULDLULDLDRDLDRD,1","18,10,RDRUU,1","21,13,LUL,1","19,13,LUL,1","18,11,LLDLD,1","13,15,URU,1","16,13,RDLD,1","41,16,DLUL,0","12,17,LURU,1","11,18,LDLDRD,1","9,21,LDRD,1","15,14,DLDLD,1","14,17,DLD,1","12,18,DLDRD,1","51,25,DRDDD,0","11,21,DLD,1","8,23,LDRD,1","15,20,LURURD,1","7,25,DRDLD,1","7,29,LUU,1","28,7,LLL,1","38,14,LD,1","13,25,ULURUL,3","17,15,RURD,1","50,27,ULUR,2","51,27,DLDRDLDRDLDRDLDLULDLULD,2","11,23,DDRDLD,3","15,16,DRURD,1","22,15,ULDLU,1","9,26,URUL,1","10,26,DLDLD,1","38,15,DLDLULDLULDLULDLULD,1","45,22,LDRD,2","18,16,RDLD,1","17,18,D,1","43,19,DLDLULD,0","23,12,RDLD,1","54,31,D,0","19,18,DLDLDRDLDRDLDRDLDRDLD,3","52,30,RDDD,0","52,31,DDD,2","26,14,URDRURRRRRRULLLLLLLLLD,1","16,20,DLD,3","16,22,DLDRD,3","35,13,DRDLLULDLULDLULDLDLULD,1","22,16,LLD,1","10,28,DLDL,1","7,30,LDRDL,1","55,35,LURUL,0","53,34,DLLD,0","56,34,U,0","56,35,DLDL,4","54,36,LDL,0","13,20,DRDDDD,1","15,25,DRDLD,3","16,28,DLDRD,3","43,22,DLULD,2","39,18,UL,0","20,18,DRURD,3","24,15,URD,1","38,18,LDRD,2","39,21,UURRRULL,0","44,24,LD,2","8,33,URUL,1","21,17,RRD,3","47,28,LUUULLDLDRD,2","19,22,URUL,3","13,28,URUL,3","12,27,DLDRDLDRDLDRDLDRRURD,3","10,30,DDD,1","9,33,DRDLD,1","47,23,LDRDRDLDRRDLDRDLDRDLDLULDLD,2","40,22,LDRD,2","7,33,LD,1","42,24,LD,2","42,25,DLD,2","42,27,DRDRD,2","23,15,DRDDRDLDRDLDRDLDRDLDRD,1","25,16,DRD,1","23,19,DLLD,3","7,34,RDLD,1","8,36,DLDRDL,1","6,35,D,1","35,20,URDR,2","38,21,LD,2","38,22,DLD,2","10,39,LDLL,1","20,22,RDLD,3","19,23,DDRD,3","19,26,DRDLD,3","18,29,DLDRD,3","45,26,DDDRRDDLULDLD,2","55,38,DLULDLDRDRDLDLUULDLULDLDRD,4","16,33,ULDLLURULURUL,3","17,32,D,3","53,44,LDL,4","40,25,D,2","39,24,LDRDLDRRDRDRDRDLDRDRDLDRDLD,2","45,35,DRDLD,2","22,21,RDLDRDLDRDLD,3","44,37,DLDRD,2","21,24,DDDDRDLD,3","20,29,DLD,3","36,21,D,2","27,17,RDLD,1","35,21,DDRD,2","36,18,LLD,3","33,18,LD,1","33,19,DLD,1","34,20,DLD,0","34,22,DLDRD,0","35,24,DRD,2","31,18,DLULD,1","37,25,DDLD,2","28,19,D,1","9,37,DRUURD,1","39,28,LDRD,2","40,29,DRDLD,2","41,32,DRDLDRDLDRDLDRDRDLD,2","31,20,DLULD,1","37,28,DLD,2","47,36,RDLDDRURUURDRDLDLDLDLULD,2","26,19,DDDRD,1","27,20,DRDRD,1","26,23,DRD,3","26,25,D,3","14,36,LLD,3","32,22,DLD,0","32,24,DRD,0","35,26,DD,2","34,26,DLDRD,0","35,29,DDRD,2","39,31,DLULDD,2","40,33,LDRD,2","38,33,DLDRD,2","39,35,DRDLD,2","40,38,D,2","10,40,DLDL,0","51,44,ULD,4","16,34,LD,3","24,27,LD,3","18,33,DLD,2","19,32,D,2","16,35,DLD,2","31,22,LDDLDRD,1","31,25,DRDLDRDRDRDLDRDLDRDLDRDLD,0","24,28,RD,2","14,37,LD,0","11,38,RDRDLD,1","10,42,DLDRD,0","11,39,DDDRD,0","11,43,DRD,0","11,45,DRDR,0","22,30,DLD,2","14,38,RDLDRD,0","47,42,LLULD,0","43,42,D,0","23,31,URUL,2","26,27,DRURD,2","20,31,DDRD,3","18,35,DLD,2","19,34,RD,2","19,35,DRDLD,2","18,37,D,2","47,43,LDRD,4","12,48,RDR,0","48,44,DRD,4","50,45,DRDLD,4","22,32,D,2","24,32,U,2","23,32,DRDLD,2","22,34,DLDRD,2","21,37,DLDRD,2","26,29,RDLD,2","25,30,DD,2","32,30,D,0","30,29,ULUR,0","31,29,DLD,0","31,31,DRDLD,0","32,34,DLDRD,0","49,47,D,4","49,49,LDLDLULDLULDLULDLDRDLDRR,4","39,50,RURURDRURDRURDRURULUR,4","16,37,DD,2","14,41,LDRDLDRDLDRDRURDRURD,0","14,48,RD,0","37,36,DRD,0","29,29,LDRDLLDRDLDRDLDRDLDRDLD,0","14,50,RDRD,0","46,52,LLD,4","39,39,LD,0","15,42,DRURDRURD,0","25,33,D,2","36,35,ULDD,0","36,36,DLDLD,0","26,32,DDDLD,2","24,35,DLD,2","26,36,DLLDRDRDLDLULDLDRDLDRDLD,0","37,38,LDLD,0","37,39,DLDLD,0","44,45,LDDRURDRUULULLLULUUULLDLDRDLDRDLDRDLD,4","37,41,D,0","30,32,LDRD,0","29,34,DRDLD,0","19,39,LDDRURDRD,2","20,42,D,0","21,43,D,0","15,44,DRURDRURD,0","20,44,DRD,0","43,52,LDRD,4","37,43,DLD,0","37,45,DLD,0","37,47,DLD,0","33,39,LULULDLDRDLDRDLDRRURD,0","28,40,DLD,0","26,41,DLD,0","28,42,DLD,0","26,43,DLD,0","24,42,DDD,0","16,48,RD,0","16,49,DRD,0","17,52,RDRD,0","34,40,D,0","33,40,LDRD,0","36,42,DLD,0","19,46,RD,0","19,47,DLDRDLDRDRDRD,0","40,55,LULD,4","21,47,RDLLDRDLDRDRDRURD,0","35,45,D,2","38,56,LUL,4","36,56,LULDLULDLDL,4","34,42,DDDLULDLULDLULDLDRDLDRDLDRDLD,0","26,45,DDLDRDLDRD,2","29,46,D,2","30,46,RDLDLDRDLD,2","22,54,D,0","23,54,D,0","41,44,LDDRURDDLLDLDLDLDDRURDDLLDLLLLLLLLLLLLLDRDRURDRURD,0","10,12,RU,5","10,11,URU,5","12,10,DRU,5","14,10,URU,5","10,13,DLDL,5","9,12,DLD,5","8,16,LU,5","24,1,LDLDLULDLDLULDLDLLDRDLDLDL,5","19,7,LULUR,5","19,5,DRUR,5","28,1,LDLULDLDLDDLULL,5","24,5,UR,5","28,0,RDDLDLDLUL,5","7,14,U,5","12,6,RDLDL,5","6,12,DDLD,5","6,15,DLD,5","4,15,DD,5","3,17,DRD,5","3,19,LD,5","3,21,RUL,5","6,20,ULD,5","5,21,DL,5","5,23,LD,5","8,12,L,5","2,21,LD,5","3,22,LD,5","3,23,DLD,5","1,23,DD,5","0,25,DRD,5","4,26,UL,5","0,27,DRD,5","0,30,U,5","3,27,UL,5","2,27,DRD,5","2,29,D,5","3,30,DLD,5","3,32,DL,5","1,30,D,5","0,31,DRD,5","0,33,DRD,5","0,35,DRD,5","3,35,UL,5","2,35,DRD,5","2,37,DRD,5","4,36,DD,5","4,39,DRDLDRDRDLDRD,5","7,45,DD,5","8,47,D,5","9,48,DRD,5","3,40,D,5","4,43,D,5","0,37,DRDRDLDR,5","2,42,RDLDR,5","8,49,D,5","9,50,DRD,5","11,51,D,5","12,52,DL,5","5,46,DRD,5","7,48,DL,5","3,46,URDD,5","7,51,RDR,5","11,54,D,5","11,56,RD,5","17,55,LLULLLDRD,5","14,58,UL,5","18,56,LLLDDR,5","15,59,RR,5","17,60,R,5","19,60,DR,5","20,60,RD,5","18,57,LDR,5","8,10,DRU,5","18,59,R,5","20,59,R,5","22,61,DR,5","23,61,RD,5","22,60,R,5","22,59,R,5","20,58,LURRDRRRDRD,5","25,61,DRURDRURDDL,5","27,59,LD,5","27,60,R,5","27,63,DRRDR,5","27,66,UR,6","27,67,RURDRURURDRURDRDLDR,6","34,69,LULUR,6","31,67,DL,6","35,69,DL,7","33,70,DR,7","35,71,R,7","28,69,URDRRR,6","36,68,DR,7","36,70,RDR,7","25,74,RDRURDRURDRURDRURDRURULUR,7","37,68,R,7","36,75,DL,7","37,72,DR,7","34,76,LDRRRRURDRURDRURDRURDRURDRUR,7","33,72,RD,7","38,72,R,7","20,76,ULURURDRURDRURURDRURDRURDRURDR,7","32,71,UL,7","38,70,UR,7","37,74,DR,7","39,74,L,7","39,75,R,7","39,73,R,7","40,74,R,7","30,71,R,7","31,76,RDL,7","41,75,R,7","24,72,L,7","21,75,RD,7","21,76,DL,7","39,68,R,7","30,70,L,7","29,71,L,7","28,70,L,7","40,70,LD,7","40,69,R,7","40,72,UR,7","42,70,L,7","27,71,L,7","24,68,LDDRURURRDLDLDL,7","41,68,R,7","42,69,R,7","22,72,LURULURULLDLULDLULDLDRDLDRDLD,7","15,68,LD,8","13,68,DL,8","43,68,RDRURDRURDR,7","11,69,D,8","10,70,D,8","42,72,LD,7","42,71,R,7","44,70,L,7","42,73,DR,7","43,75,R,7","44,72,LDRRRR,7","44,71,RURDRURDRURURDRDLDRDLD,7","50,71,D,7","19,76,DL,7","17,71,URRRDDLULD,7","17,75,RD,7","24,76,URDRRRRRDLLLLL,7","23,75,D,7","19,73,LDLLDL,7","17,76,DLULDLULURULURUL,7","50,73,D,7","47,74,LLDR,7","49,73,ULD,7","47,75,RURD,7","14,71,ULDLDLDRDL,7","28,4,RU,5","16,8,RULU,5","10,8,DL,5","6,17,RDLL,5","28,25,DR,2","37,30,R,2","22,38,R,2","17,39,DLDR,0","22,39,D,2","23,39,R,0","31,39,DD,0","45,39,R,2","51,40,L,4","55,40,L,4","40,41,DD,0","44,43,R,0","25,46,LL,0","32,46,RRDLLDRRDLLLD,2","23,47,RDLDRDLLDR,0","35,47,DDDRDLLD,0","4,48,RD,5","6,50,R,5","32,50,RDLLLDRRR,2","24,51,R,2","25,52,DRRRRR,0","28,52,R,2","36,52,LDR,4","14,53,L,5","31,53,R,2","14,55,D,5","31,55,L,0","28,59,RD,5","17,72,D,7","45,72,RR,7","10,73,DD,7","52,74,D,7","11,76,RUL,7","24,77,LL,7","10,53,LDRD,5","49,76,RUR,7"]}};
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
