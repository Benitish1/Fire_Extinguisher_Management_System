'use strict';

const { DataTypes } = require('sequelize');

/**
 * Audit trail for security-relevant auth events (login, logout, OTP, role change,
 * activate/deactivate). Surfaced to admins via the reporting/admin views.
 */
module.exports = (sequelize) => {
  const AuditLog = sequelize.define(
    'AuditLog',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      actorId: { type: DataTypes.UUID, allowNull: true },
      actorEmail: { type: DataTypes.STRING, allowNull: true },
      action: { type: DataTypes.STRING(80), allowNull: false },
      targetId: { type: DataTypes.UUID, allowNull: true },
      meta: { type: DataTypes.JSONB, allowNull: true },
      ip: { type: DataTypes.STRING, allowNull: true },
    },
    {
      tableName: 'audit_logs',
      indexes: [{ fields: ['action'] }, { fields: ['actor_id'] }],
    }
  );

  return AuditLog;
};
