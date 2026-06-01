'use strict';

/**
 * Parse pagination + sort params from a query object.
 * Returns Sequelize-ready { limit, offset, order } plus echo values for meta.
 */
function getPagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;

  const sortBy = query.sortBy || 'created_at';
  const sortDir = String(query.sortDir || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  return { page, limit, offset, order: [[sortBy, sortDir]] };
}

/**
 * Build the pagination meta block from Sequelize findAndCountAll output.
 */
function buildMeta({ count, page, limit }) {
  return {
    page,
    limit,
    total: count,
    totalPages: Math.ceil(count / limit) || 1,
  };
}

module.exports = { getPagination, buildMeta };
