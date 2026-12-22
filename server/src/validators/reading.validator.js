import { z } from 'zod';
import {
  TIME_SLOTS,
  GLUCOSE_MIN,
  GLUCOSE_MAX,
  ERROR_MESSAGES,
  PAGINATION_DEFAULTS,
} from '../utils/constants.js';
import {
  isValidDateString,
  isValidMonthString,
  isFutureDate,
} from '../utils/dateUtils.js';

const uuidSchema = z.string().uuid('Invalid reading ID format.');

const dateFieldSchema = z
  .string({ required_error: ERROR_MESSAGES.INVALID_DATE })
  .trim()
  .refine(isValidDateString, { message: ERROR_MESSAGES.INVALID_DATE })
  .refine((val) => !isFutureDate(val), { message: ERROR_MESSAGES.FUTURE_DATE });

const timeSlotSchema = z
  .string({ required_error: ERROR_MESSAGES.INVALID_SLOT })
  .trim()
  .refine((val) => TIME_SLOTS.includes(val), {
    message: ERROR_MESSAGES.INVALID_SLOT,
  });

const glucoseValueSchema = z.any().superRefine((val, ctx) => {
  // Handle missing, null, undefined, or blank string first
  if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: ERROR_MESSAGES.EMPTY_GLUCOSE,
    });
    return;
  }

  if (typeof val === 'boolean' || typeof val === 'object') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: ERROR_MESSAGES.GLUCOSE_INTEGER,
    });
    return;
  }

  const num = Number(val);
  if (!Number.isFinite(num)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: ERROR_MESSAGES.GLUCOSE_INTEGER,
    });
    return;
  }

  if (!Number.isInteger(num)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: ERROR_MESSAGES.GLUCOSE_INTEGER,
    });
    return;
  }

  if (num < GLUCOSE_MIN || num > GLUCOSE_MAX) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: ERROR_MESSAGES.GLUCOSE_RANGE,
    });
  }
}).transform((val) => Number(val));

export const createReadingSchema = z.object({
  body: z.object({
    date: dateFieldSchema,
    timeSlot: timeSlotSchema,
    glucoseValue: glucoseValueSchema,
  }),
});

export const updateReadingSchema = z.object({
  params: z.object({
    id: uuidSchema,
  }),
  body: z
    .object({
      date: dateFieldSchema.optional(),
      timeSlot: timeSlotSchema.optional(),
      glucoseValue: glucoseValueSchema.optional(),
    })
    .refine(
      (data) =>
        data.date !== undefined ||
        data.timeSlot !== undefined ||
        data.glucoseValue !== undefined,
      {
        message: 'At least one field (date, timeSlot, or glucoseValue) must be provided.',
      }
    ),
});

export const readingIdParamSchema = z.object({
  params: z.object({
    id: uuidSchema,
  }),
});

export const listReadingsSchema = z.object({
  query: z.object({
    date: z
      .string()
      .trim()
      .refine(isValidDateString, { message: ERROR_MESSAGES.INVALID_DATE })
      .optional(),
    month: z
      .string()
      .trim()
      .refine(isValidMonthString, { message: 'Month must be in YYYY-MM format.' })
      .optional(),
    sortBy: z.enum(['date', 'glucoseValue', 'createdAt']).optional().default('date'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).optional().default(PAGINATION_DEFAULTS.PAGE),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(PAGINATION_DEFAULTS.MAX_LIMIT)
      .optional()
      .default(PAGINATION_DEFAULTS.LIMIT),
  }),
});
