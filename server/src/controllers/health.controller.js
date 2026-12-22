import { checkDatabaseConnection } from '../config/prisma.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getHealth = async (_req, res) => {
  try {
    await checkDatabaseConnection();
    return sendSuccess(res, {
      statusCode: 200,
      data: {
        status: 'ok',
        service: 'sweety-api',
        database: 'connected',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
      },
    });
  } catch {
    return sendError(res, {
      statusCode: 503,
      message: 'Database connection unavailable.',
    });
  }
};
