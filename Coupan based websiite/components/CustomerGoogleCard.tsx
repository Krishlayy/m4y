'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface CustomerGoogleCardProps {
  title: string;
  subtitle: string;
  googleEnabled?: boolean;
  nextPath?: string;
  initialAuthError?: string | null;
  /** Use inside a container (e.g. a modal) that already shows its own title. */
  hideHeading?: boolean;
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6.01-2.19-7-5.14H.98v3.14C3.02 21.22 7.19 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5 14.03a7.17 7.17 0 0 1 0-4.06V6.83H.98a11.98 11.98 0 0 0 0 10.34L5 14.03Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.83c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.29 0 12 0 7.19 0 3.02 2.78.98 6.83L5 9.97c.99-2.95 3.75-5.14 7-5.14Z"
      />
    </svg>
  );
}

export function CustomerGoogleCard({
  title,
  subtitle,
  googleEnabled = false,
  nextPath = '/',
  initialAuthError = null,
  hideHeading = false,
}: CustomerGoogleCardProps) {
  const [showSetupHint, setShowSetupHint] = useState(false);

  const googleStartHref = `/api/auth/google/start?portal=CUSTOMER&next=${encodeURIComponent(
    nextPath
  )}`;

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
      <div className="brand-gradient h-1.5 w-full" />
      <div className="p-6 sm:p-7">
        {hideHeading ? (
          <p className="mb-5 text-sm text-[var(--color-text-secondary)]">
            {subtitle}
          </p>
        ) : (
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--color-text)]">
                {title}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {subtitle}
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        )}

        {initialAuthError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm text-[var(--color-expired)]"
          >
            {initialAuthError}
          </div>
        )}

        {googleEnabled ? (
          <a
            href={googleStartHref}
            className="brand-gradient inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow-[var(--shadow-glow)] transition hover:brightness-105"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
              <GoogleMark />
            </span>
            <span>Continue with Google</span>
          </a>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowSetupHint((prev) => !prev)}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-2.5 text-sm font-bold text-[var(--color-text)] transition hover:border-[var(--color-brand)]"
            >
              <GoogleMark />
              <span>Continue with Google</span>
            </button>
            {showSetupHint && (
              <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-brand-subtle)] p-3 text-xs text-[var(--color-text-secondary)]">
                Google OAuth is not configured on this server yet. Add{' '}
                <span className="font-mono-code">GOOGLE_CLIENT_ID</span> and{' '}
                <span className="font-mono-code">GOOGLE_CLIENT_SECRET</span> in{' '}
                <span className="font-mono-code">.env.local</span>.
              </p>
            )}
          </div>
        )}

        <p className="mt-4 text-center text-xs text-[var(--color-text-muted)]">
          Instant single-tap sign-in. Your passes stay linked to your Google
          account.
        </p>
      </div>
    </div>
  );
}
