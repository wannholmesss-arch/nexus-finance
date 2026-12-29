import { getCategoryColor } from '../constants/categories';
import type {
  CategoryBreakdownItem,
  DashboardMetrics,
  FinancialGoal,
  GoalProgress,
  MonthlyCashflowPoint,
  Transaction,
  TransactionFilter,
  TransactionType,
} from '../types/finance';
import { formatMonthLabel, getCurrentMonthKey, getMonthKey } from './format';

function getPreviousMonthKey(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function calcDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function calculateDashboardMetrics(
  transactions: readonly Transaction[],
  goals: readonly FinancialGoal[],
  monthlyBudget: number,
  targetMonthKey: string = getCurrentMonthKey(),
): DashboardMetrics {
  const prevMonthKey = getPreviousMonthKey(targetMonthKey);

  let totalIncomeAll = 0;
  let totalExpensesAll = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  let prevIncome = 0;
  let prevExpenses = 0;

  for (const tx of transactions) {
    const monthKey = getMonthKey(tx.occurredAt);
    if (tx.type === 'income') {
      totalIncomeAll += tx.amount;
      if (monthKey === targetMonthKey) monthlyIncome += tx.amount;
      else if (monthKey === prevMonthKey) prevIncome += tx.amount;
    } else {
      totalExpensesAll += tx.amount;
      if (monthKey === targetMonthKey) monthlyExpenses += tx.amount;
      else if (monthKey === prevMonthKey) prevExpenses += tx.amount;
    }
  }

  const totalBalance = totalIncomeAll - totalExpensesAll;
  const monthlyNet = monthlyIncome - monthlyExpenses;
  const totalSavings = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const savingsRate =
    monthlyIncome > 0
      ? Math.round((monthlyNet / monthlyIncome) * 100)
      : 0;
  const budgetUsedPct =
    monthlyBudget > 0
      ? Math.round((monthlyExpenses / monthlyBudget) * 100)
      : 0;

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    monthlyNet,
    totalSavings,
    savingsRate,
    incomeDeltaPct: calcDeltaPct(monthlyIncome, prevIncome),
    expenseDeltaPct: calcDeltaPct(monthlyExpenses, prevExpenses),
    budgetUsedPct,
  };
}

export function filterTransactions(
  transactions: readonly Transaction[],
  filter: TransactionFilter,
): Transaction[] {
  const query = filter.search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filter.type !== 'all' && tx.type !== filter.type) return false;
    if (filter.category !== 'all' && tx.category !== filter.category) return false;
    if (filter.month !== 'all' && getMonthKey(tx.occurredAt) !== filter.month) {
      return false;
    }
    if (query) {
      const haystack = `${tx.title} ${tx.category} ${tx.notes}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filter.sortBy) {
      case 'date-asc':
        return a.occurredAt.localeCompare(b.occurredAt) || a.createdAt.localeCompare(b.createdAt);
      case 'amount-desc':
        return b.amount - a.amount || b.occurredAt.localeCompare(a.occurredAt);
      case 'amount-asc':
        return a.amount - b.amount || b.occurredAt.localeCompare(a.occurredAt);
      case 'date-desc':
      default:
        return b.occurredAt.localeCompare(a.occurredAt) || b.createdAt.localeCompare(a.createdAt);
    }
  });
}

export function buildCashflowSeries(
  transactions: readonly Transaction[],
  monthsCount: number = 6,
  referenceDate: Date = new Date(),
): MonthlyCashflowPoint[] {
  const buckets = new Map<string, { income: number; expenses: number }>();
  const orderedKeys: string[] = [];

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    orderedKeys.push(key);
    buckets.set(key, { income: 0, expenses: 0 });
  }

  for (const tx of transactions) {
    const bucket = buckets.get(getMonthKey(tx.occurredAt));
    if (!bucket) continue;
    if (tx.type === 'income') bucket.income += tx.amount;
    else bucket.expenses += tx.amount;
  }

  return orderedKeys.map((monthKey) => {
    const { income, expenses } = buckets.get(monthKey)!;
    const net = income - expenses;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;
    return {
      monthKey,
      label: formatMonthLabel(monthKey, true),
      income,
      expenses,
      net,
      savingsRate,
    };
  });
}

export function buildCategoryBreakdown(
  transactions: readonly Transaction[],
  type: TransactionType = 'expense',
  monthKey: string = 'all',
): CategoryBreakdownItem[] {
  const totals = new Map<string, { amount: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    if (monthKey !== 'all' && getMonthKey(tx.occurredAt) !== monthKey) continue;
    grandTotal += tx.amount;
    const existing = totals.get(tx.category) ?? { amount: 0, count: 0 };
    existing.amount += tx.amount;
    existing.count += 1;
    totals.set(tx.category, existing);
  }

  if (grandTotal === 0) return [];

  return [...totals.entries()]
    .map(([category, { amount, count }]) => ({
      category,
      amount,
      percentage: Math.round((amount / grandTotal) * 1000) / 10,
      color: getCategoryColor(category),
      count,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateGoalProgress(
  goal: FinancialGoal,
  referenceDate: Date = new Date(),
): GoalProgress {
  const rawPct =
    goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const percentage = Math.min(100, Math.max(0, Math.round(rawPct)));
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isCompleted = goal.currentAmount >= goal.targetAmount;

  const [year, month, day] = goal.deadline.split('-').map(Number);
  const deadlineMidnight = new Date(year, month - 1, day);
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const msPerDay = 86_400_000;
  const daysLeft = Math.round(
    (deadlineMidnight.getTime() - todayMidnight.getTime()) / msPerDay,
  );

  const isOverdue = !isCompleted && daysLeft < 0;
  const isNearDeadline = !isCompleted && daysLeft >= 0 && daysLeft <= 30;
  const monthsRemaining = Math.max(1, Math.ceil(daysLeft / 30));
  const suggestedMonthlyContribution = isCompleted
    ? 0
    : Math.ceil(remainingAmount / monthsRemaining);

  return {
    percentage,
    remainingAmount,
    daysLeft,
    isCompleted,
    isOverdue,
    isNearDeadline,
    suggestedMonthlyContribution,
  };
}

export function getAvailableMonths(transactions: readonly Transaction[]): string[] {
  const set = new Set<string>();
  for (const tx of transactions) {
    set.add(getMonthKey(tx.occurredAt));
  }
  return [...set].sort((a, b) => b.localeCompare(a));
}
