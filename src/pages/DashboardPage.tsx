import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Wallet,
  AlertTriangle,
} from 'lucide-react';
import { CashflowChart } from '../components/dashboard/CashflowChart';
import { KpiCard } from '../components/dashboard/KpiCard';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  buildCashflowSeries,
  calculateDashboardMetrics,
  calculateGoalProgress,
} from '../lib/calculations';
import { formatCompactCurrency, formatCurrency, formatMonthLabel, getCurrentMonthKey } from '../lib/format';
import type { FinancialGoal, PageId, Transaction, UserProfile } from '../types/finance';

export interface DashboardPageProps {
  transactions: Transaction[];
  goals: FinancialGoal[];
  profile: UserProfile;
  onNavigate: (page: PageId) => void;
  onOpenAddTransaction: () => void;
}

export function DashboardPage({
  transactions,
  goals,
  profile,
  onNavigate,
  onOpenAddTransaction,
}: DashboardPageProps) {
  const currentMonth = getCurrentMonthKey();
  const metrics = calculateDashboardMetrics(
    transactions,
    goals,
    profile.monthlyBudget,
    currentMonth,
  );
  const cashflow = buildCashflowSeries(transactions, 6);
  const topGoals = goals.slice(0, 3);
  const budgetAlert =
    profile.showBudgetAlerts &&
    profile.monthlyBudget > 0 &&
    metrics.budgetUsedPct >= 85;

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Financial overview"
        subtitle={`Summary for ${formatMonthLabel(currentMonth)} · Currency: ${profile.currency}`}
        action={
          <Button variant="primary" onClick={onOpenAddTransaction}>
            <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={2} />
            Add transaction
          </Button>
        }
      />

      {budgetAlert && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--status-warning-soft)] px-4 py-3 text-sm text-[var(--status-warning-text)] border border-[var(--status-warning-solid)]/30"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="num">
              Monthly expenses have reached {metrics.budgetUsedPct}% of your{' '}
              {formatCurrency(profile.monthlyBudget, profile.currency)} budget.
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('settings')}
            className="text-[var(--status-warning-text)] hover:bg-[var(--status-warning-solid)]/15"
          >
            Adjust budget
          </Button>
        </div>
      )}

      {/* 4 Core KPI Cards */}
      <section aria-label="Key financial metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total balance"
          amount={metrics.totalBalance}
          currency={profile.currency}
          compact={profile.compactNumbers}
          icon={<Wallet className="h-4 w-4" strokeWidth={1.75} />}
          tone="accent"
          helperText={`Net this month: ${formatCompactCurrency(metrics.monthlyNet, profile.currency)}`}
        />
        <KpiCard
          label="Monthly income"
          amount={metrics.monthlyIncome}
          currency={profile.currency}
          compact={profile.compactNumbers}
          icon={<ArrowDownLeft className="h-4 w-4" strokeWidth={1.75} />}
          tone="income"
          deltaPct={metrics.incomeDeltaPct}
          helperText={metrics.incomeDeltaPct !== null ? 'vs last month' : formatMonthLabel(currentMonth)}
        />
        <KpiCard
          label="Monthly expenses"
          amount={metrics.monthlyExpenses}
          currency={profile.currency}
          compact={profile.compactNumbers}
          icon={<ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />}
          tone="expense"
          deltaPct={metrics.expenseDeltaPct}
          invertDeltaColor
          helperText={
            profile.monthlyBudget > 0
              ? `${metrics.budgetUsedPct}% of budget`
              : 'vs last month'
          }
        />
        <KpiCard
          label="Total savings"
          amount={metrics.totalSavings}
          currency={profile.currency}
          compact={profile.compactNumbers}
          icon={<PiggyBank className="h-4 w-4" strokeWidth={1.75} />}
          tone="savings"
          helperText={`Savings rate: ${metrics.savingsRate}%`}
        />
      </section>

      {/* Cashflow Chart + Goals Snapshot */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <CashflowChart data={cashflow} currency={profile.currency} />

        <Card className="flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="heading-section text-[var(--text-primary)]">Savings goals</h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                {goals.length} active {goals.length === 1 ? 'goal' : 'goals'}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('goals')}>
              Manage
            </Button>
          </div>

          {topGoals.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No savings goals yet. Create one in the Goals tab.
            </p>
          ) : (
            <ul className="space-y-4">
              {topGoals.map((goal) => {
                const progress = calculateGoalProgress(goal);
                return (
                  <li key={goal.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {goal.name}
                      </span>
                      <span className="num shrink-0 text-xs font-semibold text-[var(--status-savings-text)]">
                        {progress.percentage}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${goal.name} progress`}
                      aria-valuenow={progress.percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                    >
                      <div
                        className={`h-full rounded-full ${
                          progress.isCompleted
                            ? 'bg-[var(--status-income-solid)]'
                            : 'bg-[var(--status-savings-solid)]'
                        }`}
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                    <div className="num flex justify-between text-xs text-[var(--text-muted)]">
                      <span>{formatCompactCurrency(goal.currentAmount, profile.currency)}</span>
                      <span>Target {formatCompactCurrency(goal.targetAmount, profile.currency)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate('analytics')}
            className="w-full"
          >
            Explore spending analytics
          </Button>
        </Card>
      </div>

      {/* Recent Activity */}
      <RecentActivity
        transactions={transactions}
        currency={profile.currency}
        onViewAll={() => onNavigate('transactions')}
        onAddTransaction={onOpenAddTransaction}
      />
    </div>
  );
}
