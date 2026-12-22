const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { CATEGORIES, LOCATIONS } = require('./config/constants');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const itemRoutes = require('./routes/items');
const claimRoutes = require('./routes/claims');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

const app = express();

// Trust Vercel's reverse proxy so rate limiting reads the real client IP
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Configure CORS from CLIENT_URL (supports comma-separated origins)
const rawOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests or tools like Postman with no Origin header
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (rawOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
  })
);

// Allow up to 1 MB JSON body so a compressed base64 photo (< 500 KB) fits easily
app.use(express.json({ limit: '1mb' }));

// Public metadata & health check
app.get('/', (req, res) => {
  res.json({ message: 'ABES Engineering College Lost & Found API' });
});

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({
      status: 'ok',
      dbConnected: mongoose.connection.readyState === 1,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: 'Database connection failed.' });
  }
});

app.get('/api/meta', (req, res) => {
  res.json({ categories: CATEGORIES, locations: LOCATIONS });
});

// Connect to MongoDB (reuses cached connection on Vercel)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection error:', err.message);
    res.status(500).json({ message: 'Database is temporarily unavailable.' });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Error handler (including malformed JSON and payload-too-large errors)
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Uploaded photo is too large. Keep it under 500 KB.' });
  }
  if (err.message === 'Blocked by CORS policy') {
    return res.status(403).json({ message: 'Origin is not allowed by CORS.' });
  }
  console.error('Server error:', err.message);
  return res.status(500).json({ message: 'Something went wrong on the server.' });
});

module.exports = app;
