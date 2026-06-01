'use strict';

const { asyncHandler, response } = require('@fems/shared');
const userService = require('../services/user.service');

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await userService.listUsers(req.query);
  return response.ok(res, { message: 'Users', data: items, meta });
});

const getOne = asyncHandler(async (req, res) => {
  const user = await userService.getUser(req.params.id);
  return response.ok(res, { message: 'User', data: user });
});

const createStaff = asyncHandler(async (req, res) => {
  const user = await userService.createStaff(req.body, req.user);
  return response.created(res, { message: 'Staff account created', data: user });
});

const setActive = asyncHandler(async (req, res) => {
  const user = await userService.setActive(req.params.id, req.body.isActive, req.user);
  return response.ok(res, {
    message: req.body.isActive ? 'Account activated' : 'Account deactivated',
    data: user,
  });
});

const changeRole = asyncHandler(async (req, res) => {
  const user = await userService.changeRole(req.params.id, req.body.role, req.user);
  return response.ok(res, { message: 'Role updated', data: user });
});

const auditLogs = asyncHandler(async (req, res) => {
  const { items, meta } = await userService.listAuditLogs(req.query);
  return response.ok(res, { message: 'Audit logs', data: items, meta });
});

module.exports = { list, getOne, createStaff, setActive, changeRole, auditLogs };
