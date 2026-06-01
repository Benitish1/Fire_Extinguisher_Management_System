'use strict';

/**
 * @fems/shared — barrel export of the reusable backend foundation.
 */
const { createSequelize, connectDatabase } = require('./config/database');
const { createApp, startServer } = require('./createApp');
const { createLogger } = require('./utils/logger');
const ApiError = require('./utils/ApiError');
const response = require('./utils/response');
const jwt = require('./utils/jwt');
const pagination = require('./utils/pagination');
const constants = require('./utils/constants');
const { createServiceClient } = require('./utils/httpClient');

const asyncHandler = require('./middleware/asyncHandler');
const { authenticate, authorize } = require('./middleware/auth');
const validate = require('./middleware/validate');
const { buildRateLimiter, authLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

module.exports = {
  // db + app
  createSequelize,
  connectDatabase,
  createApp,
  startServer,
  createLogger,
  createServiceClient,
  // utils
  ApiError,
  response,
  jwt,
  pagination,
  constants,
  // middleware
  asyncHandler,
  authenticate,
  authorize,
  validate,
  buildRateLimiter,
  authLimiter,
  notFoundHandler,
  errorHandler,
};
