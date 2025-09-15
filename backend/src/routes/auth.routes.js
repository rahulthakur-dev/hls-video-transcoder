const express = require('express');
const  env  = require('../config/env');
const { getOIDC } = require('../config/oidc');
const { getCurrentUrl } = require('../utils');
const { revokeRefreshToken, buildLogoutUrl } = require('../services/cognito.service');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// /login — optional force re-auth via ?force=true


router.get('/profile', (req, res) => {
  if (!req.user) return res.status(401).send('No user found');
  res.json({
    name: req.user.name,
    email: req.user.email,
    picture: req.user.picture,
    scope: 'openid profile email',
    lastLoginAt: req.user.lastLoginAt,
  });
});


// File: src/routes/auth.routes.js


// Import the generators utility
// const { generators } = require('openid-client');

// router.get('/login', async (req, res) => {
//   try {
//     const { client, config } = getOIDC();

//     // --- FIX IS HERE ---
//     // Use the 'generators' utility, not the 'client' instance
//     const code_verifier = generators.codeVerifier();
//     const state = generators.state();
//     // --- END OF FIX ---
    
//     // You need to save the code_verifier for the callback, a cookie is a good place
//     res.cookie('code_verifier', code_verifier, { httpOnly: true, signed: true });

//     const code_challenge = generators.codeChallenge(code_verifier);

//     const parameters = {
//       redirect_uri: env.COGNITO_CALLBACK_URL,
//       code_challenge,
//       code_challenge_method: 'S256',
//       state,
//       scope: 'openid profile email', // Make sure scope is here
//       ...(req.query.force === 'true' ? { prompt: 'login', max_age: 0 } : {}),
//     };

//     const congnitoLoginURL = client.authorizationUrl(parameters);

//     res.cookie('state', state, { httpOnly: true, signed: true });
    
//     // Instead of res.json, you should redirect the user's browser
//     res.redirect(congnitoLoginURL);

//   } catch (error) {
//     console.error('Error in /login route:', error);
//     res.status(500).send('Login initiation failed.');
//   }
// });

// ... your /callback route ...


// const crypto = require('crypto');
// router.get('/login', async (req, res) => {
//   const { client, config } = getOIDC();
//   const code_verifier = client.randomPKCECodeVerifier();
//   const code_challenge = await client.calculatePKCECodeChallenge(code_verifier);
//   const state = client.randomState();
//   const nonce = crypto.randomBytes(16).toString('hex');

//   const parameters = {
//     redirect_uri: env.COGNITO_CALLBACK_URL,
//     code_challenge,
//     code_challenge_method: 'S256',
//     state, 
//     ...(req.query.force === 'true' ? { prompt: 'login', max_age: 0 } : {}),
//   };

//   const congnitoLoginURL = client.buildAuthorizationUrl(config, parameters).href;

//   res.cookie('state', state, { httpOnly: true, signed: true });
//   res.cookie('code_verifier', code_verifier, { httpOnly: true, signed: true });
//    res.cookie('nonce', nonce, { httpOnly: true, signed: true }); 

//   res.json({ congnitoLoginURL });
// });

// // /token — Authorization Code → Tokens
// router.get('/token', async (req, res) => {
//   try {
//     const { client, config } = getOIDC();
//     const { state, code_verifier } = req.signedCookies;

//     const tokens = await client.authorizationCodeGrant(
//       config,
//       getCurrentUrl(req),
//       { pkceCodeVerifier: code_verifier, expectedState: state },
//     );


//     // set cookies (same names as your original)
//     res.cookie('ACCESS_TOKEN', tokens.access_token, { httpOnly: true, signed: true });
//     res.cookie('REFRESH_TOKEN', tokens.refresh_token, { httpOnly: true, signed: true });
//     res.cookie('ID_TOKEN', tokens.id_token);

//     // cleanup
//     res.clearCookie('state');
//     res.clearCookie('code_verifier');
//     res.clearCookie('nonce');

//     res.send(tokens);
//   } catch (err) {
//     console.error('[token] error', err);
//     res.status(500).send(err);
//   }
// });
const crypto = require('crypto');

