const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Import our auth utilities
const { userDatabase } = require('../src/lib/userDatabase');
const { generateTokenPair, verifyToken, extractTokenFromHeader, blacklistToken, isTokenBlacklisted } = require('../src/lib/jwtUtils');
const { validatePassword, hashPassword, verifyPassword } = require('../src/lib/passwordUtils');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory store for verification codes (existing functionality)
const codes = new Map();

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function trySendMail(to, subject, text, html) {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    return transporter.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text, html });
  }

  console.log('--- Simulated email ---');
  console.log('To:', to);
  console.log('Subject:', subject);
  console.log('Text:', text);
  console.log('HTML:', html);
  console.log('-----------------------');
  return Promise.resolve();
}

// Middleware to authenticate requests
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  if (isTokenBlacklisted(token)) {
    return res.status(401).json({ success: false, error: 'Token has been revoked' });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }

  req.user = payload;
  next();
}

// Existing email verification endpoints
app.post('/api/send-code', async (req, res) => {
  const { username, schoolEmail } = req.body || {};
  if (!schoolEmail || !schoolEmail.toLowerCase().endsWith('@tamu.edu')) {
    return res.status(400).json({ ok: false, error: 'Invalid school email' });
  }

  const code = generateCode();
  const expiresAt = Date.now() + 1000 * 60 * 15; // 15 minutes
  codes.set(schoolEmail, { code, expiresAt, username });

  const subject = 'Your Aggie Marketplace verification code';
  const text = `Your verification code is: ${code}`;
  const html = `<p>Hi ${username || ''},</p><p>Your verification code is <strong>${code}</strong>. It expires in 15 minutes.</p>`;

  try {
    await trySendMail(schoolEmail, subject, text, html);
    return res.json({ ok: true });
  } catch (err) {
    console.error('Error sending mail', err);
    return res.status(500).json({ ok: false, error: 'Failed to send email' });
  }
});

app.post('/api/verify-code', (req, res) => {
  const { schoolEmail, verificationCode } = req.body || {};
  if (!schoolEmail || !verificationCode) return res.status(400).json({ ok: false, error: 'Missing fields' });

  const entry = codes.get(schoolEmail);
  if (!entry) return res.status(400).json({ ok: false, error: 'No code found for this email' });

  if (Date.now() > entry.expiresAt) {
    codes.delete(schoolEmail);
    return res.status(400).json({ ok: false, error: 'Code expired' });
  }

  if (entry.code !== verificationCode) return res.status(400).json({ ok: false, error: 'Invalid code' });

  codes.delete(schoolEmail);
  return res.json({ ok: true });
});

// NEW AUTHENTICATION ENDPOINTS

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, schoolEmail, password } = req.body;

    // Validate input
    if (!username || !schoolEmail || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Username, email, and password are required' 
      });
    }

    // Validate email format
    if (!schoolEmail.toLowerCase().endsWith('@tamu.edu')) {
      return res.status(400).json({ 
        success: false, 
        error: 'Must use a valid TAMU email address' 
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        success: false, 
        error: 'Password does not meet requirements',
        details: passwordValidation.errors
      });
    }

    // Create user
    const user = await userDatabase.createUser({
      username,
      schoolEmail,
      password,
    });

    // Send verification email
    const code = generateCode();
    const expiresAt = Date.now() + 1000 * 60 * 15; // 15 minutes
    codes.set(schoolEmail, { code, expiresAt, username });

    const subject = 'Welcome to Aggie Marketplace - Verify Your Account';
    const text = `Welcome ${username}! Your verification code is: ${code}`;
    const html = `
      <h2>Welcome to Aggie Marketplace!</h2>
      <p>Hi ${username},</p>
      <p>Your verification code is <strong>${code}</strong>. It expires in 15 minutes.</p>
      <p>Use this code to complete your account verification.</p>
    `;

    await trySendMail(schoolEmail, subject, text, html);

    res.status(201).json({ 
      success: true, 
      message: 'Account created successfully. Please check your email for verification code.',
      user: {
        id: user.id,
        username: user.username,
        schoolEmail: user.schoolEmail,
        isVerified: user.isVerified,
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message || 'Registration failed' 
    });
  }
});

