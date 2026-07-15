import type { Sprint, SprintTask, Task } from "@/types";
import {
  calculateSprintProgress,
  getCurrentSprint,
  getSprintTasks,
} from "@/lib/progress";
import { parseLocalDate } from "@/lib/dates";

/** Completion summary for a single sprint. */
export interface SprintProgressDatum {
  sprint: Sprint;
  /** done / non-skipped sprint tasks * 100. */
  progress: number;
  doneCount: number;
  /** Non-skipped linked tasks (the progress denominator). */
  totalCount: number;
  hasRetrospective: boolean;
  isCurrent: boolean;
}

export interface SprintAnalytics {
  current: SprintProgressDatum | null;
  /** Most recent sprints (by start date, newest first), up to `limit`. */
  recent: SprintProgressDatum[];
}

function summarizeSprint(
  sprint: Sprint,
  sprintTasks: SprintTask[],
  tasks: Task[],
  currentId: string | null,
): SprintProgressDatum {
  const linkedTasks = getSprintTasks(sprint, sprintTasks, tasks);
  const counted = linkedTasks.filter((task) => task.status !== "skipped");
  return {
    sprint,
    progress: calculateSprintProgress(sprint, linkedTasks),
    doneCount: counted.filter((task) => task.status === "done").length,
    totalCount: counted.length,
    hasRetrospective: Boolean(sprint.retrospective && sprint.retrospective.trim()),
    isCurrent: sprint.id === currentId,
  };
}

export function buildSprintAnalytics(
  sprints: Sprint[],
  sprintTasks: SprintTask[],
  tasks: Task[],
  limit = 5,
): SprintAnalytics {
  const current = getCurrentSprint(sprints);
  const currentId = current?.id ?? null;

  const recent = [...sprints]
    .sort(
      (a, b) =>
        parseLocalDate(b.startDate).getTime() - parseLocalDate(a.startDate).getTime(),
    )
    .slice(0, limit)
    .map((sprint) => summarizeSprint(sprint, sprintTasks, tasks, currentId));

  return {
    current: current
      ? summarizeSprint(current, sprintTasks, tasks, currentId)
      : null,
    recent,
  };
}
