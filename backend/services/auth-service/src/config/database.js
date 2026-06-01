'use strict';

const { createSequelize } = require('@fems/shared');

const sequelize = createSequelize({ serviceName: 'auth-service' });

module.exports = sequelize;
