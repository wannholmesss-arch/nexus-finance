import { ArrowDownLeft, ArrowUpRight, Pencil, SearchX, Trash2 } from 'lucide-react';
import { getCategoryColor } from '../../constants/categories';
import { formatCurrency, formatDateLabel } from '../../lib/format';
import type { CurrencyCode, Transaction } from '../../types/finance';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';

export interface TransactionTableProps {
  transactions: Transaction[];
  totalCount: number;
  currency: CurrencyCode;
  searchQuery: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onClearFilters: () => void;
  onAddNew: () => void;
}

export function TransactionTable({
  transactions,
  totalCount,
  currency,
  searchQuery,
  onEdit,
  onDelete,
  onClearFilters,
  onAddNew,
}: TransactionTableProps) {
  if (totalCount === 0) {
    return (
      <EmptyState
        icon={<ArrowUpRight className="h-5 w-5" />}
        title="No transactions recorded"
        description="Add your income and daily expenses to build an accurate cashflow history."
        actionLabel="Add transaction"
        onAction={onAddNew}
      />
    );
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={<SearchX className="h-5 w-5" />}
        title={
          searchQuery.trim()
            ? `No results for “${searchQuery.trim()}”`
            : 'No matching transactions'
        }
        description="Try adjusting your search keywords, category, or month filter."
        actionLabel="Clear filters"
        onAction={onClearFilters}
      />
    );
  }

  return (
    <Card padded={false} className="overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
              <th className="py-3 ps-5 pe-3 text-start text-xs font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Transaction
              </th>
              <th className="px-3 py-3 text-start text-xs font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Category
              </th>
              <th className="px-3 py-3 text-start text-xs font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Date
              </th>
              <th className="px-3 py-3 text-end text-xs font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Amount
              </th>
              <th className="py-3 ps-3 pe-5 text-end text-xs font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <tr
                  key={tx.id}
                  className="transition-colors duration-150 hover:bg-[var(--bg-surface-hover)]/60"
                >
                  <td className="py-3.5 ps-5 pe-3 max-w-xs">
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
                        {tx.notes && (
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {tx.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: getCategoryColor(tx.category) }}
                      />
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                    {formatDateLabel(tx.occurredAt)}
                  </td>
                  <td
                    className={`num px-3 py-3.5 whitespace-nowrap text-end text-sm font-semibold ${
                      isIncome
                        ? 'text-[var(--status-income-text)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {formatCurrency(isIncome ? tx.amount : -tx.amount, currency, {
                      signed: isIncome,
                    })}
                  </td>
                  <td className="py-3.5 ps-3 pe-5 whitespace-nowrap text-end">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(tx)}
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(tx)}
                        aria-label={`Delete ${tx.title}`}
                        className="hover:text-[var(--status-expense-text)] hover:bg-[var(--status-expense-soft)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
        {transactions.map((tx) => {
          const isIncome = tx.type === 'income';
          return (
            <li key={tx.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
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
                    <p className="text-xs text-[var(--text-muted)]">
                      {tx.category} · {formatDateLabel(tx.occurredAt)}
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
              </div>

              {tx.notes && (
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{tx.notes}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button variant="secondary" size="sm" onClick={() => onEdit(tx)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(tx)}
                  className="text-[var(--status-expense-text)] hover:bg-[var(--status-expense-soft)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
                  Delete
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
