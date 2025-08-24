require('dotenv').config();

const env = {
    PORT: process.env.PORT || 3000,
    AWS_REGION: process.env.AWS_REGION,
    COOKIE_SECRET: process.env.COOKIE_SECRET,
    COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
    COGNITO_CLIENT_ID: process.env.COGNITO_CLIENT_ID,
    COGNITO_CLIENT_SECRET: process.env.COGNITO_CLIENT_SECRET,
    COGNITO_CALLBACK_URL: process.env.COGNITO_CALLBACK_URL,
    COGNITO_AUTH_ROLE_ARN: process.env.COGNITO_AUTH_ROLE_ARN,
    COGNITO_DOMAIN: process.env.COGNITO_DOMAIN,
};

module.exports = env;