'use strict';

const { DataTypes } = require('sequelize');
const { constants } = require('@fems/shared');

const C = constants.NOTIFICATION_CHANNEL;
const ST = constants.NOTIFICATION_STATUS;

module.exports = (sequelize) => {
  const Notification = sequelize.define(
    'Notification',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      // Recipient (auth user id when known; always keep the email/role for display).
      recipientId: { type: DataTypes.UUID, allowNull: true },
      recipientEmail: { type: DataTypes.STRING(160), allowNull: true },
      recipientRole: { type: DataTypes.STRING(20), allowNull: true },
      channel: {
        type: DataTypes.ENUM(C.EMAIL, C.SMS, C.IN_APP),
        allowNull: false,
        defaultValue: C.IN_APP,
      },
      type: { type: DataTypes.STRING(60), allowNull: false }, // REMINDER, FINAL_WARNING, OTP, SYSTEM...
      reminderStage: { type: DataTypes.STRING(20), allowNull: true }, // DAYS_30 / DAYS_14 / DAYS_7 / FINAL_WARNING
      subject: { type: DataTypes.STRING(200), allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM(ST.SENT, ST.OPENED, ST.IGNORED, ST.FAILED),
        allowNull: false,
        defaultValue: ST.SENT,
      },
      // Related domain entity (e.g. extinguisher) for dedupe + drill-through.
      relatedType: { type: DataTypes.STRING(40), allowNull: true },
      relatedId: { type: DataTypes.UUID, allowNull: true },
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      openedAt: { type: DataTypes.DATE, allowNull: true },
      error: { type: DataTypes.TEXT, allowNull: true },
      meta: { type: DataTypes.JSONB, allowNull: true },
    },
    {
      tableName: 'notifications',
      indexes: [
        { fields: ['recipient_id'] },
        { fields: ['status'] },
        { fields: ['type'] },
        { fields: ['related_type', 'related_id'] },
      ],
    }
  );

  return Notification;
};
