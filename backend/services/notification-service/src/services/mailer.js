'use strict';

const nodemailer = require('nodemailer');
const { createLogger } = require('@fems/shared');
const env = require('../config/env');

const logger = createLogger('notification-service');

let transporterPromise = null;

/**
 * Lazily build a nodemailer transport.
 *  - If SMTP_HOST is configured, use it.
 *  - Otherwise in development, spin up an Ethereal test account so emails are
 *    "sent" and viewable via a preview URL (no real inbox needed).
 */
async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  transporterPromise = (async () => {
    if (env.smtp.host) {
      logger.info(`Using SMTP transport: ${env.smtp.host}:${env.smtp.port}`);
      return nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.secure,
        auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
      });
    }

    try {
      const testAccount = await nodemailer.createTestAccount();
      logger.warn('No SMTP configured — using Ethereal test inbox (preview URLs in logs).');
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
    } catch (err) {
      logger.warn(`Could not create Ethereal account (offline?): ${err.message}. Emails will be logged only.`);
      return null;
    }
  })();

  return transporterPromise;
}

/**
 * Send an email. Returns { ok, previewUrl?, error? }. Never throws.
 */
async function sendMail({ to, subject, html, text }) {
  try {
    const transporter = await getTransporter();
    if (!transporter) {
      logger.info(`[MAIL:LOG-ONLY] to=${to} subject="${subject}"`);
      return { ok: true, previewUrl: null };
    }
    const info = await transporter.sendMail({ from: env.smtp.from, to, subject, html, text });
    const previewUrl = nodemailer.getTestMessageUrl?.(info) || null;
    if (previewUrl) logger.info(`Email sent to ${to} — preview: ${previewUrl}`);
    else logger.info(`Email sent to ${to} (messageId: ${info.messageId})`);
    return { ok: true, previewUrl };
  } catch (err) {
    logger.error(`Email to ${to} failed: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

module.exports = { sendMail };
