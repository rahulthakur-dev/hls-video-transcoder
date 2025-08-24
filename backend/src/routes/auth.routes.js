const express = require('express');
const  env  = require('../config/env');
const { getOIDC } = require('../config/oidc');
const { getCurrentUrl } = require('../utils');
const { revokeRefreshToken, buildLogoutUrl } = require('../services/cognito.service');

const router = express.Router();

// /login — optional force re-auth via ?force=true
router.get('/login', async (req, res) => {
  const { client, config } = getOIDC();
  const code_verifier = client.randomPKCECodeVerifier();
  const code_challenge = await client.calculatePKCECodeChallenge(code_verifier);
  const state = client.randomState();

  const parameters = {
    redirect_uri: env.COGNITO_CALLBACK_URL,
    code_challenge,
    code_challenge_method: 'S256',
    state,
    ...(req.query.force === 'true' ? { prompt: 'login', max_age: 0 } : {}),
  };

  const congnitoLoginURL = client.buildAuthorizationUrl(config, parameters).href;

  res.cookie('state', state, { httpOnly: true, signed: true });
  res.cookie('code_verifier', code_verifier, { httpOnly: true, signed: true });

  res.json({ congnitoLoginURL });
});

// /token — Authorization Code → Tokens
router.get('/token', async (req, res) => {
  try {
    const { client, config } = getOIDC();
    const { state, code_verifier } = req.signedCookies;

    const tokens = await client.authorizationCodeGrant(
      config,
      getCurrentUrl(req), // keep your original behavior
      { pkceCodeVerifier: code_verifier, expectedState: state },
    );

    // set cookies (same names as your original)
    res.cookie('ACCESS_TOKEN', tokens.access_token, { httpOnly: true, signed: true });
    res.cookie('REFRESH_TOKEN', tokens.refresh_token, { httpOnly: true, signed: true });
    res.cookie('ID_TOKEN', tokens.id_token);

    // cleanup
    res.clearCookie('state');
    res.clearCookie('code_verifier');

    // send full token payload (unchanged)
    res.send(tokens);
  } catch (err) {
    console.error('[token] error', err);
    res.status(500).send(err);
  }
});

// /logout — clear app cookies + return Hosted UI logout URL
router.post('/logout', async (req, res) => {
  try {
    // revoke if you want (reads your cookie name)
    const refreshToken = req.signedCookies?.REFRESH_TOKEN || req.cookies?.REFRESH_TOKEN;
    await revokeRefreshToken(refreshToken);

    // clear app cookies
    ['ID_TOKEN', 'ACCESS_TOKEN', 'REFRESH_TOKEN'].forEach((name) =>
      res.clearCookie(name, { httpOnly: true, sameSite: 'lax', secure: true })
    );

    // return URL to hit (GET) so Cognito clears its own cookie
    const logoutUrl = buildLogoutUrl();
    console.log('[logout] returning', logoutUrl);
    res.json({ logoutUrl });
  } catch (e) {
    console.error('[logout] error', e);
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;