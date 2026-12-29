import { useEffect, useState, type FormEvent } from 'react';
import { CURRENCIES, GOAL_CATEGORIES } from '../../constants/categories';
import { parseAmountInput } from '../../lib/format';
import { validateGoalInput } from '../../lib/validation';
import type {
  CurrencyCode,
  FinancialGoal,
  GoalCategory,
  GoalInput,
  ValidationErrors,
} from '../../types/finance';
import { Button } from '../ui/Button';
import { InputField, SelectField, TextareaField } from '../ui/InputField';
import { Modal } from '../ui/Modal';

export interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: GoalInput) => Promise<void>;
  initialGoal?: FinancialGoal | null;
  currency: CurrencyCode;
}

function defaultDeadlineYmd(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 6);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function GoalModal({
  open,
  onClose,
  onSubmit,
  initialGoal,
  currency,
}: GoalModalProps) {
  const isEditing = Boolean(initialGoal);
  const currencySymbol = CURRENCIES[currency].symbol;

  const [name, setName] = useState('');
  const [targetText, setTargetText] = useState('');
  const [currentText, setCurrentText] = useState('0');
  const [deadline, setDeadline] = useState(defaultDeadlineYmd);
  const [category, setCategory] = useState<GoalCategory>('Emergency');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors<keyof GoalInput>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialGoal) {
      setName(initialGoal.name);
      setTargetText(String(initialGoal.targetAmount));
      setCurrentText(String(initialGoal.currentAmount));
      setDeadline(initialGoal.deadline);
      setCategory(initialGoal.category);
      setNotes(initialGoal.notes);
    } else {
      setName('');
      setTargetText('');
      setCurrentText('0');
      setDeadline(defaultDeadlineYmd());
      setCategory('Emergency');
      setNotes('');
    }
    setErrors({});
    setSubmitError(null);
  }, [open, initialGoal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: GoalInput = {
      name,
      targetAmount: parseAmountInput(targetText),
      currentAmount: currentText.trim() === '' ? 0 : parseAmountInput(currentText),
      deadline,
      category,
      notes,
    };

    const nextErrors = validateGoalInput(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((k) => k + 1);
      const firstField = (
        ['name', 'targetAmount', 'currentAmount', 'deadline', 'category', 'notes'] as const
      ).find((k) => nextErrors[k]);
      if (firstField) {
        document.getElementById(`goal-${firstField}`)?.focus();
      }
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save goal. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit savings goal' : 'Create savings goal'}
      description="Set a target amount and deadline to track your progress."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <InputField
          id="goal-name"
          label="Goal name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="e.g. Emergency Fund"
          error={errors.name}
          shakeKey={shakeKey}
          maxLength={80}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            id="goal-targetAmount"
            label={`Target amount (${currency})`}
            prefixText={currencySymbol}
            inputMode="numeric"
            value={targetText}
            onChange={(e) => {
              setTargetText(e.target.value);
              if (errors.targetAmount) {
                setErrors((prev) => ({ ...prev, targetAmount: undefined }));
              }
            }}
            placeholder={currency === 'IDR' ? '50000000' : '5000'}
            error={errors.targetAmount}
            shakeKey={shakeKey}
          />

          <InputField
            id="goal-currentAmount"
            label={`Current saved (${currency})`}
            prefixText={currencySymbol}
            inputMode="numeric"
            value={currentText}
            onChange={(e) => {
              setCurrentText(e.target.value);
              if (errors.currentAmount) {
                setErrors((prev) => ({ ...prev, currentAmount: undefined }));
              }
            }}
            placeholder="0"
            error={errors.currentAmount}
            shakeKey={shakeKey}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            id="goal-deadline"
            label="Target date"
            type="date"
            value={deadline}
            onChange={(e) => {
              setDeadline(e.target.value);
              if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: undefined }));
            }}
            error={errors.deadline}
            shakeKey={shakeKey}
          />

          <SelectField
            id="goal-category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as GoalCategory)}
            error={errors.category}
            shakeKey={shakeKey}
          >
            {GOAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </SelectField>
        </div>

        <TextareaField
          id="goal-notes"
          label="Notes (optional)"
          rows={2}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
          }}
          placeholder="Why this goal matters or where the funds are kept…"
          error={errors.notes}
          shakeKey={shakeKey}
          maxLength={400}
        />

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
            {submitting ? 'Saving…' : isEditing ? 'Save goal' : 'Create goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
