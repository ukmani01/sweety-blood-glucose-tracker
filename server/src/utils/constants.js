export const TIME_SLOTS = Object.freeze([
  'Morning (Fasting)',
  'After Breakfast',
  'After Lunch',
  'After Dinner',
]);

export const TIME_SLOT_ORDER = Object.freeze(
  TIME_SLOTS.reduce((acc, slot, index) => {
    acc[slot] = index;
    return acc;
  }, {})
);

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

export const ERROR_MESSAGES = Object.freeze({
  EMPTY_GLUCOSE: 'Please enter a glucose value.',
  GLUCOSE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  GLUCOSE_INTEGER: 'Glucose value must be a whole number in mg/dL.',
  INVALID_SLOT: 'Please select a valid time slot.',
  FUTURE_DATE: 'Date cannot be in the future.',
  INVALID_DATE: 'Please enter a valid date in YYYY-MM-DD format.',
  MAX_READINGS_PER_DAY: 'You can add only 4 readings per day.',
  duplicateSlot: (slot) => `You already have an ${slot} reading for this date.`,
});

export const PAGINATION_DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
});
