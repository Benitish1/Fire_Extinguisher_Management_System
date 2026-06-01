'use strict';

const Joi = require('joi');
const { RECORD_TYPE, RECORD_STATUS } = require('../models/MaintenanceRecord');
const { REQUEST_STATUS } = require('../models/MaintenanceRequest');

const createRequestSchema = Joi.object({
  customerId: Joi.string().uuid().allow(null),
  extinguisherId: Joi.string().uuid().allow(null),
  extinguisherSerial: Joi.string().max(80).allow('', null),
  requestType: Joi.string().valid(...Object.values(RECORD_TYPE)).default('INSPECTION'),
  description: Joi.string().max(2000).allow('', null),
  preferredDate: Joi.date().iso().allow(null),
});

const requestStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(REQUEST_STATUS)).required(),
});

const scheduleSchema = Joi.object({
  requestId: Joi.string().uuid().allow(null),
  extinguisherId: Joi.string().uuid().required(),
  extinguisherSerial: Joi.string().max(80).allow('', null),
  customerId: Joi.string().uuid().allow(null),
  type: Joi.string().valid(...Object.values(RECORD_TYPE)).default('INSPECTION'),
  scheduledDate: Joi.date().iso().required(),
  technicianId: Joi.string().uuid().allow(null),
  technicianName: Joi.string().max(120).allow('', null),
  technicianNotes: Joi.string().max(2000).allow('', null),
});

const updateRecordSchema = Joi.object({
  status: Joi.string().valid(...Object.values(RECORD_STATUS)),
  scheduledDate: Joi.date().iso(),
  technicianId: Joi.string().uuid().allow(null),
  technicianName: Joi.string().max(120).allow('', null),
  technicianNotes: Joi.string().max(2000).allow('', null),
  outcome: Joi.string().max(2000).allow('', null),
  cost: Joi.number().min(0).allow(null),
}).min(1);

const completeSchema = Joi.object({
  technicianNotes: Joi.string().max(2000).allow('', null),
  outcome: Joi.string().max(2000).allow('', null),
  cost: Joi.number().min(0).allow(null),
  newExpiryDate: Joi.date().iso().allow(null),
});

module.exports = {
  createRequestSchema,
  requestStatusSchema,
  scheduleSchema,
  updateRecordSchema,
  completeSchema,
};
