import type { Area, Priority, Task, TaskStatus } from "@/types";
import type { TaskRow } from "@/types/database";
import {
  dateOrNull,
  getClient,
  numberOrNull,
  requireUserId,
  textOrNull,
  throwOnError,
} from "./client";

/** Writable task fields (camelCase) accepted by create/update. */
export interface TaskWrite {
  projectId?: string;
  title: string;
  description?: string;
  area: Area;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  progress: number;
  notes?: string;
  completedAt?: string;
}

export function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    projectId: row.project_id ?? undefined,
    title: row.title,
    description: row.description ?? undefined,
    area: row.area,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date ?? undefined,
    estimatedMinutes: row.estimated_minutes ?? undefined,
    actualMinutes: row.actual_minutes ?? undefined,
    progress: row.progress,
    notes: row.notes ?? undefined,
    completedAt: row.completed_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(data: Partial<TaskWrite>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if ("projectId" in data) row.project_id = data.projectId ?? null;
  if ("title" in data) row.title = data.title;
  if ("description" in data) row.description = textOrNull(data.description);
  if ("area" in data) row.area = data.area;
  if ("status" in data) row.status = data.status;
  if ("priority" in data) row.priority = data.priority;
  if ("dueDate" in data) row.due_date = dateOrNull(data.dueDate);
  if ("estimatedMinutes" in data) row.estimated_minutes = numberOrNull(data.estimatedMinutes);
  if ("actualMinutes" in data) row.actual_minutes = numberOrNull(data.actualMinutes);
  if ("progress" in data) row.progress = data.progress;
  if ("notes" in data) row.notes = textOrNull(data.notes);
  if ("completedAt" in data) row.completed_at = textOrNull(data.completedAt);
  return row;
}

export async function listTasks(): Promise<Task[]> {
  const client = getClient();
  const { data, error } = await client
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError(error, "load tasks");
  return (data ?? []).map(toTask);
}

export async function createTask(data: TaskWrite): Promise<Task> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("tasks")
    .insert({ ...toRow(data), user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "create task");
  return toTask(row as unknown as TaskRow);
}

export async function updateTask(id: string, data: Partial<TaskWrite>): Promise<Task> {
  const client = getClient();
  const { data: row, error } = await client
    .from("tasks")
    .update(toRow(data) as never)
    .eq("id", id)
    .select("*")
    .single();
  throwOnError(error, "update task");
  return toTask(row as unknown as TaskRow);
}

/** Delete a single task only (no cascade to other user work). */
export async function deleteTask(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from("tasks").delete().eq("id", id);
  throwOnError(error, "delete task");
}
