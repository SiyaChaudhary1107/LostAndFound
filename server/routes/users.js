const express = require('express');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/profile
router.get('/profile', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

// PUT /api/users/profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const rollNumber = String(req.body.rollNumber || '').trim();
    const phone = String(req.body.phone || '').trim();

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
    }
    if (rollNumber.length > 30) {
      return res.status(400).json({ message: 'Roll number is too long.' });
    }
    if (phone.length > 20) {
      return res.status(400).json({ message: 'Phone number is too long.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, rollNumber, phone },
      { new: true, runValidators: true }
    ).select('-password');

    return res.json({ user: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update profile.' });
  }
});

module.exports = router;
