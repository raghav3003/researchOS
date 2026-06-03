export type Priority = "critical" | "high" | "medium" | "low";

export type Area =
  | "research"
  | "learning"
  | "building"
  | "career"
  | "admin"
  | "health"
  | "personal";

export type TaskStatus =
  | "not_started"
  | "in_progress"
  | "blocked"
  | "done"
  | "deferred"
  | "skipped";

export type ProjectStatus =
  | "not_started"
  | "active"
  | "blocked"
  | "completed"
  | "paused"
  | "archived";

export type ResourceStatus =
  | "to_read"
  | "reading"
  | "skimmed"
  | "deep_read"
  | "summarized"
  | "implemented"
  | "skipped";

export type ResourceType =
  | "paper"
  | "course"
  | "lecture"
  | "documentation"
  | "book"
  | "github_repo"
  | "blog"
  | "benchmark"
  | "codebase"
  | "other";

export type ResourceDepth = "skim" | "medium" | "deep" | "implement";

export interface Goal {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: ProjectStatus;
  deadline?: string;
  successMetric?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  goalId?: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  deadline?: string;
  githubUrl?: string;
  reportUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId?: string;
  title: string;
  description?: string;
  area: Area;
  status: TaskStatus;
  priority: Priority;
  /** Date-only string in `YYYY-MM-DD` format (local date) for the MVP. */
  dueDate?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  progress: number;
  notes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: string;
  projectId?: string;
  title: string;
  resourceType: ResourceType;
  url?: string;
  area: Area;
  priority: Priority;
  depth: ResourceDepth;
  status: ResourceStatus;
  estimatedMinutes?: number;
  notes?: string;
  summary?: string;
  keyTakeaways?: string;
  dateStarted?: string;
  dateCompleted?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sprint {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  theme?: string;
  objective?: string;
  retrospective?: string;
  createdAt: string;
  updatedAt: string;
}

/** Join between a sprint and a task (mirrors the `sprint_tasks` table). */
export interface SprintTask {
  id: string;
  sprintId: string;
  taskId: string;
  createdAt: string;
}
