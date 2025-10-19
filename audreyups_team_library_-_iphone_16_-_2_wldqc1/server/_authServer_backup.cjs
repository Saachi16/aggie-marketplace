const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
//app.use(cors());
app.use(cors({
  origin: 'https://expert-space-xylophone-4jw9rxxjwpv7hg96-5173.app.github.dev',
  credentials: true,
}));
app.use(bodyParser.json());

// Config
const PORT = process.env.AUTH_SERVER_PORT || 4001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev_jwt_refresh_secret';

// In-memory stores (simple for local/dev)
const users = new Map(); // email -> { id, username, schoolEmail, passwordHash, isVerified, createdAt, lastLoginAt, failedLogins, lockedUntil }
const codes = new Map(); // schoolEmail -> { code, expiresAt, username }
const refreshTokenBlacklist = new Set();

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

function generateTokenPair(payload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET);
  } catch (err) {
    return null;
  }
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

  // Use ethereal for dev if no SMTP configured
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
}

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function trySendMail(to, subject, text, html) {
  if (!to) throw new Error('Missing to');
  const transporter = await makeTransport();
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || 'no-reply@example.com',
    to,
    subject,
    text,
    html,
  });
  const preview = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : undefined;
  return { info, preview };
}

// Middleware to extract token
function extractTokenFromHeader(authHeader) {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) return parts[1];
  return null;
}

function isTokenBlacklisted(token) {
  return refreshTokenBlacklist.has(token);
}

function blacklistToken(token) {
  refreshTokenBlacklist.add(token);
}

// Auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = extractTokenFromHeader(authHeader);
  if (!token) return res.status(401).json({ success: false, error: 'Access token required' });
  const payload = verifyAccessToken(token);
  if (!payload) return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  req.user = payload;
  next();
}

// Existing email verification endpoints (kept but returning { success })
app.post('/api/send-code', async (req, res) => {
  const { username, schoolEmail } = req.body || {};
  if (!schoolEmail || !schoolEmail.toLowerCase().endsWith('@tamu.edu')) {
    return res.status(400).json({ success: false, error: 'Invalid school email' });
  }

  const code = generateCode();
  const expiresAt = Date.now() + 1000 * 60 * 15; // 15 minutes
  codes.set(schoolEmail, { code, expiresAt, username });

  const subject = 'Your Aggie Marketplace verification code';
  const text = `Your verification code is: ${code}`;
  const html = `<p>Hi ${username || ''},</p><p>Your verification code is <strong>${code}</strong>. It expires in 15 minutes.</p>`;

  try {
    await trySendMail(schoolEmail, subject, text, html);
    return res.json({ success: true });
  } catch (err) {
    console.error('Error sending mail', err);
    return res.status(500).json({ success: false, error: 'Failed to send email' });
  }
});

app.post('/api/verify-code', (req, res) => {
  const { schoolEmail, verificationCode } = req.body || {};
  if (!schoolEmail || !verificationCode) return res.status(400).json({ success: false, error: 'Missing fields' });
  const entry = codes.get(schoolEmail);
  if (!entry) return res.status(400).json({ success: false, error: 'No code found for this email' });
  if (Date.now() > entry.expiresAt) {
    codes.delete(schoolEmail);
    return res.status(400).json({ success: false, error: 'Code expired' });
  }
  if (entry.code !== verificationCode) return res.status(400).json({ success: false, error: 'Invalid code' });
  codes.delete(schoolEmail);
  return res.json({ success: true });
});

