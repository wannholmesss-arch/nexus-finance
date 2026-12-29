import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { localAdapter } from '../data/localAdapter';
import { supabaseAdapter } from '../data/supabaseAdapter';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ToastState } from '../components/ui/Toast';
import type {
  FinancialGoal,
  GoalInput,
  ProfileInput,
  Transaction,
  TransactionInput,
  UserProfile,
} from '../types/finance';

const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Nexus User',
  email: '',
  currency: 'IDR',
  monthlyBudget: 12000000,
  savingsTargetRate: 30,
  compactNumbers: false,
  showBudgetAlerts: true,
  updatedAt: new Date().toISOString(),
};

export function useFinanceStore(enabled: boolean = true) {
  const repository = useMemo(
    () => (isSupabaseConfigured ? supabaseAdapter : localAdapter),
    [],
  );

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (
      message: string,
      tone: ToastState['tone'] = 'success',
      undo?: { label?: string; onUndo: () => void },
    ) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      const nextId = ++toastIdRef.current;
      setToast({
        id: nextId,
        message,
        tone,
        undoLabel: undo?.label,
        onUndo: undo?.onUndo,
      });

      // Plain informational/success toasts auto-close; error or action toasts stay until dismissed.
      if (!undo && tone !== 'error') {
        toastTimerRef.current = window.setTimeout(() => {
          setToast(null);
          toastTimerRef.current = null;
        }, 3800);
      }
    },
    [],
  );

  const loadWorkspace = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const snapshot = await repository.loadWorkspace();
      setTransactions(snapshot.transactions);
      setGoals(snapshot.goals);
      setProfile(snapshot.profile);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load workspace data. Check your connection and try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [enabled, repository]);

  useEffect(() => {
    void loadWorkspace();
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadWorkspace]);

  const runMutation = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T> => {
      try {
        return await action();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to save changes. Please try again.';
        showToast(message, 'error');
        throw err;
      }
    },
    [showToast],
  );

  const addTransaction = useCallback(
    async (input: TransactionInput) =>
      runMutation(async () => {
        const created = await repository.createTransaction(input);
        setTransactions((prev) =>
          [created, ...prev].sort(
            (a, b) =>
              b.occurredAt.localeCompare(a.occurredAt) ||
              b.createdAt.localeCompare(a.createdAt),
          ),
        );
        showToast(`Added “${created.title}”.`);
        return created;
      }),
    [repository, runMutation, showToast],
  );

  const editTransaction = useCallback(
    async (id: string, input: TransactionInput) =>
      runMutation(async () => {
        const updated = await repository.updateTransaction(id, input);
        setTransactions((prev) =>
          prev
            .map((t) => (t.id === id ? updated : t))
            .sort(
              (a, b) =>
                b.occurredAt.localeCompare(a.occurredAt) ||
                b.createdAt.localeCompare(a.createdAt),
            ),
        );
        showToast(`Updated “${updated.title}”.`);
        return updated;
      }),
    [repository, runMutation, showToast],
  );

  const removeTransaction = useCallback(
    async (tx: Transaction) =>
      runMutation(async () => {
        await repository.deleteTransaction(tx.id);
        setTransactions((prev) => prev.filter((t) => t.id !== tx.id));
        showToast(`Deleted “${tx.title}”.`, 'info', {
          label: 'Undo',
          onUndo: () => {
            void repository
              .restoreTransaction(tx)
              .then((restored) => {
                setTransactions((prev) =>
                  [restored, ...prev].sort(
                    (a, b) =>
                      b.occurredAt.localeCompare(a.occurredAt) ||
                      b.createdAt.localeCompare(a.createdAt),
                  ),
                );
                showToast(`Restored “${restored.title}”.`);
              })
              .catch(() => {
                showToast('Unable to restore transaction.', 'error');
              });
          },
        });
      }),
    [repository, runMutation, showToast],
  );

  const addGoal = useCallback(
    async (input: GoalInput) =>
      runMutation(async () => {
        const created = await repository.createGoal(input);
        setGoals((prev) => [...prev, created]);
        showToast(`Created goal “${created.name}”.`);
        return created;
      }),
    [repository, runMutation, showToast],
  );

  const editGoal = useCallback(
    async (id: string, input: GoalInput) =>
      runMutation(async () => {
        const updated = await repository.updateGoal(id, input);
        setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
        showToast(`Updated goal “${updated.name}”.`);
        return updated;
      }),
    [repository, runMutation, showToast],
  );

  const contributeToGoal = useCallback(
    async (id: string, delta: number, goalName: string) =>
      runMutation(async () => {
        const updated = await repository.adjustGoalAmount(id, delta);
        setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
        showToast(
          delta >= 0
            ? `Added savings to “${goalName}”.`
            : `Withdrew savings from “${goalName}”.`,
        );
        return updated;
      }),
    [repository, runMutation, showToast],
  );

  const removeGoal = useCallback(
    async (goal: FinancialGoal) =>
      runMutation(async () => {
        await repository.deleteGoal(goal.id);
        setGoals((prev) => prev.filter((g) => g.id !== goal.id));
        showToast(`Deleted goal “${goal.name}”.`);
      }),
    [repository, runMutation, showToast],
  );

  const saveProfile = useCallback(
    async (input: ProfileInput) =>
      runMutation(async () => {
        const updated = await repository.updateProfile(input);
        setProfile(updated);
        showToast('Settings saved.');
        return updated;
      }),
    [repository, runMutation, showToast],
  );

  const clearAllTransactions = useCallback(
    async () =>
      runMutation(async () => {
        const deletedCount = await repository.clearAllTransactions();
        setTransactions([]);
        showToast(
          deletedCount === 1
            ? 'Deleted 1 transaction. Goals and settings were kept.'
            : `Deleted ${deletedCount} transactions. Goals and settings were kept.`,
        );
        return deletedCount;
      }),
    [repository, runMutation, showToast],
  );

  const resetDemoData = useCallback(
    async () =>
      runMutation(async () => {
        const snapshot = await repository.resetWorkspace();
        setTransactions(snapshot.transactions);
        setGoals(snapshot.goals);
        setProfile(snapshot.profile);
        showToast('Sample IDR workspace restored.');
      }),
    [repository, runMutation, showToast],
  );

  return {
    storageMode: repository.mode,
    transactions,
    goals,
    profile,
    loading,
    error,
    toast,
    dismissToast,
    showToast,
    reload: loadWorkspace,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearAllTransactions,
    addGoal,
    editGoal,
    contributeToGoal,
    removeGoal,
    saveProfile,
    resetDemoData,
  };
}
