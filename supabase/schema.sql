-- ovo — Supabase PostgreSQL Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor

-- Enable UUID generation if needed
create extension if not exists "pgcrypto";

-- 1. Daily Tasks
create table if not exists public.daily_tasks (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 240),
  note text,
  date date not null,
  time text,
  category text not null default 'کار',
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_daily_tasks_user_date on public.daily_tasks (user_id, date);

-- 2. Future Tasks
create table if not exists public.future_tasks (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 240),
  note text,
  target_date date not null,
  category text not null default 'شخصی',
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_future_tasks_user_date on public.future_tasks (user_id, target_date);

-- 3. Financial Transactions (Income & Expenses)
create table if not exists public.transactions (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  title text not null check (char_length(title) <= 240),
  amount bigint not null check (amount > 0),
  category text not null,
  date date not null,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_date on public.transactions (user_id, date);

-- 4. Goals & Milestones
create table if not exists public.goals (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 240),
  description text,
  category text not null default 'شخصی',
  start_date date not null,
  end_date date not null,
  milestones jsonb not null default '[]'::jsonb,
  color_accent text not null default 'sky' check (color_accent in ('sky', 'teal', 'indigo', 'amber', 'rose')),
  created_at timestamptz not null default now()
);

create index if not exists idx_goals_user_end_date on public.goals (user_id, end_date);

-- 5. Reminders
create table if not exists public.reminders (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 240),
  note text,
  time text not null,
  date date not null,
  repeat text not null default 'daily' check (repeat in ('once', 'daily', 'weekly')),
  enabled boolean not null default true,
  last_triggered_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_reminders_user_enabled on public.reminders (user_id, enabled);

-- 6. Notifications
create table if not exists public.notifications (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 240),
  message text not null,
  timestamp timestamptz not null default now(),
  read boolean not null default false,
  kind text not null default 'system' check (kind in ('reminder', 'milestone', 'system'))
);

create index if not exists idx_notifications_user_ts on public.notifications (user_id, timestamp desc);

-- Enable Row Level Security (RLS) on every table
alter table public.daily_tasks enable row level security;
alter table public.future_tasks enable row level security;
alter table public.transactions enable row level security;
alter table public.goals enable row level security;
alter table public.reminders enable row level security;
alter table public.notifications enable row level security;

-- Authenticated per-user ownership policies
create policy "Users manage own daily_tasks"
  on public.daily_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own future_tasks"
  on public.future_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own transactions"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own goals"
  on public.goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own reminders"
  on public.reminders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own notifications"
  on public.notifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
