const express = require('express');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/auth');
const { isValidObjectId } = require('../utils/validation');

const router = express.Router();

// GET /api/notifications - Current user's notifications
router.get('/', requireAuth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('item', 'title type status');

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });

    return res.json({ notifications, unreadCount });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load notifications.' });
  }
});

// PATCH /api/notifications/read-all
router.patch('/read-all', requireAuth, async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );
    return res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update notifications.' });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid notification ID.' });
    }

    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { read: true } },
      { new: true }
    );

    if (!notif) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    return res.json({ notification: notif });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update notification.' });
  }
});

module.exports = router;
