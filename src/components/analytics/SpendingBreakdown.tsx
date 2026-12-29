import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../lib/format';
import type { CategoryBreakdownItem, CurrencyCode } from '../../types/finance';
import { Card } from '../ui/Card';

export interface SpendingBreakdownProps {
  items: CategoryBreakdownItem[];
  currency: CurrencyCode;
  periodLabel: string;
}

export function SpendingBreakdown({
  items,
  currency,
  periodLabel,
}: SpendingBreakdownProps) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card className="flex flex-col gap-5">
      <div>
        <h2 className="heading-section text-[var(--text-primary)]">Expense categories</h2>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Spending breakdown for {periodLabel}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-[var(--text-muted)]">
          No expense data for {periodLabel}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
          <div className="relative mx-auto h-52 w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke="none"
                >
                  {items.map((item) => (
                    <Cell key={item.category} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const item = payload[0].payload as CategoryBreakdownItem;
                    return (
                      <div className="rounded-xl bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs shadow-xl border border-[var(--border-strong)]">
                        <p className="font-semibold text-[var(--text-primary)]">{item.category}</p>
                        <p className="num mt-0.5 text-[var(--text-secondary)]">
                          {formatCurrency(item.amount, currency)} ({item.percentage}%)
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[0.6875rem] uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Total
              </span>
              <span className="num mt-0.5 text-sm font-bold text-[var(--text-primary)] max-w-[100px] truncate">
                {formatCurrency(total, currency)}
              </span>
            </div>
          </div>

          <ul className="space-y-3 min-w-0">
            {items.map((item) => (
              <li key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {item.category}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">({item.count})</span>
                  </span>
                  <span className="num shrink-0 text-xs font-medium text-[var(--text-secondary)]">
                    {formatCurrency(item.amount, currency)} · {item.percentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, item.percentage)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
