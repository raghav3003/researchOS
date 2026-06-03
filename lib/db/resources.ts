import type {
  Area,
  Priority,
  Resource,
  ResourceDepth,
  ResourceStatus,
  ResourceType,
} from "@/types";
import type { ResourceRow } from "@/types/database";
import {
  dateOrNull,
  getClient,
  numberOrNull,
  requireUserId,
  textOrNull,
  throwOnError,
} from "./client";

/** Writable resource fields (camelCase) accepted by create/update. */
export interface ResourceWrite {
  projectId?: string;
  title: string;
  resourceType: ResourceType;
  url?: string;
  area: Area;
  priority: Priority;
  depth: ResourceDepth;
  status: ResourceStatus;
  estimatedMinutes?: number;
  notes?: string;
  summary?: string;
  keyTakeaways?: string;
  dateStarted?: string;
  dateCompleted?: string;
}

function toResource(row: ResourceRow): Resource {
  return {
    id: row.id,
    projectId: row.project_id ?? undefined,
    title: row.title,
    resourceType: row.resource_type,
    url: row.url ?? undefined,
    area: row.area,
    priority: row.priority,
    depth: row.depth,
    status: row.status,
    estimatedMinutes: row.estimated_minutes ?? undefined,
    notes: row.notes ?? undefined,
    summary: row.summary ?? undefined,
    keyTakeaways: row.key_takeaways ?? undefined,
    dateStarted: row.date_started ?? undefined,
    dateCompleted: row.date_completed ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(data: Partial<ResourceWrite>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if ("projectId" in data) row.project_id = data.projectId ?? null;
  if ("title" in data) row.title = data.title;
  if ("resourceType" in data) row.resource_type = data.resourceType;
  if ("url" in data) row.url = textOrNull(data.url);
  if ("area" in data) row.area = data.area;
  if ("priority" in data) row.priority = data.priority;
  if ("depth" in data) row.depth = data.depth;
  if ("status" in data) row.status = data.status;
  if ("estimatedMinutes" in data) row.estimated_minutes = numberOrNull(data.estimatedMinutes);
  if ("notes" in data) row.notes = textOrNull(data.notes);
  if ("summary" in data) row.summary = textOrNull(data.summary);
  if ("keyTakeaways" in data) row.key_takeaways = textOrNull(data.keyTakeaways);
  if ("dateStarted" in data) row.date_started = dateOrNull(data.dateStarted);
  if ("dateCompleted" in data) row.date_completed = dateOrNull(data.dateCompleted);
  return row;
}

export async function listResources(): Promise<Resource[]> {
  const client = getClient();
  const { data, error } = await client
    .from("resources")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError(error, "load resources");
  return (data ?? []).map(toResource);
}

export async function createResource(data: ResourceWrite): Promise<Resource> {
  const client = getClient();
  const userId = await requireUserId(client);
  const { data: row, error } = await client
    .from("resources")
    .insert({ ...toRow(data), user_id: userId } as never)
    .select("*")
    .single();
  throwOnError(error, "create resource");
  return toResource(row as unknown as ResourceRow);
}

export async function updateResource(
  id: string,
  data: Partial<ResourceWrite>,
): Promise<Resource> {
  const client = getClient();
  const { data: row, error } = await client
    .from("resources")
    .update(toRow(data) as never)
    .eq("id", id)
    .select("*")
    .single();
  throwOnError(error, "update resource");
  return toResource(row as unknown as ResourceRow);
}

/** Delete a single resource only (no cascade to other user work). */
export async function deleteResource(id: string): Promise<void> {
  const client = getClient();
  const { error } = await client.from("resources").delete().eq("id", id);
  throwOnError(error, "delete resource");
}
