'use strict';

const { DataTypes } = require('sequelize');

/**
 * Lightweight inspection-history entries owned by the extinguisher (status
 * changes, inspections noted, renew/replace events). Formal maintenance/recharge
 * workflows live in maintenance-service.
 */
module.exports = (sequelize) => {
  const InspectionRecord = sequelize.define(
    'InspectionRecord',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      extinguisherId: { type: DataTypes.UUID, allowNull: false },
      event: { type: DataTypes.STRING(60), allowNull: false }, // INSPECTED, RENEWED, REPLACED, STATUS_CHANGE...
      fromStatus: { type: DataTypes.STRING(30), allowNull: true },
      toStatus: { type: DataTypes.STRING(30), allowNull: true },
      inspectionDate: { type: DataTypes.DATEONLY, allowNull: true },
      actorId: { type: DataTypes.UUID, allowNull: true },
      actorEmail: { type: DataTypes.STRING, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: 'inspection_records',
      indexes: [{ fields: ['extinguisher_id'] }],
    }
  );

  return InspectionRecord;
};
