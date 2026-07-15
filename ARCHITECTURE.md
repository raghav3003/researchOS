# Architecture: ResearchOS

## 1. Overview

ResearchOS is a Next.js web application using Supabase for authentication and persistent data.

The app will first be built with mock data and local state. Supabase will be added after the core UI and flows are stable.

## 2. Tech Stack

Frontend:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Recharts
- lucide-react
- Zod (input validation)

Backend:

- Supabase Postgres
- Supabase Auth
- Supabase Row-Level Security
- Supabase Edge Functions later for reminders

Testing:

- Playwright for end-to-end testing
- Vitest may be added later for utility tests

Deployment:

- Vercel for frontend
- Supabase for backend

## 3. High-Level Architecture

```text
User
  ↓
Next.js App
  ↓
UI Components
  ↓
Domain Logic
  ↓
Database Access Layer
  ↓
Supabase
```

## 4. Folder Structure

```text
app/
  dashboard/
  goals/
  projects/
  tasks/
  resources/
  sprints/
  reminders/
  analytics/
  settings/
  login/

components/
  layout/
  dashboard/
  goals/
  projects/
  tasks/
  resources/
  sprints/
  analytics/
  ui/

lib/
  db/
  store/
  mock/
  progress/
  reminders/
  dashboard/
  analytics/
  dates/
  validators/

types/
  index.ts
  database.ts

supabase/
  migrations/

tests/
  e2e/
```

Planning docs (README.md, CLAUDE.md, PRD.md, ARCHITECTURE.md, DESIGN.md, DATABASE.md, TASKS.md) live in the **repo root**, not in a `docs/` folder. A `docs/` folder may be added later for deployment, testing, and API documentation.

## 5. Data Flow

Initial MVP data flow:

```text
Mock Data → UI Components → Progress/Reminder Utilities → Dashboard
```

Later Supabase data flow:

```text
Supabase → Database Access Layer → UI Components → Progress/Reminder Utilities → Dashboard
```

## 6. Domain Entities

Core MVP entities:

- User
- Goal
- Project
- Task
- Resource
- Sprint
- SprintTask

Deferred entities (not in the MVP):

- CheckIn (daily check-ins)
- ReminderLog (MVP reminders are derived, not persisted)

## 7. Business Logic

Business logic should not be placed directly inside UI components.

Progress logic goes in:

```text
lib/progress/
```

Reminder logic goes in:

```text
lib/reminders/
```

Date utilities go in:

```text
lib/dates/
```

Database operations go in:

```text
lib/db/
```

Validation goes in:

```text
lib/validators/
```

Status, priority, and area values are modeled as TypeScript union types and validated with Zod. Postgres enums are not used; `check` constraints may be added later once the schema stabilizes.

Recurring tasks are deferred. The MVP does not implement recurrence logic, and `is_recurring` / `recurrence_rule` are excluded from the MVP schema. Per-task `reminder_time` is also deferred (see §10).

## 8. Progress Calculation

Progress is **derived, never stored**, for goals, projects, and sprints. Only task progress is stored (`tasks.progress`). All derivation lives in `lib/progress/`.

Task progress (stored on the task):

- not_started = 0
- in_progress = manual progress
- blocked = manual progress
- done = 100
- deferred = manual progress, or 0
- skipped = 0 (skipped tasks may be excluded from completion-rate analytics later)

Project progress (derived):

```text
average progress of linked non-skipped tasks
```

- Skipped tasks are excluded from the denominator.
- If a project has no linked non-skipped tasks, project progress = 0.

Goal progress (derived):

```text
average progress of linked non-archived projects
```

- Archived projects are excluded from the denominator.
- If a goal has no linked non-archived projects, goal progress = 0.

Sprint progress (derived, **completion-count based** — not average task progress):

```text
sprint_progress = done_tasks / non_skipped_sprint_tasks * 100
```

- "Completed" means `status === "done"`.
- Skipped tasks are excluded from the denominator.
- Deferred, blocked, and in-progress tasks count toward the denominator but are not completed.

Progress by area (derived):

```text
average progress of all non-skipped tasks in that area
```

- If an area has no tasks, area progress = 0.
- Area summaries may also show completed tasks / total tasks.
- Unassigned tasks (no `project_id`) still count toward dashboard and area progress.

## 9. Slipping Project Detection

Slipping detection only applies to projects that have **both** a deadline **and** at least one linked task. Projects without a deadline are never considered slipping; projects with no linked tasks are never considered slipping.

For eligible projects, a project is slipping when expected progress is significantly greater than actual (derived) progress.

Expected progress:

```text
elapsed time since project creation / total time until deadline
```

If:

```text
expected_progress - actual_progress > buffer
```

then project is slipping.

The buffer is a hardcoded constant in V1:

```text
DEFAULT_SLIPPING_BUFFER_PERCENT = 15
```

This may become configurable in Settings later. No `user_preferences` table is added yet.

## 10. Reminder Logic

MVP in-app reminders are **derived** from due dates, task status, project deadlines, and slipping detection. There is no per-task `reminder_time` in the MVP (see §6/DATABASE.md); scheduled/time-of-day reminders are deferred.

In-app reminders include:

- overdue tasks
- tasks due today
- upcoming tasks (next 7 days)
- slipping projects
- upcoming project deadlines (next 14 days)
- weekly review reminder

