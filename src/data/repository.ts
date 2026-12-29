import type {
  FinancialGoal,
  GoalInput,
  ProfileInput,
  StorageMode,
  Transaction,
  TransactionInput,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/finance';

/**
 * Repository Pattern (Adapter Interface)
 *
 * The UI and hooks only talk to this `FinanceRepository` interface.
 * Today we plug in `localAdapter` (persists to localStorage).
 * Later, setting VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY switches
 * seamlessly to `supabaseAdapter` with zero UI rewrites.
 */
export interface FinanceRepository {
  readonly mode: StorageMode;

  loadWorkspace(): Promise<WorkspaceSnapshot>;

  createTransaction(input: TransactionInput): Promise<Transaction>;
  updateTransaction(id: string, input: TransactionInput): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  restoreTransaction(transaction: Transaction): Promise<Transaction>;
  clearAllTransactions(): Promise<number>;

  createGoal(input: GoalInput): Promise<FinancialGoal>;
  updateGoal(id: string, input: GoalInput): Promise<FinancialGoal>;
  adjustGoalAmount(id: string, delta: number): Promise<FinancialGoal>;
  deleteGoal(id: string): Promise<void>;

  updateProfile(input: ProfileInput): Promise<UserProfile>;

  resetWorkspace(): Promise<WorkspaceSnapshot>;
}
