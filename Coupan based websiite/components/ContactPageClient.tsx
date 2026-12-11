'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Store,
} from 'lucide-react';
import { Button } from '@/components/ui/Primitives';

export function ContactPageClient() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Customer Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, topic, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Could not send message.');
        return;
      }
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none';

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--color-brand)]">
          Contact &amp; Partnerships
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
          Talk to SlicePerk
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
          Questions about your membership pass, Cashfree payment, referral
          commission, or listing your restaurant? Send us a message directly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7 lg:col-span-7">
          {sent ? (
            <div className="space-y-4 py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-savings-bg)] text-[var(--color-savings)]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-[var(--color-text)]">
                Message received!
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Our team will get back to you shortly on your phone or email.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSent(false)}
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-expired)]"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Customer Support">Customer Support</option>
                    <option value="Restaurant Partnership">
                      List My Restaurant
                    </option>
                    <option value="Plans & Cashfree Billing">
                      Plans &amp; Cashfree Billing
                    </option>
                    <option value="Referral Commission">
                      Referral Commission (20%)
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
                />
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={submitting}>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </Button>
            </form>
          )}
        </div>

        {/* Direct Info Cards */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-base font-extrabold text-[var(--color-text)]">
              Direct Channels
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[var(--color-text)]">
                    Support Line
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Mon–Sun · 9:00 AM to 9:00 PM IST
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[var(--color-text)]">Email</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    support@sliceperk.local
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-[var(--color-text)]">
                    Headquarters
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Sector 6, Bahadurgarh, Haryana 124507
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] p-5">
            <div className="flex items-center gap-2 text-[var(--color-brand)]">
              <Store className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-extrabold">
                For Restaurant Partners
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              Want to feature in our Top Rated carousel or track real-time
              counter redemptions &amp; sales? Select{' '}
              <strong className="text-[var(--color-text)]">
                List My Restaurant
              </strong>{' '}
              in the form and our onboarding team will activate your store.
            </p>
          </div>

          <div className="rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-xs text-[var(--color-text-muted)]">
            <div className="flex items-center gap-2 font-bold text-[var(--color-text)]">
              <MessageSquare className="h-4 w-4 text-[var(--color-savings)]" />
              <span>Quick Turnaround</span>
            </div>
            <p className="mt-1">
              All inquiries are logged directly to the Platform Owner Console
              for immediate follow-up.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
