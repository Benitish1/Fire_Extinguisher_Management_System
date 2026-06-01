'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination, constants } = require('@fems/shared');
const { Extinguisher, InspectionRecord, sequelize } = require('../models');
const { computeStatus } = require('../utils/status');
const inventoryService = require('./inventory.service');

const S = constants.EXTINGUISHER_STATUS;

async function logEvent(extinguisherId, event, actor, extra = {}) {
  try {
    await InspectionRecord.create({
      extinguisherId,
      event,
      actorId: actor?.id || null,
      actorEmail: actor?.email || null,
      ...extra,
    });
  } catch {
    /* non-fatal */
  }
}

async function create(payload, actor) {
  const existing = await Extinguisher.findOne({ where: { serialNumber: payload.serialNumber } });
  if (existing) throw ApiError.conflict('An extinguisher with this serial number already exists');

  const status = computeStatus(payload.expiryDate);

  // When bought from stock, create the unit and decrement inventory atomically
  // so the available quantity can never go negative on concurrent purchases.
  const ext = await sequelize.transaction(async (t) => {
    const created = await Extinguisher.create(
      { ...payload, status, registeredBy: actor?.id || null },
      { transaction: t }
    );
    if (payload.inventoryItemId) {
      await inventoryService.adjustStock(payload.inventoryItemId, -1, { transaction: t });
    }
    return created;
  });

  await logEvent(ext.id, 'REGISTERED', actor, { toStatus: status, fromStock: !!payload.inventoryItemId });
  return ext;
}

async function list(query) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.customerId) where.customerId = query.customerId;
  if (query.search) {
    where[Op.or] = [
      { serialNumber: { [Op.iLike]: `%${query.search}%` } },
      { type: { [Op.iLike]: `%${query.search}%` } },
      { manufacturer: { [Op.iLike]: `%${query.search}%` } },
      { customerName: { [Op.iLike]: `%${query.search}%` } },
    ];
  }
  const { rows, count } = await Extinguisher.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function getById(id) {
  const ext = await Extinguisher.findByPk(id, {
    include: [{ model: InspectionRecord, as: 'inspections', separate: true, order: [['created_at', 'DESC']] }],
  });
  if (!ext) throw ApiError.notFound('Extinguisher not found');
  return ext;
}

async function listByCustomer(customerId) {
  return Extinguisher.findAll({ where: { customerId }, order: [['expiryDate', 'ASC']] });
}

async function update(id, payload, actor) {
  const ext = await Extinguisher.findByPk(id);
  if (!ext) throw ApiError.notFound('Extinguisher not found');
  await ext.update(payload);
  if (payload.expiryDate) {
    ext.status = computeStatus(ext.expiryDate, ext.status);
    await ext.save();
  }
  await logEvent(ext.id, 'UPDATED', actor);
  return ext;
}

async function changeStatus(id, status, notes, actor) {
  const ext = await Extinguisher.findByPk(id);
  if (!ext) throw ApiError.notFound('Extinguisher not found');
  const from = ext.status;
  ext.status = status;
  if (notes) ext.notes = notes;
  await ext.save();
  await logEvent(ext.id, 'STATUS_CHANGE', actor, { fromStatus: from, toStatus: status, notes });
  return ext;
}

/**
 * Record an inspection: stamps lastInspectionDate, optionally renews expiry,
 * and recomputes status.
 */
async function recordInspection(id, { inspectionDate, notes, nextExpiryDate }, actor) {
  const ext = await Extinguisher.findByPk(id);
  if (!ext) throw ApiError.notFound('Extinguisher not found');
  ext.lastInspectionDate = inspectionDate;
  if (nextExpiryDate) {
    ext.expiryDate = nextExpiryDate;
    ext.status = S.RENEWED;
  } else {
    ext.status = computeStatus(ext.expiryDate, ext.status === S.REPORTED ? null : ext.status);
  }
  await ext.save();
  await logEvent(ext.id, 'INSPECTED', actor, { inspectionDate, notes, toStatus: ext.status });
  return ext;
}

/**
 * Expiry tracking buckets for dashboards.
 */
async function expirySummary() {
  const counts = await Extinguisher.findAll({
    attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['status'],
    raw: true,
  });
  return counts.reduce((acc, r) => ({ ...acc, [r.status]: Number(r.count) }), {});
}

/**
 * Recompute statuses for all non-manual extinguishers. Returns ids that changed
 * (used by notification-service to know what newly expired / is expiring).
 */
async function refreshStatuses() {
  const all = await Extinguisher.findAll();
  const changed = [];
  for (const ext of all) {
    const next = computeStatus(ext.expiryDate, ext.status);
    if (next !== ext.status) {
      const from = ext.status;
      ext.status = next;
      await ext.save();
      await logEvent(ext.id, 'AUTO_STATUS', null, { fromStatus: from, toStatus: next });
      changed.push({ id: ext.id, from, to: next, customerId: ext.customerId });
    }
  }
  return { scanned: all.length, changed };
}

module.exports = {
  create,
  list,
  getById,
  listByCustomer,
  update,
  changeStatus,
  recordInspection,
  expirySummary,
  refreshStatuses,
};
