'use strict';

const { asyncHandler, response } = require('@fems/shared');
const service = require('../services/inventory.service');

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.list(req.query);
  return response.ok(res, { message: 'Inventory', data: items, meta });
});

const create = asyncHandler(async (req, res) => {
  const item = await service.create(req.body);
  return response.created(res, { message: 'Stock item added', data: item });
});

const update = asyncHandler(async (req, res) => {
  const item = await service.update(req.params.id, req.body);
  return response.ok(res, { message: 'Stock item updated', data: item });
});

module.exports = { list, create, update };
