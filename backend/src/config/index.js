const corsOptions = require('./cors-config');
const env = require('./env-config');

const config = {
    corsOptions,
    env
};

module.exports = config;