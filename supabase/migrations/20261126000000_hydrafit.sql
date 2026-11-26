-- Hydrafit schema. Run in the Supabase SQL editor (or `supabase db push`).

create table public.entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  date       date not null,
  type       text not null check (type in ('water', 'protein', 'gym', 'walk', 'cheat_meal')),
  amount     integer not null default 0 check (amount >= 0 and amount <= 10000),
  created_at timestamptz not null default now()
);

create index entries_user_date_idx on public.entries (user_id, date);

create table public.settings (
  user_id        uuid primary key default auth.uid() references auth.users on delete cascade,
  water_goal_ml  integer not null default 5000 check (water_goal_ml > 0),
  protein_goal_g integer not null default 50 check (protein_goal_g > 0)
);

create table public.day_goals (
  user_id        uuid not null default auth.uid() references auth.users on delete cascade,
  date           date not null,
  water_goal_ml  integer not null check (water_goal_ml > 0),
  protein_goal_g integer not null check (protein_goal_g > 0),
  primary key (user_id, date)
);

alter table public.entries   enable row level security;
alter table public.settings  enable row level security;
alter table public.day_goals enable row level security;

create policy "own entries" on public.entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "own settings" on public.settings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "own day goals" on public.day_goals
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
