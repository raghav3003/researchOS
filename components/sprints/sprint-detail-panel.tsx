"use client";

import { useMemo } from "react";
import {
  CalendarRange,
  ListChecks,
  Pencil,
  Plus,
  Sparkle,
  Target,
  Trash2,
  X,
} from "lucide-react";

import type { Project, Sprint, SprintTask, Task } from "@/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/layout/empty-state";
import { PriorityBadge } from "@/components/dashboard/badges";
import { RetrospectiveEditor } from "@/components/sprints/retrospective-editor";
import { calculateSprintProgress, getSprintTasks } from "@/lib/progress";
import { formatDate, formatDueLabel, daysUntil } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface SprintDetailPanelProps {
  sprint: Sprint;
  sprintTasks: SprintTask[];
  tasks: Task[];
  projects: Project[];
  onEdit: () => void;
  onDelete: () => void;
  onAssign: () => void;
  onRemoveTask: (taskId: string) => void;
  onToggleTaskDone: (taskId: string, done: boolean) => void;
}

/** Right-hand panel: full detail and actions for the selected sprint. */
export function SprintDetailPanel({
  sprint,
  sprintTasks,
  tasks,
  projects,
  onEdit,
  onDelete,
  onAssign,
  onRemoveTask,
  onToggleTaskDone,
}: SprintDetailPanelProps) {
  const linkedTasks = useMemo(
    () => getSprintTasks(sprint, sprintTasks, tasks),
    [sprint, sprintTasks, tasks],
  );

  const progress = calculateSprintProgress(sprint, linkedTasks);
  const counted = linkedTasks.filter((task) => task.status !== "skipped");
  const doneCount = counted.filter((task) => task.status === "done").length;
  const remaining = daysUntil(sprint.endDate);

  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects) map.set(project.id, project.title);
    return map;
  }, [projects]);

  return (
    <div className="space-y-6 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="font-heading text-xl font-semibold tracking-tight">{sprint.title}</h2>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarRange className="size-4 shrink-0" aria-hidden />
            {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label="Edit sprint" onClick={onEdit}>
            <Pencil aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete sprint" onClick={onDelete}>
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>

      {sprint.theme ? (
        <p className="flex items-center gap-1.5 text-sm text-foreground">
          <Sparkle className="size-4 shrink-0 text-primary" aria-hidden />
          {sprint.theme}
        </p>
      ) : null}

      {sprint.objective ? (
        <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
          <Target className="mt-0.5 size-4 shrink-0" aria-hidden />
          {sprint.objective}
        </p>
      ) : null}

      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <span className="text-2xl font-semibold tracking-tight">{progress}%</span>
          <span className="text-xs text-muted-foreground">
            {doneCount} of {counted.length} done
            {remaining <= 0
              ? " · sprint ended"
              : ` · ${remaining} ${remaining === 1 ? "day" : "days"} left`}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <ListChecks className="size-4 text-muted-foreground" aria-hidden />
            Tasks
            <span className="text-xs text-muted-foreground">{linkedTasks.length}</span>
          </h3>
          <Button variant="ghost" size="sm" onClick={onAssign}>
            <Plus aria-hidden />
            Assign tasks
          </Button>
        </div>

        {linkedTasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks in this sprint"
            description="Assign existing tasks to track them this week."
          />
        ) : (
          <div className="space-y-2">
            {linkedTasks.map((task) => {
              const isDone = task.status === "done";
              const project = task.projectId ? projectName.get(task.projectId) : undefined;
              return (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-lg bg-muted/30 p-3 ring-1 ring-foreground/5"
                >
                  <Checkbox
                    checked={isDone}
                    onCheckedChange={(checked) => onToggleTaskDone(task.id, Boolean(checked))}
                    aria-label={
                      isDone ? `Mark "${task.title}" not done` : `Mark "${task.title}" done`
                    }
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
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
                      {task.dueDate ? (
                        <span className="text-xs text-muted-foreground">
                          {formatDueLabel(task.dueDate)}
                        </span>
                      ) : null}
                      {project ? (
                        <span className="truncate text-xs text-muted-foreground">{project}</span>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove "${task.title}" from sprint`}
                    onClick={() => onRemoveTask(task.id)}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-medium">Retrospective</h3>
        <RetrospectiveEditor sprint={sprint} />
      </section>
    </div>
  );
}
