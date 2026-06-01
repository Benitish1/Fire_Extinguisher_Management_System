'use strict';

const cron = require('node-cron');
const { createLogger } = require('@fems/shared');
const env = require('../config/env');
const escalationService = require('../services/escalation.service');

const logger = createLogger('escalation-service');

function scheduleEscalationScan() {
  if (!env.ENABLE_CRON) {
    logger.warn('Escalation cron disabled (ENABLE_CRON=false)');
    return;
  }
  if (!cron.validate(env.ESCALATION_CRON)) {
    logger.error(`Invalid ESCALATION_CRON "${env.ESCALATION_CRON}" — not scheduled`);
    return;
  }
  cron.schedule(env.ESCALATION_CRON, () => {
    escalationService
      .runScan(null)
      .then((r) => logger.info(`Escalation scan: created ${r.created}, updated ${r.updated}`))
      .catch((err) => logger.error(`Escalation scan error: ${err.message}`));
  });
  logger.info(`Escalation cron scheduled: "${env.ESCALATION_CRON}"`);
}

module.exports = { scheduleEscalationScan };
