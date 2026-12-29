import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from './components/layout/AppShell';
import { TransactionModal } from './components/transactions/TransactionModal';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { InputField } from './components/ui/InputField';
import { Toast } from './components/ui/Toast';
import { useAuth } from './hooks/useAuth';
import { useFinanceStore } from './hooks/useFinanceStore';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { GoalsPage } from './pages/GoalsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import type { PageId, Transaction } from './types/finance';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard — Nexus Finance',
  transactions: 'Transactions — Nexus Finance',
  goals: 'Financial Goals — Nexus Finance',
  analytics: 'Analytics — Nexus Finance',
  settings: 'Settings — Nexus Finance',
};

function SupabaseAuthGate({
  onSignIn,
  onSignUp,
}: {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (email: string, password: string, fullName: string) => Promise<string | null>;
}) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || password.length < 6) {
      setErrorMsg('Enter a valid email and a password with at least 6 characters.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length > 80) {
      setErrorMsg('Keep your display name at 80 characters or fewer.');
      return;
    }
    setSubmitting(true);
    try {
      const err =
        mode === 'signin'
          ? await onSignIn(trimmedEmail, password)
          : await onSignUp(trimmedEmail, password, fullName.trim() || 'Nexus User');
      if (err) {
        setErrorMsg(err);
      } else if (mode === 'signup') {
        setNoticeMsg('Account created. Check your email inbox if confirmation is required.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
      <Card className="w-full max-w-md space-y-6">
        <div>
          <h1 className="heading-page text-[var(--text-primary)]">
            {mode === 'signin' ? 'Sign in to Nexus Finance' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {mode === 'signin'
              ? 'Access your synced personal finance workspace.'
              : 'Start tracking income, expenses, and savings goals.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'signup' && (
            <InputField
              id="auth-name"
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Raka Pratama"
            />
          )}
          <InputField
            id="auth-email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
          <InputField
            id="auth-password"
            label="Password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />

          {errorMsg && (
            <p role="alert" className="text-xs text-[var(--status-expense-text)]">
              {errorMsg}
            </p>
          )}
          {noticeMsg && (
            <p role="status" className="text-xs text-[var(--status-income-text)]">
              {noticeMsg}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={submitting} className="w-full">
            {submitting
              ? 'Please wait…'
              : mode === 'signin'
                ? 'Sign in'
                : 'Create account'}
          </Button>
        </form>

        <div className="border-t border-[var(--border-subtle)] pt-4 text-center text-sm text-[var(--text-muted)]">
          {mode === 'signin' ? (
            <button
              type="button"
              onClick={() => setMode('signup')}
              className="text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              Need an account? Sign up
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const auth = useAuth();
  const storeEnabled = !auth.isConfigured || Boolean(auth.user);
  const store = useFinanceStore(storeEnabled);

  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  useEffect(() => {
    document.title = PAGE_TITLES[activePage];
  }, [activePage]);

  if (auth.loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)]">
        Loading Nexus Finance…
      </div>
    );
  }

  if (auth.isConfigured && !auth.user) {
    return <SupabaseAuthGate onSignIn={auth.signIn} onSignUp={auth.signUp} />;
  }

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigate}
      profile={store.profile}
      storageMode={store.storageMode}
    >
      {store.error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-[var(--status-expense-soft)] px-4 py-3 text-sm text-[var(--status-expense-text)] border border-[var(--status-expense-border)]"
        >
          <span>{store.error}</span>
          <Button variant="secondary" size="sm" onClick={() => void store.reload()}>
            Retry
          </Button>
        </div>
      )}

      {store.loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
            />
          ))}
        </div>
      ) : (
        <>
          {activePage === 'dashboard' && (
            <DashboardPage
              transactions={store.transactions}
              goals={store.goals}
              profile={store.profile}
              onNavigate={handleNavigate}
              onOpenAddTransaction={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
            />
          )}

          {activePage === 'transactions' && (
            <TransactionsPage
              transactions={store.transactions}
              currency={store.profile.currency}
              onAddNew={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              onEdit={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDelete={(tx) => {
                void store.removeTransaction(tx);
              }}
            />
          )}

          {activePage === 'goals' && (
            <GoalsPage
              goals={store.goals}
              currency={store.profile.currency}
              compactNumbers={store.profile.compactNumbers}
              onCreateGoal={async (input) => {
                await store.addGoal(input);
              }}
              onUpdateGoal={async (id, input) => {
                await store.editGoal(id, input);
              }}
              onAdjustGoal={async (id, delta, name) => {
                await store.contributeToGoal(id, delta, name);
              }}
              onDeleteGoal={store.removeGoal}
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsPage
              transactions={store.transactions}
              profile={store.profile}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              profile={store.profile}
              storageMode={store.storageMode}
              transactions={store.transactions}
              onSaveProfile={async (input) => {
                await store.saveProfile(input);
              }}
              onResetTransactionHistory={async () => {
                await store.clearAllTransactions();
              }}
              onResetDemoData={store.resetDemoData}
              onSignOut={auth.isConfigured ? auth.signOut : undefined}
              onExportSuccess={(count) =>
                store.showToast(`Exported ${count} transactions to CSV.`)
              }
            />
          )}
        </>
      )}

      <TransactionModal
        open={txModalOpen}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        initialTransaction={editingTx}
        currency={store.profile.currency}
        onSubmit={async (input) => {
          if (editingTx) {
            await store.editTransaction(editingTx.id, input);
          } else {
            await store.addTransaction(input);
          }
        }}
      />

      <Toast toast={store.toast} onDismiss={store.dismissToast} />
    </AppShell>
  );
}
