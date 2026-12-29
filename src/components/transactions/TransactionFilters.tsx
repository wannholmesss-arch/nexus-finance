import { Search, X } from 'lucide-react';
import { ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';
import { formatMonthLabel } from '../../lib/format';
import type { TransactionFilter } from '../../types/finance';
import { Button } from '../ui/Button';
import { SlidingTabs } from '../ui/SlidingTabs';

export interface TransactionFiltersProps {
  filter: TransactionFilter;
  availableMonths: string[];
  onChange: (next: TransactionFilter) => void;
  onReset: () => void;
}

const TYPE_TABS = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
] as const;

export function TransactionFilters({
  filter,
  availableMonths,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const categoryOptions =
    filter.type === 'income'
      ? INCOME_CATEGORIES
      : filter.type === 'expense'
        ? EXPENSE_CATEGORIES
        : ALL_CATEGORIES;

  const hasActiveFilters =
    filter.search.trim() !== '' ||
    filter.type !== 'all' ||
    filter.category !== 'all' ||
    filter.month !== 'all';

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 border border-transparent shadow-[var(--shadow-card)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1 min-w-0 lg:max-w-sm">
          <label htmlFor="tx-search" className="sr-only">
            Search transactions
          </label>
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
            strokeWidth={1.75}
          />
          <input
            id="tx-search"
            type="search"
            value={filter.search}
            onChange={(e) => onChange({ ...filter, search: e.target.value })}
            placeholder="Search title, category, or notes…"
            className="h-10 w-full rounded-[10px] bg-[var(--bg-canvas)] ps-10 pe-9 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-control)] focus:border-[var(--focus-ring)]"
          />
          {filter.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filter, search: '' })}
              aria-label="Clear search"
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Type sliding tabs */}
        <SlidingTabs
          ariaLabel="Filter by transaction type"
          options={TYPE_TABS}
          value={filter.type}
          onChange={(type) => {
            const validCategories =
              type === 'income'
                ? INCOME_CATEGORIES
                : type === 'expense'
                  ? EXPENSE_CATEGORIES
                  : null;
            const keepCategory =
              filter.category === 'all' ||
              !validCategories ||
              (validCategories as readonly string[]).includes(filter.category);

            onChange({
              ...filter,
              type,
              category: keepCategory ? filter.category : 'all',
            });
          }}
        />
      </div>

      {/* Secondary selects */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-[150px] flex-1 sm:flex-none">
          <label htmlFor="tx-filter-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="tx-filter-category"
            value={filter.category}
            onChange={(e) => onChange({ ...filter, category: e.target.value })}
            className="h-9 w-full rounded-lg bg-[var(--bg-canvas)] px-3 text-base sm:text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-control)] cursor-pointer"
          >
            <option value="all">All categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[140px] flex-1 sm:flex-none">
          <label htmlFor="tx-filter-month" className="sr-only">
            Filter by month
          </label>
          <select
            id="tx-filter-month"
            value={filter.month}
            onChange={(e) => onChange({ ...filter, month: e.target.value })}
            className="h-9 w-full rounded-lg bg-[var(--bg-canvas)] px-3 text-base sm:text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-control)] cursor-pointer"
          >
            <option value="all">All months</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[150px] flex-1 sm:flex-none">
          <label htmlFor="tx-sort" className="sr-only">
            Sort transactions
          </label>
          <select
            id="tx-sort"
            value={filter.sortBy}
            onChange={(e) =>
              onChange({
                ...filter,
                sortBy: e.target.value as TransactionFilter['sortBy'],
              })
            }
            className="h-9 w-full rounded-lg bg-[var(--bg-canvas)] px-3 text-base sm:text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-control)] cursor-pointer"
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
          </select>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
