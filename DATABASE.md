# Database Design: ResearchOS

## 1. Overview

ResearchOS uses Supabase Postgres.

As of Phase 5, Supabase is the **source of truth** for the core modules (tasks,
resources, projects, goals). The concrete schema, Row-Level Security policies,
and `updated_at` triggers live in
`supabase/migrations/001_initial_schema.sql`. Apply that file manually in the
Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run) unless
the Supabase CLI is configured.

As of Phase 6, the `sprints` and `sprint_tasks` tables (already present in the
`001` migration) are wired up through `lib/db/sprints.ts` and the client store;
the `/sprints` page and the derived `/reminders` center read live Supabase data.
**No new migration was needed for Phase 6** — the sprint schema and RLS policies
were defined in `001_initial_schema.sql`. Reminders are derived at render time
and are not persisted.

All user-owned tables must include:

- id
- user_id
- created_at
- updated_at

Row-level security must ensure users can only access their own data.

### Conventions

- **Progress is derived, never stored** for goals and projects. Only `tasks.progress` is stored. Project/goal/sprint progress is computed in `lib/progress/` (see ARCHITECTURE.md §8). The schema therefore has no `progress` column on `goals` or `projects`.
- **Foreign keys are nullable in V1.** `projects.goal_id`, `tasks.project_id`, and `resources.project_id` are all nullable so users can have unassigned projects/tasks/resources.
- **Enum-like fields are stored as `text`** and validated in the application via TypeScript union types and Zod (see §3). Postgres enums are not used; `check` constraints may be added later once the schema stabilizes.
- **`auth.users(id)` references are live as of Phase 5.** Every user-owned table has `user_id uuid not null references auth.users(id) on delete cascade`, and RLS restricts rows to `auth.uid() = user_id`. The dashboard still uses mock data (`lib/mock/`) and is not yet wired to Supabase.
- **Deletes never cascade across user work.** `goals → projects`, `projects → tasks`, and `projects → resources` use `on delete set null`, so deleting a goal or project unassigns its children instead of deleting them. The db access layer also unassigns explicitly before deleting (`lib/db/goals.ts`, `lib/db/projects.ts`). Only deleting the user account itself cascades.

## 2. Tables

### 2.1 goals

Stores long-term user goals.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)
title text not null
description text
priority text
status text
deadline date
success_metric text
created_at timestamp
updated_at timestamp
```

### 2.2 projects

Stores projects linked to goals.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)
goal_id uuid references goals(id)   -- nullable; projects without a goal are allowed
title text not null
description text
status text
priority text
deadline date
github_url text
report_url text
created_at timestamp
updated_at timestamp
```

### 2.3 tasks

Stores tasks linked to projects.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)
project_id uuid references projects(id)   -- nullable; unassigned tasks are allowed
title text not null
description text
area text
status text
priority text
due_date date
estimated_minutes integer
actual_minutes integer
progress integer default 0
notes text
completed_at timestamp
created_at timestamp
updated_at timestamp
```

Recurring tasks and per-task reminders are deferred. `is_recurring`, `recurrence_rule`, and `reminder_time` are intentionally omitted from the MVP schema; no recurrence or scheduled-reminder logic is implemented in the MVP. MVP in-app reminders are derived from due dates, task status, project deadlines, and slipping detection. See §5 for the future plan.

### 2.4 resources

Stores papers, courses, lectures, docs, repos, and books.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)
project_id uuid references projects(id)   -- nullable; unassigned resources are allowed
title text not null
resource_type text
url text
area text
priority text
depth text
status text
estimated_minutes integer
notes text
summary text
key_takeaways text
date_started date
date_completed date
created_at timestamp
updated_at timestamp
```

### 2.5 sprints

Stores weekly sprints.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)
title text not null
start_date date
end_date date
theme text
objective text
retrospective text
created_at timestamp
updated_at timestamp
```

`week_number` is omitted in V1. The core sprint fields are `title`, `start_date`, `end_date`, `theme`, and `objective`. A `week_number` may be reintroduced later if needed.

### 2.6 sprint_tasks

Links tasks to sprints.

Fields:

```text
id uuid primary key
user_id uuid references auth.users(id)   -- direct column, used for RLS
sprint_id uuid references sprints(id) on delete cascade
task_id uuid references tasks(id) on delete cascade
created_at timestamp
unique (sprint_id, task_id)
```

`sprint_tasks` carries its own `user_id` column so Row-Level Security can be
enforced directly on the join without a subquery.

> **Note:** `checkins` (daily check-ins) and `reminder_logs` are **not** part of the MVP schema. MVP in-app reminders are derived from task/project data and do not require persistence. Both tables are documented in §5 Future Extensions.

## 3. Status Values

Task status:

```text
not_started
in_progress
blocked
done
deferred
skipped
```

Project status:

```text
not_started
active
blocked
completed
paused
archived
```

Resource status:

```text
to_read
reading
skimmed
deep_read
summarized
implemented
skipped
```

Priority:

```text
critical
high
medium
low
```

Area (fixed broad presets in V1):

```text
research
learning
building
career
admin
health
personal
```

User-specific interests (e.g. Computer Use Agents, VLM4VLA) are represented as project names/tags/demo data, **not** as global area values. Custom user-defined areas are deferred to V2 (possible future `areas` table).

All of the above status/priority/area values are enforced in the application via TypeScript union types and Zod validation — not Postgres enums. `check` constraints may be added later once the schema stabilizes.

## 4. Row-Level Security

For each user-owned table:

- user can select rows where `user_id = auth.uid()`
- user can insert rows where `user_id = auth.uid()`
- user can update rows where `user_id = auth.uid()`
- user can delete rows where `user_id = auth.uid()`

## 5. Future Extensions

Deferred tables (designed but not part of the MVP schema):

### checkins (daily check-ins, deferred)

```text
id uuid primary key
user_id uuid references auth.users(id)
date date
mood text
energy integer
focus_score integer
what_went_well text
what_slipped text
plan_for_tomorrow text
created_at timestamp
```

### reminder_logs (deferred — only needed once reminders are sent/persisted)

```text
id uuid primary key
user_id uuid references auth.users(id)
reminder_type text
task_id uuid references tasks(id)
project_id uuid references projects(id)
sent_at timestamp
channel text
status text
created_at timestamp
```

Other potential future tables:

- areas (custom user-defined areas)
- notifications
- user_preferences
- integrations
- calendar_events
- ai_plans
- public_templates
- shared_roadmaps

Deferred task fields: `is_recurring`, `recurrence_rule` (recurring tasks); `reminder_time`, `reminder_channel`, `reminder_enabled` (scheduled reminders).
