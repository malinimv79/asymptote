-- =============================================
-- Asymptote Habit Tracker — Supabase Schema
-- Run this in your Supabase SQL Editor
-- =============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Categories table
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#a855f7',
  created_at timestamptz default now()
);

alter table public.categories enable row level security;
create policy "Users manage their own categories"
  on public.categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Habits table
create table if not exists public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  color text not null default '#a855f7',
  icon text not null default '🎯',
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  target_days integer[] not null default '{0,1,2,3,4,5,6}',
  reminder_time text,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

alter table public.habits enable row level security;
create policy "Users manage their own habits"
  on public.habits for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Habit completions table
create table if not exists public.habit_completions (
  id uuid primary key default uuid_generate_v4(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  completed_at timestamptz default now(),
  unique(habit_id, date)
);

alter table public.habit_completions enable row level security;
create policy "Users manage completions for their habits"
  on public.habit_completions for all
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = auth.uid()
    )
  );

-- Journal entries table
create table if not exists public.journal_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  content text not null,
  mood integer not null check (mood between 1 and 5),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

alter table public.journal_entries enable row level security;
create policy "Users manage their own journal entries"
  on public.journal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Indexes for performance
create index if not exists idx_habit_completions_habit_id on public.habit_completions(habit_id);
create index if not exists idx_habit_completions_date on public.habit_completions(date);
create index if not exists idx_habits_user_id on public.habits(user_id);
create index if not exists idx_journal_entries_user_date on public.journal_entries(user_id, date);

-- Grant API access to authenticated users (required since PostgREST auto_expose_new_tables default changed)
grant usage on schema public to anon, authenticated;
grant all on public.categories to authenticated;
grant all on public.habits to authenticated;
grant all on public.habit_completions to authenticated;
grant all on public.journal_entries to authenticated;
