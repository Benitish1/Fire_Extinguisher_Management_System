'use strict';

require('./config/env');
const { createApp } = require('@fems/shared');
const routes = require('./routes');

module.exports = createApp({
  serviceName: 'maintenance-service',
  mount: (a) => a.use('/api/v1/maintenance', routes),
});
