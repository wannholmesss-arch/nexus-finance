import { CheckCircle2, AlertCircle, X, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
  undoLabel?: string;
  onUndo?: () => void;
}

export interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

/**
 * Transient feedback banner using transitions-dev `.t-toast`.
 * Keeps the `role="status"` live region mounted permanently so screen readers
 * reliably announce repeated updates.
 */
export function Toast({ toast, onDismiss }: ToastProps) {
  const isOpen = toast !== null;
  const isError = toast?.tone === 'error';

  return (
    <div
      inert={!isOpen}
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:justify-end"
    >
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        aria-atomic="true"
        className={`t-toast ${isOpen ? 'is-open' : ''} flex w-full max-w-sm items-center gap-3 rounded-xl bg-[var(--bg-surface-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] border border-transparent shadow-[var(--shadow-toast)]`}
      >
        {toast?.tone === 'error' ? (
          <AlertCircle
            className="h-4 w-4 shrink-0 text-[var(--status-expense-text)]"
            aria-hidden="true"
            strokeWidth={1.75}
          />
        ) : (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[var(--status-income-text)]"
            aria-hidden="true"
            strokeWidth={1.75}
          />
        )}
        <span className="min-w-0 flex-1 leading-snug">{toast?.message ?? ''}</span>
        {toast?.onUndo && (
          <Button
            variant="ghost"
            size="sm"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            className="shrink-0 text-[var(--accent-text)] hover:text-white px-2"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
            {toast.undoLabel ?? 'Undo'}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          tabIndex={isOpen ? 0 : -1}
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="h-7 w-7 shrink-0 -me-1"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </div>
    </div>
  );
}
