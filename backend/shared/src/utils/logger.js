'use strict';

const path = require('path');
const fs = require('fs');
const winston = require('winston');

const loggers = new Map();

/**
 * Create (or reuse) a Winston logger labeled per service.
 * Logs to console and to <service>/logs/{combined,error}.log.
 *
 * @param {string} serviceName
 * @returns {import('winston').Logger}
 */
function createLogger(serviceName = 'service') {
  if (loggers.has(serviceName)) return loggers.get(serviceName);

  const logDir = path.join(process.cwd(), 'logs');
  try {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
  } catch {
    /* ignore — fall back to console-only */
  }

  const { combine, timestamp, printf, colorize, errors, json } = winston.format;

  const consoleFormat = combine(
    colorize(),
    timestamp({ format: 'HH:mm:ss' }),
    printf(({ level, message, timestamp: ts, stack }) => {
      return `${ts} [${serviceName}] ${level}: ${stack || message}`;
    })
  );

  const fileFormat = combine(timestamp(), errors({ stack: true }), json());

  const transports = [new winston.transports.Console({ format: consoleFormat })];

  try {
    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, 'error.log'),
        level: 'error',
        format: fileFormat,
      }),
      new winston.transports.File({
        filename: path.join(logDir, 'combined.log'),
        format: fileFormat,
      })
    );
  } catch {
    /* ignore file transport failures */
  }

  const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: serviceName },
    transports,
    exitOnError: false,
  });

  loggers.set(serviceName, logger);
  return logger;
}

module.exports = { createLogger };
