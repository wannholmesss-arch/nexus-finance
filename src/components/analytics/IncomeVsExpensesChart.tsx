import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '../../lib/format';
import type { CurrencyCode, MonthlyCashflowPoint } from '../../types/finance';
import { Card } from '../ui/Card';

export interface IncomeVsExpensesChartProps {
  data: MonthlyCashflowPoint[];
  currency: CurrencyCode;
}

export function IncomeVsExpensesChart({ data, currency }: IncomeVsExpensesChartProps) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="heading-section text-[var(--text-primary)]">Income vs expenses</h2>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">
            Side-by-side monthly comparison
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[var(--status-income-text)]" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[var(--status-expense-text)]" />
            Expenses
          </span>
        </div>
      </div>

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={6}>
            <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="var(--text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="var(--text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={72}
              tickFormatter={(value: number) => formatCompactCurrency(value, currency)}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as MonthlyCashflowPoint;
                return (
                  <div className="rounded-xl bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs shadow-xl border border-[var(--border-strong)]">
                    <p className="font-semibold text-[var(--text-primary)] mb-1.5">
                      {formatMonthLabel(point.monthKey)}
                    </p>
                    <div className="space-y-1">
                      <div className="flex justify-between gap-5">
                        <span className="text-[var(--status-income-text)]">Income</span>
                        <span className="num font-medium text-[var(--text-primary)]">
                          {formatCurrency(point.income, currency)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-5">
                        <span className="text-[var(--status-expense-text)]">Expenses</span>
                        <span className="num font-medium text-[var(--text-primary)]">
                          {formatCurrency(point.expenses, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="income" fill="var(--status-income-text)" radius={[6, 6, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expenses" fill="var(--status-expense-text)" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
