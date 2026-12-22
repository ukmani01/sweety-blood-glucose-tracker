import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, AlertCircle, BarChart3, Plus } from 'lucide-react';
import { reportService } from '../services/reportService.js';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';
import { formatDisplayDate, getLocalTodayString } from '../utils/dateUtils.js';
import { useToast } from '../hooks/useToast.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Skeleton, StatCardSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ConfirmModal } from '../components/common/ConfirmModal.jsx';
import { ReportSummaryCards } from '../components/reports/ReportSummaryCards.jsx';
import { GlucoseTrendChart } from '../components/reports/GlucoseTrendChart.jsx';
import { ReadingsTable } from '../components/readings/ReadingsTable.jsx';

const TABS = [
  { id: 'daily', label: 'Daily Report' },
  { id: 'mtd', label: 'Month-to-Date' },
  { id: 'monthly', label: 'Previous Month' },
];

export function ReportsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getLocalTodayString();

  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'daily';
  const queryDate = searchParams.get('date');
  const initialDate = queryDate && /^\d{4}-\d{2}-\d{2}$/.test(queryDate) ? queryDate : today;

  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadReport = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      let data;
      if (activeTab === 'daily') {
        data = await reportService.getDaily(selectedDate);
      } else if (activeTab === 'mtd') {
        data = await reportService.getMonthToDate(selectedDate);
      } else {
        data = await reportService.getMonthly(selectedDate);
      }
      setReport(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load report data.'));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, selectedDate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId, date: selectedDate });
  };

  const handleDateChange = (nextDate) => {
    if (!nextDate) return;
    setSelectedDate(nextDate);
    setSearchParams({ tab: activeTab, date: nextDate });
  };

  const handleConfirmDelete = async () => {
    if (!readingToDelete) return;
    setIsDeleting(true);
    try {
      await readingService.remove(readingToDelete.id);
      toast.success('Reading removed and report refreshed.', 'Deleted');
      setReadingToDelete(null);
      await loadReport();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete reading.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const getRangeSubtitle = () => {
    if (!report) return '';
    if (activeTab === 'daily') {
      return `Showing readings recorded on ${formatDisplayDate(report.selectedDate)}.`;
    }
    if (activeTab === 'mtd') {
      return `From ${formatDisplayDate(report.startDate)} through ${formatDisplayDate(report.endDate)}.`;
    }
    return `Complete calendar month: ${report.monthLabel || `${report.startDate} to ${report.endDate}`} (${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}).`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Calculated directly from your saved PostgreSQL glucose records.
          </p>
        </div>

        <div className="relative flex items-center self-start sm:self-auto">
          <Calendar
            className="pointer-events-none absolute left-3 h-4 w-4 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="date"
            aria-label="Reference date for reports"
            max={today}
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="h-10 rounded-lg border border-surface-border bg-white pl-9 pr-3 text-sm text-ink-primary hover:border-surface-borderStrong focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500"
          />
        </div>
      </div>

      {/* Report tabs */}
      <div
        role="tablist"
        aria-label="Report types"
        className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-surface-muted border border-surface-border"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-ink-primary shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {!isLoading && report && (
        <p className="text-sm text-ink-secondary -mt-2">{getRangeSubtitle()}</p>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={loadReport}>
            Retry
          </Button>
        </div>
      )}

      {/* Summary metrics */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      ) : (
        <ReportSummaryCards report={report} />
      )}

      {/* Body content per report type */}
      {isLoading ? (
        <Card>
          <Skeleton className="h-[260px] w-full" />
        </Card>
      ) : report?.isEmpty ? (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="No data for this period"
            description={report.message || 'There are no glucose readings in the selected range.'}
            action={
              <Button onClick={() => navigate(`/readings/new?date=${encodeURIComponent(selectedDate)}`)}>
                <Plus className="h-4 w-4" />
                Add Reading
              </Button>
            }
          />
        </Card>
      ) : activeTab === 'daily' ? (
        <Card padding="p-0" className="overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-border">
            <h2 className="text-sm font-semibold text-ink-primary">
              Individual readings for {formatDisplayDate(report.selectedDate)}
            </h2>
          </div>
          <ReadingsTable
            readings={report.readings || []}
            onDeleteClick={(reading) => setReadingToDelete(reading)}
          />
        </Card>
      ) : (
        <div className="space-y-5">
          <Card>
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-ink-primary">Daily average trend</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Hover over any day to view its average, low, high, and reading count.
              </p>
            </div>
            <GlucoseTrendChart data={report.dailyTrend || []} height={290} />
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-border">
              <h2 className="text-sm font-semibold text-ink-primary">Daily breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-surface-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted bg-surface-canvas/60">
                    <th className="py-3 pl-5 pr-3">Date</th>
                    <th className="py-3 px-3">Average</th>
                    <th className="py-3 px-3">Lowest</th>
                    <th className="py-3 px-3">Highest</th>
                    <th className="py-3 pl-3 pr-5 text-right">Readings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border text-sm tabular-nums">
                  {(report.dailyTrend || []).map((day) => (
                    <tr key={day.date} className="hover:bg-surface-canvas/60 transition-colors">
                      <td className="py-3 pl-5 pr-3 font-medium text-ink-primary whitespace-nowrap">
                        {formatDisplayDate(day.date)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-brand-700">
                        {Number(day.average).toFixed(1)} mg/dL
                      </td>
                      <td className="py-3 px-3 text-ink-secondary">{day.lowest} mg/dL</td>
                      <td className="py-3 px-3 text-ink-secondary">{day.highest} mg/dL</td>
                      <td className="py-3 pl-3 pr-5 text-right text-ink-secondary">{day.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(readingToDelete)}
        title="Delete glucose reading?"
        description={
          readingToDelete
            ? `Remove your ${readingToDelete.glucoseValue} mg/dL ${readingToDelete.timeSlot} reading on ${formatDisplayDate(readingToDelete.date)}?`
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
