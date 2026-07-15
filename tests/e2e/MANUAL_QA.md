# Phase 5.5 — Manual Auth & CRUD QA Checklist

The automated Playwright suite covers the authenticated CRUD flows **when**
`E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` point at a confirmed Supabase user (see
"Running the authenticated suite" below). Use this checklist for the manual
fallback — e.g. when there is no shared test account, when email confirmation is
enforced, or to validate against a fresh Supabase project.

## Prerequisites

- `.env.local` populated with `NEXT_PUBLIC_SUPABASE_URL` and the publishable/anon
  key, and the schema from `supabase/migrations/001_initial_schema.sql` applied.
- A Supabase user that can sign in (create one in the dashboard under
  **Authentication → Users**, or sign up in-app and confirm the email).
- `npm run dev` running on http://localhost:3000.

## Auth

- [ ] Visiting `/login` shows the ResearchOS sign-in form (email, password,
      "Sign in").
- [ ] Visiting `/tasks` (or `/dashboard`, `/resources`, `/projects`, `/goals`,
      `/sprints`, `/analytics`, `/settings`) while signed out redirects to
      `/login`.
- [ ] Signing in with valid credentials lands on `/dashboard`.
- [ ] Signing in with a wrong password shows an inline error and stays on
      `/login`.
- [ ] While signed in, visiting `/login` redirects to `/dashboard`.
- [ ] "Sign out" returns to `/login`, and protected routes redirect again.

## Tasks

- [ ] `/tasks` loads with the "Tasks" heading and a "New task" button.
- [ ] "New task" → fill a title → "Create task" adds the task to the list.
- [ ] The create dialog shows a spinner / disabled buttons while saving.
- [ ] Reloading the page keeps the new task (persisted to Supabase).
- [ ] Toggling the task checkbox marks it done (strikethrough); reloading keeps
      the done state.
- [ ] Changing status via the row's status dropdown persists across reload.
- [ ] Editing a task and saving updates the row; reloading keeps the edit.
- [ ] Deleting a task removes it (confirm dialog) and it stays gone after reload.

## Resources

- [ ] `/resources` → "New resource" → title → "Create resource" adds it.
- [ ] Reload keeps the resource.
- [ ] Reading-status dropdown change persists across reload.

## Projects

- [ ] `/projects` → "New project" → title → "Create project" adds the card.
- [ ] Reload keeps the project.

## Goals

- [ ] `/goals` → "New goal" → title → "Create goal" adds the card.
- [ ] Reload keeps the goal.

## Relationship / delete semantics (regression of Phase 5 decisions)

- [ ] Deleting a **goal** leaves its linked projects in place, now unassigned.
- [ ] Deleting a **project** leaves its linked tasks and resources in place, now
      unassigned.
- [ ] Deleting a **task** or **resource** removes only that item.

## Multi-user isolation (RLS)

- [ ] Data created by user A is not visible when signed in as user B.

## Sprints (Phase 6)

- [ ] `/sprints` loads with the "Sprints" heading and a "New sprint" button.
- [ ] "New sprint" → fill a title → "Create sprint" adds it; it defaults to a
      one-week window starting today and is auto-selected in the detail panel.
- [ ] The left panel groups sprints into Current / Upcoming / Past with a
      progress preview on each card; clicking a card selects it.
- [ ] Editing a sprint (pencil) updates its title/dates/theme/objective.
- [ ] "Assign tasks" → checking a task adds it to the sprint and it appears in
      the detail panel; unchecking (or the row's ✕) removes it.
- [ ] Marking a linked task done raises the sprint progress; skipped tasks are
      excluded from the denominator; progress is `done / non-skipped * 100`.
- [ ] Editing + saving the retrospective persists across reload.
- [ ] Deleting a sprint removes it but leaves the underlying tasks intact.
- [ ] Tasks in the current sprint show a "Sprint" badge on `/tasks`.

## Reminders (Phase 6)

- [ ] `/reminders` loads with the "Reminders" heading.
- [ ] A task due in the past appears under **Overdue**; due today under **Due
      today**; due within 7 days under **Upcoming**.
- [ ] A project with a deadline and at least one linked non-skipped task that is
      behind pace appears under **Slipping projects**.
- [ ] A non-completed/archived project with a deadline in the next 14 days
      appears under **Upcoming project deadlines**.
- [ ] Row actions work and persist across reload: mark done, mark in progress,
      defer 1 day, defer 3 days, and "Open project".
- [ ] When nothing needs attention, the page shows the "You're all clear" state.
- [ ] The dashboard reminder card shows the top reminders + a "Review all
      reminders" link to `/reminders`; the dashboard weekly-sprint card shows the
      current sprint's progress and "up next" tasks.

## Analytics (Phase 7)

- [ ] Visiting `/analytics` while signed out redirects to `/login` (covered by
      `auth.spec.ts`).
- [ ] `/analytics` loads with the "Analytics" heading and a calm loading skeleton
      while the store hydrates.
- [ ] With **no data at all**, the page shows the "No data to analyze yet" empty
      state (try a fresh account).
- [ ] With data, the overview grid shows: total tasks, completed, completion
      rate, overdue tasks, active projects, slipping projects, reading queue, and
      current sprint progress (or "No active sprint").
- [ ] Task section: status bar chart, priority donut, and "Tasks completed by
      week" line chart render; overdue / due-today / upcoming counts match
      `/reminders`.
- [ ] Progress-by-area bars match the dashboard's area progress (same
      `summarizeAreas` source).
- [ ] Project section: active projects show progress bars; a behind-pace project
      shows a "Slipping" badge and the slipping banner; soonest deadlines and the
      status chips render.
- [ ] Resource section: "Resources by status" bars render; reading-queue /
      summarized / implemented counts and the by-type chips match `/resources`.
- [ ] Sprint section: current sprint card + recent sprint progress bars render;
      a sprint with a retrospective shows the notebook icon.
- [ ] "Attention needed" counts match the `/reminders` page.
- [ ] Each individual chart shows its own empty state when its data is empty
      (e.g. no resources → "No resources yet") while other sections still render.
- [ ] Numbers update after creating/completing a task or resource and reloading.

---

## Running the authenticated suite

```bash
export E2E_TEST_EMAIL="you+e2e@example.com"
export E2E_TEST_PASSWORD="your-test-password"
npm run test:e2e
```

- `tests/e2e/auth.setup.ts` signs in once and saves the session to
  `playwright/.auth/user.json`; the `authenticated` project reuses it.
- The test account must be able to sign in with email + password **without** an
  interactive email-confirmation step (confirm it once in the dashboard, or
  disable "Confirm email" for the test project).
- Tests create real rows (`E2E task …`, `E2E goal …`, etc.) and remove them in a
  best-effort teardown (afterEach). Cleanup is swallowed if it fails, so a row
  may occasionally be left behind — prefer a throwaway account.
- Without the env vars, the unauthenticated smoke tests (`auth.spec.ts`) still
  run; the CRUD tests skip and `auth.setup.ts` is skipped.
