'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 4000),
  SERVICE_NAME: 'api-gateway',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  services: {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:8001',
    customer: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:8002',
    extinguisher: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:8003',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:8004',
    maintenance: process.env.MAINTENANCE_SERVICE_URL || 'http://localhost:8005',
    escalation: process.env.ESCALATION_SERVICE_URL || 'http://localhost:8006',
    reporting: process.env.REPORTING_SERVICE_URL || 'http://localhost:8007',
  },
};
