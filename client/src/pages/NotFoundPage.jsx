import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../components/common/Logo.jsx';
import { Button } from '../components/common/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col items-center justify-center px-4 text-center">
      <Logo size="md" />
      <p className="mt-8 text-6xl font-semibold tracking-tight text-brand-600 tabular-nums">404</p>
      <h1 className="mt-2 text-xl font-semibold text-ink-primary">Page not found</h1>
      <p className="mt-1 text-sm text-ink-muted max-w-sm">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
}
