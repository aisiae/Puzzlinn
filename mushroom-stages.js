/* =========================================================
   버섯 숲 — 스테이지 데이터 (mushroom-stages.js)
   ---------------------------------------------------------
   tools/gen_mushroom.py 로 만든 50개 스테이지입니다. 직접 고치지 말고 생성기를 고쳐 주세요.
   n       : 판 크기 (n×n, 색 구역도 n개)
   regions : 줄마다 칸의 구역 글자 (A, B, C…)
   rocks   : 바위 칸 [줄, 칸, 숫자] · 숫자 = 바위 주변 8칸(대각선 포함)의 버섯 수
   sol     : 정답 (줄마다 버섯이 있는 칸 번호) · 해답은 하나뿐
   level   : 풀 때 필요한 가장 어려운 추리 단계 (1~5) · boss : 10판마다 보스 (상자 보상)
========================================================= */
window.MUSHROOM_DIFFICULTIES = ["쉬움", "보통", "어려움", "전문가", "마스터"];
window.MUSHROOM_STAGES = [
  {"id":1,"diff":0,"boss":false,"n":5,"regions":["AABBB","AABBB","ACCBB","CCDDD","CCEDD"],"rocks":[],"sol":[0,3,1,4,2],"level":1},
  {"id":2,"diff":0,"boss":false,"n":5,"regions":["CABBB","CBBBD","CCDDD","CCDED","CCEED"],"rocks":[],"sol":[1,3,0,4,2],"level":1},
  {"id":3,"diff":0,"boss":false,"n":6,"regions":["BAAAAA","BBBAAA","BDBACC","BDBEEE","DDEEEE","DDDEEF"],"rocks":[],"sol":[2,0,4,1,3,5],"level":2},
  {"id":4,"diff":0,"boss":false,"n":5,"regions":["BCCAA","BBCCD","BBCCD","BDDCD","BEDDD"],"rocks":[],"sol":[3,0,2,4,1],"level":2},
  {"id":5,"diff":0,"boss":false,"n":7,"regions":["DAAAAAA","DDAAAAB","DDFACCB","GDFFFEE","GGFFFEE","GGGFFFE","GGGGFFE"],"rocks":[],"sol":[2,6,4,1,5,3,0],"level":2},
  {"id":6,"diff":0,"boss":false,"n":6,"regions":["FCCAAA","FCAAAB","FCCDDD","FFEEDD","FEEEDD","FFFEED"],"rocks":[],"sol":[3,5,1,4,2,0],"level":2},
  {"id":7,"diff":0,"boss":false,"n":5,"regions":["ABBBB","DBBBC","DDDBC","DDEEE","EEEEE"],"rocks":[],"sol":[0,2,4,1,3],"level":2},
  {"id":8,"diff":0,"boss":false,"n":8,"regions":["EECAAABB","EECCCBBD","EEECDDDD","EEFFDDDG","EEFDDGDG","FFFFDGDG","HFHGGGGG","HHHHGGGG"],"rocks":[],"sol":[4,6,3,5,0,2,7,1],"level":3},
  {"id":9,"diff":0,"boss":false,"n":6,"regions":["DAAABB","DCCCCB","DDCCCC","DDEECC","DDDEEE","FDEEEE"],"rocks":[],"sol":[2,5,3,1,4,0],"level":3},
  {"id":10,"diff":0,"boss":true,"n":7,"regions":["CCCAADD","CAAAABD","CCCCAAD","FFCAAAD","FEEGGDD","FFFGDDG","FGGGGGG"],"rocks":[],"sol":[3,5,1,6,2,0,4],"level":3},
  {"id":11,"diff":1,"boss":false,"n":6,"regions":["AAAAAB","CCAABB","CCAAAB","CCCCFD","CEEEFD","EEFFFF"],"rocks":[],"sol":[2,4,0,5,1,3],"level":3},
  {"id":12,"diff":1,"boss":false,"n":8,"regions":["CBBBBBBA","CCCCBBBB","CCCCBBDD","EECEEDDD","EECEEDDF","EEEEDDFF","GGGEDFFF","HHGGDFFF"],"rocks":[],"sol":[7,4,1,5,3,6,2,0],"level":3},
  {"id":13,"diff":1,"boss":false,"n":5,"regions":["AAABB","AAABB","AACCB","DCCEB","DDDEE"],"rocks":[],"sol":[1,4,2,0,3],"level":3},
  {"id":14,"diff":1,"boss":false,"n":7,"regions":["DAABBBB","DAAABBB","DACABBB","DDGGEEE","GGGEEEF","GGGEFFF","GGGGFFF"],"rocks":[],"sol":[1,5,2,0,4,6,3],"level":3},
  {"id":15,"diff":1,"boss":false,"n":9,"regions":["DBBBBBAAA","DDDBBBCAA","DDDDBBCAA","DDDDDBBAA","GDDFFBAAE","GFFFBBAAA","GGFFFBHHH","GGFFFHHHH","IGGFHHHHH"],"rocks":[],"sol":[7,4,6,2,8,3,1,5,0],"level":3},
  {"id":16,"diff":1,"boss":false,"n":7,"regions":["AAAAAAB","CCAADDB","CCAADDB","EEAADDD","EEEFFFF","EEEEFFF","EEEGFFF"],"rocks":[[4,2,0]],"sol":[2,6,1,4,0,5,3],"level":3},
  {"id":17,"diff":1,"boss":false,"n":6,"regions":["AAAAAB","AACABB","DCCCBB","DDFFBB","DFFFEE","FFFFEE"],"rocks":[[0,4,2],[2,1,2]],"sol":[3,5,2,0,4,1],"level":3},
  {"id":18,"diff":1,"boss":false,"n":8,"regions":["BBDAAAAA","BDDCCCCA","BBDDDDCA","BBDDEECE","FFEEEEEE","FFEGGGEE","FFGGHHHH","GGGHHHHH"],"rocks":[[1,3,0],[7,4,2]],"sol":[7,0,6,2,4,1,3,5],"level":3},
  {"id":19,"diff":1,"boss":false,"n":5,"regions":["AAABB","CCDBB","CCDBB","CCDDE","CCDEE"],"rocks":[[4,0,0],[4,2,1]],"sol":[1,3,0,2,4],"level":3},
  {"id":20,"diff":1,"boss":true,"n":8,"regions":["CAAABBBB","CCACDBBB","CCCCDDDE","CCCCDDEE","CFCEEEEG","FFFEEEEG","FFFHHGGG","FFFHHGGG"],"rocks":[[2,2,0],[4,0,1],[5,7,2]],"sol":[2,5,0,4,6,1,7,3],"level":3},
  {"id":21,"diff":2,"boss":false,"n":7,"regions":["CCCBBAA","CCCBBBB","CCCDDBB","CCDDDDD","FFFEEDD","FFGEDDD","FFGGGGG"],"rocks":[[4,4,2],[6,5,0]],"sol":[6,4,1,5,3,0,2],"level":3},
  {"id":22,"diff":2,"boss":false,"n":9,"regions":["AAAAABBBB","CCACCBBBB","CCCCCCBBB","FCCCCEEDD","FFEEEEEEE","FGEGGHEEE","FGGGGHHEE","FIGGGGHHE","IIIGGGHHH"],"rocks":[[0,1,0],[0,5,2],[3,4,2]],"sol":[4,6,3,8,5,0,2,7,1],"level":3},
  {"id":23,"diff":2,"boss":false,"n":6,"regions":["AABBBB","DDCCBB","DDCCEB","DDDCEE","DFFEEE","DFFFFE"],"rocks":[[2,2,1],[3,3,2],[3,5,1]],"sol":[1,5,3,0,4,2],"level":4},
  {"id":24,"diff":2,"boss":false,"n":8,"regions":["BBBAAAAA","BCCCAADD","BCCCCDDD","BEECDDDD","EEECFFGG","EEHHFFGG","HHHHHGGG","HHHHHHGG"],"rocks":[[1,4,2],[2,0,1],[3,2,2],[5,3,0]],"sol":[4,0,3,6,1,5,7,2],"level":4},
  {"id":25,"diff":2,"boss":false,"n":5,"regions":["AAAAA","BCCAD","BCCDD","CCCDD","CEEDD"],"rocks":[[1,2,2],[4,0,1]],"sol":[3,0,2,4,1],"level":3},
  {"id":26,"diff":2,"boss":false,"n":10,"regions":["AAAACDBBBE","AAAACDBBEE","AFACCDDBEE","FFFDDDDDEE","HFFFDDDDEE","HFFFGDDDEE","HHFFGGGEEE","HHHHHGGEEE","IIHHHGGGGG","IIHHHGGGGJ"],"rocks":[[0,0,1],[2,6,2],[6,7,0],[7,1,1]],"sol":[1,7,4,6,8,2,5,3,0,9],"level":4},
  {"id":27,"diff":2,"boss":false,"n":7,"regions":["AABBBBB","AABBBBC","AAABECC","AADDEEE","AADDEEE","GGDFFEE","GGGFFFE"],"rocks":[[1,2,0],[2,5,2],[4,1,1]],"sol":[0,4,6,2,5,3,1],"level":4},
  {"id":28,"diff":2,"boss":false,"n":6,"regions":["BBBAAC","BBBACC","DDECCC","DDEECC","DDEECF","EEEECF"],"rocks":[[2,0,2],[3,2,1],[4,5,1]],"sol":[3,1,4,0,2,5],"level":4},
  {"id":29,"diff":2,"boss":false,"n":9,"regions":["AAACCBBBB","AAACCBBBB","AAACCCBBB","DACCCCBBB","DGEEECCFF","GGEEIIIFF","GGGGIIIHH","GGGIIIIHH","GGGIIIIHH"],"rocks":[[0,3,0],[2,2,0],[6,4,0],[7,8,1]],"sol":[1,6,4,0,3,8,2,7,5],"level":4},
  {"id":30,"diff":2,"boss":true,"n":8,"regions":["BCCCAAAA","BBCCAAAA","BECCFAHA","EEFFFDHH","EEFFFDHH","EEGFFFHH","GGGFFHHH","GGGFHHHH"],"rocks":[[0,6,1],[2,0,1],[5,2,2]],"sol":[7,0,3,5,1,4,2,6],"level":4},
  {"id":31,"diff":3,"boss":false,"n":8,"regions":["AAABBBBB","AAABBBBB","AEABBDDC","AEEDDDDC","AEEEEFFF","GEEEFFFF","GGEEFFHH","GFFFFHHH"],"rocks":[[1,1,1],[3,3,2],[4,7,1],[7,2,0]],"sol":[1,3,7,4,2,6,0,5],"level":4},
  {"id":32,"diff":3,"boss":false,"n":6,"regions":["AABBBB","ADDBBB","DDDBCC","DDDDEC","DFFEEE","FFFFEE"],"rocks":[[2,2,2],[4,2,2],[5,1,1]],"sol":[0,3,5,1,4,2],"level":4},
  {"id":33,"diff":3,"boss":false,"n":10,"regions":["BBAAACCCCE","BBAAAACCEE","BBDCCCCCEE","DDDCCCCEEE","GDDDCCEEEE","GGDDCFHHEE","GGDIIFHHHH","GGDIIIHHHH","GGIIIHHHJJ","GGGGHHHHJJ"],"rocks":[[0,1,1],[1,2,2],[5,2,0],[6,5,1],[8,7,2]],"sol":[3,1,6,2,9,5,0,7,4,8],"level":5},
  {"id":34,"diff":3,"boss":false,"n":7,"regions":["BBAAACC","BBEEECC","BBEEEEC","DDDEECC","DDDDEEC","GFFGGGC","GGGGGGG"],"rocks":[[2,3,0],[3,2,1],[3,6,1],[6,0,0]],"sol":[3,0,6,1,4,2,5],"level":5},
  {"id":35,"diff":3,"boss":false,"n":9,"regions":["CCCAAAABB","CCCCDDBBB","CCCCDDDBB","EECDDDDDB","ECCDFDDDD","HFFFFFGGI","HHHHFFIGI","HHHHHIIII","HHHHHIIII"],"rocks":[[0,2,0],[1,7,1],[2,3,2],[3,7,0],[4,2,1]],"sol":[5,8,2,4,0,3,7,1,6],"level":5},
  {"id":36,"diff":3,"boss":false,"n":6,"regions":["BCCCAA","BBCCAA","BBCCCD","FBEEED","FEEEDD","FFFFDD"],"rocks":[[1,4,1],[3,0,0],[5,3,1]],"sol":[4,0,2,5,3,1],"level":4},
  {"id":37,"diff":3,"boss":false,"n":8,"regions":["CAAAAAAB","CCCCAABB","DDCCAABB","DDDCAEEB","DFFCCEEE","GFFFHEHH","GGGFHHHH","GGHHHHHH"],"rocks":[[1,3,2],[4,7,1],[5,4,0],[6,6,1]],"sol":[4,7,3,1,6,2,0,5],"level":4},
  {"id":38,"diff":3,"boss":false,"n":10,"regions":["BBBBAAAAAF","BCBAAAAFFF","CCBAAADFFF","CEEEDDDDFF","CEEEEGDFFF","CEEEGGFFFJ","EEEGGGFFJJ","EEEHGJJJJJ","EEHHHJJJII","HHHHJJJJJI"],"rocks":[[1,7,0],[2,2,1],[3,7,1],[4,0,1],[7,7,0]],"sol":[4,2,0,6,1,8,5,3,9,7],"level":5},
  {"id":39,"diff":3,"boss":false,"n":7,"regions":["AAAAACC","DDABACC","DDAAECC","DDAAEEC","DDFAECC","FFFFFCC","FFFFGGC"],"rocks":[[0,2,1],[2,1,1],[4,2,2],[4,6,0]],"sol":[0,3,6,1,4,2,5],"level":5},
  {"id":40,"diff":3,"boss":true,"n":9,"regions":["AACCCBBBB","AACCCBBBB","DCCFFBEBE","DCCFFFEEE","DCCFFEEGG","CCCFFFEGG","IFFFFFEGG","IIIIIHHHG","IIIIIHHHG"],"rocks":[[0,4,0],[2,5,0],[4,2,0],[6,3,1],[6,7,1]],"sol":[1,7,2,0,6,4,8,5,3],"level":5},
  {"id":41,"diff":4,"boss":false,"n":9,"regions":["BBBBAACDD","BBBCCCCDD","BBCCCCCDD","BBCCCCCDD","GGGEEEEFF","GGGGEEEFF","HHGGGEFFF","HHGGGEEFF","HHIIIEEFF"],"rocks":[[0,6,0],[1,8,0],[6,1,2],[7,3,2]],"sol":[4,1,6,8,5,7,2,0,3],"level":5},
  {"id":42,"diff":4,"boss":false,"n":7,"regions":["BBAAAAA","BBACCDD","EEACCCD","EEEDDDD","EEEFDDD","EFFFFDD","EFFFFGG"],"rocks":[[0,5,0],[1,3,2],[4,5,2],[6,3,1]],"sol":[2,0,3,5,1,4,6],"level":5},
  {"id":43,"diff":4,"boss":false,"n":10,"regions":["AAAABBBBBC","AAAABBBCCC","ADDDBFFCCC","ADDDDFFCCC","DDDDDFFFEE","IGDDDFFHHH","IGGGDDFHHH","IGGGDFFHHH","IIIIJJJHHH","IIIIJJJHHH"],"rocks":[[2,1,0],[2,9,1],[3,4,1],[6,6,2],[8,7,2],[9,3,1]],"sol":[0,4,8,3,9,5,1,7,2,6],"level":5},
  {"id":44,"diff":4,"boss":false,"n":8,"regions":["EBAAAAAA","EBDCACAA","EEDCCCCC","EEDDDCFF","EEEDDFFF","EEEDHHFF","EGGGHHFF","EGGGHHFF"],"rocks":[[2,2,2],[2,4,2],[5,5,0],[6,1,1]],"sol":[6,1,5,3,0,7,2,4],"level":5},
  {"id":45,"diff":4,"boss":false,"n":6,"regions":["CBBBAA","CBBBAA","CBBDDD","FFBDDD","FFBDEE","FFFFEE"],"rocks":[[1,4,1],[3,0,1],[3,2,1]],"sol":[4,2,0,3,5,1],"level":4},
  {"id":46,"diff":4,"boss":false,"n":10,"regions":["CCBBBEEAAA","CBBBBEEEAA","CBBBBEEEEE","CBBDDFEEEE","CCDDDFFFFE","CDDDFFFFFE","JJJGGGFFHE","JJJJIIHHHH","JJJIIIHHHH","JJJIIIHHHH"],"rocks":[[0,0,0],[2,9,0],[3,5,0],[6,6,2],[7,0,0],[8,6,2]],"sol":[8,2,0,3,9,6,4,7,5,1],"level":5},
  {"id":47,"diff":4,"boss":false,"n":9,"regions":["DDAABBBBB","DDAABBBBB","DDCCCBBBE","DDDDCEBBE","DDDDCEEEE","GDDFFFEEE","GIIIFFEEE","IIIIFFHHH","IIIIIIIHH"],"rocks":[[0,4,0],[1,5,2],[2,0,1],[2,7,1],[4,1,1],[6,6,2]],"sol":[2,6,4,1,8,5,0,7,3],"level":5},
  {"id":48,"diff":4,"boss":false,"n":7,"regions":["BBBBAAA","BBDCCCC","BBDDCCC","DDDDCEE","DFDEEEE","FFGGEEE","FFGGGGG"],"rocks":[[0,4,0],[2,2,1],[4,4,1],[6,1,1]],"sol":[6,0,4,2,5,1,3],"level":5},
  {"id":49,"diff":4,"boss":false,"n":8,"regions":["AAAAABBB","DDBBBBCB","DDDBBCCC","DDDBBCEE","DDGBFFEE","GDGFFHHE","GGGFFGHE","GGGGGGHH"],"rocks":[[3,7,1],[4,2,0],[4,6,1],[7,2,1],[7,7,1]],"sol":[1,3,5,0,7,4,2,6],"level":5},
  {"id":50,"diff":4,"boss":true,"n":10,"regions":["BBFFFFAAAA","BBFCCDAAAA","BFFCDDAAAE","BFFCDDDEEE","BBFFFDDEEE","BFFFHHEEIG","BFHFHHIIIG","BFHHHHIIIG","JHHHHHIIII","JJJHIIIIII"],"rocks":[[0,2,0],[0,6,1],[1,5,0],[2,7,0],[6,3,2],[8,3,1]],"sol":[7,0,3,5,8,2,9,4,6,1],"level":5}
];
