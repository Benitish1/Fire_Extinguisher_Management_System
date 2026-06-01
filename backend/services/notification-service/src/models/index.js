'use strict';

const sequelize = require('../config/database');

const Notification = require('./Notification')(sequelize);

module.exports = { sequelize, Notification };
