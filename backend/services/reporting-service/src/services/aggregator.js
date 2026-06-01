'use strict';

const { createServiceClient, createLogger } = require('@fems/shared');
const env = require('../config/env');

const logger = createLogger('reporting-service');

const clients = {
  customer: createServiceClient(env.services.customer),
  extinguisher: createServiceClient(env.services.extinguisher),
  notification: createServiceClient(env.services.notification),
  maintenance: createServiceClient(env.services.maintenance),
  escalation: createServiceClient(env.services.escalation),
};

/** Forward the caller's identity so downstream RBAC passes. */
function headers(req) {
  return clients.customer.authHeaders(req);
}

async function safeGet(client, url, req, params) {
  try {
    const { data } = await client.client.get(url, { headers: headers(req), params });
    return data;
  } catch (err) {
    logger.warn(`aggregator GET ${url} failed: ${err.message}`);
    return null;
  }
}

/** Fetch a paginated collection up to `cap` items. */
async function fetchAll(client, url, req, cap = 1000) {
  const items = [];
  let page = 1;
  const limit = 100;
  for (let i = 0; i < cap / limit + 1; i += 1) {
    const data = await safeGet(client, url, req, { page, limit });
    if (!data) break;
    items.push(...(data.data || []));
    const meta = data.meta;
    if (!meta || page >= meta.totalPages || items.length >= cap) break;
    page += 1;
  }
  return items;
}

async function getExtinguisherSummary(req) {
  return (await safeGet(clients.extinguisher, '/api/v1/extinguishers/summary', req))?.data || {};
}
async function getCustomers(req) {
  return fetchAll(clients.customer, '/api/v1/customers', req);
}
async function getExtinguishers(req) {
  return fetchAll(clients.extinguisher, '/api/v1/extinguishers', req);
}
async function getNotificationStats(req) {
  return (await safeGet(clients.notification, '/api/v1/notifications/stats', req))?.data || {};
}
async function getEscalationStats(req) {
  return (await safeGet(clients.escalation, '/api/v1/escalations/stats', req))?.data || {};
}
async function getMaintenanceRecords(req) {
  return fetchAll(clients.maintenance, '/api/v1/maintenance/records', req);
}

module.exports = {
  getExtinguisherSummary,
  getCustomers,
  getExtinguishers,
  getNotificationStats,
  getEscalationStats,
  getMaintenanceRecords,
};
