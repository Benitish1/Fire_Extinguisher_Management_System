'use strict';

const { ApiError } = require('@fems/shared');
const env = require('../config/env');

/**
 * Guard internal service-to-service routes with a shared secret header.
 * Used for endpoints that run before a user has a JWT (e.g. OTP email on signup).
 */
module.exports = function internalAuth(req, _res, next) {
  const key = req.headers['x-internal-key'];
  if (!key || key !== env.INTERNAL_API_KEY) {
    return next(ApiError.unauthorized('Invalid internal credentials'));
  }
  return next();
};
