'use client';

import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import type {
  AuthShopSummary,
  AuthUserSummary,
} from '@/components/OtpLoginCard';

interface ShopPosLoginCardProps {
  shopSlug: string;
  shopName: string;
  onAuthenticated: (data: {
    user: AuthUserSummary;
    shop: AuthShopSummary | null;
  }) => void;
}

export function ShopPosLoginCard({
  shopSlug,
  shopName,
  onAuthenticated,
}: ShopPosLoginCardProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/pos/${encodeURIComponent(shopSlug)}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
        shop?: AuthShopSummary | null;
      };

      if (!res.ok || !data.ok || !data.user) {
        setError(data.error ?? 'Could not sign in to counter verifier.');
        return;
      }

      onAuthenticated({ user: data.user, shop: data.shop ?? null });
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EFE2D6] bg-white shadow-sm">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#C2410C] via-[#D97706] to-[#15803D]" />
      <div className="p-6 sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            {shopName} Staff Sign In
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Enter your counter credentials to verify and redeem customer passes.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#BE123C]/20 bg-[#FFF1F2] px-3.5 py-2.5 text-sm text-[#BE123C]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="pos-identifier"
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              Cashier Email or Mobile Number
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id="pos-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="cashier@shop.com or +91 98765 00001"
                className="w-full rounded-xl border border-[#DECBB9] bg-[#FFFBF5] py-2.5 pl-10 pr-3.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pos-password"
              className="mb-1.5 block text-xs font-medium text-[#57534E]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id="pos-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter counter password"
                className="w-full rounded-xl border border-[#DECBB9] bg-[#FFFBF5] py-2.5 pl-10 pr-10 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[#78716C] hover:text-[#1C1917]"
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
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C2410C] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#9A3412] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <span>{loading ? 'Signing in...' : 'Open Counter Verifier'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
