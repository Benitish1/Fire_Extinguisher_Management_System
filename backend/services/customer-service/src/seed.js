'use strict';

require('./config/env');
const { connectDatabase, createLogger } = require('@fems/shared');
const { sequelize, Customer } = require('./models');

const logger = createLogger('customer-service');

const demo = [
  {
    fullName: 'Demo Customer',
    nationalId: '1199012345678901',
    phone: '+250788000111',
    email: 'customer@fems.io',
    address: 'KG 11 Ave, Kigali',
    companyName: 'Acme Safety Ltd',
  },
  {
    fullName: 'Bright Hotels Ltd',
    nationalId: 'RW-COMP-44521',
    phone: '+250788222333',
    email: 'facilities@brighthotels.rw',
    address: 'Nyarugenge, Kigali',
    companyName: 'Bright Hotels Ltd',
  },
];

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'customer-service' });
    for (const c of demo) {
      const [row, created] = await Customer.findOrCreate({ where: { email: c.email }, defaults: c });
      logger.info(`${created ? 'Created' : 'Exists '} customer ${row.email}`);
    }
    logger.info('Customer seed complete.');
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
