require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'inquiries.json');
const FRONTEND_DIR = path.join(__dirname, '..', 'FrontEnd');

// Ensure data directory and JSON file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

function readInquiries() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeInquiries(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// Middleware
app.use(cors({ origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '100kb' }));

// Health check (for Render / free hosting uptime probes)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'gowtham-candy-photography-api',
    timestamp: new Date().toISOString(),
  });
});

// Create a booking inquiry
app.post('/api/inquiries', (req, res) => {
  const { name, email, type, date, notes } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanType = String(type || 'Editorial Portrait').trim();
  const cleanDate = String(date || '').trim();
  const cleanNotes = String(notes || '').trim();

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const refId = `GCP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const inquiry = {
    id: refId,
    name: cleanName.slice(0, 120),
    email: cleanEmail.slice(0, 160),
    type: cleanType.slice(0, 80),
    date: cleanDate.slice(0, 40),
    notes: cleanNotes.slice(0, 2000),
    createdAt: new Date().toISOString(),
  };

  const list = readInquiries();
  list.unshift(inquiry);
  writeInquiries(list);

  console.log(`[NEW INQUIRY] ${refId} — ${inquiry.name} (${inquiry.type})`);

  return res.status(201).json({
    ok: true,
    id: refId,
    message: 'Inquiry received successfully.',
    inquiry,
  });
});

// List inquiries (requires x-admin-token header when ADMIN_TOKEN is configured)
app.get('/api/inquiries', (req, res) => {
  if (ADMIN_TOKEN) {
    const provided = req.headers['x-admin-token'] || req.query.token;
    if (provided !== ADMIN_TOKEN) {
      return res.status(401).json({ error: 'Unauthorized. Provide valid x-admin-token header.' });
    }
  }
  const list = readInquiries();
  res.json({ ok: true, count: list.length, inquiries: list });
});

// Serve the FrontEnd static files from the same server
app.use(express.static(FRONTEND_DIR));

// Fallback to index.html for unknown non-API routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Gowtham Candy Photography running at http://localhost:${PORT}`);
});
