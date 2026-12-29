import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { formatCompactCurrency, formatCurrency } from '../../lib/format';
import type { CurrencyCode } from '../../types/finance';

export interface KpiCardProps {
  label: string;
  amount: number;
  currency: CurrencyCode;
  compact?: boolean;
  icon: ReactNode;
  tone: 'accent' | 'income' | 'expense' | 'savings';
  helperText: string;
  deltaPct?: number | null;
  invertDeltaColor?: boolean;
}

const TONE_STYLES: Record<KpiCardProps['tone'], { iconBg: string; iconText: string }> = {
  accent: {
    iconBg: 'bg-[var(--accent-soft)] border-[var(--accent-border)]',
    iconText: 'text-[var(--accent-text)]',
  },
  income: {
    iconBg: 'bg-[var(--status-income-soft)] border-[var(--status-income-solid)]/30',
    iconText: 'text-[var(--status-income-text)]',
  },
  expense: {
    iconBg: 'bg-[var(--status-expense-soft)] border-[var(--status-expense-border)]',
    iconText: 'text-[var(--status-expense-text)]',
  },
  savings: {
    iconBg: 'bg-[var(--status-savings-soft)] border-[var(--status-savings-solid)]/30',
    iconText: 'text-[var(--status-savings-text)]',
  },
};

export function KpiCard({
  label,
  amount,
  currency,
  compact = false,
  icon,
  tone,
  helperText,
  deltaPct,
  invertDeltaColor = false,
}: KpiCardProps) {
  const styles = TONE_STYLES[tone];
  const formatted = compact
    ? formatCompactCurrency(amount, currency)
    : formatCurrency(amount, currency);
  const fullFormatted = formatCurrency(amount, currency);

  const hasDelta = deltaPct !== null && deltaPct !== undefined;
  const isPositiveDelta = hasDelta && deltaPct >= 0;
  const isGoodDelta = invertDeltaColor ? !isPositiveDelta : isPositiveDelta;

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${styles.iconBg} ${styles.iconText}`}
        >
          {icon}
        </span>
      </div>

      <div className="min-w-0">
        <p
          title={fullFormatted}
          className="num text-2xl sm:text-[1.625rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--text-primary)] truncate"
        >
          {formatted}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {hasDelta && (
            <span
              className={`num inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium ${
                isGoodDelta
                  ? 'bg-[var(--status-income-soft)] text-[var(--status-income-text)]'
                  : 'bg-[var(--status-expense-soft)] text-[var(--status-expense-text)]'
              }`}
            >
              {isPositiveDelta ? (
                <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" strokeWidth={2} />
              ) : (
                <TrendingDown className="h-3 w-3 shrink-0" aria-hidden="true" strokeWidth={2} />
              )}
              <span>{isPositiveDelta ? `+${deltaPct}%` : `−${Math.abs(deltaPct)}%`}</span>
            </span>
          )}
          <span className="text-[var(--text-muted)]">{helperText}</span>
        </div>
      </div>
    </Card>
  );
}
