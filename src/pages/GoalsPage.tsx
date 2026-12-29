import { useMemo, useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { ContributeModal } from '../components/goals/ContributeModal';
import { GoalCard } from '../components/goals/GoalCard';
import { GoalModal } from '../components/goals/GoalModal';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCompactCurrency, formatCurrency } from '../lib/format';
import type { CurrencyCode, FinancialGoal, GoalInput } from '../types/finance';

export interface GoalsPageProps {
  goals: FinancialGoal[];
  currency: CurrencyCode;
  compactNumbers: boolean;
  onCreateGoal: (input: GoalInput) => Promise<void>;
  onUpdateGoal: (id: string, input: GoalInput) => Promise<void>;
  onAdjustGoal: (id: string, delta: number, goalName: string) => Promise<void>;
  onDeleteGoal: (goal: FinancialGoal) => Promise<void>;
}

export function GoalsPage({
  goals,
  currency,
  compactNumbers,
  onCreateGoal,
  onUpdateGoal,
  onAdjustGoal,
  onDeleteGoal,
}: GoalsPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const [contributingGoal, setContributingGoal] = useState<FinancialGoal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<FinancialGoal | null>(null);

  const summary = useMemo(() => {
    const saved = goals.reduce((s, g) => s + g.currentAmount, 0);
    const target = goals.reduce((s, g) => s + g.targetAmount, 0);
    const completed = goals.filter((g) => g.currentAmount >= g.targetAmount).length;
    const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return { saved, target, completed, pct };
  }, [goals]);

  const formatVal = (v: number) =>
    compactNumbers ? formatCompactCurrency(v, currency) : formatCurrency(v, currency);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Financial goals"
        subtitle="Set savings targets, track deadlines, and log progress over time."
        action={
          <Button
            variant="primary"
            onClick={() => {
              setEditingGoal(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={2} />
            Create goal
          </Button>
        }
      />

      {/* Summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total saved</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--status-savings-text)] truncate">
            {formatVal(summary.saved)}
          </p>
        </Card>
        <Card className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-muted)]">Combined targets</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--text-primary)] truncate">
            {formatVal(summary.target)}
          </p>
        </Card>
        <Card className="min-w-0 sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">Overall progress</p>
          <p className="num mt-1.5 text-xl font-bold text-[var(--text-primary)] truncate">
            {summary.pct}%{' '}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              ({summary.completed}/{goals.length} reached)
            </span>
          </p>
        </Card>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={<Target className="h-5 w-5" />}
          title="No savings goals yet"
          description="Create a target for an emergency fund, travel, or major purchase to track your milestones."
          actionLabel="Create goal"
          onAction={() => {
            setEditingGoal(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              currency={currency}
              compact={compactNumbers}
              onContribute={(g) => setContributingGoal(g)}
              onEdit={(g) => {
                setEditingGoal(g);
                setModalOpen(true);
              }}
              onDelete={(g) => setDeletingGoal(g)}
            />
          ))}
        </div>
      )}

      <GoalModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingGoal(null);
        }}
        initialGoal={editingGoal}
        currency={currency}
        onSubmit={async (input) => {
          if (editingGoal) {
            await onUpdateGoal(editingGoal.id, input);
          } else {
            await onCreateGoal(input);
          }
        }}
      />

      <ContributeModal
        goal={contributingGoal}
        currency={currency}
        onClose={() => setContributingGoal(null)}
        onConfirm={onAdjustGoal}
      />

      <ConfirmDialog
        open={Boolean(deletingGoal)}
        onClose={() => setDeletingGoal(null)}
        onConfirm={() => {
          if (deletingGoal) void onDeleteGoal(deletingGoal);
        }}
        title={deletingGoal ? `Delete “${deletingGoal.name}”?` : 'Delete goal?'}
        description="This removes the savings goal and its progress tracking permanently. Your recorded transactions will not be affected."
        confirmLabel="Delete goal"
      />
    </div>
  );
}
