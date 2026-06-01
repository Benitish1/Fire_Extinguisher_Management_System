'use strict';

const { asyncHandler, response } = require('@fems/shared');
const service = require('../services/escalation.service');

const scan = asyncHandler(async (req, res) => {
  const data = await service.runScan(req.user);
  return response.ok(res, { message: 'Escalation scan complete', data });
});

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.list(req.query);
  return response.ok(res, { message: 'Escalation cases', data: items, meta });
});

const stats = asyncHandler(async (_req, res) => {
  const data = await service.stats();
  return response.ok(res, { message: 'Escalation stats', data });
});

const getOne = asyncHandler(async (req, res) => {
  const data = await service.getById(req.params.id);
  return response.ok(res, { message: 'Escalation case', data });
});

const createManual = asyncHandler(async (req, res) => {
  const data = await service.createManual(req.body, req.user);
  return response.created(res, { message: 'Escalation created', data });
});

const generatePoliceReport = asyncHandler(async (req, res) => {
  const data = await service.generatePoliceReport(req.params.id, req.user);
  return response.ok(res, { message: 'Police report generated', data });
});

// Download the police report as a plain-text attachment.
const downloadPoliceReport = asyncHandler(async (req, res) => {
  const kase = await service.getById(req.params.id);
  const body = kase.policeReportBody || (await service.generatePoliceReport(req.params.id, req.user)).policeReportBody;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="police-report-${kase.caseNumber}.txt"`);
  return res.send(body);
});

const updateStatus = asyncHandler(async (req, res) => {
  const data = await service.updateStatus(req.params.id, req.body.status, req.body.note, req.user);
  return response.ok(res, { message: 'Case status updated', data });
});

const addNote = asyncHandler(async (req, res) => {
  const data = await service.addNote(req.params.id, req.body.note, req.user);
  return response.created(res, { message: 'Note added', data });
});

module.exports = {
  scan,
  list,
  stats,
  getOne,
  createManual,
  generatePoliceReport,
  downloadPoliceReport,
  updateStatus,
  addNote,
};
