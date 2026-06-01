'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 8002),
  SERVICE_NAME: 'customer-service',
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY || 'fems_internal_key_change_me',
};
