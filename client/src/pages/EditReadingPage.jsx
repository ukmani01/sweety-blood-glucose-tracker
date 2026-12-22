import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';
import { useToast } from '../hooks/useToast.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { ReadingForm } from '../components/readings/ReadingForm.jsx';

export function EditReadingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [reading, setReading] = useState(null);
  const [existingForDate, setExistingForDate] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const loadExistingForDate = useCallback(async (targetDate) => {
    if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return;
    try {
      const data = await readingService.list({ date: targetDate, limit: 10 });
      setExistingForDate(data.readings || []);
    } catch {
      setExistingForDate([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadReading() {
      setIsLoading(true);
      setLoadError('');
      try {
        const fetched = await readingService.getById(id);
        if (!active) return;
        setReading(fetched);
        await loadExistingForDate(fetched.date);
      } catch (err) {
        if (!active) return;
        setLoadError(getApiErrorMessage(err, 'Reading could not be found.'));
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadReading();
    return () => {
      active = false;
    };
  }, [id, loadExistingForDate]);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      await readingService.update(id, payload);
      toast.success('Glucose reading updated successfully.', 'Changes saved');
      navigate('/readings');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to update reading.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <Link
          to="/readings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink-primary mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to readings
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">Edit Reading</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Update the date, time slot, or glucose value for this entry.
        </p>
      </div>

      <Card padding="p-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
            <div className="flex justify-end gap-2 pt-2">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-28" />
            </div>
          </div>
        ) : loadError ? (
          <div className="space-y-4 py-4 text-center">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-ink-primary">{loadError}</p>
            <div>
              <Button variant="secondary" onClick={() => navigate('/readings')}>
                Return to Readings
              </Button>
            </div>
          </div>
        ) : (
          <ReadingForm
            initialValues={reading}
            existingReadingsForDate={existingForDate}
            onDateChange={loadExistingForDate}
            onSubmit={handleSubmit}
            onCancel={() => navigate(-1)}
            submitLabel="Update Reading"
            isEdit
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        )}
      </Card>
    </div>
  );
}
