import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { reportDateQuerySchema } from '../validators/report.validator.js';

const router = Router();

// All report endpoints require authentication
router.use(requireAuth);

router.get('/daily', validate(reportDateQuerySchema), reportController.getDailyReport);
router.get('/month-to-date', validate(reportDateQuerySchema), reportController.getMonthToDateReport);
router.get('/monthly', validate(reportDateQuerySchema), reportController.getPreviousMonthlyReport);

export default router;
