import type { Area, Project, Sprint, SprintTask, Task } from "@/types";
import { parseLocalDate } from "@/lib/dates";

export function getTaskProgress(task: Task): number {
  if (task.status === "done") return 100;
  if (task.status === "not_started") return 0;
  if (task.status === "skipped") return 0;

  return Math.max(0, Math.min(task.progress, 100));
}

export function calculateProjectProgress(project: Project, tasks: Task[]): number {
  const linkedTasks = tasks.filter(
    (task) => task.projectId === project.id && task.status !== "skipped",
  );

  if (linkedTasks.length === 0) {
    return 0;
  }

  const total = linkedTasks.reduce((sum, task) => sum + getTaskProgress(task), 0);

  return Math.round(total / linkedTasks.length);
}

export function calculateSprintProgress(sprint: Sprint, sprintTasks: Task[]): number {
  const countedTasks = sprintTasks.filter((task) => task.status !== "skipped");

  if (countedTasks.length === 0) {
    return 0;
  }

  const doneTasks = countedTasks.filter((task) => task.status === "done").length;

  return Math.round((doneTasks / countedTasks.length) * 100);
}

export function calculateAreaProgress(area: Task["area"], tasks: Task[]): number {
  const areaTasks = tasks.filter(
    (task) => task.area === area && task.status !== "skipped",
  );

  if (areaTasks.length === 0) {
    return 0;
  }

  const total = areaTasks.reduce((sum, task) => sum + getTaskProgress(task), 0);

  return Math.round(total / areaTasks.length);
}

export interface AreaSummary {
  area: Area;
  progress: number;
  /** Tasks marked `done`. */
  completed: number;
  /** Non-skipped tasks in the area. */
  total: number;
}

/** Progress + done/total counts for a single area (skipped tasks excluded). */
export function getAreaSummary(area: Area, tasks: Task[]): AreaSummary {
  const areaTasks = tasks.filter(
    (task) => task.area === area && task.status !== "skipped",
  );
  const completed = areaTasks.filter((task) => task.status === "done").length;

  return {
    area,
    progress: calculateAreaProgress(area, tasks),
    completed,
    total: areaTasks.length,
  };
}

/** Summaries for every area that has at least one non-skipped task. */
export function summarizeAreas(tasks: Task[]): AreaSummary[] {
  const areas = Array.from(new Set(tasks.map((task) => task.area)));
  return areas
    .map((area) => getAreaSummary(area, tasks))
    .filter((summary) => summary.total > 0)
    .sort((a, b) => b.progress - a.progress);
}

/** The sprint whose [startDate, endDate] window contains today, if any. */
export function getCurrentSprint(sprints: Sprint[]): Sprint | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const time = today.getTime();

  return (
    sprints.find((sprint) => {
      const start = parseLocalDate(sprint.startDate).setHours(0, 0, 0, 0);
      const end = parseLocalDate(sprint.endDate).setHours(0, 0, 0, 0);
      return start <= time && time <= end;
    }) ?? null
  );
}

/** Resolve the tasks linked to a sprint via the sprint_tasks join. */
export function getSprintTasks(
  sprint: Sprint,
  sprintTasks: SprintTask[],
  tasks: Task[],
): Task[] {
  const linkedIds = new Set(
    sprintTasks.filter((link) => link.sprintId === sprint.id).map((link) => link.taskId),
  );
  return tasks.filter((task) => linkedIds.has(task.id));
}
