'use strict';

const { Op } = require('sequelize');
const { ApiError, jwt: jwtUtil } = require('@fems/shared');
const { User, Otp, RefreshToken, AuditLog } = require('../models');
const { PURPOSE } = require('../models/Otp');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateOtpCode, hashOtp, compareOtp, hashToken } = require('../utils/otp');
const { sendEmail } = require('./notificationClient');
const customerClient = require('./customerClient');
const env = require('../config/env');

/**
 * For a CUSTOMER, match their email to a customer record and link both sides
 * (user.customerId ↔ customer.userId). This lets the customer see the
 * extinguishers they bought and receive in-app expiry notifications.
 * Best-effort — never blocks login.
 */
async function linkCustomerIfNeeded(user) {
  if (user.role !== 'CUSTOMER' || user.customerId) return;
  const customer = await customerClient.findByEmail(user.email);
  if (!customer) return;
  user.customerId = customer.id;
  await user.save();
  if (customer.userId !== user.id) {
    await customerClient.linkUser(customer.id, user.id);
  }
}

function publicUser(user) {
  const u = user.toJSON ? user.toJSON() : user;
  delete u.passwordHash;
  return u;
}

async function audit(action, { actor, targetId, meta, ip } = {}) {
  try {
    await AuditLog.create({
      action,
      actorId: actor?.id || null,
      actorEmail: actor?.email || null,
      targetId: targetId || null,
      meta: meta || null,
      ip: ip || null,
    });
  } catch {
    /* never let audit logging break the request */
  }
}

/**
 * Create + persist an OTP for a user, invalidating prior unused codes for the
 * same purpose, then email it.
 */
async function issueOtp(user, purpose) {
  await Otp.update(
    { consumedAt: new Date() },
    { where: { userId: user.id, purpose, consumedAt: null } }
  );

  const code = generateOtpCode(6);
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRES_MINUTES * 60 * 1000);

  await Otp.create({ userId: user.id, codeHash, purpose, expiresAt });

  await sendEmail({
    to: user.email,
    subject:
      purpose === PURPOSE.RESET_PASSWORD
        ? 'Your FEMS password reset code'
        : 'Verify your FEMS account',
    template: purpose === PURPOSE.RESET_PASSWORD ? 'reset' : 'otp',
    data: { code, fullName: user.fullName, minutes: env.OTP_EXPIRES_MINUTES },
  });

  return { expiresAt };
}

async function register({ fullName, email, password, phone, role }, ctx = {}) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    fullName,
    email,
    phone,
    passwordHash,
    // Role is chosen on the sign-up form (product choice — see registerSchema note);
    // defaults to CUSTOMER. Every self-registered account still requires OTP
    // email verification regardless of role.
    role: role || 'CUSTOMER',
    isVerified: false,
  });

  const { expiresAt } = await issueOtp(user, PURPOSE.VERIFY_EMAIL);
  await audit('REGISTER', { actor: { id: user.id, email }, targetId: user.id, ip: ctx.ip });

  return { user: publicUser(user), otpExpiresAt: expiresAt };
}

async function verifyOtp({ email, code }, ctx = {}) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw ApiError.notFound('Account not found');
  if (user.isVerified) return issueSession(user, ctx); // idempotent

  const otp = await Otp.findOne({
    where: { userId: user.id, purpose: PURPOSE.VERIFY_EMAIL, consumedAt: null },
    order: [['created_at', 'DESC']],
  });
  if (!otp) throw ApiError.badRequest('No active verification code. Please request a new one.');
  if (otp.expiresAt < new Date()) throw ApiError.badRequest('Verification code expired');
  if (otp.attempts >= env.OTP_MAX_ATTEMPTS)
    throw ApiError.tooMany('Too many attempts. Please request a new code.');

  const valid = await compareOtp(code, otp.codeHash);
  if (!valid) {
    await otp.increment('attempts');
    throw ApiError.badRequest('Incorrect verification code');
  }

  otp.consumedAt = new Date();
  await otp.save();
  user.isVerified = true;
  await user.save();
  await audit('VERIFY_EMAIL', { actor: user, targetId: user.id, ip: ctx.ip });

  return issueSession(user, ctx);
}

async function resendOtp({ email, purpose = PURPOSE.VERIFY_EMAIL }) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw ApiError.notFound('Account not found');
  if (purpose === PURPOSE.VERIFY_EMAIL && user.isVerified)
    throw ApiError.badRequest('Account already verified');
  const { expiresAt } = await issueOtp(user, purpose);
  return { otpExpiresAt: expiresAt };
}

/**
 * Issue access + refresh tokens and persist the refresh session.
 */
