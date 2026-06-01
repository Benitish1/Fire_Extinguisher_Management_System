'use strict';

const ApiError = require('../utils/ApiError');
const { createLogger } = require('../utils/logger');

/**
 * 404 handler — must be registered after all routes.
 */
function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error handler. Normalizes Sequelize, JWT, and ApiError instances
 * into the standard failure envelope. Register last.
 *
 * @param {string} serviceName
 */
function errorHandler(serviceName = 'service') {
  const logger = createLogger(serviceName);

  // eslint-disable-next-line no-unused-vars
  return (err, req, res, _next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';
    let details = err.details || null;

    // Sequelize validation / unique constraint errors
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
      statusCode = 400;
      message = 'Database validation failed';
      details = err.errors?.map((e) => ({ field: e.path, message: e.message }));
    } else if (err.name === 'SequelizeForeignKeyConstraintError') {
      statusCode = 409;
      message = 'Related record constraint violation';
    } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      statusCode = 401;
      message = 'Invalid or expired token';
    }

    if (statusCode >= 500) {
      logger.error(`${req.method} ${req.originalUrl} -> ${statusCode}: ${err.message}`, {
        stack: err.stack,
      });
    } else {
      logger.warn(`${req.method} ${req.originalUrl} -> ${statusCode}: ${message}`);
    }

    res.status(statusCode).json({
      success: false,
      message,
      data: null,
      errors: details,
      ...(process.env.NODE_ENV === 'development' && statusCode >= 500
        ? { stack: err.stack }
        : {}),
    });
  };
}

module.exports = { notFoundHandler, errorHandler };
