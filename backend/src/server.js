require('dotenv').config();
const { v4: uuidv4 } = require('uuid');

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const client = require('openid-client');
const Config = require('./config');
const connectDB = require('./config/mongo-config');

connectDB();

const authMiddleware = require('./authMiddleware');
const { getCurrentUrl, getCognitoJWTPublicKey } = require('./utils');
const { generateCdnUrl } = require('./secrets/generateCloudflareSecret');

// ============================================
//  Environment
// ============================================
const {
  PORT,
  AWS_REGION,
  COGNITO_USER_POOL_ID,
  COGNITO_CLIENT_ID,
  COGNITO_CLIENT_SECRET,
  COGNITO_CALLBACK_URL,
  COOKIE_SECRET,
  COGNITO_DOMAIN,     // e.g. 'yourapp.auth.ap-south-1.amazoncognito.com'
  FRONTEND_URL        // e.g. 'http://localhost:5173'
} = Config.env;


console.log(COGNITO_DOMAIN);

// ============================================
//  Globals
// ============================================
global.jwtSigningKey;
let config;

// ============================================
//  OIDC Discovery & JWKS Fetch
//  (runs once on startup; keeps logic intact)
// ============================================
async function initializeServer() {
  // Initialize OpenID Client
  let server = new URL(`https://cognito-idp.${AWS_REGION}.amazonaws.com/${COGNITO_USER_POOL_ID}`);
  let clientId = COGNITO_CLIENT_ID;
  let clientSecret = COGNITO_CLIENT_SECRET;

  config = await client.discovery(
    server,
    clientId,
    clientSecret,
  );

  // Fetch PEM Key to verify ACCESS Token
  jwtSigningKey = await getCognitoJWTPublicKey(server.href + '/.well-known/jwks.json ');
}
initializeServer().catch(console.error);

// ============================================
//  App Instance & Core Middleware
// ============================================
const app = express();

// List of allowed origins
const allowedOrigins = ['http://localhost:5173'];

// CORS middleware (kept as-is)
const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Custom-Header'],
  credentials: true,
  maxAge: 10,
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(corsOptions));
app.use(cookieParser(COOKIE_SECRET));
app.use(authMiddleware); // (disabled, as in original)


// --------------------------------------------
// Helpers: revoke refresh token & global sign-out
// --------------------------------------------
async function revokeRefreshToken(refreshToken) {
  if (!refreshToken) return;
  const url = `https://${COGNITO_DOMAIN}/oauth2/revoke`;
  const auth = Buffer.from(`${COGNITO_CLIENT_ID}:${COGNITO_CLIENT_SECRET}`).toString('base64');
  const body = new URLSearchParams({
    token: refreshToken,
    token_type_hint: 'refresh_token',
  });

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  // 200 means success; Cognito returns 200 even if token is already invalid
  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    console.error('Failed to revoke refresh token:', resp.status, text);
  }
}

// --------------------------------------------
// /login — add optional force re-auth
// --------------------------------------------
app.get('/login', async (req, res) => {
  const code_verifier = client.randomPKCECodeVerifier();
  const code_challenge = await client.calculatePKCECodeChallenge(code_verifier);
  const state = client.randomState();

  const parameters = {
    redirect_uri: COGNITO_CALLBACK_URL,
    code_challenge,
    code_challenge_method: 'S256',
    state,
    ...(req.query.force === 'true' ? { prompt: 'login', max_age: 0 } : {}),
  };

  const congnitoLoginURL = client.buildAuthorizationUrl(config, parameters).href;

  res.cookie('state', state, { httpOnly: true, signed: true });
  res.cookie('code_verifier', code_verifier, { httpOnly: true, signed: true });

  res.send(JSON.stringify({ congnitoLoginURL }));
});


// ============================================
//  Routes: Auth - /token (Authorization Code → Tokens)
// ============================================
app.get('/token', async (req, res) => {
  try {
    const { state, code_verifier } = req.signedCookies;

    let tokens = await client.authorizationCodeGrant(
      config,
      getCurrentUrl(req),
      {
        pkceCodeVerifier: code_verifier,
        expectedState: state,
      },
    );

    // Set cookies (same names & options retained)
    res.cookie('ACCESS_TOKEN', tokens.access_token, { httpOnly: true, signed: true });
    res.cookie('REFRESH_TOKEN', tokens.refresh_token, { httpOnly: true, signed: true });
    res.cookie('ID_TOKEN', tokens.id_token);

    // Cleanup temp cookies
    res.clearCookie('state');
    res.clearCookie('code_verifier');

    // Send full token payload (unchanged)
    res.send(tokens);
  } catch (err) {
    console.error("EROOR", err);
    res.status(500).send(err);
  }
});


