import { useEffect, useState, type FormEvent } from 'react';
import { CURRENCIES } from '../../constants/categories';
import { formatCompactCurrency, formatCurrency, parseAmountInput } from '../../lib/format';
import { validateGoalContribution } from '../../lib/validation';
import type { CurrencyCode, FinancialGoal } from '../../types/finance';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';
import { Modal } from '../ui/Modal';
import { SlidingTabs } from '../ui/SlidingTabs';

export interface ContributeModalProps {
  goal: FinancialGoal | null;
  currency: CurrencyCode;
  onClose: () => void;
  onConfirm: (goalId: string, delta: number, goalName: string) => Promise<void>;
}

const MODE_OPTIONS = [
  { value: 'deposit', label: 'Add savings' },
  { value: 'withdraw', label: 'Withdraw' },
] as const;

export function ContributeModal({
  goal,
  currency,
  onClose,
  onConfirm,
}: ContributeModalProps) {
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!goal) return;
    setMode('deposit');
    setAmountText('');
    setError(undefined);
    setSubmitError(null);
  }, [goal]);

  const presets =
    currency === 'IDR' ? [500_000, 1_000_000, 2_500_000] : [50, 100, 250];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!goal) return;

    const amount = parseAmountInput(amountText);
    const validationError = validateGoalContribution(amount, mode, goal.currentAmount);
    if (validationError) {
      setError(validationError);
      setShakeKey((k) => k + 1);
      document.getElementById('goal-contrib-amount')?.focus();
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      const delta = mode === 'deposit' ? amount : -amount;
      await onConfirm(goal.id, delta, goal.name);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to update savings. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(goal)}
      onClose={onClose}
      title={goal ? `Update “${goal.name}”` : 'Update savings'}
      description={
        goal
          ? `Currently saved: ${formatCurrency(goal.currentAmount, currency)} of ${formatCurrency(
              goal.targetAmount,
              currency,
            )}`
          : undefined
      }
      size="sm"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <SlidingTabs
          ariaLabel="Savings adjustment type"
          options={MODE_OPTIONS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setError(undefined);
          }}
        />

        <InputField
          id="goal-contrib-amount"
          label={`Amount (${currency})`}
          prefixText={CURRENCIES[currency].symbol}
          inputMode="numeric"
          value={amountText}
          onChange={(e) => {
            setAmountText(e.target.value);
            if (error) setError(undefined);
          }}
          placeholder={currency === 'IDR' ? '1000000' : '100'}
          error={error}
          shakeKey={shakeKey}
        />

        {mode === 'deposit' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Quick add:</span>
            {presets.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAmountText(String(preset));
                  setError(undefined);
                }}
                className="num"
              >
                +{formatCompactCurrency(preset, currency)}
              </Button>
            ))}
          </div>
        )}

        {submitError && (
          <p role="alert" className="text-xs text-[var(--status-expense-text)]">
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting
              ? 'Saving…'
              : mode === 'deposit'
                ? 'Add savings'
                : 'Withdraw savings'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
