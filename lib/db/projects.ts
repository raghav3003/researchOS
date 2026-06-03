import type { Priority, Project, ProjectStatus } from "@/types";
import type { ProjectRow } from "@/types/database";
import {
  dateOrNull,
  getClient,
  requireUserId,
  textOrNull,
  throwOnError,
} from "./client";

/** Writable project fields (camelCase) accepted by create/update. */
export interface ProjectWrite {
  goalId?: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  deadline?: string;
  githubUrl?: string;
  reportUrl?: string;
}

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    goalId: row.goal_id ?? undefined,
    title: row.title,
    description: row.description ?? undefined,
    status: row.status,
    priority: row.priority,
    deadline: row.deadline ?? undefined,
    githubUrl: row.github_url ?? undefined,
    reportUrl: row.report_url ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(data: Partial<ProjectWrite>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if ("goalId" in data) row.goal_id = data.goalId ?? null;
  if ("title" in data) row.title = data.title;
  if ("description" in data) row.description = textOrNull(data.description);
  if ("status" in data) row.status = data.status;
  if ("priority" in data) row.priority = data.priority;
  if ("deadline" in data) row.deadline = dateOrNull(data.deadline);
  if ("githubUrl" in data) row.github_url = textOrNull(data.githubUrl);
  if ("reportUrl" in data) row.report_url = textOrNull(data.reportUrl);
  return row;
}

export async function listProjects(): Promise<Project[]> {
  const client = getClient();
  const { data, error } = await client
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError(error, "load projects");
  return (data ?? []).map(toProject);
}

export async function createProject(data: ProjectWrite): Promise<Project> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("projects")
    .insert({ ...toRow(data), user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "create project");
  return toProject(row as unknown as ProjectRow);
}

export async function updateProject(
  id: string,
  data: Partial<ProjectWrite>,
): Promise<Project> {
  const client = getClient();
  const { data: row, error } = await client
    .from("projects")
    .update(toRow(data) as never)
    .eq("id", id)
    .select("*")
    .single();
  throwOnError(error, "update project");
  return toProject(row as unknown as ProjectRow);
}

/**
 * Delete a project. Linked tasks and resources are unassigned first
 * (project_id -> null) so deleting a project never deletes the user's work.
 */
export async function deleteProject(id: string): Promise<void> {
  const client = getClient();

  const { error: taskError } = await client
    .from("tasks")
    .update({ project_id: null } as never)
    .eq("project_id", id);
  throwOnError(taskError, "unassign linked tasks");

  const { error: resourceError } = await client
    .from("resources")
    .update({ project_id: null } as never)
    .eq("project_id", id);
  throwOnError(resourceError, "unassign linked resources");

  const { error } = await client.from("projects").delete().eq("id", id);
  throwOnError(error, "delete project");
}
