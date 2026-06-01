'use strict';

const { DataTypes } = require('sequelize');
const { constants } = require('@fems/shared');

const ST = constants.ESCALATION_STATUS;

module.exports = (sequelize) => {
  const EscalationCase = sequelize.define(
    'EscalationCase',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      caseNumber: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      customerId: { type: DataTypes.UUID, allowNull: false },
      customerName: { type: DataTypes.STRING(160), allowNull: true },
      customerEmail: { type: DataTypes.STRING(160), allowNull: true },
      extinguisherId: { type: DataTypes.UUID, allowNull: true },
      extinguisherSerial: { type: DataTypes.STRING(80), allowNull: true },
      ignoredCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      reason: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM(ST.OPEN, ST.REPORTED, ST.RESOLVED),
        allowNull: false,
        defaultValue: ST.OPEN,
      },
      // Police report tracking.
      reportDate: { type: DataTypes.DATE, allowNull: true },
      reportStatus: { type: DataTypes.STRING(40), allowNull: true }, // DRAFT / FILED / ACKNOWLEDGED
      policeReportRef: { type: DataTypes.STRING(60), allowNull: true },
      policeReportBody: { type: DataTypes.TEXT, allowNull: true },
      resolvedAt: { type: DataTypes.DATE, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: 'escalation_cases',
      indexes: [{ fields: ['customer_id'] }, { fields: ['status'] }, { fields: ['case_number'] }],
    }
  );

  return EscalationCase;
};
