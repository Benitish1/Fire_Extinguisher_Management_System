'use strict';

const Joi = require('joi');
const { constants } = require('@fems/shared');

const C = constants.NOTIFICATION_CHANNEL;

// Internal email request (used by auth-service for OTP / reset / welcome).
const internalEmailSchema = Joi.object({
  to: Joi.string().email().required(),
  subject: Joi.string().allow('', null),
  template: Joi.string().valid('otp', 'reset', 'welcome', 'reminder').allow(null),
  data: Joi.object().unknown(true).default({}),
  body: Joi.string().allow('', null),
});

// Staff broadcast / manual send.
const sendSchema = Joi.object({
  to: Joi.string().email().allow(null),
  phone: Joi.string().allow('', null),
  recipientId: Joi.string().uuid().allow(null),
  recipientRole: Joi.string().valid('ADMIN', 'EMPLOYEE', 'CUSTOMER').allow(null),
  channels: Joi.array().items(Joi.string().valid(C.EMAIL, C.SMS, C.IN_APP)).min(1).default([C.IN_APP]),
  type: Joi.string().default('SYSTEM'),
  subject: Joi.string().required(),
  body: Joi.string().required(),
  relatedType: Joi.string().allow(null),
  relatedId: Joi.string().uuid().allow(null),
});

module.exports = { internalEmailSchema, sendSchema };
