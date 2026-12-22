import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as readingService from '../services/reading.service.js';

export const createReading = asyncHandler(async (req, res) => {
  const reading = await readingService.createReading(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reading added successfully.',
    data: { reading },
  });
});

export const listReadings = asyncHandler(async (req, res) => {
  const result = await readingService.listReadings(req.user.id, req.query);
  return sendSuccess(res, {
    statusCode: 200,
    data: result,
  });
});

export const getReadingById = asyncHandler(async (req, res) => {
  const reading = await readingService.getReadingById(req.user.id, req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    data: { reading },
  });
});

export const updateReading = asyncHandler(async (req, res) => {
  const reading = await readingService.updateReading(req.user.id, req.params.id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Reading updated successfully.',
    data: { reading },
  });
});

export const deleteReading = asyncHandler(async (req, res) => {
  const deleted = await readingService.deleteReading(req.user.id, req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Reading deleted successfully.',
    data: deleted,
  });
});
