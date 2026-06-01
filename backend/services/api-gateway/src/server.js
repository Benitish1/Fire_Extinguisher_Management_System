'use strict';

const env = require('./config/env');
const { startServer } = require('@fems/shared');
const app = require('./app');

startServer(app, { serviceName: 'api-gateway', port: env.PORT });
