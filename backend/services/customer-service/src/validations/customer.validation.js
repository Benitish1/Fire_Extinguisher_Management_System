'use strict';

const Joi = require('joi');

const createCustomerSchema = Joi.object({
  fullName: Joi.string().min(2).max(120).trim().required(),
  nationalId: Joi.string().min(4).max(40).trim().required(),
  phone: Joi.string().min(7).max(30).trim().required(),
  email: Joi.string().email().lowercase().trim().required(),
  address: Joi.string().max(255).allow('', null),
  companyName: Joi.string().max(160).allow('', null),
  registrationDate: Joi.date().iso().allow(null),
  userId: Joi.string().uuid().allow(null),
});

const updateCustomerSchema = createCustomerSchema.fork(
  ['fullName', 'nationalId', 'phone', 'email'],
  (s) => s.optional()
);

const noteSchema = Joi.object({ note: Joi.string().min(1).max(2000).required() });

const listQuerySchema = Joi.object({
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  sortBy: Joi.string(),
  sortDir: Joi.string().valid('ASC', 'DESC', 'asc', 'desc'),
  search: Joi.string().allow(''),
  isCompliant: Joi.string().valid('true', 'false'),
}).unknown(true);

module.exports = { createCustomerSchema, updateCustomerSchema, noteSchema, listQuerySchema };
