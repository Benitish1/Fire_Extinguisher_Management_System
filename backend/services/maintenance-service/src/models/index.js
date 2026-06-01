'use strict';

const sequelize = require('../config/database');

const MaintenanceRequest = require('./MaintenanceRequest')(sequelize);
const MaintenanceRecord = require('./MaintenanceRecord')(sequelize);

MaintenanceRequest.hasMany(MaintenanceRecord, { foreignKey: 'requestId', as: 'records' });
MaintenanceRecord.belongsTo(MaintenanceRequest, { foreignKey: 'requestId', as: 'request' });

module.exports = { sequelize, MaintenanceRequest, MaintenanceRecord };
