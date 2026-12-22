import { forwardRef } from 'react';

export const Select = forwardRef(function Select(
  {
    id,
    label,
    error,
    hint,
    children,
    className = '',
    containerClassName = '',
    required = false,
    ...props
  },
  ref
) {
  const selectId = id || props.name;
  const errorId = error ? `${selectId}-error` : undefined;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink-primary">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`w-full h-10 rounded-lg border bg-white px-3 text-sm text-ink-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500 disabled:bg-surface-muted disabled:text-ink-muted ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
            : 'border-surface-border hover:border-surface-borderStrong'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
});
