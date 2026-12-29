import { useEffect, useState, type ReactNode } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Target,
  BarChart3,
  Settings,
  Menu,
  X,
  Database,
  HardDrive,
} from 'lucide-react';
import type { PageId, StorageMode, UserProfile } from '../../types/finance';
import { Button } from '../ui/Button';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  profile: UserProfile;
  storageMode: StorageMode;
  children: ReactNode;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({
  activePage,
  onNavigate,
  profile,
  storageMode,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-solid)] text-white shadow-sm"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 17V7l7 10V7" />
              <path d="M16 17V7h3.5" />
              <path d="M16 12h2.5" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight tracking-[-0.01em] text-[var(--text-primary)] truncate">
              Nexus Finance
            </p>
            <p className="text-[0.6875rem] leading-tight text-[var(--text-muted)]">
              Personal Wealth
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </div>

      {/* Navigation links */}
      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectPage(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`btn-press flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium cursor-pointer text-start ${
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                  : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                className="h-[18px] w-[18px] shrink-0"
                aria-hidden="true"
                strokeWidth={isActive ? 2 : 1.75}
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Storage indicator + profile summary */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-3 space-y-3">
        <div
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
            storageMode === 'supabase'
              ? 'bg-[var(--status-income-soft)] text-[var(--status-income-text)]'
              : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
          }`}
        >
          {storageMode === 'supabase' ? (
            <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
          ) : (
            <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
          )}
          <span className="min-w-0 truncate font-medium">
            {storageMode === 'supabase' ? 'Supabase connected' : 'Local Workspace Mode'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleSelectPage('settings')}
          className="btn-press flex w-full items-center gap-3 rounded-xl px-2 py-2 text-start hover:bg-[var(--bg-surface-hover)] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-text)] border border-[var(--accent-border)]"
          >
            {getInitials(profile.fullName)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[var(--text-primary)]">
              {profile.fullName}
            </span>
            <span className="block truncate text-xs text-[var(--text-muted)]">
              {profile.currency} · {profile.email || 'Local profile'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Skip link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--accent-solid)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:start-0 lg:flex lg:w-64 lg:flex-col bg-[var(--bg-sidebar)] border-e border-[var(--border-subtle)]">
        {navContent}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="-ms-2"
          >
            <Menu className="h-5 w-5" aria-hidden="true" strokeWidth={1.75} />
          </Button>
          <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
            Nexus Finance
          </span>
        </div>
        <span className="shrink-0 rounded-md bg-[var(--bg-surface-elevated)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] border border-[var(--border-subtle)]">
          {profile.currency}
        </span>
      </div>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[var(--bg-backdrop)] backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col bg-[var(--bg-sidebar)] border-e border-[var(--border-strong)] overscroll-contain shadow-2xl"
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-[100dvh] lg:ps-64 focus:outline-none"
      >
        <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
