import { useMemo, useState } from 'react';
import { IncomeVsExpensesChart } from '../components/analytics/IncomeVsExpensesChart';
import { SavingsRateChart } from '../components/analytics/SavingsRateChart';
import { SpendingBreakdown } from '../components/analytics/SpendingBreakdown';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { SlidingTabs } from '../components/ui/SlidingTabs';
import {
  buildCashflowSeries,
  buildCategoryBreakdown,
  getAvailableMonths,
} from '../lib/calculations';
import { formatCompactCurrency, formatCurrency, formatMonthLabel, getCurrentMonthKey } from '../lib/format';
import type { Transaction, UserProfile } from '../types/finance';

export interface AnalyticsPageProps {
  transactions: Transaction[];
  profile: UserProfile;
}

const RANGE_TABS = [
  { value: '3', label: '3 months' },
  { value: '6', label: '6 months' },
  { value: '12', label: '12 months' },
] as const;

export function AnalyticsPage({ transactions, profile }: AnalyticsPageProps) {
  const [monthsRange, setMonthsRange] = useState<'3' | '6' | '12'>('6');
  const availableMonths = useMemo(() => getAvailableMonths(transactions), [transactions]);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());

  const effectiveMonth =
    selectedMonth === 'all' || availableMonths.includes(selectedMonth)
      ? selectedMonth
      : availableMonths[0] ?? 'all';

  const series = useMemo(
    () => buildCashflowSeries(transactions, Number(monthsRange)),
    [transactions, monthsRange],
  );

  const breakdown = useMemo(
    () => buildCategoryBreakdown(transactions, 'expense', effectiveMonth),
    [transactions, effectiveMonth],
  );

  const stats = useMemo(() => {
    const activeMonths = series.filter((m) => m.income > 0 || m.expenses > 0);
    const divisor = Math.max(1, activeMonths.length);
    const avgIncome = Math.round(
      activeMonths.reduce((s, m) => s + m.income, 0) / divisor,
    );
    const avgExpenses = Math.round(
      activeMonths.reduce((s, m) => s + m.expenses, 0) / divisor,
    );
    const avgSavingsRate = Math.round(
      activeMonths.reduce((s, m) => s + m.savingsRate, 0) / divisor,
    );
    const topCategory = breakdown[0] ?? null;
    return { avgIncome, avgExpenses, avgSavingsRate, topCategory };
  }, [series, breakdown]);

  const formatVal = (v: number) =>
    profile.compactNumbers
      ? formatCompactCurrency(v, profile.currency)
      : formatCurrency(v, profile.currency);

  const periodLabel =
    effectiveMonth === 'all' ? 'all recorded months' : formatMonthLabel(effectiveMonth);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Inspect spending categories, income vs expenses, and savings consistency."
        action={
          <SlidingTabs
            ariaLabel="Chart timeframe"
            options={RANGE_TABS}
            value={monthsRange}
            onChange={setMonthsRange}
          />
        }
      />

      {/* Analytical averages */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Avg. monthly income</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--status-income-text)]">
            {formatVal(stats.avgIncome)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Avg. monthly expenses</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--status-expense-text)]">
            {formatVal(stats.avgExpenses)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Avg. savings rate</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--status-savings-text)]">
            {stats.avgSavingsRate}%
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-[var(--text-muted)]">Top expense ({periodLabel})</p>
          <p className="mt-1.5 text-xl font-bold text-[var(--text-primary)] truncate">
            {stats.topCategory ? stats.topCategory.category : '—'}
          </p>
        </Card>
      </div>

      {/* Category breakdown + Month selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-end gap-2">
          <label
            htmlFor="analytics-month"
            className="text-xs font-medium text-[var(--text-muted)]"
          >
            Category period:
          </label>
          <select
            id="analytics-month"
            value={effectiveMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 rounded-lg bg-[var(--bg-surface)] px-3 text-base sm:text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-control)] cursor-pointer"
          >
            <option value="all">All time</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        <SpendingBreakdown
          items={breakdown}
          currency={profile.currency}
          periodLabel={periodLabel}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <IncomeVsExpensesChart data={series} currency={profile.currency} />
        <SavingsRateChart data={series} targetRate={profile.savingsTargetRate} />
      </div>
    </div>
  );
}
