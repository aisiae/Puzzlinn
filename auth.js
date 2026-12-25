/* =========================================================
   Puzzlinn — 로그인 & 클라우드 저장 공통 모듈 (auth.js)
   ---------------------------------------------------------
   - Firebase(compat SDK) 위에서 동작하는 얇은 래퍼입니다.
   - 여러 게임이 함께 쓰도록 만들었어요. 게임마다 gameId 만 다르게 쓰면 됩니다.
       Firestore 구조
       users/{uid}                  → 회원 정보 (닉네임, 이메일, 가입일…)
       users/{uid}/games/{gameId}   → 그 게임의 진행 상황 (스테이지, 아이템…)
   - 사용법 (game.js 등에서)
       PuzzlinnAuth.onChange(state => { ... })   // 로그인 상태가 바뀔 때마다 호출
       PuzzlinnAuth.signIn() / signOut()
       PuzzlinnAuth.loadGame('arrow-escape')     // → Promise<object|null>
       PuzzlinnAuth.saveGame('arrow-escape', data)
========================================================= */
(function (global) {
  'use strict';

  const config = global.PUZZLINN_FIREBASE_CONFIG || {};
  const adminEmails = (global.PUZZLINN_ADMIN_EMAILS || []).map(e => String(e).trim().toLowerCase());
  const configured = !!(config.apiKey && config.projectId && config.appId && global.firebase);

  const listeners = [];
  let state = {
    ready: !configured, // 설정이 없으면 바로 '준비 완료(게스트)'
    configured,
    user: null, // { uid, email, displayName, photoURL }
    profile: null, // users/{uid} 문서
    needsSignup: false, // 처음 로그인한 사람 → 회원가입(닉네임) 필요
    isAdmin: false
  };

  let auth = null;
  let db = null;

  function emit() {
    listeners.forEach(cb => {
      try {
        cb(state);
      } catch (err) {
        console.error('[PuzzlinnAuth] listener error', err);
      }
    });
  }

  function setState(patch) {
    state = Object.assign({}, state, patch);
    emit();
  }

  function onChange(cb) {
    listeners.push(cb);
    if (state.ready) cb(state);
    return () => {
      const i = listeners.indexOf(cb);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function userDoc(uid) {
    return db.collection('users').doc(uid);
  }

  function gameDoc(uid, gameId) {
    return userDoc(uid).collection('games').doc(gameId);
  }

  async function handleUser(fbUser) {
    if (!fbUser) {
      setState({ ready: true, user: null, profile: null, needsSignup: false, isAdmin: false });
      return;
    }
    const user = {
      uid: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || '',
      photoURL: fbUser.photoURL || ''
    };
    const isAdmin = !!user.email && adminEmails.includes(user.email.toLowerCase());
    let profile = null;
    try {
      const snap = await userDoc(user.uid).get();
      if (snap.exists) {
        profile = snap.data();
        userDoc(user.uid)
          .set({ lastLoginAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
          .catch(() => {});
      }
    } catch (err) {
      console.error('[PuzzlinnAuth] 프로필 불러오기 실패', err);
    }
    setState({ ready: true, user, profile, needsSignup: !profile, isAdmin });
  }

  /* 회원가입: 첫 로그인 뒤 닉네임을 받아 users/{uid} 문서를 만듭니다. */
  async function completeSignup(nickname) {
    if (!state.user) throw new Error('not-signed-in');
    const clean = String(nickname || '').trim().slice(0, 12) || state.user.displayName || (global.T ? global.T('플레이어') : '플레이어');
    const ts = firebase.firestore.FieldValue.serverTimestamp();
    const profile = {
      nickname: clean,
      email: state.user.email,
      photoURL: state.user.photoURL,
      createdAt: ts,
      lastLoginAt: ts
    };
    await userDoc(state.user.uid).set(profile, { merge: true });
    setState({ profile: Object.assign({}, profile, { createdAt: new Date() }), needsSignup: false });
  }

  async function signIn() {
    if (!configured) {
      const err = new Error('firebase-not-configured');
      err.code = 'firebase-not-configured';
      throw err;
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await auth.signInWithPopup(provider);
    } catch (err) {
      // 팝업이 막힌 브라우저(일부 모바일 인앱 브라우저 등)는 페이지 이동 방식으로 재시도
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        await auth.signInWithRedirect(provider);
        return;
      }
      throw err;
    }
  }

  function signOut() {
    return configured ? auth.signOut() : Promise.resolve();
  }

  async function loadGame(gameId) {
    if (!configured || !state.user) return null;
    const snap = await gameDoc(state.user.uid, gameId).get();
    return snap.exists ? snap.data() : null;
  }

  // 같은 게임 저장이 짧은 시간에 여러 번 들어오면 마지막 것만 보냅니다.
  const saveTimers = {};
  const pending = {};
  function saveGame(gameId, data) {
    if (!configured || !state.user) return Promise.resolve();
    const uid = state.user.uid;
    pending[gameId] = { uid, data };
    clearTimeout(saveTimers[gameId]);
    return new Promise(resolve => {
      saveTimers[gameId] = setTimeout(() => {
        const job = pending[gameId];
        delete pending[gameId];
        if (!job) return resolve();
        gameDoc(job.uid, gameId)
          .set(Object.assign({}, job.data, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() }))
          .then(resolve)
          .catch(err => {
            console.error('[PuzzlinnAuth] 저장 실패', err);
            resolve();
          });
      }, 600);
    });
  }

  // 창을 닫기 직전에 밀린 저장이 있으면 바로 보냅니다.
  function flushSaves() {
    Object.keys(pending).forEach(gameId => {
      const job = pending[gameId];
      delete pending[gameId];
      clearTimeout(saveTimers[gameId]);
      gameDoc(job.uid, gameId)
        .set(Object.assign({}, job.data, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() }))
        .catch(() => {});
    });
  }

  if (configured) {
    try {
      firebase.initializeApp(config);
      auth = firebase.auth();
      db = firebase.firestore();
      auth.getRedirectResult().catch(err => console.warn('[PuzzlinnAuth] redirect', err));
      auth.onAuthStateChanged(u => {
        handleUser(u);
      });
      global.addEventListener('pagehide', flushSaves);
    } catch (err) {
      console.error('[PuzzlinnAuth] Firebase 초기화 실패', err);
      state = Object.assign({}, state, { configured: false, ready: true });
    }
  }

  global.PuzzlinnAuth = {
    onChange,
    signIn,
    signOut,
    completeSignup,
    loadGame,
    saveGame,
    getState: () => state,
    isConfigured: () => state.configured,
    isAdmin: () => state.isAdmin
  };
})(window);
