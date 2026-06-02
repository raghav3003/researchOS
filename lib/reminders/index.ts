import type { Project, Task } from "@/types";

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
  const date = new Date(dateLike);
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

    const dueDate = new Date(task.dueDate);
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
