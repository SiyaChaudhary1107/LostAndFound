const rateLimit = require('express-rate-limit');

// Limit login/register attempts to slow down brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait 15 minutes and try again.' },
});

// Limit claim submissions to prevent spamming verification answers
const claimLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many claim attempts. Please wait 15 minutes and try again.' },
});

module.exports = { authLimiter, claimLimiter };
