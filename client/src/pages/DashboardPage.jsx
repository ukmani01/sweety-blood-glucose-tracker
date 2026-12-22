import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Plus, ArrowRight, AlertCircle, Droplet } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { reportService } from '../services/reportService.js';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';
import {
  formatDisplayDate,
  getGreetingPrefix,
  getLocalTodayString,
} from '../utils/dateUtils.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Skeleton, StatCardSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ConfirmModal } from '../components/common/ConfirmModal.jsx';
import { ReportSummaryCards } from '../components/reports/ReportSummaryCards.jsx';
import { SlotIndicatorGrid } from '../components/readings/SlotIndicatorGrid.jsx';
import { ReadingsTable } from '../components/readings/ReadingsTable.jsx';
import { GlucoseTrendChart } from '../components/reports/GlucoseTrendChart.jsx';

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const today = getLocalTodayString();

  const [selectedDate, setSelectedDate] = useState(today);
  const [dailyReport, setDailyReport] = useState(null);
  const [mtdReport, setMtdReport] = useState(null);
  const [recentReadings, setRecentReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [daily, mtd, recent] = await Promise.all([
        reportService.getDaily(selectedDate),
        reportService.getMonthToDate(selectedDate),
        readingService.list({ page: 1, limit: 6, sortBy: 'date', sortOrder: 'desc' }),
      ]);
      setDailyReport(daily);
      setMtdReport(mtd);
      setRecentReadings(recent.readings || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard analytics.'));
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleConfirmDelete = async () => {
    if (!readingToDelete) return;
    setIsDeleting(true);
    try {
      await readingService.remove(readingToDelete.id);
      toast.success('Glucose reading removed.', 'Deleted');
      setReadingToDelete(null);
      await loadDashboard();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete reading.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
            {getGreetingPrefix()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Overview for{' '}
            <span className="font-medium text-ink-secondary">
              {formatDisplayDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <Calendar
              className="pointer-events-none absolute left-3 h-4 w-4 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="date"
              aria-label="Select dashboard date"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="h-10 rounded-lg border border-surface-border bg-white pl-9 pr-3 text-sm text-ink-primary hover:border-surface-borderStrong focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500"
            />
          </div>
          {selectedDate !== today && (
            <Button variant="secondary" size="md" onClick={() => setSelectedDate(today)}>
              Today
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadDashboard}>
            Retry
          </Button>
        </div>
      )}

      {/* Daily KPI overview */}
      <section aria-label="Selected date summary" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-primary">
            {selectedDate === today ? "Today's glucose overview" : 'Daily glucose overview'}
          </h2>
          <Link
            to={`/reports?tab=daily&date=${encodeURIComponent(selectedDate)}`}
            className="text-xs font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            View full report
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <ReportSummaryCards report={dailyReport} />
        )}
      </section>

      {/* Four daily reading slots */}
      <section aria-label="Daily reading slots" className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-primary">Daily reading slots</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} padding="p-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-20 mt-4" />
              </Card>
            ))}
          </div>
        ) : (
          <SlotIndicatorGrid
            selectedDate={selectedDate}
            readings={dailyReport?.readings || []}
          />
        )}
      </section>

      {/* Month-to-date trend chart */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Month-to-date trend</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Daily average glucose from {formatDisplayDate(mtdReport?.startDate || `${selectedDate.slice(0, 7)}-01`)} through{' '}
              {formatDisplayDate(selectedDate)}
            </p>
          </div>
          {!isLoading && mtdReport && mtdReport.totalReadings > 0 && (
            <div className="text-xs text-ink-muted tabular-nums">
              MTD avg:{' '}
              <span className="font-semibold text-ink-primary">
                {mtdReport.averageReading?.toFixed(1)} mg/dL
              </span>{' '}
              &middot; {mtdReport.totalReadings} reading{mtdReport.totalReadings === 1 ? '' : 's'}
            </div>
          )}
        </div>

        {isLoading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : (
          <GlucoseTrendChart data={mtdReport?.dailyTrend || []} height={250} />
        )}
      </Card>

      {/* Recent readings */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Recent readings</h2>
            <p className="text-xs text-ink-muted mt-0.5">Your latest logged blood glucose values</p>
          </div>
          <Link
            to="/readings"
            className="text-xs font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 whitespace-nowrap"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : recentReadings.length === 0 ? (
          <EmptyState
            icon={Droplet}
            title="No glucose readings yet"
            description="Add your first reading to unlock daily insights, slot tracking, and trend reports."
            action={
              <Button onClick={() => navigate('/readings/new')}>
                <Plus className="h-4 w-4" />
                Add Reading
              </Button>
            }
          />
        ) : (
          <ReadingsTable
            readings={recentReadings}
            onDeleteClick={(reading) => setReadingToDelete(reading)}
          />
        )}
      </Card>

      <p className="text-[11px] text-ink-subtle text-center">
        Reference status badges (Low &lt;70, In Range 70–140, Elevated 141–180, High &gt;180 mg/dL)
        are general indicators only and not clinical medical advice.
      </p>

      <ConfirmModal
        isOpen={Boolean(readingToDelete)}
        title="Delete glucose reading?"
        description={
          readingToDelete
            ? `This will permanently remove your ${readingToDelete.glucoseValue} mg/dL ${readingToDelete.timeSlot} reading on ${formatDisplayDate(readingToDelete.date)}.`
            : ''
        }
        confirmLabel="Delete reading"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setReadingToDelete(null)}
      />
    </div>
  );
}
