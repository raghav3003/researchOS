"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CalendarRange, Plus } from "lucide-react";

import type { Sprint } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { SprintListPanel } from "@/components/sprints/sprint-list-panel";
import { SprintDetailPanel } from "@/components/sprints/sprint-detail-panel";
import { SprintFormDialog } from "@/components/sprints/sprint-form-dialog";
import { AssignTasksDialog } from "@/components/sprints/assign-tasks-dialog";
import { getCurrentSprint } from "@/lib/progress";
import { useSprints } from "@/lib/store/hooks";

export function SprintBoard() {
  const {
    sprints,
    sprintTasks,
    tasks,
    projects,
    hydrated,
    error,
    setTaskStatus,
    deleteSprint,
    addTaskToSprint,
    removeTaskFromSprint,
  } = useSprints();

  const [selectedIdState, setSelectedIdState] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSprint, setEditingSprint] = useState<Sprint | undefined>(undefined);
  const [assignOpen, setAssignOpen] = useState(false);

  const current = useMemo(() => getCurrentSprint(sprints), [sprints]);

  // Default to the current sprint, else the most recent; fall back when the
  // selected sprint no longer exists (e.g. after a delete).
  const fallbackId = current?.id ?? sprints[0]?.id ?? null;
  const selectedId =
    selectedIdState && sprints.some((sprint) => sprint.id === selectedIdState)
      ? selectedIdState
      : fallbackId;
  const selected = sprints.find((sprint) => sprint.id === selectedId) ?? null;

  const linkedIds = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(
      sprintTasks.filter((link) => link.sprintId === selected.id).map((link) => link.taskId),
    );
  }, [selected, sprintTasks]);

  function openCreate() {
    setEditingSprint(undefined);
    setFormOpen(true);
  }

  function openEdit() {
    if (!selected) return;
    setEditingSprint(selected);
    setFormOpen(true);
  }

  function handleDelete() {
    if (!selected) return;
    if (window.confirm(`Delete "${selected.title}"? Its tasks will stay, only the sprint is removed.`)) {
      deleteSprint(selected.id);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sprints"
        description="Plan focused weekly sprints and track their completion."
      />

      {!hydrated ? (
        <LoadingList />
      ) : sprints.length === 0 ? (
        error ? (
          <EmptyState icon={AlertTriangle} title="Couldn't load sprints" description={error} />
        ) : (
          <EmptyState
            icon={CalendarRange}
            title="No sprints yet"
            description="Plan a weekly sprint to focus your week and track progress."
            className="py-12"
          >
            <Button onClick={openCreate} className="mt-2">
              <Plus aria-hidden />
              New sprint
            </Button>
          </EmptyState>
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="lg:col-span-1">
            <SprintListPanel
              sprints={sprints}
              sprintTasks={sprintTasks}
              tasks={tasks}
              selectedId={selectedId}
              onSelect={setSelectedIdState}
              onNew={openCreate}
            />
          </div>
          <div className="lg:col-span-2">
            {selected ? (
              <SprintDetailPanel
                sprint={selected}
                sprintTasks={sprintTasks}
                tasks={tasks}
                projects={projects}
                onEdit={openEdit}
                onDelete={handleDelete}
                onAssign={() => setAssignOpen(true)}
                onRemoveTask={(taskId) => removeTaskFromSprint(selected.id, taskId)}
                onToggleTaskDone={(taskId, done) =>
                  setTaskStatus(taskId, done ? "done" : "not_started")
                }
              />
            ) : (
              <EmptyState
                icon={CalendarRange}
                title="Select a sprint"
                description="Choose a sprint from the list to see its details."
              />
            )}
          </div>
        </div>
      )}

      <SprintFormDialog open={formOpen} onOpenChange={setFormOpen} sprint={editingSprint} />

      {selected ? (
        <AssignTasksDialog
          open={assignOpen}
          onOpenChange={setAssignOpen}
          sprintId={selected.id}
          tasks={tasks}
          projects={projects}
          linkedIds={linkedIds}
          onAdd={(taskId) => addTaskToSprint(selected.id, taskId)}
          onRemove={(taskId) => removeTaskFromSprint(selected.id, taskId)}
        />
      ) : null}
    </div>
  );
}
