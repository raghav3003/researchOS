import type { Project, Sprint, Task } from "@/types";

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
