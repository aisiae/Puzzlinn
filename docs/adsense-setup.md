# 구글 애드센스 신청 안내

## 신청 조건 (구글 공식 기준)

| 조건 | 퍼즐린 상태 |
|---|---|
| 만 18세 이상 본인 명의 구글 계정 | 신청자가 확인 |
| 사이트 HTML을 직접 고칠 수 있음 | ✅ 저장소를 직접 관리 |
| 독창적이고 쓸모 있는 콘텐츠, 충분한 분량 | ✅ 직접 만든 게임 4종 + 소개 페이지(게임 규칙·공략) |
| 쉬운 탐색(메뉴, 링크) | ✅ 메인 · 게임 · 하단 안내 링크 |
| 사이트가 공개되어 있고 비밀번호 없이 열림, HTTPS | ✅ www.puzzlinn.com (Vercel 자동 HTTPS) |
| robots.txt가 구글 크롤러를 막지 않음 | ✅ robots.txt 는 관리·시안 페이지만 막음 |
| 개인정보처리방침에 광고 쿠키 안내 (애드센스 정책 필수) | ✅ privacy.html |
| 정책 위반 콘텐츠 없음 | ✅ |

이번에 추가한 것: `about.html`(소개·게임 안내·문의), `privacy.html`, `terms.html`,
모든 페이지 하단 링크, 게임 페이지 설명(meta description), `robots.txt`, `sitemap.xml`.
게임 화면 아래의 “하단 광고 배너 영역” 안내 문구는 심사 때 미완성처럼 보일 수 있어 사이트 안내 링크로 바꿨어요.

## 신청 순서

1. (권장) [Google Search Console](https://search.google.com/search-console)에 `https://www.puzzlinn.com` 을 등록하고
   **Sitemaps** 메뉴에 `sitemap.xml` 을 제출해요. 검색에 잡히면 심사에 유리해요.
2. https://adsense.google.com 에서 **시작하기** → 사이트 주소 `puzzlinn.com` 입력 → 국가 선택.
3. 애드센스가 주는 **사이트 연결 코드**를 받아요. 아래처럼 생겼어요.

   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2199437791118691"
        crossorigin="anonymous"></script>
   ```

   ✅ 적용 완료 (게시자 ID `ca-pub-2199437791118691`). 아래 두 가지가 들어가 있어요.
   - 모든 공개 페이지(`index.html`, 게임 4개, 소개·약관·방침)의 `<head>` 안에 위 코드
   - 루트에 `ads.txt` : `google.com, pub-2199437791118691, DIRECT, f08c47fec0942fa0`
4. 배포가 끝나면 애드센스 화면에서 **확인** → **검토 요청**. 보통 며칠, 길면 2~4주 걸려요.
5. 승인 후 광고 단위를 만들어 게임 화면 하단 자리(`.ad-slot`)에 배너를 넣어요.

## 함께 설정할 것

- 애드센스 **개인정보 보호 및 메시지** 메뉴에서 유럽(EEA·영국·스위스) 방문자용 동의 메시지(구글 인증 CMP)를 켜 주세요. 코드 수정 없이 콘솔에서 켜면 돼요.
- 문의 메일 주소는 `about.html`, `privacy.html`, `terms.html` 세 곳에 있어요.

## 거절되었을 때 흔한 이유

- 콘텐츠 부족 / 가치 낮음 → 게임별 공략 글, 업데이트 소식 같은 글 페이지를 늘려요.
- 사이트에 접근할 수 없음 → 주소 오타, 배포 실패 여부 확인.
- 사이트 연결 코드 누락 → `<head>` 안에 코드가 있는지 확인.
