'use strict';

const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const Otp = require('./Otp')(sequelize);
const RefreshToken = require('./RefreshToken')(sequelize);
const AuditLog = require('./AuditLog')(sequelize);

// Associations
User.hasMany(Otp, { foreignKey: 'userId', onDelete: 'CASCADE' });
Otp.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(RefreshToken, { foreignKey: 'userId', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Otp, RefreshToken, AuditLog };
