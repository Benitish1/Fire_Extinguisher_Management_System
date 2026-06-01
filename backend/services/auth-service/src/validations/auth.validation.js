'use strict';

const Joi = require('joi');
const { constants } = require('@fems/shared');

const password = Joi.string()
  .min(8)
  .max(72)
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[a-z]/, 'lowercase')
  .pattern(/[0-9]/, 'number')
  .messages({
    'string.pattern.name': 'password must contain at least one {#name} character',
    'string.min': 'password must be at least 8 characters',
  });

const email = Joi.string().email().lowercase().trim().required();
const otpCode = Joi.string().length(6).pattern(/^[0-9]+$/).required();

const registerSchema = Joi.object({
  fullName: Joi.string().min(2).max(120).trim().required(),
  email,
  password: password.required(),
  phone: Joi.string().min(7).max(30).allow('', null),
  // Self-service role selection (product choice). NOTE: this lets anyone sign up
  // as ADMIN/EMPLOYEE — intentional for demo convenience, NOT secure for prod.
  // Defaults to CUSTOMER when omitted.
  role: Joi.string()
    .valid(constants.ROLES.ADMIN, constants.ROLES.EMPLOYEE, constants.ROLES.CUSTOMER)
    .default(constants.ROLES.CUSTOMER),
});

const loginSchema = Joi.object({ email, password: Joi.string().required() });

const verifyOtpSchema = Joi.object({ email, code: otpCode });

const resendOtpSchema = Joi.object({
  email,
  purpose: Joi.string().valid('VERIFY_EMAIL', 'RESET_PASSWORD').default('VERIFY_EMAIL'),
});

const refreshSchema = Joi.object({ refreshToken: Joi.string().required() });
const logoutSchema = Joi.object({ refreshToken: Joi.string().allow('', null) });

const forgotPasswordSchema = Joi.object({ email });
const resetPasswordSchema = Joi.object({
  email,
  code: otpCode,
  newPassword: password.required(),
});

const createStaffSchema = Joi.object({
  fullName: Joi.string().min(2).max(120).trim().required(),
  email,
  password: password.required(),
  phone: Joi.string().min(7).max(30).allow('', null),
  role: Joi.string().valid(constants.ROLES.EMPLOYEE, constants.ROLES.ADMIN).required(),
  branchId: Joi.string().uuid().allow(null),
});

const setActiveSchema = Joi.object({ isActive: Joi.boolean().required() });
const changeRoleSchema = Joi.object({
  role: Joi.string()
    .valid(constants.ROLES.ADMIN, constants.ROLES.EMPLOYEE, constants.ROLES.CUSTOMER)
    .required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  refreshSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createStaffSchema,
  setActiveSchema,
  changeRoleSchema,
};
