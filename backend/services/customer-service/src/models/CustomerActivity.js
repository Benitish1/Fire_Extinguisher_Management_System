'use strict';

const { DataTypes } = require('sequelize');

/**
 * Per-customer history trail (created / updated / deleted / restored / note).
 * Powers the "View customer history" feature.
 */
module.exports = (sequelize) => {
  const CustomerActivity = sequelize.define(
    'CustomerActivity',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      customerId: { type: DataTypes.UUID, allowNull: false },
      action: { type: DataTypes.STRING(60), allowNull: false },
      actorId: { type: DataTypes.UUID, allowNull: true },
      actorEmail: { type: DataTypes.STRING, allowNull: true },
      note: { type: DataTypes.TEXT, allowNull: true },
      changes: { type: DataTypes.JSONB, allowNull: true },
    },
    {
      tableName: 'customer_activities',
      indexes: [{ fields: ['customer_id'] }],
    }
  );

  return CustomerActivity;
};
