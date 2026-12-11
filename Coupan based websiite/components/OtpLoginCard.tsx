'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
} from 'lucide-react';
import type { PortalType } from '@/lib/auth';

export interface AuthUserSummary {
  id: number;
  phone: string | null;
  email?: string | null;
  name: string;
  role: string;
  shopId: number | null;
  referralCode?: string | null;
  profileCompleted?: boolean;
  activePlan?: 'NONE' | 'MONTHLY' | 'YEARLY';
  planExpiresAt?: string | null;
  isPlanActive?: boolean;
}

export interface AuthShopSummary {
  id: number;
  slug: string;
  name: string;
  shopCode: string;
}

interface OtpLoginCardProps {
  portal: PortalType;
  title: string;
  subtitle: string;
  googleEnabled?: boolean;
  initialAuthError?: string | null;
  demoLabel?: string;
  demoPhone?: string;
  demoName?: string;
  demoShopCode?: string;
  onAuthenticated: (data: {
    user: AuthUserSummary;
    shop: AuthShopSummary | null;
  }) => void;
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

export function OtpLoginCard({
  portal,
  title,
  subtitle,
  googleEnabled = false,
  initialAuthError = null,
  demoLabel,
  demoPhone,
  demoName,
  demoShopCode,
  onAuthenticated,
}: OtpLoginCardProps) {
  const [authMethod, setAuthMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [passwordMode, setPasswordMode] = useState<'LOGIN' | 'REGISTER'>(
    'LOGIN'
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleSetupHint, setGoogleSetupHint] = useState(false);

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [shopCode, setShopCode] = useState(demoShopCode ?? '');
  const [otp, setOtp] = useState('');
  const [demoOtpBanner, setDemoOtpBanner] = useState<string | null>(null);
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialAuthError);

  const handleGoogleSetupHint = () => {
    setGoogleSetupHint((prev) => !prev);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const isCustomerRegister =
        portal === 'CUSTOMER' && passwordMode === 'REGISTER';
      const endpoint = isCustomerRegister
        ? '/api/auth/password/register'
        : '/api/auth/password/login';

      const payload = isCustomerRegister
        ? {
            name,
            identifier,
            password,
          }
        : {
            identifier,
            password,
            portal,
            shopCode: portal === 'CASHIER' ? shopCode : undefined,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary | null;
      };

      if (!res.ok || !data.ok || !data.user) {
        setError(
          data.error ??
            (isCustomerRegister
              ? 'Could not create account.'
              : 'Could not sign in.')
        );
        return;
      }

      onAuthenticated({ user: data.user, shop: data.shop ?? null });
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async (
    targetPhone: string,
    targetShopCode: string
  ): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: targetPhone,
          portal,
          shopCode: portal === 'CASHIER' ? targetShopCode : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        phone?: string;
        demoOtp?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Could not send verification code.');
        return;
      }

      setNormalizedPhone(data.phone ?? targetPhone);
      setDemoOtpBanner(data.demoOtp ?? null);
      setStep('OTP');
    } catch {
      setError('Network error while requesting verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestOtp(phone, shopCode);
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizedPhone || phone,
          code: otp,
          name: portal === 'CUSTOMER' ? name : undefined,
          portal,
          shopCode: portal === 'CASHIER' ? shopCode : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary | null;
      };

      if (!res.ok || !data.ok || !data.user) {
        setError(data.error ?? 'Verification failed.');
        return;
      }

      onAuthenticated({ user: data.user, shop: data.shop ?? null });
    } catch {
      setError('Network error while verifying code.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemo = async () => {
    if (!demoPhone) return;
    setPhone(demoPhone);
    if (demoName) setName(demoName);
    if (demoShopCode) setShopCode(demoShopCode);
    await requestOtp(demoPhone, demoShopCode ?? '');
  };

  return (
    <div className="rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-7">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-[#141413]">{title}</h2>
        <p className="mt-1 text-sm text-[#57534E]">{subtitle}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {portal !== 'CASHIER' && (
        <div className="mb-4 space-y-2.5">
          {googleEnabled ? (
            <a
              href={`/api/auth/google/start?portal=${portal}`}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#D6D3CD] bg-white px-4 py-2.5 text-sm font-medium text-[#141413] transition hover:border-[#141413] hover:bg-[#FAF9F6]"
            >
              <GoogleMark />
              <span>Continue with Google</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSetupHint}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#D6D3CD] bg-white px-4 py-2.5 text-sm font-medium text-[#141413] transition hover:border-[#141413] hover:bg-[#FAF9F6]"
            >
              <GoogleMark />
              <span>Continue with Google</span>
              <span className="rounded-full bg-[#F3F1EC] px-2 py-0.5 text-[10px] font-medium text-[#57534E]">
                Setup
              </span>
            </button>
          )}

          {!googleEnabled && googleSetupHint && (
            <div className="rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#57534E]">
              <p className="font-medium text-[#141413]">
                Enable 1-click Google Sign-In in `.env.local`
              </p>
              <p className="mt-1">
                Add <span className="font-mono">GOOGLE_CLIENT_ID</span> and{' '}
                <span className="font-mono">GOOGLE_CLIENT_SECRET</span> with
                authorized redirect URI:
              </p>
              <p className="mt-1 break-all rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#141413]">
                http://localhost:3010/api/auth/google/callback
              </p>
            </div>
          )}

          <div className="relative flex items-center py-1">
            <div className="h-px flex-1 bg-[#E7E5E0]" />
            <span className="px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#78716C]">
              or
            </span>
            <div className="h-px flex-1 bg-[#E7E5E0]" />
          </div>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Authentication method"
        className="mb-4 grid grid-cols-2 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={authMethod === 'PASSWORD'}
          onClick={() => {
            setAuthMethod('PASSWORD');
            setError(null);
          }}
          className={`min-h-[36px] cursor-pointer rounded-lg text-xs font-medium transition ${
            authMethod === 'PASSWORD'
              ? 'bg-white text-[#141413] shadow-xs'
              : 'text-[#57534E] hover:text-[#141413]'
          }`}
        >
          Email / Password
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={authMethod === 'OTP'}
          onClick={() => {
            setAuthMethod('OTP');
            setError(null);
          }}
          className={`min-h-[36px] cursor-pointer rounded-lg text-xs font-medium transition ${
            authMethod === 'OTP'
              ? 'bg-white text-[#141413] shadow-xs'
              : 'text-[#57534E] hover:text-[#141413]'
          }`}
        >
          Phone OTP
        </button>
      </div>

      {authMethod === 'PASSWORD' ? (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {portal === 'CUSTOMER' && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#78716C]">
                {passwordMode === 'LOGIN'
                  ? 'New to SlicePerk?'
                  : 'Already have an account?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPasswordMode((prev) =>
                    prev === 'LOGIN' ? 'REGISTER' : 'LOGIN'
                  );
                  setError(null);
                }}
                className="cursor-pointer font-medium text-[#141413] underline underline-offset-4"
              >
                {passwordMode === 'LOGIN' ? 'Create account' : 'Sign in instead'}
              </button>
            </div>
          )}

          {portal === 'CUSTOMER' && passwordMode === 'REGISTER' && (
            <div>
              <label
                htmlFor={`pw-name-${portal}`}
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Full Name
              </label>
              <input
                id={`pw-name-${portal}`}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {portal === 'CASHIER' && (
            <div>
              <label
                htmlFor={`pw-shop-code-${portal}`}
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Outlet Code
              </label>
              <input
                id={`pw-shop-code-${portal}`}
                type="text"
                required
                value={shopCode}
                onChange={(e) => setShopCode(e.target.value.toUpperCase())}
                placeholder="MARIO-PIZZA-01"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor={`pw-id-${portal}`}
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              Email or Mobile Number
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id={`pw-id-${portal}`}
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +91 99887 76655"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`pw-secret-${portal}`}
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              {portal === 'CUSTOMER' && passwordMode === 'REGISTER'
                ? 'Password (min 8 characters)'
                : 'Password'}
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id={`pw-secret-${portal}`}
                type={showPassword ? 'text' : 'password'}
                required
                minLength={
                  portal === 'CUSTOMER' && passwordMode === 'REGISTER' ? 8 : 1
                }
                autoComplete={
                  portal === 'CUSTOMER' && passwordMode === 'REGISTER'
                    ? 'new-password'
                    : 'current-password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-10 text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[#78716C] hover:text-[#141413]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#292524] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <span>
              {loading
                ? 'Please wait...'
                : portal === 'CUSTOMER' && passwordMode === 'REGISTER'
                  ? 'Create Account'
                  : portal === 'CASHIER'
                    ? 'Open Counter POS'
                    : 'Sign In'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      ) : step === 'PHONE' ? (
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          {portal === 'CUSTOMER' && (
            <div>
              <label
                htmlFor={`name-${portal}`}
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Name (optional)
              </label>
              <input
                id={`name-${portal}`}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {portal === 'CASHIER' && (
            <div>
              <label
                htmlFor={`shop-code-${portal}`}
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Outlet Code
              </label>
              <input
                id={`shop-code-${portal}`}
                type="text"
                required
                value={shopCode}
                onChange={(e) => setShopCode(e.target.value.toUpperCase())}
                placeholder="MARIO-PIZZA-01"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor={`phone-${portal}`}
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              Mobile Number
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id={`phone-${portal}`}
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 99887 76655"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#141413] placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#292524] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <span>{loading ? 'Sending code...' : 'Continue with OTP'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {demoPhone && (
            <div className="flex items-center justify-between pt-1 text-xs text-[#78716C]">
              <span>
                {demoLabel ?? 'Demo'}:{' '}
                <span className="font-mono text-[#57534E]">{demoPhone}</span>
              </span>
              <button
                type="button"
                onClick={handleUseDemo}
                disabled={loading}
                className="cursor-pointer font-medium text-[#141413] underline underline-offset-4 hover:text-[#C2410C] disabled:opacity-50"
              >
                Use demo
              </button>
            </div>
          )}
        </form>
      ) : (
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#57534E]">
            <span>
              Code sent to{' '}
              <span className="font-mono font-medium text-[#141413]">
                {normalizedPhone}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setStep('PHONE');
                setOtp('');
                setDemoOtpBanner(null);
                setError(null);
              }}
              className="cursor-pointer font-medium text-[#141413] underline underline-offset-4"
            >
              Change
            </button>
          </div>

          {demoOtpBanner && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#57534E]">
              <span>
                Demo SMS code:{' '}
                <span className="font-mono text-sm font-semibold text-[#141413]">
                  {demoOtpBanner}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setOtp(demoOtpBanner)}
                className="cursor-pointer rounded-lg border border-[#D6D3CD] bg-white px-2.5 py-1 text-xs font-medium text-[#141413] hover:bg-[#F3F1EC]"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor={`otp-${portal}`}
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              6-Digit Verification Code
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id={`otp-${portal}`}
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="••••••"
                className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 font-mono text-base tracking-[0.25em] text-[#141413] placeholder:tracking-normal placeholder:text-[#78716C] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#141413] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#292524] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify & Sign In'}
          </button>
        </form>
      )}
    </div>
  );
}
