import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

export interface SlidingTabOption<T extends string> {
  value: T;
  label: string;
}

export interface SlidingTabsProps<T extends string> {
  options: readonly SlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Segmented control with transitions-dev `.t-tabs-pill`.
 * Supports full keyboard navigation (Left/Right arrow keys, Home/End)
 * and snaps cleanly on initial mount and resize without jumping from x=0.
 */
export function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: SlidingTabsProps<T>) {
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasMountedRef = useRef(false);

  const movePill = useCallback(
    (animate: boolean) => {
      const pill = pillRef.current;
      const activeIndex = options.findIndex((o) => o.value === value);
      const tab = tabRefs.current[activeIndex >= 0 ? activeIndex : 0];
      if (!pill || !tab) return;

      if (!animate) {
        const prevTransition = pill.style.transition;
        pill.style.transition = 'none';
        pill.style.transform = `translateX(${tab.offsetLeft}px)`;
        pill.style.width = `${tab.offsetWidth}px`;
        void pill.offsetWidth; // force reflow before restoring transition
        pill.style.transition = prevTransition;
      } else {
        pill.style.transform = `translateX(${tab.offsetLeft}px)`;
        pill.style.width = `${tab.offsetWidth}px`;
      }
    },
    [options, value],
  );

  useLayoutEffect(() => {
    movePill(hasMountedRef.current);
    hasMountedRef.current = true;
  }, [movePill]);

  useEffect(() => {
    const onResize = () => movePill(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [movePill]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % options.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + options.length) % options.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = options.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      onChange(options[nextIndex].value);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`t-tabs max-w-full overflow-x-auto ${className}`}
    >
      <span ref={pillRef} className="t-tabs-pill" aria-hidden="true" />
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="t-tab"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
