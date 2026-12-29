import { describe, expect, it } from 'vitest';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateLabel,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  parseAmountInput,
} from './format';

describe('format.ts', () => {
  describe('formatCurrency', () => {
    it('formats positive IDR amounts using Indonesian grouping without decimals', () => {
      const formatted = formatCurrency(1500000, 'IDR');
      expect(formatted).toContain('Rp');
      expect(formatted).toContain('1.500.000');
      expect(formatted).not.toContain(',00');
    });

    it('formats zero cleanly', () => {
      const formatted = formatCurrency(0, 'IDR');
      expect(formatted).toContain('Rp');
      expect(formatted).toContain('0');
    });

    it('uses a proper typographic minus sign for negative values', () => {
      const formatted = formatCurrency(-250000, 'IDR');
      expect(formatted.startsWith('−')).toBe(true);
      expect(formatted).toContain('250.000');
    });

    it('supports explicit plus sign when requested', () => {
      const formatted = formatCurrency(4500000, 'IDR', { signed: true });
      expect(formatted.startsWith('+')).toBe(true);
      expect(formatted).toContain('4.500.000');
    });

    it('formats USD and SGD currencies', () => {
      expect(formatCurrency(1250, 'USD')).toContain('$');
      expect(formatCurrency(1250, 'USD')).toContain('1,250');
      expect(formatCurrency(840, 'SGD')).toContain('840');
    });
  });

  describe('formatCompactCurrency', () => {
    it('shortens IDR millions and thousands concisely', () => {
      expect(formatCompactCurrency(18500000, 'IDR')).toBe('Rp 18,5jt');
      expect(formatCompactCurrency(4000000, 'IDR')).toBe('Rp 4jt');
      expect(formatCompactCurrency(750000, 'IDR')).toBe('Rp 750rb');
      expect(formatCompactCurrency(1200000000, 'IDR')).toBe('Rp 1,2M');
    });

    it('preserves negative sign with typographic minus', () => {
      expect(formatCompactCurrency(-2500000, 'IDR')).toBe('−Rp 2,5jt');
    });

    it('shortens USD cleanly for chart axis labels', () => {
      expect(formatCompactCurrency(1500000, 'USD')).toBe('$1.5M');
      expect(formatCompactCurrency(12500, 'USD')).toBe('$12.5K');
    });
  });

  describe('parseAmountInput', () => {
    it('parses formatted IDR strings with dots and prefix into exact whole numbers', () => {
      expect(parseAmountInput('Rp 1.500.000')).toBe(1500000);
      expect(parseAmountInput('250.000')).toBe(250000);
      expect(parseAmountInput('18,500,000')).toBe(18500000);
      expect(parseAmountInput(' 420000 ')).toBe(420000);
    });

    it('returns NaN for empty or non-numeric input', () => {
      expect(Number.isNaN(parseAmountInput(''))).toBe(true);
      expect(Number.isNaN(parseAmountInput('abc'))).toBe(true);
      expect(Number.isNaN(parseAmountInput('Rp   '))).toBe(true);
    });

    it('returns negative number if leading minus is provided', () => {
      expect(parseAmountInput('-50000')).toBe(-50000);
    });
  });

  describe('date helpers', () => {
    it('extracts YYYY-MM month key from YYYY-MM-DD', () => {
      expect(getMonthKey('2026-12-20')).toBe('2026-12');
      expect(getMonthKey('2026-01-05')).toBe('2026-01');
    });

    it('formats a YYYY-MM-DD date string with explicit locale', () => {
      expect(formatDateLabel('2026-12-20')).toBe('20 Dec 2026');
    });

    it('formats a YYYY-MM month key concisely', () => {
      expect(formatMonthLabel('2026-12')).toBe('Dec 2026');
      expect(formatMonthLabel('2026-12', true)).toBe('Dec');
    });

    it('returns current month key in YYYY-MM shape', () => {
      expect(getCurrentMonthKey(new Date(2026, 11, 20))).toBe('2026-12');
      expect(getCurrentMonthKey(new Date(2026, 0, 5))).toBe('2026-01');
    });
  });
});
