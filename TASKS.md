# ResearchOS Development Tasks

## Current Status

Current phase: Phase 7 — Analytics.

Supabase is the source of truth for every module, including sprints. Email/
password auth, Postgres tables with Row-Level Security, a database access layer
(`lib/db/`), and Supabase client utilities (`lib/supabase/`) are in place. The
dashboard reads live Supabase data (Phase 5.6).

Phase 6 added: a Supabase-backed sprint system (`lib/db/sprints.ts`, sprint +
sprint-task wiring in `lib/store/`, the list+detail `/sprints` page), a derived
reminder center on a dedicated actionable `/reminders` page (overdue, due today,
upcoming tasks, slipping projects, upcoming project deadlines, with mark
done/in-progress, defer 1/3 days, and open-project actions), and dashboard
integration (real current-sprint card + summary-first reminder card linking to
`/reminders`). Reminders remain **derived** — no `reminder_logs` table.

Phase 7 adds: a Supabase-backed `/analytics` page built from **derived**
analytics over the existing tables — pure view-model utilities in `lib/analytics/`
and chart/card components in `components/analytics/` (overview metrics, task
status/priority/completed-by-week, progress by area, project progress + slipping,
resource status/type + reading counts, sprint completion, and reminder counts).
Charts use Recharts; no new database tables were added.

## Resolved Decisions (Phase 1)

- **Progress is derived, not stored** for goals/projects/sprints; only `tasks.progress` is stored. Progress logic lives in `lib/progress/`.
- **Analytics** is not MVP; the full analytics page stays in Phase 7. The MVP dashboard shows lightweight summaries and progress bars only.
- **Daily check-ins** are deferred (future feature; `checkins` table is future-only).
- **Planning docs stay in the repo root**; a `docs/` folder may be added later for deployment/testing/API docs.
- **Areas** are fixed broad presets in V1: research, learning, building, career, admin, health, personal. Custom areas are deferred to V2.
- **Foreign keys are nullable** (`projects.goal_id`, `tasks.project_id`, `resources.project_id`); the UI supports "Unassigned" items.
- **Reminder logs** are future-only; MVP in-app reminders are derived from task/project data.
- **Recurring tasks** are deferred; `is_recurring`/`recurrence_rule` are excluded from the MVP schema.
- **Enum enforcement** uses TypeScript union types + Zod first; no Postgres enums initially.
- **Settings** is a placeholder in the MVP; no `user_preferences` table.
- **Slipping detection** applies only to projects with a deadline and at least one linked task. Buffer is a hardcoded constant `DEFAULT_SLIPPING_BUFFER_PERCENT = 15` (configurable in Settings later; no `user_preferences` yet).
- **Sprints** omit `week_number` in V1.
- **Test scripts**: require `npm run lint` and `npm run typecheck` always; `npm run test` only after Vitest is added; `npm run test:e2e` only after Playwright is installed.
- **Mock user**: single-user local app until Phase 5; mock data uses `MOCK_USER_ID = "mock-user-001"` in `lib/mock/constants.ts`. No auth logic before Phase 5; `auth.users(id)` references are Phase 5 schema only.
- **Sprint progress** is completion-count based: `done_tasks / non_skipped_sprint_tasks * 100` (done = `status === "done"`; skipped excluded from denominator). Project progress is the average progress of linked non-skipped tasks; goal progress is the average progress of linked non-archived projects; area progress is the average progress of non-skipped tasks in that area. All four exclude skipped/archived items from the denominator and return 0 when there are none.
- **Today's top tasks**: ranked by `getTodaysTopTasks(tasks, limit = 3)` in `lib/reminders/` — overdue → due today → high-priority upcoming, then priority (critical>high>medium>low), then shortest estimated time. Excludes done/skipped; excludes deferred unless overdue or due today.
- **Per-task reminders deferred**: `reminder_time` removed from the MVP schema and types. MVP reminders derive from due dates, status, project deadlines, and slipping. Future fields: `reminder_time`, `reminder_channel`, `reminder_enabled`.

## Phase 1: Planning Docs

