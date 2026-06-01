'use strict';

const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/jwt');

/**
 * Authenticate a request using the Bearer access token.
 * On success, attaches `req.user = { id, role, email, ... }`.
 *
 * Works two ways:
 *  - At the gateway: verifies the JWT and forwards identity headers downstream.
 *  - In a service: trusts gateway-injected `x-user-*` headers when present
 *    (internal traffic), else verifies the Bearer token directly.
 */
function authenticate({ trustGatewayHeaders = true } = {}) {
  return (req, _res, next) => {
    // Gateway-forwarded identity (internal network only).
    if (trustGatewayHeaders && req.headers['x-user-id']) {
      req.user = {
        id: req.headers['x-user-id'],
        role: req.headers['x-user-role'],
        email: req.headers['x-user-email'],
      };
      return next();
    }

    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return next(ApiError.unauthorized('Authentication token missing'));
    }

    try {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
      req.accessToken = token;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

/**
 * Restrict a route to one or more roles. Use after authenticate().
 * @param {...string} roles
 */
function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (roles.length && !roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
