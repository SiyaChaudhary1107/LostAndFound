const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/auth');
const { claimLimiter } = require('../middleware/rateLimiter');
const { isValidObjectId } = require('../utils/validation');

const router = express.Router();

// POST /api/claims - Submit a claim on a found item
router.post('/', requireAuth, claimLimiter, async (req, res) => {
  try {
    const itemId = String(req.body.itemId || '').trim();
    const answer = String(req.body.answer || '').trim();
    const note = String(req.body.note || '').trim();

    if (!isValidObjectId(itemId)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }
    if (answer.length < 2 || answer.length > 500) {
      return res.status(400).json({ message: 'Please enter your answer (2 to 500 characters).' });
    }
    if (note.length > 300) {
      return res.status(400).json({ message: 'Note must be under 300 characters.' });
    }

    const item = await Item.findById(itemId).select('-photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    if (item.type !== 'found') {
      return res.status(400).json({ message: 'Claims can only be submitted for found items.' });
    }
    if (item.status !== 'open') {
      return res.status(400).json({ message: 'This item is no longer open for claims.' });
    }
    if (item.postedBy.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot claim your own post.' });
    }

    const existing = await Claim.findOne({ item: item._id, claimant: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already submitted a claim for this item.' });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.user._id,
      answer,
      note,
      status: 'pending',
    });

    await Notification.create({
      user: item.postedBy,
      type: 'claim_new',
      item: item._id,
      message: `${req.user.name} submitted a claim for "${item.title}". Review their answer to approve or reject.`,
    });

    return res.status(201).json({ claim });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already submitted a claim for this item.' });
    }
    return res.status(500).json({ message: 'Could not submit claim.' });
  }
});

// GET /api/claims/mine - Claims submitted by the logged-in user
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'item',
        select: 'title type category location date status verificationQuestion postedBy',
        populate: {
          path: 'postedBy',
          select: 'name email phone rollNumber',
        },
      })
      .lean();

    // Hide finder contact details until claim is approved or handed over
    const safeClaims = claims.map((claim) => {
      if (
        claim.item &&
        claim.item.postedBy &&
        !['approved', 'handed_over'].includes(claim.status)
      ) {
        claim.item.postedBy = {
          _id: claim.item.postedBy._id,
          name: claim.item.postedBy.name,
          rollNumber: claim.item.postedBy.rollNumber,
        };
      }
      return claim;
    });

    return res.json({ claims: safeClaims });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load your claims.' });
  }
});

// GET /api/claims/item/:itemId - View claims and answers (finder or admin ONLY)
router.get('/item/:itemId', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.itemId)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.itemId).select('-photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Only the finder or admin can view verification answers.',
      });
    }

    const claims = await Claim.find({ item: item._id })
      .sort({ createdAt: -1 })
      .populate('claimant', 'name email phone rollNumber');

    return res.json({ claims });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load claims.' });
  }
});

// PATCH /api/claims/:id/decision - Approve or reject a claim (finder or admin ONLY)
router.patch('/:id/decision', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid claim ID.' });
    }

    const decision = String(req.body.decision || '').trim();
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be approved or rejected.' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    const item = await Item.findById(claim.item).select('-photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the finder or admin can review claims.' });
    }

    if (claim.status !== 'pending') {
      return res.status(400).json({ message: `This claim is already ${claim.status}.` });
    }

    claim.status = decision;
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = new Date();
    await claim.save();

    if (decision === 'approved') {
      item.status = 'claimed';
      await item.save();

      // Reject any other pending claims for this same item
      const otherPending = await Claim.find({
        item: item._id,
        _id: { $ne: claim._id },
        status: 'pending',
      });

      if (otherPending.length > 0) {
        await Claim.updateMany(
          { item: item._id, _id: { $ne: claim._id }, status: 'pending' },
          {
            $set: {
              status: 'rejected',
              reviewedBy: req.user._id,
              reviewedAt: new Date(),
            },
          }
        );

        await Notification.insertMany(
          otherPending.map((other) => ({
            user: other.claimant,
            type: 'claim_rejected',
            item: item._id,
            message: `Your claim for "${item.title}" was closed because another claim was approved.`,
          }))
        );
      }

      await Notification.create({
        user: claim.claimant,
        type: 'claim_approved',
        item: item._id,
        message: `Your claim for "${item.title}" was approved. Check your profile to see the finder's contact details for handover.`,
      });
    } else {
      await Notification.create({
        user: claim.claimant,
        type: 'claim_rejected',
        item: item._id,
        message: `Your claim for "${item.title}" was rejected.`,
      });
    }

    return res.json({ claim, itemStatus: item.status });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update claim decision.' });
  }
});

// PATCH /api/claims/:id/handover - Mark approved claim & item as handed over
router.patch('/:id/handover', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid claim ID.' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    const item = await Item.findById(claim.item).select('-photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the finder or admin can mark handover.' });
    }

    if (claim.status !== 'approved') {
      return res.status(400).json({ message: 'Only an approved claim can be marked handed over.' });
    }

    claim.status = 'handed_over';
    item.status = 'handed_over';
    await Promise.all([claim.save(), item.save()]);

    await Notification.create({
      user: claim.claimant,
      type: 'item_handed_over',
      item: item._id,
      message: `"${item.title}" has been marked as handed over.`,
    });

    return res.json({ claim, itemStatus: item.status });
  } catch (err) {
    return res.status(500).json({ message: 'Could not mark item as handed over.' });
  }
});

module.exports = router;
