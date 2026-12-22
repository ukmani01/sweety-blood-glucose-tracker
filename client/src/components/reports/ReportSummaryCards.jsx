import { ArrowUp, ArrowDown, Activity, Hash } from 'lucide-react';
import { StatCard } from '../common/StatCard.jsx';
import { formatAverage } from '../../utils/dateUtils.js';

export function ReportSummaryCards({ report, subtitlePrefix = '' }) {
  const hasData = Boolean(report && report.totalReadings > 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard
        label="Highest"
        value={hasData ? report.highestReading : '—'}
        unit={hasData ? 'mg/dL' : undefined}
        subtitle={hasData ? `${subtitlePrefix}Peak value` : 'No readings yet'}
        icon={ArrowUp}
        accent="rose"
      />
      <StatCard
        label="Lowest"
        value={hasData ? report.lowestReading : '—'}
        unit={hasData ? 'mg/dL' : undefined}
        subtitle={hasData ? `${subtitlePrefix}Minimum value` : 'No readings yet'}
        icon={ArrowDown}
        accent="emerald"
      />
      <StatCard
        label="Average"
        value={hasData ? formatAverage(report.averageReading) : '—'}
        unit={hasData ? 'mg/dL' : undefined}
        subtitle={hasData ? 'Rounded to 1 decimal' : 'No readings yet'}
        icon={Activity}
        accent="brand"
      />
      <StatCard
        label="Total Readings"
        value={report ? report.totalReadings : 0}
        subtitle={hasData ? `${subtitlePrefix}Logged entries` : 'Start tracking today'}
        icon={Hash}
        accent="slate"
      />
    </div>
  );
}
