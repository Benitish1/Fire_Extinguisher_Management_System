'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8003),
  SERVICE_NAME: 'extinguisher-service',
  EXPIRING_SOON_DAYS: Number(process.env.EXPIRING_SOON_DAYS || 30),
  CUSTOMER_SERVICE_URL: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8002',
};
