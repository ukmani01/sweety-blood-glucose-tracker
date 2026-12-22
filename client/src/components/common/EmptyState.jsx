import { Activity } from 'lucide-react';

export function EmptyState({ icon: Icon = Activity, title, description, action = null, compact = false }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8 px-4' : 'py-12 px-6'}`}>
      <div
        className="h-11 w-11 rounded-xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center mb-3"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" strokeWidth={1.9} />
      </div>
      <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-muted max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
