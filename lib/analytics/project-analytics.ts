import type { Project, ProjectStatus, Task } from "@/types";
import { PROJECT_STATUS_LABELS, PROJECT_STATUSES } from "@/lib/labels";
import { calculateProjectProgress } from "@/lib/progress";
import { getActiveProjects } from "@/lib/dashboard";
import { getSlippingProjects, isProjectSlipping } from "@/lib/reminders";
import { daysUntil } from "@/lib/dates";
import type { CategoryCount } from "./task-analytics";

/** Derived progress for a single project, with its slipping flag. */
export interface ProjectProgressDatum {
  project: Project;
  /** Average progress of linked non-skipped tasks. */
  progress: number;
  slipping: boolean;
  linkedTaskCount: number;
}

/** A project ranked by how soon its deadline is. */
export interface UrgentProjectDatum {
  project: Project;
  /** Whole days until the deadline (negative = overdue). */
  daysUntil: number;
  progress: number;
}

export interface ProjectAnalytics {
  /** Active + blocked projects with derived progress, most important first. */
  activeProjects: ProjectProgressDatum[];
  slippingCount: number;
  statusDistribution: CategoryCount<ProjectStatus>[];
  /** Up to 5 open projects with the soonest deadlines. */
  topUrgent: UrgentProjectDatum[];
}

function summarizeProject(project: Project, tasks: Task[]): ProjectProgressDatum {
  const linkedTaskCount = tasks.filter((task) => task.projectId === project.id).length;
  const progress = calculateProjectProgress(project, tasks);
  return {
    project,
    progress,
    linkedTaskCount,
    slipping: isProjectSlipping(project, progress, linkedTaskCount),
  };
}

export function projectStatusDistribution(
  projects: Project[],
): CategoryCount<ProjectStatus>[] {
  return PROJECT_STATUSES.map((status) => ({
    key: status,
    label: PROJECT_STATUS_LABELS[status],
    count: projects.filter((project) => project.status === status).length,
  }));
}

/** Open projects (not completed/archived) with a deadline, soonest first, top 5. */
export function topUrgentProjects(
  projects: Project[],
  tasks: Task[],
  limit = 5,
): UrgentProjectDatum[] {
  return projects
    .filter(
      (project) =>
        project.deadline &&
        project.status !== "completed" &&
        project.status !== "archived",
    )
    .map((project) => ({
      project,
      daysUntil: daysUntil(project.deadline ?? ""),
      progress: calculateProjectProgress(project, tasks),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, limit);
}

export function buildProjectAnalytics(
  projects: Project[],
  tasks: Task[],
): ProjectAnalytics {
  return {
    activeProjects: getActiveProjects(projects).map((project) =>
      summarizeProject(project, tasks),
    ),
    slippingCount: getSlippingProjects(projects, tasks).length,
    statusDistribution: projectStatusDistribution(projects),
    topUrgent: topUrgentProjects(projects, tasks),
  };
}
