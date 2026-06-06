-- Todos table
create table if not exists public.todos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date,
  created_at timestamptz default now()
);

alter table public.todos enable row level security;
create policy "Users manage their own todos"
  on public.todos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists idx_todos_user_id on public.todos(user_id);
create index if not exists idx_todos_completed on public.todos(completed);

grant all on public.todos to authenticated;
