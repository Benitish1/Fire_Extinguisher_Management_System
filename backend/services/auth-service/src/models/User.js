'use strict';

const { DataTypes } = require('sequelize');
const { constants } = require('@fems/shared');

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      fullName: { type: DataTypes.STRING(120), allowNull: false },
      email: {
        type: DataTypes.STRING(160),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      phone: { type: DataTypes.STRING(30), allowNull: true },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      role: {
        type: DataTypes.ENUM(constants.ROLES.ADMIN, constants.ROLES.EMPLOYEE, constants.ROLES.CUSTOMER),
        allowNull: false,
        defaultValue: constants.ROLES.CUSTOMER,
      },
      // Links to a customer-service record when role === CUSTOMER.
      customerId: { type: DataTypes.UUID, allowNull: true },
      branchId: { type: DataTypes.UUID, allowNull: true },
      isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      // Bumped on logout-all / password reset to invalidate existing refresh tokens.
      tokenVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: 'users',
      indexes: [{ fields: ['email'] }, { fields: ['role'] }],
      defaultScope: {
        attributes: { exclude: ['passwordHash'] },
      },
      scopes: {
        withSecret: { attributes: { include: ['passwordHash'] } },
      },
    }
  );

  return User;
};
