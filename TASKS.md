# ResearchOS Development Tasks

## Current Status

Current phase: Phase 5 — Supabase auth and CRUD.

Supabase is now the source of truth for the core modules (tasks, resources,
projects, goals). Email/password auth, Postgres tables with Row-Level Security,
a database access layer (`lib/db/`), and Supabase client utilities
(`lib/supabase/`) are in place. localStorage is no longer the source of truth.
The dashboard intentionally remains static/mock for this phase.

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

- [ ] Build reminder center
- [ ] Add due-today detection
- [ ] Add overdue detection
- [ ] Add slipping project detection
- [ ] Build weekly sprint planner
- [ ] Add sprint task assignment
- [ ] Add sprint progress
- [ ] Add weekly retrospective

## Phase 7: Analytics

- [ ] Tasks completed chart
- [ ] Progress by area chart
- [ ] Reading status chart
- [ ] Overdue trend chart
- [ ] Project progress chart
- [ ] Sprint completion chart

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
