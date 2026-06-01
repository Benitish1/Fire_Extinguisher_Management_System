'use strict';

const Joi = require('joi');
const { constants } = require('@fems/shared');

const ST = constants.ESCALATION_STATUS;

const createManualSchema = Joi.object({
  customerId: Joi.string().uuid().required(),
  customerName: Joi.string().max(160).allow('', null),
  customerEmail: Joi.string().email().allow('', null),
  extinguisherId: Joi.string().uuid().allow(null),
  extinguisherSerial: Joi.string().max(80).allow('', null),
  ignoredCount: Joi.number().integer().min(0).default(0),
  reason: Joi.string().min(3).max(2000).required(),
});

const statusSchema = Joi.object({
  status: Joi.string().valid(ST.OPEN, ST.REPORTED, ST.RESOLVED).required(),
  note: Joi.string().max(2000).allow('', null),
});

const noteSchema = Joi.object({ note: Joi.string().min(1).max(2000).required() });

module.exports = { createManualSchema, statusSchema, noteSchema };
