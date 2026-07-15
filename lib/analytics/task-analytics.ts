import { format, startOfWeek, subWeeks } from "date-fns";

import type { Priority, Task, TaskStatus } from "@/types";
import {
  PRIORITIES,
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_STATUSES,
} from "@/lib/labels";
import { getOverdueTasks, getTasksDueToday, getUpcomingTasks } from "@/lib/reminders";
import { parseLocalDate } from "@/lib/dates";

/** A labeled count for a single category in a distribution. */
export interface CategoryCount<T extends string = string> {
  key: T;
  label: string;
  count: number;
}

/** Tasks completed in one calendar week (Monday-started). */
export interface WeekCount {
  /** Week-start date-only string (`YYYY-MM-DD`), used as a stable key. */
  weekStart: string;
  /** Short axis label, e.g. "Jun 2". */
  label: string;
  count: number;
}

export interface TaskAnalytics {
  total: number;
  /** Tasks with status `done`. */
  completed: number;
  /** done / non-skipped tasks * 100 (0 when there are no non-skipped tasks). */
  completionRate: number;
  statusDistribution: CategoryCount<TaskStatus>[];
  priorityDistribution: CategoryCount<Priority>[];
  completedByWeek: WeekCount[];
  overdueCount: number;
  dueTodayCount: number;
  upcomingCount: number;
}

export function taskStatusDistribution(tasks: Task[]): CategoryCount<TaskStatus>[] {
  return TASK_STATUSES.map((status) => ({
    key: status,
    label: TASK_STATUS_LABELS[status],
    count: tasks.filter((task) => task.status === status).length,
  }));
}

export function taskPriorityDistribution(tasks: Task[]): CategoryCount<Priority>[] {
  return PRIORITIES.map((priority) => ({
    key: priority,
    label: PRIORITY_LABELS[priority],
    count: tasks.filter((task) => task.priority === priority).length,
  }));
}

/** Completion rate over non-skipped tasks (skipped tasks are excluded from both
 * sides, matching the progress conventions in ARCHITECTURE.md §8). */
export function taskCompletionRate(tasks: Task[]): number {
  const counted = tasks.filter((task) => task.status !== "skipped");
  if (counted.length === 0) return 0;
  const done = counted.filter((task) => task.status === "done").length;
  return Math.round((done / counted.length) * 100);
}

/**
 * Count of `done` tasks per week for the last `weeks` weeks (oldest first),
 * bucketed by `completedAt`. Tasks marked done without a `completedAt` timestamp
 * are not counted (they predate completion tracking).
 */
export function tasksCompletedByWeek(tasks: Task[], weeks = 8): WeekCount[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });

  const buckets: WeekCount[] = [];
  for (let offset = weeks - 1; offset >= 0; offset -= 1) {
    const start = subWeeks(currentWeekStart, offset);
    buckets.push({
      weekStart: format(start, "yyyy-MM-dd"),
      label: format(start, "MMM d"),
      count: 0,
    });
  }

  const byWeek = new Map(buckets.map((bucket) => [bucket.weekStart, bucket]));
  for (const task of tasks) {
    if (task.status !== "done" || !task.completedAt) continue;
    const weekStart = startOfWeek(parseLocalDate(task.completedAt), { weekStartsOn: 1 });
    const bucket = byWeek.get(format(weekStart, "yyyy-MM-dd"));
    if (bucket) bucket.count += 1;
  }

  return buckets;
}

export function buildTaskAnalytics(tasks: Task[]): TaskAnalytics {
  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.status === "done").length,
    completionRate: taskCompletionRate(tasks),
    statusDistribution: taskStatusDistribution(tasks),
    priorityDistribution: taskPriorityDistribution(tasks),
    completedByWeek: tasksCompletedByWeek(tasks),
    overdueCount: getOverdueTasks(tasks).length,
    dueTodayCount: getTasksDueToday(tasks).length,
    upcomingCount: getUpcomingTasks(tasks).length,
  };
}
