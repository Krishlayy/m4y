'use client';

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'savings' | 'ghost' | 'dark';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition duration-150 disabled:cursor-not-allowed disabled:opacity-50';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'brand-gradient text-white shadow-[var(--shadow-glow)] hover:brightness-105',
    secondary:
      'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-sm)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-muted)]',
    savings:
      'bg-[var(--color-savings)] text-white shadow-[var(--shadow-sm)] hover:bg-[var(--color-savings-hover)]',
    ghost:
      'text-[var(--color-text-secondary)] hover:bg-[var(--color-brand-subtle)] hover:text-[var(--color-text)]',
    dark:
      'bg-[var(--color-text)] text-[var(--color-bg)] shadow-[var(--shadow-sm)] hover:opacity-90',
  };

  return (
    <button
      {...rest}
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

interface BadgeProps {
  variant?: 'brand' | 'savings' | 'neutral' | 'amber' | 'expired';
  children: ReactNode;
  className?: string;
}

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    brand:
      'border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand)]',
    savings:
      'border border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]',
    neutral:
      'border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)]',
    amber:
      'border border-amber-300/60 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    expired:
      'border border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] text-[var(--color-expired)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  label: string;
  items: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string>({
  label,
  items,
  value,
  onChange,
  className = '',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-sm)] ${className}`}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition duration-150 ${
              active
                ? 'bg-[var(--color-text)] text-[var(--color-bg)] shadow-xs'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                  active
                    ? 'bg-[var(--color-bg)]/20 text-[var(--color-bg)]'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface ToastProps {
  message: string;
  variant?: 'success' | 'info' | 'error';
  onDismiss: () => void;
}

export function Toast({
  message,
  variant = 'success',
  onDismiss,
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3200);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  const colors =
    variant === 'error'
      ? 'border-[var(--color-expired-border)] bg-[var(--color-expired-bg)] text-[var(--color-expired)]'
      : variant === 'info'
        ? 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text)]'
        : 'border-[var(--color-savings-border)] bg-[var(--color-savings-bg)] text-[var(--color-savings)]';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className="fixed bottom-24 left-4 right-4 z-50 sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm"
    >
      <div
        className={`flex items-center gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm font-semibold shadow-[var(--shadow-md)] backdrop-blur-md transition duration-150 ${colors}`}
      >
        {variant === 'info' ? (
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="flex-1">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] opacity-75 hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  maxWidthClass = 'max-w-md',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        className={`relative max-h-[92vh] w-full ${maxWidthClass} overflow-y-auto rounded-t-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-md)] sm:rounded-[var(--radius-lg)] sm:p-6`}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[var(--color-text)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] transition duration-150 hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  label?: string;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  label = 'offers',
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-text-secondary)]">
      <span className="tabular-nums text-xs font-semibold sm:text-sm">
        Page {page} of {totalPages} ({totalItems} {label})
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          className="min-h-[40px] px-3.5 text-xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Prev
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="min-h-[40px] px-3.5 text-xs"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function CouponCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]" />
            <div className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-[var(--color-surface-muted)]" />
              <div className="h-5 w-20 animate-pulse rounded bg-[var(--color-brand-subtle)]" />
            </div>
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-[var(--color-savings-bg)]" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-4/5 animate-pulse rounded bg-[var(--color-surface-muted)]" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--color-surface-muted)]" />
        </div>
      </div>
      <div className="mt-5 space-y-3 border-t border-[var(--color-border)] pt-4">
        <div className="h-3 w-full animate-pulse rounded bg-[var(--color-surface-muted)]" />
        <div className="h-11 w-full animate-pulse rounded-full bg-[var(--color-surface-muted)]" />
      </div>
    </div>
  );
}
