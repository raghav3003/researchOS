"use client";

import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  MoreHorizontal,
  PlayCircle,
} from "lucide-react";

import type { Project, Task } from "@/types";
import { AreaBadge, PriorityBadge } from "@/components/dashboard/badges";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDueLabel } from "@/lib/dates";
import { getTaskDueState } from "@/lib/reminders";
import { useReminders } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";

/**
 * One actionable reminder for a task: quick "mark done"/"in progress" toggles,
 * defer-by-N-days, and an open-project link when the task belongs to a project.
 */
export function ReminderTaskRow({ task, project }: { task: Task; project?: Project }) {
  const { setTaskStatus, deferTask } = useReminders();
  const dueState = getTaskDueState(task);

  return (
    <div className="flex items-start gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm font-medium text-foreground">{task.title}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <AreaBadge area={task.area} />
          {task.dueDate ? (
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
              <CalendarClock className="size-3" aria-hidden />
              {formatDueLabel(task.dueDate)}
            </span>
          ) : null}
          {project ? (
            <Link
              href={`/projects/${project.id}`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="size-3" aria-hidden />
              {project.title}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTaskStatus(task.id, "done")}
          aria-label={`Mark "${task.title}" done`}
        >
          <CheckCircle2 aria-hidden />
          Done
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`More actions for "${task.title}"`}>
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={() => setTaskStatus(task.id, "in_progress")}>
              <PlayCircle aria-hidden />
              Mark in progress
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setTaskStatus(task.id, "not_started")}>
              <Circle aria-hidden />
              Mark not started
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => deferTask(task.id, 1)}>
              <CalendarClock aria-hidden />
              Defer 1 day
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => deferTask(task.id, 3)}>
              <CalendarClock aria-hidden />
              Defer 3 days
            </DropdownMenuItem>
            {project ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={`/projects/${project.id}`}>
                    <ExternalLink aria-hidden />
                    Open project
                  </Link>
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
