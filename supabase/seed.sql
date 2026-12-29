-- ============================================================================
-- Nexus Finance — Optional Sample Seed Data (Supabase SQL Editor)
-- ============================================================================
-- Replace `'00000000-0000-0000-0000-000000000000'` with your real user UUID
-- from Supabase Dashboard → Authentication → Users before running this script.
-- ============================================================================

/*
do $$
declare
  demo_user_id uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into public.transactions (user_id, type, amount, category, title, notes, occurred_at)
  values
    (demo_user_id, 'income',  18500000, 'Salary',        'Monthly salary',             'Tech company payroll',        date_trunc('month', now())::date + 0),
    (demo_user_id, 'income',   4500000, 'Freelance',     'UI audit project',           'Landing page redesign',       date_trunc('month', now())::date + 6),
    (demo_user_id, 'expense',  3500000, 'Housing',       'Apartment rent',             'South Jakarta studio',        date_trunc('month', now())::date + 1),
    (demo_user_id, 'expense',  1450000, 'Groceries',     'Weekly groceries',           'Supermarket & fresh produce', date_trunc('month', now())::date + 3),
    (demo_user_id, 'expense',   680000, 'Utilities',     'Electricity & fiber Wi-Fi',  'PLN token + internet bill',   date_trunc('month', now())::date + 4),
    (demo_user_id, 'expense',   420000, 'Transport',     'Fuel & MRT pass',            'Monthly commute',             date_trunc('month', now())::date + 5),
    (demo_user_id, 'expense',   540000, 'Dining',        'Weekend dinner',             'Dinner with friends',         date_trunc('month', now())::date + 8),
    (demo_user_id, 'expense',   310000, 'Subscriptions', 'Cloud & productivity apps',  'Music, storage, tools',       date_trunc('month', now())::date + 9);

  insert into public.goals (user_id, name, target_amount, current_amount, deadline, category, notes)
  values
    (demo_user_id, 'Emergency Fund',   60000000, 38500000, (now() + interval '180 days')::date, 'Emergency', '6 months of essential living expenses'),
    (demo_user_id, 'Kyoto Autumn Trip', 25000000, 14200000, (now() + interval '240 days')::date, 'Travel',    'Flights, ryokan stay, and rail pass'),
    (demo_user_id, 'MacBook Pro M4',   32000000, 22400000, (now() + interval '120 days')::date, 'Tech',      'Workstation upgrade for freelance work');
end $$;
*/
