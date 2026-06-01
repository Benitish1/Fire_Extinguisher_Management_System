'use strict';

const { asyncHandler, response } = require('@fems/shared');
const authService = require('../services/auth.service');

const ctxOf = (req) => ({
  ip: req.ip,
  userAgent: req.headers['user-agent'],
  user: req.user,
});

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body, ctxOf(req));
  return response.created(res, {
    message: 'Registration successful. Check your email for the verification code.',
    data: result,
  });
});

const verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyOtp(req.body, ctxOf(req));
  return response.ok(res, { message: 'Account verified. Welcome to FEMS!', data: result });
});

const resendOtp = asyncHandler(async (req, res) => {
  const result = await authService.resendOtp(req.body);
  return response.ok(res, { message: 'A new code has been sent.', data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, ctxOf(req));
  return response.ok(res, { message: 'Login successful', data: result });
});

const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body, ctxOf(req));
  return response.ok(res, { message: 'Token refreshed', data: result });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body, ctxOf(req));
  return response.ok(res, { message: 'Logged out successfully' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  return response.ok(res, { message: result.message });
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body, ctxOf(req));
  return response.ok(res, { message: result.message });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  return response.ok(res, { message: 'Current user', data: user });
});

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  me,
};
