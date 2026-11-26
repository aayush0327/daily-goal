-- Weight log: one value per user per date
create table public.weights (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  date       date not null,
  kg         numeric(5, 1) not null check (kg >= 20 and kg <= 400),
  created_at timestamptz not null default now(),
  primary key (user_id, date)
);

alter table public.weights enable row level security;

create policy "own weights" on public.weights
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.weights to authenticated;

-- Make the API see the new table right away
notify pgrst, 'reload schema';
