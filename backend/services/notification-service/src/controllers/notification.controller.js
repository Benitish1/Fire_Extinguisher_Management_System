'use strict';

const { asyncHandler, response } = require('@fems/shared');
const service = require('../services/notification.service');
const { runReminderSweep } = require('../jobs/reminder.job');

// Internal: deliver a transactional email (called by auth-service).
const internalEmail = asyncHandler(async (req, res) => {
  const { to, subject, template, data, body } = req.body;
  await service.dispatch({
    to,
    channels: ['EMAIL'],
    type: (template || 'system').toUpperCase(),
    subject,
    template,
    data,
    body,
  });
  return response.ok(res, { message: 'Email dispatched' });
});

// Staff: send a manual notification / broadcast.
const send = asyncHandler(async (req, res) => {
  const rows = await service.dispatch(req.body);
  return response.created(res, { message: 'Notification sent', data: rows });
});

// Current user's in-app notifications (matched by user id OR email).
const myNotifications = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listForUser(req.user, req.query);
  return response.ok(res, { message: 'Notifications', data: items, meta });
});

const myUnreadCount = asyncHandler(async (req, res) => {
  const count = await service.unreadCount(req.user);
  return response.ok(res, { message: 'Unread count', data: { count } });
});

const markRead = asyncHandler(async (req, res) => {
  const n = await service.markRead(req.params.id, req.user);
  return response.ok(res, { message: 'Marked read', data: n });
});

const markAllRead = asyncHandler(async (req, res) => {
  await service.markAllRead(req.user);
  return response.ok(res, { message: 'All marked read' });
});

// Admin: all notifications + stats.
const listAll = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listAll(req.query);
  return response.ok(res, { message: 'All notifications', data: items, meta });
});

const stats = asyncHandler(async (_req, res) => {
  const data = await service.stats();
  return response.ok(res, { message: 'Notification stats', data });
});

// Admin/employee: manually trigger the reminder sweep.
const trigger = asyncHandler(async (_req, res) => {
  const result = await runReminderSweep();
  return response.ok(res, { message: 'Reminder sweep executed', data: result });
});

module.exports = {
  internalEmail,
  send,
  myNotifications,
  myUnreadCount,
  markRead,
  markAllRead,
  listAll,
  stats,
  trigger,
};
