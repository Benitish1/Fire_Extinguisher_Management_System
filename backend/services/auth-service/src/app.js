'use strict';

require('./config/env');
const { createApp } = require('@fems/shared');
const routes = require('./routes');

const app = createApp({
  serviceName: 'auth-service',
  mount: (a) => {
    a.use('/api/v1', routes);
  },
});

module.exports = app;
