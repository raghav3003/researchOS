import type { Goal, Priority, ProjectStatus } from "@/types";
import type { GoalRow } from "@/types/database";
import {
  dateOrNull,
  getClient,
  requireUserId,
  textOrNull,
  throwOnError,
} from "./client";

/** Writable goal fields (camelCase) accepted by create/update. */
export interface GoalWrite {
  title: string;
  description?: string;
  priority: Priority;
  status: ProjectStatus;
  deadline?: string;
  successMetric?: string;
}

function toGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    priority: row.priority,
    status: row.status,
    deadline: row.deadline ?? undefined,
    successMetric: row.success_metric ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Map a (partial) write payload to snake_case columns, touching only present keys. */
function toRow(data: Partial<GoalWrite>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if ("title" in data) row.title = data.title;
  if ("description" in data) row.description = textOrNull(data.description);
  if ("priority" in data) row.priority = data.priority;
  if ("status" in data) row.status = data.status;
  if ("deadline" in data) row.deadline = dateOrNull(data.deadline);
  if ("successMetric" in data) row.success_metric = textOrNull(data.successMetric);
  return row;
}

export async function listGoals(): Promise<Goal[]> {
  const client = getClient();
  const { data, error } = await client
    .from("goals")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError(error, "load goals");
  return (data ?? []).map(toGoal);
}

export async function createGoal(data: GoalWrite): Promise<Goal> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("goals")
    .insert({ ...toRow(data), user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "create goal");
  return toGoal(row as unknown as GoalRow);
}

export async function updateGoal(id: string, data: Partial<GoalWrite>): Promise<Goal> {
  const client = getClient();
  const { data: row, error } = await client
    .from("goals")
    .update(toRow(data) as never)
    .eq("id", id)
    .select("*")
    .single();
  throwOnError(error, "update goal");
  return toGoal(row as unknown as GoalRow);
}

/**
 * Delete a goal. Linked projects are unassigned first (goal_id -> null) so that
 * deleting a goal never deletes the user's projects. (The schema's ON DELETE
 * SET NULL is a backstop; we do it explicitly for clarity and immediacy.)
 */
export async function deleteGoal(id: string): Promise<void> {
  const client = getClient();

  const { error: unassignError } = await client
    .from("projects")
    .update({ goal_id: null } as never)
    .eq("goal_id", id);
  throwOnError(unassignError, "unassign linked projects");

  const { error } = await client.from("goals").delete().eq("id", id);
  throwOnError(error, "delete goal");
}
