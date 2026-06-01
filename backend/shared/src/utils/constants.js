'use strict';

const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
  CUSTOMER: 'CUSTOMER',
});

const EXTINGUISHER_STATUS = Object.freeze({
  ACTIVE: 'Active',
  EXPIRING_SOON: 'Expiring Soon',
  EXPIRED: 'Expired',
  RENEWED: 'Renewed',
  REPLACED: 'Replaced',
  REPORTED: 'Reported',
});

const NOTIFICATION_CHANNEL = Object.freeze({
  EMAIL: 'EMAIL',
  SMS: 'SMS',
  IN_APP: 'IN_APP',
});

const NOTIFICATION_STATUS = Object.freeze({
  SENT: 'SENT',
  OPENED: 'OPENED',
  IGNORED: 'IGNORED',
  FAILED: 'FAILED',
});

const REMINDER_STAGE = Object.freeze({
  DAYS_30: 'DAYS_30',
  DAYS_14: 'DAYS_14',
  DAYS_7: 'DAYS_7',
  FINAL_WARNING: 'FINAL_WARNING',
});

const ESCALATION_STATUS = Object.freeze({
  OPEN: 'OPEN',
  REPORTED: 'REPORTED',
  RESOLVED: 'RESOLVED',
});

module.exports = {
  ROLES,
  EXTINGUISHER_STATUS,
  NOTIFICATION_CHANNEL,
  NOTIFICATION_STATUS,
  REMINDER_STAGE,
  ESCALATION_STATUS,
};
