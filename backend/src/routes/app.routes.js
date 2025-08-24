const express = require('express');
const { generateCdnUrl } = require('../secrets/generateCloudflareSecret');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Demo - /todos (role-based list)
router.get('/todos', (req, res) => {
  const access = req?.signedCookies?.ACCESS_TOKEN;
  const isAdmin = access
    ? JSON.parse(Buffer.from(access.split('.')[1], 'base64')?.toString('utf8'))['cognito:groups']?.includes('Admin')
    : false;

  const todos = ['task1', 'task2', 'task3'];
  const adminTodos = ['adminTask1', 'admiTask2', 'adminTask3'];
  res.send(isAdmin ? adminTodos : todos);
});

// Recording - /init_recording
router.post('/init_recording', (req, res) => {
  const session_id = uuidv4();
  res.json({ session_id });
});

// CDN Signed URL - /api/generate-cdn
router.post('/api/generate-cdn', async (req, res) => {
  const { address, ttlSeconds } = req.body;
  if (!address) return res.status(400).json({ error: 'Missing address' });
  const expires = Number.isInteger(ttlSeconds) ? ttlSeconds : 3600;

  try {
    const cdnUrl = await generateCdnUrl(address, expires);
    res.json({ url: cdnUrl, expiresIn: expires });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;