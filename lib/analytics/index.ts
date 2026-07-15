import type { Goal, Project, Resource, Sprint, SprintTask, Task } from "@/types";
import {
  type AreaSummary,
  calculateSprintProgress,
  getCurrentSprint,
  getSprintTasks,
  summarizeAreas,
} from "@/lib/progress";
import {
  type ReminderSummary,
  getOverdueTasks,
  getReminderSummary,
  getSlippingProjects,
} from "@/lib/reminders";
import { getActiveProjects, getReadingQueue } from "@/lib/dashboard";
import { type TaskAnalytics, buildTaskAnalytics } from "./task-analytics";
import { type ResourceAnalytics, buildResourceAnalytics } from "./resource-analytics";
import { type ProjectAnalytics, buildProjectAnalytics } from "./project-analytics";
import { type SprintAnalytics, buildSprintAnalytics } from "./sprint-analytics";

export type { CategoryCount, WeekCount, TaskAnalytics } from "./task-analytics";
export type { ResourceAnalytics } from "./resource-analytics";
export type {
  ProjectAnalytics,
  ProjectProgressDatum,
  UrgentProjectDatum,
} from "./project-analytics";
export type { SprintAnalytics, SprintProgressDatum } from "./sprint-analytics";

/** Headline numbers for the overview cards. */
export interface OverviewMetrics {
  totalTasks: number;
  completedTasks: number;
  /** done / non-skipped tasks * 100. */
  completionRate: number;
  overdueTasks: number;
  activeProjects: number;
  slippingProjects: number;
  /** to_read + reading + skimmed resources. */
  readingQueueCount: number;
  /** Current sprint completion %, or null when there is no current sprint. */
  currentSprintProgress: number | null;
}

export interface AnalyticsData {
  goals: Goal[];
  projects: Project[];
  tasks: Task[];
  resources: Resource[];
  sprints: Sprint[];
  sprintTasks: SprintTask[];
}

export interface AnalyticsViewModel {
  overview: OverviewMetrics;
  tasks: TaskAnalytics;
  areaSummaries: AreaSummary[];
  projects: ProjectAnalytics;
  resources: ResourceAnalytics;
  sprints: SprintAnalytics;
  reminders: ReminderSummary;
  /** True when there is no data at all (nothing to analyze yet). */
  isEmpty: boolean;
}

function buildOverview(data: AnalyticsData, tasks: TaskAnalytics): OverviewMetrics {
  const current = getCurrentSprint(data.sprints);
  const currentSprintProgress = current
    ? calculateSprintProgress(
        current,
        getSprintTasks(current, data.sprintTasks, data.tasks),
      )
    : null;

  return {
    totalTasks: tasks.total,
    completedTasks: tasks.completed,
    completionRate: tasks.completionRate,
    overdueTasks: getOverdueTasks(data.tasks).length,
    activeProjects: getActiveProjects(data.projects).length,
    slippingProjects: getSlippingProjects(data.projects, data.tasks).length,
    readingQueueCount: getReadingQueue(data.resources).length,
    currentSprintProgress,
  };
}

/** Compose every analytics section. Pure: takes data, returns a view model. */
export function buildAnalyticsViewModel(data: AnalyticsData): AnalyticsViewModel {
  const tasks = buildTaskAnalytics(data.tasks);

  return {
    overview: buildOverview(data, tasks),
    tasks,
    areaSummaries: summarizeAreas(data.tasks),
    projects: buildProjectAnalytics(data.projects, data.tasks),
    resources: buildResourceAnalytics(data.resources),
    sprints: buildSprintAnalytics(data.sprints, data.sprintTasks, data.tasks),
    reminders: getReminderSummary(data.tasks, data.projects),
    isEmpty:
      data.tasks.length === 0 &&
      data.projects.length === 0 &&
      data.resources.length === 0 &&
      data.sprints.length === 0 &&
      data.goals.length === 0,
  };
}
