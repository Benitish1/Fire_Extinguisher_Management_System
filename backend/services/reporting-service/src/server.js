'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');

const logger = createLogger('reporting-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'reporting-service' });
    startServer(app, { serviceName: 'reporting-service', port: env.PORT });
  } catch (err) {
    logger.error(`Failed to start reporting-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
