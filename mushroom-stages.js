/* =========================================================
   버섯 숲 — 스테이지 데이터 (mushroom-stages.js)
   ---------------------------------------------------------
   tools/gen_mushroom.py 로 만든 50개 스테이지입니다. 직접 고치지 말고 생성기를 고쳐 주세요.
   n       : 판 크기 (n×n, 색 구역도 n개)
   regions : 줄마다 칸의 구역 글자 (A, B, C…)
   rocks   : 바위 칸 [줄, 칸] · 바위마다 상하좌우로 맞닿은 버섯이 정확히 1개
   sol     : 정답 (줄마다 버섯이 있는 칸 번호) · 해답은 하나뿐
   level   : 풀 때 필요한 가장 어려운 추리 단계 (1~5) · boss : 10판마다 보스 (상자 보상)
========================================================= */
window.MUSHROOM_DIFFICULTIES = ["쉬움", "보통", "어려움", "전문가", "마스터"];
window.MUSHROOM_STAGES = [
  {"id":1,"diff":0,"boss":false,"n":5,"regions":["AABBB","AABBB","ACCBB","CCDDD","CCEDD"],"rocks":[],"sol":[0,3,1,4,2],"level":1},
  {"id":2,"diff":0,"boss":false,"n":5,"regions":["CABBB","CBBBD","CCDDD","CCDED","CCEED"],"rocks":[],"sol":[1,3,0,4,2],"level":1},
  {"id":3,"diff":0,"boss":false,"n":5,"regions":["AAABB","AACBB","ACCBB","CCDDD","CCEED"],"rocks":[],"sol":[0,3,1,4,2],"level":2},
  {"id":4,"diff":0,"boss":false,"n":5,"regions":["AAAAB","ACCBB","ACCBB","CCCED","EEEED"],"rocks":[],"sol":[0,3,1,4,2],"level":2},
  {"id":5,"diff":0,"boss":false,"n":6,"regions":["BAAAAA","BBBAAA","BDBACC","BDBEEE","DDEEEE","DDDEEF"],"rocks":[],"sol":[2,0,4,1,3,5],"level":2},
  {"id":6,"diff":0,"boss":false,"n":6,"regions":["CCCAAA","CCAAAB","CCCAAA","CCDDAE","FFDEEE","FFFFFF"],"rocks":[],"sol":[3,5,0,2,4,1],"level":2},
  {"id":7,"diff":0,"boss":false,"n":6,"regions":["AABBBB","EECBBB","EECCBB","DEECFB","DEECFF","EEFFFF"],"rocks":[],"sol":[1,5,3,0,2,4],"level":2},
  {"id":8,"diff":0,"boss":false,"n":6,"regions":["CCCAAA","CCBBAA","CCBBDA","CCDDDA","FFEDDA","FFFFDD"],"rocks":[],"sol":[5,3,1,4,2,0],"level":3},
  {"id":9,"diff":0,"boss":false,"n":6,"regions":["BBCCAA","BBCEEA","CCCEED","FFCCED","FFEEED","FFFFFF"],"rocks":[],"sol":[4,0,2,5,3,1],"level":3},
  {"id":10,"diff":0,"boss":true,"n":6,"regions":["BBCCCA","BBBCCC","BDBCEE","BDBFEE","DDFFEE","FFFFFE"],"rocks":[],"sol":[5,0,3,1,4,2],"level":3},
  {"id":11,"diff":1,"boss":false,"n":6,"regions":["BBCCCA","DBCCCC","DDDCEE","DDDCEE","DDFEEE","FFFFFE"],"rocks":[],"sol":[5,1,3,0,4,2],"level":3},
  {"id":12,"diff":1,"boss":false,"n":6,"regions":["AAAAAE","BBBAAE","BBAACE","BBDDCE","BFFDEE","BFFFEE"],"rocks":[],"sol":[3,0,4,2,5,1],"level":3},
  {"id":13,"diff":1,"boss":false,"n":6,"regions":["AABBBB","ABBBCC","ADDBBC","EDDDCC","EDFCCC","EEFFFF"],"rocks":[],"sol":[1,3,5,2,0,4],"level":3},
  {"id":14,"diff":1,"boss":false,"n":7,"regions":["ACCCCBB","DDCBBBB","DCCCCBB","DDFCCCB","DDFEEEB","FFFGGEB","FFFGGEB"],"rocks":[],"sol":[0,6,3,1,5,2,4],"level":3},
  {"id":15,"diff":1,"boss":false,"n":7,"regions":["BBBDACC","BBDDDCC","BBDDCCC","BDDGECC","BBDGEEC","FBGGGEE","GGGGEEE"],"rocks":[],"sol":[4,1,6,2,5,0,3],"level":3},
  {"id":16,"diff":1,"boss":false,"n":7,"regions":["AAAAAAE","BAAAAAE","DDDCCAE","DDDDDEE","DFFFEEG","DFFFEEG","DFFFFFG"],"rocks":[[5,0]],"sol":[3,0,4,2,5,1,6],"level":3},
  {"id":17,"diff":1,"boss":false,"n":7,"regions":["BAAAACC","BBDAACC","BDDDCCG","DDDDEEG","FFFEEGG","FFFFGGG","FFFFFGG"],"rocks":[[0,0],[5,0]],"sol":[3,0,5,2,4,1,6],"level":3},
  {"id":18,"diff":1,"boss":false,"n":7,"regions":["CACCBBB","CCCBBDD","CCCBBDD","CCCEEDD","EEEEEDG","FEEGGGG","FEEGGGG"],"rocks":[[2,6],[6,4]],"sol":[1,4,2,6,3,0,5],"level":3},
  {"id":19,"diff":1,"boss":false,"n":7,"regions":["ECCABBB","ECCABBB","EECDDDD","GEDDDDD","GEEDFFF","GEEFFFF","GGEFFFF"],"rocks":[[1,5],[5,6]],"sol":[3,6,2,4,1,5,0],"level":3},
  {"id":20,"diff":1,"boss":true,"n":7,"regions":["BBCCDDA","BBCCDDD","BBCCDDD","EECCDDD","EEEGDFF","EEGGGFF","EEEGGGF"],"rocks":[[0,0],[1,1],[4,5]],"sol":[6,0,2,4,1,5,3],"level":3},
  {"id":21,"diff":2,"boss":false,"n":7,"regions":["AAAAABB","AAAAABB","DCABBBB","DDDDDFB","EEDDDFF","EEDDGFF","EEEDGGF"],"rocks":[[1,6],[4,6],[6,5]],"sol":[2,5,1,3,0,6,4],"level":3},
  {"id":22,"diff":2,"boss":false,"n":7,"regions":["AAAABBC","AAABBCC","DDBBCCC","DDDBCCC","DGDBCCE","GGFFFFE","GGFFFFE"],"rocks":[[1,1],[2,6],[4,4]],"sol":[1,3,5,2,6,4,0],"level":3},
  {"id":23,"diff":2,"boss":false,"n":7,"regions":["AAAABBB","DACCBEE","DCCCBEE","DCCCBEE","DDCFBEE","DDDFFEE","DDFFFGG"],"rocks":[[0,4],[2,3],[4,5],[6,4]],"sol":[1,4,2,0,6,3,5],"level":4},
  {"id":24,"diff":2,"boss":false,"n":7,"regions":["BBAAACC","BBAAACC","DBBAACC","DBFEEEE","FFFEEEE","FFFFGGG","FFFFGGG"],"rocks":[[1,0],[1,6],[3,6],[6,6]],"sol":[3,1,6,0,4,2,5],"level":4},
  {"id":25,"diff":2,"boss":false,"n":7,"regions":["AABBBCC","AADBBBC","FFDDBBC","FFDDBEC","FFDDEEE","FFFGGEE","FFFGGEE"],"rocks":[[0,2],[1,6],[5,5],[6,2]],"sol":[1,4,6,2,5,0,3],"level":4},
  {"id":26,"diff":2,"boss":false,"n":8,"regions":["BBBCAAAA","BBBCCCDD","BBBCCDDD","EEECCDDF","EEEEEDFF","GGEEEFFF","GGEEEFFF","GGGGGFFH"],"rocks":[[1,2],[2,5],[3,4]],"sol":[4,1,3,5,2,6,0,7],"level":4},
  {"id":27,"diff":2,"boss":false,"n":8,"regions":["DAACBBBB","DDDCBBBB","DDDCCBFF","DDDEEEFF","GEEEEFFF","GGEEFFFH","GHHHHHFH","GHHHHHHH"],"rocks":[[1,3],[1,6],[2,5]],"sol":[2,5,3,1,4,6,0,7],"level":4},
  {"id":28,"diff":2,"boss":false,"n":8,"regions":["BBBBBAAA","BBBCCCDA","BBBCCCDA","BBCCDDDE","GGCCCCDE","GGFFFFFE","GGFFFFFE","GGHHFFFE"],"rocks":[[2,1],[3,7],[4,5],[6,4]],"sol":[6,1,3,5,7,4,0,2],"level":4},
  {"id":29,"diff":2,"boss":false,"n":8,"regions":["BBBBBAAA","BBBBAAAA","BBBBCCAA","EDDDCCCF","EGDDDHFF","EGHHHHFF","EGGHHHHF","EEHHHHHF"],"rocks":[[1,4],[5,0],[6,7],[7,3]],"sol":[6,3,5,2,0,7,1,4],"level":4},
  {"id":30,"diff":2,"boss":true,"n":8,"regions":["BBBBAADD","BBBBAADD","BBBCCDDD","BEBEEDDD","EEEEEDDF","GEEEHDFF","GEHHHHHF","GGHHHHHF"],"rocks":[[1,0],[5,0],[6,5],[6,7]],"sol":[4,1,3,6,2,7,0,5],"level":4},
  {"id":31,"diff":3,"boss":false,"n":8,"regions":["AAAAAAAE","AABBBBEE","CCBBBBEE","CCFFDDEE","CFFFGGEE","CFFFGGHH","FFFGGGHH","FFFGGGHH"],"rocks":[[0,3],[2,1],[3,6],[5,4]],"sol":[1,3,0,5,7,2,4,6],"level":4},
  {"id":32,"diff":3,"boss":false,"n":8,"regions":["FCBBBAAA","FCBBBAAA","FCCBBBAA","FECBEDDD","FEEEEDDD","FFFHHHDG","FFFHHGGG","FHHHHHGG"],"rocks":[[0,4],[2,2],[4,2],[6,5]],"sol":[7,4,1,5,3,0,6,2],"level":4},
  {"id":33,"diff":3,"boss":false,"n":8,"regions":["CAAEBBBB","CCAEBBBB","CCCEBBBD","CCCEEBBD","FCCEEGGD","FCHGGGDD","FFHGGGDD","FHHHHGDD"],"rocks":[[0,3],[1,7],[4,0],[4,3],[4,5]],"sol":[2,6,1,7,4,0,5,3],"level":5},
  {"id":34,"diff":3,"boss":false,"n":8,"regions":["BBBBAAAA","BBBBCCAA","BBBDCCAA","EEBDCCAA","EEGGGCFF","EHHGGGFF","HHHGGGGF","HHHHHHGG"],"rocks":[[0,6],[1,5],[2,1],[3,4],[4,1]],"sol":[7,1,5,3,0,6,4,2],"level":5},
  {"id":35,"diff":3,"boss":false,"n":8,"regions":["CCCAABBB","CCDDABBB","CCDDDDBB","CCDDDEEE","CCDDEEEE","FFFFFEEE","GGGFFEEE","GGFFFHHE"],"rocks":[[0,7],[3,1],[5,3],[6,2],[7,5]],"sol":[4,7,1,3,5,2,0,6],"level":5},
  {"id":36,"diff":3,"boss":false,"n":9,"regions":["DDDABBBBC","DDDABBBBC","DDDBBBBCC","DDDFFFCCC","DDDDFFEEC","FFFFFFEEE","IIIIGGGEH","IIIIIGHHH","IIIIIGHHH"],"rocks":[[2,5],[4,6],[5,0],[7,2]],"sol":[3,5,8,0,7,1,4,6,2],"level":4},
  {"id":37,"diff":3,"boss":false,"n":9,"regions":["CCCCCAABB","CCCCCABBB","CCCCDADBB","CEFFDDDBB","EEFFDDDDB","EEEFFFDDB","EHEFFDDGG","HHHHHDDGG","HHHIIIDGG"],"rocks":[[2,3],[3,4],[4,2],[6,4],[6,8]],"sol":[6,8,2,5,1,4,7,0,3],"level":4},
  {"id":38,"diff":3,"boss":false,"n":9,"regions":["AAAABBBBB","AAAAEBBDD","AACCEDDDD","AAACEDDDD","AFFCEEDDD","AFFCEEGGG","HHFFGGGGG","HHHHHHGGI","HHHHHHGGI"],"rocks":[[0,1],[5,1],[5,7],[6,8],[7,0]],"sol":[0,5,3,6,4,2,7,1,8],"level":5},
  {"id":39,"diff":3,"boss":false,"n":9,"regions":["AAAADDBBB","AAAADDBBB","AAEEDDBBC","FFEEDDBBC","FFEEEDBBB","FHHGGDBBI","FHHGGIIII","HHHGIIIII","HHHHHIIII"],"rocks":[[0,2],[3,6],[4,4],[5,1],[7,3]],"sol":[1,6,8,5,3,0,4,2,7],"level":5},
  {"id":40,"diff":3,"boss":true,"n":9,"regions":["AAADDDBBC","AAAADDBBC","EEEDDDBBC","FEEEDBBBB","FEEHGGBBB","FHHHHGGGG","FFHHHGGGG","IIIHHHGGG","IIIIIHGGG"],"rocks":[[0,2],[1,5],[3,3],[5,2],[6,0]],"sol":[1,6,8,4,2,0,7,5,3],"level":5},
  {"id":41,"diff":4,"boss":false,"n":9,"regions":["AAAABBBBB","AAACCCCBB","EDDDCCCFB","EEDDFFFFF","EEEDDFFFF","GGEDDFFFF","GGEGHHHHH","GGGGHHHHH","GGGGHHHHI"],"rocks":[[1,2],[3,1],[4,2],[6,1],[7,5]],"sol":[2,7,5,3,1,6,0,4,8],"level":5},
  {"id":42,"diff":4,"boss":false,"n":9,"regions":["AAAABBBBB","AADDBBBBB","ADDDBEEBC","ADDFEEEBC","ADDFFEBBC","ADDFFFGBG","IDHHHFGGG","IIHHHFFGG","IIIHHFFGG"],"rocks":[[0,0],[2,2],[5,7],[7,5],[8,1]],"sol":[1,6,8,2,5,3,7,4,0],"level":5},
  {"id":43,"diff":4,"boss":false,"n":9,"regions":["DDBBBBBAA","DDDEBBBAC","DDEEBBBCC","DDDEBBBBC","GGEEEEFFF","GGGEEFFFF","GGIIIHFFF","GIIIHHHHH","GIIIHHHHH"],"rocks":[[1,6],[3,8],[4,2],[5,1],[6,4],[7,1]],"sol":[7,5,8,0,3,6,1,4,2],"level":5},
  {"id":44,"diff":4,"boss":false,"n":9,"regions":["BBAAACCCC","BAAAACCCC","BADDCCCCC","BADDFFFCE","IIDDDFFFE","IIFFFFFGG","IIIHFFHGG","IIIHHHHHG","IIIHHHHHG"],"rocks":[[0,3],[1,2],[1,6],[2,0],[3,8],[7,3]],"sol":[2,0,6,3,8,5,7,4,1],"level":5},
  {"id":45,"diff":4,"boss":false,"n":9,"regions":["AAAAACCBB","DDAAACCCB","DDAACCCCC","DDFFCCCEE","DFFFFCEEE","HFFFFCEEE","HFFFFGGGG","HHFIIIGGG","HHFIIIGGG"],"rocks":[[0,5],[2,0],[2,4],[6,7],[7,2],[8,4]],"sol":[4,8,5,0,7,2,6,1,3],"level":5},
  {"id":46,"diff":4,"boss":false,"n":9,"regions":["BBBBDDAAA","BBBBDDAAA","CBDDDEEAA","CFDDDEEEE","FFDDDEEEE","FFDHEEEIG","FFFHEEEIG","FFHHHIIIG","FFHHHIIII"],"rocks":[[0,5],[1,2],[6,7],[7,3],[7,5],[8,8]],"sol":[6,3,0,2,5,1,8,4,7],"level":5},
  {"id":47,"diff":4,"boss":false,"n":10,"regions":["AACCCCBBBB","EECCCBBDBB","EEECCCDDBB","EEECCCDDDB","HEEEEFFDDD","HHEEFFFDDD","HHJJFFFFGG","HHJJFFFFGG","HHJJJJJFII","JJJJJJJIII"],"rocks":[[0,1],[3,2],[4,7],[9,2],[9,8]],"sol":[0,6,4,7,2,5,9,1,8,3],"level":5},
  {"id":48,"diff":4,"boss":false,"n":10,"regions":["BBBBDDAAAA","EBBDDDAAAA","EEBDDDDAAC","EEEFFDDDCC","EEEFFDDDDG","EEEFFFFFGG","EEFFFFIIGG","EEHFFIIIGG","HHHIIIIIII","HHHIJJIIII"],"rocks":[[0,6],[2,1],[4,3],[4,5],[8,7]],"sol":[7,1,9,5,0,3,8,2,6,4],"level":5},
  {"id":49,"diff":4,"boss":false,"n":10,"regions":["DDDCCBBBAA","DDDCCBBBBB","DDDDCBBBEE","DDDDBBBBEE","HDDDDFFFEE","HHGGFFFFEE","HHGGGGFFII","HHGGGIIIII","HJJJIIIIII","HJJJJIIIII"],"rocks":[[2,7],[4,5],[4,9],[6,4],[8,5],[9,0]],"sol":[9,7,4,2,8,5,3,0,6,1],"level":5},
  {"id":50,"diff":4,"boss":true,"n":10,"regions":["BBBBBBBACC","DBBBBBCCCC","DBBDBCCCCC","DDDDBEEECC","GJJDEEEEEC","GJJDEEEEEF","GJJJIHEFFF","GJJIIHHHFF","JJJIIHHFFF","JJJJJHHHFF"],"rocks":[[2,9],[3,1],[7,0],[7,4],[8,2],[9,3]],"sol":[7,4,8,2,6,9,0,5,3,1],"level":5}
];
