import type {
  FinancialGoal,
  Transaction,
  UserProfile,
  WorkspaceSnapshot,
} from '../types/finance';

function formatYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function monthDay(monthsAgo: number, day: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(day, Math.max(1, monthsAgo === 0 ? Math.min(day, now.getDate()) : lastDay));
  return formatYmd(new Date(target.getFullYear(), target.getMonth(), clampedDay));
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatYmd(d);
}

/**
 * Realistic Indonesian Rupiah (IDR) seed workspace for Local Workspace Mode.
 * Dates are anchored relative to the current month so dashboards, trend charts,
 * and goal countdowns always show rich, up-to-date data on first launch.
 */
export function createSeedWorkspace(): WorkspaceSnapshot {
  const nowIso = new Date().toISOString();

  const tx = (
    id: string,
    type: 'income' | 'expense',
    amount: number,
    category: string,
    title: string,
    notes: string,
    monthsAgo: number,
    day: number,
  ): Transaction => ({
    id,
    type,
    amount,
    category,
    title,
    notes,
    occurredAt: monthDay(monthsAgo, day),
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  const transactions: Transaction[] = [
    // Current month (0)
    tx('tx-001', 'income', 18500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 0, 1),
    tx('tx-002', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 0, 2),
    tx('tx-003', 'expense', 680000, 'Utilities', 'Electricity & fiber Wi-Fi', 'PLN token and 100Mbps home internet', 0, 3),
    tx('tx-004', 'expense', 1420000, 'Groceries', 'Weekly supermarket run', 'Fresh produce, poultry, and pantry items', 0, 4),
    tx('tx-005', 'income', 4750000, 'Freelance', 'Design system audit', 'Component review for fintech client', 0, 6),
    tx('tx-006', 'expense', 460000, 'Transport', 'Fuel & MRT pass', 'Monthly commuter top-up', 0, 7),
    tx('tx-007', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Music, cloud storage, dev tooling', 0, 9),
    tx('tx-008', 'expense', 590000, 'Dining', 'Weekend dinner with team', 'Japanese ramen & coffee', 0, 11),
    tx('tx-009', 'expense', 840000, 'Shopping', 'Running shoes', 'Replacement pair for morning jogs', 0, 13),
    tx('tx-010', 'expense', 275000, 'Healthcare', 'Dental check-up', 'Routine scaling and consultation', 0, 15),
    tx('tx-011', 'expense', 350000, 'Education', 'TypeScript deep-dive course', 'Online workshop ticket', 0, 17),
    tx('tx-012', 'income', 950000, 'Investments', 'Mutual fund dividend', 'Monthly money-market distribution', 0, 18),

    // 1 month ago
    tx('tx-101', 'income', 18500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 1, 1),
    tx('tx-102', 'income', 3200000, 'Freelance', 'Landing page build', 'Marketing site for local café brand', 1, 14),
    tx('tx-103', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 1, 2),
    tx('tx-104', 'expense', 1580000, 'Groceries', 'Monthly groceries', 'Supermarket & specialty goods', 1, 6),
    tx('tx-105', 'expense', 710000, 'Utilities', 'Electricity & fiber Wi-Fi', 'PLN token and internet bill', 1, 5),
    tx('tx-106', 'expense', 520000, 'Transport', 'Ride-hailing & fuel', 'Client visits and commute', 1, 12),
    tx('tx-107', 'expense', 1120000, 'Dining', 'Family lunch & cafés', 'Weekend dining across the month', 1, 18),
    tx('tx-108', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Recurring SaaS subscriptions', 1, 9),
    tx('tx-109', 'expense', 640000, 'Entertainment', 'Concert tickets', 'Live acoustic session in Kemang', 1, 22),

    // 2 months ago
    tx('tx-201', 'income', 18500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 2, 1),
    tx('tx-202', 'income', 2500000, 'Bonus', 'Quarterly performance bonus', 'Q3 delivery milestone', 2, 20),
    tx('tx-203', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 2, 2),
    tx('tx-204', 'expense', 1390000, 'Groceries', 'Monthly groceries', 'Fresh food and household supplies', 2, 8),
    tx('tx-205', 'expense', 690000, 'Utilities', 'Electricity & fiber Wi-Fi', 'PLN token and internet bill', 2, 4),
    tx('tx-206', 'expense', 480000, 'Transport', 'Fuel & tolls', 'Weekend trip and daily commute', 2, 11),
    tx('tx-207', 'expense', 1850000, 'Shopping', 'Mechanical keyboard', 'Ergonomic workstation upgrade', 2, 15),
    tx('tx-208', 'expense', 780000, 'Dining', 'Restaurants & coffee', 'Work lunches and dinners', 2, 19),
    tx('tx-209', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Recurring SaaS subscriptions', 2, 9),

    // 3 months ago
    tx('tx-301', 'income', 17500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 3, 1),
    tx('tx-302', 'income', 1800000, 'Freelance', 'Accessibility audit', 'WCAG review for e-commerce app', 3, 16),
    tx('tx-303', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 3, 2),
    tx('tx-304', 'expense', 1620000, 'Groceries', 'Monthly groceries', 'Bulk pantry restock', 3, 7),
    tx('tx-305', 'expense', 660000, 'Utilities', 'Electricity & fiber Wi-Fi', 'Monthly utility bills', 3, 5),
    tx('tx-306', 'expense', 950000, 'Healthcare', 'Lab check-up', 'Annual health screening panel', 3, 14),
    tx('tx-307', 'expense', 840000, 'Dining', 'Dinners & takeout', 'Weeknights and weekends', 3, 21),
    tx('tx-308', 'expense', 410000, 'Transport', 'Fuel & MRT pass', 'Monthly commute', 3, 10),
    tx('tx-309', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Recurring SaaS subscriptions', 3, 9),

    // 4 months ago
    tx('tx-401', 'income', 17500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 4, 1),
    tx('tx-402', 'income', 820000, 'Investments', 'Bond coupon payout', 'SBR government retail bond yield', 4, 10),
    tx('tx-403', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 4, 2),
    tx('tx-404', 'expense', 1480000, 'Groceries', 'Monthly groceries', 'Supermarket & local market', 4, 6),
    tx('tx-405', 'expense', 640000, 'Utilities', 'Electricity & fiber Wi-Fi', 'Monthly utility bills', 4, 4),
    tx('tx-406', 'expense', 1200000, 'Education', 'Cloud architecture books', 'Reference books and practice labs', 4, 13),
    tx('tx-407', 'expense', 670000, 'Dining', 'Cafés & lunch spots', 'Team lunches and coffee', 4, 17),
    tx('tx-408', 'expense', 430000, 'Transport', 'Fuel & parking', 'Monthly commute', 4, 12),
    tx('tx-409', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Recurring SaaS subscriptions', 4, 9),

    // 5 months ago
    tx('tx-501', 'income', 17500000, 'Salary', 'Monthly salary', 'Product engineering payroll', 5, 1),
    tx('tx-502', 'income', 2900000, 'Freelance', 'Dashboard prototype', 'Interactive Figma & React mockup', 5, 19),
    tx('tx-503', 'expense', 3500000, 'Housing', 'Apartment rent', 'South Jakarta studio monthly lease', 5, 2),
    tx('tx-504', 'expense', 1520000, 'Groceries', 'Monthly groceries', 'Household staples and produce', 5, 7),
    tx('tx-505', 'expense', 655000, 'Utilities', 'Electricity & fiber Wi-Fi', 'Monthly utility bills', 5, 5),
    tx('tx-506', 'expense', 540000, 'Entertainment', 'Cinema & weekend outings', 'Movies and bowling', 5, 16),
    tx('tx-507', 'expense', 890000, 'Dining', 'Weekend dining', 'Seafood dinner & brunch', 5, 20),
    tx('tx-508', 'expense', 460000, 'Transport', 'Fuel & tolls', 'Monthly commute', 5, 11),
    tx('tx-509', 'expense', 315000, 'Subscriptions', 'Cloud & productivity tools', 'Recurring SaaS subscriptions', 5, 9),
  ];

  const goals: FinancialGoal[] = [
    {
      id: 'goal-001',
      name: 'Emergency Fund',
      targetAmount: 60000000,
      currentAmount: 42500000,
      deadline: daysFromNow(165),
      category: 'Emergency',
      notes: 'Six months of core living expenses held in a liquid money-market account.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'goal-002',
      name: 'Kyoto Autumn Trip',
      targetAmount: 25000000,
      currentAmount: 14800000,
      deadline: daysFromNow(240),
      category: 'Travel',
      notes: 'Return flights, ryokan stay, JR pass, and food budget for 8 days.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'goal-003',
      name: 'Workstation Upgrade',
      targetAmount: 32000000,
      currentAmount: 26400000,
      deadline: daysFromNow(26),
      category: 'Tech',
      notes: 'Laptop upgrade to speed up local builds and freelance design work.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'goal-004',
      name: 'Index Fund Starter',
      targetAmount: 50000000,
      currentAmount: 18500000,
      deadline: daysFromNow(360),
      category: 'Investment',
      notes: 'Long-term diversified equity portfolio allocation.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const profile: UserProfile = {
    fullName: 'Raka Pratama',
    email: 'raka.pratama@example.com',
    currency: 'IDR',
    monthlyBudget: 12000000,
    savingsTargetRate: 30,
    compactNumbers: false,
    showBudgetAlerts: true,
    updatedAt: nowIso,
  };

  return { transactions, goals, profile };
}
