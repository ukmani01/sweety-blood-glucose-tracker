import { useCallback, useEffect, useState } from 'react';
import { readingService } from '../services/readingService.js';
import { getApiErrorMessage } from '../services/api.js';

export function useReadings(filters = {}) {
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { date, month, sortBy, sortOrder, page, limit } = filters;

  const fetchReadings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await readingService.list({ date, month, sortBy, sortOrder, page, limit });
      setReadings(data.readings || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load glucose readings.'));
    } finally {
      setIsLoading(false);
    }
  }, [date, month, sortBy, sortOrder, page, limit]);

  useEffect(() => {
    fetchReadings();
  }, [fetchReadings]);

  return {
    readings,
    pagination,
    isLoading,
    error,
    refetch: fetchReadings,
  };
}
