import { describe, expect, it } from 'vitest';
import { buildTransactionsCsv } from './export';
import type { Transaction } from '../types/finance';

describe('export.ts', () => {
  it('includes date, type, category, title, amount, currency, and notes in CSV backup', () => {
    const txs: Transaction[] = [
      {
        id: 'tx-1',
        type: 'expense',
        amount: 150000,
        category: 'Groceries',
        title: 'Market, fresh food',
        notes: 'Weekly run',
        occurredAt: '2026-12-28',
        createdAt: '2026-12-28T08:00:00.000Z',
        updatedAt: '2026-12-28T08:00:00.000Z',
      },
    ];

    const csv = buildTransactionsCsv(txs, 'IDR');
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Date,Type,Category,Title,Amount,Currency,Notes');
    expect(lines[1]).toBe(
      '2026-12-28,expense,Groceries,"Market, fresh food",150000,IDR,Weekly run',
    );
  });

  it('neutralizes formula injection prefixes', () => {
    const txs: Transaction[] = [
      {
        id: 'tx-2',
        type: 'income',
        amount: 1000,
        category: 'Bonus',
        title: '=SUM(A1:A2)',
        notes: '+cmd',
        occurredAt: '2026-12-28',
        createdAt: '2026-12-28T08:00:00.000Z',
        updatedAt: '2026-12-28T08:00:00.000Z',
      },
    ];

    const csv = buildTransactionsCsv(txs, 'IDR');
    expect(csv).toContain("'=SUM(A1:A2)");
    expect(csv).toContain("'+cmd");
  });
});
