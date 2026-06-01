'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');

const logger = createLogger('auth-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'auth-service' });
    startServer(app, { serviceName: 'auth-service', port: env.PORT });
  } catch (err) {
    logger.error(`Failed to start auth-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
