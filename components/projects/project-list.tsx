"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, FolderKanban, Plus } from "lucide-react";

import type { Project } from "@/types";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { LoadingList } from "@/components/shared/loading-list";
import { ALL_FILTER, FilterSelect } from "@/components/shared/filter-select";
import { ProjectCard, type ProjectCardData } from "@/components/projects/project-card";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import {
  PRIORITY_OPTIONS,
  PRIORITY_RANK,
  PROJECT_STATUS_OPTIONS,
} from "@/lib/labels";
import {
  calculateProjectProgress,
  getResourcesForProject,
  getTasksForProject,
} from "@/lib/progress";
import { isProjectSlipping } from "@/lib/reminders";
import { useProjects } from "@/lib/store/hooks";

export function ProjectList() {
  const { projects, goals, tasks, resources, hydrated, error, deleteProject } = useProjects();
  const [statusFilter, setStatusFilter] = useState(ALL_FILTER);
  const [priorityFilter, setPriorityFilter] = useState(ALL_FILTER);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Project | undefined>(undefined);

  const cards = useMemo<ProjectCardData[]>(() => {
    const goalTitleById = new Map(goals.map((goal) => [goal.id, goal.title]));
    return projects
      .filter(
        (project) =>
          (statusFilter === ALL_FILTER || project.status === statusFilter) &&
          (priorityFilter === ALL_FILTER || project.priority === priorityFilter),
      )
      .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
      .map((project) => {
        const taskCount = getTasksForProject(project, tasks).length;
        const progress = calculateProjectProgress(project, tasks);
        return {
          project,
          progress,
          slipping: isProjectSlipping(project, progress, taskCount),
          taskCount,
          resourceCount: getResourcesForProject(project, resources).length,
          goalTitle: project.goalId ? goalTitleById.get(project.goalId) : undefined,
        };
      });
  }, [projects, goals, tasks, resources, statusFilter, priorityFilter]);

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setDialogOpen(true);
  }

  function handleDelete(project: Project) {
    if (
      window.confirm(
        `Delete "${project.title}"? Linked tasks and resources will become unassigned.`,
      )
    ) {
      deleteProject(project.id);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Active work with progress derived from linked tasks."
        action={
          <Button onClick={openAdd}>
            <Plus aria-hidden />
            New project
          </Button>
        }
      />

      {!hydrated ? (
        <LoadingList />
      ) : projects.length === 0 ? (
        error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load projects"
            description={error}
          />
        ) : (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create a project to organize your tasks and resources."
          />
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              label="Status"
              value={statusFilter}
              onValueChange={setStatusFilter}
              options={PROJECT_STATUS_OPTIONS}
            />
            <FilterSelect
              label="Priority"
              value={priorityFilter}
              onValueChange={setPriorityFilter}
              options={PRIORITY_OPTIONS}
            />
          </div>

          {cards.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects match these filters"
              description="Try clearing a filter to see more."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {cards.map((card) => (
                <ProjectCard
                  key={card.project.id}
                  {...card}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ProjectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        project={editing}
        goals={goals}
      />
    </div>
  );
}
