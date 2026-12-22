export function sendSuccess(res, { statusCode = 200, message, data = null } = {}) {
  const payload = { success: true };
  if (message) {
    payload.message = message;
  }
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(res, { statusCode = 500, message = 'Internal server error.', errors = null } = {}) {
  const payload = {
    success: false,
    message,
  };
  if (errors && errors.length > 0) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}
