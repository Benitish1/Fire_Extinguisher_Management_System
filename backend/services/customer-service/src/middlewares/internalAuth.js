'use strict';

const { ApiError } = require('@fems/shared');
const env = require('../config/env');

/**
 * Guard internal service-to-service routes with a shared secret header.
 * Used by auth-service to look up / link a customer by email at login time
 * (before the user has any customer-scoped JWT).
 */
module.exports = function internalAuth(req, _res, next) {
  const key = req.headers['x-internal-key'];
  if (!key || key !== env.INTERNAL_API_KEY) {
    return next(ApiError.unauthorized('Invalid internal credentials'));
  }
  return next();
};
