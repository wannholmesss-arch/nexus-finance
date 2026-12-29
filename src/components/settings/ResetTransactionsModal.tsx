import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Download } from 'lucide-react';
import { isResetConfirmationValid } from '../../lib/validation';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';
import { Modal } from '../ui/Modal';

export interface ResetTransactionsModalProps {
  open: boolean;
  transactionCount: number;
  onClose: () => void;
  onExportBackup: () => void;
  onConfirmReset: () => Promise<void>;
}

export function ResetTransactionsModal({
  open,
  transactionCount,
  onClose,
  onExportBackup,
  onConfirmReset,
}: ResetTransactionsModalProps) {
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setConfirmText('');
    setError(undefined);
    setSubmitError(null);
  }, [open]);

  const isConfirmed = isResetConfirmationValid(confirmText);
  const entryLabel = transactionCount === 1 ? 'transaction' : 'transactions';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isConfirmed) {
      setError('Type DELETE in uppercase to confirm.');
      setShakeKey((k) => k + 1);
      document.getElementById('reset-tx-confirm')?.focus();
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      await onConfirmReset();
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to reset transaction history. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset transaction history?"
      description="Permanently remove all recorded income and expense entries."
      size="sm"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-[var(--status-expense-soft)] px-4 py-3 text-sm text-[var(--status-expense-text)] border border-[var(--status-expense-border)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" strokeWidth={2} />
          <div className="space-y-1">
            <p className="font-semibold">
              <span className="num">{transactionCount}</span> {entryLabel} will be permanently deleted.
            </p>
            <p className="text-xs leading-relaxed opacity-90">
              This action cannot be undone. Your financial goals, user profile, and settings will
              remain untouched.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-canvas)] px-3.5 py-2.5 border border-[var(--border-subtle)]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--text-primary)]">
              Save a backup first
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Download all {transactionCount} {entryLabel} as a CSV file.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onExportBackup}
            disabled={transactionCount === 0 || submitting}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
            Export CSV
          </Button>
        </div>

        <InputField
          id="reset-tx-confirm"
          label="Type DELETE to confirm"
          autoComplete="off"
          value={confirmText}
          onChange={(e) => {
            setConfirmText(e.target.value);
            if (error) setError(undefined);
          }}
          placeholder="DELETE"
          error={error}
          shakeKey={shakeKey}
          disabled={submitting}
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
          <Button
            type="submit"
            variant="danger"
            disabled={!isConfirmed || transactionCount === 0 || submitting}
          >
            {submitting ? 'Resetting…' : 'Reset History'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
