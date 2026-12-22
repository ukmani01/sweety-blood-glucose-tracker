import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  {
    id,
    label,
    error,
    hint,
    rightAddon,
    leftIcon: LeftIcon,
    className = '',
    containerClassName = '',
    required = false,
    ...props
  },
  ref
) {
  const inputId = id || props.name;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink-primary">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute left-3 h-4 w-4 text-ink-subtle"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId || hintId}
          className={`w-full h-10 rounded-lg border bg-white text-sm text-ink-primary placeholder:text-ink-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-500 disabled:bg-surface-muted disabled:text-ink-muted ${
            LeftIcon ? 'pl-9' : 'pl-3.5'
          } ${rightAddon ? 'pr-16' : 'pr-3.5'} ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
              : 'border-surface-border hover:border-surface-borderStrong'
          } ${className}`}
          {...props}
        />
        {rightAddon && (
          <span className="pointer-events-none absolute right-3 text-xs font-medium text-ink-muted select-none">
            {rightAddon}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
});
