'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { createLogger } = require('./utils/logger');
const { buildRateLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/**
 * Build a pre-wired Express app for a microservice.
 * Adds security headers, CORS, JSON parsing, request logging, a health check,
 * and a base rate limiter. The caller mounts routes via `mount(app)` and the
 * 404 + error handlers are attached afterwards automatically.
 *
 * @param {object} opts
 * @param {string} opts.serviceName
 * @param {(app: import('express').Express) => void} opts.mount - mounts routes
 * @param {boolean} [opts.rateLimit=true]
 * @returns {import('express').Express}
 */
function createApp({ serviceName, mount, rateLimit = true }) {
  const app = express();
  const logger = createLogger(serviceName);

  app.disable('x-powered-by');
  // Services sit behind the API gateway, which forwards X-Forwarded-For.
  // Trust the first hop so client IPs (and express-rate-limit) resolve correctly.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (process.env.CORS_ORIGIN || '*').split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use(
    morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
      stream: { write: (msg) => logger.http?.(msg.trim()) ?? logger.info(msg.trim()) },
    })
  );

  if (rateLimit) app.use(buildRateLimiter());

  app.get('/health', (_req, res) =>
    res.json({ success: true, message: `${serviceName} healthy`, data: { service: serviceName, uptime: process.uptime() } })
  );

  if (typeof mount === 'function') mount(app);

  app.use(notFoundHandler);
  app.use(errorHandler(serviceName));

  return app;
}

/**
 * Start an HTTP server with graceful shutdown.
 */
function startServer(app, { serviceName, port }) {
  const logger = createLogger(serviceName);
  const server = app.listen(port, () => {
    logger.info(`${serviceName} listening on port ${port}`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down ${serviceName}`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

module.exports = { createApp, startServer };
