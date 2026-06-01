'use strict';

require('./config/env');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');

const { createLogger, buildRateLimiter } = require('@fems/shared');
const env = require('./config/env');
const { gatewayAuth } = require('./middleware/gatewayAuth');

const logger = createLogger('api-gateway');
const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(
  morgan('dev', { stream: { write: (m) => logger.info(m.trim()) } })
);

// Gateway health (before rate limiting so monitors aren't throttled).
app.get('/health', (_req, res) =>
  res.json({ success: true, message: 'api-gateway healthy', data: { service: 'api-gateway' } })
);

app.use(buildRateLimiter());

// Block internal service-to-service routes from public exposure.
app.use((req, res, next) => {
  if (req.path.includes('/internal')) {
    return res.status(403).json({ success: false, message: 'Forbidden', data: null });
  }
  return next();
});

// Verify JWT (if present) and inject trusted identity headers.
app.use(gatewayAuth);

/**
 * Mount a proxy for a path prefix. Mounted at root with a function-based
 * pathFilter so the full original path is preserved and forwarded to the target
 * service (no path rewriting needed).
 */
function proxy(prefix, target) {
  app.use(
    createProxyMiddleware({
      pathFilter: (path) => path === prefix || path.startsWith(`${prefix}/`),
      target,
      changeOrigin: true,
      xfwd: true,
      on: {
        error: (err, _req, res) => {
          logger.error(`Proxy error -> ${target}: ${err.message}`);
          if (res && !res.headersSent) {
            res.writeHead(502, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({ success: false, message: 'Service temporarily unavailable', data: null })
            );
          }
        },
      },
    })
  );
}

// Route table: prefix -> service.
proxy('/api/v1/auth', env.services.auth);
proxy('/api/v1/users', env.services.auth);
proxy('/api/v1/customers', env.services.customer);
proxy('/api/v1/extinguishers', env.services.extinguisher);
proxy('/api/v1/notifications', env.services.notification);
proxy('/api/v1/maintenance', env.services.maintenance);
proxy('/api/v1/escalations', env.services.escalation);
proxy('/api/v1/reports', env.services.reporting);

// 404 for anything unmatched.
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}`, data: null })
);

module.exports = app;
