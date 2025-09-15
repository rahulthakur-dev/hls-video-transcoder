// File: src/config/oidc.js

// This destructuring is the standard way to get the Issuer class.

// const { URL } = require('url');
// const env = require('./env');
// const { getCognitoJWTPublicKey } = require('../utils/getCognitoJWTPublicKey');

// let oidcClient;
// let discoveredConfig;
// let jwtSigningKeyResolver;

// // File: src/config/oidc.js

// let Issuer;
// (async () => {
//   ({ Issuer } = await import('openid-client'));
// })();


// async function initOIDC() {
//   try {
//     if (!Issuer) {
//       ({ Issuer } = await import('openid-client'));
//     }

//     const issuerUrl = `https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`;
//     const issuer = await Issuer.discover(issuerUrl);

//     discoveredConfig = issuer;

//     oidcClient = new issuer.Client({
//       client_id: env.COGNITO_CLIENT_ID,
//       client_secret: env.COGNITO_CLIENT_SECRET,
//       redirect_uris: [env.COGNITO_CALLBACK_URL],
//       response_types: ['code'],
//     });

//     const jwksUri = new URL(issuerUrl + '/.well-known/jwks.json').href;
//     jwtSigningKeyResolver = getCognitoJWTPublicKey(jwksUri);

//     console.log('[oidc] OIDC initialization complete.');
//   } catch (error) {
//     console.error('[oidc] Failed to initialize OIDC:', error);
//     process.exit(1);
//   }
// }
// function getOIDC() {
//   if (!oidcClient) {
//     throw new Error('OIDC not initialized yet.');
//   }
//   return { client: oidcClient, config: discoveredConfig };
// }

// function getJwtSigningKey() {
//     if (!jwtSigningKeyResolver) {
//         throw new Error('OIDC not initialized yet.');
//     }
//     return jwtSigningKeyResolver;
// }

// module.exports = { initOIDC, getOIDC, getJwtSigningKey };


// // // config/oidc.js
// const oidc = require('openid-client');
// const env = require('./env');
// const { getCognitoJWTPublicKey } = require('../utils/getCognitoJWTPublicKey');

// let discoveredConfig;          // OpenID metadata / client config
// let jwtSigningKeyClient;       // JWKS client (or whatever your helper returns)

// async function initOIDC() {
//   const issuerUrl = new URL(`https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`);

//   // Discover endpoints & set up openid-client config (keeps your behavior)
//   discoveredConfig = await oidc.discovery(issuerUrl, env.COGNITO_CLIENT_ID, env.COGNITO_CLIENT_SECRET);

//   // Prepare JWKS client used by your verifyJWT
//   const jwksUri = issuerUrl.href + '/.well-known/jwks.json';
//   jwtSigningKeyClient = await getCognitoJWTPublicKey(jwksUri);

//   console.log('[oidc] discovery complete');
// }

// function getOIDC() {
//   if (!discoveredConfig) throw new Error('OIDC not initialized yet');
//   return { client: oidc, config: discoveredConfig };
// }

// function getJwtSigningKey() {
//   if (!jwtSigningKeyClient) throw new Error('OIDC not initialized yet');
//   return jwtSigningKeyClient;
// }

// module.exports = { initOIDC, getOIDC, getJwtSigningKey };


// config/oidc.js
// config/oidc.js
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



// // File: src/config/oidc.js

// const { URL } = require('url');
// const env = require('./env');
// const { getCognitoJWTPublicKey } = require('../utils/getCognitoJWTPublicKey');

// let jwtSigningKeyResolver;
// let discoveredConfig;
// async function initOIDC() {
//   try {
//     const issuerUrl = new URL(
//       `https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`
//     );

//     discoveredConfig = await oidc.discovery(issuerUrl, env.COGNITO_CLIENT_ID, env.COGNITO_CLIENT_SECRET);

//     const jwksUri = issuerUrl.href + '/.well-known/jwks.json';

//     // getCognitoJWTPublicKey likely returns a function or a client
//     // that can be used to get the key later.
//     jwtSigningKeyResolver = getCognitoJWTPublicKey(jwksUri);

//     console.log('[oidc] OIDC initialization complete. Signing key resolver is ready.');
//   } catch (error) {
//     console.error('[oidc] Failed to initialize OIDC:', error);
//     // Exit the process if OIDC config is critical for the app to run
//     process.exit(1);
//   }
// }

// function getOIDC() {
//   if (!discoveredConfig) throw new Error('OIDC not initialized yet');
//   return { client: oidc, config: discoveredConfig };
// }



// /**
//  * Returns the JWT signing key resolver.
//  * Throws an error if initOIDC() has not been called yet.
//  */
// function getJwtSigningKey() {
//   if (!jwtSigningKeyResolver) {
//     throw new Error('OIDC not initialized yet. Ensure initOIDC() is called at server startup.');
//   }
//   return jwtSigningKeyResolver;
// }

// module.exports = { initOIDC, getJwtSigningKey , getOIDC};