import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { Button } from '../components/ui/Button';
import { filterTransactions, getAvailableMonths } from '../lib/calculations';
import { formatCurrency } from '../lib/format';
import type { CurrencyCode, Transaction, TransactionFilter } from '../types/finance';

export interface TransactionsPageProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onAddNew: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

const DEFAULT_FILTER: TransactionFilter = {
  search: '',
  type: 'all',
  category: 'all',
  month: 'all',
  sortBy: 'date-desc',
};

export function TransactionsPage({
  transactions,
  currency,
  onAddNew,
  onEdit,
  onDelete,
}: TransactionsPageProps) {
  const [filter, setFilter] = useState<TransactionFilter>(DEFAULT_FILTER);

  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions],
  );

  const filtered = useMemo(
    () => filterTransactions(transactions, filter),
    [transactions, filter],
  );

  const totals = useMemo(() => {
    let income = 0;
    let expenses = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expenses += tx.amount;
    }
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Transactions"
        subtitle="Add, categorize, search, and manage your income and expenses."
        action={
          <Button variant="primary" onClick={onAddNew}>
            <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={2} />
            Add transaction
          </Button>
        }
      />

      <TransactionFilters
        filter={filter}
        availableMonths={availableMonths}
        onChange={setFilter}
        onReset={() => setFilter(DEFAULT_FILTER)}
      />

      {/* Filtered summary strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[var(--text-muted)]">
        <span className="num">
          Showing {filtered.length} of {transactions.length}{' '}
          {transactions.length === 1 ? 'entry' : 'entries'}
        </span>
        <div className="num flex flex-wrap items-center gap-4">
          <span>
            Income:{' '}
            <strong className="font-semibold text-[var(--status-income-text)]">
              {formatCurrency(totals.income, currency)}
            </strong>
          </span>
          <span>
            Expenses:{' '}
            <strong className="font-semibold text-[var(--status-expense-text)]">
              {formatCurrency(totals.expenses, currency)}
            </strong>
          </span>
          <span>
            Net:{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {formatCurrency(totals.net, currency, { signed: true })}
            </strong>
          </span>
        </div>
      </div>

      <TransactionTable
        transactions={filtered}
        totalCount={transactions.length}
        currency={currency}
        searchQuery={filter.search}
        onEdit={onEdit}
        onDelete={onDelete}
        onClearFilters={() => setFilter(DEFAULT_FILTER)}
        onAddNew={onAddNew}
      />
    </div>
  );
}
