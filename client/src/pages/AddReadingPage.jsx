import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';
import { getLocalTodayString } from '../utils/dateUtils.js';
import { TIME_SLOTS } from '../utils/constants.js';
import { useToast } from '../hooks/useToast.js';
import { Card } from '../components/common/Card.jsx';
import { ReadingForm } from '../components/readings/ReadingForm.jsx';

export function AddReadingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const today = getLocalTodayString();
  const queryDate = searchParams.get('date');
  const querySlot = searchParams.get('slot');

  const initialDate =
    queryDate && /^\d{4}-\d{2}-\d{2}$/.test(queryDate) && queryDate <= today ? queryDate : today;
  const initialSlot = querySlot && TIME_SLOTS.includes(querySlot) ? querySlot : '';

  const [activeDate, setActiveDate] = useState(initialDate);
  const [existingForDate, setExistingForDate] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const fetchExistingForDate = useCallback(async (targetDate) => {
    if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return;
    try {
      const data = await readingService.list({ date: targetDate, limit: 10 });
      setExistingForDate(data.readings || []);
    } catch {
      setExistingForDate([]);
    }
  }, []);

  useEffect(() => {
    fetchExistingForDate(activeDate);
  }, [activeDate, fetchExistingForDate]);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      await readingService.create(payload);
      toast.success(
        `Logged ${payload.glucoseValue} mg/dL (${payload.timeSlot}).`,
        'Reading saved'
      );
      navigate('/readings');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to save glucose reading.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink-primary mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">Add Reading</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Record a new blood glucose measurement in mg/dL for a daily time slot.
        </p>
      </div>

      <Card padding="p-6">
        <ReadingForm
          initialValues={{ date: initialDate, timeSlot: initialSlot }}
          existingReadingsForDate={existingForDate}
          onDateChange={(nextDate) => {
            setActiveDate(nextDate);
            setServerError('');
          }}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          submitLabel="Save Reading"
          isSubmitting={isSubmitting}
          serverError={serverError}
        />
      </Card>
    </div>
  );
}
