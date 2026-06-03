import type { Area, Priority, ProjectStatus, TaskStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AREA_CLASSES,
  AREA_LABELS,
  PRIORITY_CLASSES,
  PRIORITY_LABELS,
  PROJECT_STATUS_CLASSES,
  PROJECT_STATUS_LABELS,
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
