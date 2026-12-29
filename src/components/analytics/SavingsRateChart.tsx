import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMonthLabel } from '../../lib/format';
import type { MonthlyCashflowPoint } from '../../types/finance';
import { Card } from '../ui/Card';

export interface SavingsRateChartProps {
  data: MonthlyCashflowPoint[];
  targetRate: number;
}

export function SavingsRateChart({ data, targetRate }: SavingsRateChartProps) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="heading-section text-[var(--text-primary)]">Savings rate trend</h2>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">
            Share of monthly income retained after expenses (target: {targetRate}%)
          </p>
        </div>
        <span className="num rounded-lg bg-[var(--status-savings-soft)] px-2.5 py-1 text-xs font-medium text-[var(--status-savings-text)]">
          Target {targetRate}%
        </span>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
              width={44}
              domain={['auto', 100]}
              tickFormatter={(v: number) => `${v}%`}
            />
            <ReferenceLine
              y={targetRate}
              stroke="var(--focus-ring)"
              strokeDasharray="4 4"
              strokeOpacity={0.85}
            />
            <Tooltip
              cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0].payload as MonthlyCashflowPoint;
                return (
                  <div className="rounded-xl bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs shadow-xl border border-[var(--border-strong)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {formatMonthLabel(point.monthKey)}
                    </p>
                    <p className="num mt-1 text-[var(--status-savings-text)] font-medium">
                      Savings rate: {point.savingsRate}%
                    </p>
                  </div>
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="savingsRate"
              stroke="var(--status-savings-solid)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: 'var(--status-savings-solid)', strokeWidth: 0 }}
              activeDot={{ r: 6, fill: 'var(--status-savings-text)', strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
