// utils.js
const jwt = require('jsonwebtoken');

/**
 * Verify a JWT using a PEM public key.
 * Returns the decoded claims on success, or false on failure.
 *
 * Call like: verfiyJWT(token, publicKey)
 */
const verfiyJWT = (jwtToken, publicKey) => {
  try {
    if (!jwtToken || !publicKey) return false;

    const decoded = jwt.verify(jwtToken, publicKey, {
      algorithms: ['RS256'],
      issuer: `https://cognito-idp.${process.env.AWS_REGION}.amazonaws.com/${process.env.COGNITO_USER_POOL_ID}`,
    });

    return decoded;
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return false;
  }
};

const getCurrentUrl = (req) => {
  const currentUrl = process.env.COGNITO_CALLBACK_URL + req['_parsedUrl'].search;
  return new URL(currentUrl);
};

module.exports = { getCurrentUrl, verfiyJWT };