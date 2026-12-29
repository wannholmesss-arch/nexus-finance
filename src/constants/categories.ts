import type {
  CurrencyCode,
  ExpenseCategory,
  GoalCategory,
  IncomeCategory,
  TransactionType,
} from '../types/finance';

export const INCOME_CATEGORIES: readonly IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Bonus',
  'Business',
  'Other Income',
] as const;

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Housing',
  'Groceries',
  'Dining',
  'Transport',
  'Utilities',
  'Healthcare',
  'Entertainment',
  'Shopping',
  'Subscriptions',
  'Education',
  'Other Expense',
] as const;

export const GOAL_CATEGORIES: readonly GoalCategory[] = [
  'Emergency',
  'Travel',
  'Tech',
  'Home',
  'Education',
  'Investment',
  'Other',
] as const;

export const ALL_CATEGORIES: readonly string[] = [
  ...INCOME_CATEGORIES,
  ...EXPENSE_CATEGORIES,
];

export function getCategoriesForType(type: TransactionType): readonly string[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/**
 * Distinct, accessible chart colors chosen to read cleanly on dark surfaces.
 * Each category keeps one stable color across charts, legends, and badges.
 */
export const CATEGORY_COLORS: Record<string, string> = {
  // Income
  Salary: '#34d399',
  Freelance: '#2dd4bf',
  Investments: '#38bdf8',
  Bonus: '#a78bfa',
  Business: '#60a5fa',
  'Other Income': '#94a3b8',

  // Expenses
  Housing: '#818cf8',
  Groceries: '#34d399',
  Dining: '#fb923c',
  Transport: '#38bdf8',
  Utilities: '#facc15',
  Healthcare: '#f87171',
  Entertainment: '#c084fc',
  Shopping: '#f472b6',
  Subscriptions: '#2dd4bf',
  Education: '#60a5fa',
  'Other Expense': '#94a3b8',
};

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? '#94a3b8';
}

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  locale: string;
  symbol: string;
  /** Exchange divisor relative to IDR? No — display switches format directly. */
  fractionDigits: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  IDR: {
    code: 'IDR',
    label: 'Indonesian Rupiah (IDR)',
    locale: 'id-ID',
    symbol: 'Rp',
    fractionDigits: 0,
  },
  USD: {
    code: 'USD',
    label: 'US Dollar (USD)',
    locale: 'en-US',
    symbol: '$',
    fractionDigits: 2,
  },
  SGD: {
    code: 'SGD',
    label: 'Singapore Dollar (SGD)',
    locale: 'en-SG',
    symbol: 'S$',
    fractionDigits: 2,
  },
};
