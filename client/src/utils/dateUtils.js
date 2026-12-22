/**
 * Returns today's calendar date in the user's LOCAL timezone as YYYY-MM-DD.
 * Avoids new Date().toISOString().slice(0, 10) which causes off-by-one UTC bugs.
 */
export function getLocalTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns current local month as YYYY-MM.
 */
export function getLocalCurrentMonth() {
  return getLocalTodayString().slice(0, 7);
}

/**
 * Formats a YYYY-MM-DD date string for display (e.g. "Dec 22, 2026") using UTC
 * so calendar days never shift across timezones.
 */
export function formatDisplayDate(dateStr, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!dateStr || typeof dateStr !== 'string') return '—';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const d = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(d);
}

/**
 * Formats a YYYY-MM-DD date string as short axis label (e.g. "Dec 14").
 */
export function formatShortDate(dateStr) {
  return formatDisplayDate(dateStr, { month: 'short', day: 'numeric' });
}

/**
 * Formats an ISO timestamp for account metadata (e.g. "Dec 22, 2026").
 */
export function formatTimestampDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

/**
 * Returns the greeting prefix based on local hour.
 */
export function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Formats a glucose average to one decimal place (e.g., "117.3").
 */
export function formatAverage(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toFixed(1);
}