// Simple user DB helpers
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
  async findByEmail(email) {
    return users.get(email) || null;
  },
  async findByUsername(username) {
    for (const u of users.values()) if (u.username === username) return u;
    return null;
  },
  async findById(id) {
    for (const u of users.values()) if (u.id === id) return u;
    return null;
  },
  async verifyUser(email) {
    const u = users.get(email);
    if (!u) return false;
    u.isVerified = true;
    users.set(email, u);
    return true;
  },
  async verifyPassword(user, password) {
    return verifyPassword(password, user.passwordHash);
  },
  async updateLastLogin(id) {
    const u = await this.findById(id);
    if (!u) return null;
    u.lastLoginAt = new Date().toISOString();
    users.set(u.schoolEmail, u);
    return u;
  },
  isAccountLocked(user) {
    if (!user.lockedUntil) return false;
    return Date.now() < user.lockedUntil;
  },
  async handleFailedLogin(id) {
    const u = await this.findById(id);
    if (!u) return;
    u.failedLogins = (u.failedLogins || 0) + 1;
    if (u.failedLogins >= 5) {
      u.lockedUntil = Date.now() + 1000 * 60 * 15; // 15 minutes lock
      u.failedLogins = 0;
    }
    users.set(u.schoolEmail, u);
  },
};

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, schoolEmail, password } = req.body || {};
    if (!username || !schoolEmail || !password) return res.status(400).json({ success: false, error: 'username, schoolEmail and password required' });
    if (!schoolEmail.toLowerCase().endsWith('@tamu.edu')) return res.status(400).json({ success: false, error: 'Must use a TAMU email' });
    // Basic password validation - match frontend requirement
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    
    const user = await userDB.createUser({ username, schoolEmail, password });
    
    // Mark user as verified immediately for simplified flow
    user.isVerified = true;
    users.set(schoolEmail, user);
    
    // Generate tokens for immediate login
    const tokens = generateTokenPair({ id: user.id, username: user.username, schoolEmail: user.schoolEmail });
    
    console.log(`✅ User registered: ${username} (${schoolEmail})`);
    
    return res.status(201).json({ 
      success: true, 
      user: { 
        id: user.id, 
        username: user.username, 
        schoolEmail: user.schoolEmail, 
        isVerified: user.isVerified,
        createdAt: user.createdAt
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (err) {
    console.error('Register error', err);
    return res.status(400).json({ success: false, error: err.message || 'Registration failed' });
  }
});

// Complete registration
app.post('/api/auth/complete-registration', async (req, res) => {
  try {
    const { schoolEmail, verificationCode } = req.body || {};
    if (!schoolEmail || !verificationCode) return res.status(400).json({ success: false, error: 'schoolEmail and verificationCode required' });
    const entry = codes.get(schoolEmail);
    if (!entry) return res.status(400).json({ success: false, error: 'No code found' });
    if (Date.now() > entry.expiresAt) { codes.delete(schoolEmail); return res.status(400).json({ success: false, error: 'Code expired' }); }
    if (entry.code !== verificationCode) return res.status(400).json({ success: false, error: 'Invalid code' });
    codes.delete(schoolEmail);
    const ok = await userDB.verifyUser(schoolEmail);
    if (!ok) return res.status(404).json({ success: false, error: 'User not found' });
    return res.json({ success: true });
  } catch (err) {
    console.error('Complete registration error', err);
    return res.status(500).json({ success: false, error: 'Failed' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ success: false, error: 'username and password required' });
    let user = await userDB.findByUsername(username);
    if (!user) user = await userDB.findByEmail(username);
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });
    if (userDB.isAccountLocked(user)) return res.status(423).json({ success: false, error: 'Account locked' });
    const valid = await userDB.verifyPassword(user, password);
    if (!valid) { await userDB.handleFailedLogin(user.id); return res.status(401).json({ success: false, error: 'Invalid credentials' }); }
    if (!user.isVerified) return res.status(403).json({ success: false, error: 'Account not verified' });
    await userDB.updateLastLogin(user.id);
    const tokens = generateTokenPair({ id: user.id, username: user.username, schoolEmail: user.schoolEmail });
    return res.json({ success: true, user: { id: user.id, username: user.username, schoolEmail: user.schoolEmail, isVerified: user.isVerified }, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// Refresh
app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken) return res.status(400).json({ success: false, error: 'refreshToken required' });
  if (isTokenBlacklisted(refreshToken)) return res.status(401).json({ success: false, error: 'Token revoked' });
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) return res.status(401).json({ success: false, error: 'Invalid refresh token' });
  const tokens = generateTokenPair({ id: payload.id, username: payload.username, schoolEmail: payload.schoolEmail });
  return res.json({ success: true, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  const { refreshToken } = req.body || {};
  if (refreshToken) blacklistToken(refreshToken);
  // also try to blacklist access token if provided in Authorization
  const authHeader = req.headers['authorization'];
  const access = extractTokenFromHeader(authHeader);
  if (access) blacklistToken(access);
  return res.json({ success: true });
});

// Me
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await userDB.findById(req.user.id || req.user.sub || req.user.userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    return res.json({ success: true, user: { id: user.id, username: user.username, schoolEmail: user.schoolEmail, isVerified: user.isVerified, createdAt: user.createdAt, lastLoginAt: user.lastLoginAt } });
  } catch (err) {
    console.error('Me error', err);
    return res.status(500).json({ success: false, error: 'Failed' });
  }
});

// Change password
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) return res.status(400).json({ success: false, error: 'currentPassword and newPassword required' });
    const user = await userDB.findById(req.user.id || req.user.sub || req.user.userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    const ok = await userDB.verifyPassword(user, currentPassword);
    if (!ok) return res.status(401).json({ success: false, error: 'Current password incorrect' });
    user.passwordHash = hashPassword(newPassword);
    users.set(user.schoolEmail, user);
    return res.json({ success: true });
  } catch (err) {
    console.error('Change password error', err);
    return res.status(500).json({ success: false, error: 'Failed' });
  }
});

// Delete account
app.delete('/api/auth/delete-account', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body || {};
    if (!password) return res.status(400).json({ success: false, error: 'Password required to delete account' });
    
    const user = await userDB.findById(req.user.id || req.user.sub || req.user.userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    
    // Verify password before deletion
    const ok = await userDB.verifyPassword(user, password);
    if (!ok) return res.status(401).json({ success: false, error: 'Incorrect password' });
    
    // Delete user from all storage
    users.delete(user.schoolEmail);
    
    // Blacklist all tokens for this user
    const refreshToken = req.body.refreshToken;
    if (refreshToken) blacklistToken(refreshToken);
    
    console.log(`🗑️ Account deleted: ${user.username} (${user.schoolEmail})`);
    
    return res.json({ success: true, message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete account error', err);
    return res.status(500).json({ success: false, error: 'Failed to delete account' });
  }
});

// Email helper endpoint for frontend compatibility
app.post('/api/send-email', async (req, res) => {
  const { to, subject, text, html } = req.body || {};
  if (!to) return res.status(400).json({ success: false, error: 'to required' });
  try {
    const result = await trySendMail(to, subject, text, html);
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('send-email error', err);
    return res.status(500).json({ success: false, error: 'Failed to send email' });
  }
});

app.listen(PORT, () => {
  console.log(`Auth server listening on http://localhost:${PORT}`);
});
// end of file - server is running above