- [x] Create README.md
- [x] Create CLAUDE.md
- [x] Create PRD.md
- [x] Create ARCHITECTURE.md
- [x] Create DESIGN.md
- [x] Create DATABASE.md
- [x] Create TASKS.md
- [x] Create .env.example
- [x] Create .gitignore
- [x] Commit planning docs

## Phase 2: App Scaffold

- [x] Initialize Next.js app
- [x] Configure TypeScript
- [x] Configure Tailwind CSS
- [x] Install shadcn/ui
- [x] Install lucide-react
- [x] Install date-fns
- [x] Install Recharts
- [x] Install Framer Motion
- [x] Install Zod
- [x] Create base folder structure
- [x] Create root layout
- [x] Create placeholder pages
- [x] Add basic dark theme

## Phase 3: Static Dashboard With Mock Data

- [ ] Create mock data files
- [ ] Create dashboard page
- [ ] Create app shell
- [ ] Create sidebar
- [ ] Create dashboard cards
- [ ] Create today’s tasks component
- [ ] Create overdue tasks component
- [ ] Create weekly sprint progress component
- [ ] Create active projects component
- [ ] Create reading queue component
- [ ] Create upcoming deadlines component
- [ ] Create progress by area chart
- [ ] Make dashboard responsive

## Phase 4: Local Task, Resource, Project, and Goal Modules

Local/mock CRUD modules backed by a localStorage store (`lib/local-store/`),
seeded from `lib/mock/`. No Supabase/auth/AI yet. The dashboard intentionally
still reads static mock data this phase; module edits do not flow to it until a
later wiring pass.

- [x] Build task list
- [x] Build task form
- [x] Add task filters
- [x] Add task status updates
- [x] Add overdue detection
- [x] Build resource list
- [x] Build resource form
- [x] Add resource status updates
- [x] Build project list
- [x] Build project detail page
- [x] Build goal list
- [x] Build goal detail page
- [x] Add progress calculations

## Phase 5: Supabase

- [ ] Create Supabase project (manual — see README / migration instructions)
- [x] Add environment variables (documented in `.env.example`; values go in `.env.local`)
- [x] Create database schema (`supabase/migrations/001_initial_schema.sql`)
- [x] Add row-level security policies (in the same migration file)
- [x] Add `updated_at` triggers (in the same migration file)
- [x] Add Supabase client utilities (`lib/supabase/client.ts`, `server.ts`, `proxy.ts`)
- [x] Add auth (email/password sign up / sign in / sign out + route protection via `proxy.ts`)
- [x] Add database access layer (`lib/db/{goals,projects,tasks,resources}.ts`)
- [x] Replace localStorage with Supabase data for tasks/resources/projects/goals
- [ ] Test CRUD flows end-to-end against a live Supabase project (manual QA)

Notes:

- The SQL migration must be applied manually in the Supabase SQL Editor unless
  the Supabase CLI is configured. See README.
- localStorage is no longer the source of truth; the `lib/local-store/` module
  was removed. The Supabase-backed store lives in `lib/store/`.
- The dashboard still renders static mock data this phase and was intentionally
  not migrated (it was kept stable).

## Phase 6: Reminders and Sprints

- [x] Build reminder center (dedicated actionable `/reminders` page)
- [x] Add due-today detection (`getTasksDueToday`)
- [x] Add overdue detection (`getOverdueTasks`)
- [x] Add upcoming task + project deadline detection (`getUpcomingTasks`, `getUpcomingProjectDeadlines`)
- [x] Add slipping project detection (`getSlippingProjects`)
- [x] Add reminder quick actions (mark done / in progress, defer 1/3 days, open project)
- [x] Build weekly sprint planner (`/sprints` list + detail page)
- [x] Add sprint task assignment (`sprint_tasks` via `lib/db/sprints.ts`)
- [x] Add sprint progress (completion-count based, `calculateSprintProgress`)
- [x] Add weekly retrospective (per-sprint retrospective editor)
- [x] Connect current sprint + derived reminders to the dashboard

Notes:

