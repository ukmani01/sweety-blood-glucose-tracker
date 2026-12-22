export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-surface-muted ${className}`} aria-hidden="true" />;
}

export function StatCardSkeleton() {
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5 flex-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-9 w-9 rounded-lg" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32 hidden sm:block" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
