import { Router } from 'express';
import * as readingController from '../controllers/reading.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createReadingSchema,
  updateReadingSchema,
  readingIdParamSchema,
  listReadingsSchema,
} from '../validators/reading.validator.js';

const router = Router();

// All reading endpoints require authentication
router.use(requireAuth);

router.post('/', validate(createReadingSchema), readingController.createReading);
router.get('/', validate(listReadingsSchema), readingController.listReadings);
router.get('/:id', validate(readingIdParamSchema), readingController.getReadingById);
router.put('/:id', validate(updateReadingSchema), readingController.updateReading);
router.delete('/:id', validate(readingIdParamSchema), readingController.deleteReading);

export default router;
