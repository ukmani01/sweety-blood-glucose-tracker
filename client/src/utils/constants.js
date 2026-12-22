export const TIME_SLOTS = [
  'Morning (Fasting)',
  'After Breakfast',
  'After Lunch',
  'After Dinner',
];

export const SLOT_SHORT_LABELS = {
  'Morning (Fasting)': 'Fasting',
  'After Breakfast': 'Post-Breakfast',
  'After Lunch': 'Post-Lunch',
  'After Dinner': 'Post-Dinner',
};

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

export const VALIDATION_MESSAGES = {
  EMPTY_GLUCOSE: 'Please enter a glucose value.',
  GLUCOSE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  GLUCOSE_INTEGER: 'Glucose value must be a whole number in mg/dL.',
  INVALID_SLOT: 'Please select a valid time slot.',
  FUTURE_DATE: 'Date cannot be in the future.',
  INVALID_DATE: 'Please enter a valid date.',
  MAX_READINGS_PER_DAY: 'You can add only 4 readings per day.',
  duplicateSlot: (slot) => `You already have an ${slot} reading for this date.`,
};

/**
 * General reference indicator for glucose readings (informational only).
 */
export function getGlucoseStatus(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return { label: '—', tone: 'neutral' };
  }
  const n = Number(value);
  if (n < 70) return { label: 'Low', tone: 'danger' };
  if (n <= 140) return { label: 'In Range', tone: 'success' };
  if (n <= 180) return { label: 'Elevated', tone: 'warning' };
  return { label: 'High', tone: 'danger' };
}
