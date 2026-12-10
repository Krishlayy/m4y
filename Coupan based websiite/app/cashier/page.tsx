import Link from 'next/link';
import { redirect } from 'next/navigation';
import { KeyRound, Link2, QrCode, ShieldCheck } from 'lucide-react';
import { getPortalSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const STEPS = [
  {
    icon: Link2,
    title: 'Open your shop link',
    text: 'Use the private verification URL your administrator gave you, for example /pos/your-shop.',
  },
  {
    icon: KeyRound,
    title: 'Enter the cashier password',
    text: 'Each business has its own password, so staff only see their own brand and coupons.',
  },
  {
    icon: QrCode,
    title: 'Scan or type the code',
    text: 'A clear green or red result tells you right away whether the coupon is valid.',
  },
];

export default async function CashierPage() {
  const session = await getPortalSession('CASHIER');
  if (session?.shop) {
    redirect(`/pos/${session.shop.slug}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
          Counter verification
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Every partner business has its own private verification page. Here is
          how to get started.
        </p>
      </div>

      <ol className="mt-8 space-y-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="flex gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]">
              <step.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">
                <span className="mr-2 text-[var(--color-brand)]">{i + 1}.</span>
                {step.title}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-8 text-center text-sm text-[var(--color-text-muted)]">
        Lost your link or password? Ask your administrator, or{' '}
        <Link
          href="/owner"
          className="font-semibold text-[var(--color-brand)] underline-offset-2 hover:underline"
        >
          sign in as a business owner
        </Link>
        .
      </p>
    </div>
  );
}
