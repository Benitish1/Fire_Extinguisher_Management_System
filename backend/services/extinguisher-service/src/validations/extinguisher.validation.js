'use strict';

const Joi = require('joi');
const { constants } = require('@fems/shared');

const S = constants.EXTINGUISHER_STATUS;

const createSchema = Joi.object({
  serialNumber: Joi.string().min(2).max(80).trim().required(),
  type: Joi.string().min(1).max(60).trim().required(),
  capacity: Joi.string().min(1).max(30).trim().required(),
  manufacturer: Joi.string().max(120).allow('', null),
  purchaseDate: Joi.date().iso().required(),
  expiryDate: Joi.date().iso().greater(Joi.ref('purchaseDate')).required().messages({
    'date.greater': 'expiryDate must be after purchaseDate',
  }),
  lastInspectionDate: Joi.date().iso().allow(null),
  customerId: Joi.string().uuid().required(),
  customerName: Joi.string().max(160).allow('', null),
  // When set, the unit is sold from stock and that item's quantity is decremented.
  inventoryItemId: Joi.string().uuid().allow(null),
  notes: Joi.string().max(2000).allow('', null),
});

const inventoryCreateSchema = Joi.object({
  name: Joi.string().min(2).max(120).trim().required(),
  type: Joi.string().min(1).max(60).trim().required(),
  capacity: Joi.string().min(1).max(30).trim().required(),
  manufacturer: Joi.string().max(120).allow('', null),
  unitPrice: Joi.number().min(0).allow(null),
  quantityAvailable: Joi.number().integer().min(0).default(0),
  isActive: Joi.boolean().default(true),
});

const inventoryUpdateSchema = inventoryCreateSchema
  .fork(['name', 'type', 'capacity'], (s) => s.optional())
  .min(1);

const updateSchema = createSchema.fork(
  ['serialNumber', 'type', 'capacity', 'purchaseDate', 'expiryDate', 'customerId'],
  (s) => s.optional()
);

const statusSchema = Joi.object({
  status: Joi.string()
    .valid(S.ACTIVE, S.EXPIRING_SOON, S.EXPIRED, S.RENEWED, S.REPLACED, S.REPORTED)
    .required(),
  notes: Joi.string().max(2000).allow('', null),
});

const inspectionSchema = Joi.object({
  inspectionDate: Joi.date().iso().default(() => new Date()),
  notes: Joi.string().max(2000).allow('', null),
  nextExpiryDate: Joi.date().iso().allow(null),
});

const listQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  sortBy: Joi.string(),
  sortDir: Joi.string().valid('ASC', 'DESC', 'asc', 'desc'),
  search: Joi.string().allow(''),
  status: Joi.string(),
  customerId: Joi.string().uuid(),
}).unknown(true);

module.exports = {
  createSchema,
  updateSchema,
  statusSchema,
  inspectionSchema,
  listQuerySchema,
  inventoryCreateSchema,
  inventoryUpdateSchema,
};
