import { Droplets } from 'lucide-react';

export function Logo({ size = 'md', showTagline = false }) {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-9 w-9 rounded-lg';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const titleSize = size === 'lg' ? 'text-xl' : 'text-[17px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-brand-600 text-white flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <Droplets className={iconSize} strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <span className={`${titleSize} font-semibold tracking-tight text-ink-primary block`}>
          Sweety
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-ink-muted block">Glucose Tracker</span>
        )}
      </div>
    </div>
  );
}
