import { Clock } from "lucide-react";

import type { Task } from "@/types";
import { AreaBadge, PriorityBadge } from "@/components/dashboard/badges";
import { daysUntil, formatDueLabel } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** One task line: title, priority + area badges, and a due-date hint. */
export function TaskRow({ task }: { task: Task }) {
  const overdue = task.dueDate ? daysUntil(task.dueDate) < 0 : false;

  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0 space-y-1.5">
        <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <AreaBadge area={task.area} />
        </div>
      </div>
      {task.dueDate ? (
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 whitespace-nowrap text-xs",
            overdue ? "text-danger" : "text-muted-foreground",
          )}
        >
          <Clock className="size-3" aria-hidden />
          {formatDueLabel(task.dueDate)}
        </span>
      ) : null}
    </div>
  );
}
