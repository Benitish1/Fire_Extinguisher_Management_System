'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8005),
  SERVICE_NAME: 'maintenance-service',
  EXTINGUISHER_SERVICE_URL: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:8003',
};
