import {
  TIME_SLOTS,
  GLUCOSE_MIN,
  GLUCOSE_MAX,
  VALIDATION_MESSAGES,
} from './constants.js';
import { getLocalTodayString } from './dateUtils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!email || !email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Please enter your password.';
  }
  return errors;
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  }
  if (!email || !email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please enter a password.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[A-Z]/.test(password)) {
    errors.password = 'Include at least one uppercase letter.';
  } else if (!/[a-z]/.test(password)) {
    errors.password = 'Include at least one lowercase letter.';
  } else if (!/[0-9]/.test(password)) {
    errors.password = 'Include at least one number.';
  } else if (!/[^A-Za-z0-9]/.test(password)) {
    errors.password = 'Include at least one special character.';
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateReadingForm(
  { date, timeSlot, glucoseValue },
  { occupiedSlots = [], isEdit = false, originalSlot = null, originalDate = null } = {}
) {
  const errors = {};
  const today = getLocalTodayString();

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = VALIDATION_MESSAGES.INVALID_DATE;
  } else if (date > today) {
    errors.date = VALIDATION_MESSAGES.FUTURE_DATE;
  }

  if (!timeSlot || !TIME_SLOTS.includes(timeSlot)) {
    errors.timeSlot = VALIDATION_MESSAGES.INVALID_SLOT;
  } else {
    const unchanged = isEdit && date === originalDate && timeSlot === originalSlot;
    if (!unchanged && occupiedSlots.includes(timeSlot)) {
      errors.timeSlot = VALIDATION_MESSAGES.duplicateSlot(timeSlot);
    }
  }

  const rawValue = glucoseValue === null || glucoseValue === undefined ? '' : String(glucoseValue).trim();
  if (rawValue === '') {
    errors.glucoseValue = VALIDATION_MESSAGES.EMPTY_GLUCOSE;
  } else {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
      errors.glucoseValue = VALIDATION_MESSAGES.GLUCOSE_INTEGER;
    } else if (parsed < GLUCOSE_MIN || parsed > GLUCOSE_MAX) {
      errors.glucoseValue = VALIDATION_MESSAGES.GLUCOSE_RANGE;
    }
  }

  return errors;
}
