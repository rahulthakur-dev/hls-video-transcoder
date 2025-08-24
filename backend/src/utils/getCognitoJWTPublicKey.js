const jwksClient = require('jwks-rsa');

async function getCognitoJWTPublicKey(jwksUri) {
  const client = jwksClient({ jwksUri });
  // You can return client here and have your verify util use it.
  return client;
}

module.exports = { getCognitoJWTPublicKey };

// BEFORE: 
// const getCognitoJWTPublicKey = async (tokenSigningKeyUrl) => {
//     const res = await fetch(tokenSigningKeyUrl);
//     const data = await res.json();
//     const jwtSigningKey = createPublicKey({ format: 'jwk', key: data.keys[1] }).export({ format: 'pem', type: 'spki' })
//     return jwtSigningKey
// }