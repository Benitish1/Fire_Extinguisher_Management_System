'use strict';

require('./config/env');
const { connectDatabase, createLogger } = require('@fems/shared');
const { sequelize, Extinguisher, InventoryItem } = require('./models');
const { computeStatus } = require('./utils/status');

const logger = createLogger('extinguisher-service');

// Fixed demo customer id so seeded units share an owner label. Real linkage to a
// customer-service record + customer login is performed through the UI.
const DEMO_CUSTOMER_ID = '11111111-1111-1111-1111-111111111111';

function isoDaysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const samples = [
  { serialNumber: 'EXT-CO2-0001', type: 'CO2', capacity: '6kg', manufacturer: 'FireGuard', expiry: 400 },
  { serialNumber: 'EXT-DP-0002', type: 'Dry Powder', capacity: '9kg', manufacturer: 'SafePro', expiry: 20 },
  { serialNumber: 'EXT-FOAM-0003', type: 'Foam', capacity: '9L', manufacturer: 'AquaShield', expiry: 6 },
  { serialNumber: 'EXT-WATER-0004', type: 'Water', capacity: '9L', manufacturer: 'FireGuard', expiry: -15 },
  { serialNumber: 'EXT-CO2-0005', type: 'CO2', capacity: '2kg', manufacturer: 'SafePro', expiry: 180 },
];

// Stock catalog of extinguishers available for purchase.
const inventory = [
  { name: 'CO2 Extinguisher 6kg', type: 'CO2', capacity: '6kg', manufacturer: 'FireGuard', unitPrice: 85, quantityAvailable: 40 },
  { name: 'CO2 Extinguisher 2kg', type: 'CO2', capacity: '2kg', manufacturer: 'SafePro', unitPrice: 55, quantityAvailable: 30 },
  { name: 'Dry Powder 9kg', type: 'Dry Powder', capacity: '9kg', manufacturer: 'SafePro', unitPrice: 70, quantityAvailable: 50 },
  { name: 'Foam Extinguisher 9L', type: 'Foam', capacity: '9L', manufacturer: 'AquaShield', unitPrice: 65, quantityAvailable: 25 },
  { name: 'Water Extinguisher 9L', type: 'Water', capacity: '9L', manufacturer: 'FireGuard', unitPrice: 45, quantityAvailable: 35 },
  { name: 'Wet Chemical 6L', type: 'Wet Chemical', capacity: '6L', manufacturer: 'AquaShield', unitPrice: 95, quantityAvailable: 15 },
];

(async () => {
  try {
    await connectDatabase(sequelize, { serviceName: 'extinguisher-service' });
    for (const s of samples) {
      const expiryDate = isoDaysFromNow(s.expiry);
      const purchaseDate = isoDaysFromNow(s.expiry - 365);
      const [ext, created] = await Extinguisher.findOrCreate({
        where: { serialNumber: s.serialNumber },
        defaults: {
          serialNumber: s.serialNumber,
          type: s.type,
          capacity: s.capacity,
          manufacturer: s.manufacturer,
          purchaseDate,
          expiryDate,
          customerId: DEMO_CUSTOMER_ID,
          customerName: 'Demo Customer',
          status: computeStatus(expiryDate),
        },
      });
      logger.info(`${created ? 'Created' : 'Exists '} ${ext.serialNumber} [${ext.status}]`);
    }
    for (const item of inventory) {
      const [row, created] = await InventoryItem.findOrCreate({ where: { name: item.name }, defaults: item });
      logger.info(`${created ? 'Created' : 'Exists '} stock: ${row.name} (qty ${row.quantityAvailable})`);
    }
    logger.info('Extinguisher seed complete.');
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
})();
