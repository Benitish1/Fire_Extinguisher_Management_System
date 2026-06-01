'use strict';

const { Op } = require('sequelize');
const { ApiError, pagination, constants } = require('@fems/shared');
const { MaintenanceRequest, MaintenanceRecord } = require('../models');
const { REQUEST_STATUS } = require('../models/MaintenanceRequest');
const { RECORD_TYPE, RECORD_STATUS } = require('../models/MaintenanceRecord');
const extinguisherClient = require('./extinguisherClient');

const S = constants.EXTINGUISHER_STATUS;

/* ───────────────────────── Requests (customer-initiated) ───────────────────────── */

async function createRequest(payload, user) {
  const request = await MaintenanceRequest.create({
    ...payload,
    requestedByUserId: user?.id || null,
    customerId: payload.customerId || user?.customerId || null,
    status: REQUEST_STATUS.PENDING,
  });
  return request;
}

async function listRequests(query, user) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  // Customers only see their own requests.
  if (user?.role === constants.ROLES.CUSTOMER) {
    where[Op.or] = [{ requestedByUserId: user.id }, { customerId: user.customerId || null }];
  } else if (query.customerId) {
    where.customerId = query.customerId;
  }
  const { rows, count } = await MaintenanceRequest.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function updateRequestStatus(id, status) {
  const request = await MaintenanceRequest.findByPk(id);
  if (!request) throw ApiError.notFound('Request not found');
  request.status = status;
  await request.save();
  return request;
}

/* ───────────────────────── Records / appointments (staff) ───────────────────────── */

async function scheduleRecord(payload, user) {
  const record = await MaintenanceRecord.create({
    ...payload,
    createdByUserId: user?.id || null,
    status: RECORD_STATUS.SCHEDULED,
  });
  if (payload.requestId) {
    await MaintenanceRequest.update(
      { status: REQUEST_STATUS.SCHEDULED },
      { where: { id: payload.requestId } }
    );
  }
  return record;
}

async function listRecords(query, user) {
  const { limit, offset, order, page } = pagination.getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.type) where.type = query.type;
  if (query.extinguisherId) where.extinguisherId = query.extinguisherId;
  if (user?.role === constants.ROLES.CUSTOMER) {
    where.customerId = user.customerId || null;
  } else if (query.customerId) {
    where.customerId = query.customerId;
  }
  const { rows, count } = await MaintenanceRecord.findAndCountAll({ where, limit, offset, order });
  return { items: rows, meta: pagination.buildMeta({ count, page, limit }) };
}

async function getRecord(id) {
  const record = await MaintenanceRecord.findByPk(id);
  if (!record) throw ApiError.notFound('Maintenance record not found');
  return record;
}

async function updateRecord(id, payload) {
  const record = await MaintenanceRecord.findByPk(id);
  if (!record) throw ApiError.notFound('Maintenance record not found');
  await record.update(payload);
  return record;
}

/**
 * Complete a maintenance record and sync the outcome back to extinguisher-service.
 */
async function completeRecord(id, payload, req) {
  const record = await MaintenanceRecord.findByPk(id);
  if (!record) throw ApiError.notFound('Maintenance record not found');

  record.status = RECORD_STATUS.COMPLETED;
  record.completedDate = new Date();
  if (payload.technicianNotes !== undefined) record.technicianNotes = payload.technicianNotes;
  if (payload.outcome !== undefined) record.outcome = payload.outcome;
  if (payload.cost !== undefined) record.cost = payload.cost;
  if (payload.newExpiryDate) record.newExpiryDate = payload.newExpiryDate;
  await record.save();

  // Sync to extinguisher-service.
  if (record.type === RECORD_TYPE.REPLACEMENT) {
    await extinguisherClient.setStatus(req, record.extinguisherId, S.REPLACED, payload.outcome);
  } else {
    await extinguisherClient.recordInspection(req, record.extinguisherId, {
      inspectionDate: record.completedDate,
      notes: payload.technicianNotes || payload.outcome,
      nextExpiryDate: payload.newExpiryDate || null,
    });
  }

  if (record.requestId) {
    await MaintenanceRequest.update(
      { status: REQUEST_STATUS.COMPLETED },
      { where: { id: record.requestId } }
    );
  }
  return record;
}

/**
 * Customer confirms a scheduled appointment.
 */
async function confirmAppointment(id, user) {
  const record = await MaintenanceRecord.findByPk(id);
  if (!record) throw ApiError.notFound('Appointment not found');
  if (user?.role === constants.ROLES.CUSTOMER && record.customerId !== user.customerId) {
    throw ApiError.forbidden('You can only confirm your own appointments');
  }
  record.customerConfirmed = true;
  record.confirmedAt = new Date();
  await record.save();
  return record;
}

async function historyForExtinguisher(extinguisherId) {
  return MaintenanceRecord.findAll({
    where: { extinguisherId },
    order: [['created_at', 'DESC']],
  });
}

module.exports = {
  createRequest,
  listRequests,
  updateRequestStatus,
  scheduleRecord,
  listRecords,
  getRecord,
  updateRecord,
  completeRecord,
  confirmAppointment,
  historyForExtinguisher,
};
