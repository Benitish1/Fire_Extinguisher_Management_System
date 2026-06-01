'use strict';

const { asyncHandler, response } = require('@fems/shared');
const service = require('../services/customer.service');

const create = asyncHandler(async (req, res) => {
  const customer = await service.create(req.body, req.user);
  return response.created(res, { message: 'Customer registered', data: customer });
});

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.list(req.query);
  return response.ok(res, { message: 'Customers', data: items, meta });
});

const getOne = asyncHandler(async (req, res) => {
  const customer = await service.getById(req.params.id, { scopeUser: req.user });
  return response.ok(res, { message: 'Customer', data: customer });
});

const getMine = asyncHandler(async (req, res) => {
  const customer = await service.getByUserId(req.user.id);
  return response.ok(res, { message: 'My profile', data: customer });
});

const update = asyncHandler(async (req, res) => {
  const customer = await service.update(req.params.id, req.body, req.user);
  return response.ok(res, { message: 'Customer updated', data: customer });
});

const remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id, req.user);
  return response.ok(res, { message: 'Customer deleted' });
});

const restore = asyncHandler(async (req, res) => {
  const customer = await service.restore(req.params.id, req.user);
  return response.ok(res, { message: 'Customer restored', data: customer });
});

const addNote = asyncHandler(async (req, res) => {
  const result = await service.addNote(req.params.id, req.body.note, req.user);
  return response.created(res, { message: 'Note added', data: result });
});

const history = asyncHandler(async (req, res) => {
  const activities = await service.history(req.params.id);
  return response.ok(res, { message: 'Customer history', data: activities });
});

// Internal: called by escalation-service to flag (non-)compliance.
const setCompliance = asyncHandler(async (req, res) => {
  const customer = await service.setCompliance(req.params.id, req.body.isCompliant, req.user);
  return response.ok(res, { message: 'Compliance updated', data: customer });
});

// Internal: auth-service looks up a customer by email at login to auto-link.
const findByEmailInternal = asyncHandler(async (req, res) => {
  const customer = await service.findByEmail(req.params.email);
  return response.ok(res, { message: 'Customer lookup', data: customer });
});

// Internal: auth-service links the matched customer record to the user account.
const linkUserInternal = asyncHandler(async (req, res) => {
  const customer = await service.linkUser(req.params.id, req.body.userId);
  return response.ok(res, { message: 'Customer linked', data: customer });
});

module.exports = {
  create,
  list,
  getOne,
  getMine,
  update,
  remove,
  restore,
  addNote,
  history,
  setCompliance,
  findByEmailInternal,
  linkUserInternal,
};
