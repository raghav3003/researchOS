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
