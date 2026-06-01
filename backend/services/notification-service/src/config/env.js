'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8004),
  SERVICE_NAME: 'notification-service',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'FEMS Fire Safety <no-reply@fems.io>',
  },
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY || 'fems_internal_key_change_me',
  REMINDER_CRON: process.env.REMINDER_CRON || '0 8 * * *',
  ENABLE_CRON: process.env.ENABLE_CRON !== 'false',
  EXTINGUISHER_SERVICE_URL: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:8003',
  CUSTOMER_SERVICE_URL: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8002',
  ESCALATION_SERVICE_URL: process.env.ESCALATION_SERVICE_URL || 'http://localhost:8006',
};
