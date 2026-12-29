import { useEffect, useRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';

interface BaseFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  shakeKey?: number;
}

const CONTROL_BASE =
  'w-full rounded-[10px] bg-[var(--bg-canvas)] px-3.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border focus:border-[var(--focus-ring)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--focus-ring)]';

function useErrorShake(
  ref: React.RefObject<HTMLElement | null>,
  error: string | undefined,
  shakeKey: number | undefined,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !error || !shakeKey) return;
    el.classList.remove('is-shaking');
    void el.offsetWidth;
    el.classList.add('is-shaking');
    const timer = window.setTimeout(() => el.classList.remove('is-shaking'), 320);
    return () => window.clearTimeout(timer);
  }, [ref, error, shakeKey]);
}

export interface InputFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  prefixText?: string;
}

export function InputField({
  id,
  label,
  error,
  hint,
  shakeKey,
  prefixText,
  className = '',
  ...props
}: InputFieldProps) {
  const inputBoxRef = useRef<HTMLDivElement>(null);
  useErrorShake(inputBoxRef, error, shakeKey);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={`t-input-wrap ${error ? 'is-error' : ''} space-y-1.5`}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--text-secondary)]"
      >
        {label}
      </label>
      <div
        ref={inputBoxRef}
        className={`t-input ${error ? 'is-error border-[var(--status-expense-border)]' : 'border-[var(--border-control)]'} relative flex items-center rounded-[10px] bg-[var(--bg-canvas)] border focus-within:border-[var(--focus-ring)] focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-[var(--focus-ring)]`}
      >
        {prefixText && (
          <span
            aria-hidden="true"
            className="select-none ps-3.5 text-sm font-medium text-[var(--text-muted)]"
          >
            {prefixText}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-10 w-full rounded-[10px] bg-transparent ${
            prefixText ? 'ps-2 pe-3.5' : 'px-3.5'
          } text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${className}`}
          {...props}
        />
      </div>
      {hint && !error && (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="t-error-msg flex items-center gap-1.5 text-xs text-[var(--status-expense-text)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface SelectFieldProps
  extends BaseFieldProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {}

export function SelectField({
  id,
  label,
  error,
  hint,
  shakeKey,
  className = '',
  children,
  ...props
}: SelectFieldProps) {
  const selectRef = useRef<HTMLSelectElement>(null);
  useErrorShake(selectRef, error, shakeKey);
  const errorId = `${id}-error`;

  return (
    <div className={`t-input-wrap ${error ? 'is-error' : ''} space-y-1.5`}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--text-secondary)]"
      >
        {label}
      </label>
      <select
        ref={selectRef}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`t-input h-10 cursor-pointer ${CONTROL_BASE} ${
          error ? 'is-error border-[var(--status-expense-border)]' : 'border-[var(--border-control)]'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="t-error-msg flex items-center gap-1.5 text-xs text-[var(--status-expense-text)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface TextareaFieldProps
  extends BaseFieldProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {}

export function TextareaField({
  id,
  label,
  error,
  hint,
  shakeKey,
  className = '',
  ...props
}: TextareaFieldProps) {
  const areaRef = useRef<HTMLTextAreaElement>(null);
  useErrorShake(areaRef, error, shakeKey);
  const errorId = `${id}-error`;

  return (
    <div className={`t-input-wrap ${error ? 'is-error' : ''} space-y-1.5`}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--text-secondary)]"
      >
        {label}
      </label>
      <textarea
        ref={areaRef}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`t-input py-2.5 ${CONTROL_BASE} ${
          error ? 'is-error border-[var(--status-expense-border)]' : 'border-[var(--border-control)]'
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="t-error-msg flex items-center gap-1.5 text-xs text-[var(--status-expense-text)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
