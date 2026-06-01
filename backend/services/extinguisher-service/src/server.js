'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');

const logger = createLogger('extinguisher-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'extinguisher-service' });
    startServer(app, { serviceName: 'extinguisher-service', port: env.PORT });
  } catch (err) {
    logger.error(`Failed to start extinguisher-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
