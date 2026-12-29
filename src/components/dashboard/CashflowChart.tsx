import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../ui/Card';
import { formatCompactCurrency, formatCurrency, formatMonthLabel } from '../../lib/format';
import type { CurrencyCode, MonthlyCashflowPoint } from '../../types/finance';

export interface CashflowChartProps {
  data: MonthlyCashflowPoint[];
  currency: CurrencyCode;
}

export function CashflowChart({ data, currency }: CashflowChartProps) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="heading-section text-[var(--text-primary)]">Monthly cashflow</h2>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">
            Income and expenses over the past {data.length} months
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[var(--status-income-text)]"
            />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[var(--status-expense-text)]"
            />
            Expenses
          </span>
        </div>
      </div>

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="cashflowIncomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--status-income-text)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--status-income-text)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="cashflowExpenseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--status-expense-text)" stopOpacity={0.24} />
                <stop offset="95%" stopColor="var(--status-expense-text)" stopOpacity={0} />
              </linearGradient>
            </defs>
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
              cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as MonthlyCashflowPoint;
                return (
                  <div className="rounded-xl bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs shadow-xl border border-[var(--border-strong)]">
                    <p className="font-semibold text-[var(--text-primary)] mb-1.5">
                      {formatMonthLabel(point.monthKey)}
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-5">
                        <span className="text-[var(--status-income-text)]">Income</span>
                        <span className="num font-medium text-[var(--text-primary)]">
                          {formatCurrency(point.income, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-5">
                        <span className="text-[var(--status-expense-text)]">Expenses</span>
                        <span className="num font-medium text-[var(--text-primary)]">
                          {formatCurrency(point.expenses, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-5 border-t border-[var(--border-subtle)] pt-1 mt-1">
                        <span className="text-[var(--text-secondary)]">Net</span>
                        <span className="num font-semibold text-[var(--text-primary)]">
                          {formatCurrency(point.net, currency, { signed: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="var(--status-income-text)"
              strokeWidth={2.2}
              fillOpacity={1}
              fill="url(#cashflowIncomeFill)"
            />
            <Area
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="var(--status-expense-text)"
              strokeWidth={2.2}
              fillOpacity={1}
              fill="url(#cashflowExpenseFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
