/* ============================================================================
 * RoadSense V2 — Netlify Function: Server-Side Admin Authentication
 *
 * Verifies ADMIN_USERNAME and scrypt-hashed ADMIN_PASSWORD_HASH from
 * environment variables and issues a signed HMAC-SHA256 bearer token.
 * ============================================================================ */

const crypto = require('crypto');

function verifyScryptPassword(password, storedHash) {
  if (!storedHash || storedHash.indexOf(':') === -1) return false;
  const parts = storedHash.split(':');
  const salt = parts[0];
  const expectedHex = parts[1];
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payload, secret) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return data + '.' + sig;
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const envUser = process.env.ADMIN_USERNAME;
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  const tokenSecret = process.env.ADMIN_TOKEN_SECRET;

  if (!envUser || !envHash || !tokenSecret) {
    return {
      statusCode: 503,
      body: JSON.stringify({ error: 'Server authentication is not configured yet.' })
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (_) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body.' }) };
  }

  const username = String(body.username || '').trim();
  const password = String(body.password || '');

  const userBuf = Buffer.from(username);
  const expectedUserBuf = Buffer.from(envUser);
  const userMatch = userBuf.length === expectedUserBuf.length && crypto.timingSafeEqual(userBuf, expectedUserBuf);
  const passMatch = verifyScryptPassword(password, envHash);

  if (!userMatch || !passMatch) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: 'Invalid administrator username or password.' })
    };
  }

  const expiresAt = Date.now() + 8 * 3600 * 1000;
  const token = signToken({ sub: envUser, role: 'admin', exp: expiresAt }, tokenSecret);

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: envUser,
      token: token,
      expiresAt: expiresAt
    })
  };
};
