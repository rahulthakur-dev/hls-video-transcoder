const { verifyJWT } = require('../utils.js');
const  User  = require('../schema/user-schema.js');
const { getJwtSigningKey } = require('../config/oidc');

const excludeAuthURLs = new Set(['/login', '/token', '/logout' ,'/callback', '/auth/callback']);

async function authMiddleware(req, res, next) {
  if (excludeAuthURLs.has(req.path)) return next();

  try {
    console.log("hasdfzx",req.signedCookies);
    const { ACCESS_TOKEN: accessToken } = req.signedCookies || {};
    console.log("accessToken",accessToken);

    const { ID_TOKEN: idToken } = req.cookies;
    console.log("hello",req.cookies.ID_TOKEN);
    if (!accessToken) return res.status(401).send("Unauthenticated3");


    const decoded = await verifyJWT(accessToken, getJwtSigningKey());
    if (!decoded) return res.status(401).send("Unauthenticated2");


    // Upsert user
    // const { sub, email, email_verified, phone_number, name, picture } = decoded;
      const payload = JSON.parse(
        Buffer.from(idToken.split('.')[1], 'base64').toString()
      );

  //       {
  //   at_hash: 'UE76LhNBzdH7JwfIqlZW4A',
  //   sub: 'a1a38d7a-30b1-700f-a55c-cc61dc37e4f2',
  //   email_verified: true,
  //   iss: 'https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_QJTDIvV3R',
  //   'cognito:username': 'a1a38d7a-30b1-700f-a55c-cc61dc37e4f2',
  //   origin_jti: 'f6a74c4c-2697-419c-bab4-89e652b764a5',
  //   aud: '7s7qbv582m2o65p1v8q27p7rjl',
  //   event_id: 'be76ecae-0f43-42cb-b92f-1efc15a549d0',
  //   token_use: 'id',
  //   auth_time: 1757570773,
  //   exp: 1757574373,
  //   iat: 1757570773,
  //   jti: '090e3377-a5fa-443c-b472-4ab9f8e9c6de',
  //   email: 'rahulthakur.developer@gmail.com'
  // }

      const {
        sub,
        email,
        email_verified,
        phone_number,
        name,
        picture,
      } = payload;


//     console.log(decoded);

//     {
//   sub: 'a1a38d7a-30b1-700f-a55c-cc61dc37e4f2',
//   iss: 'https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_QJTDIvV3R',
//   version: 2,
//   client_id: '7s7qbv582m2o65p1v8q27p7rjl',
//   origin_jti: 'f6a74c4c-2697-419c-bab4-89e652b764a5',
//   event_id: 'be76ecae-0f43-42cb-b92f-1efc15a549d0',
//   token_use: 'access',
//   scope: 'phone openid email',
//   auth_time: 1757570773,
//   exp: 1757574373,
//   iat: 1757570773,
//   jti: '3863530c-c593-4006-a009-9f8656d3a448',
//   username: 'a1a38d7a-30b1-700f-a55c-cc61dc37e4f2'
// }

    if (sub) {
      const result = await User.findOneAndUpdate(
        { sub },
        {
          $setOnInsert: { sub, createdAt: new Date() },
          $set: {
            email: email || null,
            email_verified: !!email_verified,
            phone_number: phone_number || null,
            name: name || null,
            picture: picture || null,
            lastLoginAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      req.user = result;
    } else {
      console.warn('JWT missing sub; skipping user upsert');
      req.user = null;
    }

    return next();
  } catch (e) {
    console.error('[authMiddleware]', e);
    return res.status(401).send('Unauthenticated');
  }
}

module.exports = authMiddleware;