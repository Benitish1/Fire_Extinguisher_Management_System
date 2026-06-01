'use strict';

const env = require('./config/env');
const { connectDatabase, startServer, createLogger } = require('@fems/shared');
const { sequelize } = require('./models');
const app = require('./app');
const { scheduleReminders } = require('./jobs/reminder.job');

const logger = createLogger('notification-service');

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'notification-service' });
    startServer(app, { serviceName: 'notification-service', port: env.PORT });
    scheduleReminders();
  } catch (err) {
    logger.error(`Failed to start notification-service: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
