'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Store,
  User,
  UserPlus,
} from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { CustomerGoogleCard } from '@/components/CustomerGoogleCard';
import { Button } from '@/components/ui/Primitives';

interface UnifiedLoginClientProps {
  googleEnabled: boolean;
  initialAuthError?: string | null;
  nextPath?: string;
  initialRoleHint?: 'all' | 'customer' | 'restaurant';
}

export function UnifiedLoginClient({
  googleEnabled,
  initialAuthError = null,
  nextPath = '/account',
  initialRoleHint = 'all',
}: UnifiedLoginClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'SIGNIN' | 'SIGNUP'>(
    initialRoleHint === 'customer' ? 'SIGNUP' : 'SIGNIN'
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupRef, setSignupRef] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem('sliceperk_ref') ?? '';
    } catch {
      return '';
    }
  });

  const [needsProfileUser, setNeedsProfileUser] =
    useState<AuthUserSummary | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileRef, setProfileRef] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem('sliceperk_ref') ?? '';
    } catch {
      return '';
    }
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialAuthError);

  const handleUnifiedSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/unified-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        portal?: 'CUSTOMER' | 'CASHIER' | 'OWNER';
        redirectTo?: string;
        user?: AuthUserSummary;
      };

      if (!res.ok || !data.ok || !data.user) {
        setError(data.error ?? 'Could not sign in.');
        return;
      }

      if (data.portal === 'CUSTOMER' && data.user.profileCompleted === false) {
        setNeedsProfileUser(data.user);
        setProfileName(
          data.user.name !== 'Guest Customer' ? data.user.name : ''
        );
        setProfilePhone(data.user.phone ?? '');
        return;
      }

      const target =
        data.portal === 'CUSTOMER' && nextPath
          ? nextPath
          : data.redirectTo ?? '/account';
      router.push(target);
      router.refresh();
    } catch {
      setError('Network error while signing in.');
    } finally {
      setBusy(false);
    }
  };

  const handleCustomerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/unified-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          password,
          name: signupName,
          phone: signupPhone,
          referralCode: signupRef.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error ?? 'Could not create account.');
        return;
      }

      if (data.user.profileCompleted === false) {
        setNeedsProfileUser(data.user);
        setProfileName(
          data.user.name !== 'Guest Customer' ? data.user.name : ''
        );
        setProfilePhone(data.user.phone ?? '');
        return;
      }

      router.push(nextPath || '/account');
      router.refresh();
    } catch {
      setError('Network error creating account.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          referralCode: profileRef.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Please enter valid name and mobile number.');
        return;
      }
      router.push(nextPath || '/account');
      router.refresh();
    } catch {
      setError('Network error saving profile.');
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none';

  if (needsProfileUser) {
    return (
      <div className="mx-auto max-w-md rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)] sm:p-8">
        <div className="mb-5 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-subtle)] px-3 py-1 text-xs font-bold text-[var(--color-brand)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>One Last Step</span>
          </span>
          <h1 className="text-2xl font-extrabold text-[var(--color-text)]">
            Enter your Name &amp; Number
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Required so we can save your coupons, track money saved, and
            generate your referral code.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-expired)]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleCompleteProfile} className="space-y-4">
          <div>
            <label
              htmlFor="complete-name"
              className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              Full Name *
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="complete-name"
                type="text"
                required
                minLength={2}
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your full name"
                className={`${inputCls} pl-10`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="complete-phone"
              className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              Mobile Number *
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="complete-phone"
                type="tel"
                required
                inputMode="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="10-digit mobile number"
                className={`${inputCls} pl-10`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="complete-ref"
              className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              Referral Code (Optional)
            </label>
            <div className="relative">
              <Gift
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="complete-ref"
                type="text"
                value={profileRef}
                onChange={(e) => setProfileRef(e.target.value.toUpperCase())}
                placeholder="Friend's referral code"
                className={`${inputCls} font-mono-code pl-10 uppercase`}
              />
            </div>
          </div>

          <Button type="submit" variant="primary" fullWidth disabled={busy}>
            {busy ? 'Saving...' : 'Complete Sign-In'}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-12">
      {/* Main Unified Sign-In / Sign-Up Card */}
      <div className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] lg:col-span-7">
        <div className="brand-gradient h-1.5 w-full" />
        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-[var(--color-text)] sm:text-2xl">
                {mode === 'SIGNIN'
                  ? 'Single Sign-In Portal'
                  : 'Create Customer Account'}
              </h1>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)] sm:text-sm">
                {mode === 'SIGNIN'
                  ? 'One link for Customers, Restaurants & Cashiers, and Owners.'
                  : 'Sign up once, enter your name & number, and get your referral code.'}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          {/* Segmented Toggle */}
          <div className="mb-5 grid grid-cols-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('SIGNIN');
                setError(null);
              }}
              className={`min-h-[40px] cursor-pointer rounded-full text-xs font-bold transition sm:text-sm ${
                mode === 'SIGNIN'
                  ? 'bg-[var(--color-text)] text-[var(--color-bg)] shadow-xs'
                  : 'text-[var(--color-text-muted)]'
              }`}
            >
              Sign In (Anyone)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('SIGNUP');
                setError(null);
              }}
              className={`min-h-[40px] cursor-pointer rounded-full text-xs font-bold transition sm:text-sm ${
                mode === 'SIGNUP'
                  ? 'bg-[var(--color-text)] text-[var(--color-bg)] shadow-xs'
                  : 'text-[var(--color-text-muted)]'
              }`}
            >
              New Customer Sign Up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-expired)]"
            >
              {error}
            </div>
          )}

          {mode === 'SIGNIN' ? (
            <form onSubmit={handleUnifiedSignIn} className="space-y-4">
              <div>
                <label
                  htmlFor="unified-id"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Email or Mobile Number
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="unified-id"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or 9876543210"
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="unified-pwd"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="unified-pwd"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${inputCls} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={busy}>
                <span>{busy ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <p className="text-center text-xs text-[var(--color-text-muted)]">
                Automatically routes you to your Customer Panel, Restaurant
                Dashboard, or Owner Console.
              </p>
            </form>
          ) : (
            <form onSubmit={handleCustomerSignUp} className="space-y-3.5">
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    minLength={2}
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Priya Verma"
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-phone"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    inputMode="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-id"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Login Email or Mobile *
                  </label>
                  <input
                    id="signup-id"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or phone"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-pwd"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Create Password (8+ chars) *
                  </label>
                  <input
                    id="signup-pwd"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-ref"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Referral Code (Optional)
                  </label>
                  <input
                    id="signup-ref"
                    type="text"
                    value={signupRef}
                    onChange={(e) => setSignupRef(e.target.value.toUpperCase())}
                    placeholder="Friend's code"
                    className={`${inputCls} font-mono-code uppercase`}
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={busy}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {busy ? 'Creating Account...' : 'Create Customer Account'}
                </span>
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Google Customer One-Tap + Info Column */}
      <div className="space-y-4 lg:col-span-5">
        <CustomerGoogleCard
          title="Quick Customer Sign-In"
          subtitle="Customers can sign in with Google in one tap, then add Name & Mobile Number."
          googleEnabled={googleEnabled}
          nextPath={nextPath || '/account'}
          initialAuthError={initialAuthError}
        />

        <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-xs text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)]">
          <p className="font-extrabold text-[var(--color-text)]">
            Single Link for All Roles
          </p>
          <ul className="mt-2.5 space-y-1.5">
            <li>
              <strong className="text-[var(--color-text)]">Customers:</strong>{' '}
              Opens Customer Panel (passes, savings ring, 20% referral code)
            </li>
            <li>
              <strong className="text-[var(--color-text)]">
                Restaurants / Cashiers:
              </strong>{' '}
              Opens Restaurant Dashboard (redeemed, coupons left, sales &amp;
              scanner)
            </li>
            <li>
              <strong className="text-[var(--color-text)]">
                Platform Owner:
              </strong>{' '}
              Opens Master Admin Console
            </li>
          </ul>
        </div>

        <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-xs shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between gap-2">
            <p className="font-extrabold text-[var(--color-text)]">
              Demo Testing Accounts
            </p>
            <span className="rounded-full bg-[var(--color-brand-subtle)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--color-brand)]">
              Cashfree Ready
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
            Click any role below to fill the sign-in form for testing.
          </p>
          <div className="mt-3 grid gap-2">
            {[
              {
                label: 'Fresh Diner (Cashfree Checkout)',
                detail: 'demo@example.com · Pay-Per-Coupon / Plan Upgrade',
                id: 'demo@example.com',
                pwd: 'Customer@123',
              },
              {
                label: 'VIP Customer (Yearly Pass + Referrals)',
                detail: 'rahul@example.com · Code RAHUL20',
                id: 'rahul@example.com',
                pwd: 'Customer@123',
              },
              {
                label: 'Business Counter / Cashier (Bikanervala)',
                detail: 'cashier@bikanervala-bg.in · Counter Scanner',
                id: 'cashier@bikanervala-bg.in',
                pwd: 'Cashier@123',
              },
            ].map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setMode('SIGNIN');
                  setError(null);
                  setIdentifier(demo.id);
                  setPassword(demo.pwd);
                }}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-left transition hover:border-[var(--color-brand)]"
              >
                <span className="font-bold text-[var(--color-text)]">
                  {demo.label}
                </span>
                <span className="font-mono-code text-[10px] text-[var(--color-text-muted)]">
                  {demo.detail}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
