"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ListChecks, Plus } from "lucide-react";

import type { Task } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { ALL_FILTER } from "@/components/shared/filter-select";
import {
  DEFAULT_TASK_FILTERS,
  TaskFilters,
  type TaskFilterValues,
} from "@/components/tasks/task-filters";
import { TaskListItem } from "@/components/tasks/task-list-item";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { PRIORITY_RANK } from "@/lib/labels";
import { parseLocalDate } from "@/lib/dates";
import { useTasks } from "@/lib/store/hooks";

function sortTasks(a: Task, b: Task): number {
  const doneA = a.status === "done" || a.status === "skipped";
  const doneB = b.status === "done" || b.status === "skipped";
  if (doneA !== doneB) return doneA ? 1 : -1;

  const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (byPriority !== 0) return byPriority;

  const dueA = a.dueDate ? parseLocalDate(a.dueDate).getTime() : Infinity;
  const dueB = b.dueDate ? parseLocalDate(b.dueDate).getTime() : Infinity;
  return dueA - dueB;
}

export function TaskList() {
  const { tasks, projects, hydrated, error } = useTasks();
  const [filters, setFilters] = useState<TaskFilterValues>(DEFAULT_TASK_FILTERS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const filtered = useMemo(
    () =>
      tasks.filter(
        (task) =>
          (filters.status === ALL_FILTER || task.status === filters.status) &&
          (filters.priority === ALL_FILTER || task.priority === filters.priority) &&
          (filters.area === ALL_FILTER || task.area === filters.area),
      ),
    [tasks, filters],
  );

  const groups = useMemo(() => {
    const byProject = new Map<string, Task[]>();
    const unassigned: Task[] = [];
    for (const task of filtered) {
      if (task.projectId) {
        const list = byProject.get(task.projectId) ?? [];
        list.push(task);
        byProject.set(task.projectId, list);
      } else {
        unassigned.push(task);
      }
    }

    const result: { key: string; title: string; tasks: Task[] }[] = [];
    for (const project of projects) {
      const list = byProject.get(project.id);
      if (list && list.length > 0) {
        result.push({ key: project.id, title: project.title, tasks: list.sort(sortTasks) });
      }
    }
    if (unassigned.length > 0) {
      result.push({ key: "unassigned", title: "Unassigned", tasks: unassigned.sort(sortTasks) });
    }
    return result;
  }, [filtered, projects]);

  function openAdd() {
    setEditingTask(undefined);
    setDialogOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Everything to execute, grouped by project."
        action={
          <Button onClick={openAdd}>
            <Plus aria-hidden />
            New task
          </Button>
        }
      />

      {!hydrated ? (
        <LoadingList />
      ) : tasks.length === 0 ? (
        error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load tasks"
            description={error}
          />
        ) : (
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Create your first task to start building momentum."
          />
        )
      ) : (
        <>
          <TaskFilters values={filters} onChange={setFilters} />

          {groups.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="No tasks match these filters"
              description="Try clearing a filter to see more."
            />
          ) : (
            <div className="space-y-6">
              {groups.map((group) => (
                <section key={group.key} className="space-y-2">
                  <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    {group.title}
                    <span className="text-xs text-muted-foreground/70">{group.tasks.length}</span>
                  </h2>
                  <div className="space-y-2">
                    {group.tasks.map((task) => (
                      <TaskListItem key={task.id} task={task} onEdit={openEdit} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      <TaskFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editingTask}
        projects={projects}
      />
    </div>
  );
}
