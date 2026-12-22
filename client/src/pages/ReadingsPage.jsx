import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Droplet,
} from 'lucide-react';
import { useReadings } from '../hooks/useReadings.js';
import { useToast } from '../hooks/useToast.js';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';
import { formatDisplayDate, getLocalTodayString } from '../utils/dateUtils.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { TableSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ConfirmModal } from '../components/common/ConfirmModal.jsx';
import { ReadingsTable } from '../components/readings/ReadingsTable.jsx';

export function ReadingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const today = getLocalTodayString();

  const [dateFilter, setDateFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { readings, pagination, isLoading, error, refetch } = useReadings({
    date: dateFilter || undefined,
    month: !dateFilter && monthFilter ? monthFilter : undefined,
    sortBy: 'date',
    sortOrder,
    page,
    limit: 12,
  });

  const hasFilters = Boolean(dateFilter || monthFilter || sortOrder !== 'desc');

  const handleDateChange = (val) => {
    setDateFilter(val);
    if (val) setMonthFilter('');
    setPage(1);
  };

  const handleMonthChange = (val) => {
    setMonthFilter(val);
    if (val) setDateFilter('');
    setPage(1);
  };

  const handleResetFilters = () => {
    setDateFilter('');
    setMonthFilter('');
    setSortOrder('desc');
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!readingToDelete) return;
    setIsDeleting(true);
    try {
      await readingService.remove(readingToDelete.id);
      toast.success('Glucose reading deleted.', 'Deleted');
      setReadingToDelete(null);
      await refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to delete reading.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
            Glucose Readings
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            View, filter, edit, and manage your complete glucose history.
          </p>
        </div>
        <Button onClick={() => navigate('/readings/new')}>
          <Plus className="h-4 w-4" />
          Add Reading
        </Button>
      </div>

      {/* Filters bar */}
      <Card padding="p-4">
        <div className="flex flex-col md:flex-row md:items-end gap-3.5">
          <div className="space-y-1.5 flex-1 min-w-0">
            <label htmlFor="filter-date" className="block text-xs font-medium text-ink-secondary">
              Filter by date
            </label>
            <input
              id="filter-date"
              type="date"
              max={today}
              value={dateFilter}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full h-9 rounded-lg border border-surface-border bg-white px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <label htmlFor="filter-month" className="block text-xs font-medium text-ink-secondary">
              Filter by month
            </label>
            <input
              id="filter-month"
              type="month"
              max={today.slice(0, 7)}
              value={monthFilter}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="w-full h-9 rounded-lg border border-surface-border bg-white px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <label htmlFor="filter-sort" className="block text-xs font-medium text-ink-secondary">
              Sort by date
            </label>
            <select
              id="filter-sort"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 rounded-lg border border-surface-border bg-white px-3 text-sm text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>

          {hasFilters && (
            <Button
              variant="secondary"
              size="sm"
              className="h-9 shrink-0"
              onClick={handleResetFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {/* Readings list */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-surface-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pagination.total} reading{pagination.total === 1 ? '' : 's'} found
              {dateFilter && ` on ${formatDisplayDate(dateFilter)}`}
              {!dateFilter && monthFilter && ` in ${monthFilter}`}
            </span>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : readings.length === 0 ? (
          <EmptyState
            icon={Droplet}
            title={hasFilters ? 'No readings match your filters' : 'No readings recorded yet'}
            description={
              hasFilters
                ? 'Try clearing your date or month filter to see more entries.'
                : 'Log your first glucose reading to build your history.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={handleResetFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => navigate('/readings/new')}>
                  <Plus className="h-4 w-4" />
                  Add Reading
                </Button>
              )
            }
          />
        ) : (
          <ReadingsTable
            readings={readings}
            onDeleteClick={(reading) => setReadingToDelete(reading)}
          />
        )}

        {/* Pagination */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-surface-border flex items-center justify-between gap-3 text-xs text-ink-muted">
            <span className="tabular-nums">
              Page <strong className="text-ink-primary">{pagination.page}</strong> of{' '}
              <strong className="text-ink-primary">{pagination.totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmModal
        isOpen={Boolean(readingToDelete)}
        title="Delete glucose reading?"
        description={
          readingToDelete
            ? `This will permanently delete your ${readingToDelete.glucoseValue} mg/dL ${readingToDelete.timeSlot} reading on ${formatDisplayDate(readingToDelete.date)}.`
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
