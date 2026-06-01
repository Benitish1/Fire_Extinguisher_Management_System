'use strict';

const { jwt: jwtUtil, createLogger } = require('@fems/shared');

const logger = createLogger('api-gateway');

/**
 * Strip any client-supplied identity headers so they can't be spoofed — only
 * the gateway is allowed to set them.
 */
function stripIdentityHeaders(req) {
  delete req.headers['x-user-id'];
  delete req.headers['x-user-role'];
  delete req.headers['x-user-email'];
}

/**
 * Verify the Bearer token (when present) and inject trusted identity headers for
 * downstream services. Does NOT reject missing tokens — public routes (login,
 * register, refresh) must pass through. Downstream services enforce their own
 * authorization, rejecting requests without identity headers where required.
 */
function gatewayAuth(req, _res, next) {
  stripIdentityHeaders(req);

  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const decoded = jwtUtil.verifyAccessToken(token);
      req.headers['x-user-id'] = String(decoded.id);
      req.headers['x-user-role'] = decoded.role || '';
      req.headers['x-user-email'] = decoded.email || '';
    } catch {
      // Invalid token — leave identity unset; downstream will 401 if it matters.
      logger.warn(`Rejected invalid token on ${req.method} ${req.originalUrl}`);
    }
  }
  return next();
}

module.exports = { gatewayAuth };
