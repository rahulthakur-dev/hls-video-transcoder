const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const connectDB = require('./config/mongo-config');
const  env  = require('./config/env');
const { initOIDC } = require('./config/oidc');
const authMiddleware = require('./middleware/authMiddleware');

const authRoutes = require('./routes/auth.routes');
const appRoutes = require('./routes/app.routes');

(async () => {
  await connectDB();
  await initOIDC();
})().catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});

const app = express();

// CORS
const corsOptions = {
  origin: env.ALLOWED_ORIGINS,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Custom-Header'],
  credentials: true,
  maxAge: 10,
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(corsOptions));
app.use(cookieParser(env.COOKIE_SECRET));

// Your auth middleware (kept)
app.use(authMiddleware);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Routes
app.use(authRoutes);
app.use(appRoutes);

const { generateCdnUrl } = require('./secrets/generateCloudflareSecret');


app.post('/api/generate-cdn', async (req, res) => {
  const { address, ttlSeconds } = req.body;
  console.log(">>> Generating CDN URL for address:", address, "with ttlSeconds:", ttlSeconds);
  if (!address) {
    return res.status(400).json({ error: 'Missing address' });
  }
  // Default to 1 hour if ttlSeconds not provided
  const expires = Number.isInteger(ttlSeconds) ? ttlSeconds : 3600;
  try {
    const cdnUrl = await generateCdnUrl(address, expires);
    res.json({ url: cdnUrl, expiresIn: expires });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Start
app.listen(env.PORT, () => {
  console.log('Server started on port', env.PORT);
  console.log('Cognito domain:', env.COGNITO_DOMAIN);
});
