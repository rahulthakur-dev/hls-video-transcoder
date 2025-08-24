const { verfiyJWT } = require("./utils");
const User = require("./schema/user-schema");

const excludeAuthURLs = new Set(['/login', '/token'])

const authMiddleware = async (req, res, next) => {
    if (excludeAuthURLs.has(req.path)) {
        console.log("Bypassing JWT verification for" + req.path);
        next();
        return;
    }

    const { ACCESS_TOKEN: accessToken } = req.signedCookies;
    if (verfiyJWT(accessToken, jwtSigningKey)){
      console.log('hello');
        
    //     // ===== ADD: upsert user in MongoDB (idempotent) =====
        try {
          // decode JWT payload (no signature verify here—you're already calling verfiyJWT above)
          const payload = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64').toString());

          const {
            sub,
            email,
            email_verified,
            phone_number,
            name,
            picture,
          } = payload;

          console.log(payload);

          // ensure we have at least a stable key
          if (sub) {
            await connectMongo();
            await User.updateOne(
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
              { upsert: true }
            );
          } else {
            console.warn('JWT missing sub; skipping user upsert');
          }
        } catch (e) {
          console.warn('Mongo upsert (optional) failed:', e.message);
          // continue; do not change your existing behavior
        }
    //     // ===== END ADD =====
        console.log('hello2');

        next();
    }

    else res.status(401).send("Unauthenticated");
}

module.exports = authMiddleware;