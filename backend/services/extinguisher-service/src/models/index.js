'use strict';

const sequelize = require('../config/database');

const Extinguisher = require('./Extinguisher')(sequelize);
const InspectionRecord = require('./InspectionRecord')(sequelize);
const InventoryItem = require('./InventoryItem')(sequelize);

Extinguisher.hasMany(InspectionRecord, {
  foreignKey: 'extinguisherId',
  onDelete: 'CASCADE',
  as: 'inspections',
});
InspectionRecord.belongsTo(Extinguisher, { foreignKey: 'extinguisherId' });

module.exports = { sequelize, Extinguisher, InspectionRecord, InventoryItem };