- `sprints` and `sprint_tasks` already existed in
  `supabase/migrations/001_initial_schema.sql` with RLS; Phase 6 added no SQL
  migration. `lib/db/sprints.ts` implements the CRUD + join operations.
- The reminder center is derived from live task/project data on every render;
  nothing is persisted (`reminder_logs` stays deferred).
- Authenticated e2e coverage lives in `tests/e2e/sprints.spec.ts` (skips without
  `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD`); manual steps in `tests/e2e/MANUAL_QA.md`.

## Phase 7: Analytics

Supabase-backed `/analytics` page, built entirely from **derived** analytics over
the existing tables (no new tables, no `analytics_events`). Pure calculations
live in `lib/analytics/` (`index.ts` view model + `task-`, `resource-`,
`project-`, `sprint-analytics.ts`); presentation lives in `components/analytics/`.
The page moved under the `(modules)` group so it shares the `StoreProvider` +
`StoreErrorBanner` chrome, and stays auth-protected via `proxy.ts`. Charts use
Recharts (already installed); each chart has a built-in empty state and the page
has loading + global empty states.

- [x] Overview metric cards (totals, completion rate, overdue, active/slipping
      projects, reading queue, current sprint progress)
- [x] Tasks completed chart (`tasks-completed-by-week-chart.tsx`, line)
- [x] Task status + priority charts (`task-status-chart.tsx` bar,
      `task-priority-chart.tsx` donut) + overdue/due-today/upcoming counts
- [x] Progress by area chart (`progress-by-area-analytics.tsx`, horizontal bars,
      reuses `summarizeAreas`/`calculateAreaProgress`)
- [x] Project progress + slipping + status mix + soonest deadlines
      (`project-progress-analytics.tsx`, reuses slipping logic)
- [x] Reading status chart (`resource-status-chart.tsx`) + by-type + queue/
      summarized/implemented counts
- [x] Sprint completion (`sprint-analytics-card.tsx`: current + recent sprints,
      progress bars, retrospective presence)
- [x] Reminder analytics (`reminder-analytics-card.tsx`, reuses
      `getReminderSummary`)
- [x] Tests: `/analytics` redirect in `auth.spec.ts`; authenticated render smoke
      in `analytics.spec.ts` (skips without `E2E_TEST_*`); Phase 7 manual QA in
      `tests/e2e/MANUAL_QA.md`

Notes:

- No SQL migration: all sections are computed from `tasks`, `resources`,
  `projects`, `goals`, `sprints`, `sprint_tasks` already in the store.
- Out of scope (unchanged): AI analytics, email/Telegram reports, calendar/time/
  habit tracking, activity-log or `analytics_events` tables, custom dashboards,
  PDF/CSV export, public sharing.

## Phase 7.5: UI/UX Polish (Board View)

- [x] Tasks board view: kanban columns per status with drag-and-drop
      (`@dnd-kit/core`), card actions menu (edit / move to / delete) as the
      non-drag fallback, per-column quick-add, and a List/Board segmented
      toggle persisted in `localStorage`
- [x] Sidebar: grouped navigation (Plan / Execute / Review), translucent
      sticky panel, Settings + sign-out pinned to the footer
- [x] Visual pass: define the missing `--font-sans` stack (Geist + Apple
      system fallbacks), navy-aligned sidebar palette, ambient dark gradient,
      card shadows, subtle scrollbars
- [x] Tests: board move-via-menu covered in `crud.spec.ts`

## Phase 8: Testing

- [ ] Install Playwright
- [ ] Add dashboard smoke test
- [ ] Add task creation test
- [ ] Add task completion test
- [ ] Add resource creation test
- [ ] Add project progress test
- [ ] Add responsive layout test

## Phase 9: Deployment and Polish

- [ ] Polish UI
- [ ] Add empty states
- [ ] Add loading states
- [ ] Add error states
- [ ] Add seed demo data
- [ ] Add README screenshots
- [ ] Deploy to Vercel
- [ ] Add deployment instructions

## Future AI Features

- [ ] AI task breakdown
- [ ] AI weekly planner
- [ ] AI retrospective summary
- [ ] AI resource-to-task conversion
- [ ] Public roadmap export
