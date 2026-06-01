'use strict';

const sequelize = require('../config/database');

const EscalationCase = require('./EscalationCase')(sequelize);
const EscalationActivity = require('./EscalationActivity')(sequelize);

EscalationCase.hasMany(EscalationActivity, { foreignKey: 'caseId', onDelete: 'CASCADE', as: 'activities' });
EscalationActivity.belongsTo(EscalationCase, { foreignKey: 'caseId' });

module.exports = { sequelize, EscalationCase, EscalationActivity };
