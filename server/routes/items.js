const express = require('express');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const {
  CATEGORIES,
  LOCATIONS,
  MAX_PHOTO_BYTES,
  MAX_THUMBNAIL_BYTES,
} = require('../config/constants');
const {
  isValidObjectId,
  isValidDateString,
  escapeRegex,
  validateImageDataUrl,
} = require('../utils/validation');

const router = express.Router();

// Helper to validate core item fields
function validateItemFields(body, requirePhotoValidation = true) {
  const title = String(body.title || '').trim();
  const type = String(body.type || '').trim();
  const category = String(body.category || '').trim();
  const location = String(body.location || '').trim();
  const date = String(body.date || '').trim();
  const description = String(body.description || '').trim();
  const verificationQuestion = String(body.verificationQuestion || '').trim();

  if (title.length < 3 || title.length > 100) {
    return { error: 'Title must be between 3 and 100 characters.' };
  }
  if (!['lost', 'found'].includes(type)) {
    return { error: 'Item type must be either lost or found.' };
  }
  if (!CATEGORIES.includes(category)) {
    return { error: 'Please select a valid category.' };
  }
  if (!LOCATIONS.includes(location)) {
    return { error: 'Please select a valid campus location.' };
  }
  if (!isValidDateString(date)) {
    return { error: 'Please select a valid date (YYYY-MM-DD).' };
  }
  if (description.length < 5 || description.length > 1000) {
    return { error: 'Description must be between 5 and 1000 characters.' };
  }
  if (type === 'found' && verificationQuestion.length < 5) {
    return {
      error: 'Please add a verification question (at least 5 characters) for found items.',
    };
  }
  if (verificationQuestion.length > 250) {
    return { error: 'Verification question must be under 250 characters.' };
  }

  const result = {
    title,
    type,
    category,
    location,
    date,
    description,
    verificationQuestion: type === 'found' ? verificationQuestion : '',
  };

  if (requirePhotoValidation) {
    const photoCheck = validateImageDataUrl(body.photo, MAX_PHOTO_BYTES);
    if (!photoCheck.ok) return { error: photoCheck.message };

    const thumbCheck = validateImageDataUrl(body.thumbnail, MAX_THUMBNAIL_BYTES);
    if (!thumbCheck.ok) return { error: 'Thumbnail image is invalid or too large.' };

    result.photo = photoCheck.value;
    result.thumbnail = photoCheck.value ? thumbCheck.value : '';
    result.hasPhoto = Boolean(photoCheck.value);
  }

  return { data: result };
}

// Create in-app notifications for opposite-type items with same category & location
async function notifyPossibleMatches(newItem) {
  const oppositeType = newItem.type === 'lost' ? 'found' : 'lost';
  const matches = await Item.find({
    _id: { $ne: newItem._id },
    type: oppositeType,
    category: newItem.category,
    location: newItem.location,
    status: 'open',
    postedBy: { $ne: newItem.postedBy },
  })
    .select('title type category location postedBy')
    .sort({ createdAt: -1 })
    .limit(5);

  if (matches.length === 0) return;

  const notifications = [];
  for (const match of matches) {
    // Notify the owner of the existing matching item
    notifications.push({
      user: match.postedBy,
      type: 'match',
      item: newItem._id,
      message: `Possible match: A ${newItem.type} item "${newItem.title}" was posted in ${newItem.category} at ${newItem.location}.`,
    });
    // Notify the user who just posted
    notifications.push({
      user: newItem.postedBy,
      type: 'match',
      item: match._id,
      message: `Possible match: Existing ${match.type} item "${match.title}" matches your post (${newItem.category}, ${newItem.location}).`,
    });
  }

  await Notification.insertMany(notifications);
}

