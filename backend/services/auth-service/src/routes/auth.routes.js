'use strict';

const { Router } = require('express');
const { validate, authenticate, authLimiter } = require('@fems/shared');
const ctrl = require('../controllers/auth.controller');
const v = require('../validations/auth.validation');

const router = Router();

// Public auth endpoints (rate-limited).
router.post('/register', authLimiter, validate(v.registerSchema), ctrl.register);
router.post('/verify-otp', authLimiter, validate(v.verifyOtpSchema), ctrl.verifyOtp);
router.post('/resend-otp', authLimiter, validate(v.resendOtpSchema), ctrl.resendOtp);
router.post('/login', authLimiter, validate(v.loginSchema), ctrl.login);
router.post('/refresh', validate(v.refreshSchema), ctrl.refresh);
router.post('/logout', validate(v.logoutSchema), ctrl.logout);
router.post('/forgot-password', authLimiter, validate(v.forgotPasswordSchema), ctrl.forgotPassword);
router.post('/reset-password', authLimiter, validate(v.resetPasswordSchema), ctrl.resetPassword);

// Authenticated.
router.get('/me', authenticate(), ctrl.me);

module.exports = router;
