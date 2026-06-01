'use strict';

const { jwt: jwtUtil, constants } = require('@fems/shared');

/**
 * Mint a short-lived system access token so background jobs (cron) can call
 * other services through their normal JWT auth as a trusted ADMIN actor.
 */
function systemToken() {
  return jwtUtil.signAccessToken({
    id: '00000000-0000-0000-0000-000000000000',
    role: constants.ROLES.ADMIN,
    email: 'system@fems.io',
  });
}

module.exports = { systemToken };
