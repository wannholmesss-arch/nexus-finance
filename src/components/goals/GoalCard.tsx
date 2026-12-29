import { Calendar, CheckCircle2, Clock, AlertTriangle, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { calculateGoalProgress } from '../../lib/calculations';
import { formatCompactCurrency, formatCurrency, formatDateLabel } from '../../lib/format';
import type { CurrencyCode, FinancialGoal } from '../../types/finance';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export interface GoalCardProps {
  goal: FinancialGoal;
  currency: CurrencyCode;
  compact?: boolean;
  onContribute: (goal: FinancialGoal) => void;
  onEdit: (goal: FinancialGoal) => void;
  onDelete: (goal: FinancialGoal) => void;
}

export function GoalCard({
  goal,
  currency,
  compact = false,
  onContribute,
  onEdit,
  onDelete,
}: GoalCardProps) {
  const progress = calculateGoalProgress(goal);
  const formatVal = (v: number) =>
    compact ? formatCompactCurrency(v, currency) : formatCurrency(v, currency);

  return (
    <Card className="flex flex-col justify-between gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-md bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)]">
            {goal.category}
          </span>
          <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)] truncate">
            {goal.name}
          </h3>
          {goal.notes && (
            <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
              {goal.notes}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(goal)}
            aria-label={`Edit goal ${goal.name}`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(goal)}
            aria-label={`Delete goal ${goal.name}`}
            className="hover:text-[var(--status-expense-text)] hover:bg-[var(--status-expense-soft)]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      {/* Progress bar & amounts */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <span
            title={formatCurrency(goal.currentAmount, currency)}
            className="num text-lg font-bold text-[var(--text-primary)]"
          >
            {formatVal(goal.currentAmount)}
          </span>
          <span className="num text-xs text-[var(--text-muted)]">
            of {formatVal(goal.targetAmount)}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${goal.name} progress`}
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ease-out ${
              progress.isCompleted
                ? 'bg-[var(--status-income-solid)]'
                : progress.isOverdue
                  ? 'bg-[var(--status-expense-solid)]'
                  : 'bg-[var(--status-savings-solid)]'
            }`}
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="num font-semibold text-[var(--text-secondary)]">
            {progress.percentage}% funded
          </span>
          <span className="num text-[var(--text-muted)]">
            {progress.isCompleted
              ? 'Target reached'
              : `${formatVal(progress.remainingAmount)} left`}
          </span>
        </div>
      </div>

      {/* Deadline status + Contribute CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="space-y-1">
          {progress.isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--status-income-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-income-text)]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Completed
            </span>
          ) : progress.isOverdue ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--status-expense-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-expense-text)]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Overdue by {Math.abs(progress.daysLeft)}d
            </span>
          ) : progress.isNearDeadline ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--status-warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-warning-text)]">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {progress.daysLeft}d left
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {formatDateLabel(goal.deadline)}
            </span>
          )}

          {!progress.isCompleted && (
            <p className="num text-[0.6875rem] text-[var(--text-muted)]">
              Suggested: {formatCompactCurrency(progress.suggestedMonthlyContribution, currency)}/mo
            </p>
          )}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onContribute(goal)}
        >
          <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
          Update savings
        </Button>
      </div>
    </Card>
  );
}
