'use strict';

const { DataTypes } = require('sequelize');

/**
 * Stock catalog of extinguishers available for purchase. `quantityAvailable`
 * decrements each time a unit is sold/registered to a customer from this item.
 */
module.exports = (sequelize) => {
  const InventoryItem = sequelize.define(
    'InventoryItem',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false }, // e.g. "6kg CO2 Extinguisher"
      type: { type: DataTypes.STRING(60), allowNull: false },
      capacity: { type: DataTypes.STRING(30), allowNull: false },
      manufacturer: { type: DataTypes.STRING(120), allowNull: true },
      unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      quantityAvailable: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      tableName: 'inventory_items',
      indexes: [{ fields: ['type'] }, { fields: ['is_active'] }],
    }
  );

  return InventoryItem;
};
