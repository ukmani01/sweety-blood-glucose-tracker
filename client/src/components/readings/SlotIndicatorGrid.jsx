import { Link } from 'react-router-dom';
import { Sunrise, Coffee, Sun, Moon, Plus, Pencil } from 'lucide-react';
import { TIME_SLOTS, getGlucoseStatus } from '../../utils/constants.js';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';

const SLOT_ICONS = {
  'Morning (Fasting)': Sunrise,
  'After Breakfast': Coffee,
  'After Lunch': Sun,
  'After Dinner': Moon,
};

export function SlotIndicatorGrid({ selectedDate, readings = [] }) {
  const bySlot = new Map(readings.map((r) => [r.timeSlot, r]));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {TIME_SLOTS.map((slot) => {
        const entry = bySlot.get(slot);
        const Icon = SLOT_ICONS[slot] || Sun;
        const status = entry ? getGlucoseStatus(entry.glucoseValue) : null;

        return (
          <Card
            key={slot}
            padding="p-4"
            className={`transition-all ${
              entry ? 'border-surface-border hover:border-brand-200' : 'border-dashed border-surface-borderStrong bg-surface-canvas/50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                    entry
                      ? 'bg-brand-50 text-brand-600'
                      : 'bg-surface-muted text-ink-subtle'
                  }`}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </div>
                <p className="text-xs font-medium text-ink-secondary leading-snug">{slot}</p>
              </div>
              {status && <Badge tone={status.tone}>{status.label}</Badge>}
            </div>

            {entry ? (
              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold text-ink-primary tabular-nums">
                    {entry.glucoseValue}
                  </span>
                  <span className="text-xs text-ink-muted">mg/dL</span>
                </div>
                <Link
                  to={`/readings/${entry.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-brand-700 transition-colors"
                  aria-label={`Edit ${slot} reading`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </div>
            ) : (
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-xs text-ink-subtle">Not logged</span>
                <Link
                  to={`/readings/new?date=${encodeURIComponent(selectedDate)}&slot=${encodeURIComponent(slot)}`}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-brand-700 bg-brand-50 hover:bg-brand-100 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log
                </Link>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