// GET /api/items - Public search & listing (excludes full photo field)
router.get('/', async (req, res) => {
  try {
    const filter = {};

    const q = String(req.query.q || '').trim();
    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
        { location: regex },
      ];
    }

    if (req.query.type && ['lost', 'found'].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    if (req.query.category && CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }
    if (req.query.location && LOCATIONS.includes(req.query.location)) {
      filter.location = req.query.location;
    }
    if (req.query.date && isValidDateString(req.query.date)) {
      filter.date = req.query.date;
    }
    if (
      req.query.status &&
      ['open', 'claimed', 'handed_over'].includes(req.query.status)
    ) {
      filter.status = req.query.status;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Item.find(filter)
        .select('-photo')
        .populate('postedBy', 'name rollNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Item.countDocuments(filter),
    ]);

    return res.json({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load items.' });
  }
});

// GET /api/items/my - Logged-in user's posted items (excludes full photo)
router.get('/my', requireAuth, async (req, res) => {
  try {
    const items = await Item.find({ postedBy: req.user._id })
      .select('-photo')
      .sort({ createdAt: -1 })
      .lean();

    const itemIds = items.map((item) => item._id);
    const pendingCounts = await Claim.aggregate([
      { $match: { item: { $in: itemIds }, status: 'pending' } },
      { $group: { _id: '$item', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    for (const row of pendingCounts) {
      countMap[String(row._id)] = row.count;
    }

    const result = items.map((item) => ({
      ...item,
      pendingClaims: countMap[String(item._id)] || 0,
    }));

    return res.json({ items: result });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load your items.' });
  }
});

// GET /api/items/:id - Single item details (loads full photo only here)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id)
      .select('+photo')
      .populate('postedBy', 'name rollNumber');

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    let myClaim = null;
    if (req.user) {
      myClaim = await Claim.findOne({
        item: item._id,
        claimant: req.user._id,
      }).select('status answer note createdAt');
    }

    return res.json({ item, myClaim });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load item details.' });
  }
});

// POST /api/items - Create new lost/found post
router.post('/', requireAuth, async (req, res) => {
  try {
    const check = validateItemFields(req.body, true);
    if (check.error) {
      return res.status(400).json({ message: check.error });
    }

    const item = await Item.create({
      ...check.data,
      postedBy: req.user._id,
      status: 'open',
    });

    // Generate possible-match notifications without failing item creation if anything slips
    try {
      await notifyPossibleMatches(item);
    } catch (matchErr) {
      console.error('Match notification error:', matchErr.message);
    }

    const responseItem = item.toObject();
    delete responseItem.photo;

    return res.status(201).json({ item: responseItem });
  } catch (err) {
    return res.status(500).json({ message: 'Could not create item post.' });
  }
});

// PUT /api/items/:id - Edit item (owner or admin only)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id).select('+photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not allowed to edit this item.' });
    }

    const hasNewPhotoField = Object.prototype.hasOwnProperty.call(req.body, 'photo');
    const check = validateItemFields(
      { ...req.body, type: req.body.type || item.type },
      false
    );
    if (check.error) {
      return res.status(400).json({ message: check.error });
    }

    item.title = check.data.title;
    item.category = check.data.category;
    item.location = check.data.location;
    item.date = check.data.date;
    item.description = check.data.description;
    item.verificationQuestion =
      item.type === 'found' ? check.data.verificationQuestion : '';

    if (req.body.removePhoto) {
      item.photo = '';
      item.thumbnail = '';
      item.hasPhoto = false;
    } else if (hasNewPhotoField && req.body.photo) {
      const photoCheck = validateImageDataUrl(req.body.photo, MAX_PHOTO_BYTES);
      if (!photoCheck.ok) {
        return res.status(400).json({ message: photoCheck.message });
      }
      const thumbCheck = validateImageDataUrl(req.body.thumbnail, MAX_THUMBNAIL_BYTES);
      if (!thumbCheck.ok) {
        return res.status(400).json({ message: 'Thumbnail image is invalid or too large.' });
      }
      item.photo = photoCheck.value;
      item.thumbnail = thumbCheck.value;
      item.hasPhoto = true;
    }

    await item.save();

    const responseItem = item.toObject();
    delete responseItem.photo;
    return res.json({ item: responseItem });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update item.' });
  }
});

// DELETE /api/items/:id - Delete item (owner or admin only)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not allowed to delete this item.' });
    }

    await Promise.all([
      Claim.deleteMany({ item: item._id }),
      Notification.deleteMany({ item: item._id }),
      Item.deleteOne({ _id: item._id }),
    ]);

    return res.json({ message: 'Item deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not delete item.' });
  }
});

// PATCH /api/items/:id/handover - Mark item as handed over (owner or admin)
router.patch('/:id/handover', requireAuth, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id).select('-photo');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed to update handover status.' });
    }

    if (item.status === 'handed_over') {
      return res.status(400).json({ message: 'Item is already marked as handed over.' });
    }

    item.status = 'handed_over';
    await item.save();

    const approvedClaim = await Claim.findOneAndUpdate(
      { item: item._id, status: 'approved' },
      { $set: { status: 'handed_over' } },
      { new: true }
    );

    if (approvedClaim) {
      await Notification.create({
        user: approvedClaim.claimant,
        type: 'item_handed_over',
        item: item._id,
        message: `"${item.title}" has been marked as handed over. Thank you for using the portal.`,
      });
    }

    return res.json({ item });
  } catch (err) {
    return res.status(500).json({ message: 'Could not mark item as handed over.' });
  }
});

module.exports = router;
