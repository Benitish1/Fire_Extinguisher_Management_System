'use strict';

const { createLogger } = require('@fems/shared');
const logger = createLogger('notification-service');

/**
 * SMS simulation — logs the message as if it were dispatched to a gateway.
 * Swap this out for Twilio/Africa's Talking in production.
 */
async function sendSms({ to, message }) {
  logger.info(`[SMS-SIM] to=${to || 'n/a'} :: ${message}`);
  return { ok: true, simulated: true };
}

module.exports = { sendSms };
