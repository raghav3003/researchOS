import type { Sprint, SprintTask, Task } from "@/types";
import type { SprintRow, SprintTaskRow, TaskRow } from "@/types/database";
import {
  getClient,
  requireUserId,
  textOrNull,
  throwOnError,
} from "./client";
import { toTask } from "./tasks";

/** Writable sprint fields (camelCase) accepted by create/update. */
export interface SprintWrite {
  title: string;
  startDate: string;
  endDate: string;
  theme?: string;
  objective?: string;
  retrospective?: string;
}

/** Local-date `YYYY-MM-DD` for today (matches the date-only sprint columns). */
function todayDateOnly(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toSprint(row: SprintRow): Sprint {
  return {
    id: row.id,
    title: row.title,
    startDate: row.start_date,
    endDate: row.end_date,
    theme: row.theme ?? undefined,
    objective: row.objective ?? undefined,
    retrospective: row.retrospective ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toSprintTask(row: SprintTaskRow): SprintTask {
  return {
    id: row.id,
    sprintId: row.sprint_id,
    taskId: row.task_id,
    createdAt: row.created_at,
  };
}

/** Map a (partial) write payload to snake_case columns, touching only present keys. */
function toRow(data: Partial<SprintWrite>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if ("title" in data) row.title = data.title;
  if ("startDate" in data) row.start_date = data.startDate;
  if ("endDate" in data) row.end_date = data.endDate;
  if ("theme" in data) row.theme = textOrNull(data.theme);
  if ("objective" in data) row.objective = textOrNull(data.objective);
  if ("retrospective" in data) row.retrospective = textOrNull(data.retrospective);
  return row;
}

// ---------------------------------------------------------------------------
// Sprints
// ---------------------------------------------------------------------------

export async function listSprints(): Promise<Sprint[]> {
  const client = getClient();
  const { data, error } = await client
    .from("sprints")
    .select("*")
    .order("start_date", { ascending: false });
  throwOnError(error, "load sprints");
  return (data ?? []).map(toSprint);
}

/** The sprint whose [start_date, end_date] window contains today, if any. */
export async function getCurrentSprint(): Promise<Sprint | null> {
  const today = todayDateOnly();
  const client = getClient();
  const { data, error } = await client
    .from("sprints")
    .select("*")
    .lte("start_date", today)
    .gte("end_date", today)
    .order("end_date", { ascending: true })
    .limit(1);
  throwOnError(error, "load current sprint");
  const row = (data ?? [])[0];
  return row ? toSprint(row) : null;
}

export async function createSprint(data: SprintWrite): Promise<Sprint> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("sprints")
    .insert({ ...toRow(data), user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "create sprint");
  return toSprint(row as unknown as SprintRow);
}

export async function updateSprint(
  id: string,
  data: Partial<SprintWrite>,
): Promise<Sprint> {
  const client = getClient();
  const { data: row, error } = await client
    .from("sprints")
    .update(toRow(data) as never)
    .eq("id", id)
    .select("*")
    .single();
  throwOnError(error, "update sprint");
  return toSprint(row as unknown as SprintRow);
}

/** Convenience update for the retrospective field only. */
export async function updateSprintRetrospective(
  id: string,
  retrospective: string,
): Promise<Sprint> {
  return updateSprint(id, { retrospective });
}

/**
 * Delete a sprint. The sprint_tasks join rows cascade in the database
 * (ON DELETE CASCADE), so a sprint delete never touches the underlying tasks —
 * only the links to this sprint are removed.
 */
export async function deleteSprint(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from("sprints").delete().eq("id", id);
  throwOnError(error, "delete sprint");
}

// ---------------------------------------------------------------------------
// Sprint tasks (join)
// ---------------------------------------------------------------------------

export async function listSprintTasks(): Promise<SprintTask[]> {
  const client = getClient();
  const { data, error } = await client
    .from("sprint_tasks")
    .select("*")
    .order("created_at", { ascending: true });
  throwOnError(error, "load sprint tasks");
  return (data ?? []).map(toSprintTask);
}

export async function addTaskToSprint(
  sprintId: string,
  taskId: string,
): Promise<SprintTask> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("sprint_tasks")
    .insert({ sprint_id: sprintId, task_id: taskId, user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "add task to sprint");
  return toSprintTask(row as unknown as SprintTaskRow);
}

export async function removeTaskFromSprint(
  sprintId: string,
  taskId: string,
): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from("sprint_tasks")
    .delete()
    .eq("sprint_id", sprintId)
    .eq("task_id", taskId);
  throwOnError(error, "remove task from sprint");
}

/** Resolve the tasks linked to a single sprint via the join table. */
export async function listTasksForSprint(sprintId: string): Promise<Task[]> {
  const client = getClient();
  const { data: links, error: linkError } = await client
    .from("sprint_tasks")
    .select("task_id")
    .eq("sprint_id", sprintId);
  throwOnError(linkError, "load sprint task links");

  const ids = (links ?? []).map((link) => (link as { task_id: string }).task_id);
  if (ids.length === 0) return [];

  const { data: rows, error: taskError } = await client
    .from("tasks")
    .select("*")
    .in("id", ids);
  throwOnError(taskError, "load tasks for sprint");
  return (rows ?? []).map((row) => toTask(row as unknown as TaskRow));
}
