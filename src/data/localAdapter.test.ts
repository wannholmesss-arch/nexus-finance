import { beforeEach, describe, expect, it } from 'vitest';
import { localAdapter } from './localAdapter';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('localAdapter.clearAllTransactions', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage },
      configurable: true,
      writable: true,
    });
  });

  it('deletes all transactions at once and persists across workspace reloads', async () => {
    const initial = await localAdapter.loadWorkspace();
    expect(initial.transactions.length).toBeGreaterThan(0);

    const deletedCount = await localAdapter.clearAllTransactions();
    expect(deletedCount).toBe(initial.transactions.length);

    const reloaded = await localAdapter.loadWorkspace();
    expect(reloaded.transactions).toEqual([]);
  });

  it('preserves financial goals and user profile/settings intact', async () => {
    const before = await localAdapter.loadWorkspace();
    await localAdapter.updateProfile({
      ...before.profile,
      fullName: 'Siti Aminah',
      monthlyBudget: 15000000,
    });
    const updatedBefore = await localAdapter.loadWorkspace();

    await localAdapter.clearAllTransactions();

    const after = await localAdapter.loadWorkspace();
    expect(after.transactions).toEqual([]);
    expect(after.goals).toEqual(updatedBefore.goals);
    expect(after.profile).toEqual(updatedBefore.profile);
  });

  it('handles an already-empty transaction history cleanly without altering goals or profile', async () => {
    const initial = await localAdapter.loadWorkspace();
    await localAdapter.clearAllTransactions();

    const secondDeleteCount = await localAdapter.clearAllTransactions();
    expect(secondDeleteCount).toBe(0);

    const after = await localAdapter.loadWorkspace();
    expect(after.transactions).toEqual([]);
    expect(after.goals).toEqual(initial.goals);
    expect(after.profile).toEqual(initial.profile);
  });
});
