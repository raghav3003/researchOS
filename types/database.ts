import type {
  Area,
  Priority,
  ProjectStatus,
  ResourceDepth,
  ResourceStatus,
  ResourceType,
  TaskStatus,
} from "@/types";

/**
 * Hand-written types for the Supabase Postgres schema (see
 * supabase/migrations/001_initial_schema.sql). Columns are snake_case here;
 * the db access layer (lib/db/) maps them to the camelCase domain types in
 * types/index.ts. Enum-like columns are typed with the app union types since
 * they are validated by Zod rather than Postgres enums.
 */

interface Timestamps {
  created_at: string;
  updated_at: string;
}

export interface GoalRow extends Timestamps {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: ProjectStatus;
  deadline: string | null;
  success_metric: string | null;
}

export interface ProjectRow extends Timestamps {
  id: string;
  user_id: string;
  goal_id: string | null;
  title: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  deadline: string | null;
  github_url: string | null;
  report_url: string | null;
}

export interface TaskRow extends Timestamps {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  area: Area;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  estimated_minutes: number | null;
  actual_minutes: number | null;
  progress: number;
  notes: string | null;
  completed_at: string | null;
}

export interface ResourceRow extends Timestamps {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  resource_type: ResourceType;
  url: string | null;
  area: Area;
  priority: Priority;
  depth: ResourceDepth;
  status: ResourceStatus;
  estimated_minutes: number | null;
  notes: string | null;
  summary: string | null;
  key_takeaways: string | null;
  date_started: string | null;
  date_completed: string | null;
}

export interface SprintRow extends Timestamps {
  id: string;
  user_id: string;
  title: string;
  start_date: string;
  end_date: string;
  theme: string | null;
  objective: string | null;
  retrospective: string | null;
}

export interface SprintTaskRow {
  id: string;
  user_id: string;
  sprint_id: string;
  task_id: string;
  created_at: string;
}

type Writable<TRow> = Omit<TRow, "id" | "user_id" | "created_at" | "updated_at">;

/** Generated-style `Database` type consumed by `@supabase/supabase-js`. */
export interface Database {
  public: {
    Tables: {
      goals: {
        Row: GoalRow;
        Insert: Writable<GoalRow> & { user_id: string };
        Update: Partial<Writable<GoalRow>>;
      };
      projects: {
        Row: ProjectRow;
        Insert: Writable<ProjectRow> & { user_id: string };
        Update: Partial<Writable<ProjectRow>>;
      };
      tasks: {
        Row: TaskRow;
        Insert: Writable<TaskRow> & { user_id: string };
        Update: Partial<Writable<TaskRow>>;
      };
      resources: {
        Row: ResourceRow;
        Insert: Writable<ResourceRow> & { user_id: string };
        Update: Partial<Writable<ResourceRow>>;
      };
      sprints: {
        Row: SprintRow;
        Insert: Writable<SprintRow> & { user_id: string };
        Update: Partial<Writable<SprintRow>>;
      };
      sprint_tasks: {
        Row: SprintTaskRow;
        Insert: Omit<SprintTaskRow, "id" | "created_at">;
        Update: Partial<Omit<SprintTaskRow, "id" | "created_at">>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
