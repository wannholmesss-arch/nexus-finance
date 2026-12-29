import { useEffect, useState, type FormEvent } from 'react';
import { Database, Download, HardDrive, LogOut, RotateCcw, Trash2 } from 'lucide-react';
import { CURRENCIES } from '../constants/categories';
import { PageHeader } from '../components/layout/PageHeader';
import { ResetTransactionsModal } from '../components/settings/ResetTransactionsModal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { InputField, SelectField } from '../components/ui/InputField';
import { Toggle } from '../components/ui/Toggle';
import { buildTransactionsCsv, downloadCsvFile } from '../lib/export';
import { parseAmountInput } from '../lib/format';
import { validateProfileInput } from '../lib/validation';
import type {
  CurrencyCode,
  ProfileInput,
  StorageMode,
  Transaction,
  UserProfile,
  ValidationErrors,
} from '../types/finance';

export interface SettingsPageProps {
  profile: UserProfile;
  storageMode: StorageMode;
  transactions: Transaction[];
  onSaveProfile: (input: ProfileInput) => Promise<void>;
  onResetTransactionHistory: () => Promise<void>;
  onResetDemoData: () => Promise<void>;
  onSignOut?: () => Promise<void>;
  onExportSuccess: (count: number) => void;
}

export function SettingsPage({
  profile,
  storageMode,
  transactions,
  onSaveProfile,
  onResetTransactionHistory,
  onResetDemoData,
  onSignOut,
  onExportSuccess,
}: SettingsPageProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [budgetText, setBudgetText] = useState(String(profile.monthlyBudget));
  const [savingsRateText, setSavingsRateText] = useState(String(profile.savingsTargetRate));
  const [compactNumbers, setCompactNumbers] = useState(profile.compactNumbers);
  const [showBudgetAlerts, setShowBudgetAlerts] = useState(profile.showBudgetAlerts);
  const [errors, setErrors] = useState<ValidationErrors<keyof ProfileInput>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmResetTxOpen, setConfirmResetTxOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName);
    setEmail(profile.email);
    setCurrency(profile.currency);
    setBudgetText(String(profile.monthlyBudget));
    setSavingsRateText(String(profile.savingsTargetRate));
    setCompactNumbers(profile.compactNumbers);
    setShowBudgetAlerts(profile.showBudgetAlerts);
  }, [profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: ProfileInput = {
      fullName,
      email,
      currency,
      monthlyBudget: budgetText.trim() === '' ? 0 : parseAmountInput(budgetText),
      savingsTargetRate:
        savingsRateText.trim() === '' ? Number.NaN : Number(savingsRateText),
      compactNumbers,
      showBudgetAlerts,
    };

    const nextErrors = validateProfileInput(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((k) => k + 1);
      const firstField = (
        ['fullName', 'email', 'monthlyBudget', 'savingsTargetRate'] as const
      ).find((k) => nextErrors[k]);
      if (firstField) {
        document.getElementById(`settings-${firstField}`)?.focus();
      }
      return;
    }

    setSubmitError(null);
    setSaving(true);
    try {
      await onSaveProfile(payload);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save settings. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const csv = buildTransactionsCsv(transactions, profile.currency);
    downloadCsvFile(
      `nexus-finance-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
    );
    onExportSuccess(transactions.length);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, IDR currency formatting, and financial preferences."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Profile */}
          <Card className="space-y-4">
            <div>
              <h2 className="heading-section text-[var(--text-primary)]">User profile</h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                Displayed in the workspace sidebar and exported reports.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="settings-fullName"
                label="Display name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                error={errors.fullName}
                shakeKey={shakeKey}
                maxLength={80}
              />

              <InputField
                id="settings-email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="name@example.com"
                error={errors.email}
                shakeKey={shakeKey}
              />
            </div>
          </Card>

          {/* Currency & Financial Preferences */}
          <Card className="space-y-4">
            <div>
              <h2 className="heading-section text-[var(--text-primary)]">
                Currency &amp; financial preferences
              </h2>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                Indonesian Rupiah (IDR) is configured as the primary currency.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <SelectField
                id="settings-currency"
                label="Display currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </SelectField>

              <InputField
                id="settings-monthlyBudget"
                label={`Monthly budget (${currency})`}
                prefixText={CURRENCIES[currency].symbol}
                inputMode="numeric"
                value={budgetText}
                onChange={(e) => {
                  setBudgetText(e.target.value);
                  if (errors.monthlyBudget) {
                    setErrors((prev) => ({ ...prev, monthlyBudget: undefined }));
                  }
                }}
                error={errors.monthlyBudget}
                shakeKey={shakeKey}
              />

              <InputField
                id="settings-savingsTargetRate"
                label="Target savings rate (%)"
                type="number"
                min={0}
                max={100}
                value={savingsRateText}
                onChange={(e) => {
                  setSavingsRateText(e.target.value);
                  if (errors.savingsTargetRate) {
                    setErrors((prev) => ({ ...prev, savingsTargetRate: undefined }));
                  }
                }}
                error={errors.savingsTargetRate}
                shakeKey={shakeKey}
              />
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
              <Toggle
                id="settings-compactNumbers"
                label="Use compact currency on summary cards"
                description="Show shortened values like Rp 18,5jt on KPI cards (hover reveals the exact amount)."
                checked={compactNumbers}
                onChange={setCompactNumbers}
              />
              <Toggle
                id="settings-showBudgetAlerts"
                label="Show monthly budget alerts"
                description="Highlight a warning banner on the Dashboard when expenses reach 85% of your monthly budget."
                checked={showBudgetAlerts}
                onChange={setShowBudgetAlerts}
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs text-[var(--status-expense-text)]">
                {submitError}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save settings'}
              </Button>
            </div>
          </Card>
        </form>

        {/* Data & Storage Sidebar */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-2.5">
              {storageMode === 'supabase' ? (
                <Database className="h-5 w-5 text-[var(--status-income-text)]" aria-hidden="true" />
              ) : (
                <HardDrive className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
              )}
              <h2 className="heading-section text-[var(--text-primary)]">
                {storageMode === 'supabase' ? 'Supabase connected' : 'Local Workspace Mode'}
              </h2>
            </div>

            {storageMode === 'supabase' ? (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Your transactions, savings goals, and preferences sync securely with your Supabase
                PostgreSQL database via Row Level Security.
              </p>
            ) : (
              <div className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                <p>
                  Your data is saved locally in your browser&apos;s{' '}
                  <code className="rounded bg-[var(--bg-canvas)] px-1.5 py-0.5 text-xs text-[var(--text-primary)]">
                    localStorage
                  </code>{' '}
                  with realistic IDR sample data.
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Ready for cloud sync? Run{' '}
                  <code className="text-[var(--text-secondary)]">supabase/schema.sql</code> in
                  Supabase and add{' '}
                  <code className="text-[var(--text-secondary)]">VITE_SUPABASE_URL</code> and{' '}
                  <code className="text-[var(--text-secondary)]">VITE_SUPABASE_ANON_KEY</code> to{' '}
                  <code className="text-[var(--text-secondary)]">.env.local</code>.
                </p>
              </div>
            )}

            {storageMode === 'supabase' && onSignOut && (
              <Button variant="secondary" onClick={onSignOut} className="w-full">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="heading-section text-[var(--text-primary)]">Data management</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Export a CSV backup, clear your transaction history, or restore the sample dataset.
            </p>
            <div className="space-y-2.5 pt-1">
              <Button
                variant="secondary"
                onClick={handleExportCsv}
                disabled={transactions.length === 0}
                className="w-full"
              >
                <Download className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
                Export transactions CSV
              </Button>

              <Button
                variant="ghost"
                onClick={() => setConfirmResetTxOpen(true)}
                disabled={transactions.length === 0}
                className="w-full text-[var(--status-expense-text)] hover:bg-[var(--status-expense-soft)]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
                <span>
                  Reset Transaction History{' '}
                  <span className="num opacity-80">({transactions.length})</span>
                </span>
              </Button>

              {storageMode === 'local' && (
                <div className="border-t border-[var(--border-subtle)] pt-2.5">
                  <Button
                    variant="ghost"
                    onClick={() => setConfirmResetOpen(true)}
                    className="w-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
                    Reset sample data
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <ResetTransactionsModal
        open={confirmResetTxOpen}
        transactionCount={transactions.length}
        onClose={() => setConfirmResetTxOpen(false)}
        onExportBackup={handleExportCsv}
        onConfirmReset={onResetTransactionHistory}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          void onResetDemoData();
        }}
        title="Reset sample workspace?"
        description="This replaces all locally stored transactions, goals, and settings with the default Indonesian Rupiah sample dataset."
        confirmLabel="Reset sample data"
      />
    </div>
  );
}
