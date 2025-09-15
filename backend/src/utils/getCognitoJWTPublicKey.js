// const jwksClient = require('jwks-rsa');

// async function getCognitoJWTPublicKey(jwksUri) {
//   const client = jwksClient({ jwksUri });
//   // You can return client here and have your verify util use it.
//   console.log("client", client);
//   return client;
// }

// // client JwksClient {
// //   options: {
// //     rateLimit: false,
// //     cache: true,
// //     timeout: 30000,
// //     jwksUri: 'https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_QJTDIvV3R/.well-known/jwks.json'
// //   },
// //   getSigningKey: [Function (anonymous)]
// // }


// module.exports = { getCognitoJWTPublicKey };




// utils/getCognitoJWTPublicKey.js
const jwksClient = require("jwks-rsa");

async function getCognitoJWTPublicKey(jwksUri) {
  const client = jwksClient({ jwksUri });

  // return a function that jwt.verify can use
  return function getKey(header, callback) {
    client.getSigningKey(header.kid, (err, key) => {
      if (err) return callback(err);
      const signingKey = key.getPublicKey(); // PEM string
      callback(null, signingKey);
    });

    
  };
}

module.exports = { getCognitoJWTPublicKey };





// BEFORE: 
// const getCognitoJWTPublicKey = async (tokenSigningKeyUrl) => {
//     const res = await fetch(tokenSigningKeyUrl);
//     const data = await res.json();
//     const jwtSigningKey = createPublicKey({ format: 'jwk', key: data.keys[1] }).export({ format: 'pem', type: 'spki' })
//     return jwtSigningKey
// }