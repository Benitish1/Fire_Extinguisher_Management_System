'use strict';

const { Sequelize } = require('sequelize');
const { createLogger } = require('../utils/logger');

/**
 * Create a Sequelize instance for a single service's own PostgreSQL database.
 * Each microservice owns its database (per FEMS architecture), so every service
 * calls this with its service name to get an isolated connection + logger.
 *
 * @param {object} options
 * @param {string} options.serviceName - used for log labeling
 * @returns {import('sequelize').Sequelize}
 */
function createSequelize({ serviceName = 'service' } = {}) {
  const logger = createLogger(serviceName);

  const {
    DB_HOST = 'localhost',
    DB_PORT = '5432',
    DB_NAME,
    DB_USER = 'postgres',
    DB_PASSWORD = '',
    DB_LOGGING = 'false',
  } = process.env;

  if (!DB_NAME) {
    throw new Error(`[${serviceName}] DB_NAME is not set. Check the service .env file.`);
  }

  const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: Number(DB_PORT),
    dialect: 'postgres',
    logging: DB_LOGGING === 'true' ? (msg) => logger.debug(msg) : false,
    define: {
      underscored: true,
      timestamps: true,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });

  return sequelize;
}

/**
 * Connect + sync a sequelize instance. Returns the same instance.
 */
async function connectDatabase(sequelize, { serviceName = 'service', sync = true } = {}) {
  const logger = createLogger(serviceName);
  await sequelize.authenticate();
  logger.info(`PostgreSQL connection established (${sequelize.config.database})`);
  if (sync) {
    await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
    logger.info('Models synchronized');
  }
  return sequelize;
}

module.exports = { createSequelize, connectDatabase };
