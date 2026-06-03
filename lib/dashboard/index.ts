import type { Project, Resource, Sprint, SprintTask, Task } from "@/types";
import {
  type AreaSummary,
  calculateProjectProgress,
  calculateSprintProgress,
  getCurrentSprint,
  getSprintTasks,
  summarizeAreas,
} from "@/lib/progress";
import {
  type DeadlineItem,
  type Reminder,
  getOverdueTasks,
  getRemindersFeed,
  getTasksDueToday,
  getTodaysTopTasks,
  getUpcomingDeadlines,
  isProjectSlipping,
} from "@/lib/reminders";
import { daysUntil, greetingForNow } from "@/lib/dates";
import { PRIORITY_RANK } from "@/lib/labels";

export interface DashboardData {
  tasks: Task[];
  projects: Project[];
  resources: Resource[];
  sprints: Sprint[];
  sprintTasks: SprintTask[];
}

export interface ProjectProgress {
  project: Project;
  progress: number;
  slipping: boolean;
  linkedTaskCount: number;
}

export interface SprintSummary {
  sprint: Sprint;
  progress: number;
  tasks: Task[];
  doneCount: number;
  totalCount: number;
  daysRemaining: number;
}

export interface DashboardViewModel {
  greeting: string;
  topTasks: Task[];
  overdueTasks: Task[];
  sprint: SprintSummary | null;
  areaSummaries: AreaSummary[];
  activeProjects: ProjectProgress[];
  upcomingDeadlines: DeadlineItem[];
  readingQueue: Resource[];
  reminders: Reminder[];
  summary: {
    topTaskCount: number;
    overdueCount: number;
    dueTodayCount: number;
  };
}

const READING_QUEUE_STATUSES: Resource["status"][] = ["to_read", "reading", "skimmed"];

/** In-flight projects, most important first. */
export function getActiveProjects(projects: Project[]): Project[] {
  return projects
    .filter((project) => project.status === "active" || project.status === "blocked")
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
}

/** Resources still worth reading, most important first. */
export function getReadingQueue(resources: Resource[]): Resource[] {
  return resources
    .filter((resource) => READING_QUEUE_STATUSES.includes(resource.status))
    .sort((a, b) => {
      const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (byPriority !== 0) return byPriority;
      return (a.estimatedMinutes ?? Infinity) - (b.estimatedMinutes ?? Infinity);
    });
}

function summarizeProject(project: Project, tasks: Task[]): ProjectProgress {
  const linkedTaskCount = tasks.filter((task) => task.projectId === project.id).length;
  const progress = calculateProjectProgress(project, tasks);
  return {
    project,
    progress,
    linkedTaskCount,
    slipping: isProjectSlipping(project, progress, linkedTaskCount),
  };
}

/** Compose all derived data the dashboard renders. Pure: takes data, returns a view model. */
export function buildDashboardViewModel(data: DashboardData): DashboardViewModel {
  const { tasks, projects, resources, sprints, sprintTasks } = data;

  const overdueTasks = getOverdueTasks(tasks);
  const dueTodayTasks = getTasksDueToday(tasks);
  const topTasks = getTodaysTopTasks(tasks);
  const upcomingDeadlines = getUpcomingDeadlines(tasks, projects);

  const currentSprint = getCurrentSprint(sprints);
  let sprint: SprintSummary | null = null;
  if (currentSprint) {
    const linkedTasks = getSprintTasks(currentSprint, sprintTasks, tasks);
    const counted = linkedTasks.filter((task) => task.status !== "skipped");
    sprint = {
      sprint: currentSprint,
      progress: calculateSprintProgress(currentSprint, linkedTasks),
      tasks: linkedTasks,
      doneCount: counted.filter((task) => task.status === "done").length,
      totalCount: counted.length,
      daysRemaining: daysUntil(currentSprint.endDate),
    };
  }

  const activeProjects = getActiveProjects(projects).map((project) =>
    summarizeProject(project, tasks),
  );

  const reminders = getRemindersFeed({
    overdueCount: overdueTasks.length,
    dueTodayCount: dueTodayTasks.length,
    upcomingCount: upcomingDeadlines.length,
    slippingProjects: activeProjects.filter((p) => p.slipping).map((p) => p.project),
    sprintDaysRemaining: sprint ? sprint.daysRemaining : null,
  });

  return {
    greeting: greetingForNow(),
    topTasks,
    overdueTasks,
    sprint,
    areaSummaries: summarizeAreas(tasks),
    activeProjects,
    upcomingDeadlines,
    readingQueue: getReadingQueue(resources),
    reminders,
    summary: {
      topTaskCount: topTasks.length,
      overdueCount: overdueTasks.length,
      dueTodayCount: dueTodayTasks.length,
    },
  };
}
