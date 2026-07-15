"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Columns3, ListChecks, Plus, Rows3 } from "lucide-react";

import type { Task, TaskStatus } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { ALL_FILTER } from "@/components/shared/filter-select";
import { ViewToggle, type ViewToggleOption } from "@/components/shared/view-toggle";
import {
  DEFAULT_TASK_FILTERS,
  TaskFilters,
  type TaskFilterValues,
} from "@/components/tasks/task-filters";
import { TaskBoard } from "@/components/tasks/task-board";
import { TaskListItem } from "@/components/tasks/task-list-item";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { PRIORITY_RANK } from "@/lib/labels";
import { parseLocalDate } from "@/lib/dates";
import { useCurrentSprintTaskIds, useTasks } from "@/lib/store/hooks";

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

type TaskView = "list" | "board";

const VIEW_STORAGE_KEY = "researchos.tasks-view";

const VIEW_OPTIONS: ViewToggleOption<TaskView>[] = [
  { value: "list", label: "List", icon: Rows3 },
  { value: "board", label: "Board", icon: Columns3 },
];

// The view preference lives in localStorage, exposed as an external store so
// the first client render can pick it up without an effect (SSR falls back to
// "list").
const viewListeners = new Set<() => void>();

function subscribeToView(listener: () => void): () => void {
  viewListeners.add(listener);
  return () => {
    viewListeners.delete(listener);
  };
}

function getStoredView(): TaskView {
  return window.localStorage.getItem(VIEW_STORAGE_KEY) === "board" ? "board" : "list";
}

function setStoredView(next: TaskView) {
  window.localStorage.setItem(VIEW_STORAGE_KEY, next);
  for (const listener of viewListeners) listener();
}

export function TaskList() {
  const { tasks, projects, hydrated, error, setTaskStatus, deleteTask } = useTasks();
  const currentSprintTaskIds = useCurrentSprintTaskIds();
  const [filters, setFilters] = useState<TaskFilterValues>(DEFAULT_TASK_FILTERS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus | undefined>(undefined);

  const view = useSyncExternalStore(subscribeToView, getStoredView, (): TaskView => "list");

  const filtered = useMemo(
    () =>
      tasks.filter(
        (task) =>
          (view === "board" ||
            filters.status === ALL_FILTER ||
            task.status === filters.status) &&
          (filters.priority === ALL_FILTER || task.priority === filters.priority) &&
          (filters.area === ALL_FILTER || task.area === filters.area),
      ),
    [tasks, filters, view],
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

  function openAdd(status?: TaskStatus) {
    setEditingTask(undefined);
    setDefaultStatus(status);
    setDialogOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setDefaultStatus(undefined);
    setDialogOpen(true);
  }

  function handleDelete(task: Task) {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description={
          view === "board"
            ? "Drag cards between columns to update status."
            : "Everything to execute, grouped by project."
        }
        action={
          <Button onClick={() => openAdd()}>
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ViewToggle
              label="Task view"
              value={view}
              onChange={setStoredView}
              options={VIEW_OPTIONS}
            />
            <TaskFilters values={filters} onChange={setFilters} hideStatus={view === "board"} />
          </div>

          {view === "board" ? (
            <TaskBoard
              tasks={filtered}
              projects={projects}
              currentSprintTaskIds={currentSprintTaskIds}
              onEdit={openEdit}
              onAdd={openAdd}
              onMove={setTaskStatus}
              onDelete={handleDelete}
            />
          ) : groups.length === 0 ? (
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
        defaultStatus={defaultStatus}
        projects={projects}
      />
    </div>
  );
}
