'use strict';

const { DataTypes } = require('sequelize');

/**
 * Persisted refresh-token sessions. Enables session management + secure logout:
 * logout revokes the row; refresh checks the row is present and not revoked.
 */
module.exports = (sequelize) => {
  const RefreshToken = sequelize.define(
    'RefreshToken',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: { type: DataTypes.UUID, allowNull: false },
      tokenHash: { type: DataTypes.STRING, allowNull: false },
      userAgent: { type: DataTypes.STRING, allowNull: true },
      ip: { type: DataTypes.STRING, allowNull: true },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      revokedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: 'refresh_tokens',
      indexes: [{ fields: ['user_id'] }, { fields: ['token_hash'] }],
    }
  );

  return RefreshToken;
};
