'use strict';

const { createServiceClient, createLogger } = require('@fems/shared');
const env = require('../config/env');

const logger = createLogger('auth-service');
const { client } = createServiceClient(env.CUSTOMER_SERVICE_URL);
const headers = { 'x-internal-key': env.INTERNAL_API_KEY };

/** Look up a customer record by email (internal). Returns the customer or null. */
async function findByEmail(email) {
  try {
    const { data } = await client.get(`/api/v1/customers/internal/by-email/${encodeURIComponent(email)}`, {
      headers,
    });
    return data?.data || null;
  } catch (err) {
    logger.warn(`customer lookup by email failed: ${err.message}`);
    return null;
  }
}

/** Link a customer record to an auth user id (internal). Best-effort. */
async function linkUser(customerId, userId) {
  try {
    await client.patch(`/api/v1/customers/internal/${customerId}/link-user`, { userId }, { headers });
    return true;
  } catch (err) {
    logger.warn(`customer link-user failed: ${err.message}`);
    return false;
  }
}

module.exports = { findByEmail, linkUser };
