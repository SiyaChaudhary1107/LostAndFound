const mongoose = require('mongoose');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidDateString(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''));
}

// Escape regex special characters before building a MongoDB RegExp
function escapeRegex(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Validate base64 image data URI and verify decoded size <= maxBytes
function validateImageDataUrl(dataUrl, maxBytes) {
  if (!dataUrl) return { ok: true, value: '' };
  if (typeof dataUrl !== 'string') {
    return { ok: false, message: 'Invalid image format.' };
  }

  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return { ok: false, message: 'Only JPEG, PNG, or WebP images are allowed.' };
  }

  const base64Data = match[2];
  const padding = base64Data.endsWith('==') ? 2 : base64Data.endsWith('=') ? 1 : 0;
  const byteSize = Math.floor((base64Data.length * 3) / 4) - padding;

  if (byteSize > maxBytes) {
    const kb = Math.round(maxBytes / 1024);
    return { ok: false, message: `Image must be under ${kb} KB.` };
  }

  return { ok: true, value: dataUrl };
}

module.exports = {
  isValidObjectId,
  isValidEmail,
  isValidDateString,
  escapeRegex,
  validateImageDataUrl,
};
