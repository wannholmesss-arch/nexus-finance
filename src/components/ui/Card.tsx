import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

/**
 * Elevated surface card.
 * Keeps `border border-transparent` alongside box-shadow ring so
 * Windows High Contrast / forced-colors mode still draws a crisp outline.
 */
export function Card({
  children,
  padded = true,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-[var(--bg-surface)] border border-transparent shadow-[var(--shadow-card)] ${
        padded ? 'p-5 sm:p-6' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