As of Phase 6, `lib/reminders/` exposes the derived selectors
(`getOverdueTasks`, `getTasksDueToday`, `getUpcomingTasks`,
`getSlippingProjects`, `getUpcomingProjectDeadlines`, and the `getReminderSummary`
aggregate) plus a pure `deferTaskDate` helper used by the defer quick action.
The dashboard's `ReminderCenter` card stays summary-first (top reminders + a
"Review all reminders" link); the full, actionable surface lives on the
`/reminders` page (mark done / in progress, defer 1 or 3 days, open linked
project). Reminders are recomputed from live data on every render and never
persisted (`reminder_logs` remains deferred).

Email reminders will be added later. Future reminder fields may include `reminder_time`, `reminder_channel`, and `reminder_enabled`.

### Today's top tasks

The dashboard's "today's top tasks" ranking lives in `lib/reminders/` as a planned function:

```text
getTodaysTopTasks(tasks, limit = 3)
```

Ranking rules:

1. Overdue tasks first
2. Tasks due today second
3. High-priority upcoming tasks third
4. Within each group, sort by priority: critical > high > medium > low
5. Then sort by shortest estimated time first

Exclusions:

- Exclude `done` and `skipped` tasks.
- Exclude `deferred` tasks unless they are overdue or due today.

## 11. Authentication

Authentication is implemented with Supabase Auth as of Phase 5 (email/password).

Client utilities live in `lib/supabase/`:

- `client.ts` — browser client (`createBrowserClient`) for Client Components.
- `server.ts` — server client (`createServerClient` + `next/headers` cookies) for
  Server Components / Actions / Route Handlers.
- `proxy.ts` — `updateSession` helper that refreshes the session cookie and gates
  routes.

Route protection uses **Next.js 16 Proxy** (the renamed Middleware). The root
`proxy.ts` calls `updateSession`, which:

- redirects unauthenticated users away from protected routes to `/login`, and
- redirects authenticated users away from `/login` to `/dashboard`.

Protected routes: `/dashboard`, `/tasks`, `/resources`, `/projects`, `/goals`,
`/sprints`, `/reminders`, `/analytics`, `/settings`. Public route: `/login`.

The Supabase-backed client store lives in `lib/store/` (`StoreProvider` +
hooks); it loads data through `lib/db/` and holds it in React state for every
module. As of Phase 5.6 the dashboard reads the live store, and as of Phase 6
the store also loads sprints + sprint_tasks (`lib/db/sprints.ts`) and exposes
sprint CRUD, sprint-task assignment, retrospective, and a task `deferTask`
action. The `/sprints` and `/reminders` pages live under the same `(modules)`
layout that provides the `StoreProvider`.

Supported auth methods:

- email/password (implemented)
- Google login later

## 11a. Analytics (Phase 7)

The `/analytics` page is **fully derived** from the existing Supabase-backed data
(tasks, resources, projects, goals, sprints, sprint_tasks). No new tables were
added; there is no `analytics_events` / activity-log table and nothing is
persisted for analytics.

Pure view-model logic lives in `lib/analytics/`, mirroring the `lib/dashboard/`
pattern (data in → view model out, no React):

- `index.ts` — `buildAnalyticsViewModel(data)` composes every section, plus the
  overview metrics and the `isEmpty` flag. Re-exports the section types.
- `task-analytics.ts` — status/priority distributions, completion rate (over
  non-skipped tasks), tasks-completed-by-week buckets, and overdue/due-today/
  upcoming counts.
- `resource-analytics.ts` — status/type distributions and reading-queue /
  summarized / implemented counts.
- `project-analytics.ts` — active-project progress, slipping count, status
  distribution, and the top-5 soonest deadlines.
- `sprint-analytics.ts` — current sprint summary + recent sprints with
  completion-count progress and retrospective presence.

These reuse the existing derivations (`lib/progress`: `summarizeAreas`,
`calculateProjectProgress`, `calculateSprintProgress`; `lib/reminders`:
`getOverdueTasks`, `getSlippingProjects`, `getReminderSummary`; `lib/dashboard`:
`getActiveProjects`, `getReadingQueue`) so analytics never re-implements progress
or slipping rules.

Presentation lives in `components/analytics/`. `analytics-view.tsx` is the
client orchestrator (reads the store, memoizes the view model, handles loading /
global-empty / render). `chart-kit.tsx` holds the shared Recharts helpers
(theme-aligned palette, tooltip, and a fixed-height `ChartFrame` with a built-in
empty state). Charts (Recharts) are simple bar / donut / line; each chart and
card carries its own empty state. The page lives under the `(modules)` route
group, so it shares the `StoreProvider` + `StoreErrorBanner` chrome and stays
auth-protected by `proxy.ts` (`/analytics`).

## 12. Security

When Supabase is added:

- enable row-level security
- every user-owned table must have `user_id`
- users can only read/write their own rows
- never expose service role key to frontend

## 13. Testing Strategy

Initial:

- manual browser testing
- TypeScript checks
- ESLint

Later:

- Playwright E2E tests
- utility tests for progress/reminder logic

Critical flows to test:

- dashboard loads
- create task
- mark task done
- overdue task appears
- create resource
- update reading status
- create project
- project progress updates