// --- Helpers: revoke refresh token (Cognito OAuth2 revoke) ---
async function revokeRefreshToken(refreshToken) {
  if (!refreshToken) {
    console.warn('[revoke] No refresh token cookie found');
    return;
  }

  const url = `https://${COGNITO_DOMAIN}/oauth2/revoke`;
  const hasSecret = Boolean(COGNITO_CLIENT_SECRET);
  const body = new URLSearchParams({
    token: refreshToken,
    token_type_hint: 'refresh_token',
    // If no client secret, AWS allows client_id in the body
    ...(hasSecret ? {} : { client_id: COGNITO_CLIENT_ID }),
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    ...(hasSecret
      ? { 'Authorization': 'Basic ' + Buffer.from(`${COGNITO_CLIENT_ID}:${COGNITO_CLIENT_SECRET}`).toString('base64') }
      : {}),
  };

  console.log('[revoke] POST', url, 'hasSecret=', hasSecret);
  const resp = await fetch(url, { method: 'POST', headers, body });

  const txt = await resp.text().catch(() => '');
  console.log('[revoke] status=', resp.status, 'body=', txt || '<empty>');
  if (!resp.ok) {
    throw new Error(`Refresh token revoke failed: ${resp.status} ${txt}`);
  }
  // Note: Cognito returns 200 even if token already invalid.
}



// ============================================
//  Routes: Demo - /todos (role-based list)
// ============================================
app.get('/todos', (req, res) => {
  const todos = ['task1', 'task2', 'task3'];
  const adminTodos = ['adminTask1', 'admiTask2', 'adminTask3'];

  const isAdmin = JSON.parse(
    Buffer.from(req?.signedCookies?.ACCESS_TOKEN?.split('.')[1], 'base64')?.toString('utf8')
  )['cognito:groups']?.includes('Admin');

  res.send(isAdmin ? adminTodos : todos);
});

// ============================================
//  Routes: Recording - /init_recording
// ============================================
app.post('/init_recording', (req, res) => {
  const session_id = uuidv4();
  res.json({ session_id });
});

// ============================================
//  Routes: CDN Signed URL - /api/generate-cdn
// ============================================
app.post('/api/generate-cdn', async (req, res) => {
  const { address, ttlSeconds } = req.body;
  console.log('>>> Generating CDN URL for address:', address, 'with ttlSeconds:', ttlSeconds);

  if (!address) {
    return res.status(400).json({ error: 'Missing address' });
  }

  // Default to 1 hour if ttlSeconds not provided
  const expires = Number.isInteger(ttlSeconds) ? ttlSeconds : 3600;

  try {
    const cdnUrl = await generateCdnUrl(address, expires);
    res.json({ url: cdnUrl, expiresIn: expires });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const base = `https://${COGNITO_DOMAIN}`; // e.g. ap-south-1qjtdivv3r.auth.ap-south-1.amazoncognito.com

const logoutEndpoint = `${base}/logout`;

console.log("logoutEndpoint", logoutEndpoint)
const LOGOUT_URI = `http://localhost:5173`;

app.post('/logout', async (req, res) => {
  const refreshToken = req.cookies['refresh_token'];

  // (1) Optional: revoke refresh token if app client has revocation enabled (recommended)
  // AWS /oauth2/revoke revokes the refresh token and any access tokens derived from it.  [oai_citation:4‡AWS Documentation](https://docs.aws.amazon.com/cognito/latest/developerguide/revocation-endpoint.html?utm_source=chatgpt.com)
  if (refreshToken && ENABLE_TOKEN_REVOCATION === 'true') {
    try {
      await axios.post(
        revokeEndpoint,
        qs.stringify({ token: refreshToken, client_id: COGNITO_CLIENT_ID }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            ...clientAuthHeader(), // AWS requires client auth for revocation
          },
        }
      );
    } catch (e) {
      // Log and continue; we still clear cookies and hit /logout
      console.warn('Revocation failed (continuing):', e.response?.data || e.message);
    }
  }

  // (Alternative to revocation): GlobalSignOut invalidates tokens for this user (needs access token & IAM perms).  [oai_citation:5‡AWS Documentation](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_GlobalSignOut.html?utm_source=chatgpt.com)
  // You could call AWS SDK's GlobalSignOut here if you prefer that path.

  // (2) Clear app cookies
  ['ID_TOKEN', 'ACCESS_TOKEN', 'REFRESH_TOKEN'].forEach((name) =>
    res.clearCookie(name, { httpOnly: true, sameSite: 'lax', secure: true })
  );

  // (3) Build Hosted UI /logout URL. Cognito determines *which user* from the Hosted UI session cookie in the browser,
  // so we just redirect the browser there with client_id + logout_uri.  [oai_citation:6‡AWS Documentation](https://docs.aws.amazon.com/cognito/latest/developerguide/logout-endpoint.html?utm_source=chatgpt.com)
  const url = new URL(logoutEndpoint);
  url.searchParams.set('client_id', COGNITO_CLIENT_ID);
  url.searchParams.set('logout_uri', LOGOUT_URI); // must be whitelisted in Allowed sign-out URLs  [oai_citation:7‡AWS Documentation](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-client-apps.html?utm_source=chatgpt.com)
  console.log('RETURNING logoutUrl =>', url.href.toString());
  res.json({ logoutUrl: url.href.toString() });
});


// ============================================
//  Server Start
// ============================================
app.listen(PORT, () => {
  console.log('Server Started on port ' + PORT);
});