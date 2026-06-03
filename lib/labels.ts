import type {
  Area,
  Priority,
  ProjectStatus,
  ResourceStatus,
  TaskStatus,
} from "@/types";

// Human-readable labels + Tailwind classes for the union-typed fields. Kept as
// plain data so badge components stay tiny and presentation is consistent.

export const AREA_LABELS: Record<Area, string> = {
  research: "Research",
  learning: "Learning",
  building: "Building",
  career: "Career",
  admin: "Admin",
  health: "Health",
  personal: "Personal",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

/** Sort order for priorities: critical first (0), low last (3). */
export const PRIORITY_RANK: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
  deferred: "Deferred",
  skipped: "Skipped",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  not_started: "Not started",
  active: "Active",
  blocked: "Blocked",
  completed: "Completed",
  paused: "Paused",
  archived: "Archived",
};

export const RESOURCE_STATUS_LABELS: Record<ResourceStatus, string> = {
  to_read: "To read",
  reading: "Reading",
  skimmed: "Skimmed",
  deep_read: "Deep read",
  summarized: "Summarized",
  implemented: "Implemented",
  skipped: "Skipped",
};

// Soft, dark-mode-first badge tints (translucent bg + readable text).
export const PRIORITY_CLASSES: Record<Priority, string> = {
  critical: "bg-danger/15 text-danger",
  high: "bg-warning/15 text-warning",
  medium: "bg-primary/15 text-primary",
  low: "bg-muted text-muted-foreground",
};

export const AREA_CLASSES: Record<Area, string> = {
  research: "bg-primary/15 text-primary",
  learning: "bg-sky-500/15 text-sky-300",
  building: "bg-emerald-500/15 text-emerald-300",
  career: "bg-amber-500/15 text-amber-300",
  admin: "bg-slate-500/15 text-slate-300",
  health: "bg-rose-500/15 text-rose-300",
  personal: "bg-violet-500/15 text-violet-300",
};

export const TASK_STATUS_CLASSES: Record<TaskStatus, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-primary/15 text-primary",
  blocked: "bg-danger/15 text-danger",
  done: "bg-success/15 text-success",
  deferred: "bg-muted text-muted-foreground",
  skipped: "bg-muted text-muted-foreground",
};

export const PROJECT_STATUS_CLASSES: Record<ProjectStatus, string> = {
  not_started: "bg-muted text-muted-foreground",
  active: "bg-success/15 text-success",
  blocked: "bg-danger/15 text-danger",
  completed: "bg-success/15 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
};
