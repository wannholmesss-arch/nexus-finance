import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="heading-page text-[var(--text-primary)]">{title}</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-[65ch] text-pretty">
          {subtitle}
        </p>
      </div>
      {action && <div className="shrink-0 flex items-center gap-2.5">{action}</div>}
    </header>
  );
}
