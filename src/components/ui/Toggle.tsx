import { useState } from 'react';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  id: string;
}

/**
 * Accessible switch powered by transitions-dev `.t-toggle`.
 * Defers adding `.is-init` until the first click so switches don't play their
 * "off" return bounce on initial page load.
 */
export function Toggle({ checked, onChange, label, description, id }: ToggleProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[var(--text-primary)] cursor-pointer"
        >
          {label}
        </label>
        {description && (
          <p className="mt-0.5 text-sm text-[var(--text-muted)] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        data-on={checked ? 'true' : 'false'}
        onClick={() => {
          setHasInteracted(true);
          onChange(!checked);
        }}
        className={`t-toggle ${
          hasInteracted ? 'is-init' : ''
        } relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 ${
          checked
            ? 'bg-[var(--accent-solid)] border-transparent'
            : 'bg-[var(--bg-surface-active)] border-[var(--border-control)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="t-toggle-thumb block h-4 w-4 rounded-full bg-white shadow-sm"
        />
      </button>
    </div>
  );
}
