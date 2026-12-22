import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatShortDate, formatDisplayDate } from '../../utils/dateUtils.js';
import { EmptyState } from '../common/EmptyState.jsx';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-surface-border bg-white px-3.5 py-2.5 shadow-popover text-xs space-y-1">
      <p className="font-semibold text-ink-primary">{formatDisplayDate(point.date)}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-ink-muted">Average</span>
        <span className="font-semibold text-brand-700 tabular-nums">{point.average} mg/dL</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-ink-muted">Range</span>
        <span className="text-ink-secondary tabular-nums">
          {point.lowest} – {point.highest} mg/dL
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-ink-muted">Readings</span>
        <span className="text-ink-secondary tabular-nums">{point.count}</span>
      </div>
    </div>
  );
}

export function GlucoseTrendChart({ data = [], height = 260 }) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        compact
        icon={TrendingUp}
        title="No trend data yet"
        description="Log readings across multiple days to see your daily average trend."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }} className="min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="sweetyAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6D5EF5" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#6D5EF5" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEEF4" />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fill: '#6E7485', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            domain={['dataMin - 15', 'dataMax + 15']}
            tick={{ fill: '#6E7485', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="average"
            stroke="#6D5EF5"
            strokeWidth={2}
            fill="url(#sweetyAreaGradient)"
            activeDot={{ r: 5, fill: '#6D5EF5', stroke: '#ffffff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
