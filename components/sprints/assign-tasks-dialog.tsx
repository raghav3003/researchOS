"use client";

import { useMemo, useState } from "react";
import { ListChecks, Search } from "lucide-react";

import type { Project, Task } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/layout/empty-state";
import { PriorityBadge, TaskStatusBadge } from "@/components/dashboard/badges";

interface AssignTasksDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sprintId: string;
  tasks: Task[];
  projects: Project[];
  /** Ids of tasks already linked to this sprint. */
  linkedIds: Set<string>;
  onAdd: (taskId: string) => void;
  onRemove: (taskId: string) => void;
}

/**
 * Toggle which existing tasks belong to a sprint. Each checkbox add/removes the
 * link immediately (no separate save step), so the detail panel stays in sync.
 */
export function AssignTasksDialog({
  open,
  onOpenChange,
  tasks,
  projects,
  linkedIds,
  onAdd,
  onRemove,
}: AssignTasksDialogProps) {
  const [query, setQuery] = useState("");

  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects) map.set(project.id, project.title);
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((task) => task.title.toLowerCase().includes(q));
  }, [tasks, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign tasks</DialogTitle>
          <DialogDescription>
            Check a task to add it to this sprint; uncheck to remove it.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="pl-9"
          />
        </div>

        <div className="-mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto px-1">
          {tasks.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="No tasks yet"
              description="Create tasks first, then assign them to a sprint."
            />
          ) : filtered.length === 0 ? (
            <EmptyState icon={Search} title="No tasks match your search" />
          ) : (
            filtered.map((task) => {
              const checked = linkedIds.has(task.id);
              const project = task.projectId ? projectName.get(task.projectId) : undefined;
              return (
                <label
                  key={task.id}
                  className="flex cursor-pointer items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) => (value ? onAdd(task.id) : onRemove(task.id))}
                    aria-label={
                      checked
                        ? `Remove "${task.title}" from sprint`
                        : `Add "${task.title}" to sprint`
                    }
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      <TaskStatusBadge status={task.status} />
                      <span className="truncate text-xs text-muted-foreground">
                        {project ?? "Unassigned"}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
