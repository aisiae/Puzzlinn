/* =========================================================
   Puzzlinn — Firebase 설정 (firebase-config.js)
   ---------------------------------------------------------
   ※ docs/firebase-setup.md 의 순서대로 Firebase 프로젝트를 만든 뒤
     콘솔에서 복사한 값으로 아래 PUZZLINN_FIREBASE_CONFIG 를 바꿔 주세요.
   ※ apiKey 등은 원래 웹페이지에 공개되는 값이라 깃허브에 올려도 괜찮아요.
     (데이터 보호는 Firestore 보안 규칙이 담당합니다.)
   ※ 값이 비어 있으면 로그인 기능은 꺼지고, 모든 스테이지가 지금처럼
     로그인 없이 열립니다. (설정 전 배포해도 사이트가 막히지 않도록)
========================================================= */
window.PUZZLINN_FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

/* 관리자 모드를 쓸 수 있는 구글 계정 이메일 (여러 개 가능)
   예: ['myname@gmail.com', 'teammate@gmail.com'] */
window.PUZZLINN_ADMIN_EMAILS = [];
