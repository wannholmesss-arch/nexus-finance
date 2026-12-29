import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md';
  children: ReactNode;
}

/**
 * Accessible modal dialog powered by the native HTML <dialog> element.
 * - `showModal()` automatically traps focus, makes the background inert,
 *   handles the Escape key, and restores focus to the trigger on close.
 * - Uses transitions-dev `.t-modal` with close cleanup timer.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (!dialog || !panel) return;

    const closeMs =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--modal-close-dur'),
      ) || 150;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      panel.classList.remove('is-closing');
      requestAnimationFrame(() => {
        panel.classList.add('is-open');
      });
    } else if (dialog.open) {
      panel.classList.remove('is-open');
      panel.classList.add('is-closing');
      closeTimerRef.current = window.setTimeout(() => {
        panel.classList.remove('is-closing');
        if (dialog.open) dialog.close();
        closeTimerRef.current = null;
      }, closeMs);
    }

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [open]);

  const titleId = `modal-title-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Close when clicking the backdrop (the dialog element itself)
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-none bg-transparent p-0 backdrop:bg-[var(--bg-backdrop)] backdrop:backdrop-blur-[2px] open:flex open:items-center open:justify-center"
    >
      <div
        ref={panelRef}
        className={`t-modal w-full ${
          size === 'sm' ? 'max-w-md' : 'max-w-lg'
        } max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-[var(--bg-surface-elevated)] border border-transparent shadow-[var(--shadow-modal)] text-[var(--text-primary)]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-lg font-semibold leading-[1.25] tracking-[-0.01em] text-[var(--text-primary)]"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 -me-1 -mt-0.5"
          >
            <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
          </Button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </div>
    </dialog>
  );
}