async function issueSession(user, ctx = {}) {
  // Link a CUSTOMER to their customer record (best-effort) before issuing tokens
  // so the returned user carries customerId for the frontend.
  try {
    await linkCustomerIfNeeded(user);
  } catch {
    /* never block login on linking */
  }

  const payload = { id: user.id, role: user.role, email: user.email, ver: user.tokenVersion };
  const accessToken = jwtUtil.signAccessToken(payload);
  const refreshToken = jwtUtil.signRefreshToken({ id: user.id, ver: user.tokenVersion });

  const decoded = jwtUtil.verifyRefreshToken(refreshToken);
  await RefreshToken.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    userAgent: ctx.userAgent,
    ip: ctx.ip,
    expiresAt: new Date(decoded.exp * 1000),
  });

  user.lastLoginAt = new Date();
  await user.save();

  return { user: publicUser(user), accessToken, refreshToken };
}

async function login({ email, password }, ctx = {}) {
  const user = await User.scope('withSecret').findOne({ where: { email } });
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  const match = await comparePassword(password, user.passwordHash);
  if (!match) {
    await audit('LOGIN_FAILED', { actor: { email }, ip: ctx.ip });
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Account is deactivated. Contact an administrator.');
  if (!user.isVerified) {
    await issueOtp(user, PURPOSE.VERIFY_EMAIL);
    throw new ApiError(403, 'Account not verified. A new verification code has been sent.', {
      details: { requiresVerification: true, email },
    });
  }

  await audit('LOGIN', { actor: user, targetId: user.id, ip: ctx.ip });
  return issueSession(user, ctx);
}

async function refresh({ refreshToken }, ctx = {}) {
  if (!refreshToken) throw ApiError.unauthorized('Refresh token required');
  const decoded = jwtUtil.verifyRefreshToken(refreshToken);

  const stored = await RefreshToken.findOne({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
  });
  if (!stored) throw ApiError.unauthorized('Session expired or revoked. Please log in again.');

  const user = await User.findByPk(decoded.id);
  if (!user || !user.isActive) throw ApiError.unauthorized('Account unavailable');
  if (decoded.ver !== user.tokenVersion)
    throw ApiError.unauthorized('Session invalidated. Please log in again.');

  // Rotate: revoke the old token, issue a fresh pair.
  stored.revokedAt = new Date();
  await stored.save();
  return issueSession(user, ctx);
}

async function logout({ refreshToken }, ctx = {}) {
  if (refreshToken) {
    await RefreshToken.update(
      { revokedAt: new Date() },
      { where: { tokenHash: hashToken(refreshToken), revokedAt: null } }
    );
  }
  await audit('LOGOUT', { actor: ctx.user, ip: ctx.ip });
  return { success: true };
}

async function forgotPassword({ email }) {
  const user = await User.findOne({ where: { email } });
  // Always succeed to avoid leaking which emails exist.
  if (user) await issueOtp(user, PURPOSE.RESET_PASSWORD);
  return { message: 'If that email is registered, a reset code has been sent.' };
}

async function resetPassword({ email, code, newPassword }, ctx = {}) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw ApiError.badRequest('Invalid reset request');

  const otp = await Otp.findOne({
    where: { userId: user.id, purpose: PURPOSE.RESET_PASSWORD, consumedAt: null },
    order: [['created_at', 'DESC']],
  });
  if (!otp) throw ApiError.badRequest('No active reset code. Please request a new one.');
  if (otp.expiresAt < new Date()) throw ApiError.badRequest('Reset code expired');
  if (otp.attempts >= env.OTP_MAX_ATTEMPTS)
    throw ApiError.tooMany('Too many attempts. Please request a new code.');

  const valid = await compareOtp(code, otp.codeHash);
  if (!valid) {
    await otp.increment('attempts');
    throw ApiError.badRequest('Incorrect reset code');
  }

  otp.consumedAt = new Date();
  await otp.save();
  user.passwordHash = await hashPassword(newPassword);
  user.tokenVersion += 1; // invalidate all existing sessions
  await user.save();
  await RefreshToken.update({ revokedAt: new Date() }, { where: { userId: user.id, revokedAt: null } });
  await audit('RESET_PASSWORD', { actor: user, targetId: user.id, ip: ctx.ip });

  return { message: 'Password reset successful. Please log in.' };
}

async function getMe(userId) {
  const user = await User.findByPk(userId);
  if (!user) throw ApiError.notFound('Account not found');
  // Late-link customers created/seeded before they had a login.
  try {
    await linkCustomerIfNeeded(user);
  } catch {
    /* non-fatal */
  }
  return publicUser(user);
}

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  issueSession,
  audit,
  publicUser,
};
