'use strict';

const { constants } = require('@fems/shared');
const env = require('../config/env');

const S = constants.EXTINGUISHER_STATUS;

// Statuses set manually by staff that automatic expiry computation must not override.
const MANUAL_STATUSES = new Set([S.RENEWED, S.REPLACED, S.REPORTED]);

/**
 * Whole days from today (UTC date-only) until the given date. Negative = past.
 */
function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

/**
 * Compute the lifecycle status from the expiry date, unless a manual status is
 * locked in.
 * @returns {string} status
 */
function computeStatus(expiryDate, currentStatus) {
  if (currentStatus && MANUAL_STATUSES.has(currentStatus)) return currentStatus;
  const d = daysUntil(expiryDate);
  if (d < 0) return S.EXPIRED;
  if (d <= env.EXPIRING_SOON_DAYS) return S.EXPIRING_SOON;
  return S.ACTIVE;
}

module.exports = { computeStatus, daysUntil, MANUAL_STATUSES };