// Complete registration with verification code
app.post('/api/auth/complete-registration', async (req, res) => {
  try {
    const { schoolEmail, verificationCode } = req.body;

    if (!schoolEmail || !verificationCode) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and verification code are required' 
      });
    }

    // Verify the code
    const entry = codes.get(schoolEmail);
    if (!entry) {
      return res.status(400).json({ 
        success: false, 
        error: 'No verification code found for this email' 
      });
    }

    if (Date.now() > entry.expiresAt) {
      codes.delete(schoolEmail);
      return res.status(400).json({ 
        success: false, 
        error: 'Verification code has expired' 
      });
    }

    if (entry.code !== verificationCode) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid verification code' 
      });
    }

    // Mark user as verified
    const verified = await userDatabase.verifyUser(schoolEmail);
    if (!verified) {
      return res.status(400).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Clean up verification code
    codes.delete(schoolEmail);

    res.json({ 
      success: true, 
      message: 'Account verified successfully' 
    });

  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Verification failed' 
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Username and password are required' 
      });
    }

    // Find user by username or email
    let user = await userDatabase.findByUsername(username);
    if (!user) {
      user = await userDatabase.findByEmail(username);
    }

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Check if account is locked
    if (userDatabase.isAccountLocked(user)) {
      return res.status(423).json({ 
        success: false, 
        error: 'Account is temporarily locked due to too many failed login attempts' 
      });
    }

    // Verify password
    const isValidPassword = await userDatabase.verifyPassword(user, password);
    if (!isValidPassword) {
      await userDatabase.handleFailedLogin(user.id);
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({ 
        success: false, 
        error: 'Account not verified. Please check your email for verification code.' 
      });
    }

    // Update last login
    await userDatabase.updateLastLogin(user.id);

    // Generate tokens
    const tokens = generateTokenPair({
      id: user.id,
      username: user.username,
      schoolEmail: user.schoolEmail,
    });

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        schoolEmail: user.schoolEmail,
        createdAt: user.createdAt,
        isVerified: user.isVerified,
        lastLoginAt: new Date().toISOString(),
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Login failed' 
    });
  }
});

// Logout
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = extractTokenFromHeader(authHeader);
  
  if (token) {
    blacklistToken(token);
  }

  res.json({ 
    success: true, 
    message: 'Logged out successfully' 
  });
});

// Get current user profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await userDatabase.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        schoolEmail: user.schoolEmail,
        createdAt: user.createdAt,
        isVerified: user.isVerified,
        lastLoginAt: user.lastLoginAt,
      },
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get user profile' 
    });
  }
});

// Change password
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        error: 'Current password and new password are required' 
      });
    }

    // Validate new password
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        success: false, 
        error: 'New password does not meet requirements',
        details: passwordValidation.errors
      });
    }

    // Get user
    const user = await userDatabase.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Verify current password
    const isValidPassword = await userDatabase.verifyPassword(user, currentPassword);
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        error: 'Current password is incorrect' 
      });
    }

    // Update password
    const success = await userDatabase.changePassword(user.id, newPassword);
    if (!success) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to update password' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to change password' 
    });
  }
});

// Refresh token
app.post('/api/auth/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ 
        success: false, 
        error: 'Refresh token is required' 
      });
    }

    if (isTokenBlacklisted(refreshToken)) {
      return res.status(401).json({ 
        success: false, 
        error: 'Refresh token has been revoked' 
      });
    }

    const payload = verifyToken(refreshToken);
    if (!payload) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired refresh token' 
      });
    }

    // Generate new access token
    const newAccessToken = generateTokenPair({
      id: payload.userId,
      username: payload.username,
      schoolEmail: payload.schoolEmail,
    }).accessToken;

    res.json({
      success: true,
      accessToken: newAccessToken,
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to refresh token' 
    });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Auth server listening on http://localhost:${port}`);
});
