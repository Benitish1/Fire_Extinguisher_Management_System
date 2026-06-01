'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');

const logger = createLogger('maintenance-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'maintenance-service' });
    startServer(app, { serviceName: 'maintenance-service', port: env.PORT });
  } catch (err) {
    logger.error(`Failed to start maintenance-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
