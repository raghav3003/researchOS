import type {
  Area,
  Priority,
  ProjectStatus,
  ResourceDepth,
  ResourceStatus,
  ResourceType,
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

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  paper: "Paper",
  course: "Course",
  lecture: "Lecture",
  documentation: "Documentation",
  book: "Book",
  github_repo: "GitHub repo",
  blog: "Blog",
  benchmark: "Benchmark",
  codebase: "Codebase",
  other: "Other",
};

export const RESOURCE_DEPTH_LABELS: Record<ResourceDepth, string> = {
  skim: "Skim",
  medium: "Medium",
  deep: "Deep",
  implement: "Implement",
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

/** Solid status dot colors for board column headers and menu indicators. */
export const TASK_STATUS_DOT_CLASSES: Record<TaskStatus, string> = {
  not_started: "bg-muted-foreground/50",
  in_progress: "bg-primary",
  blocked: "bg-danger",
  done: "bg-success",
  deferred: "bg-warning",
  skipped: "bg-muted-foreground/30",
};

export const PROJECT_STATUS_CLASSES: Record<ProjectStatus, string> = {
  not_started: "bg-muted text-muted-foreground",
  active: "bg-success/15 text-success",
  blocked: "bg-danger/15 text-danger",
  completed: "bg-success/15 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
};

export const RESOURCE_STATUS_CLASSES: Record<ResourceStatus, string> = {
  to_read: "bg-muted text-muted-foreground",
  reading: "bg-primary/15 text-primary",
  skimmed: "bg-sky-500/15 text-sky-300",
  deep_read: "bg-primary/15 text-primary",
  summarized: "bg-success/15 text-success",
  implemented: "bg-success/15 text-success",
  skipped: "bg-muted text-muted-foreground",
};

// ---------------------------------------------------------------------------
// Ordered option lists for filter dropdowns and form selects. Kept here so the
// union types and their display order live in one place.
// ---------------------------------------------------------------------------

export const AREAS: Area[] = [
  "research",
  "learning",
  "building",
  "career",
  "admin",
  "health",
  "personal",
];

export const PRIORITIES: Priority[] = ["critical", "high", "medium", "low"];

export const TASK_STATUSES: TaskStatus[] = [
  "not_started",
  "in_progress",
  "blocked",
  "done",
  "deferred",
  "skipped",
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "not_started",
  "active",
  "blocked",
  "completed",
  "paused",
  "archived",
];

export const RESOURCE_STATUSES: ResourceStatus[] = [
  "to_read",
  "reading",
  "skimmed",
  "deep_read",
  "summarized",
  "implemented",
  "skipped",
];

export const RESOURCE_TYPES: ResourceType[] = [
  "paper",
  "course",
  "lecture",
  "documentation",
  "book",
  "github_repo",
  "blog",
  "benchmark",
  "codebase",
  "other",
];

export const RESOURCE_DEPTHS: ResourceDepth[] = [
  "skim",
  "medium",
  "deep",
  "implement",
];

// `{ value, label }` option lists for selects and filter dropdowns.
export interface LabeledOption {
  value: string;
  label: string;
}

export const AREA_OPTIONS: LabeledOption[] = AREAS.map((area) => ({
  value: area,
  label: AREA_LABELS[area],
}));

export const PRIORITY_OPTIONS: LabeledOption[] = PRIORITIES.map((priority) => ({
  value: priority,
  label: PRIORITY_LABELS[priority],
}));

export const TASK_STATUS_OPTIONS: LabeledOption[] = TASK_STATUSES.map((status) => ({
  value: status,
  label: TASK_STATUS_LABELS[status],
}));

export const PROJECT_STATUS_OPTIONS: LabeledOption[] = PROJECT_STATUSES.map((status) => ({
  value: status,
  label: PROJECT_STATUS_LABELS[status],
}));

export const RESOURCE_STATUS_OPTIONS: LabeledOption[] = RESOURCE_STATUSES.map((status) => ({
  value: status,
  label: RESOURCE_STATUS_LABELS[status],
}));

export const RESOURCE_TYPE_OPTIONS: LabeledOption[] = RESOURCE_TYPES.map((type) => ({
  value: type,
  label: RESOURCE_TYPE_LABELS[type],
}));

export const RESOURCE_DEPTH_OPTIONS: LabeledOption[] = RESOURCE_DEPTHS.map((depth) => ({
  value: depth,
  label: RESOURCE_DEPTH_LABELS[depth],
}));
