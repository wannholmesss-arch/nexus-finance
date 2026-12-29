import type {
  GoalInput,
  ProfileInput,
  TransactionInput,
  ValidationErrors,
} from '../types/finance';

const MAX_AMOUNT = 999_999_999_999_999;

export function isValidYmdDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function validateTransactionInput(
  input: TransactionInput,
): ValidationErrors<keyof TransactionInput> {
  const errors: ValidationErrors<keyof TransactionInput> = {};
  const title = input.title.trim();

  if (!title) {
    errors.title = 'Enter a short title for this transaction.';
  } else if (title.length > 120) {
    errors.title = 'Keep the title at 120 characters or fewer.';
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    errors.amount = 'Enter an amount greater than 0.';
  } else if (input.amount > MAX_AMOUNT) {
    errors.amount = 'Amount exceeds the maximum supported limit.';
  }

  if (!input.category.trim()) {
    errors.category = 'Choose a category.';
  } else if (input.category.trim().length > 50) {
    errors.category = 'Keep the category at 50 characters or fewer.';
  }

  if (!isValidYmdDate(input.occurredAt)) {
    errors.occurredAt = 'Enter a valid date.';
  }

  if (input.notes.length > 500) {
    errors.notes = 'Keep notes at 500 characters or fewer.';
  }

  return errors;
}

export function validateGoalInput(
  input: GoalInput,
): ValidationErrors<keyof GoalInput> {
  const errors: ValidationErrors<keyof GoalInput> = {};
  const name = input.name.trim();

  if (!name) {
    errors.name = 'Enter a name for this savings goal.';
  } else if (name.length > 80) {
    errors.name = 'Keep the goal name at 80 characters or fewer.';
  }

  if (!Number.isFinite(input.targetAmount) || input.targetAmount <= 0) {
    errors.targetAmount = 'Enter a target amount greater than 0.';
  } else if (input.targetAmount > MAX_AMOUNT) {
    errors.targetAmount = 'Target amount exceeds the maximum supported limit.';
  }

  if (!Number.isFinite(input.currentAmount) || input.currentAmount < 0) {
    errors.currentAmount = 'Current saved amount cannot be negative.';
  } else if (input.currentAmount > MAX_AMOUNT) {
    errors.currentAmount = 'Current saved amount exceeds the maximum supported limit.';
  }

  if (!isValidYmdDate(input.deadline)) {
    errors.deadline = 'Enter a valid target date.';
  }

  if (!input.category) {
    errors.category = 'Choose a goal category.';
  }

  if (input.notes.length > 400) {
    errors.notes = 'Keep notes at 400 characters or fewer.';
  }

  return errors;
}

export function validateGoalContribution(
  amount: number,
  mode: 'deposit' | 'withdraw',
  currentAmount: number,
): string | undefined {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Enter an amount greater than 0.';
  }
  if (amount > MAX_AMOUNT) {
    return 'Amount exceeds the maximum supported limit.';
  }
  if (mode === 'withdraw' && amount > currentAmount) {
    return 'Withdrawal cannot exceed the current saved amount.';
  }
  return undefined;
}

export function validateProfileInput(
  input: ProfileInput,
): ValidationErrors<keyof ProfileInput> {
  const errors: ValidationErrors<keyof ProfileInput> = {};
  const fullName = input.fullName.trim();
  const email = input.email.trim();

  if (!fullName) {
    errors.fullName = 'Enter your display name.';
  } else if (fullName.length > 80) {
    errors.fullName = 'Keep your display name at 80 characters or fewer.';
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address (for example, name@example.com).';
  }

  if (!Number.isFinite(input.monthlyBudget) || input.monthlyBudget < 0) {
    errors.monthlyBudget = 'Monthly budget cannot be negative.';
  } else if (input.monthlyBudget > MAX_AMOUNT) {
    errors.monthlyBudget = 'Monthly budget exceeds the maximum supported limit.';
  }

  if (
    !Number.isFinite(input.savingsTargetRate) ||
    !Number.isInteger(input.savingsTargetRate) ||
    input.savingsTargetRate < 0 ||
    input.savingsTargetRate > 100
  ) {
    errors.savingsTargetRate = 'Enter a whole-number savings rate between 0% and 100%.';
  }

  return errors;
}

export function isResetConfirmationValid(value: string): boolean {
  return value.trim() === 'DELETE';
}
