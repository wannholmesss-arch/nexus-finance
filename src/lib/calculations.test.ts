import { describe, expect, it } from 'vitest';
import type { FinancialGoal, Transaction } from '../types/finance';
import {
  buildCashflowSeries,
  buildCategoryBreakdown,
  calculateDashboardMetrics,
  calculateGoalProgress,
  filterTransactions,
} from './calculations';

const sampleTx = (
  id: string,
  type: 'income' | 'expense',
  amount: number,
  category: string,
  title: string,
  occurredAt: string,
  notes = '',
): Transaction => ({
  id,
  type,
  amount,
  category,
  title,
  notes,
  occurredAt,
  createdAt: `${occurredAt}T08:00:00.000Z`,
  updatedAt: `${occurredAt}T08:00:00.000Z`,
});

const SAMPLE_TRANSACTIONS: Transaction[] = [
  sampleTx('1', 'income', 20000000, 'Salary', 'Monthly salary', '2026-12-01', 'Payroll'),
  sampleTx('2', 'expense', 4000000, 'Housing', 'Apartment rent', '2026-12-02', 'South Jakarta'),
  sampleTx('3', 'expense', 1000000, 'Groceries', 'Supermarket', '2026-12-05', 'Fresh produce'),
  sampleTx('4', 'income', 10000000, 'Salary', 'Monthly salary', '2026-11-01', 'Payroll'),
  sampleTx('5', 'expense', 5000000, 'Housing', 'Apartment rent', '2026-11-02', ''),
];

const SAMPLE_GOALS: FinancialGoal[] = [
  {
    id: 'g1',
    name: 'Emergency Fund',
    targetAmount: 60000000,
    currentAmount: 30000000,
    deadline: '2027-06-20',
    category: 'Emergency',
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'g2',
    name: 'Vacation',
    targetAmount: 10000000,
    currentAmount: 12000000,
    deadline: '2026-12-10',
    category: 'Travel',
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

describe('calculations.ts', () => {
  describe('Seam 3: calculateDashboardMetrics', () => {
    it('computes total balance, monthly income, monthly expenses, total savings, savings rate, and MoM deltas', () => {
      const metrics = calculateDashboardMetrics(
        SAMPLE_TRANSACTIONS,
        SAMPLE_GOALS,
        10000000, // monthly budget
        '2026-12',
      );

      // Total balance across all history: (20M + 10M) - (4M + 1M + 5M) = 20M
      expect(metrics.totalBalance).toBe(20000000);
      // December income = 20M, December expenses = 5M, Net = 15M
      expect(metrics.monthlyIncome).toBe(20000000);
      expect(metrics.monthlyExpenses).toBe(5000000);
      expect(metrics.monthlyNet).toBe(15000000);
      // Total savings = 30M + 12M = 42M
      expect(metrics.totalSavings).toBe(42000000);
      // Savings rate = (20M - 5M) / 20M * 100 = 75%
      expect(metrics.savingsRate).toBe(75);
      // Income delta vs Nov (10M -> 20M) = +100%
      expect(metrics.incomeDeltaPct).toBe(100);
      // Expense delta vs Nov (5M -> 5M) = 0%
      expect(metrics.expenseDeltaPct).toBe(0);
      // Budget used = 5M / 10M * 100 = 50%
      expect(metrics.budgetUsedPct).toBe(50);
    });

    it('handles zero monthly income and zero previous month without NaN or Infinity', () => {
      const metrics = calculateDashboardMetrics([], [], 0, '2026-12');
      expect(metrics.totalBalance).toBe(0);
      expect(metrics.savingsRate).toBe(0);
      expect(metrics.incomeDeltaPct).toBeNull();
      expect(metrics.expenseDeltaPct).toBeNull();
      expect(metrics.budgetUsedPct).toBe(0);
    });
  });

  describe('Seam 4: filterTransactions', () => {
    it('filters by search query across title, category, and notes case-insensitively', () => {
      const byTitle = filterTransactions(SAMPLE_TRANSACTIONS, {
        search: 'supermarket',
        type: 'all',
        category: 'all',
        month: 'all',
        sortBy: 'date-desc',
      });
      expect(byTitle.map((t) => t.id)).toEqual(['3']);

      const byNotes = filterTransactions(SAMPLE_TRANSACTIONS, {
        search: 'south jakarta',
        type: 'all',
        category: 'all',
        month: 'all',
        sortBy: 'date-desc',
      });
      expect(byNotes.map((t) => t.id)).toEqual(['2']);
    });

    it('combines type, category, and month filters and sorts by amount', () => {
      const filtered = filterTransactions(SAMPLE_TRANSACTIONS, {
        search: '',
        type: 'expense',
        category: 'all',
        month: '2026-12',
        sortBy: 'amount-asc',
      });
      expect(filtered.map((t) => t.id)).toEqual(['3', '2']);
    });
  });

  describe('Seam 5: Analytics (cashflow series & category breakdown)', () => {
    it('builds chronological monthly cashflow series with zero-filled empty months', () => {
      const series = buildCashflowSeries(
        SAMPLE_TRANSACTIONS,
        3,
        new Date(2026, 11, 20), // Dec 2026
      );
      expect(series).toHaveLength(3);
      expect(series.map((p) => p.monthKey)).toEqual(['2026-10', '2026-11', '2026-12']);
      expect(series[0]).toMatchObject({ income: 0, expenses: 0, net: 0, savingsRate: 0 });
      expect(series[1]).toMatchObject({ income: 10000000, expenses: 5000000, net: 5000000, savingsRate: 50 });
      expect(series[2]).toMatchObject({ income: 20000000, expenses: 5000000, net: 15000000, savingsRate: 75 });
    });

    it('computes category expense breakdown sorted descending with accurate percentages', () => {
      const breakdown = buildCategoryBreakdown(SAMPLE_TRANSACTIONS, 'expense', '2026-12');
      expect(breakdown).toHaveLength(2);
      expect(breakdown[0]).toMatchObject({ category: 'Housing', amount: 4000000, percentage: 80, count: 1 });
      expect(breakdown[1]).toMatchObject({ category: 'Groceries', amount: 1000000, percentage: 20, count: 1 });
    });
  });

  describe('Seam 6: calculateGoalProgress', () => {
    it('calculates progress percentage, remaining amount, days left, and suggested monthly savings', () => {
      const progress = calculateGoalProgress(SAMPLE_GOALS[0], new Date(2026, 11, 20));
      expect(progress.percentage).toBe(50);
      expect(progress.remainingAmount).toBe(30000000);
      expect(progress.isCompleted).toBe(false);
      expect(progress.isOverdue).toBe(false);
      expect(progress.daysLeft).toBeGreaterThan(170);
      expect(progress.suggestedMonthlyContribution).toBeGreaterThan(0);
    });

    it('clamps overfunded goals to 100% with 0 remaining and flags overdue uncompleted goals', () => {
      const completed = calculateGoalProgress(SAMPLE_GOALS[1], new Date(2026, 11, 20));
      expect(completed.percentage).toBe(100);
      expect(completed.remainingAmount).toBe(0);
      expect(completed.isCompleted).toBe(true);
      expect(completed.isOverdue).toBe(false);

      const overdueGoal: FinancialGoal = {
        ...SAMPLE_GOALS[0],
        currentAmount: 10000000,
        deadline: '2026-12-01',
      };
      const overdue = calculateGoalProgress(overdueGoal, new Date(2026, 11, 20));
      expect(overdue.isOverdue).toBe(true);
      expect(overdue.isCompleted).toBe(false);
      expect(overdue.daysLeft).toBeLessThan(0);
    });
  });
});
