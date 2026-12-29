import { useEffect, useState, type FormEvent } from 'react';
import { CURRENCIES, getCategoriesForType } from '../../constants/categories';
import { parseAmountInput } from '../../lib/format';
import { validateTransactionInput } from '../../lib/validation';
import type {
  CurrencyCode,
  Transaction,
  TransactionInput,
  TransactionType,
  ValidationErrors,
} from '../../types/finance';
import { Button } from '../ui/Button';
import { InputField, SelectField, TextareaField } from '../ui/InputField';
import { Modal } from '../ui/Modal';
import { SlidingTabs } from '../ui/SlidingTabs';

export interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: TransactionInput) => Promise<void>;
  initialTransaction?: Transaction | null;
  currency: CurrencyCode;
}

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
] as const;

function todayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function TransactionModal({
  open,
  onClose,
  onSubmit,
  initialTransaction,
  currency,
}: TransactionModalProps) {
  const isEditing = Boolean(initialTransaction);
  const currencySymbol = CURRENCIES[currency].symbol;

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState<string>('Groceries');
  const [occurredAt, setOccurredAt] = useState<string>(todayYmd);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors<keyof TransactionInput>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialTransaction) {
      setType(initialTransaction.type);
      setTitle(initialTransaction.title);
      setAmountText(String(initialTransaction.amount));
      setCategory(initialTransaction.category);
      setOccurredAt(initialTransaction.occurredAt);
      setNotes(initialTransaction.notes);
    } else {
      setType('expense');
      setTitle('');
      setAmountText('');
      setCategory('Groceries');
      setOccurredAt(todayYmd());
      setNotes('');
    }
    setErrors({});
    setSubmitError(null);
  }, [open, initialTransaction]);

  const categories = getCategoriesForType(type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextCategories = getCategoriesForType(nextType);
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseAmountInput(amountText);
    const payload: TransactionInput = {
      type,
      title,
      amount: parsedAmount,
      category,
      occurredAt,
      notes,
    };

    const nextErrors = validateTransactionInput(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((k) => k + 1);
      const firstField = (['title', 'amount', 'category', 'occurredAt', 'notes'] as const).find(
        (k) => nextErrors[k],
      );
      if (firstField) {
        document.getElementById(`tx-${firstField}`)?.focus();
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
        err instanceof Error ? err.message : 'Unable to save transaction. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit transaction' : 'Add transaction'}
      description="Record an income or expense entry to keep your balance and analytics current."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
            Type
          </span>
          <SlidingTabs
            ariaLabel="Transaction type"
            options={TYPE_OPTIONS}
            value={type}
            onChange={handleTypeChange}
          />
        </div>

        <InputField
          id="tx-title"
          label="Title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          placeholder={type === 'income' ? 'e.g. Monthly salary' : 'e.g. Weekly groceries'}
          error={errors.title}
          shakeKey={shakeKey}
          maxLength={120}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            id="tx-amount"
            label={`Amount (${currency})`}
            prefixText={currencySymbol}
            inputMode="numeric"
            value={amountText}
            onChange={(e) => {
              setAmountText(e.target.value);
              if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
            }}
            placeholder={currency === 'IDR' ? '150000' : '150'}
            error={errors.amount}
            shakeKey={shakeKey}
          />

          <SelectField
            id="tx-category"
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
            }}
            error={errors.category}
            shakeKey={shakeKey}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </SelectField>
        </div>

        <InputField
          id="tx-occurredAt"
          label="Date"
          type="date"
          value={occurredAt}
          onChange={(e) => {
            setOccurredAt(e.target.value);
            if (errors.occurredAt) setErrors((prev) => ({ ...prev, occurredAt: undefined }));
          }}
          error={errors.occurredAt}
          shakeKey={shakeKey}
        />

        <TextareaField
          id="tx-notes"
          label="Notes (optional)"
          rows={2}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
          }}
          placeholder="Add context such as merchant or project…"
          error={errors.notes}
          shakeKey={shakeKey}
          maxLength={500}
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
            {submitting
              ? 'Saving…'
              : isEditing
                ? 'Save changes'
                : 'Add transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
