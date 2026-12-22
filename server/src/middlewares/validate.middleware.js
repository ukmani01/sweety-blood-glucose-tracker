import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req.body, req.query, and req.params against a Zod schema.
 * Writes sanitized/transformed values back to req so downstream handlers receive clean data.
 */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => {
      const pathParts = issue.path.slice(1); // Strip leading body/query/params segment
      return {
        field: pathParts.join('.') || 'request',
        message: issue.message,
      };
    });

    return next(new ApiError(400, errors[0]?.message || 'Validation failed.', errors));
  }

  if (result.data.body !== undefined) req.body = result.data.body;
  if (result.data.query !== undefined) req.query = result.data.query;
  if (result.data.params !== undefined) req.params = result.data.params;

  return next();
};
