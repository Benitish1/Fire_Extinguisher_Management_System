'use strict';

const cron = require('node-cron');
const { createServiceClient, createLogger, constants } = require('@fems/shared');
const env = require('../config/env');
const { systemToken } = require('../utils/systemToken');
const notificationService = require('../services/notification.service');

const logger = createLogger('notification-service');
const ext = createServiceClient(env.EXTINGUISHER_SERVICE_URL);
const cust = createServiceClient(env.CUSTOMER_SERVICE_URL);

const { REMINDER_STAGE, NOTIFICATION_CHANNEL } = constants;

/**
 * Map days-until-expiry to the reminder stage to send (most urgent first).
 * Returns null when no reminder is due.
 */
function stageForDays(days) {
  if (days < 0) return REMINDER_STAGE.FINAL_WARNING;
  if (days <= 7) return REMINDER_STAGE.DAYS_7;
  if (days <= 14) return REMINDER_STAGE.DAYS_14;
  if (days <= 30) return REMINDER_STAGE.DAYS_30;
  return null;
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

async function fetchAllExtinguishers(headers) {
  const all = [];
  let page = 1;
  const limit = 100;
  // Guard against runaway loops.
  for (let i = 0; i < 100; i += 1) {
    const { data } = await ext.client.get('/api/v1/extinguishers', {
      params: { page, limit },
      headers,
    });
    const items = data?.data || [];
    all.push(...items);
    const meta = data?.meta;
    if (!meta || page >= meta.totalPages) break;
    page += 1;
  }
  return all;
}

const emailCache = new Map();
async function resolveCustomer(customerId, headers) {
  if (emailCache.has(customerId)) return emailCache.get(customerId);
  try {
    const { data } = await cust.client.get(`/api/v1/customers/${customerId}`, { headers });
    const c = data?.data;
    const resolved = { email: c?.email || null, name: c?.fullName || c?.companyName || null, userId: c?.userId || null };
    emailCache.set(customerId, resolved);
    return resolved;
  } catch {
    const fallback = { email: null, name: null, userId: null };
    emailCache.set(customerId, fallback);
    return fallback;
  }
}

/**
 * One reminder sweep: refresh statuses, then send any due reminders (deduped per
 * extinguisher+stage), and mark stale unopened reminders as IGNORED.
 */
async function runReminderSweep() {
  const headers = { authorization: `Bearer ${systemToken()}` };
  logger.info('Reminder sweep started');

  try {
    await ext.client.post('/api/v1/extinguishers/refresh-statuses', {}, { headers });
  } catch (err) {
    logger.warn(`refresh-statuses failed: ${err.message}`);
  }

  let extinguishers = [];
  try {
    extinguishers = await fetchAllExtinguishers(headers);
  } catch (err) {
    logger.error(`Could not fetch extinguishers: ${err.message}`);
    return { sent: 0, skipped: 0 };
  }

  let sent = 0;
  let skipped = 0;

  for (const e of extinguishers) {
    // Skip units already replaced/renewed out of the danger zone handled by status.
    const days = daysUntil(e.expiryDate);
    const stage = stageForDays(days);
    if (!stage) {
      skipped += 1;
      continue;
    }
    if (await notificationService.reminderAlreadySent(e.id, stage)) {
      skipped += 1;
      continue;
    }

    const customer = await resolveCustomer(e.customerId, headers);
    const isFinal = stage === REMINDER_STAGE.FINAL_WARNING;

    await notificationService.dispatch({
      to: customer.email,
      phone: null,
      recipientId: customer.userId,
      recipientRole: constants.ROLES.CUSTOMER,
      channels: customer.email
        ? [NOTIFICATION_CHANNEL.EMAIL, NOTIFICATION_CHANNEL.IN_APP, NOTIFICATION_CHANNEL.SMS]
        : [NOTIFICATION_CHANNEL.IN_APP, NOTIFICATION_CHANNEL.SMS],
      type: isFinal ? 'FINAL_WARNING' : 'REMINDER',
      reminderStage: stage,
      template: 'reminder',
      data: {
        customerName: customer.name || e.customerName,
        serialNumber: e.serialNumber,
        type: e.type,
        expiryDate: e.expiryDate,
        days,
        stage,
      },
      relatedType: 'extinguisher',
      relatedId: e.id,
      meta: { customerId: e.customerId, expiryDate: e.expiryDate },
    });
    sent += 1;
  }

  // Flag reminders ignored for > 3 days (escalation-service consumes these).
  const ignored = await notificationService.markIgnored(3);

  logger.info(`Reminder sweep done — sent ${sent}, skipped ${skipped}, ignored ${ignored.length}`);
  return { sent, skipped, ignored: ignored.length };
}

function scheduleReminders() {
  if (!env.ENABLE_CRON) {
    logger.warn('Reminder cron disabled (ENABLE_CRON=false)');
    return;
  }
  if (!cron.validate(env.REMINDER_CRON)) {
    logger.error(`Invalid REMINDER_CRON "${env.REMINDER_CRON}" — cron not scheduled`);
    return;
  }
  cron.schedule(env.REMINDER_CRON, () => {
    runReminderSweep().catch((err) => logger.error(`Reminder sweep error: ${err.message}`));
  });
  logger.info(`Reminder cron scheduled: "${env.REMINDER_CRON}"`);
}

module.exports = { scheduleReminders, runReminderSweep };
