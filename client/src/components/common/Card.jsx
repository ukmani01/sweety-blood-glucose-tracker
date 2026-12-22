export function Card({ children, className = '', padding = 'p-5' }) {
  return (
    <div
      className={`bg-surface-card border border-surface-border rounded-xl shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
