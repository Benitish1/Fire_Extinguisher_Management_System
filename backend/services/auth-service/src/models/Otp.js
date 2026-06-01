'use strict';

const { DataTypes } = require('sequelize');

const PURPOSE = Object.freeze({ VERIFY_EMAIL: 'VERIFY_EMAIL', RESET_PASSWORD: 'RESET_PASSWORD' });

module.exports = (sequelize) => {
  const Otp = sequelize.define(
    'Otp',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: { type: DataTypes.UUID, allowNull: false },
      // Hash of the 6-digit code — never store the raw OTP.
      codeHash: { type: DataTypes.STRING, allowNull: false },
      purpose: {
        type: DataTypes.ENUM(PURPOSE.VERIFY_EMAIL, PURPOSE.RESET_PASSWORD),
        allowNull: false,
      },
      attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      consumedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: 'otps',
      indexes: [{ fields: ['user_id', 'purpose'] }],
    }
  );

  Otp.PURPOSE = PURPOSE;
  return Otp;
};

module.exports.PURPOSE = PURPOSE;
