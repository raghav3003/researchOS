This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Supabase setup (Phase 5)

Supabase is the source of truth for tasks, resources, projects, goals, and
sprints. The dashboard and the derived reminder center read live Supabase data.

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...                 # Project Settings → API → Project URL
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...      # Project Settings → API → publishable key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

   The legacy `anon` JWT also works via `NEXT_PUBLIC_SUPABASE_ANON_KEY` if you
   prefer that naming.

   The service role key is **not** used by the frontend — leave it out of any
   `NEXT_PUBLIC_*` variable.

3. Apply the database schema: open the Supabase Dashboard → **SQL Editor** → New
   query, paste the contents of `supabase/migrations/001_initial_schema.sql`,
   and **Run**. This creates the tables, Row-Level Security policies, and
   `updated_at` triggers. (If you have the Supabase CLI configured you can run
   the migration that way instead.)

4. In **Authentication → Providers**, ensure Email is enabled. For quick local
   testing you may disable "Confirm email" so sign-up logs in immediately.

5. Run the dev server and visit `/login` to sign up.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
