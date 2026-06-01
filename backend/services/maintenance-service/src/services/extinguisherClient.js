'use strict';

const { createServiceClient, createLogger } = require('@fems/shared');
const env = require('../config/env');

const logger = createLogger('maintenance-service');
const { client, authHeaders } = createServiceClient(env.EXTINGUISHER_SERVICE_URL);

/**
 * Tell extinguisher-service an inspection happened (stamps lastInspectionDate,
 * optionally renews expiry + recomputes status). Best-effort.
 */
async function recordInspection(req, extinguisherId, { inspectionDate, notes, nextExpiryDate }) {
  try {
    await client.post(
      `/api/v1/extinguishers/${extinguisherId}/inspections`,
      { inspectionDate, notes, nextExpiryDate },
      { headers: authHeaders(req) }
    );
    return true;
  } catch (err) {
    logger.warn(`Failed to sync inspection to extinguisher-service: ${err.message}`);
    return false;
  }
}

async function setStatus(req, extinguisherId, status, notes) {
  try {
    await client.patch(
      `/api/v1/extinguishers/${extinguisherId}/status`,
      { status, notes },
      { headers: authHeaders(req) }
    );
    return true;
  } catch (err) {
    logger.warn(`Failed to set extinguisher status: ${err.message}`);
    return false;
  }
}

module.exports = { recordInspection, setStatus };
