'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Joi validation middleware. Validates the named request part against a schema,
 * strips unknown keys, and returns field-level details on failure.
 *
 * @param {import('joi').Schema} schema
 * @param {'body'|'query'|'params'} property
 */
function validate(schema, property = 'body') {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message.replace(/['"]/g, ''),
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }

    req[property] = value;
    return next();
  };
}

module.exports = validate;
