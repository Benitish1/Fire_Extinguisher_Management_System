'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination } = require('@fems/shared');
const { User, AuditLog } = require('../models');
const { hashPassword } = require('../utils/password');
const { audit, publicUser } = require('./auth.service');

/**
 * Admin: list users with search + role filter + pagination.
 */
async function listUsers(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.role) where.role = query.role;
  if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
  if (query.search) {
    where[Op.or] = [
      { fullName: { [Op.iLike]: `%${query.search}%` } },
      { email: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  const { rows, count } = await User.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

/**
 * Admin: create a staff account (EMPLOYEE or another ADMIN). Created verified
 * and active so staff can log in immediately.
 */
async function createStaff({ fullName, email, password, phone, role, branchId }, actor) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({
    fullName,
    email,
    phone,
    branchId: branchId || null,
    passwordHash: await hashPassword(password),
    role,
    isVerified: true,
    isActive: true,
  });
  await audit('CREATE_STAFF', { actor, targetId: user.id, meta: { role } });
  return publicUser(user);
}

async function setActive(userId, isActive, actor) {
  const user = await User.findByPk(userId);
  if (!user) throw ApiError.notFound('User not found');
  if (user.id === actor.id && !isActive)
    throw ApiError.badRequest('You cannot deactivate your own account');
  user.isActive = isActive;
  if (!isActive) user.tokenVersion += 1; // kill sessions on deactivate
  await user.save();
  await audit(isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', { actor, targetId: user.id });
  return publicUser(user);
}

async function changeRole(userId, role, actor) {
  const user = await User.findByPk(userId);
  if (!user) throw ApiError.notFound('User not found');
  user.role = role;
  user.tokenVersion += 1;
  await user.save();
  await audit('CHANGE_ROLE', { actor, targetId: user.id, meta: { role } });
  return publicUser(user);
}

async function getUser(userId) {
  const user = await User.findByPk(userId);
  if (!user) throw ApiError.notFound('User not found');
  return publicUser(user);
}

/**
 * Admin: paginated audit logs.
 */
async function listAuditLogs(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.action) where.action = query.action;
  const { rows, count } = await AuditLog.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

module.exports = { listUsers, createStaff, setActive, changeRole, getUser, listAuditLogs };
