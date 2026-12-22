import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';

/**
 * Centralized Express error handler. Maps operational, validation, JWT,
 * JSON syntax, and Prisma errors to consistent JSON responses without leaking internals.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, {
      statusCode: 400,
      message: 'Malformed JSON in request body.',
    });
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return sendError(res, {
      statusCode: 400,
      message: errors[0]?.message || 'Validation failed.',
      errors,
    });
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or expired authentication token.',
    });
  }

  // Handle Prisma known request errors cleanly
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(',') : String(err.meta?.target || '');
      if (target.includes('email')) {
        return sendError(res, {
          statusCode: 409,
          message: 'An account with this email already exists.',
        });
      }
      return sendError(res, {
        statusCode: 409,
        message: 'A reading for this date and time slot already exists.',
      });
    }

    if (err.code === 'P2025') {
      return sendError(res, {
        statusCode: 404,
        message: 'Requested resource was not found.',
      });
    }

    if (err.code === 'P2003') {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid resource reference.',
      });
    }
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[Unhandled Error]', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: env.NODE_ENV === 'production' ? 'Internal server error.' : err.message || 'Internal server error.',
  });
};
