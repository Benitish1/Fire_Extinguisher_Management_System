'use strict';

const { DataTypes } = require('sequelize');

const REQUEST_STATUS = Object.freeze({
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  SCHEDULED: 'SCHEDULED',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
});

/**
 * A maintenance request raised by a customer ("Request maintenance").
 */
module.exports = (sequelize) => {
  const MaintenanceRequest = sequelize.define(
    'MaintenanceRequest',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      customerId: { type: DataTypes.UUID, allowNull: true },
      requestedByUserId: { type: DataTypes.UUID, allowNull: true },
      extinguisherId: { type: DataTypes.UUID, allowNull: true },
      extinguisherSerial: { type: DataTypes.STRING(80), allowNull: true },
      requestType: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'INSPECTION' },
      description: { type: DataTypes.TEXT, allowNull: true },
      preferredDate: { type: DataTypes.DATEONLY, allowNull: true },
      status: {
        type: DataTypes.ENUM(...Object.values(REQUEST_STATUS)),
        allowNull: false,
        defaultValue: REQUEST_STATUS.PENDING,
      },
    },
    { tableName: 'maintenance_requests', indexes: [{ fields: ['customer_id'] }, { fields: ['status'] }] }
  );

  MaintenanceRequest.STATUS = REQUEST_STATUS;
  return MaintenanceRequest;
};

module.exports.REQUEST_STATUS = REQUEST_STATUS;
