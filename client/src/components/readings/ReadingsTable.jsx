import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { getGlucoseStatus } from '../../utils/constants.js';
import { formatDisplayDate } from '../../utils/dateUtils.js';
import { Badge } from '../common/Badge.jsx';

export function ReadingsTable({ readings = [], onDeleteClick, compact = false }) {
  return (
    <>
      {/* Desktop & tablet table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-surface-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted bg-surface-canvas/60">
              <th className="py-3 pl-5 pr-3">Date</th>
              <th className="py-3 px-3">Time Slot</th>
              <th className="py-3 px-3">Glucose</th>
              <th className="py-3 px-3">Status</th>
              {!compact && <th className="py-3 pl-3 pr-5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border text-sm">
            {readings.map((reading) => {
              const status = getGlucoseStatus(reading.glucoseValue);
              return (
                <tr key={reading.id} className="hover:bg-surface-canvas/60 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 font-medium text-ink-primary whitespace-nowrap tabular-nums">
                    {formatDisplayDate(reading.date)}
                  </td>
                  <td className="py-3.5 px-3 text-ink-secondary whitespace-nowrap">
                    {reading.timeSlot}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="font-semibold text-ink-primary tabular-nums">
                      {reading.glucoseValue}
                    </span>{' '}
                    <span className="text-xs text-ink-muted">mg/dL</span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </td>
                  {!compact && (
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/readings/${reading.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-brand-50 hover:text-brand-700 transition-colors"
                          aria-label={`Edit reading on ${reading.date} ${reading.timeSlot}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDeleteClick(reading)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          aria-label={`Delete reading on ${reading.date} ${reading.timeSlot}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list (prevents horizontal overflow) */}
      <div className="md:hidden divide-y divide-surface-border">
        {readings.map((reading) => {
          const status = getGlucoseStatus(reading.glucoseValue);
          return (
            <div key={reading.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-ink-primary">{reading.timeSlot}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {formatDisplayDate(reading.date)}
                  </p>
                </div>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-semibold text-ink-primary tabular-nums">
                    {reading.glucoseValue}
                  </span>
                  <span className="text-xs text-ink-muted">mg/dL</span>
                </div>
                {!compact && (
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/readings/${reading.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-muted"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(reading)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
