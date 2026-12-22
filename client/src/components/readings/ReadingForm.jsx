import { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { TIME_SLOTS, GLUCOSE_MIN, GLUCOSE_MAX, MAX_READINGS_PER_DAY } from '../../utils/constants.js';
import { getLocalTodayString } from '../../utils/dateUtils.js';
import { validateReadingForm } from '../../utils/validation.js';
import { Button } from '../common/Button.jsx';
import { Input } from '../common/Input.jsx';
import { Select } from '../common/Select.jsx';

export function ReadingForm({
  initialValues = {},
  existingReadingsForDate = [],
  onDateChange,
  onSubmit,
  onCancel,
  submitLabel = 'Save Reading',
  isEdit = false,
  isSubmitting = false,
  serverError = '',
}) {
  const today = useMemo(() => getLocalTodayString(), []);
  const [form, setForm] = useState({
    date: initialValues.date || today,
    timeSlot: initialValues.timeSlot || '',
    glucoseValue:
      initialValues.glucoseValue !== undefined && initialValues.glucoseValue !== null
        ? String(initialValues.glucoseValue)
        : '',
  });
  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Sync form when editing a freshly fetched reading
  useEffect(() => {
    if (isEdit && initialValues.date) {
      setForm({
        date: initialValues.date,
        timeSlot: initialValues.timeSlot || '',
        glucoseValue:
          initialValues.glucoseValue !== undefined && initialValues.glucoseValue !== null
            ? String(initialValues.glucoseValue)
            : '',
      });
    }
  }, [isEdit, initialValues.date, initialValues.timeSlot, initialValues.glucoseValue]);

  const occupiedSlots = useMemo(() => {
    return existingReadingsForDate
      .filter((r) => !(isEdit && r.id === initialValues.id))
      .map((r) => r.timeSlot);
  }, [existingReadingsForDate, isEdit, initialValues.id]);

  const dayIsFull = !isEdit && occupiedSlots.length >= MAX_READINGS_PER_DAY;

  // Auto-select first open slot when adding a reading, or switch off a slot that becomes occupied
  useEffect(() => {
    if (isEdit) return;
    if (!form.timeSlot || occupiedSlots.includes(form.timeSlot)) {
      const firstOpen = TIME_SLOTS.find((slot) => !occupiedSlots.includes(slot)) || '';
      if (firstOpen !== form.timeSlot) {
        setForm((prev) => ({ ...prev, timeSlot: firstOpen }));
      }
    }
  }, [isEdit, form.timeSlot, occupiedSlots]);

  const runValidation = (nextForm) =>
    validateReadingForm(nextForm, {
      occupiedSlots,
      isEdit,
      originalSlot: initialValues.timeSlot || null,
      originalDate: initialValues.date || null,
    });

  const handleChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (field === 'date' && onDateChange) {
      onDateChange(value);
    }

    if (hasSubmitted || errors[field]) {
      setErrors(runValidation(nextForm));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmitted(true);

    const validationErrors = runValidation(form);
    if (dayIsFull) {
      validationErrors.date = 'You can add only 4 readings per day.';
    }

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onSubmit({
      date: form.date,
      timeSlot: form.timeSlot,
      glucoseValue: Number(form.glucoseValue),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {dayIsFull && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            All 4 reading slots are already logged for this date. Choose another date or edit an
            existing reading.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id="reading-date"
          name="date"
          type="date"
          label="Date"
          max={today}
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          error={errors.date}
          leftIcon={Calendar}
          required
        />

        <Select
          id="reading-slot"
          name="timeSlot"
          label="Time slot"
          value={form.timeSlot}
          onChange={(e) => handleChange('timeSlot', e.target.value)}
          error={errors.timeSlot}
          required
        >
          <option value="">Select a time slot</option>
          {TIME_SLOTS.map((slot) => {
            const isOccupied = occupiedSlots.includes(slot);
            return (
              <option key={slot} value={slot} disabled={isOccupied}>
                {slot}
                {isOccupied ? ' (Already recorded)' : ''}
              </option>
            );
          })}
        </Select>
      </div>

      <Input
        id="reading-glucose"
        name="glucoseValue"
        type="number"
        inputMode="numeric"
        step="1"
        min={GLUCOSE_MIN}
        max={GLUCOSE_MAX}
        label="Glucose value"
        placeholder="e.g. 112"
        value={form.glucoseValue}
        onChange={(e) => handleChange('glucoseValue', e.target.value)}
        error={errors.glucoseValue}
        hint={`Enter a whole number between ${GLUCOSE_MIN} and ${GLUCOSE_MAX} mg/dL.`}
        rightAddon="mg/dL"
        required
      />

      <div className="flex items-center gap-1.5 text-xs text-ink-muted pt-1">
        <Clock className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
        <span>Up to 4 readings per calendar date (one per time slot).</span>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-surface-border">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={dayIsFull}
          className="w-full sm:w-auto"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
