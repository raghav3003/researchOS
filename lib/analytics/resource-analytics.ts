import type { Resource, ResourceStatus, ResourceType } from "@/types";
import {
  RESOURCE_STATUS_LABELS,
  RESOURCE_STATUSES,
  RESOURCE_TYPE_LABELS,
  RESOURCE_TYPES,
} from "@/lib/labels";
import { getReadingQueue } from "@/lib/dashboard";
import type { CategoryCount } from "./task-analytics";

export interface ResourceAnalytics {
  total: number;
  statusDistribution: CategoryCount<ResourceStatus>[];
  /** Only resource types that have at least one resource (keeps the chart tidy). */
  typeDistribution: CategoryCount<ResourceType>[];
  /** to_read + reading + skimmed (the dashboard reading queue). */
  readingQueueCount: number;
  summarizedCount: number;
  implementedCount: number;
}

export function resourceStatusDistribution(
  resources: Resource[],
): CategoryCount<ResourceStatus>[] {
  return RESOURCE_STATUSES.map((status) => ({
    key: status,
    label: RESOURCE_STATUS_LABELS[status],
    count: resources.filter((resource) => resource.status === status).length,
  }));
}

export function resourceTypeDistribution(
  resources: Resource[],
): CategoryCount<ResourceType>[] {
  return RESOURCE_TYPES.map((type) => ({
    key: type,
    label: RESOURCE_TYPE_LABELS[type],
    count: resources.filter((resource) => resource.resourceType === type).length,
  })).filter((datum) => datum.count > 0);
}

export function buildResourceAnalytics(resources: Resource[]): ResourceAnalytics {
  return {
    total: resources.length,
    statusDistribution: resourceStatusDistribution(resources),
    typeDistribution: resourceTypeDistribution(resources),
    readingQueueCount: getReadingQueue(resources).length,
    summarizedCount: resources.filter((resource) => resource.status === "summarized").length,
    implementedCount: resources.filter((resource) => resource.status === "implemented").length,
  };
}
