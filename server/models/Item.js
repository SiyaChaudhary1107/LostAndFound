const mongoose = require('mongoose');
const { CATEGORIES, LOCATIONS } = require('../config/constants');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: true,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: true,
    },
    location: {
      type: String,
      enum: LOCATIONS,
      required: true,
    },
    date: {
      type: String, // Stored as YYYY-MM-DD for simple filtering and display
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    // Full compressed photo (< 500 KB), excluded from list/search queries
    photo: {
      type: String,
      default: '',
      select: false,
    },
    // Small preview image (~15 KB) shown on list cards
    thumbnail: {
      type: String,
      default: '',
    },
    hasPhoto: {
      type: Boolean,
      default: false,
    },
    // Set by the finder on "found" posts; verified privately when claimed
    verificationQuestion: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    status: {
      type: String,
      enum: ['open', 'claimed', 'handed_over'],
      default: 'open',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Indexes for faster search, filtering, and matching notifications
itemSchema.index({ type: 1, category: 1, location: 1, status: 1 });
itemSchema.index({ date: -1, createdAt: -1 });
itemSchema.index({ postedBy: 1 });

module.exports = mongoose.model('Item', itemSchema);
