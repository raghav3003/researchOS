-- ResearchOS — Phase 5 initial schema
--
-- Apply this manually in the Supabase SQL Editor (Dashboard → SQL Editor → New
-- query → paste → Run) unless you have the Supabase CLI configured.
--
-- Tables: goals, projects, tasks, resources, sprints, sprint_tasks.
-- Conventions (see DATABASE.md / ARCHITECTURE.md):
--   * Every user-owned table has id, user_id, created_at, updated_at.
--   * Progress is derived for goals/projects/sprints; only tasks.progress is stored.
--   * Foreign keys to user work are nullable and use ON DELETE SET NULL so that
--     deleting a goal/project unassigns (does not delete) linked rows.
--   * Enum-like fields are plain text, validated in the app via Zod.
--   * Row-Level Security restricts every row to its owning user (auth.uid()).

-- ---------------------------------------------------------------------------
-- updated_at trigger function (shared)
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- goals
-- ---------------------------------------------------------------------------

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  priority text not null default 'medium',
  status text not null default 'not_started',
  deadline date,
  success_metric text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists goals_user_id_idx on public.goals (user_id);

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text,
  status text not null default 'active',
  priority text not null default 'medium',
  deadline date,
  github_url text,
  report_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists projects_goal_id_idx on public.projects (goal_id);

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text,
  area text not null default 'research',
  status text not null default 'not_started',
  priority text not null default 'medium',
  due_date date,
  estimated_minutes integer,
  actual_minutes integer,
  progress integer not null default 0,
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_project_id_idx on public.tasks (project_id);

-- ---------------------------------------------------------------------------
-- resources
-- ---------------------------------------------------------------------------

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  resource_type text not null default 'other',
  url text,
  area text not null default 'research',
  priority text not null default 'medium',
  depth text not null default 'medium',
  status text not null default 'to_read',
  estimated_minutes integer,
  notes text,
  summary text,
  key_takeaways text,
  date_started date,
  date_completed date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resources_user_id_idx on public.resources (user_id);
create index if not exists resources_project_id_idx on public.resources (project_id);

-- ---------------------------------------------------------------------------
-- sprints
-- ---------------------------------------------------------------------------

create table if not exists public.sprints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  start_date date not null,
  end_date date not null,
  theme text,
  objective text,
  retrospective text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sprints_user_id_idx on public.sprints (user_id);

-- ---------------------------------------------------------------------------
-- sprint_tasks (join)
-- ---------------------------------------------------------------------------

create table if not exists public.sprint_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sprint_id uuid not null references public.sprints(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (sprint_id, task_id)
);

create index if not exists sprint_tasks_user_id_idx on public.sprint_tasks (user_id);
create index if not exists sprint_tasks_sprint_id_idx on public.sprint_tasks (sprint_id);
create index if not exists sprint_tasks_task_id_idx on public.sprint_tasks (task_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

drop trigger if exists set_goals_updated_at on public.goals;
create trigger set_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists set_resources_updated_at on public.resources;
create trigger set_resources_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();

drop trigger if exists set_sprints_updated_at on public.sprints;
create trigger set_sprints_updated_at
  before update on public.sprints
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-Level Security
--
-- Enable RLS on every table and allow each user to read/write only their own
-- rows. sprint_tasks uses its direct user_id column.
-- ---------------------------------------------------------------------------

alter table public.goals        enable row level security;
alter table public.projects     enable row level security;
alter table public.tasks        enable row level security;
alter table public.resources    enable row level security;
alter table public.sprints      enable row level security;
alter table public.sprint_tasks enable row level security;

-- goals
drop policy if exists "goals_select_own" on public.goals;
create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);
drop policy if exists "goals_insert_own" on public.goals;
create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);
drop policy if exists "goals_update_own" on public.goals;
create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "goals_delete_own" on public.goals;
create policy "goals_delete_own" on public.goals
  for delete using (auth.uid() = user_id);

-- projects
drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own" on public.projects
  for select using (auth.uid() = user_id);
drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = user_id);
drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own" on public.projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = user_id);

-- tasks
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own" on public.tasks
  for select using (auth.uid() = user_id);
drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own" on public.tasks
  for insert with check (auth.uid() = user_id);
drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own" on public.tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own" on public.tasks
  for delete using (auth.uid() = user_id);

-- resources
drop policy if exists "resources_select_own" on public.resources;
create policy "resources_select_own" on public.resources
  for select using (auth.uid() = user_id);
drop policy if exists "resources_insert_own" on public.resources;
create policy "resources_insert_own" on public.resources
  for insert with check (auth.uid() = user_id);
drop policy if exists "resources_update_own" on public.resources;
create policy "resources_update_own" on public.resources
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "resources_delete_own" on public.resources;
create policy "resources_delete_own" on public.resources
  for delete using (auth.uid() = user_id);

-- sprints
drop policy if exists "sprints_select_own" on public.sprints;
create policy "sprints_select_own" on public.sprints
  for select using (auth.uid() = user_id);
drop policy if exists "sprints_insert_own" on public.sprints;
create policy "sprints_insert_own" on public.sprints
  for insert with check (auth.uid() = user_id);
drop policy if exists "sprints_update_own" on public.sprints;
create policy "sprints_update_own" on public.sprints
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "sprints_delete_own" on public.sprints;
create policy "sprints_delete_own" on public.sprints
  for delete using (auth.uid() = user_id);

-- sprint_tasks (direct user_id column)
drop policy if exists "sprint_tasks_select_own" on public.sprint_tasks;
create policy "sprint_tasks_select_own" on public.sprint_tasks
  for select using (auth.uid() = user_id);
drop policy if exists "sprint_tasks_insert_own" on public.sprint_tasks;
create policy "sprint_tasks_insert_own" on public.sprint_tasks
  for insert with check (auth.uid() = user_id);
drop policy if exists "sprint_tasks_update_own" on public.sprint_tasks;
create policy "sprint_tasks_update_own" on public.sprint_tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "sprint_tasks_delete_own" on public.sprint_tasks;
create policy "sprint_tasks_delete_own" on public.sprint_tasks
  for delete using (auth.uid() = user_id);
