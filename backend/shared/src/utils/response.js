'use strict';

/**
 * Standard FEMS response envelope: { success, message, data, meta }.
 * Every controller responds through these helpers so the frontend can rely on
 * a single shape and unwrap `res.data.data`.
 */
function ok(res, { message = 'Success', data = null, meta = null, status = 200 } = {}) {
  return res.status(status).json({ success: true, message, data, meta });
}

function created(res, { message = 'Created', data = null, meta = null } = {}) {
  return ok(res, { message, data, meta, status: 201 });
}

function fail(res, { status = 400, message = 'Error', details = null } = {}) {
  return res.status(status).json({ success: false, message, data: null, errors: details });
}

module.exports = { ok, created, fail };
