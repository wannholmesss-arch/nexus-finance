import { CURRENCIES } from '../constants/categories';
import type { CurrencyCode } from '../types/finance';

export interface FormatCurrencyOptions {
  signed?: boolean;
}

/**
 * Format an integer monetary amount using `Intl.NumberFormat` and the
 * currency's locale, using a typographic minus sign (`−`) for negative values.
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'IDR',
  options: FormatCurrencyOptions = {},
): string {
  const meta = CURRENCIES[currency];
  const absValue = Math.abs(Math.round(amount));
  const formattedAbs = new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: meta.fractionDigits,
    maximumFractionDigits: meta.fractionDigits,
  }).format(absValue);

  if (amount < 0) return `−${formattedAbs}`;
  if (options.signed && amount > 0) return `+${formattedAbs}`;
  return formattedAbs;
}

function formatShortDecimal(value: number, decimalSep: string): string {
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return decimalSep === ',' ? text.replace('.', ',') : text;
}

/**
 * Compact currency formatter for tight KPI cards and chart Y-axis ticks.
 */
export function formatCompactCurrency(
  amount: number,
  currency: CurrencyCode = 'IDR',
): string {
  const sign = amount < 0 ? '−' : '';
  const abs = Math.abs(amount);

  if (currency === 'IDR') {
    if (abs >= 1_000_000_000) {
      return `${sign}Rp ${formatShortDecimal(abs / 1_000_000_000, ',')}M`;
    }
    if (abs >= 1_000_000) {
      return `${sign}Rp ${formatShortDecimal(abs / 1_000_000, ',')}jt`;
    }
    if (abs >= 1_000) {
      return `${sign}Rp ${formatShortDecimal(abs / 1_000, ',')}rb`;
    }
    return `${sign}Rp ${Math.round(abs)}`;
  }

  const symbol = CURRENCIES[currency].symbol;
  if (abs >= 1_000_000_000) {
    return `${sign}${symbol}${formatShortDecimal(abs / 1_000_000_000, '.')}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${symbol}${formatShortDecimal(abs / 1_000_000, '.')}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${formatShortDecimal(abs / 1_000, '.')}K`;
  }
  return `${sign}${symbol}${Math.round(abs)}`;
}

/**
 * Parse a user-entered currency string (e.g. "Rp 1.500.000" or "1,500,000")
 * into a whole-number integer, returning `NaN` when invalid.
 */
export function parseAmountInput(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return Number.NaN;

  const isNegative = trimmed.startsWith('-') || trimmed.startsWith('−');
  const digitsOnly = trimmed.replace(/[^0-9]/g, '');
  if (!digitsOnly) return Number.NaN;

  const parsed = Number.parseInt(digitsOnly, 10);
  if (!Number.isFinite(parsed)) return Number.NaN;
  return isNegative ? -parsed : parsed;
}

export function getMonthKey(ymd: string): string {
  return ymd.slice(0, 7);
}

export function getCurrentMonthKey(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatDateLabel(ymd: string): string {
  const [year, month, day] = ymd.split('-').map(Number);
  if (!year || !month || !day) return ymd;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMonthLabel(monthKey: string, shortOnly = false): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    ...(shortOnly ? {} : { year: 'numeric' }),
  }).format(date);
}
