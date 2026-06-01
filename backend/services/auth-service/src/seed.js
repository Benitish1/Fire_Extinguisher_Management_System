'use strict';

/**
 * Seed demo accounts (admin, safety officer, customer). Idempotent — upserts by
 * email. Run with: npm run seed --workspace=auth-service
 */
require('./config/env');
const { connectDatabase, createLogger, constants } = require('@fems/shared');
const { sequelize, User } = require('./models');
const { hashPassword } = require('./utils/password');

const logger = createLogger('auth-service');

const accounts = [
  {
    fullName: 'System Administrator',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@fems.io',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!',
    role: constants.ROLES.ADMIN,
  },
  {
    fullName: 'Safety Officer',
    email: process.env.SEED_EMPLOYEE_EMAIL || 'officer@fems.io',
    password: process.env.SEED_EMPLOYEE_PASSWORD || 'Officer123!',
    role: constants.ROLES.EMPLOYEE,
  },
  {
    fullName: 'Demo Customer',
    email: process.env.SEED_CUSTOMER_EMAIL || 'customer@fems.io',
    password: process.env.SEED_CUSTOMER_PASSWORD || 'Customer123!',
    role: constants.ROLES.CUSTOMER,
  },
];

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'auth-service' });
    for (const acc of accounts) {
      const [user, created] = await User.findOrCreate({
        where: { email: acc.email },
        defaults: {
          fullName: acc.fullName,
          email: acc.email,
          role: acc.role,
          passwordHash: await hashPassword(acc.password),
          isVerified: true,
          isActive: true,
        },
      });
      logger.info(`${created ? 'Created' : 'Exists '} ${acc.role.padEnd(8)} ${user.email}`);
    }
    logger.info('Auth seed complete.');
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
