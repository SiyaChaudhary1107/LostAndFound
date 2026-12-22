const express = require('express');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { isValidObjectId } = require('../utils/validation');

const router = express.Router();

// Every admin route requires login + admin role
router.use(requireAuth, requireAdmin);

// GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const [
      totalUsers,
      totalItems,
      unclaimedItems,
      claimedItems,
      handedOverItems,
      pendingClaims,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ status: 'open' }),
      Item.countDocuments({ status: 'claimed' }),
      Item.countDocuments({ status: 'handed_over' }),
      Claim.countDocuments({ status: 'pending' }),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalItems,
        unclaimedItems,
        claimedItems,
        handedOverItems,
        pendingClaims,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load admin summary.' });
  }
});

// GET /api/admin/items - List all items or only unclaimed items
router.get('/items', async (req, res) => {
  try {
    const filter = {};
    if (req.query.unclaimed === 'true') {
      filter.status = 'open';
    }

    const items = await Item.find(filter)
      .select('-photo')
      .populate('postedBy', 'name email rollNumber')
      .sort({ createdAt: -1 });

    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load items.' });
  }
});

// DELETE /api/admin/items/:id - Remove any post
router.delete('/items/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    await Promise.all([
      Claim.deleteMany({ item: item._id }),
      Notification.deleteMany({ item: item._id }),
      Item.deleteOne({ _id: item._id }),
    ]);

    return res.json({ message: 'Item removed by admin.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not remove item.' });
  }
});

// GET /api/admin/users - List users with item and claim counts
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();

    const [itemCounts, claimCounts] = await Promise.all([
      Item.aggregate([{ $group: { _id: '$postedBy', count: { $sum: 1 } } }]),
      Claim.aggregate([{ $group: { _id: '$claimant', count: { $sum: 1 } } }]),
    ]);

    const itemMap = Object.fromEntries(itemCounts.map((r) => [String(r._id), r.count]));
    const claimMap = Object.fromEntries(claimCounts.map((r) => [String(r._id), r.count]));

    const result = users.map((u) => ({
      ...u,
      itemsPosted: itemMap[String(u._id)] || 0,
      claimsSubmitted: claimMap[String(u._id)] || 0,
    }));

    return res.json({ users: result });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load users.' });
  }
});

// PATCH /api/admin/users/:id/block - Block or unblock a student user
router.patch('/users/:id/block', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: 'You cannot block your own account.' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot block an admin account.' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update user status.' });
  }
});

// DELETE /api/admin/users/:id - Delete a student user and their posts/claims
router.delete('/users/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete an admin account.' });
    }

    const userItems = await Item.find({ postedBy: user._id }).select('_id');
    const itemIds = userItems.map((i) => i._id);

    await Promise.all([
      Claim.deleteMany({ $or: [{ claimant: user._id }, { item: { $in: itemIds } }] }),
      Notification.deleteMany({ $or: [{ user: user._id }, { item: { $in: itemIds } }] }),
      Item.deleteMany({ postedBy: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    return res.json({ message: 'User deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not delete user.' });
  }
});

// GET /api/admin/claims - View all claims for admin moderation
router.get('/claims', async (req, res) => {
  try {
    const claims = await Claim.find()
      .sort({ createdAt: -1 })
      .populate('claimant', 'name email rollNumber phone')
      .populate({
        path: 'item',
        select: 'title type category location date status verificationQuestion postedBy',
        populate: { path: 'postedBy', select: 'name email rollNumber' },
      });

    return res.json({ claims });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load claims.' });
  }
});

module.exports = router;
