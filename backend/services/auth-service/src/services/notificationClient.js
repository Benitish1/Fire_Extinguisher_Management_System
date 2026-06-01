'use strict';

const { createServiceClient, createLogger } = require('@fems/shared');
const env = require('../config/env');

const logger = createLogger('auth-service');
const { client } = createServiceClient(env.NOTIFICATION_SERVICE_URL);

/**
 * Ask the notification-service to deliver a transactional email.
 * Failures are logged but do not block the auth flow — in development the OTP
 * is also logged to the console so testing works without a live SMTP server.
 *
 * @param {object} payload
 * @param {string} payload.to
 * @param {string} payload.subject
 * @param {string} payload.template - 'otp' | 'reset' | 'welcome'
 * @param {object} payload.data
 */
async function sendEmail(payload) {
  try {
    await client.post('/api/v1/notifications/internal/email', payload, {
      headers: { 'x-internal-key': env.INTERNAL_API_KEY },
    });
    return true;
  } catch (err) {
    logger.warn(`notification-service email failed (${payload.template}): ${err.message}`);
    if (env.NODE_ENV !== 'production' && payload.data?.code) {
      logger.info(`[DEV] OTP for ${payload.to}: ${payload.data.code}`);
    }
    return false;
  }
}

module.exports = { sendEmail };
