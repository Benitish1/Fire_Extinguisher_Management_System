'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/** Log of generated exports for an audit trail of report activity. */
const GeneratedReport = sequelize.define(
  'GeneratedReport',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    kind: { type: DataTypes.STRING(40), allowNull: false }, // DASHBOARD_PDF, CUSTOMERS_CSV...
    format: { type: DataTypes.STRING(10), allowNull: false }, // pdf / csv
    generatedByUserId: { type: DataTypes.UUID, allowNull: true },
    generatedByEmail: { type: DataTypes.STRING, allowNull: true },
    meta: { type: DataTypes.JSONB, allowNull: true },
  },
  { tableName: 'generated_reports' }
);

module.exports = { sequelize, GeneratedReport };
