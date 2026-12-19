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
  {"id":3,"diff":0,"boss":false,"n":5,"regions":["AAAAB","ACCBB","ACCBB","CCCED","EEEED"],"rocks":[],"sol":[0,3,1,4,2],"level":2},
  {"id":4,"diff":0,"boss":false,"n":5,"regions":["AAABB","AACBB","ACCBB","CCDDD","CCEED"],"rocks":[],"sol":[0,3,1,4,2],"level":2},
  {"id":5,"diff":0,"boss":false,"n":6,"regions":["BAAAAA","BBBAAA","BDBACC","BDBEEE","DDEEEE","DDDEEF"],"rocks":[],"sol":[2,0,4,1,3,5],"level":2},
  {"id":6,"diff":0,"boss":false,"n":6,"regions":["AAAABB","CAABBB","CCAAAA","CCFDDD","EFFDDD","FFFDDD"],"rocks":[],"sol":[3,5,1,4,0,2],"level":1},
  {"id":7,"diff":0,"boss":false,"n":6,"regions":["AABBBB","EECBBB","EECCBB","DEECFB","DEECFF","EEFFFF"],"rocks":[],"sol":[1,5,3,0,2,4],"level":2},
  {"id":8,"diff":0,"boss":false,"n":6,"regions":["AABBBB","DDDDDB","DDCCCB","FDDDCC","FFFEEE","FFFFFF"],"rocks":[],"sol":[0,5,3,1,4,2],"level":3},
  {"id":9,"diff":0,"boss":false,"n":6,"regions":["CCBBBA","CCBBBD","CDDDDD","EEEFDF","EEFFFF","EEEFFF"],"rocks":[],"sol":[5,2,0,4,1,3],"level":3},
  {"id":10,"diff":0,"boss":true,"n":6,"regions":["AAAABC","AABBBC","AABEBC","DDBEBC","EEEECC","EEEFFF"],"rocks":[],"sol":[1,3,5,0,2,4],"level":3},
  {"id":11,"diff":1,"boss":false,"n":6,"regions":["AABBBB","ABBBCC","ADDBBC","EDDDCC","EDFCCC","EEFFFF"],"rocks":[],"sol":[1,3,5,2,0,4],"level":3},
  {"id":12,"diff":1,"boss":false,"n":6,"regions":["AAAAAE","BBBAAE","BBAACE","BBDDCE","BFFDEE","BFFFEE"],"rocks":[],"sol":[3,0,4,2,5,1],"level":3},
  {"id":13,"diff":1,"boss":false,"n":6,"regions":["BBCCCA","DBCCCC","DDDCEE","DDDCEE","DDFEEE","FFFFFE"],"rocks":[],"sol":[5,1,3,0,4,2],"level":3},
  {"id":14,"diff":1,"boss":false,"n":7,"regions":["ACCCCBB","DDCBBBB","DCCCCBB","DDFCCCB","DDFEEEB","FFFGGEB","FFFGGEB"],"rocks":[],"sol":[0,6,3,1,5,2,4],"level":3},
  {"id":15,"diff":1,"boss":false,"n":7,"regions":["BBBDACC","BBDDDCC","BBDDCCC","BDDGECC","BBDGEEC","FBGGGEE","GGGGEEE"],"rocks":[],"sol":[4,1,6,2,5,0,3],"level":3},
  {"id":16,"diff":1,"boss":false,"n":7,"regions":["CCCBBAA","CCCBBBA","CCCBBDD","ECCBBDD","EEEGDDD","EEGGFDD","EEGGGGD"],"rocks":[[0,3],[1,1],[1,6]],"sol":[6,3,1,5,0,4,2],"level":2},
  {"id":17,"diff":1,"boss":false,"n":7,"regions":["BAAAACC","BAAACCC","BAAACCC","BDDECCC","DDEEGFF","GGGGGFF","GGGGGGF"],"rocks":[[0,1],[2,0],[4,1]],"sol":[2,0,5,1,3,6,4],"level":3},
  {"id":18,"diff":1,"boss":false,"n":7,"regions":["BBAAAAA","BBBAAAA","BBBCCAA","DDDCEEF","DDDDEEF","DDGGFFF","DDGGGFF"],"rocks":[[0,0],[0,4],[5,2]],"sol":[5,0,3,1,4,6,2],"level":3},
  {"id":19,"diff":1,"boss":false,"n":7,"regions":["DEBAAAA","DEBBAAA","DEAAACC","DEEEGCC","DEEEGGC","DFEEGGG","FFGGGGG"],"rocks":[[2,6],[3,1],[6,3]],"sol":[6,2,5,0,3,1,4],"level":3},
  {"id":20,"diff":1,"boss":true,"n":7,"regions":["AABBBBB","ACCCCBB","ADCCCCB","DDDCCCB","DFFEEGB","DDFEEGG","DGGGGGG"],"rocks":[[0,1],[1,5]],"sol":[0,6,3,1,4,2,5],"level":3},
  {"id":21,"diff":2,"boss":false,"n":7,"regions":["BAAAAAA","BAAAAAA","BDDCCCC","BDDCECC","DDFEEEE","DDFFEEE","DFFFEEG"],"rocks":[[0,0],[0,4],[2,0],[2,5]],"sol":[3,0,4,1,5,2,6],"level":3},
  {"id":22,"diff":2,"boss":false,"n":7,"regions":["CCABBBB","CCCBBBB","CCCCBBD","FFECCDD","FFEEEED","FFEGGGD","FFFGGGD"],"rocks":[[1,6],[5,2],[6,3]],"sol":[2,5,0,6,3,1,4],"level":4},
  {"id":23,"diff":2,"boss":false,"n":7,"regions":["AAABBBB","AAABBBB","CCCCCDB","CCECDDB","EEEEFDD","GEEFFDD","GGEFFDD"],"rocks":[[0,0],[0,2],[1,3],[5,5]],"sol":[1,6,3,5,2,4,0],"level":4},
  {"id":24,"diff":2,"boss":false,"n":7,"regions":["BBCCCAA","BBCCCAA","BBDCEEE","DDDEEEE","DDFFEEE","FFFFEEG","FFFFGGG"],"rocks":[[0,0],[0,5],[5,1],[6,6]],"sol":[6,0,3,1,4,2,5],"level":4},
  {"id":25,"diff":2,"boss":false,"n":7,"regions":["AAABBBB","AAABBBB","AAACCEB","AADDCEE","GFDFFEE","GFFFFEE","GGGGGEE"],"rocks":[[1,0],[3,1],[6,0]],"sol":[0,6,4,2,5,3,1],"level":3},
  {"id":26,"diff":2,"boss":false,"n":8,"regions":["AACCBBBB","AACCCDBB","AACCCDBB","ACCCDDDD","ACEEDDDD","FCEEDGDD","FEEHHGGG","FEEHHHGG"],"rocks":[[0,7],[2,3],[5,3],[7,6]],"sol":[1,7,2,5,3,0,6,4],"level":4},
  {"id":27,"diff":2,"boss":false,"n":8,"regions":["CAAAABBB","CAAAABBB","CAEEEEBD","CFEEEEGD","FFEEEEGD","FFFFEGGD","FFFFGGGG","FFFHGGGG"],"rocks":[[0,2],[1,7],[3,0],[3,6]],"sol":[1,6,0,7,4,2,5,3],"level":4},
  {"id":28,"diff":2,"boss":false,"n":8,"regions":["BBBAAAAA","BBBBAAAA","CCBBAAAA","CCCDDDDA","EEEDDDDF","EEEGGGGF","EEHGGGGF","EEHHGGGF"],"rocks":[[0,2],[2,2],[3,3],[4,7]],"sol":[6,2,0,4,1,7,5,3],"level":4},
  {"id":29,"diff":2,"boss":false,"n":8,"regions":["CCCBBAAA","CCBBBBBA","CCBBDEEE","CCFFDEEE","CCFFGEEE","FFFFGGGE","FFFGGGGG","FFHHHGGG"],"rocks":[[0,5],[3,0],[4,6],[7,3]],"sol":[6,3,0,4,7,1,5,2],"level":3},
  {"id":30,"diff":2,"boss":true,"n":8,"regions":["CCCBBAAA","CCBBBAAA","CCBBBAAA","FCCDBEEA","FFDDDEEE","FFFDDEEE","FFFDGGGE","HHFGGGGG"],"rocks":[[0,4],[2,1],[6,5],[7,2]],"sol":[7,4,0,3,5,2,6,1],"level":4},
  {"id":31,"diff":3,"boss":false,"n":8,"regions":["AABBBCCD","BBBCCCCD","BEBCCCDD","EEECCDDD","EEECCDDD","EEFFHHGG","EHHHHHGG","HHHHHHGG"],"rocks":[[1,4],[4,0],[4,6],[7,4]],"sol":[0,2,4,6,1,3,7,5],"level":4},
  {"id":32,"diff":3,"boss":false,"n":8,"regions":["AAAAAAAD","BBBAAAAD","BBCAAADD","FBCEEEDD","FFFGEEED","FFFGDDDD","FFGGDDHH","FFGGDHHH"],"rocks":[[0,5],[4,7],[6,1],[7,7]],"sol":[4,0,2,7,5,1,3,6],"level":5},
  {"id":33,"diff":3,"boss":false,"n":8,"regions":["EAAAACCB","EACCCCBB","EACCCCDD","EEECCCCD","EEGFFFFF","HGGGFFFF","HHGGGFFF","HHGGGGFF"],"rocks":[[1,4],[3,1],[3,4],[5,3],[7,3]],"sol":[2,6,4,7,1,5,3,0],"level":4},
  {"id":34,"diff":3,"boss":false,"n":8,"regions":["AAAAACCE","AAABCCCE","AABBCCEE","DDDDFCCE","DDDFFEEE","GGDFFEEH","GGGFFFHH","GGGFFFHH"],"rocks":[[1,1],[3,7],[4,2],[5,5],[7,5]],"sol":[1,3,5,2,7,4,0,6],"level":5},
  {"id":35,"diff":3,"boss":false,"n":8,"regions":["CBBBAAAA","CCBBBAAA","CCCBBAAA","CCCEDDAA","CEEEDFFF","GEEFFFFF","GGGGFFFH","GGGGFFHH"],"rocks":[[1,2],[2,0],[4,6],[5,2],[6,1]],"sol":[5,3,1,4,2,6,0,7],"level":4},
  {"id":36,"diff":3,"boss":false,"n":8,"regions":["BBBAAAAC","BBDDAACC","BDDDACCC","DDDDDDEG","FFDDDEEG","FFFFEEEG","HFHFEEGG","HHHHEEGG"],"rocks":[[1,4],[2,3],[4,5],[6,6],[7,0]],"sol":[4,0,5,3,6,2,7,1],"level":5},
  {"id":37,"diff":3,"boss":false,"n":9,"regions":["BBBBCCADD","BBBBCCCCD","BBCCCCCDD","EEEFFFCDD","EEFFFFFFD","GEHHFFFFF","GHHHFFIII","GHHHHIIII","HHHHHIIII"],"rocks":[[1,5],[3,5],[4,8],[6,3],[7,4]],"sol":[6,2,5,8,1,4,0,3,7],"level":4},
  {"id":38,"diff":3,"boss":false,"n":9,"regions":["DDDCCCBBA","DDDCCCBBB","DDDCCCBBB","DDEECCFGG","DEECCFFGG","DEECFFGGG","DEEEFHGGG","DEIHHHHGG","IIIHHHHHH"],"rocks":[[2,2],[4,0],[4,3],[5,4]],"sol":[8,6,3,0,2,5,7,4,1],"level":5},
  {"id":39,"diff":3,"boss":false,"n":9,"regions":["BBAAADDDD","BBCAADDDD","CCCFDDDDD","GGCFFFDDD","GGFFFFFIE","GGFFFFIII","GGGGHIIII","GHHHHHHII","HHHHHIIII"],"rocks":[[0,3],[2,1],[2,6],[4,3]],"sol":[4,0,2,6,8,3,1,5,7],"level":4},
  {"id":40,"diff":3,"boss":true,"n":9,"regions":["CAAAAAABB","CCCAAAAAB","CCCCDAAAF","ECCDDDAFF","EDDDDDFFF","EEGGFFFFF","EEGGFFHFI","EEGGGHHII","EEGGGGGII"],"rocks":[[0,4],[3,0],[4,4],[5,2]],"sol":[3,8,1,4,0,6,2,5,7],"level":5},
  {"id":41,"diff":4,"boss":false,"n":9,"regions":["DAAAACCCC","DDABBCCCC","DDBBCCCCC","DDDCCCEEE","DGGFFEEEE","GGFFFEEEH","GGFFFIEHH","GGIIIIHHH","GGIIIIIII"],"rocks":[[2,0],[2,7],[4,8],[5,1],[5,7]],"sol":[2,4,6,0,7,3,1,8,5],"level":5},
  {"id":42,"diff":4,"boss":false,"n":9,"regions":["DAAAAABBB","DDDAACCBB","DDDCCCCBB","DDGCCCEEE","DDGGGEEEE","FFGGGEEEE","FFGGGEEHE","FFGGGIHHE","FGGGIIHHH"],"rocks":[[0,2],[1,5],[4,7],[6,0],[8,7]],"sol":[3,8,5,1,6,0,2,7,4],"level":5},
  {"id":43,"diff":4,"boss":false,"n":9,"regions":["AAAAAAAAA","BBBAAAACC","BBDDAAACC","EDDDFCCCC","EDDFFCCCC","EEFFFCCCC","FFFFGGGHH","FFFFIIGHH","FFIIIIGGH"],"rocks":[[6,3],[6,6],[8,8]],"sol":[6,1,7,2,0,3,5,8,4],"level":5},
  {"id":44,"diff":4,"boss":false,"n":9,"regions":["AAACBBBBB","CCCCBBBBB","CCCCCBDDB","CCCCCBDDE","HHHHCDDEE","FHHHGGIEE","FHHGGGIII","HHHGGIIII","HHHHGGIII"],"rocks":[[2,5],[3,3],[5,8],[6,1],[6,3],[6,5]],"sol":[2,5,3,6,8,0,4,1,7],"level":5},
  {"id":45,"diff":4,"boss":false,"n":9,"regions":["CAAAAADDD","CAAAABBDD","CCAAABBDD","CCCAABDDD","EEEEFGGGG","EFFFFFGGG","IIIIFHGGG","IIIIIHGGG","IIIIIIGGG"],"rocks":[[2,6],[3,2],[4,1],[5,2],[7,3],[7,8]],"sol":[1,6,0,7,2,4,8,5,3],"level":5},
  {"id":46,"diff":4,"boss":false,"n":9,"regions":["BBBBAAADD","BBBBBCADD","BBBBCCCCD","FFFFCCCDD","EEEFFFCDD","FFFFFFCHD","GGFFIIHHD","GGIIIIIHH","GGIIIIIHH"],"rocks":[[0,4],[1,6],[4,8],[6,1],[6,3],[8,7]],"sol":[5,2,6,8,1,3,0,7,4],"level":5},
  {"id":47,"diff":4,"boss":false,"n":9,"regions":["DDCCCAAAB","DDCCCAAAB","DDCCCAAAB","DDDEEEAEB","FFFEEEEEB","FFFEHHHEG","FFHHHHHGG","FFHHHHHHG","FFFHIIIII"],"rocks":[[0,4],[1,2],[3,1],[4,4],[6,1]],"sol":[5,8,2,0,3,1,7,4,6],"level":5},
  {"id":48,"diff":4,"boss":false,"n":10,"regions":["AAAACCCCCB","DAAACCCCCB","DDACCCCCBB","DDDGGCGEBB","IDDGGGGEEE","IGGGGFFEEE","IIGGGGHHEE","IIIGGGHHHE","IIIJJJHHHE","IIJJJJJHHE"],"rocks":[[0,2],[3,3],[3,5],[4,2],[7,4],[9,0]],"sol":[1,9,5,2,8,6,4,7,0,3],"level":5},
  {"id":49,"diff":4,"boss":false,"n":10,"regions":["BBBBBAADDD","BBBBBAADDD","BBBBEFADDC","BEEEEFADDC","EEEEEFGGGG","HHEEFFGGGG","HHEEFFFGGG","HHHHFFFGGG","HHJIIIFFGG","HHJIIIIFGG"],"rocks":[[1,9],[2,0],[3,6],[4,5],[6,7],[8,5]],"sol":[6,0,9,7,3,5,8,1,4,2],"level":5},
  {"id":50,"diff":4,"boss":true,"n":10,"regions":["BBBBBDDAAA","BBBBBDDCCA","BBBBDDDCCA","EEEEDDFCCF","EEEEDFFFFF","EEEEDFFFGG","HEEIFFFFGG","HHEIIGGGGG","IIIIIJGGJG","IIIIIJJJJJ"],"rocks":[[2,1],[2,4],[5,2],[6,5],[7,1],[7,8]],"sol":[9,1,7,4,2,5,8,0,3,6],"level":5}
];
