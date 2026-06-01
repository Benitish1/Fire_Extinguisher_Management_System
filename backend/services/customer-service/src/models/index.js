'use strict';

const sequelize = require('../config/database');

const Customer = require('./Customer')(sequelize);
const CustomerActivity = require('./CustomerActivity')(sequelize);

Customer.hasMany(CustomerActivity, { foreignKey: 'customerId', onDelete: 'CASCADE', as: 'activities' });
CustomerActivity.belongsTo(Customer, { foreignKey: 'customerId' });

module.exports = { sequelize, Customer, CustomerActivity };