router.get('/login', async (req, res) => {
  const { client, config } = getOIDC();
  const code_verifier = client.randomPKCECodeVerifier();
  const code_challenge = await client.calculatePKCECodeChallenge(code_verifier);
  const state = client.randomState();
  const nonce = crypto.randomBytes(16).toString('hex');

  const parameters = {
    redirect_uri: env.COGNITO_CALLBACK_URL,
    code_challenge,
    code_challenge_method: 'S256',
    state,
    nonce, // Include nonce in the authorization parameters
    ...(req.query.force === 'true' ? { prompt: 'login', max_age: 0 } : {}),
  };

  const congnitoLoginURL = client.buildAuthorizationUrl(config, parameters).href;

  res.cookie('state', state, { httpOnly: true, signed: true });
  res.cookie('code_verifier', code_verifier, { httpOnly: true, signed: true });
  res.cookie('nonce', nonce, { httpOnly: true, signed: true }); 

  res.json({ congnitoLoginURL });
});

// /token — Authorization Code → Tokens
router.get('/token', async (req, res) => {
  try {
    const { client, config } = getOIDC();
    const { state, code_verifier, nonce } = req.signedCookies;

    // Validate that we have all required values
    if (!state || !code_verifier || !nonce) {
      return res.status(400).json({ error: 'Missing required authentication state' });
    }

    // Use authorizationCodeGrant with proper nonce parameter
    const tokens = await client.authorizationCodeGrant(
      config,
      getCurrentUrl(req),
      { 
        pkceCodeVerifier: code_verifier, 
        expectedState: state,
        expectedNonce: nonce // This should match the nonce sent in the auth request
      },
    );

    // set cookies (same names as your original)
    res.cookie('ACCESS_TOKEN', tokens.access_token, { httpOnly: true, signed: true });
    if (tokens.refresh_token) {
      res.cookie('REFRESH_TOKEN', tokens.refresh_token, { httpOnly: true, signed: true });
    }
    res.cookie('ID_TOKEN', tokens.id_token);

    // cleanup
    res.clearCookie('state');
    res.clearCookie('code_verifier');
    res.clearCookie('nonce');

    res.json({
      success: true,
      tokens: {
        access_token: tokens.access_token,
        id_token: tokens.id_token,
        refresh_token: tokens.refresh_token,
        expires_in: tokens.expires_in
      }
    });
  } catch (err) {
    console.error('[token] error', err);
    
    // Provide more specific error handling
    if (err.code === 'OAUTH_JWT_CLAIM_COMPARISON_FAILED') {
      console.error('Nonce validation failed. Expected nonce:', req.signedCookies.nonce);
      return res.status(400).json({ 
        error: 'Authentication validation failed',
        details: 'Nonce mismatch - please try logging in again'
      });
    }
    
    if (err.message && err.message.includes('clientAuthentication')) {
      console.error('Client authentication error. Check your Cognito client credentials.');
      return res.status(500).json({
        error: 'Client configuration error',
        details: 'Please check your Cognito client settings'
      });
    }
    
    res.status(500).json({ error: 'Authentication failed', details: err.message });
  }
});
// Corrected backend route using the recommended client.callback() method
router.post('/callback2', async (req, res) => {
  try {
    const { client } = getOIDC();
    
    // Get the code and state from the frontend's POST request body
    const { code, state } = req.body;

    // Get the original state and verifier from the secure, httpOnly cookies
    const originalState = req.signedCookies.state;
    const codeVerifier = req.signedCookies.code_verifier;
    
    // The parameters the client.callback method needs
    const params = { code, state };
    const checks = {
      response_type: 'code',
      state: originalState,       // The library will verify this matches params.state
      code_verifier: codeVerifier // The library will use this for the PKCE check
    };

    // This single function handles the entire token exchange securely
    const tokenSet = await client.callback(env.COGNITO_CALLBACK_URL, params, checks);

    // Success!
    const claims = tokenSet.claims();
    console.log("Successfully got tokens. User name:", claims.name); // The name should be here now!

    // Set your session cookies
    res.cookie('ACCESS_TOKEN', tokenSet.access_token, { httpOnly: true, signed: true });
    res.cookie('ID_TOKEN', tokenSet.id_token, { httpOnly: true, signed: true });
    res.cookie('REFRESH_TOKEN', tokenSet.refresh_token, { httpOnly: true, signed: true });

    // Cleanup the single-use cookies
    res.clearCookie('state');
    res.clearCookie('code_verifier');
    
    res.json({ success: true, user: claims });

  } catch (err) {
    console.error('[callback] error', err);
    res.status(500).json({ error: 'Authentication failed', details: err.message });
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