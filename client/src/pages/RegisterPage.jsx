import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { validateRegisterForm } from '../utils/validation.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Card } from '../components/common/Card.jsx';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setServerError('');
    if (errors[field]) {
      setErrors(validateRegisterForm(next));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateRegisterForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    setServerError('');
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Your Sweety account is ready.', 'Account created');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to create account.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Card padding="p-7 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-ink-primary">Create your account</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Start tracking your blood glucose readings securely.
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
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            label="Full name"
            placeholder="Alex Rivera"
            leftIcon={User}
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            required
          />

          <Input
            id="register-email"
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
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              label="Password"
              placeholder="Min. 8 characters"
              leftIcon={Lock}
              hint="Include uppercase, lowercase, a number, and a special character."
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

          <Input
            id="register-confirm-password"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            label="Confirm password"
            placeholder="Re-enter your password"
            leftIcon={Lock}
            value={form.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
            required
          />

          <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
