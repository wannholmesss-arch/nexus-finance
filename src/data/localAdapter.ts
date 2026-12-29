import type {
  FinancialGoal,
  GoalInput,
  ProfileInput,
  Transaction,
  TransactionInput,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/finance';
import type { FinanceRepository } from './repository';
import { createSeedWorkspace } from './seedData';

const STORAGE_KEY = 'nexus-finance:workspace:v1';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sortTransactionsDesc(list: Transaction[]): Transaction[] {
  return [...list].sort(
    (a, b) =>
      b.occurredAt.localeCompare(a.occurredAt) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

function readSnapshot(): WorkspaceSnapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedWorkspace();
      const sortedSeed = { ...seed, transactions: sortTransactionsDesc(seed.transactions) };
      writeSnapshot(sortedSeed);
      return sortedSeed;
    }
    const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals) || !parsed.profile) {
      const seed = createSeedWorkspace();
      const sortedSeed = { ...seed, transactions: sortTransactionsDesc(seed.transactions) };
      writeSnapshot(sortedSeed);
      return sortedSeed;
    }
    return {
      transactions: sortTransactionsDesc(parsed.transactions),
      goals: parsed.goals,
      profile: parsed.profile,
    };
  } catch {
    return createSeedWorkspace();
  }
}

function writeSnapshot(snapshot: WorkspaceSnapshot): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Gracefully fail if storage quota is exceeded or blocked
  }
}

/**
 * Local Workspace Adapter (`localStorage`)
 *
 * Implements the exact same `FinanceRepository` contract as `supabaseAdapter`,
 * giving users full real CRUD persistence in their browser with zero setup.
 */
export const localAdapter: FinanceRepository = {
  mode: 'local',

  async loadWorkspace(): Promise<WorkspaceSnapshot> {
    return readSnapshot();
  },

  async createTransaction(input: TransactionInput): Promise<Transaction> {
    const snapshot = readSnapshot();
    const now = new Date().toISOString();
    const created: Transaction = {
      id: generateId('tx'),
      type: input.type,
      amount: Math.round(input.amount),
      category: input.category.trim(),
      title: input.title.trim(),
      notes: input.notes.trim(),
      occurredAt: input.occurredAt,
      createdAt: now,
      updatedAt: now,
    };
    writeSnapshot({
      ...snapshot,
      transactions: [created, ...snapshot.transactions],
    });
    return created;
  },

  async updateTransaction(id: string, input: TransactionInput): Promise<Transaction> {
    const snapshot = readSnapshot();
    const index = snapshot.transactions.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error('Transaction not found. It may have already been deleted.');
    }
    const updated: Transaction = {
      ...snapshot.transactions[index],
      type: input.type,
      amount: Math.round(input.amount),
      category: input.category.trim(),
      title: input.title.trim(),
      notes: input.notes.trim(),
      occurredAt: input.occurredAt,
      updatedAt: new Date().toISOString(),
    };
    const next = [...snapshot.transactions];
    next[index] = updated;
    writeSnapshot({ ...snapshot, transactions: next });
    return updated;
  },

  async deleteTransaction(id: string): Promise<void> {
    const snapshot = readSnapshot();
    writeSnapshot({
      ...snapshot,
      transactions: snapshot.transactions.filter((t) => t.id !== id),
    });
  },

  async restoreTransaction(transaction: Transaction): Promise<Transaction> {
    const snapshot = readSnapshot();
    const exists = snapshot.transactions.some((t) => t.id === transaction.id);
    if (exists) return transaction;
    writeSnapshot({
      ...snapshot,
      transactions: [transaction, ...snapshot.transactions],
    });
    return transaction;
  },

  async clearAllTransactions(): Promise<number> {
    const snapshot = readSnapshot();
    const deletedCount = snapshot.transactions.length;
    if (deletedCount === 0) return 0;
    writeSnapshot({
      ...snapshot,
      transactions: [],
    });
    return deletedCount;
  },

  async createGoal(input: GoalInput): Promise<FinancialGoal> {
    const snapshot = readSnapshot();
    const now = new Date().toISOString();
    const created: FinancialGoal = {
      id: generateId('goal'),
      name: input.name.trim(),
      targetAmount: Math.round(input.targetAmount),
      currentAmount: Math.max(0, Math.round(input.currentAmount)),
      deadline: input.deadline,
      category: input.category,
      notes: input.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };
    writeSnapshot({
      ...snapshot,
      goals: [...snapshot.goals, created],
    });
    return created;
  },

  async updateGoal(id: string, input: GoalInput): Promise<FinancialGoal> {
    const snapshot = readSnapshot();
    const index = snapshot.goals.findIndex((g) => g.id === id);
    if (index === -1) {
      throw new Error('Goal not found. It may have already been deleted.');
    }
    const updated: FinancialGoal = {
      ...snapshot.goals[index],
      name: input.name.trim(),
      targetAmount: Math.round(input.targetAmount),
      currentAmount: Math.max(0, Math.round(input.currentAmount)),
      deadline: input.deadline,
      category: input.category,
      notes: input.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    const next = [...snapshot.goals];
    next[index] = updated;
    writeSnapshot({ ...snapshot, goals: next });
    return updated;
  },

  async adjustGoalAmount(id: string, delta: number): Promise<FinancialGoal> {
    const snapshot = readSnapshot();
    const index = snapshot.goals.findIndex((g) => g.id === id);
    if (index === -1) {
      throw new Error('Goal not found. It may have already been deleted.');
    }
    const existing = snapshot.goals[index];
    const nextAmount = Math.max(0, Math.round(existing.currentAmount + delta));
    const updated: FinancialGoal = {
      ...existing,
      currentAmount: nextAmount,
      updatedAt: new Date().toISOString(),
    };
    const next = [...snapshot.goals];
    next[index] = updated;
    writeSnapshot({ ...snapshot, goals: next });
    return updated;
  },

  async deleteGoal(id: string): Promise<void> {
    const snapshot = readSnapshot();
    writeSnapshot({
      ...snapshot,
      goals: snapshot.goals.filter((g) => g.id !== id),
    });
  },

  async updateProfile(input: ProfileInput): Promise<UserProfile> {
    const snapshot = readSnapshot();
    const updated: UserProfile = {
      ...input,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      monthlyBudget: Math.max(0, Math.round(input.monthlyBudget)),
      savingsTargetRate: Math.min(100, Math.max(0, Math.round(input.savingsTargetRate))),
      updatedAt: new Date().toISOString(),
    };
    writeSnapshot({ ...snapshot, profile: updated });
    return updated;
  },

  async resetWorkspace(): Promise<WorkspaceSnapshot> {
    const seed = createSeedWorkspace();
    const sortedSeed = {
      ...seed,
      transactions: sortTransactionsDesc(seed.transactions),
    };
    writeSnapshot(sortedSeed);
    return sortedSeed;
  },
};
