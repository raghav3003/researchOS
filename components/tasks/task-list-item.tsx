"use client";

import { CalendarRange, Clock, Pencil, Trash2 } from "lucide-react";

import type { Task } from "@/types";
import { AreaBadge, PriorityBadge } from "@/components/dashboard/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_STATUS_OPTIONS } from "@/lib/labels";
import { formatDueLabel } from "@/lib/dates";
import { getTaskDueState } from "@/lib/reminders";
import { useCurrentSprintTaskIds, useTasks } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";

export function TaskListItem({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
  const { setTaskStatus, deleteTask } = useTasks();
  const currentSprintTaskIds = useCurrentSprintTaskIds();
  const dueState = getTaskDueState(task);
  const isDone = task.status === "done";
  const inCurrentSprint = currentSprintTaskIds.has(task.id);

  function handleDelete() {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  }

  return (
    <div className="flex items-start gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10 transition-colors hover:ring-foreground/20">
      <Checkbox
        checked={isDone}
        onCheckedChange={(checked) =>
          setTaskStatus(task.id, checked ? "done" : "not_started")
        }
        aria-label={isDone ? `Mark "${task.title}" not done` : `Mark "${task.title}" done`}
        className="mt-1"
      />

      <div className="min-w-0 flex-1 space-y-1.5">
        <p
          className={cn(
            "text-sm font-medium text-foreground",
            isDone && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <AreaBadge area={task.area} />
          {inCurrentSprint ? (
            <Badge
              variant="secondary"
              className="border-transparent bg-primary/15 text-primary"
            >
              <CalendarRange className="size-3" aria-hidden />
              Sprint
            </Badge>
          ) : null}
          {dueState !== "none" && task.dueDate ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs",
                dueState === "overdue"
                  ? "text-danger"
                  : dueState === "due_today"
                    ? "text-warning"
                    : "text-muted-foreground",
              )}
            >
              <Clock className="size-3" aria-hidden />
              {formatDueLabel(task.dueDate)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Select value={task.status} onValueChange={(value) => setTaskStatus(task.id, value as Task["status"])}>
          <SelectTrigger size="sm" aria-label="Update status" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TASK_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="ghost" size="icon-sm" aria-label="Edit task" onClick={() => onEdit(task)}>
          <Pencil aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Delete task" onClick={handleDelete}>
          <Trash2 aria-hidden />
        </Button>
      </div>
    </div>
  );
}
