import type { Priority, Project, Task } from "@/types";
import { parseLocalDate } from "@/lib/dates";
import { PRIORITY_RANK } from "@/lib/labels";

// Default slipping buffer (percent). Configurable in Settings later; no
// user_preferences table in the MVP.
export const DEFAULT_SLIPPING_BUFFER_PERCENT = 15;

function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

// Normalizes a date or date-like string to a date-only `YYYY-MM-DD` string,
// using local date parts (consistent with the local comparison in
// getOverdueTasks). Task.dueDate is stored in this format for the MVP
// (see types/index.ts).
function toDateOnlyString(dateLike: string | Date): string {
  const date = parseLocalDate(dateLike);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTaskDone(task: Task): boolean {
  return task.status === "done" || task.status === "skipped";
}

export function getOverdueTasks(tasks: Task[]): Task[] {
  const today = startOfToday();

  return tasks.filter((task) => {
    if (!task.dueDate || isTaskDone(task)) return false;

    const dueDate = parseLocalDate(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  });
}

export function getTasksDueToday(tasks: Task[]): Task[] {
  const today = toDateOnlyString(startOfToday());

  return tasks.filter((task) => {
    if (!task.dueDate || isTaskDone(task)) return false;
    return toDateOnlyString(task.dueDate) === today;
  });
}

export type TaskDueState = "overdue" | "due_today" | "upcoming" | "none";

/**
 * Due state for a single task, for badges in list views. Done/skipped tasks and
 * tasks without a due date return "none".
 */
export function getTaskDueState(task: Task): TaskDueState {
  if (!task.dueDate || isTaskDone(task)) return "none";

  const today = startOfToday();
  const due = parseLocalDate(task.dueDate);
  due.setHours(0, 0, 0, 0);

  if (due < today) return "overdue";
  if (due.getTime() === today.getTime()) return "due_today";
  return "upcoming";
}

export function isProjectSlipping(
  project: Project,
  projectProgress: number,
  linkedTasksCount: number,
  buffer = DEFAULT_SLIPPING_BUFFER_PERCENT,
): boolean {
  if (!project.deadline) return false;
  if (linkedTasksCount === 0) return false;

  const created = new Date(project.createdAt).getTime();
  const deadline = new Date(project.deadline).getTime();
  const now = Date.now();

  if (deadline <= created) return false;
  if (now <= created) return false;

  const elapsedRatio = Math.min(1, Math.max(0, (now - created) / (deadline - created)));
  const expectedProgress = Math.round(elapsedRatio * 100);

  return expectedProgress - projectProgress > buffer;
}

// ---------------------------------------------------------------------------
// Today's top tasks (ARCHITECTURE.md §10)
// ---------------------------------------------------------------------------

/**
 * Rank tasks for the dashboard's "today's top tasks":
 *   1. overdue, 2. due today, 3. upcoming
 *   within a group: priority (critical>high>medium>low), then shortest estimate.
 * Excludes done/skipped; excludes deferred unless overdue or due today.
 */
export function getTodaysTopTasks(tasks: Task[], limit = 3): Task[] {
  const overdue = new Set(getOverdueTasks(tasks).map((task) => task.id));
  const dueToday = new Set(getTasksDueToday(tasks).map((task) => task.id));

  function bucket(task: Task): number {
    if (overdue.has(task.id)) return 0;
    if (dueToday.has(task.id)) return 1;
    return 2;
  }

  const eligible = tasks.filter((task) => {
    if (isTaskDone(task)) return false;
    if (task.status === "deferred" && !overdue.has(task.id) && !dueToday.has(task.id)) {
      return false;
    }
    return true;
  });

  return eligible
    .slice()
    .sort((a, b) => {
      const byBucket = bucket(a) - bucket(b);
      if (byBucket !== 0) return byBucket;

      const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (byPriority !== 0) return byPriority;

      const aEst = a.estimatedMinutes ?? Number.POSITIVE_INFINITY;
      const bEst = b.estimatedMinutes ?? Number.POSITIVE_INFINITY;
      return aEst - bEst;
    })
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Upcoming deadlines + reminder feed
// ---------------------------------------------------------------------------

export interface DeadlineItem {
  kind: "task" | "project";
  id: string;
  title: string;
  /** Date-only / ISO date string of the deadline. */
  date: string;
  /** Whole calendar days until the deadline (>= 0 for upcoming). */
  daysUntil: number;
  priority: Priority;
}

function daysFromToday(dateLike: string): number {
  const today = startOfToday();
  const target = parseLocalDate(dateLike);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/**
 * Future task due dates + project deadlines within `withinDays`, sorted by
 * soonest first. Excludes overdue and items due today (those surface
 * elsewhere on the dashboard).
 */
export function getUpcomingDeadlines(
  tasks: Task[],
  projects: Project[],
  withinDays = 14,
): DeadlineItem[] {
  const items: DeadlineItem[] = [];

  for (const task of tasks) {
    if (!task.dueDate || isTaskDone(task)) continue;
    const days = daysFromToday(task.dueDate);
    if (days <= 0 || days > withinDays) continue;
    items.push({
      kind: "task",
      id: task.id,
      title: task.title,
      date: task.dueDate,
      daysUntil: days,
      priority: task.priority,
    });
  }

  for (const project of projects) {
    if (!project.deadline || project.status === "completed" || project.status === "archived") {
      continue;
    }
    const days = daysFromToday(project.deadline);
    if (days <= 0 || days > withinDays) continue;
    items.push({
      kind: "project",
      id: project.id,
      title: project.title,
      date: project.deadline,
      daysUntil: days,
      priority: project.priority,
    });
  }

  return items.sort((a, b) => a.daysUntil - b.daysUntil);
}

export type ReminderSeverity = "danger" | "warning" | "info";

export type ReminderType =
  | "overdue"
  | "due_today"
  | "upcoming"
  | "slipping"
  | "weekly_review";

export interface Reminder {
  id: string;
  type: ReminderType;
  severity: ReminderSeverity;
  title: string;
  message: string;
}

export interface ReminderFeedInput {
  overdueCount: number;
  dueTodayCount: number;
  upcomingCount: number;
  slippingProjects: Project[];
  /** Days until the current sprint ends; null when there is no current sprint. */
  sprintDaysRemaining: number | null;
}

/** Build the derived in-app reminder feed (ARCHITECTURE.md §10). */
export function getRemindersFeed(input: ReminderFeedInput): Reminder[] {
  const reminders: Reminder[] = [];

  if (input.overdueCount > 0) {
    reminders.push({
      id: "reminder-overdue",
      type: "overdue",
      severity: "danger",
      title: `${input.overdueCount} overdue ${input.overdueCount === 1 ? "task" : "tasks"}`,
      message: "Clear these first to get back on track.",
    });
  }

  if (input.dueTodayCount > 0) {
    reminders.push({
      id: "reminder-due-today",
      type: "due_today",
      severity: "warning",
      title: `${input.dueTodayCount} ${input.dueTodayCount === 1 ? "task" : "tasks"} due today`,
      message: "Plan your day around these.",
    });
  }

  for (const project of input.slippingProjects) {
    reminders.push({
      id: `reminder-slipping-${project.id}`,
      type: "slipping",
      severity: "warning",
      title: `${project.title} is slipping`,
      message: "Progress is behind the expected pace for its deadline.",
    });
  }

  if (input.upcomingCount > 0) {
    reminders.push({
      id: "reminder-upcoming",
      type: "upcoming",
      severity: "info",
      title: `${input.upcomingCount} upcoming ${input.upcomingCount === 1 ? "deadline" : "deadlines"}`,
      message: "Nothing urgent yet — keep them on your radar.",
    });
  }

  if (input.sprintDaysRemaining !== null && input.sprintDaysRemaining <= 2) {
    reminders.push({
      id: "reminder-weekly-review",
      type: "weekly_review",
      severity: "info",
      title: "Weekly review coming up",
      message:
        input.sprintDaysRemaining <= 0
          ? "Your sprint has ended — time for a retrospective."
          : `Your sprint ends in ${input.sprintDaysRemaining}d. Plan a review.`,
    });
  }

  return reminders;
}
