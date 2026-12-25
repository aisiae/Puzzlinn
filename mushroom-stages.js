/* =========================================================
   버섯 숲 — 스테이지 데이터 (mushroom-stages.js)
   ---------------------------------------------------------
   tools/gen_mushroom.py 로 만든 60개 스테이지입니다. 직접 고치지 말고 생성기를 고쳐 주세요.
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
  {"id":16,"diff":1,"boss":false,"n":7,"regions":["AAAACCC","AAAACCB","DACCCCC","DFFEECC","FFEEEEE","FFGGGEE","FGGGEEE"],"rocks":[],"sol":[2,6,4,0,5,1,3],"level":3},
  {"id":17,"diff":1,"boss":false,"n":6,"regions":["AAABBC","ADBBBC","DDDBBC","DEDBBC","DEDDEC","FEEEEE"],"rocks":[],"sol":[1,3,5,2,4,0],"level":3},
  {"id":18,"diff":1,"boss":false,"n":8,"regions":["BBCCDDDA","CBCCDDDD","CCCCCDDD","EEEEDDDD","EEEEEFFF","EEEFFFFF","EHEFGGFF","HHGGGGFF"],"rocks":[],"sol":[7,1,3,5,2,6,4,0],"level":3},
  {"id":19,"diff":1,"boss":false,"n":5,"regions":["CAAAA","CCABB","CCAAB","ECADB","ECCDB"],"rocks":[],"sol":[2,4,1,3,0],"level":3},
  {"id":20,"diff":1,"boss":true,"n":8,"regions":["BBBBEAAC","BFBEECAC","FFDEECCC","FFDDEEEE","FFDDEEGE","FFFHGGGG","FHHHHGHH","FHHHHHHH"],"rocks":[],"sol":[6,0,7,2,4,1,5,3],"level":3},
  {"id":21,"diff":2,"boss":false,"n":7,"regions":["DAAABCC","DAABBCC","DDAACCC","DDAAECC","DDFFEEC","DDFFFFC","FFFFFFG"],"rocks":[],"sol":[1,3,5,0,4,2,6],"level":3},
  {"id":22,"diff":2,"boss":false,"n":9,"regions":["BBBBBAAAA","BDCBBBBAA","BDCCCBBAA","DDCCCCCCA","EEECCCAAA","EEEEEGGGF","EEEEEGGGG","EHIIEGGGG","IIIIIGGGG"],"rocks":[],"sol":[7,5,3,0,2,8,6,1,4],"level":3},
  {"id":23,"diff":2,"boss":false,"n":6,"regions":["AABBBB","DAACCB","DDDCEE","FDDDEE","FDFEEE","FFFEEE"],"rocks":[],"sol":[0,5,3,1,4,2],"level":4},
  {"id":24,"diff":2,"boss":false,"n":8,"regions":["AAADBBBE","CDDDBBEE","CCDDDBEE","CDDDGEEE","FDDGGEEH","FGGGEEHH","FFGGGEHH","FGGGHHHH"],"rocks":[],"sol":[2,5,1,3,6,0,4,7],"level":4},
  {"id":25,"diff":2,"boss":false,"n":5,"regions":["BBBAC","BBAAC","EECCC","DECCC","DEEEE"],"rocks":[],"sol":[3,1,4,0,2],"level":3},
  {"id":26,"diff":2,"boss":false,"n":10,"regions":["BBBBBBDDAA","BBBBBEDDDA","CBBBBEDDAA","BBFBEEEDGA","FFFFFEEEGG","FFHHFEEEGG","FFFHEEGGGG","FHFHHJJGJJ","FHHHJJJGJI","HHHHJJJJJJ"],"rocks":[],"sol":[8,2,0,7,5,1,6,3,9,4],"level":4},
  {"id":27,"diff":2,"boss":false,"n":7,"regions":["BBDAAAA","BBDAACC","BDDAACC","BDDDACC","GGGDECE","FGGDEEE","GGGDEEE"],"rocks":[],"sol":[4,1,5,3,6,0,2],"level":4},
  {"id":28,"diff":2,"boss":false,"n":6,"regions":["AAACCB","ADAACB","ADCCCB","DDEEBB","DEEEEF","EEEFFF"],"rocks":[],"sol":[1,5,3,0,2,4],"level":4},
  {"id":29,"diff":2,"boss":false,"n":9,"regions":["CCDDAAAAA","CCCDDBBAA","CCCDDDAAA","CCCDDAAAA","ECCFDDDAA","EEFFDDDGG","EEFFDGGGG","IIFFGGGGH","IIFFGGGGG"],"rocks":[],"sol":[7,5,2,4,0,3,6,8,1],"level":4},
  {"id":30,"diff":2,"boss":true,"n":8,"regions":["AAAAABBB","AAACCBBB","AAACCCBB","FCCCDDBB","FCCCGDDE","FFGGGDDE","FFGFGDEE","HFFFGEEE"],"rocks":[],"sol":[2,6,3,5,7,1,4,0],"level":4},
  {"id":31,"diff":3,"boss":false,"n":8,"regions":["BBBBAAAA","BBBAAAAA","BBBBDCCC","BBFBDDDC","EFFFDDDC","FFFFDDCC","GGGFDDCC","GGGHHCCC"],"rocks":[],"sol":[6,2,7,5,0,3,1,4],"level":4},
  {"id":32,"diff":3,"boss":false,"n":6,"regions":["AAAABB","AABBBB","ACCCBB","CCDDDD","CEEDDF","CEDDDF"],"rocks":[],"sol":[0,3,1,4,2,5],"level":4},
  {"id":33,"diff":3,"boss":false,"n":10,"regions":["CCCAAABBBB","CCCCDABBBB","CCCCDBBDDB","CCDCDDDDBB","CCDDDDEBBB","FDDDDGEEBB","FFFIDGGGGG","FFFIIGGGGH","IIFIIGGGGH","IIIIIJHHHH"],"rocks":[],"sol":[3,8,2,4,6,0,7,9,1,5],"level":4},
  {"id":34,"diff":3,"boss":false,"n":7,"regions":["BBBBCCA","BBBBCDD","BEBCCDD","EEEEDDD","EEEEDGG","FFEEDGG","FFEGGGG"],"rocks":[],"sol":[6,1,3,5,2,0,4],"level":5},
  {"id":35,"diff":3,"boss":false,"n":9,"regions":["AACCCDDDD","BBBBCCDEE","FBFCCCDEE","FFFFEDDEE","FFFFEEEEE","FFFGGHEII","FHFGHHEII","HHHHHHEEI","HHHHIIIII"],"rocks":[],"sol":[0,2,4,6,8,1,3,5,7],"level":5},
  {"id":36,"diff":3,"boss":false,"n":6,"regions":["BBCAAA","BBCAAD","BCCCDD","BEECDD","EECCDF","EEECCF"],"rocks":[],"sol":[3,0,2,4,1,5],"level":4},
  {"id":37,"diff":3,"boss":false,"n":8,"regions":["AAAABBBB","AACCCBBB","AACCCBBB","AAAECCCD","EEEEGCGG","EFFEGCCG","FFFGGGCG","HFFGGGGG"],"rocks":[],"sol":[2,6,4,7,3,1,5,0],"level":4},
  {"id":38,"diff":3,"boss":false,"n":10,"regions":["BBCCCAAAAA","BCCCCAAAAA","BBBCCACAAA","EEEDCCCFFF","EEEEECFFFF","GEGGGHFIIF","GGGGHHIIII","GJJJHHHIII","JJJJJJHHII","JJJJJIIIII"],"rocks":[],"sol":[7,0,6,3,1,9,2,5,8,4],"level":4},
  {"id":39,"diff":3,"boss":false,"n":7,"regions":["AAAADDD","AACCDDB","ACCCCDD","CCCEEDD","CFFEDDD","CFGEGGG","FFGGGGG"],"rocks":[],"sol":[0,6,2,5,3,1,4],"level":5},
  {"id":40,"diff":3,"boss":true,"n":9,"regions":["BBBBCAADD","BBEECCDDD","BBECCCDDF","BBEEECDDF","BEEGDDDFF","BEEGDDDFF","GGGGHHHFF","GGGHHGHFF","IGGGGGFFF"],"rocks":[],"sol":[5,1,4,7,2,8,3,6,0],"level":4},
  {"id":41,"diff":4,"boss":false,"n":9,"regions":["CCCBBBAAA","CCCDBAAGA","CCEDDDAGA","CCEDEDAGG","ECEEEDAGG","EEEEEIGGF","HHHEEIGGG","HHHHIIIIG","HHHHIIIIG"],"rocks":[],"sol":[7,4,1,3,0,8,6,2,5],"level":5},
  {"id":42,"diff":4,"boss":false,"n":7,"regions":["AAAAABB","CEEEBBB","CEEBBDD","EEBBBBD","EEEFFDD","EEFFFDF","GGFFFFF"],"rocks":[],"sol":[3,5,0,6,2,4,1],"level":5},
  {"id":43,"diff":4,"boss":false,"n":10,"regions":["BBBBBAAACC","DBDDBBACCC","DDDDBBCCCC","DDEEBBFCFC","EDEBBBFFFF","EDEEEGGFFF","EEEGGGFFFF","EEGGIGFFFH","EEGGIIIHHH","IIIIIIIJHH"],"rocks":[],"sol":[5,1,6,0,2,8,3,9,4,7],"level":4},
  {"id":44,"diff":4,"boss":false,"n":8,"regions":["BBBBBCCA","BBDDBCCC","EBDFBCCC","EDDFFFCC","EDHHHFFF","EDHHFFFG","HDHHFGGG","HHHHHHGG"],"rocks":[],"sol":[7,1,5,2,0,4,6,3],"level":5},
  {"id":45,"diff":4,"boss":false,"n":6,"regions":["BAAAAA","BBBCCA","DBBCCA","DFFFCC","DDEFCC","DDEFFC"],"rocks":[],"sol":[5,1,3,0,2,4],"level":4},
  {"id":46,"diff":4,"boss":false,"n":10,"regions":["EAAAABBBBB","ECCCAABFFF","ECCCCDDFFF","ECCHCDFFFF","EECHCCFFFF","EECHHHIFFF","GEHHIHIFJJ","HHHIIHIJJJ","HHHIIHIIIJ","HHIIIIIJJJ"],"rocks":[],"sol":[4,6,3,5,1,8,0,2,7,9],"level":5},
  {"id":47,"diff":4,"boss":false,"n":9,"regions":["CCCCABBBB","CDDDDDDBB","CCCDDBBBB","CCDDDDDBF","CEEEEDDFF","GGGEEDFFF","GGEEEEFFF","GGGGEFFHF","IGGGEFFHH"],"rocks":[],"sol":[4,8,2,5,3,6,1,7,0],"level":4},
  {"id":48,"diff":4,"boss":false,"n":7,"regions":["AAAAAAB","CAEAABB","CEEDDDF","EEDDDFF","EEDDDDF","GGGDFDF","GGGFFFF"],"rocks":[],"sol":[3,5,0,4,1,6,2],"level":5},
  {"id":49,"diff":4,"boss":false,"n":8,"regions":["AAAAAAAB","ACCCAAAB","CCCAAADD","CEEEEDDD","CEEFEEFD","CCEFFFFD","EEEFGFFF","EEHHGFFF"],"rocks":[],"sol":[3,7,0,5,1,6,4,2],"level":5},
  {"id":50,"diff":4,"boss":true,"n":10,"regions":["AAAAAAABBB","AAACAAABEB","CCCCAAAEEE","DDCCCEEEEE","DCCGCCEEEF","DCCGGGGEHF","IIIGGGGGHH","IIGGIHGHHH","IIGGIHHHHH","JIIIIHHHHH"],"rocks":[],"sol":[2,7,3,1,6,9,5,8,4,0],"level":5},
  {"id":51,"diff":4,"boss":false,"n":8,"regions":["AAAAABBB","ACDDABEB","ACDDABEB","CCDDDDEE","CCDDGDDE","CCFDGDEE","CFFHGGGE","CFFHGGGG"],"rocks":[],"sol":[0,5,1,4,7,2,6,3],"level":5},
  {"id":52,"diff":4,"boss":false,"n":8,"regions":["BBAACCCC","BAACCCCC","BAAECCFC","DDGEEFFH","GGGEEFHH","GGEEEFFH","GGGEEEHH","GGGGEEHH"],"rocks":[],"sol":[3,0,5,1,4,6,2,7],"level":5},
  {"id":53,"diff":4,"boss":false,"n":10,"regions":["DAAAAFBBCC","DDDAFFEBBC","DDDDFFEEBC","DDFFFFEEBB","FFFEEEEEBH","FFFGGGEGHH","FFIIGGEGGH","FIIIIGGGHH","IIIIGGGGGH","JIIIIIIIHH"],"rocks":[],"sol":[4,7,9,1,6,2,5,8,3,0],"level":4},
  {"id":54,"diff":4,"boss":false,"n":8,"regions":["CCBBBBBA","CCBBFBBD","CEBGFBDD","EEGGFBDD","EEGGFFDD","EEGGGFFD","EHGGGFFF","HHHHHFFF"],"rocks":[],"sol":[7,3,0,6,1,5,2,4],"level":5},
  {"id":55,"diff":4,"boss":false,"n":6,"regions":["BBECAA","BBECCC","EEEDCC","EEEDDD","EFFDDD","EFFFDD"],"rocks":[],"sol":[4,1,5,3,0,2],"level":4},
  {"id":56,"diff":4,"boss":false,"n":9,"regions":["ACDDBBBBB","CCDDBDEBE","CCDDBDEEE","CGDDDDDEE","HGGDGDEEE","HGGGGGEEF","HGHHGIEEE","HGHGGIIIE","HHHHIIIII"],"rocks":[],"sol":[0,7,1,3,6,8,4,2,5],"level":5},
  {"id":57,"diff":4,"boss":false,"n":7,"regions":["AAAAAAA","BBCADDA","CCCFDDD","CEFFFDG","EEEFDDG","EFFFGGG","EFFGGGG"],"rocks":[],"sol":[4,0,2,5,1,3,6],"level":5},
  {"id":58,"diff":4,"boss":false,"n":7,"regions":["CCABBBB","CCAAABB","CCCAABD","CCEFDBD","ECEFDDD","ECEFFFG","EEEEEEG"],"rocks":[],"sol":[2,5,1,4,0,3,6],"level":5},
  {"id":59,"diff":4,"boss":false,"n":9,"regions":["ABBBBBCCC","BBBBEEECC","DDDBBECCE","DDEEEEEEE","DEEFEFGEG","DFFFFFGGG","DFFFFFHHG","IIFHFHHGG","IIIHHHHHG"],"rocks":[],"sol":[0,3,6,1,7,4,8,5,2],"level":5},
  {"id":60,"diff":4,"boss":true,"n":10,"regions":["AACCCBBBEE","ACCCBBBBEE","CCCCEEEEEE","CCCCCEEEED","FFFCHEHEEE","FFHHHHHIII","FGGHHHHIII","GGJJHHIIII","GGJJHHIIII","GJJJJHIIII"],"rocks":[],"sol":[1,6,3,9,7,0,2,5,8,4],"level":4}
];
