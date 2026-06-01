'use strict';

const { createServiceClient, createLogger } = require('@fems/shared');
const env = require('../config/env');
const { systemToken } = require('../utils/systemToken');

const logger = createLogger('escalation-service');
const notif = createServiceClient(env.NOTIFICATION_SERVICE_URL);
const customer = createServiceClient(env.CUSTOMER_SERVICE_URL);

const sysHeaders = () => ({ authorization: `Bearer ${systemToken()}` });

/** Pull ignored reminder notifications from notification-service. */
async function fetchIgnoredNotifications() {
  try {
    const all = [];
    let page = 1;
    for (let i = 0; i < 50; i += 1) {
      const { data } = await notif.client.get('/api/v1/notifications', {
        params: { status: 'IGNORED', limit: 100, page },
        headers: sysHeaders(),
      });
      all.push(...(data?.data || []));
      const meta = data?.meta;
      if (!meta || page >= meta.totalPages) break;
      page += 1;
    }
    return all;
  } catch (err) {
    logger.warn(`Could not fetch ignored notifications: ${err.message}`);
    return [];
  }
}

/** Flag a customer (non-)compliant in customer-service. */
async function setCustomerCompliance(customerId, isCompliant) {
  try {
    await customer.client.patch(
      `/api/v1/customers/${customerId}/compliance`,
      { isCompliant },
      { headers: sysHeaders() }
    );
    return true;
  } catch (err) {
    logger.warn(`Could not update compliance for ${customerId}: ${err.message}`);
    return false;
  }
}

/** Fetch a customer record (for name/email on the case). */
async function getCustomer(customerId) {
  try {
    const { data } = await customer.client.get(`/api/v1/customers/${customerId}`, {
      headers: sysHeaders(),
    });
    return data?.data || null;
  } catch {
    return null;
  }
}

/** Notify all admins via notification-service (in-app). */
async function notifyAdmins({ subject, body, relatedId }) {
  try {
    await notif.client.post(
      '/api/v1/notifications',
      {
        recipientRole: 'ADMIN',
        channels: ['IN_APP'],
        type: 'ESCALATION',
        subject,
        body,
        relatedType: 'escalation',
        relatedId,
      },
      { headers: sysHeaders() }
    );
    return true;
  } catch (err) {
    logger.warn(`Could not notify admins: ${err.message}`);
    return false;
  }
}

module.exports = {
  fetchIgnoredNotifications,
  setCustomerCompliance,
  getCustomer,
  notifyAdmins,
};
