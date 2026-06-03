import type {
  Area,
  Priority,
  ProjectStatus,
  ResourceDepth,
  ResourceStatus,
  ResourceType,
  TaskStatus,
} from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AREA_CLASSES,
  AREA_LABELS,
  PRIORITY_CLASSES,
  PRIORITY_LABELS,
  PROJECT_STATUS_CLASSES,
  PROJECT_STATUS_LABELS,
  RESOURCE_DEPTH_LABELS,
  RESOURCE_STATUS_CLASSES,
  RESOURCE_STATUS_LABELS,
  RESOURCE_TYPE_LABELS,
  TASK_STATUS_CLASSES,
  TASK_STATUS_LABELS,
} from "@/lib/labels";

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent", PRIORITY_CLASSES[priority])}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}

export function AreaBadge({ area }: { area: Area }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent", AREA_CLASSES[area])}>
      {AREA_LABELS[area]}
    </Badge>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent", TASK_STATUS_CLASSES[status])}>
      {TASK_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent", PROJECT_STATUS_CLASSES[status])}>
      {PROJECT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
  return (
    <Badge
      variant="secondary"
      className={cn("border-transparent", RESOURCE_STATUS_CLASSES[status])}
    >
      {RESOURCE_STATUS_LABELS[status]}
    </Badge>
  );
}

export function ResourceTypeBadge({ type }: { type: ResourceType }) {
  return <Badge variant="outline">{RESOURCE_TYPE_LABELS[type]}</Badge>;
}

export function ResourceDepthBadge({ depth }: { depth: ResourceDepth }) {
  return (
    <Badge variant="secondary" className="border-transparent bg-muted text-muted-foreground">
      {RESOURCE_DEPTH_LABELS[depth]}
    </Badge>
  );
}
