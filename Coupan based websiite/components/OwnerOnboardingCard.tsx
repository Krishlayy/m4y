'use client';

import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
} from 'lucide-react';
import type {
  AuthShopSummary,
  AuthUserSummary,
} from '@/components/OtpLoginCard';

interface OwnerOnboardingCardProps {
  googleEnabled?: boolean;
  googlePending?: { email: string; name: string } | null;
  initialAuthError?: string | null;
  onRegistered: (data: {
    user: AuthUserSummary;
    shop: AuthShopSummary;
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

export function OwnerOnboardingCard({
  googleEnabled = false,
  googlePending = null,
  initialAuthError = null,
  onRegistered,
}: OwnerOnboardingCardProps) {
  const [authMethod, setAuthMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [ownerName, setOwnerName] = useState(googlePending?.name ?? '');
  const [shopName, setShopName] = useState('');
  const [category, setCategory] = useState('Artisan Pizza');
  const [address, setAddress] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleSetupHint, setGoogleSetupHint] = useState(false);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtpBanner, setDemoOtpBanner] = useState<string | null>(null);
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialAuthError);

  const handleGoogleSetupHint = () => {
    setGoogleSetupHint((prev) => !prev);
  };

  const handlePasswordRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/owner/register-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          password,
          ownerName,
          shopName,
          category,
          address,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary;
      };
      if (!res.ok || !data.ok || !data.user || !data.shop) {
        setError(data.error ?? 'Could not create merchant account.');
        return;
      }
      onRegistered({ user: data.user, shop: data.shop });
    } catch {
      setError('Network error while creating merchant account.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/owner/register-google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          shopName,
          category,
          address,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary;
      };
      if (!res.ok || !data.ok || !data.user || !data.shop) {
        setError(data.error ?? 'Could not finish Google onboarding.');
        return;
      }
      onRegistered({ user: data.user, shop: data.shop });
    } catch {
      setError('Network error while completing Google onboarding.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, portal: 'ONBOARD' }),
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
      setNormalizedPhone(data.phone ?? phone);
      setDemoOtpBanner(data.demoOtp ?? null);
      setStep('OTP');
    } catch {
      setError('Network error while requesting verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/owner/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizedPhone || phone,
          code: otp,
          ownerName,
          shopName,
          category,
          address,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary;
      };
      if (!res.ok || !data.ok || !data.user || !data.shop) {
        setError(data.error ?? 'Could not complete registration.');
        return;
      }
      onRegistered({ user: data.user, shop: data.shop });
    } catch {
      setError('Network error while creating merchant account.');
    } finally {
      setLoading(false);
    }
  };

  const sharedRestaurantFields = (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="reg-owner-name"
            className="mb-1 block text-xs font-medium text-[#57534E]"
          >
            Your Name
          </label>
          <input
            id="reg-owner-name"
            type="text"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Aarav Mehta"
            className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="reg-category"
            className="mb-1 block text-xs font-medium text-[#57534E]"
          >
            Category
          </label>
          <input
            id="reg-category"
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Bakery & Cafe"
            className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-shop-name"
          className="mb-1 block text-xs font-medium text-[#57534E]"
        >
          First Restaurant Name
        </label>
        <input
          id="reg-shop-name"
          type="text"
          required
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Solstice Sourdough"
          className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="reg-address"
          className="mb-1 block text-xs font-medium text-[#57534E]"
        >
          Address
        </label>
        <input
          id="reg-address"
          type="text"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="22 Residency Road"
          className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
        />
      </div>
    </>
  );

  return (
    <div className="rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-7">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-[#141413]">
          {googlePending
            ? 'Finish Launching Your Restaurant'
            : 'Register Your Restaurant'}
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          {googlePending
            ? 'Your Google account is verified. Add your first outlet below.'
            : 'Launch your outlet on SlicePerk in under 30 seconds.'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {googlePending ? (
        <form onSubmit={handleGoogleComplete} className="space-y-3.5">
          <div className="flex items-center gap-2 rounded-xl border border-[#15803D]/20 bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#15803D]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Signed in with Google as{' '}
              <span className="font-medium">{googlePending.email}</span>
            </span>
          </div>

          {sharedRestaurantFields}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 text-sm font-medium text-white transition hover:bg-[#292524] disabled:opacity-50"
          >
            <span>
              {loading ? 'Creating restaurant...' : 'Launch Restaurant'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <>
          <div className="mb-4 space-y-2.5">
            {googleEnabled ? (
              <a
                href="/api/auth/google/start?portal=OWNER"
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

          <div
            role="tablist"
            aria-label="Registration method"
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
            <form onSubmit={handlePasswordRegister} className="space-y-3.5">
              {sharedRestaurantFields}

              <div>
                <label
                  htmlFor="reg-identifier"
                  className="mb-1 block text-xs font-medium text-[#57534E]"
                >
                  Owner Email or Mobile Number
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="owner@restaurant.com or +91 98111 22334"
                    className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1 block text-xs font-medium text-[#57534E]"
                >
                  Password (min 8 characters)
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-10 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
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
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 text-sm font-medium text-white transition hover:bg-[#292524] disabled:opacity-50"
              >
                <span>
                  {loading ? 'Creating restaurant...' : 'Launch Restaurant'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : step === 'DETAILS' ? (
            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              {sharedRestaurantFields}

              <div>
                <label
                  htmlFor="reg-phone"
                  className="mb-1 block text-xs font-medium text-[#57534E]"
                >
                  Owner Mobile Number
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98111 22334"
                    className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#141413] px-4 text-sm font-medium text-white transition hover:bg-[#292524] disabled:opacity-50"
              >
                <span>{loading ? 'Sending code...' : 'Continue with OTP'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleCompleteRegistration} className="space-y-4">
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
                    setStep('DETAILS');
                    setOtp('');
                    setDemoOtpBanner(null);
                  }}
                  className="cursor-pointer font-medium text-[#141413] underline underline-offset-4"
                >
                  Edit details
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
                  htmlFor="reg-otp"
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
                    id="reg-otp"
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
                    className="w-full rounded-xl border border-[#D6D3CD] bg-[#FAF9F6] py-2.5 pl-10 pr-3.5 font-mono text-base tracking-[0.25em] text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#141413] px-4 text-sm font-medium text-white transition hover:bg-[#292524] disabled:opacity-50"
              >
                {loading
                  ? 'Creating restaurant...'
                  : 'Verify & Launch Restaurant'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
