// config/oidc.js
const oidc = require('openid-client');
const env = require('./env');
const { getCognitoJWTPublicKey } = require('../utils/getCognitoJWTPublicKey');

let discoveredConfig;          // OpenID metadata / client config
let jwtSigningKeyClient;       // JWKS client (or whatever your helper returns)

async function initOIDC() {
  const issuerUrl = new URL(`https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`);

  // Discover endpoints & set up openid-client config (keeps your behavior)
  discoveredConfig = await oidc.discovery(issuerUrl, env.COGNITO_CLIENT_ID, env.COGNITO_CLIENT_SECRET);

  // Prepare JWKS client used by your verifyJWT
  const jwksUri = issuerUrl.href + '/.well-known/jwks.json';
  jwtSigningKeyClient = await getCognitoJWTPublicKey(jwksUri);

  console.log('[oidc] discovery complete');
}

function getOIDC() {
  if (!discoveredConfig) throw new Error('OIDC not initialized yet');
  return { client: oidc, config: discoveredConfig };
}

function getJwtSigningKey() {
  if (!jwtSigningKeyClient) throw new Error('OIDC not initialized yet');
  return jwtSigningKeyClient;
}

module.exports = { initOIDC, getOIDC, getJwtSigningKey };