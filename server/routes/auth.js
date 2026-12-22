const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { isValidEmail } = require('../utils/validation');

const router = express.Router();

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function safeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    rollNumber: user.rollNumber,
    phone: user.phone,
    role: user.role,
    isBlocked: user.isBlocked,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const rollNumber = String(req.body.rollNumber || '').trim();
    const phone = String(req.body.phone || '').trim();

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (rollNumber.length > 30) {
      return res.status(400).json({ message: 'Roll number is too long.' });
    }
    if (phone.length > 20) {
      return res.status(400).json({ message: 'Phone number is too long.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Public signup always creates a student account
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      rollNumber,
      phone,
      role: 'student',
    });

    const token = createToken(user._id);
    return res.status(201).json({ token, user: safeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter your email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: 'Your account has been blocked by the admin.' });
    }

    const token = createToken(user._id);
    return res.json({ token, user: safeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// POST /api/auth/logout (JWT is stateless; client removes token)
router.post('/logout', (req, res) => {
  return res.json({ message: 'Logged out.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: safeUser(req.user) });
});

module.exports = router;
