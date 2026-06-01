'use strict';

const { DataTypes } = require('sequelize');
const { constants } = require('@fems/shared');

const S = constants.EXTINGUISHER_STATUS;

module.exports = (sequelize) => {
  const Extinguisher = sequelize.define(
    'Extinguisher',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      serialNumber: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      type: { type: DataTypes.STRING(60), allowNull: false }, // CO2, Dry Powder, Foam, Water...
      capacity: { type: DataTypes.STRING(30), allowNull: false }, // e.g. "6kg", "9L"
      manufacturer: { type: DataTypes.STRING(120), allowNull: true },
      purchaseDate: { type: DataTypes.DATEONLY, allowNull: false },
      expiryDate: { type: DataTypes.DATEONLY, allowNull: false },
      lastInspectionDate: { type: DataTypes.DATEONLY, allowNull: true },
      customerId: { type: DataTypes.UUID, allowNull: false },
      // Cached customer label for fast list rendering (denormalized).
      customerName: { type: DataTypes.STRING(160), allowNull: true },
      status: {
        type: DataTypes.ENUM(
          S.ACTIVE,
          S.EXPIRING_SOON,
          S.EXPIRED,
          S.RENEWED,
          S.REPLACED,
          S.REPORTED
        ),
        allowNull: false,
        defaultValue: S.ACTIVE,
      },
      registeredBy: { type: DataTypes.UUID, allowNull: true },
      // Stock item this unit was sold from (when bought from inventory).
      inventoryItemId: { type: DataTypes.UUID, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: 'extinguishers',
      indexes: [
        { fields: ['serial_number'] },
        { fields: ['customer_id'] },
        { fields: ['status'] },
        { fields: ['expiry_date'] },
      ],
    }
  );

  return Extinguisher;
};
