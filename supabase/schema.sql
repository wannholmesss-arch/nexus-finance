-- ============================================================================
-- Nexus Finance — Supabase PostgreSQL Schema
-- ============================================================================
-- Run this entire file in the Supabase SQL Editor (Dashboard → SQL Editor).
--
-- Why store money as BIGINT instead of FLOAT/DOUBLE?
-- Floating-point numbers can introduce rounding errors (e.g. 0.1 + 0.2 = 0.30000000000000004).
-- Indonesian Rupiah (IDR) uses whole-number amounts, so BIGINT gives exact math
-- with zero rounding drift and supports values up to ~9 quadrillion Rupiah.
--
-- Security:
-- Every table enables Row Level Security (RLS) so each authenticated user can
-- ONLY read, insert, update, and delete their own records.
-- ============================================================================

-- Enable UUID generation (usually enabled by default on Supabase)
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: Automatically update `updated_at` timestamp on row edits
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (1-to-1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  full_name           text not null default 'Nexus User' check (char_length(trim(full_name)) between 1 and 80),
  email               text not null default '',
  currency            text not null default 'IDR' check (currency in ('IDR', 'USD', 'SGD')),
  monthly_budget      bigint not null default 12000000 check (monthly_budget >= 0),
  savings_target_rate integer not null default 25 check (savings_target_rate between 0 and 100),
  compact_numbers     boolean not null default false,
  show_budget_alerts  boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'User'), '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. TRANSACTIONS (income & expense entries)
-- ----------------------------------------------------------------------------
create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  type        text not null check (type in ('income', 'expense')),
  amount      bigint not null check (amount > 0 and amount <= 999999999999999),
  category    text not null check (char_length(trim(category)) between 1 and 50),
  title       text not null check (char_length(trim(title)) between 1 and 120),
  notes       text not null default '' check (char_length(notes) <= 500),
  occurred_at date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Fast lookups for dashboard summaries, history filtering, and monthly charts
create index if not exists idx_transactions_user_date
  on public.transactions (user_id, occurred_at desc, created_at desc);

create index if not exists idx_transactions_user_type_category
  on public.transactions (user_id, type, category);

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

alter table public.transactions enable row level security;

create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. GOALS (savings targets & deadlines)
-- ----------------------------------------------------------------------------
create table if not exists public.goals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name           text not null check (char_length(trim(name)) between 1 and 80),
  target_amount  bigint not null check (target_amount > 0 and target_amount <= 999999999999999),
  current_amount bigint not null default 0 check (current_amount >= 0 and current_amount <= 999999999999999),
  deadline       date not null,
  category       text not null check (char_length(trim(category)) between 1 and 50),
  notes          text not null default '' check (char_length(notes) <= 400),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists idx_goals_user_deadline
  on public.goals (user_id, deadline asc);

drop trigger if exists goals_set_updated_at on public.goals;
create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;

create policy "Users can view own goals"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "Users can insert own goals"
  on public.goals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own goals"
  on public.goals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own goals"
  on public.goals for delete
  using (auth.uid() = user_id);
