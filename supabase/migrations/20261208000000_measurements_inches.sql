-- Body measurements switch from centimetres to inches.
-- Converts every saved value (cm / 2.54, one decimal) and updates the allowed range to 4–120 in.
-- Run ONCE: running it twice would divide the values again.
begin;

alter table public.measurements
  drop constraint if exists measurements_chest_check,
  drop constraint if exists measurements_waist_check,
  drop constraint if exists measurements_belly_check,
  drop constraint if exists measurements_hips_check,
  drop constraint if exists measurements_arms_check,
  drop constraint if exists measurements_thighs_check,
  drop constraint if exists measurements_neck_check;

update public.measurements set
  chest  = round(chest  / 2.54, 1),
  waist  = round(waist  / 2.54, 1),
  belly  = round(belly  / 2.54, 1),
  hips   = round(hips   / 2.54, 1),
  arms   = round(arms   / 2.54, 1),
  thighs = round(thighs / 2.54, 1),
  neck   = round(neck   / 2.54, 1);

alter table public.measurements
  add constraint measurements_chest_check  check (chest  between 4 and 120),
  add constraint measurements_waist_check  check (waist  between 4 and 120),
  add constraint measurements_belly_check  check (belly  between 4 and 120),
  add constraint measurements_hips_check   check (hips   between 4 and 120),
  add constraint measurements_arms_check   check (arms   between 4 and 120),
  add constraint measurements_thighs_check check (thighs between 4 and 120),
  add constraint measurements_neck_check   check (neck   between 4 and 120);

comment on table public.measurements is 'Body measurements in inches';

commit;

notify pgrst, 'reload schema';
