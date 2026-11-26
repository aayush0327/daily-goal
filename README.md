# Hydrafit

A personal daily tracker for gym, water, a 5 km walk and protein, with a weekly cheat meal. Built with Next.js, Tailwind, shadcn/ui, Recharts and Supabase, and deployed on Vercel. It works on phones and can be added to the home screen.

## Setup

1. **Create the database tables.** In your Supabase project, open the **SQL Editor**, paste the contents of [`supabase/migrations/20261126000000_hydrafit.sql`](supabase/migrations/20261126000000_hydrafit.sql) and run it.
2. **Create your login.** Go to **Authentication → Users → Add user**, enter your email and password, and tick **Auto confirm user**. There's no sign-up page, so this is the only account.
3. **Add your keys.** Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
4. **Run it.**
   ```
   npm install
   npm run dev
   ```
   Open http://localhost:3000 and sign in.

## Deploy to Vercel

Import the repo on vercel.com and add the same two environment variables under **Settings → Environment Variables**.

## On your phone

Open the deployed URL and add the app to your home screen:
- **iPhone:** Safari → Share → **Add to Home Screen**
- **Android:** Chrome → ⋮ → **Add to Home screen**

It then opens full-screen like a normal app.

## How it works

- **Mon–Sat tasks:** gym, water, 5 km walk and protein. **Sunday:** water and protein only.
- **Daily %:** the average of each task's progress. Water and protein count partially; gym and walk count as done or not done.
- **Cheat meal:** 1 per week, Monday to Sunday. You can log more; the app shows that you've gone over.
- **Past days:** pick any earlier date to view it, and add or delete entries for that day.
- **Goals:** water and protein goals are set in Settings. Changes apply from today, and earlier days keep the goals they had.

## Tests

```
npm test
```

Covers the tracker logic in `src/lib/tracker` (Sunday rule, percentages, cheat-meal week, streaks, India-time dates).
