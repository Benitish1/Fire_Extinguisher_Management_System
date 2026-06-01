'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Customer = sequelize.define(
    'Customer',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      fullName: { type: DataTypes.STRING(120), allowNull: false },
      nationalId: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      phone: { type: DataTypes.STRING(30), allowNull: false },
      email: {
        type: DataTypes.STRING(160),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      address: { type: DataTypes.STRING(255), allowNull: true },
      companyName: { type: DataTypes.STRING(160), allowNull: true },
      registrationDate: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
      // Linked auth user id (CUSTOMER role) once the customer has a login.
      userId: { type: DataTypes.UUID, allowNull: true },
      // Employee (auth user id) who registered this customer.
      registeredBy: { type: DataTypes.UUID, allowNull: true },
      isCompliant: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      tableName: 'customers',
      paranoid: true, // soft delete -> deleted_at
      indexes: [{ fields: ['email'] }, { fields: ['national_id'] }, { fields: ['user_id'] }],
    }
  );

  return Customer;
};
