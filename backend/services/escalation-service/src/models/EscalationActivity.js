'use strict';

const { DataTypes } = require('sequelize');

/** Escalation history trail (created / reported / status change / note / resolved). */
module.exports = (sequelize) => {
  const EscalationActivity = sequelize.define(
    'EscalationActivity',
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      caseId: { type: DataTypes.UUID, allowNull: false },
      action: { type: DataTypes.STRING(60), allowNull: false },
      actorId: { type: DataTypes.UUID, allowNull: true },
      actorEmail: { type: DataTypes.STRING, allowNull: true },
      note: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'escalation_activities', indexes: [{ fields: ['case_id'] }] }
  );

  return EscalationActivity;
};
