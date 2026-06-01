'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination, constants } = require('@fems/shared');
const { Notification, sequelize } = require('../models');
const { sendMail } = require('./mailer');
const { sendSms } = require('./sms');
const templates = require('../templates');

const C = constants.NOTIFICATION_CHANNEL;
const ST = constants.NOTIFICATION_STATUS;

/**
 * Render a template (if `template` provided) and deliver across the requested
 * channels, persisting a tracked Notification row per channel.
 *
 * @param {object} p
 * @param {string} [p.template] - key in templates/
 * @param {object} [p.data]     - template data
 * @param {string} [p.subject]  - used when no template
 * @param {string} [p.body]
 * @param {string[]} [p.channels=['EMAIL']]
 * @param {string} p.type
 */
async function dispatch(p) {
  const channels = p.channels && p.channels.length ? p.channels : [C.EMAIL];
  let subject = p.subject;
  let html = p.body;
  let text = p.body;

  if (p.template && templates[p.template]) {
    const rendered = templates[p.template](p.data || {});
    subject = rendered.subject;
    html = rendered.html;
    text = rendered.text;
  }

  const results = [];
  for (const channel of channels) {
    let status = ST.SENT;
    let error = null;
    let meta = p.meta || null;

    if (channel === C.EMAIL && p.to) {
      const r = await sendMail({ to: p.to, subject, html, text });
      if (!r.ok) {
        status = ST.FAILED;
        error = r.error;
      } else if (r.previewUrl) {
        meta = { ...(meta || {}), previewUrl: r.previewUrl };
      }
    } else if (channel === C.SMS) {
      await sendSms({ to: p.phone, message: text || subject });
    }
    // IN_APP is just the persisted row below.

    const row = await Notification.create({
      recipientId: p.recipientId || null,
      recipientEmail: p.to || null,
      recipientRole: p.recipientRole || null,
      channel,
      type: p.type || 'SYSTEM',
      reminderStage: p.reminderStage || null,
      subject: subject || '(no subject)',
      body: text || html || '',
      status,
      relatedType: p.relatedType || null,
      relatedId: p.relatedId || null,
      error,
      meta,
    });
    results.push(row);
  }
  return results;
}

/**
 * Has a reminder for this extinguisher + stage already been sent? (dedupe)
 */
async function reminderAlreadySent(relatedId, reminderStage) {
  const found = await Notification.findOne({
    where: { relatedType: 'extinguisher', relatedId, reminderStage, type: { [Op.in]: ['REMINDER', 'FINAL_WARNING'] } },
  });
  return !!found;
}

/**
 * Build the "belongs to this user" filter. Matches by user id OR email so that
 * notifications addressed by email (e.g. staff "Send" form, which doesn't know
 * the recipient's user id) still reach the customer's notification tab.
 */
function recipientWhere(user) {
  const ors = [];
  if (user?.id) ors.push({ recipientId: user.id });
  if (user?.email) ors.push({ recipientEmail: user.email });
  // No identity → match nothing rather than everything.
  return ors.length ? { [Op.or]: ors } : { id: null };
}

async function listForUser(user, query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = recipientWhere(user);
  if (query.unread === 'true') where.isRead = false;
  const { rows, count } = await Notification.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function listAll(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.type) where.type = query.type;
  if (query.channel) where.channel = query.channel;
  const { rows, count } = await Notification.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function unreadCount(user) {
  return Notification.count({ where: { ...recipientWhere(user), isRead: false } });
}

async function markRead(id, user) {
  const n = await Notification.findByPk(id);
  if (!n) throw ApiError.notFound('Notification not found');
  const ownsById = user?.id && n.recipientId === user.id;
  const ownsByEmail = user?.email && n.recipientEmail === user.email;
  const unassigned = !n.recipientId && !n.recipientEmail;
  if (!ownsById && !ownsByEmail && !unassigned) {
    throw ApiError.forbidden('Not your notification');
  }
  n.isRead = true;
  if (n.status === ST.SENT) n.status = ST.OPENED;
  n.openedAt = n.openedAt || new Date();
  await n.save();
  return n;
}

async function markAllRead(user) {
  await Notification.update(
    { isRead: true, openedAt: new Date() },
    { where: { ...recipientWhere(user), isRead: false } }
  );
  return { success: true };
}

/**
 * Mark unopened reminders older than `days` as IGNORED. Returns affected ids
 * grouped by recipient/related entity so escalation can act on them.
 */
async function markIgnored(days = 3) {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const stale = await Notification.findAll({
    where: {
      type: { [Op.in]: ['REMINDER', 'FINAL_WARNING'] },
      status: ST.SENT,
      isRead: false,
      created_at: { [Op.lt]: cutoff },
    },
  });
  const ids = stale.map((n) => n.id);
  if (ids.length) await Notification.update({ status: ST.IGNORED }, { where: { id: ids } });
  return stale;
}

async function stats() {
  const byStatus = await Notification.findAll({
    attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['status'],
    raw: true,
  });
  const byChannel = await Notification.findAll({
    attributes: ['channel', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['channel'],
    raw: true,
  });
  const total = await Notification.count();
  const toMap = (rows, key) => rows.reduce((a, r) => ({ ...a, [r[key]]: Number(r.count) }), {});
  return { total, byStatus: toMap(byStatus, 'status'), byChannel: toMap(byChannel, 'channel') };
}

module.exports = {
  dispatch,
  reminderAlreadySent,
  listForUser,
  listAll,
  unreadCount,
  markRead,
  markAllRead,
  markIgnored,
  stats,
};
