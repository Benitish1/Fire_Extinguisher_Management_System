'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination } = require('@fems/shared');
const { Customer, CustomerActivity } = require('../models');

async function logActivity(customerId, action, actor, extra = {}) {
  try {
    await CustomerActivity.create({
      customerId,
      action,
      actorId: actor?.id || null,
      actorEmail: actor?.email || null,
      ...extra,
    });
  } catch {
    /* non-fatal */
  }
}

async function create(payload, actor) {
  const existing = await Customer.findOne({
    where: { [Op.or]: [{ email: payload.email }, { nationalId: payload.nationalId }] },
    paranoid: false,
  });
  if (existing) throw ApiError.conflict('A customer with this email or national ID already exists');

  const customer = await Customer.create({ ...payload, registeredBy: actor?.id || null });
  await logActivity(customer.id, 'CREATED', actor);
  return customer;
}

async function list(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.isCompliant !== undefined) where.isCompliant = query.isCompliant === 'true';
  if (query.search) {
    where[Op.or] = [
      { fullName: { [Op.iLike]: `%${query.search}%` } },
      { email: { [Op.iLike]: `%${query.search}%` } },
      { companyName: { [Op.iLike]: `%${query.search}%` } },
      { phone: { [Op.iLike]: `%${query.search}%` } },
    ];
  }
  const { rows, count } = await Customer.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function getById(id, { scopeUser } = {}) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  // Customers may only read their own record.
  if (scopeUser && scopeUser.role === 'CUSTOMER' && customer.userId !== scopeUser.id) {
    throw ApiError.forbidden('You can only view your own profile');
  }
  return customer;
}

async function getByUserId(userId) {
  const customer = await Customer.findOne({ where: { userId } });
  if (!customer) throw ApiError.notFound('No customer profile linked to this account');
  return customer;
}

async function update(id, payload, actor) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');

  const changes = {};
  for (const [k, v] of Object.entries(payload)) {
    if (customer[k] !== v) changes[k] = { from: customer[k], to: v };
  }
  await customer.update(payload);
  await logActivity(customer.id, 'UPDATED', actor, { changes });
  return customer;
}

async function remove(id, actor) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  await logActivity(customer.id, 'DELETED', actor);
  await customer.destroy(); // soft delete (paranoid)
  return { id };
}

async function restore(id, actor) {
  const customer = await Customer.findByPk(id, { paranoid: false });
  if (!customer) throw ApiError.notFound('Customer not found');
  await customer.restore();
  await logActivity(customer.id, 'RESTORED', actor);
  return customer;
}

async function addNote(id, note, actor) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  await logActivity(customer.id, 'NOTE', actor, { note });
  return { id, note };
}

async function history(id) {
  const customer = await Customer.findByPk(id, { paranoid: false });
  if (!customer) throw ApiError.notFound('Customer not found');
  const activities = await CustomerActivity.findAll({
    where: { customerId: id },
    order: [['created_at', 'DESC']],
    limit: 200,
  });
  return activities;
}

async function setCompliance(id, isCompliant, actor) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  customer.isCompliant = isCompliant;
  await customer.save();
  await logActivity(customer.id, isCompliant ? 'MARKED_COMPLIANT' : 'MARKED_NON_COMPLIANT', actor);
  return customer;
}

/**
 * Internal: find a customer by email (case-insensitive). Returns null if none.
 */
async function findByEmail(email) {
  if (!email) return null;
  return Customer.findOne({ where: { email: email.toLowerCase() } });
}

/**
 * Internal: link a customer record to an auth user id so reminders/notifications
 * can target that user. Idempotent.
 */
async function linkUser(id, userId) {
  const customer = await Customer.findByPk(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  if (customer.userId !== userId) {
    customer.userId = userId;
    await customer.save();
    await logActivity(customer.id, 'LINKED_ACCOUNT', { id: userId });
  }
  return customer;
}

module.exports = {
  create,
  list,
  getById,
  getByUserId,
  update,
  remove,
  restore,
  addNote,
  history,
  setCompliance,
  findByEmail,
  linkUser,
};
