# Firebase 설정 안내 (구글 로그인 + 진행 저장)

처음 한 번만 하면 돼요. 15분 정도 걸려요.
설정 전에는 로그인 기능이 꺼져 있고, 지금처럼 모든 스테이지를 로그인 없이 할 수 있어요.

## 1. Firebase 프로젝트 만들기

1. https://console.firebase.google.com 에 구글 계정으로 들어가요.
2. **프로젝트 추가** → 이름(예: `puzzlinn`) 입력 → Google 애널리틱스는 꺼도 돼요 → **프로젝트 만들기**.

## 2. 웹 앱 등록하고 설정값 복사하기

1. 프로젝트 첫 화면에서 **`</>` (웹)** 아이콘을 눌러요.
2. 앱 닉네임(예: `puzzlinn-web`)을 넣고 **앱 등록**. (Firebase 호스팅은 체크하지 않아요. Vercel을 쓰니까요.)
3. 화면에 나오는 `firebaseConfig = { ... }` 안의 값을 복사해요.
4. 저장소의 **`firebase-config.js`** 를 열어 빈칸을 채워요.

```js
window.PUZZLINN_FIREBASE_CONFIG = {
  apiKey: 'AIza....',
  authDomain: 'puzzlinn-xxxx.firebaseapp.com',
  projectId: 'puzzlinn-xxxx',
  storageBucket: 'puzzlinn-xxxx.firebasestorage.app',
  messagingSenderId: '1234567890',
  appId: '1:1234567890:web:abcd...'
};

// 관리자 모드를 쓸 내 구글 이메일
window.PUZZLINN_ADMIN_EMAILS = ['내이메일@gmail.com'];
```

> apiKey 같은 값은 원래 웹페이지에 공개되는 값이라 깃허브에 올려도 괜찮아요. 데이터 보호는 아래 4번의 보안 규칙이 맡아요.

## 3. 구글 로그인 켜기

1. 왼쪽 메뉴 **빌드 → Authentication** → **시작하기**.
2. **로그인 방법** 탭 → **Google** → **사용 설정** 켜기 → 프로젝트 지원 이메일 선택 → **저장**.
3. **설정** 탭 → **승인된 도메인** → **도메인 추가** 로 사이트 주소를 넣어요.
   - Vercel 주소 (예: `puzzlinn.vercel.app`), 연결한 내 도메인이 있으면 그것도.
   - `localhost` 는 기본으로 들어 있어서 VS Code Live Preview 로 테스트할 때도 돼요.

## 4. Firestore(진행 저장용 데이터베이스) 만들기

