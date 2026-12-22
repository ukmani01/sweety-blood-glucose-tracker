import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as reportService from '../services/report.service.js';

export const getDailyReport = asyncHandler(async (req, res) => {
  const report = await reportService.getDailyReport(req.user.id, req.query.date);
  return sendSuccess(res, {
    statusCode: 200,
    data: { report },
  });
});

export const getMonthToDateReport = asyncHandler(async (req, res) => {
  const report = await reportService.getMonthToDateReport(req.user.id, req.query.date);
  return sendSuccess(res, {
    statusCode: 200,
    data: { report },
  });
});

export const getPreviousMonthlyReport = asyncHandler(async (req, res) => {
  const report = await reportService.getPreviousMonthlyReport(req.user.id, req.query.date);
  return sendSuccess(res, {
    statusCode: 200,
    data: { report },
  });
});
