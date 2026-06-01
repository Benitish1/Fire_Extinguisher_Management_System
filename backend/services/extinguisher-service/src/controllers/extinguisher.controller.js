'use strict';

const { asyncHandler, response, ApiError } = require('@fems/shared');
const service = require('../services/extinguisher.service');

const create = asyncHandler(async (req, res) => {
  const ext = await service.create(req.body, req.user);
  return response.created(res, { message: 'Extinguisher registered', data: ext });
});

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.list(req.query);
  return response.ok(res, { message: 'Extinguishers', data: items, meta });
});

const getOne = asyncHandler(async (req, res) => {
  const ext = await service.getById(req.params.id);
  // Customers may only view their own units.
  if (req.user.role === 'CUSTOMER' && ext.customerId !== req.user.customerId) {
    throw ApiError.forbidden('You can only view your own extinguishers');
  }
  return response.ok(res, { message: 'Extinguisher', data: ext });
});

const byCustomer = asyncHandler(async (req, res) => {
  const items = await service.listByCustomer(req.params.customerId);
  return response.ok(res, { message: 'Customer extinguishers', data: items });
});

const update = asyncHandler(async (req, res) => {
  const ext = await service.update(req.params.id, req.body, req.user);
  return response.ok(res, { message: 'Extinguisher updated', data: ext });
});

const changeStatus = asyncHandler(async (req, res) => {
  const ext = await service.changeStatus(req.params.id, req.body.status, req.body.notes, req.user);
  return response.ok(res, { message: 'Status updated', data: ext });
});

const recordInspection = asyncHandler(async (req, res) => {
  const ext = await service.recordInspection(req.params.id, req.body, req.user);
  return response.ok(res, { message: 'Inspection recorded', data: ext });
});

const summary = asyncHandler(async (_req, res) => {
  const data = await service.expirySummary();
  return response.ok(res, { message: 'Expiry summary', data });
});

const refresh = asyncHandler(async (_req, res) => {
  const data = await service.refreshStatuses();
  return response.ok(res, { message: 'Statuses refreshed', data });
});

module.exports = {
  create,
  list,
  getOne,
  byCustomer,
  update,
  changeStatus,
  recordInspection,
  summary,
  refresh,
};
