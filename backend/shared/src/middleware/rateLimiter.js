'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Build a rate limiter with sensible defaults and the FEMS failure envelope.
 */
function buildRateLimiter({ windowMs, max, message } = {}) {
  return rateLimit({
    windowMs: windowMs || Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: max || Number(process.env.RATE_LIMIT_MAX || 300),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message: message || 'Too many requests, please try again later.',
        data: null,
        errors: null,
      });
    },
  });
}

// Stricter limiter for auth endpoints (login, OTP, password reset).
const authLimiter = buildRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 30),
  message: 'Too many authentication attempts, please try again later.',
});

module.exports = { buildRateLimiter, authLimiter };
