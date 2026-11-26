-- Let signed-in users reach the tables through the API.
-- Row-level security still limits each user to their own rows.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.entries   to authenticated;
grant select, insert, update, delete on public.settings  to authenticated;
grant select, insert, update, delete on public.day_goals to authenticated;
