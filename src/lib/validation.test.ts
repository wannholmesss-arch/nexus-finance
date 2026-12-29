import { describe, expect, it } from 'vitest';
import {
  isResetConfirmationValid,
  validateGoalContribution,
  validateGoalInput,
  validateProfileInput,
  validateTransactionInput,
} from './validation';

describe('validation.ts', () => {
  describe('validateTransactionInput', () => {
    it('returns no errors for a valid transaction', () => {
      const errors = validateTransactionInput({
        type: 'expense',
        amount: 250000,
        category: 'Groceries',
        title: 'Weekly market run',
        notes: 'Fresh produce',
        occurredAt: '2026-12-20',
      });
      expect(errors).toEqual({});
    });

    it('rejects empty title, zero/negative amount, missing category, and invalid date', () => {
      const errors = validateTransactionInput({
        type: 'expense',
        amount: 0,
        category: '',
        title: '   ',
        notes: '',
        occurredAt: '2026-13-40',
      });
      expect(errors.title).toBeTruthy();
      expect(errors.amount).toBeTruthy();
      expect(errors.category).toBeTruthy();
      expect(errors.occurredAt).toBeTruthy();
    });

    it('rejects notes longer than 500 characters', () => {
      const errors = validateTransactionInput({
        type: 'income',
        amount: 100000,
        category: 'Salary',
        title: 'Payroll',
        notes: 'a'.repeat(501),
        occurredAt: '2026-12-20',
      });
      expect(errors.notes).toBeTruthy();
    });
  });

  describe('validateGoalInput', () => {
    it('accepts a valid savings goal', () => {
      const errors = validateGoalInput({
        name: 'Emergency Fund',
        targetAmount: 60000000,
        currentAmount: 15000000,
        deadline: '2027-06-01',
        category: 'Emergency',
        notes: '6 months buffer',
      });
      expect(errors).toEqual({});
    });

    it('rejects missing name, non-positive target, negative current amount, and invalid deadline', () => {
      const errors = validateGoalInput({
        name: '',
        targetAmount: -100,
        currentAmount: -50,
        deadline: 'not-a-date',
        category: 'Tech',
        notes: '',
      });
      expect(errors.name).toBeTruthy();
      expect(errors.targetAmount).toBeTruthy();
      expect(errors.currentAmount).toBeTruthy();
      expect(errors.deadline).toBeTruthy();
    });
  });

  describe('validateGoalContribution', () => {
    it('requires a positive contribution amount', () => {
      expect(validateGoalContribution(0, 'deposit', 500000)).toBeTruthy();
      expect(validateGoalContribution(-1000, 'deposit', 500000)).toBeTruthy();
      expect(validateGoalContribution(250000, 'deposit', 500000)).toBeUndefined();
    });

    it('prevents withdrawing more than the current saved amount', () => {
      expect(validateGoalContribution(600000, 'withdraw', 500000)).toBeTruthy();
      expect(validateGoalContribution(500000, 'withdraw', 500000)).toBeUndefined();
    });
  });

  describe('validateProfileInput', () => {
    it('accepts valid profile and financial preferences', () => {
      const errors = validateProfileInput({
        fullName: 'Raka Pratama',
        email: 'raka@example.com',
        currency: 'IDR',
        monthlyBudget: 12000000,
        savingsTargetRate: 30,
        compactNumbers: false,
        showBudgetAlerts: true,
      });
      expect(errors).toEqual({});
    });

    it('rejects blank name, malformed email, negative budget, and out-of-range savings rate', () => {
      const errors = validateProfileInput({
        fullName: ' ',
        email: 'invalid-email',
        currency: 'IDR',
        monthlyBudget: -1000,
        savingsTargetRate: 120,
        compactNumbers: false,
        showBudgetAlerts: true,
      });
      expect(errors.fullName).toBeTruthy();
      expect(errors.email).toBeTruthy();
      expect(errors.monthlyBudget).toBeTruthy();
      expect(errors.savingsTargetRate).toBeTruthy();
    });
  });

  describe('isResetConfirmationValid', () => {
    it('accepts exact uppercase DELETE (with surrounding whitespace trimmed)', () => {
      expect(isResetConfirmationValid('DELETE')).toBe(true);
      expect(isResetConfirmationValid('  DELETE  ')).toBe(true);
    });

    it('rejects empty, lowercase, partial, or mismatched confirmation text', () => {
      expect(isResetConfirmationValid('')).toBe(false);
      expect(isResetConfirmationValid('delete')).toBe(false);
      expect(isResetConfirmationValid('DEL')).toBe(false);
      expect(isResetConfirmationValid('RESET')).toBe(false);
    });
  });
});
