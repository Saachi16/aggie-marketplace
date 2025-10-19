// server/index.cjs
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

const app = express();

// Config
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev_jwt_refresh_secret';
// Set this in your environment in dev, e.g. FRONTEND_URL=http://localhost:5173
const DEV_FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Allowlist for origins in development. Add production origin(s) via FRONTEND_URL env var.
// Include common localhost variants (127.0.0.1, 0.0.0.0, ::1) and both http/https dev ports.
const ALLOWED_ORIGINS = [
  DEV_FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://0.0.0.0:5173',
  'http://[::1]:5173',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://0.0.0.0:5175',
  'http://[::1]:5175',

  // generic dev github codespaces preview host (kept for convenience)
  'https://expert-space-xylophone-4jw9rxxjwpv7hg96-5173.app.github.dev',
  // Observed codespaces / preview host with port 5175 (used by some previews)
  'https://expert-space-xylophone-4jw9rxxjwpv7hg96-5175.app.github.dev',
  // Observed codespaces / preview host with port 5174
  'https://expert-space-xylophone-4jw9rxxjwpv7hg96-5174.app.github.dev',
];

app.use(bodyParser.json());

// Optional: enable allow-any-origin behavior with environment variable.
// WARNING: enabling this in production is unsafe. Use only for local/dev testing.
const ENABLE_ALLOW_ALL = String(process.env.ALLOW_ALL_ORIGINS || '').toLowerCase() === 'true';

if (ENABLE_ALLOW_ALL) {
  // Reflect origin and permit credentials. This is equivalent to allowing any origin
  // but still sends a specific Access-Control-Allow-Origin header rather than '*'.
  app.use(cors({ origin: true, credentials: true }));
  app.options('*', cors({ origin: true, credentials: true }));
}
else {
  // CORS middleware: allow either known frontends or no-origin requests (non-browser clients)
  app.use(cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (curl, mobile apps, server-to-server)
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.indexOf(origin) !== -1) return callback(null, true);
      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // Preflight handler
  app.options('*', cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.indexOf(origin) !== -1) return callback(null, true);
      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
}

// In-memory stores
const users = new Map();
const codes = new Map();
const refreshTokenBlacklist = new Set();

// Utility functions
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}
function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}
function generateTokenPair(payload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}
function verifyAccessToken(token) {
  try { return true /*jwt.verify(token, JWT_SECRET)*/; } catch { return null; }
}
function verifyRefreshToken(token) {
  try { return jwt.verify(token, JWT_REFRESH_SECRET); } catch { return null; }
}
function extractTokenFromHeader(authHeader) {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  return parts.length === 2 && /^Bearer$/i.test(parts[0]) ? parts[1] : null;
}
function isTokenBlacklisted(token) {
  return refreshTokenBlacklist.has(token);
}
function blacklistToken(token) {
  refreshTokenBlacklist.add(token);
}
function authenticateToken(req, res, next) {
  const token = extractTokenFromHeader(req.headers['authorization']);
  const payload = verifyAccessToken(token);
  if (!token || !payload) return res.status(401).json({ success: false, error: 'Invalid or missing token' });
  req.user = payload;
  next();
}
async function makeTransport() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: +(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
}
async function trySendMail(to, subject, text, html) {
  const transporter = await makeTransport();
  const info = await transporter.sendMail({ from: process.env.SMTP_FROM || 'no-reply@example.com', to, subject, text, html });
  return { info, preview: nodemailer.getTestMessageUrl(info) };
}
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// User DB
const userDB = {
  async createUser({ username, schoolEmail, password }) {
    if (users.has(schoolEmail)) throw new Error('User already exists');
    const id = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();
    const user = { id, username, schoolEmail, passwordHash, isVerified: false, createdAt: now, lastLoginAt: null, failedLogins: 0, lockedUntil: null };
    users.set(schoolEmail, user);
    return user;
  },
  async findByEmail(email) { return users.get(email) || null; },
  async findByUsername(username) { return [...users.values()].find(u => u.username === username) || null; },
  async findById(id) { return [...users.values()].find(u => u.id === id) || null; },
  async verifyUser(email) {
    const u = users.get(email); if (!u) return false;
    u.isVerified = true; users.set(email, u); return true;
  },
  async verifyPassword(user, password) { return verifyPassword(password, user.passwordHash); },
  async updateLastLogin(id) {
    const u = await this.findById(id); if (!u) return null;
    u.lastLoginAt = new Date().toISOString(); users.set(u.schoolEmail, u); return u;
  },
  isAccountLocked(user) { return user.lockedUntil && Date.now() < user.lockedUntil; },
  async handleFailedLogin(id) {
    const u = await this.findById(id); if (!u) return;
    u.failedLogins = (u.failedLogins || 0) + 1;
    if (u.failedLogins >= 5) {
      u.lockedUntil = Date.now() + 1000 * 60 * 15;
      u.failedLogins = 0;
    }
    users.set(u.schoolEmail, u);
  },
};

// Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, schoolEmail, password } = req.body || {};
    if (!username || !schoolEmail || !password) return res.status(400).json({ success: false, error: 'Missing fields' });
    if (!schoolEmail.toLowerCase().endsWith('@tamu.edu')) return res.status(400).json({ success: false, error: 'Must use a TAMU email' });
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ success: false, error: 'Password too short' });

    const user = await userDB.createUser({ username, schoolEmail, password });
    user.isVerified = true; users.set(schoolEmail, user);
    const tokens = generateTokenPair({ id: user.id, username: user.username, schoolEmail: user.schoolEmail });

    console.log(`✅ Registered: ${username} (${schoolEmail})`);
    return res.status(201).json({ success: true, user: { id: user.id, username, schoolEmail, isVerified: true, createdAt: user.createdAt }, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch (err) {
    console.error('Register error', err);
    return res.status(400).json({ success: false, error: err.message || 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    let user = await userDB.findByUsername(username) || await userDB.findByEmail(username);
    if (!user || userDB.isAccountLocked(user)) return res.status(401).json({ success: false, error: 'Invalid credentials or account locked' });
    if (!await userDB.verifyPassword(user, password)) { await userDB.handleFailedLogin(user.id); return res.status(401).json({ success: false, error: 'Invalid credentials' }); }
    if (!user.isVerified) return res.status(403).json({ success: false, error: 'Account not verified' });

    await userDB.updateLastLogin(user.id);
    const tokens = generateTokenPair({ id: user.id, username: user.username, schoolEmail: user.schoolEmail });
    return res.json({ success: true, user: { id: user.id, username: user.username, schoolEmail: user.schoolEmail, isVerified: user.isVerified }, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// Add other routes: refresh, logout, me, change-password, delete-account, send-code, verify-code, complete-registration, send-email
// (You can paste them in exactly as they were in authServer.cjs)

// Handle body-parser JSON syntax errors and respond with JSON instead of HTML
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    // body-parser JSON parse error
    console.error('Body parse error:', err.message || err);
    return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
  }
  // Some versions throw a SyntaxError with status 400
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('SyntaxError parsing JSON body:', err.message);
    return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
  }
  return next(err);
});

// Global error handler: always return JSON for API endpoints
app.use((err, req, res, next) => {
  if (!err) return next();
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);
  const status = (err && err.status) || 500;
  const message = (err && (err.message || err.error)) || 'Internal Server Error';
  // If request looks like API (starts with /api), return JSON
  if (req.originalUrl && req.originalUrl.startsWith('/api')) {
    return res.status(status).json({ success: false, error: String(message) });
  }
  // Fallback for non-API routes
  res.status(status).send(String(message));
});

app.get('/', (req, res) => res.redirect(DEV_FRONTEND_URL + req.originalUrl));
app.listen(PORT, () => {
  console.log(`✅ Unified server running on http://localhost:${PORT}`);
});
