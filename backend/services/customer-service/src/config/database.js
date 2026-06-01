'use strict';

const { createSequelize } = require('@fems/shared');

module.exports = createSequelize({ serviceName: 'customer-service' });
