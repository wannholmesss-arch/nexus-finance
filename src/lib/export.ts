import type { CurrencyCode, Transaction } from '../types/finance';

/**
 * Neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR)
 * and escape quotes/newlines for RFC-4180 CSV cells.
 */
export function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n?/g, '\n');
  const safe = /^[=+\-@\t]/.test(normalized) ? `'${normalized}` : normalized;
  if (/[",\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildTransactionsCsv(
  transactions: readonly Transaction[],
  currency: CurrencyCode,
): string {
  const header = ['Date', 'Type', 'Category', 'Title', 'Amount', 'Currency', 'Notes'];
  const rows = transactions.map((tx) => [
    tx.occurredAt,
    tx.type,
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.title),
    String(tx.amount),
    currency,
    escapeCsvCell(tx.notes),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
