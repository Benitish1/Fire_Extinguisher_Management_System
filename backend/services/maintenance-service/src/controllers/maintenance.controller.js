'use strict';

const { asyncHandler, response } = require('@fems/shared');
const service = require('../services/maintenance.service');

// Requests
const createRequest = asyncHandler(async (req, res) => {
  const data = await service.createRequest(req.body, req.user);
  return response.created(res, { message: 'Maintenance request submitted', data });
});

const listRequests = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listRequests(req.query, req.user);
  return response.ok(res, { message: 'Maintenance requests', data: items, meta });
});

const updateRequestStatus = asyncHandler(async (req, res) => {
  const data = await service.updateRequestStatus(req.params.id, req.body.status);
  return response.ok(res, { message: 'Request updated', data });
});

// Records / appointments
const schedule = asyncHandler(async (req, res) => {
  const data = await service.scheduleRecord(req.body, req.user);
  return response.created(res, { message: 'Maintenance scheduled', data });
});

const listRecords = asyncHandler(async (req, res) => {
  const { items, meta } = await service.listRecords(req.query, req.user);
  return response.ok(res, { message: 'Maintenance records', data: items, meta });
});

const getRecord = asyncHandler(async (req, res) => {
  const data = await service.getRecord(req.params.id);
  return response.ok(res, { message: 'Maintenance record', data });
});

const updateRecord = asyncHandler(async (req, res) => {
  const data = await service.updateRecord(req.params.id, req.body);
  return response.ok(res, { message: 'Record updated', data });
});

const completeRecord = asyncHandler(async (req, res) => {
  const data = await service.completeRecord(req.params.id, req.body, req);
  return response.ok(res, { message: 'Maintenance completed', data });
});

const confirmAppointment = asyncHandler(async (req, res) => {
  const data = await service.confirmAppointment(req.params.id, req.user);
  return response.ok(res, { message: 'Appointment confirmed', data });
});

const history = asyncHandler(async (req, res) => {
  const data = await service.historyForExtinguisher(req.params.extinguisherId);
  return response.ok(res, { message: 'Maintenance history', data });
});

module.exports = {
  createRequest,
  listRequests,
  updateRequestStatus,
  schedule,
  listRecords,
  getRecord,
  updateRecord,
  completeRecord,
  confirmAppointment,
  history,
};
