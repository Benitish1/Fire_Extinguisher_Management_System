'use strict';

const jwt = require('jsonwebtoken');
const ApiError = require('./ApiError');

function getSecrets() {
  const accessSecret = process.env.JWT_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET || `${accessSecret}_refresh`;
  if (!accessSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return { accessSecret, refreshSecret };
}

/**
 * Sign a short-lived access token.
 * @param {{ id:string|number, role:string, email:string }} payload
 */
function signAccessToken(payload) {
  const { accessSecret } = getSecrets();
  return jwt.sign(payload, accessSecret, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });
}

/**
 * Sign a long-lived refresh token. `tokenVersion`/`jti` let us invalidate sessions.
 */
function signRefreshToken(payload) {
  const { refreshSecret } = getSecrets();
  return jwt.sign(payload, refreshSecret, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });
}

function verifyAccessToken(token) {
  const { accessSecret } = getSecrets();
  try {
    return jwt.verify(token, accessSecret);
  } catch {
    throw ApiError.unauthorized('Invalid or expired access token');
  }
}

function verifyRefreshToken(token) {
  const { refreshSecret } = getSecrets();
  try {
    return jwt.verify(token, refreshSecret);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
