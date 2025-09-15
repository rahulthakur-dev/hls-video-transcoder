const jwt = require('jsonwebtoken');

/**
 * Verify a JWT using a PEM public key or a key-resolver callback.
 * Returns the decoded claims on success, or false on failure.
 */
const verifyJWT = (jwtToken, getKey) => {
  return new Promise((resolve) => {
    if (!jwtToken || !getKey) return resolve(false);

    jwt.verify(
      jwtToken,
      getKey, // <-- this can be a function (for JWKS) or a string
      {
        algorithms: ['RS256'],
        issuer: `https://cognito-idp.${process.env.AWS_REGION}.amazonaws.com/${process.env.COGNITO_USER_POOL_ID}`,
      },
      (err, decoded) => {
        if (err) {
          console.error('JWT verification failed:', err.message);
          return resolve(false);
        }
        resolve(decoded);
      }
    );
  });
};

const getCurrentUrl = (req) => {
  const currentUrl = process.env.COGNITO_CALLBACK_URL + req['_parsedUrl'].search;
  return new URL(currentUrl);
};

module.exports = { getCurrentUrl, verifyJWT };