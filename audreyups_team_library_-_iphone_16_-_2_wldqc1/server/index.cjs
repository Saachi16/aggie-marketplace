const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory store: { email: { code, expiresAt, username } }
const codes = new Map();

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function trySendMail(to, subject, text, html) {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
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

  // success
  codes.delete(schoolEmail);
  return res.json({ ok: true });
});

// Frontend dev server URL used for redirects when developing
const DEV_FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Serve built frontend in production if present
if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  const expressStatic = require('express').static;
  const distDir = path.join(__dirname, '..', 'dist');
  app.use(expressStatic(distDir));

  // fallback to index.html for SPA routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  // In development, redirect root to the Vite dev server so visiting port 4000 is useful
  app.get('/', (req, res) => res.redirect(DEV_FRONTEND_URL + req.originalUrl));
}

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Root requests will redirect to ${DEV_FRONTEND_URL}`);
  }
});
