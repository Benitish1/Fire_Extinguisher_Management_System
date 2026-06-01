'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8006),
  SERVICE_NAME: 'escalation-service',
  ESCALATION_THRESHOLD: Number(process.env.ESCALATION_THRESHOLD || 1),
  ESCALATION_CRON: process.env.ESCALATION_CRON || '0 9 * * *',
  ENABLE_CRON: process.env.ENABLE_CRON !== 'false',
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY || 'fems_internal_key_change_me',
  NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:8004',
  CUSTOMER_SERVICE_URL: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8002',
  EXTINGUISHER_SERVICE_URL: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:8003',
};
