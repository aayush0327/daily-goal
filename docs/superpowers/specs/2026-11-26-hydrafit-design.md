# Hydrafit — Design Spec

Date: 2026-11-26

A personal daily habit tracker for a fixed set of tasks, styled as a dark dashboard (progress ring, task cards, stats). Single user, deployed on Vercel, data in Supabase.

## Stack

Next.js 16 (App Router, `src/`), TypeScript, Tailwind CSS v4, shadcn/ui, Recharts, Supabase (`@supabase/ssr`), hosted on Vercel.

## Tasks

| Task | Type | Default goal | Days |
|---|---|---|---|
| Gym | done / not done | — | Mon–Sat |
| Water | amount in ml | 5,000 ml | Every day |
| 5 km walk | done / not done | — | Mon–Sat |
| Protein | amount in g | 50 g | Every day |

- Sunday shows only Water and Protein.
- Water quick-add: +250, +500, +1000 ml, plus a custom amount field.
- Protein quick-add: +10, +20, +30 g, plus a custom amount field.
- Water and protein goals are editable in Settings. Gym and walk have no settings.
- Tasks are fixed; there is no UI for adding new tasks.

## Daily percentage

- Each task scheduled for the day contributes a progress value from 0 to 1:
  - Water / Protein: `min(total / goal, 1)`
  - Gym / Walk: `1` if marked done, else `0`
- Day percentage = average of the scheduled tasks' progress, rounded to a whole number.
- Example (weekday): gym done, water 2,500/5,000, walk not done, protein 50/50 → (1 + 0.5 + 0 + 1) / 4 = 63%.

## Goal history

- Changing a goal in Settings never changes how past days are scored.
- The `day_goals` row for a date is created the first time any entry is logged for that date, copying the current settings.
- A date with no `day_goals` row uses the current settings for display. Such a day has no entries, so it shows 0%.

## Cheat meal

- Weekly allowance: 1, with the week running Monday to Sunday.
- "Use cheat meal" logs a `cheat_meal` entry on the selected date. It can be used any day, any number of times.
- The card shows `used / 1 this week`. At 1 it shows "Cheat meal used this week". Above 1 it shows "Already used your cheat meal (N logged this week)" in a warning style. Logging is never blocked.
- Cheat meals do not affect the daily percentage.

## Motivational quotes

- A built-in list of about 30 short quotes, stored in the code with no external API.
- When a task goes from incomplete to complete (gym/walk marked done, or a water/protein total reaching its goal), a toast shows a random quote.
- When the day reaches 100%, a distinct celebration message is shown instead.
- The progress ring always shows a short status line based on the percentage (e.g. 0%: "Let's get started", 50–99%: "You're almost there", 100%: "All done today").

## Dates

- "Today" is computed in the Asia/Kolkata (IST) time zone.
- Any date (today or past) can be selected. Past dates behave exactly like today: entries can be added and deleted. Future dates cannot be selected.

## Screens

1. **Login** (`/login`): Supabase email + password sign-in. There is no public sign-up page; the single account is created in the Supabase dashboard. All other routes redirect to `/login` when signed out.
2. **Day view** (`/`, with optional `?date=YYYY-MM-DD`):
   - Date switcher (previous / next / pick).
   - Progress ring with percentage, "N of M tasks done", and status line.
   - One card per scheduled task.
   - Cheat meal card.
   - Entry log for the date (time, type, amount), each entry with a delete button.
3. **History** (`/history`):
   - Month calendar with each day colored by its percentage; clicking a day opens the Day view for that date.
   - Last-7-days bar chart (Recharts).
   - Stats: current streak and best streak (consecutive days at 100%), plus the 7-day average percentage.
4. **Settings** (`/settings`): water goal (ml) and protein goal (g), plus sign out.

## Data model (Supabase Postgres)

```sql
entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users default auth.uid(),
  date        date not null,
  type        text not null check (type in ('water','protein','gym','walk','cheat_meal')),
  amount      integer not null default 0,   -- ml for water, g for protein, 0 otherwise
  created_at  timestamptz not null default now()
)
index on (user_id, date)

settings (
  user_id        uuid primary key references auth.users default auth.uid(),
  water_goal_ml  integer not null default 5000 check (water_goal_ml > 0),
  protein_goal_g integer not null default 50 check (protein_goal_g > 0)
)

day_goals (
  user_id        uuid references auth.users default auth.uid(),
  date           date,
  water_goal_ml  integer not null,
  protein_goal_g integer not null,
  primary key (user_id, date)
)
```

- Row-level security is on for all three tables, with policies allowing only `user_id = auth.uid()`.
- Gym and walk are "done" when at least one entry of that type exists for the date. Un-marking deletes those entries.
- The schema is kept as a SQL migration file in the repo (`supabase/migrations/`).

## Code structure

- `src/lib/tracker/` — pure logic with no I/O, unit-tested:
  - `schedule.ts`: tasks scheduled for a date (Sunday rule)
  - `progress.ts`: per-task progress and day percentage
  - `week.ts`: Monday–Sunday week range and cheat meal count
  - `streaks.ts`: current and best streak
  - `dates.ts`: IST "today" and date helpers
  - `quotes.ts`: the quote list and status lines
- `src/lib/data/` — Supabase reads and writes (entries, settings, day goals), used from Server Components and Server Actions.
- `src/app/(app)/` — authenticated pages (day view, history, settings).
- `src/app/login/` — the login page.
- `src/components/` — `ProgressRing`, `AmountTaskCard`, `CheckTaskCard`, `CheatMealCard`, `EntryLog`, `DateSwitcher`, `HistoryCalendar`, `WeeklyChart`.
- Mutations are Server Actions that revalidate the page; toasts use shadcn's Sonner component.

## Error handling

- Amount inputs accept whole numbers from 1 to 10,000 only; anything else shows an inline error.
- Failed Server Actions show an error toast, and the UI stays on its last saved state.
- A missing `settings` row is created with the defaults on first load.

## Testing

- Unit tests (Vitest) for everything in `src/lib/tracker/`: Sunday scheduling, percentage capping, the week boundary on Sunday/Monday, streak calculation, and IST date rollover.
- The UI and Supabase calls are checked manually in development.

## Out of scope

Reminders, PDF export, adding custom tasks, multiple users, offline mode.
