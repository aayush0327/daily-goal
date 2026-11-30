-- Body measurements in cm: one row per user per date; a column left empty was not measured
create table public.measurements (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  date       date not null,
  chest      numeric(5, 1) check (chest  between 10 and 300),
  waist      numeric(5, 1) check (waist  between 10 and 300),
  belly      numeric(5, 1) check (belly  between 10 and 300),
  hips       numeric(5, 1) check (hips   between 10 and 300),
  arms       numeric(5, 1) check (arms   between 10 and 300),
  thighs     numeric(5, 1) check (thighs between 10 and 300),
  neck       numeric(5, 1) check (neck   between 10 and 300),
  created_at timestamptz not null default now(),
  primary key (user_id, date)
);

alter table public.measurements enable row level security;

create policy "own measurements" on public.measurements
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.measurements to authenticated;

-- Make the API see the new table right away
notify pgrst, 'reload schema';
