import { Card } from './Card.jsx';

const ACCENTS = {
  brand: 'bg-brand-50 text-brand-600 border-brand-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  rose: 'bg-rose-50 text-rose-600 border-rose-100',
  slate: 'bg-surface-muted text-ink-secondary border-surface-border',
};

export function StatCard({ label, value, unit, subtitle, icon: Icon, accent = 'slate' }) {
  return (
    <Card className="transition-shadow hover:shadow-cardHover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">{label}</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tracking-tight text-ink-primary tabular-nums">
              {value}
            </span>
            {unit && <span className="text-xs font-medium text-ink-muted">{unit}</span>}
          </div>
          {subtitle && <p className="mt-1 text-xs text-ink-muted truncate">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${
              ACCENTS[accent] || ACCENTS.slate
            }`}
            aria-hidden="true"
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
          </div>
        )}
      </div>
    </Card>
  );
}
