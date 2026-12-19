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
  {"id":16,"diff":1,"boss":false,"n":7,"regions":["AACBBBB","CCCBBBB","CCCBBBB","CCEEEED","FFEEEEE","FFFEEEG","FFFGGGG"],"rocks":[[2,0]],"sol":[0,3,1,6,4,2,5],"level":3},
  {"id":17,"diff":1,"boss":false,"n":6,"regions":["AAAAAB","AAADBB","CCADDB","CCDDDB","EEEEDB","EEEEFF"],"rocks":[[0,5],[2,1]],"sol":[2,5,0,3,1,4],"level":3},
  {"id":18,"diff":1,"boss":false,"n":8,"regions":["DBBCCAAA","DDBCCAAA","DCCCCAAA","DCCCEEEF","GGGEEEEF","GGGEEFFF","HHGGEFFF","HHHGEEEF"],"rocks":[[0,7],[7,0]],"sol":[6,2,4,0,5,7,3,1],"level":3},
  {"id":19,"diff":1,"boss":false,"n":5,"regions":["CAABB","CCCCB","DDCCB","DDCBB","DDEEB"],"rocks":[[4,0],[4,2]],"sol":[1,4,2,0,3],"level":3},
  {"id":20,"diff":1,"boss":true,"n":8,"regions":["CCCBBAAA","CCCBBAAA","CCBBEAAA","CCDDEAAA","FFFFEEAE","GFFFEEEE","GFFFEEHH","FFFEEHHH"],"rocks":[[0,6],[2,4],[5,0]],"sol":[7,4,1,3,5,2,0,6],"level":3},
  {"id":21,"diff":2,"boss":false,"n":7,"regions":["CCDABBB","CCDBBBB","CCDDDDD","CCEDDDD","CCEEEDF","CGEEEFF","GGEEEFF"],"rocks":[[1,0],[1,4]],"sol":[3,5,0,4,2,6,1],"level":3},
  {"id":22,"diff":2,"boss":false,"n":9,"regions":["AAAAAAAAA","AAAAABCCC","FFDDDBCCC","FFDDDEEEE","FFFDEEEEE","FFFDEEEEE","HHDDDGGGG","HHHGGGGGG","IHHGGGGGG"],"rocks":[[3,8],[4,5]],"sol":[3,5,8,4,6,1,7,2,0],"level":3},
  {"id":23,"diff":2,"boss":false,"n":6,"regions":["AAABBB","ACAABB","CCDDDB","CDDFDB","CFFFEE","CFFFEE"],"rocks":[[2,2],[2,4],[3,0]],"sol":[1,4,0,2,5,3],"level":4},
  {"id":24,"diff":2,"boss":false,"n":8,"regions":["CCCCBBBA","CCCCBBBB","CCCCBBBB","CCDDDDBF","DDDDEDFF","DGDEEEFF","GGGGHFFF","GGHHHFFF"],"rocks":[[2,1],[2,5],[4,6]],"sol":[7,5,0,2,4,6,1,3],"level":4},
  {"id":25,"diff":2,"boss":false,"n":5,"regions":["BAAAC","BBACC","DDCCC","DDDEE","DDDEE"],"rocks":[[0,0],[2,2]],"sol":[2,0,3,1,4],"level":3},
  {"id":26,"diff":2,"boss":false,"n":10,"regions":["DDBBBBAACC","DDBBBBBBCC","DDBBBBBCCC","DDGBGBECCC","DDGBGFEEEC","GGGGGFFEEC","GGGGIFFHCC","GIIIIIHHCC","GIIIIIHHHC","JIIIIIHHHH"],"rocks":[[0,8],[3,9],[6,5],[8,2]],"sol":[7,4,9,1,8,5,2,6,3,0],"level":4},
  {"id":27,"diff":2,"boss":false,"n":7,"regions":["AAAABBC","AADBBBC","DDDCCCC","DDDECCC","DDEEECC","FFEEGCG","FFFEGGG"],"rocks":[[3,0],[3,3],[5,1],[6,4]],"sol":[2,4,6,1,3,0,5],"level":4},
  {"id":28,"diff":2,"boss":false,"n":6,"regions":["AABBBB","AABBBB","ACCCBB","CCCEDD","FFCEDD","FFFEED"],"rocks":[[1,0],[4,4],[5,0]],"sol":[0,4,2,5,3,1],"level":4},
  {"id":29,"diff":2,"boss":false,"n":9,"regions":["DDDAACCBB","DDDAACCBB","DDDFCCCBF","DDDFFFFFF","DEEEFFFFH","IIIGFFFHH","IIIGGHHHH","IIIIIHHHH","IIIIIHHHH"],"rocks":[[0,3],[2,8],[5,6],[7,1]],"sol":[4,8,6,0,2,5,3,7,1],"level":4},
  {"id":30,"diff":2,"boss":true,"n":8,"regions":["BBBCCAAA","DBBCCCCA","DDDCCCCF","DDDCCCCF","DEEEEEFF","DDEEGEFF","GGGGGFFF","GGGGFFHH"],"rocks":[[1,4],[5,5],[6,4]],"sol":[5,1,4,0,2,6,3,7],"level":4},
  {"id":31,"diff":3,"boss":false,"n":8,"regions":["CCCBBBAA","CCCBBDDA","CCCBBDDD","CCEEBDDD","CCEEBFDD","EEEGGFFF","EEEGGFFF","HEEGFFFF"],"rocks":[[0,6],[1,1],[1,5],[3,5]],"sol":[7,4,1,6,2,5,3,0],"level":4},
  {"id":32,"diff":3,"boss":false,"n":6,"regions":["AAABBB","AAABBB","CCCCBB","FCCCCD","FEEEED","FEEEED"],"rocks":[[2,3],[3,4],[5,3]],"sol":[1,4,2,5,3,0],"level":4},
  {"id":33,"diff":3,"boss":false,"n":10,"regions":["BBBBBAAAAA","BBBBBAAAAA","EBBBDDAAAC","EEDDDFFFAC","EEEDDFFFAA","GGGGFFFHAA","GGGGFFHHII","GGGHHHHIII","GGGHHHHIII","GGJJJHHIII"],"rocks":[[0,4],[3,2],[4,0],[7,4],[9,8]],"sol":[7,4,9,3,1,6,0,5,8,2],"level":5},
  {"id":34,"diff":3,"boss":false,"n":7,"regions":["ACBBBBB","ACCCBBB","CCCCCED","EEEEEED","EEEEGFD","EGGGGFF","GGGGFFF"],"rocks":[[0,1],[3,1],[3,3],[5,2]],"sol":[0,4,1,6,3,5,2],"level":5},
  {"id":35,"diff":3,"boss":false,"n":9,"regions":["BBBAAAACC","BBBAAACCC","BBBBAAFCC","DDEEAAFFC","DGEEEAFFC","GGEEEFFFC","GGGGGIIII","GGGGIHIII","GGGGIIIII"],"rocks":[[2,2],[2,7],[4,2],[6,6],[7,1]],"sol":[4,2,8,0,3,6,1,5,7],"level":5},
  {"id":36,"diff":3,"boss":false,"n":6,"regions":["DDAAAB","DCCBBB","DCCCEB","DCFEEB","DFFEEE","DFFFEE"],"rocks":[[0,4],[2,3],[5,2]],"sol":[3,5,2,0,4,1],"level":4},
  {"id":37,"diff":3,"boss":false,"n":8,"regions":["BBCAAAAA","BBCCCAAA","DDCCFFFF","DDCCFFFF","DDGEEHFF","DDGGEHFF","DGGGHHFH","GGGGHHHH"],"rocks":[[1,3],[1,7],[3,2],[6,3],[6,6]],"sol":[7,0,3,1,4,6,2,5],"level":4},
  {"id":38,"diff":3,"boss":false,"n":10,"regions":["EEECCAAAAA","EECCCCBBBD","EEECCCDDDD","EEEECCDDDD","FEEECCDDII","FFFFCCDGGI","FFFFFCDGGI","HHHFFIIGGI","HHHFFFIIII","HJJFFIIIII"],"rocks":[[3,3],[3,7],[7,2],[7,8]],"sol":[5,7,4,6,3,0,8,1,9,2],"level":5},
  {"id":39,"diff":3,"boss":false,"n":7,"regions":["BBBAAAA","BBBBBAA","CCEEBAD","CEEDDDD","EEEEDDD","GGGGFFF","GGGGFFF"],"rocks":[[4,3],[5,4],[5,6],[6,0]],"sol":[6,3,0,4,2,5,1],"level":5},
  {"id":40,"diff":3,"boss":true,"n":9,"regions":["ABBBBBBBD","CCBBBBBDD","CCCBDDDDD","CCCFDDDDD","FFFFEEEED","FFFFGGGEH","FFGGGGGHH","FFFGGHHHH","FFGGGHHHI"],"rocks":[[0,3],[3,1],[3,5],[5,1],[5,4]],"sol":[0,3,1,7,5,2,4,6,8],"level":5},
  {"id":41,"diff":4,"boss":false,"n":9,"regions":["BBBBBAAAA","BBBBBGAAA","BBECCGAAA","BBECFGGDD","BEEEFGGDD","HEEEFGGGD","HEEIGGGGG","HHHIIIIGG","HHHIIIIII"],"rocks":[[0,6],[0,8],[2,8],[4,1],[7,0]],"sol":[7,0,3,8,2,4,6,1,5],"level":5},
  {"id":42,"diff":4,"boss":false,"n":7,"regions":["AAAABBC","AAAABBC","DAAABCC","DFABBEC","DFFGGEE","FFGGGEE","FFFGGGG"],"rocks":[[2,4],[3,6],[4,4],[5,0]],"sol":[2,4,6,0,5,1,3],"level":5},
  {"id":43,"diff":4,"boss":false,"n":10,"regions":["BBCCAAAAAA","BBBCCCCAEA","BBBFCCCEEA","BBDFCCCEEE","BBFFHCEEEE","JFFFHGGEEE","JFFFHHGGEE","JFFHHHHHII","JJHHHIIIII","JJHHHIIIII"],"rocks":[[1,5],[1,8],[3,9],[5,6],[8,6],[9,2]],"sol":[8,0,5,2,9,3,6,4,7,1],"level":5},
  {"id":44,"diff":4,"boss":false,"n":8,"regions":["BBAAAAAA","BBCCCCAA","DDDCCCAA","DDDCCCCE","DDFHHCEE","DDFHGGEE","DDHHGGGG","DHHHHGGG"],"rocks":[[0,5],[3,0],[3,7],[6,7]],"sol":[4,0,5,1,7,2,6,3],"level":5},
  {"id":45,"diff":4,"boss":false,"n":6,"regions":["AAAAAB","CCAAAB","CCCCBB","ECDDFB","EDDDFF","EDDDFF"],"rocks":[[0,3],[3,2],[5,5]],"sol":[2,5,1,3,0,4],"level":4},
  {"id":46,"diff":4,"boss":false,"n":10,"regions":["BBBBAAACCC","BBBBBAACCC","DDDDBBCCCC","DDDDCCCEEC","DDFFFFEEEC","GGFFFFFEEC","GGGFFFEEEH","GGJJFFEHHH","GGJJFFIHHH","JJJJJJJJHH"],"rocks":[[1,5],[2,7],[4,0],[5,5],[7,1],[9,3]],"sol":[5,3,8,0,7,4,1,9,6,2],"level":5},
  {"id":47,"diff":4,"boss":false,"n":9,"regions":["BAAAAAAAC","BBBAADADC","BBBDDDDDC","BFFDDDEEE","FFFDDDEEE","IIFHDDGGG","IIHHHDGGG","IIHHHHHGG","IIIHHHGGG"],"rocks":[[2,1],[2,4],[2,7],[5,7],[6,5],[8,5]],"sol":[3,1,8,4,6,2,7,5,0],"level":5},
  {"id":48,"diff":4,"boss":false,"n":7,"regions":["AABBBBC","AABBCCC","DDDBBBC","DDDBEEC","DFDFEEE","FFFFEEE","FFFFGGG"],"rocks":[[2,1],[2,3],[2,5],[6,6]],"sol":[0,3,6,1,4,2,5],"level":5},
  {"id":49,"diff":4,"boss":false,"n":8,"regions":["CCAAAAAB","CCHAAAAB","CCHAAAAB","CCHHDDDB","EEEHDFFB","EEEHFFFF","GGHHHHFF","GGGHHHFF"],"rocks":[[0,7],[2,1],[5,1],[5,4],[7,2]],"sol":[4,7,0,6,2,5,1,3],"level":5},
  {"id":50,"diff":4,"boss":true,"n":10,"regions":["DDCCCAABBB","DCCCCAABBB","DCCCCABBBB","DCCCCABBFF","DGEEEHFFFF","GGEEHHFFHJ","GGEEHHHHHJ","GGIIIJHHJJ","GGIIIJJJJJ","GIIIIIJJJJ"],"rocks":[[0,6],[0,8],[1,3],[7,1],[7,4],[8,7]],"sol":[5,8,3,0,2,6,1,7,4,9],"level":5}
];