1. 왼쪽 메뉴 **빌드 → Firestore Database** → **데이터베이스 만들기**.
2. 위치는 **asia-northeast3 (서울)** 추천 → **프로덕션 모드**로 시작.
3. [firestore.rules](../firestore.rules) 파일을 열어 첫 줄 `rules_version = '2';`부터 마지막 닫는 중괄호 `}`까지 전체를 복사해요.
4. Firebase 콘솔의 **Firestore Database → 규칙**에서 기존 내용을 전체 선택해 붙여 넣고 **게시**해요. 복사할 때 아래 코드 블록을 사용해도 돼요. `Unexpected '<EOF>'`가 표시되면 파일 끝까지 복사되었는지 확인해요. 전체 규칙에는 `stats_daily`와 `security_daily` 블록이 모두 들어 있어요.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 관리자(나) 확인: 구글 로그인 이메일이 아래와 같고, 확인된 이메일일 때만
    function isAdmin() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email.lower() in ['jjunge1013@gmail.com'];
    }

    // 회원은 자신의 기록을 관리하고, 관리자는 진행도 집계를 위해 읽을 수 있어요.
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }
    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow write: if isOwner(uid);
      match /games/{gameId} {
        allow read: if isOwner(uid) || isAdmin();
        allow write: if isOwner(uid);
      }
    }

    // 방문 통계: 누구나 숫자를 '1씩 더하기'만 할 수 있고, 읽기는 관리자만
    // (오늘 날짜 문서에만, 한 번에 1만 더할 수 있어요)
    function isToday(day) {
      let start = timestamp.date(int(day[0:4]), int(day[5:7]), int(day[8:10]));
      return request.time > start - duration.value(10, 'h')
        && request.time < start + duration.value(16, 'h');
    }
    function plus(cur, old, key, lo, hi) {
      return cur.get(key, 0) is int
        && cur.get(key, 0) - old.get(key, 0) >= lo
        && cur.get(key, 0) - old.get(key, 0) <= hi;
    }
    function oneKey(cur, old, key, maxSize) {
      return cur.get(key, {}) is map
        && cur.get(key, {}).size() <= maxSize
        && cur.get(key, {}).diff(old.get(key, {})).affectedKeys().size() <= 1;
    }
    function validVisit(cur, old) {
      return cur.keys().hasOnly(['pv', 'uv', 'nv', 'mv', 'p', 'd', 'r', 'h'])
        && plus(cur, old, 'pv', 1, 1)
        && plus(cur, old, 'uv', 0, 1)
        && plus(cur, old, 'nv', 0, 1)
        && plus(cur, old, 'mv', 0, 1)
        && oneKey(cur, old, 'p', 40)
        && oneKey(cur, old, 'd', 5)
        && oneKey(cur, old, 'r', 8)
        && oneKey(cur, old, 'h', 24);
    }
    match /stats_daily/{day} {
      allow read: if isAdmin();
      allow create, update: if day.matches('^20[0-9]{2}-[01][0-9]-[0-3][0-9]$')
        && isToday(day)
        && validVisit(request.resource.data, resource == null ? {} : resource.data);
      allow delete: if false;
    }

    // 해킹 시도 횟수: api/trap.js 가 더하고, 읽기는 관리자만
    function validAttempt(cur, old) {
      return cur.keys().hasOnly(['n', 'k', 'c', 'h', 'last'])
        && plus(cur, old, 'n', 1, 500)
        && cur.last == request.time
        && cur.k is map
        && cur.k.keys().hasOnly(['git', 'secret', 'wp', 'db', 'backup', 'login', 'exploit', 'admin_guest', 'admin_member'])
        && cur.c is map && cur.c.size() <= 260
        && cur.h is map && cur.h.size() <= 24;
    }
    match /security_daily/{day} {
      allow read: if isAdmin();
      allow create, update: if day.matches('^20[0-9]{2}-[01][0-9]-[0-3][0-9]$')
        && isToday(day)
        && validAttempt(request.resource.data, resource == null ? {} : resource.data);
      allow delete: if false;
    }
  }
}
```

> 같은 내용이 저장소의 `firestore.rules` 파일에도 있어요. 관리자 이메일을 바꾸면 `firebase-config.js` 의 `PUZZLINN_ADMIN_EMAILS` 와 이 규칙의 `isAdmin()` 목록을 **둘 다** 바꿔야 해요.

## 5. 확인하기

1. `firebase-config.js` 를 커밋하고 Vercel에 배포되면 사이트를 열어요.
2. 시작 화면에 **구글로 로그인하고 모든 스테이지 열기** 버튼이 보이면 성공이에요.
3. 처음 로그인하면 **회원가입(닉네임)** 창이 떠요.
4. 오른쪽 위 사람 아이콘 → **관리자 모드** 로 방문 통계와 모바일 화면 미리보기를 열 수 있어요 (관리자 이메일만).

## 저장 구조 (게임이 늘어날 때)

```
users/{uid}                    회원 정보 (닉네임, 이메일, 가입일, 마지막 접속)
users/{uid}/games/{gameId}     게임별 진행 (화살표 빼기 = arrow-escape)
stats_daily/{YYYY-MM-DD}       하루 방문 통계 (stats.js 가 기록, 관리자만 읽기)
security_daily/{YYYY-MM-DD}    하루 해킹 시도 횟수 (api/trap.js 가 기록, 관리자만 읽기)
```

새 게임은 `auth.js` 를 함께 불러오고 `PuzzlinnAuth.loadGame('새게임id')`, `PuzzlinnAuth.saveGame('새게임id', 데이터)` 만 쓰면 같은 계정에 따로 저장돼요.

## 자주 생기는 문제

| 증상 | 해결 |
| --- | --- |
| "이 주소가 Firebase 승인 도메인에 없어요" | 3-3의 승인된 도메인에 지금 주소를 추가 |
| 로그인 창이 안 뜸 | 브라우저 팝업 차단 해제 (차단되면 자동으로 페이지 이동 방식으로 바뀌어요) |
| 로그인은 되는데 저장이 안 됨 | 4번 Firestore 생성과 규칙 게시를 했는지 확인 |
| 관리자 모드 버튼이 안 보임 | `PUZZLINN_ADMIN_EMAILS` 에 로그인한 이메일이 정확히 들어갔는지 확인 |

## 방문 통계 (관리자 모드 → 방문 통계)

- 게임 페이지마다 `stats.js` 가 들어 있어서, 페이지를 열면 그날(한국 시간) 문서에 숫자만 1씩 더해요. 개인정보는 저장하지 않아요.
- **www.puzzlinn.com / puzzlinn.com** 에서 열었을 때만 세요. Vercel 미리보기 주소, localhost, 관리자 계정, 로봇은 빠져요.
- 방문자 수는 같은 브라우저를 하루 1번만 세요 (브라우저 저장소 기준이라 시크릿 창이나 다른 기기는 따로 셉니다).
- 새 게임 페이지를 만들면 `auth.js` 다음 줄에 `<script src="stats.js"></script>` 를 넣고, `stats.js` 의 `PAGES` 와 `admin-stats.html` 의 `PAGE_NAMES` 에 이름을 추가하세요.
- 페이지를 열 때마다 Firestore 쓰기 1번이 생겨요. 무료 한도(하루 쓰기 20,000번) 안에서는 하루 페이지뷰 약 2만 회까지 무료예요.
- 애드센스 예상 수익 = 페이지뷰 ÷ 1,000 × 페이지 RPM. RPM 칸은 바꿀 수 있고, 애드센스를 붙인 뒤 실제 RPM을 넣으면 정확해져요.

## 보안 (관리자 모드 → 보안)

- `vercel.json` 이 해킹 로봇이 자주 찔러 보는 주소(`/.env`, `/wp-login.php` 등)를 `api/trap.js` 로 보내고, 함수가 종류·나라·시간대별 횟수만 세요. IP 주소는 저장하지 않아요.
- 관리자가 아닌 사람이 관리자 화면 주소를 열면 `admin-guard.js` 가 횟수를 1 더해요. 관리자로 로그인한 적 있는 브라우저는 세지 않아요.
- 4번의 규칙에 `security_daily` 부분이 있어야 기록되고 보여요. 규칙을 바꾸면 Firebase 콘솔에서 다시 **게시**해야 해요.
- 새 종류를 추가하려면 `vercel.json`, `api/trap.js` 의 `KINDS`, `firestore.rules`, `admin-security.html` 의 `KINDS` 네 곳을 함께 바꿔요.
- 이 기록은 로그인 없이 저장되기 때문에, 규칙을 아는 사람이 숫자를 부풀릴 수는 있어요. 읽거나 지울 수는 없어요.
