'use strict';

const axios = require('axios');
const ApiError = require('./ApiError');

/**
 * Create an axios client for cross-service communication.
 * Unwraps the FEMS envelope ({ success, data }) and re-throws upstream errors
 * as ApiError so they propagate cleanly through the caller's error handler.
 *
 * @param {string} baseURL
 */
function createServiceClient(baseURL) {
  const client = axios.create({ baseURL, timeout: 15000 });

  client.interceptors.response.use(
    (res) => res,
    (error) => {
      const status = error.response?.status || 502;
      const message =
        error.response?.data?.message || error.message || 'Upstream service error';
      return Promise.reject(new ApiError(status, message));
    }
  );

  /**
   * Forward the caller's identity so the downstream service can authorize.
   * Pass the express `req` (with `req.user` set by authenticate()).
   */
  function authHeaders(req) {
    if (!req?.user) return {};
    return {
      'x-user-id': String(req.user.id),
      'x-user-role': req.user.role,
      'x-user-email': req.user.email || '',
      ...(req.headers?.authorization ? { authorization: req.headers.authorization } : {}),
    };
  }

  return { client, authHeaders };
}

module.exports = { createServiceClient };
