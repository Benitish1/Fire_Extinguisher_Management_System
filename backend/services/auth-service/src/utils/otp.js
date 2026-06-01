'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');

/**
 * Generate a numeric OTP code of the given length (default 6).
 * Uses crypto for unbiased digits.
 */
function generateOtpCode(length = 6) {
  let code = '';
  while (code.length < length) {
    code += crypto.randomInt(0, 10).toString();
  }
  return code;
}

const hashOtp = (code) => bcrypt.hash(code, 8);
const compareOtp = (code, hash) => bcrypt.compare(code, hash);

/**
 * Hash a refresh token for storage (sha256 — fast, deterministic lookup).
 */
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = { generateOtpCode, hashOtp, compareOtp, hashToken };
