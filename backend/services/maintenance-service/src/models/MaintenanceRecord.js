'use strict';

const { DataTypes } = require('sequelize');

const RECORD_TYPE = Object.freeze({
  INSPECTION: 'INSPECTION',
  RECHARGE: 'RECHARGE',
  REPLACEMENT: 'REPLACEMENT',
  REPAIR: 'REPAIR',
});

const RECORD_STATUS = Object.freeze({
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

/**
 * A scheduled/performed maintenance work order (inspection, recharge,
 * replacement, repair) — also serves as the customer's appointment.
 */
module.exports = (sequelize) => {
  const MaintenanceRecord = sequelize.define(
    'MaintenanceRecord',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      requestId: { type: DataTypes.UUID, allowNull: true },
      extinguisherId: { type: DataTypes.UUID, allowNull: false },
      extinguisherSerial: { type: DataTypes.STRING(80), allowNull: true },
      customerId: { type: DataTypes.UUID, allowNull: true },
      type: {
        type: DataTypes.ENUM(...Object.values(RECORD_TYPE)),
        allowNull: false,
        defaultValue: RECORD_TYPE.INSPECTION,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(RECORD_STATUS)),
        allowNull: false,
        defaultValue: RECORD_STATUS.SCHEDULED,
      },
      scheduledDate: { type: DataTypes.DATE, allowNull: false },
      completedDate: { type: DataTypes.DATE, allowNull: true },
      technicianId: { type: DataTypes.UUID, allowNull: true },
      technicianName: { type: DataTypes.STRING(120), allowNull: true },
      technicianNotes: { type: DataTypes.TEXT, allowNull: true },
      outcome: { type: DataTypes.TEXT, allowNull: true },
      cost: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      // Renewal info for inspections that extend expiry.
      newExpiryDate: { type: DataTypes.DATEONLY, allowNull: true },
      // Customer confirmation of the appointment.
      customerConfirmed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      confirmedAt: { type: DataTypes.DATE, allowNull: true },
      createdByUserId: { type: DataTypes.UUID, allowNull: true },
    },
    {
      tableName: 'maintenance_records',
      indexes: [
        { fields: ['extinguisher_id'] },
        { fields: ['customer_id'] },
        { fields: ['status'] },
        { fields: ['type'] },
      ],
    }
  );

  MaintenanceRecord.TYPE = RECORD_TYPE;
  MaintenanceRecord.STATUS = RECORD_STATUS;
  return MaintenanceRecord;
};

module.exports.RECORD_TYPE = RECORD_TYPE;
module.exports.RECORD_STATUS = RECORD_STATUS;
