const env = require('../config/env');

/**
 * Revoke refresh token at Cognito /oauth2/revoke
 * Works with or without client secret.
 */
async function revokeRefreshToken(refreshToken) {
  if (!refreshToken) {
    console.warn('[revoke] No refresh token cookie found');
    return;
  }

  const url = `https://${env.COGNITO_DOMAIN}/oauth2/revoke`;
  const hasSecret = Boolean(env.COGNITO_CLIENT_SECRET);
  const body = new URLSearchParams({
    token: refreshToken,
    token_type_hint: 'refresh_token',
    ...(hasSecret ? {} : { client_id: env.COGNITO_CLIENT_ID }),
  });
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    ...(hasSecret
      ? { Authorization: 'Basic ' + Buffer.from(`${env.COGNITO_CLIENT_ID}:${env.COGNITO_CLIENT_SECRET}`).toString('base64') }
      : {}),
  };

  const resp = await fetch(url, { method: 'POST', headers, body });
  const txt = await resp.text().catch(() => '');
  console.log('[revoke] status=', resp.status, 'body=', txt || '<empty>');
  if (!resp.ok) {
    console.error('[revoke] failed', resp.status, txt);
  }
}

/** Build Hosted UI /logout URL */
function buildLogoutUrl() {
  const base = `https://${env.COGNITO_DOMAIN}`;
  const u = new URL(`${base}/logout`);
  u.searchParams.set('client_id', env.COGNITO_CLIENT_ID);
  u.searchParams.set('logout_uri', env.COGNITO_LOGOUT_URL);  // ensure this is in Allowed sign-out URLs
  return u.toString();
}

module.exports = { revokeRefreshToken, buildLogoutUrl };