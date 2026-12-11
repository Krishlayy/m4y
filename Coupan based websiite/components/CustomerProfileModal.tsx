'use client';

import { useState } from 'react';
import { Gift, Phone, ShieldCheck, User } from 'lucide-react';
import type { AuthUserSummary } from '@/components/OtpLoginCard';
import { Button, Modal } from '@/components/ui/Primitives';

interface CustomerProfileModalProps {
  open: boolean;
  user: AuthUserSummary | null;
  onClose: () => void;
  onCompleted: (updatedUser: AuthUserSummary) => void;
}

function readStoredRefCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem('sliceperk_ref') ?? '';
  } catch {
    return '';
  }
}

function CustomerProfileForm({
  user,
  onCompleted,
}: {
  user: AuthUserSummary | null;
  onCompleted: (updatedUser: AuthUserSummary) => void;
}) {
  const [name, setName] = useState(
    user?.name && user.name !== 'Guest Customer' ? user.name : ''
  );
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [referralCode, setReferralCode] = useState(() => readStoredRefCode());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          referralCode: referralCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: AuthUserSummary;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(data.error ?? 'Could not save your details.');
        return;
      }
      onCompleted(data.user);
    } catch {
      setError('Network error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-10 pr-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none';

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] p-3.5 text-xs text-[var(--color-text-secondary)]">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]"
          aria-hidden="true"
        />
        <p>
          Enter your <strong className="text-[var(--color-text)]">name</strong>{' '}
          and <strong className="text-[var(--color-text)]">mobile number</strong>{' '}
          so restaurants can verify your passes and credit your savings &amp;
          referral rewards.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-expired)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="profile-name"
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
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-phone"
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
              id="profile-phone"
              type="tel"
              required
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-referral"
            className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
          >
            Referral Code (optional)
          </label>
          <div className="relative">
            <Gift
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <input
              id="profile-referral"
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="e.g. SPRAH4K9"
              className={`${inputCls} font-mono-code uppercase`}
            />
          </div>
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={saving}>
          {saving ? 'Saving profile...' : 'Save & Continue'}
        </Button>
      </form>
    </div>
  );
}

export function CustomerProfileModal({
  open,
  user,
  onClose,
  onCompleted,
}: CustomerProfileModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Complete your customer profile"
      maxWidthClass="max-w-md"
    >
      {open && (
        <CustomerProfileForm
          key={user?.id ?? 'guest'}
          user={user}
          onCompleted={onCompleted}
        />
      )}
    </Modal>
  );
}
