import { supabase } from '../lib/supabase';
import type {
  CurrencyCode,
  FinancialGoal,
  GoalCategory,
  GoalInput,
  ProfileInput,
  Transaction,
  TransactionInput,
  TransactionType,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/finance';
import type { FinanceRepository } from './repository';

/**
 * Supabase PostgreSQL Adapter
 *
 * Translates between camelCase TypeScript domain models and snake_case
 * PostgreSQL columns defined in `supabase/schema.sql`.
 * Every query is automatically scoped by PostgreSQL Row Level Security (RLS).
 */

interface DbTransactionRow {
  id: string;
  type: TransactionType;
  amount: number | string;
  category: string;
  title: string;
  notes: string;
  occurred_at: string;
  created_at: string;
  updated_at: string;
}

interface DbGoalRow {
  id: string;
  name: string;
  target_amount: number | string;
  current_amount: number | string;
  deadline: string;
  category: GoalCategory;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface DbProfileRow {
  full_name: string;
  email: string;
  currency: CurrencyCode;
  monthly_budget: number | string;
  savings_target_rate: number;
  compact_numbers: boolean;
  show_budget_alerts: boolean;
  updated_at: string;
}

function mapTransaction(row: DbTransactionRow): Transaction {
  return {
    id: row.id,
    type: row.type,
    amount: Number(row.amount),
    category: row.category,
    title: row.title,
    notes: row.notes ?? '',
    occurredAt: row.occurred_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapGoal(row: DbGoalRow): FinancialGoal {
  return {
    id: row.id,
    name: row.name,
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount),
    deadline: row.deadline,
    category: row.category,
    notes: row.notes ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProfile(row: DbProfileRow): UserProfile {
  return {
    fullName: row.full_name,
    email: row.email,
    currency: row.currency,
    monthlyBudget: Number(row.monthly_budget),
    savingsTargetRate: row.savings_target_rate,
    compactNumbers: row.compact_numbers,
    showBudgetAlerts: row.show_budget_alerts,
    updatedAt: row.updated_at,
  };
}

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
  }
  return supabase;
}

export const supabaseAdapter: FinanceRepository = {
  mode: 'supabase',

  async loadWorkspace(): Promise<WorkspaceSnapshot> {
    const client = requireClient();
    const [txRes, goalRes, profileRes] = await Promise.all([
      client
        .from('transactions')
        .select('*')
        .order('occurred_at', { ascending: false })
        .order('created_at', { ascending: false }),
      client.from('goals').select('*').order('deadline', { ascending: true }),
      client.from('profiles').select('*').maybeSingle(),
    ]);

    if (txRes.error) throw new Error(txRes.error.message);
    if (goalRes.error) throw new Error(goalRes.error.message);
    if (profileRes.error) throw new Error(profileRes.error.message);

    const fallbackProfile: UserProfile = {
      fullName: 'Nexus User',
      email: '',
      currency: 'IDR',
      monthlyBudget: 12000000,
      savingsTargetRate: 30,
      compactNumbers: false,
      showBudgetAlerts: true,
      updatedAt: new Date().toISOString(),
    };

    return {
      transactions: (txRes.data as DbTransactionRow[]).map(mapTransaction),
      goals: (goalRes.data as DbGoalRow[]).map(mapGoal),
      profile: profileRes.data
        ? mapProfile(profileRes.data as DbProfileRow)
        : fallbackProfile,
    };
  },

  async createTransaction(input: TransactionInput): Promise<Transaction> {
    const client = requireClient();
    const { data, error } = await client
      .from('transactions')
      .insert({
        type: input.type,
        amount: Math.round(input.amount),
        category: input.category.trim(),
        title: input.title.trim(),
        notes: input.notes.trim(),
        occurred_at: input.occurredAt,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapTransaction(data as DbTransactionRow);
  },

  async updateTransaction(id: string, input: TransactionInput): Promise<Transaction> {
    const client = requireClient();
    const { data, error } = await client
      .from('transactions')
      .update({
        type: input.type,
        amount: Math.round(input.amount),
        category: input.category.trim(),
        title: input.title.trim(),
        notes: input.notes.trim(),
        occurred_at: input.occurredAt,
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapTransaction(data as DbTransactionRow);
  },

  async deleteTransaction(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('transactions').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async restoreTransaction(transaction: Transaction): Promise<Transaction> {
    const client = requireClient();
    const { data, error } = await client
      .from('transactions')
      .upsert({
        id: transaction.id,
        type: transaction.type,
        amount: Math.round(transaction.amount),
        category: transaction.category,
        title: transaction.title,
        notes: transaction.notes,
        occurred_at: transaction.occurredAt,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapTransaction(data as DbTransactionRow);
  },

  async clearAllTransactions(): Promise<number> {
    const client = requireClient();
    const { data: sessionData, error: authError } = await client.auth.getUser();
    if (authError) throw new Error(authError.message);
    const userId = sessionData.user?.id;
    if (!userId) {
      throw new Error('You must be signed in to reset transaction history.');
    }
    const { data, error } = await client
      .from('transactions')
      .delete()
      .eq('user_id', userId)
      .select('id');
    if (error) throw new Error(error.message);
    return data?.length ?? 0;
  },

  async createGoal(input: GoalInput): Promise<FinancialGoal> {
    const client = requireClient();
    const { data, error } = await client
      .from('goals')
      .insert({
        name: input.name.trim(),
        target_amount: Math.round(input.targetAmount),
        current_amount: Math.max(0, Math.round(input.currentAmount)),
        deadline: input.deadline,
        category: input.category,
        notes: input.notes.trim(),
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapGoal(data as DbGoalRow);
  },

  async updateGoal(id: string, input: GoalInput): Promise<FinancialGoal> {
    const client = requireClient();
    const { data, error } = await client
      .from('goals')
      .update({
        name: input.name.trim(),
        target_amount: Math.round(input.targetAmount),
        current_amount: Math.max(0, Math.round(input.currentAmount)),
        deadline: input.deadline,
        category: input.category,
        notes: input.notes.trim(),
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapGoal(data as DbGoalRow);
  },

  async adjustGoalAmount(id: string, delta: number): Promise<FinancialGoal> {
    const client = requireClient();
    const { data: current, error: fetchError } = await client
      .from('goals')
      .select('current_amount')
      .eq('id', id)
      .single();
    if (fetchError) throw new Error(fetchError.message);

    const nextAmount = Math.min(
      999_999_999_999_999,
      Math.max(0, Math.round(Number(current.current_amount) + delta)),
    );
    const { data, error } = await client
      .from('goals')
      .update({ current_amount: nextAmount })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapGoal(data as DbGoalRow);
  },

  async deleteGoal(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('goals').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async updateProfile(input: ProfileInput): Promise<UserProfile> {
    const client = requireClient();
    const { data: sessionData } = await client.auth.getUser();
    const userId = sessionData.user?.id;
    if (!userId) {
      throw new Error('You must be signed in to update your profile.');
    }
    const { data, error } = await client
      .from('profiles')
      .update({
        full_name: input.fullName.trim(),
        email: input.email.trim(),
        currency: input.currency,
        monthly_budget: Math.max(0, Math.round(input.monthlyBudget)),
        savings_target_rate: Math.min(100, Math.max(0, Math.round(input.savingsTargetRate))),
        compact_numbers: input.compactNumbers,
        show_budget_alerts: input.showBudgetAlerts,
      })
      .eq('id', userId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapProfile(data as DbProfileRow);
  },

  async resetWorkspace(): Promise<WorkspaceSnapshot> {
    throw new Error('Resetting sample data is only available in Local Workspace Mode.');
  },
};
