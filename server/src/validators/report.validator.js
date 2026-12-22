import { z } from 'zod';
import { ERROR_MESSAGES } from '../utils/constants.js';
import { isValidDateString } from '../utils/dateUtils.js';

export const reportDateQuerySchema = z.object({
  query: z.object({
    date: z
      .string()
      .trim()
      .refine(isValidDateString, { message: ERROR_MESSAGES.INVALID_DATE })
      .optional(),
  }),
});
