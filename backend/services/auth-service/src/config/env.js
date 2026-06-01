'use strict';

const path = require('path');
const dotenv = require('dotenv');

// Load this service's own .env (resolved relative to the service root).
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8001),
  SERVICE_NAME: 'auth-service',
  OTP_EXPIRES_MINUTES: Number(process.env.OTP_EXPIRES_MINUTES || 5),
  OTP_MAX_ATTEMPTS: Number(process.env.OTP_MAX_ATTEMPTS || 5),
  NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:8004',
  CUSTOMER_SERVICE_URL: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8002',
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY || 'fems_internal_key_change_me',
};

module.exports = env;
