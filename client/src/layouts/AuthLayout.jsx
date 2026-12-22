import { ShieldCheck, BarChart3, Clock } from 'lucide-react';
import { Logo } from '../components/common/Logo.jsx';

const HIGHLIGHTS = [
  {
    icon: Clock,
    title: 'Structured daily slots',
    text: 'Track fasting and post-meal glucose across four consistent daily windows.',
  },
  {
    icon: BarChart3,
    title: 'Real-time analytics',
    text: 'Instant daily, month-to-date, and previous month statistics calculated from PostgreSQL.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    text: 'JWT-secured accounts with strict ownership isolation on every reading.',
  },
];

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col lg:flex-row">
      {/* Subtle branded left panel on desktop */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between p-12 bg-white border-r border-surface-border">
        <Logo size="lg" showTagline />

        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-ink-primary leading-tight">
              Calm, accurate blood glucose tracking.
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Log daily readings, spot monthly trends, and review clear summaries without clutter.
            </p>
          </div>

          <div className="space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div
                  className="h-9 w-9 rounded-lg bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </div>
                <div>
                  <h2 className="text-sm font-medium text-ink-primary">{title}</h2>
                  <p className="text-xs text-ink-muted leading-relaxed mt-0.5">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-ink-subtle">
          For personal wellness tracking only — not a substitute for clinical medical advice.
        </p>
      </div>

      {/* Centered auth form column */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="lg" showTagline />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
