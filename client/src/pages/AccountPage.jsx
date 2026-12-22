import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { formatTimestampDate } from '../utils/dateUtils.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';

export function AccountPage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.', 'Signed out');
    navigate('/login');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">Account</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Your profile details and session security settings.
        </p>
      </div>

      <Card padding="p-6" className="space-y-5">
        <div className="flex items-center gap-4 pb-5 border-b border-surface-border">
          <div className="h-14 w-14 rounded-full bg-brand-100 text-brand-700 text-lg font-semibold flex items-center justify-center shrink-0">
            {(user?.name || 'U')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0].toUpperCase())
              .join('')}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-ink-primary truncate">{user?.name}</h2>
            <p className="text-sm text-ink-muted truncate">{user?.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg bg-surface-canvas border border-surface-border p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Full name
            </dt>
            <dd className="mt-1 font-medium text-ink-primary">{user?.name || '—'}</dd>
          </div>

          <div className="rounded-lg bg-surface-canvas border border-surface-border p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Email address
            </dt>
            <dd className="mt-1 font-medium text-ink-primary truncate">{user?.email || '—'}</dd>
          </div>

          <div className="rounded-lg bg-surface-canvas border border-surface-border p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Member since
            </dt>
            <dd className="mt-1 font-medium text-ink-primary tabular-nums">
              {formatTimestampDate(user?.createdAt)}
            </dd>
          </div>

          <div className="rounded-lg bg-surface-canvas border border-surface-border p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Data isolation
            </dt>
            <dd className="mt-1 font-medium text-emerald-700">Protected by JWT + Ownership checks</dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-surface-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Signing out clears your session token from this browser.
          </p>
          <Button variant="dangerOutline" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}
