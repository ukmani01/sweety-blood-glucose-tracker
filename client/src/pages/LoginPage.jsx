import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { validateLoginForm } from '../utils/validation.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Card } from '../components/common/Card.jsx';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setServerError('');
    if (errors[field]) {
      setErrors(validateLoginForm(next));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    setServerError('');
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name}!`, 'Signed in');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Card padding="p-7 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-ink-primary">Sign in to Sweety</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Enter your account credentials to view your glucose dashboard.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            label="Email address"
            placeholder="you@example.com"
            leftIcon={Mail}
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            error={errors.email}
            required
          />

          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              label="Password"
              placeholder="Enter your password"
              leftIcon={Lock}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              error={errors.password}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-[34px] p-1 text-ink-subtle hover:text-ink-primary rounded-md"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <div className="mt-5 rounded-lg bg-surface-canvas border border-surface-border px-3.5 py-2.5 text-xs text-ink-secondary">
          <span className="font-medium text-ink-primary">Demo account:</span>{' '}
          <span className="tabular-nums">demo@sweety.app</span> /{' '}
          <span className="tabular-nums">Demo@12345</span>
        </div>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Create one
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
