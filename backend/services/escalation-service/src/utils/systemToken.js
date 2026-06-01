'use strict';

const { jwt: jwtUtil, constants } = require('@fems/shared');

/** System ADMIN token for background jobs calling other services. */
function systemToken() {
  return jwtUtil.signAccessToken({
    id: '00000000-0000-0000-0000-000000000000',
    role: constants.ROLES.ADMIN,
    email: 'system@fems.io',
  });
}

module.exports = { systemToken };
