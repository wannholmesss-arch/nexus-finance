import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { getCategoryColor } from '../../constants/categories';
import { formatCurrency, formatDateLabel } from '../../lib/format';
import type { CurrencyCode, Transaction } from '../../types/finance';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';

export interface RecentActivityProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onViewAll: () => void;
  onAddTransaction: () => void;
}

export function RecentActivity({
  transactions,
  currency,
  onViewAll,
  onAddTransaction,
}: RecentActivityProps) {
  const recent = [...transactions]
    .sort(
      (a, b) =>
        b.occurredAt.localeCompare(a.occurredAt) ||
        b.createdAt.localeCompare(a.createdAt),
    )
    .slice(0, 6);

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="heading-section text-[var(--text-primary)]">Recent transactions</h2>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">
            Your latest recorded activity
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onViewAll}>
          View all
          <ChevronRight className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon={<ArrowUpRight className="h-5 w-5" />}
          title="No transactions yet"
          description="Record your first income or expense to start tracking cashflow."
          actionLabel="Add transaction"
          onAction={onAddTransaction}
        />
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recent.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <li key={tx.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isIncome
                        ? 'bg-[var(--status-income-soft)] text-[var(--status-income-text)]'
                        : 'bg-[var(--status-expense-soft)] text-[var(--status-expense-text)]'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)] truncate">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: getCategoryColor(tx.category) }}
                      />
                      <span>{tx.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateLabel(tx.occurredAt)}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`num shrink-0 text-sm font-semibold ${
                    isIncome
                      ? 'text-[var(--status-income-text)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatCurrency(isIncome ? tx.amount : -tx.amount, currency, {
                    signed: isIncome,
                  })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
