'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');
const { scheduleEscalationScan } = require('./jobs/escalation.job');

const logger = createLogger('escalation-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'escalation-service' });
    startServer(app, { serviceName: 'escalation-service', port: env.PORT });
    scheduleEscalationScan();
  } catch (err) {
    logger.error(`Failed to start escalation-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
