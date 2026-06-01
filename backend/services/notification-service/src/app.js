'use strict';

require('./config/env');
const { createApp } = require('@fems/shared');
const routes = require('./routes');

module.exports = createApp({
  serviceName: 'notification-service',
  mount: (a) => a.use('/api/v1/notifications', routes),
});
