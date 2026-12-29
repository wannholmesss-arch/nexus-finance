/**
 * Core domain types for Nexus Finance.
 *
 * Keeping all domain types in one module creates a single source of truth
 * shared by UI components, validation logic, calculations, and database adapters.
 * Every monetary amount is stored as a whole-number integer (e.g. IDR 1500000)
 * to avoid floating-point rounding bugs.
 */

export type TransactionType = 'income' | 'expense';

export type CurrencyCode = 'IDR' | 'USD' | 'SGD';

export type PageId =
  | 'dashboard'
  | 'transactions'
  | 'goals'
  | 'analytics'
  | 'settings';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Bonus'
  | 'Business'
  | 'Other Income';

export type ExpenseCategory =
  | 'Housing'
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Utilities'
  | 'Healthcare'
  | 'Entertainment'
  | 'Shopping'
  | 'Subscriptions'
  | 'Education'
  | 'Other Expense';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type GoalCategory =
  | 'Emergency'
  | 'Travel'
  | 'Tech'
  | 'Home'
  | 'Education'
  | 'Investment'
  | 'Other';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // positive whole integer
  category: string;
  title: string;
  notes: string;
  occurredAt: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  title: string;
  notes: string;
  occurredAt: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number; // positive whole integer
  currentAmount: number; // non-negative whole integer
  deadline: string; // YYYY-MM-DD
  category: GoalCategory;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoalInput {
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: GoalCategory;
  notes: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  currency: CurrencyCode;
  monthlyBudget: number;
  savingsTargetRate: number; // 0–100 integer percentage
  compactNumbers: boolean;
  showBudgetAlerts: boolean;
  updatedAt: string;
}

export type ProfileInput = Omit<UserProfile, 'updatedAt'>;

export interface TransactionFilter {
  search: string;
  type: 'all' | TransactionType;
  category: string; // 'all' or category name
  month: string; // 'all' or 'YYYY-MM'
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}

export interface DashboardMetrics {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlyNet: number;
  totalSavings: number; // Sum of goal currentAmount values
  savingsRate: number; // Percentage (-100 to 100 or 0 if no income)
  incomeDeltaPct: number | null; // vs previous month
  expenseDeltaPct: number | null; // vs previous month
  budgetUsedPct: number; // monthlyExpenses / monthlyBudget * 100
}

export interface MonthlyCashflowPoint {
  monthKey: string; // 'YYYY-MM'
  label: string; // 'Dec', 'Nov', etc.
  income: number;
  expenses: number;
  net: number;
  savingsRate: number; // percentage
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  count: number;
}

export interface GoalProgress {
  percentage: number; // clamped 0–100
  remainingAmount: number;
  daysLeft: number; // negative when overdue
  isCompleted: boolean;
  isOverdue: boolean;
  isNearDeadline: boolean; // <= 30 days and not completed
  suggestedMonthlyContribution: number;
}

export type ValidationErrors<T extends string = string> = Partial<Record<T, string>>;

export interface WorkspaceSnapshot {
  transactions: Transaction[];
  goals: FinancialGoal[];
  profile: UserProfile;
}

export type StorageMode = 'local' | 'supabase';
