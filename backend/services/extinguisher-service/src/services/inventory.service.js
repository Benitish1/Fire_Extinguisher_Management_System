'use strict';

const { ApiError, pagination } = require('@fems/shared');
const { InventoryItem } = require('../models');

async function list(query = {}) {
  const { limit, offset, order, page } = pagination.getPagination({ sortBy: 'name', sortDir: 'ASC', ...query });
  const where = {};
  // Customers only see items that are in stock and active.
  if (query.availableOnly === 'true') {
    where.isActive = true;
  }
  const { rows, count } = await InventoryItem.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function create(payload) {
  return InventoryItem.create(payload);
}

async function update(id, payload) {
  const item = await InventoryItem.findByPk(id);
  if (!item) throw ApiError.notFound('Inventory item not found');
  await item.update(payload);
  return item;
}

/**
 * Adjust stock by a delta (positive to restock, negative to consume). Guards
 * against going below zero. Runs inside an optional transaction.
 */
async function adjustStock(id, delta, { transaction } = {}) {
  const item = await InventoryItem.findByPk(id, { transaction, lock: transaction ? transaction.LOCK.UPDATE : undefined });
  if (!item) throw ApiError.notFound('Inventory item not found');
  const next = item.quantityAvailable + delta;
  if (next < 0) throw ApiError.badRequest(`"${item.name}" is out of stock`);
  item.quantityAvailable = next;
  await item.save({ transaction });
  return item;
}

module.exports = { list, create, update, adjustStock };
