/* =========================================================
   Puzzlinn — 해킹 시도 기록 (api/trap.js, Vercel 함수)
   ---------------------------------------------------------
   - 우리 사이트에 없는데 해킹 로봇이 자주 찔러 보는 주소(/.env, /wp-login.php …)를
     vercel.json 이 이 함수로 보내요. 함수는 횟수만 세고 "없는 페이지(404)"로 답해요.
   - 관리자 화면을 관리자가 아닌 사람이 열었을 때도 admin-guard.js 가 여기로 알려요.
   - 저장: Firestore security_daily/{YYYY-MM-DD} (한국 시간)
       n 전체 횟수 / k.{종류} / c.{나라 코드} / h.{시} / last 마지막 시각
   - IP 주소나 브라우저 정보는 저장하지 않아요.
   - 공격이 몰려도 Firestore 무료 쓰기 한도를 다 쓰지 않도록, 10초 동안의 횟수를
     모아서 한 번에 더해요. 그래서 실제보다 조금 적게 기록될 수 있어요.
========================================================= */
'use strict';

const PROJECT_ID = 'puzzlinn-3a129'; // firebase-config.js 의 projectId 와 같아야 해요
const LIVE_HOSTS = ['puzzlinn.com', 'www.puzzlinn.com'];
// firestore.rules 의 security_daily 목록과 같아야 해요
const KINDS = ['git', 'secret', 'wp', 'db', 'backup', 'login', 'exploit', 'admin_guest', 'admin_member'];
const FLUSH_MS = 10000;
const MAX_BATCH = 500; // 규칙에서 한 번에 더할 수 있는 최대값

const NAME = `projects/${PROJECT_ID}/databases/(default)/documents`;

let pending = null;
let lastFlush = 0;

function kstNow() {
  const iso = new Date(Date.now() + 9 * 3600000).toISOString();
  return { day: iso.slice(0, 10), hour: iso.slice(11, 13) };
}

function add(kind, country) {
  const { day, hour } = kstNow();
  if (!pending || pending.day !== day) pending = { day, n: 0, counts: {} };
  pending.n += 1;
  [`k.${kind}`, `c.${country}`, `h.\`${hour}\``].forEach(path => {
    pending.counts[path] = (pending.counts[path] || 0) + 1;
  });
}

function buildWrite(batch) {
  const inc = (fieldPath, n) => ({ fieldPath, increment: { integerValue: String(n) } });
  return {
    writes: [
      {
        update: { name: `${NAME}/security_daily/${batch.day}`, fields: {} },
        updateMask: { fieldPaths: [] },
        updateTransforms: [
          inc('n', batch.n),
          ...Object.entries(batch.counts).map(([path, n]) => inc(path, n)),
          { fieldPath: 'last', setToServerValue: 'REQUEST_TIME' }
        ]
      }
    ]
  };
}

async function flush() {
  const batch = pending;
  pending = null;
  lastFlush = Date.now();
  const origin = process.env.FIRESTORE_ORIGIN || 'https://firestore.googleapis.com';
  try {
    const res = await fetch(`${origin}/v1/${NAME}:commit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildWrite(batch)),
      signal: AbortSignal.timeout(2500)
    });
    if (!res.ok) console.warn('[trap] 기록 실패', res.status);
  } catch (err) {
    console.warn('[trap] 기록 실패', err && err.name);
  }
}

module.exports = async function handler(req, res) {
  const kind = new URL(req.url, 'http://localhost').searchParams.get('k') || (req.query && req.query.k);
  res.setHeader('Cache-Control', 'no-store');

  // 관리자 보안 화면이 "기록 기능이 켜져 있는지" 확인할 때
  if (kind === 'ping') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end('{"ok":true}');
    return;
  }

  const host = String(req.headers.host || '').toLowerCase();
  if (LIVE_HOSTS.includes(host) && KINDS.includes(kind)) {
    const raw = String(req.headers['x-vercel-ip-country'] || '');
    add(kind, /^[A-Z]{2}$/.test(raw) ? raw : 'ZZ');
    if (Date.now() - lastFlush >= FLUSH_MS || pending.n >= MAX_BATCH) await flush();
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Not Found');
};
