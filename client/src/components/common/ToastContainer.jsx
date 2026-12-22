import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const STYLES = {
  success: {
    container: 'border-emerald-200 bg-white',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'border-rose-200 bg-white',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  info: {
    container: 'border-brand-200 bg-white',
    icon: Info,
    iconColor: 'text-brand-600',
  },
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const config = STYLES[toast.type] || STYLES.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-popover ${config.container}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-xs font-semibold text-ink-primary">{toast.title}</p>
              )}
              <p className="text-xs text-ink-secondary leading-relaxed mt-0.5">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-ink-subtle hover:bg-surface-muted hover:text-ink-primary transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
